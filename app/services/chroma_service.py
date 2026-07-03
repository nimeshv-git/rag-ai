import uuid
from typing import List, Dict, Any
import chromadb
from pathlib import Path

# Path to persist the vector database
CHROMA_DB_DIR = "chroma_db"

class ChromaService:
    """
    Service to manage interactions with the ChromaDB vector database.
    """
    def __init__(self, db_path: str = CHROMA_DB_DIR) -> None:
        """
        Initializes the ChromaDB client and sets up the collection.
        
        Explanation of ChromaDB initialization:
        - PersistentClient: Instructs Chroma to store data on the disk in the specified folder
          (chroma_db/). Without this, Chroma would run in-memory and lose data when the app stops.
        - get_or_create_collection: Returns an existing collection by name, or creates a new one
          if it doesn't exist yet. This prevents errors on subsequent runs.
        - Default Embedding Function: Under the hood, if no embedding function is specified, 
          ChromaDB automatically uses a default local embedding model (e.g., all-MiniLM-L6-v2) 
          to generate vectors when adding documents. This ensures the collection remains searchable 
          without manual embedding configuration.
        """
        # Ensure target database path exists
        Path(db_path).mkdir(parents=True, exist_ok=True)
        
        # Initialize client with persistent disk-based storage
        self.client = chromadb.PersistentClient(path=db_path)
        
        # Create or fetch the collection named "documents"
        self.collection = self.client.get_or_create_collection(name="documents")

    def add_document_chunks(
        self, 
        chunks: List[str], 
        source_filename: str
    ) -> List[str]:
        """
        Saves document text chunks, metadata, and unique IDs to the Chroma collection.
        
        Args:
          chunks (List[str]): List of split text segments.
          source_filename (str): Name of the original PDF document.
          
        Returns:
          List[str]: List of unique generated IDs for the inserted chunks.
        """
        if not chunks:
            return []
            
        # Generate unique string IDs for each chunk
        # ChromaDB requires a unique identifier for every record in the collection
        ids = [f"{source_filename}_chunk_{uuid.uuid4()}" for _ in range(len(chunks))]
        
        # Prepare metadata dictionaries for each chunk
        # Metadata allows filtering results during retrieval in later stages
        metadatas: List[Dict[str, Any]] = [
            {
                "source": source_filename,
                "chunk_index": idx
            }
            for idx in range(len(chunks))
        ]
        
        # Add chunks, metadata and IDs to Chroma DB
        # ChromaDB handles vector generation automatically here using its default function
        self.collection.add(
            documents=chunks,
            ids=ids,
            metadatas=metadatas
        )
        
        return ids
