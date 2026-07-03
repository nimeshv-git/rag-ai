from fastapi.testclient import TestClient
from app.main import app

# Initialize the TestClient with the FastAPI application instance
client = TestClient(app)

def test_health_check() -> None:
    """
    Test that the root health check endpoint returns 200 OK 
    and the correct status message.
    """
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {
        "status": "online",
        "message": "Welcome to the RAG Starter API. Ingestion pipeline is ready."
    }

def test_upload_non_pdf_fails() -> None:
    """
    Test that uploading a file that is not a PDF returns a 400 Bad Request error.
    """
    files = {"file": ("test_doc.txt", b"dummy content", "text/plain")}
    response = client.post("/upload", files=files)
    assert response.status_code == 400
    assert "only pdf documents are supported" in response.json()["detail"].lower()
