# RAG Ingestion Pipeline Starter Project

This is a clean, structured Python starter template for building a Retrieval-Augmented Generation (RAG) backend service. 

It provides an end-to-end endpoint using **FastAPI** to upload a PDF document, extract its content via **PyMuPDF**, segment it into logical text chunks using **LangChain's RecursiveCharacterTextSplitter**, and initialize/index them inside a local persistent vector store using **ChromaDB**.

---

## Folder Structure

```
project_root/
│
├── app/
│   ├── __init__.py
│   ├── main.py                     # Entry point containing FastAPI routing & server setup
│   │
│   ├── services/
│   │   ├── __init__.py
│   │   ├── pdf_service.py          # PDF storage and PyMuPDF text extraction logic
│   │   ├── chunking_service.py     # Text segmentation logic using LangChain splitter
│   │   └── chroma_service.py       # ChromaDB Persistent Client & collection indexer
│   │
│   └── models/
│       └── __init__.py             # Placeholder for data models / Pydantic schemas
│
├── documents/                       # Stores uploaded raw PDF files
├── chroma_db/                       # Persists SQLite and vector DB files of Chroma
├── tests/
│   ├── __init__.py
│   └── test_main.py                # Basic suite testing health check & validation
│
├── requirements.txt                 # Project dependencies
├── .gitignore                       # File ignoring caches, VEs, documents, and database files
└── README.md                        # Documentation and run instructions
```

---

## File Roles and Purposes

*   `app/main.py`: Handles HTTP routing, request parsing, and error interception. Coordinates calls between internal services to process incoming files and returns chunking statistics. Kept clear of business logic.
*   `app/services/pdf_service.py`: Performs asynchronous file storage inside the `documents/` folder and synchronous, performance-optimized text extraction from PDF pages using PyMuPDF (`fitz`).
*   `app/services/chunking_service.py`: Configures and calls LangChain's `RecursiveCharacterTextSplitter`. It segments raw string outputs into overlapping text pieces, preserving contextual integrity.
*   `app/services/chroma_service.py`: Initializes the vector database (`chromadb.PersistentClient`) in the `chroma_db/` directory, handles collection generation, assigns unique IDs to chunks, and writes chunks along with metadata (e.g. source file name) to disk.
*   `requirements.txt`: Manages libraries (FastAPI, Uvicorn, PyMuPDF, LangChain Text Splitters, ChromaDB, and testing utilities).
*   `tests/test_main.py`: Contains placeholder unit testing templates validating simple routing behaviors.

---

## Execution Ingestion Flow

The pipeline executes sequentially when a PDF file is uploaded:

```mermaid
graph TD
    A[User PDF Upload] -->|POST /upload| B[FastAPI Endpoint app/main.py]
    B -->|Async Write| C[Local Storage documents/]
    C -->|Extract Pages fitz| D[PyMuPDF pdf_service.py]
    D -->|Plain Text| E[RecursiveCharacterTextSplitter chunking_service.py]
    E -->|Text Chunks| F[ChromaDB Client chroma_service.py]
    F -->|SQLite & Vector Persistence| G[Database chroma_db/]
    G -->|Statistics Response| H[User Client Response]
```

1.  **PDF Upload**: The user uploads a PDF file through `/upload`. The endpoint reads the file content asynchronously (`async/await` and `UploadFile` class) to keep the API server highly responsive.
2.  **Text Extraction**: The saved file is read using PyMuPDF (`fitz.open(file_path)`). The library parses page layouts rapidly and outputs concatenated raw text.
3.  **Chunking**: The text is fed into the `RecursiveCharacterTextSplitter`. It recursively splits paragraphs and sentences based on specific boundaries until each chunk fits within the designated `chunk_size`, maintaining overlap (`chunk_overlap`) to ensure semantic continuation across splits.
4.  **ChromaDB Ingestion**: A local `PersistentClient` initializes the `"documents"` database collection. Chunks are formatted with unique string IDs and metadata referencing the source file name, then persisted to disk.

---

## Getting Started

### 1. Installation

Create a virtual environment and install the required dependencies:

```bash
# Create a virtual environment
python -m venv .venv

# Activate it (Windows)
.venv\Scripts\activate

# Activate it (macOS/Linux)
source .venv/bin/activate

# Install requirements
pip install -r requirements.txt
```

### 2. Running the API Server

Start the FastAPI application in development mode with reload enabled:

```bash
uvicorn app.main:app --reload
```

The application will run on [http://127.0.0.1:8000](http://127.0.0.1:8000).

*   **API Documentation (Swagger)**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
*   **Alternative API Docs (ReDoc)**: [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)

### 3. Running Unit Tests

Run the test suite to verify the application:

```bash
pytest
```
