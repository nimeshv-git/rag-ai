import os
import fitz
from pathlib import Path
from fastapi import UploadFile

DOCUMENTS_DIR = Path("documents")
DOCUMENTS_DIR.mkdir(parents=True, exist_ok=True)

async def save_uploaded_pdf(file: UploadFile) -> Path:
    file_path = DOCUMENTS_DIR / file.filename
    content = await file.read()
    
    with open(file_path, "wb") as f:
        f.write(content)
        
    await file.seek(0)
    return file_path

def extract_text_from_pdf(file_path: Path) -> str:
    extracted_text = []
    
    with fitz.open(file_path) as doc:
        for page_num in range(len(doc)):
            page = doc[page_num]
            page_text = page.get_text()
            extracted_text.append(page_text)
            
    return "\n".join(extracted_text)
