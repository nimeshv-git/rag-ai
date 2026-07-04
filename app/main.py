from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List
from datetime import datetime
import os
from pathlib import Path

from app.services.pdf_service import (
    save_uploaded_pdf,
    extract_text_from_pdf
)

from app.services.chunking_service import chunk_text
from app.services.embedding_service import generate_embeddings
from app.services.chroma_service import (
    add_chunks,
    delete_document_chunks,
    get_all_documents_info
)
from app.services.retrieval_service import retrieve_chunks
from app.services.rag_service import ask_question

# Initialize FastAPI application
app = FastAPI(
    title="RAG Starter API",
    description="FastAPI backend starter for document ingestion and chunking",
    version="1.0.0"
)

# Configure CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For production, restrict this to specific origins (e.g., http://localhost:3000)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)




class ChunkStats(BaseModel):
    total_characters: int = Field(
        ...,
        description="Total length of extracted text"
    )

    total_chunks: int = Field(
        ...,
        description="Number of chunks generated"
    )

    average_chunk_size: float = Field(
        ...,
        description="Average chunk size"
    )

    min_chunk_size: int = Field(
        ...,
        description="Smallest chunk size"
    )

    max_chunk_size: int = Field(
        ...,
        description="Largest chunk size"
    )


class UploadPDFResponse(BaseModel):
    message: str = Field(
        ...,
        description="Upload status message"
    )

    filename: str = Field(
        ...,
        description="Uploaded PDF filename"
    )

    statistics: ChunkStats = Field(
        ...,
        description="Chunk statistics"
    )

    sample_chunks: List[str] = Field(
        ...,
        description="Preview of first few chunks"
    )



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
        
# 5. Generate embeddings for each chunk
        embeddings = generate_embeddings(chunks)

        # 6. Create metadata with uploaded_at timestamp
        uploaded_at = datetime.utcnow().isoformat()
        metadata = [
            {
                "source": file.filename,
                "chunk_number": i,
                "uploaded_at": uploaded_at
            }
            for i in range(len(chunks))
        ]

        # 7. Store chunks + embeddings in ChromaDB
        add_chunks(
            chunks=chunks,
            embeddings=embeddings,
            metadata=metadata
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

@app.get("/search")
def search(
    question: str
):

    results = retrieve_chunks(
        question=question,
        top_k=5
    )

    return results

@app.post("/chat")
def chat(body: dict):

    question = body.get("question")

    result = ask_question(question)

    return result

@app.get("/documents")
def list_documents():
    try:
        return get_all_documents_info()
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch documents: {str(e)}"
        )

@app.delete("/documents/{filename}")
def delete_document(filename: str):
    try:
        delete_document_chunks(filename)
        file_path = Path("documents") / filename
        if file_path.exists():
            os.remove(file_path)
        return {"message": f"Successfully deleted document '{filename}' from database and storage."}
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to delete document: {str(e)}"
        )

class ReindexRequest(BaseModel):
    filename: str
    chunk_size: int = 1000
    chunk_overlap: int = 200

@app.post("/documents/reindex")
def reindex_document(body: ReindexRequest):
    filename = body.filename
    file_path = Path("documents") / filename
    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail=f"Document file '{filename}' not found on disk. Cannot re-index."
        )
        
    try:
        extracted_text = extract_text_from_pdf(file_path)
        if not extracted_text.strip():
            raise HTTPException(
                status_code=400,
                detail="The PDF contains no extractable text."
            )
            
        chunks = chunk_text(
            text=extracted_text,
            chunk_size=body.chunk_size,
            chunk_overlap=body.chunk_overlap
        )
        
        embeddings = generate_embeddings(chunks)
        
        uploaded_at = datetime.utcnow().isoformat()
        metadata = [
            {
                "source": filename,
                "chunk_number": i,
                "uploaded_at": uploaded_at
            }
            for i in range(len(chunks))
        ]
        
        # Clear out old embeddings
        delete_document_chunks(filename)
        
        # Load new ones
        add_chunks(
            chunks=chunks,
            embeddings=embeddings,
            metadata=metadata
        )
        
        chunk_lengths = [len(chunk) for chunk in chunks]
        total_chunks = len(chunks)
        
        stats = ChunkStats(
            total_characters=len(extracted_text),
            total_chunks=total_chunks,
            average_chunk_size=sum(chunk_lengths) / total_chunks if total_chunks > 0 else 0.0,
            min_chunk_size=min(chunk_lengths) if total_chunks > 0 else 0,
            max_chunk_size=max(chunk_lengths) if total_chunks > 0 else 0
        )
        
        return {
            "message": f"Successfully re-indexed '{filename}'.",
            "filename": filename,
            "statistics": stats
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to re-index document: {str(e)}"
        )

@app.get("/statistics")
def get_statistics():
    try:
        from app.services.chroma_service import collection
        results = collection.get(include=["metadatas", "documents"])
        metadatas = results.get("metadatas", []) or []
        documents = results.get("documents", []) or []
        
        unique_sources = set()
        total_chunks = len(documents)
        total_chars = sum(len(doc) for doc in documents)
        avg_chunk_size = total_chars / total_chunks if total_chunks > 0 else 0.0
        
        last_indexed = None
        for meta in metadatas:
            if not meta:
                continue
            source = meta.get("source")
            if source:
                unique_sources.add(source)
            uploaded_at = meta.get("uploaded_at")
            if uploaded_at:
                if not last_indexed or uploaded_at > last_indexed:
                    last_indexed = uploaded_at
                    
        return {
            "total_documents": len(unique_sources),
            "total_chunks": total_chunks,
            "total_embeddings": total_chunks,
            "average_chunk_size": round(avg_chunk_size, 2),
            "last_indexed_date": last_indexed
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve stats: {str(e)}"
        )