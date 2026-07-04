from chromadb import PersistentClient
import uuid

client = PersistentClient(path="./chroma_db")
collection = client.get_or_create_collection(
    name="documents"
)

def add_chunks(
    chunks: list[str],
    embeddings: list[list[float]],
    metadata: list[dict]
):
    ids = [
        str(uuid.uuid4())
        for _ in chunks
    ]

    collection.add(
        ids=ids,
        documents=chunks,
        embeddings=embeddings,
        metadatas=metadata
    )

def search_chunks(
    query_embedding,
    top_k=5
):
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=top_k
    )
    return results

def clear_collection():
    global collection
    client.delete_collection(
        name="documents"
    )
    collection = client.get_or_create_collection(
        name="documents"
    )

def delete_document_chunks(filename: str):
    collection.delete(where={"source": filename})

def get_all_documents_info() -> list[dict]:
    results = collection.get(include=["metadatas"])
    metadatas = results.get("metadatas", []) or []
    
    docs = {}
    for meta in metadatas:
        if not meta:
            continue
        source = meta.get("source")
        if not source:
            continue
        uploaded_at = meta.get("uploaded_at", "Unknown")
        
        if source not in docs:
            docs[source] = {
                "filename": source,
                "upload_date": uploaded_at,
                "chunks_count": 0,
                "status": "Indexed"
            }
        docs[source]["chunks_count"] += 1
        
    return list(docs.values())