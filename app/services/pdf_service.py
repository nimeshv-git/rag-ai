import os
import fitz  # PyMuPDF library for PDF processing
from pathlib import Path
from fastapi import UploadFile

# The output folder to store uploaded documents
DOCUMENTS_DIR = Path("documents")

# Ensure documents directory exists
DOCUMENTS_DIR.mkdir(parents=True, exist_ok=True)

async def save_uploaded_pdf(file: UploadFile) -> Path:
    """
    Saves an uploaded PDF file to the local documents/ directory.
    
    Explanation of components:
    - UploadFile: A FastAPI class that wraps the uploaded file. It provides:
      - A file-like interface.
      - A SpooledTemporaryFile (stores files in memory up to a limit, then writes to disk).
      - Metadata such as filename, content_type, and headers.
    - async/await: Because file operations can be I/O bound, FastAPI runs path operations
      asynchronously if we use `async def`. We use `await file.read()` to read the file 
      in chunks asynchronously without blocking the main event loop.
    
    Args:
      file (UploadFile): The uploaded file from the FastAPI route.
      
    Returns:
      Path: The destination path of the saved file.
    """
    # Define target path in the documents directory
    file_path = DOCUMENTS_DIR / file.filename
    
    # Read file content asynchronously in chunks or as a whole
    # 'await file.read()' yields control back to the event loop while reading is completed
    content = await file.read()
    
    # Write the bytes to the destination file
    with open(file_path, "wb") as f:
        f.write(content)
        
    # Reset the file pointer to the beginning of the file in case it is read again
    await file.seek(0)
    
    return file_path

def extract_text_from_pdf(file_path: Path) -> str:
    """
    Extracts text from a local PDF file page-by-page using PyMuPDF (fitz).
    
    PyMuPDF is highly efficient and offers fast text extraction compared to other libraries.
    
    Args:
      file_path (Path): Path to the saved PDF file.
      
    Returns:
      str: The concatenated plain text of the entire document.
    """
    extracted_text = []
    
    # Open the document using PyMuPDF
    # 'fitz.open' initializes a fitz.Document object from the PDF file path
    with fitz.open(file_path) as doc:
        # Loop through every page in the document
        for page_num in range(len(doc)):
            page = doc[page_num]
            # Extract plain text from page layout and append
            page_text = page.get_text()
            extracted_text.append(page_text)
            
    # Join text from all pages with a newline character
    return "\n".join(extracted_text)
