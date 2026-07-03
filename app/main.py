from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from pydantic import BaseModel, Field
from typing import List

# Import services
from app.services.pdf_service import save_uploaded_pdf, extract_text_from_pdf
from app.services.chunking_service import chunk_text
from app.services.chroma_service import ChromaService

# Initialize FastAPI application
app = FastAPI(
    title="RAG Starter API",
    description="FastAPI backend starter for document ingestion and chunking",
    version="1.0.0"
)

# Initialize the ChromaDB Service client
# This triggers the initialization comment logic in chroma_service.py
chroma_service = ChromaService()


# Define Pydantic models for API response validation and documentation
class ChunkStats(BaseModel):
    total_characters: int = Field(..., description="Total length of the extracted PDF text in characters")
    total_chunks: int = Field(..., description="Number of text chunks created after splitting")
    average_chunk_size: float = Field(..., description="Average length of text chunks in characters")
    min_chunk_size: int = Field(..., description="Length of the smallest chunk in characters")
    max_chunk_size: int = Field(..., description="Length of the largest chunk in characters")

class UploadPDFResponse(BaseModel):
    message: str = Field(..., description="Success or error status message")
    filename: str = Field(..., description="Name of the uploaded PDF file")
    statistics: ChunkStats = Field(..., description="Chunk analysis and metrics")
    sample_chunks: List[str] = Field(..., description="Preview of the first few generated chunks")


@app.get("/")
def read_root():
    """
    Health check and greeting endpoint.
    """
    return {
        "status": "online",
        "message": "Welcome to the RAG Starter API. Ingestion pipeline is ready."
    }


# The primary PDF upload endpoint
# 'async def' tells FastAPI to run this path operation in the asynchronous event loop.
# It is suitable here because reading files and calling other IO operations can benefit 
# from concurrency under high traffic.
@app.post("/upload", response_model=UploadPDFResponse)
async def upload_pdf(
    # UploadFile: handles multi-part form file upload efficiently, saving larger files to disk.
    file: UploadFile = File(..., description="The PDF document to ingest and chunk"),
    
    # Optional parameters to control splitting behavior directly from the API query
    chunk_size: int = Query(default=1000, ge=100, le=5000, description="Max character size of each chunk"),
    chunk_overlap: int = Query(default=200, ge=0, le=1000, description="Overlap size in characters between adjacent chunks")
):
    """
    Upload a PDF document, extract its text content, split it into chunks, and store in ChromaDB.
    
    Returns statistical information about the chunked document.
    """
    # 1. Validation: ensure the uploaded file is indeed a PDF
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400, 
            detail="Invalid file format. Only PDF documents are supported."
        )
        
    try:
        # 2. Save PDF file locally
        # 'await' suspends execution here to let the event loop process other requests 
        # while the file bytes are being read and saved to documents/
        file_path = await save_uploaded_pdf(file)
        
        # 3. Extract text from the PDF using PyMuPDF helper function
        extracted_text = extract_text_from_pdf(file_path)
        
        if not extracted_text.strip():
            raise HTTPException(
                status_code=400,
                detail="The uploaded PDF contains no extractable text."
            )
            
        # 4. Chunk the extracted text using LangChain helper function
        chunks = chunk_text(
            text=extracted_text, 
            chunk_size=chunk_size, 
            chunk_overlap=chunk_overlap
        )
        
        # 5. Initialize/Add chunks to ChromaDB collection
        chroma_service.add_document_chunks(
            chunks=chunks, 
            source_filename=file.filename
        )
        
        # 6. Calculate chunk statistics
        chunk_lengths = [len(chunk) for chunk in chunks]
        total_chunks = len(chunks)
        total_chars = len(extracted_text)
        
        stats = ChunkStats(
            total_characters=total_chars,
            total_chunks=total_chunks,
            average_chunk_size=sum(chunk_lengths) / total_chunks if total_chunks > 0 else 0.0,
            min_chunk_size=min(chunk_lengths) if total_chunks > 0 else 0,
            max_chunk_size=max(chunk_lengths) if total_chunks > 0 else 0
        )
        
        # 7. Generate a preview sample of the first 3 chunks (or fewer if total_chunks < 3)
        sample_limit = min(3, total_chunks)
        sample_chunks = chunks[:sample_limit]
        
        return UploadPDFResponse(
            message="PDF successfully ingested, chunked, and indexed in ChromaDB.",
            filename=file.filename,
            statistics=stats,
            sample_chunks=sample_chunks
        )
        
    except Exception as e:
        # Basic error logging and propagation
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred during ingestion: {str(e)}"
        )
