from app.services.embedding_service import generate_embedding
from app.services.chroma_service import search_chunks


def retrieve_chunks(
    question: str,
    top_k: int = 5
):

    question_embedding = generate_embedding(
        question
    )

    results = search_chunks(
        query_embedding=question_embedding,
        top_k=top_k
    )

    return results