# pyrefly: ignore [missing-import]
from openai import AzureOpenAI
import os
from dotenv import load_dotenv

load_dotenv()

client = AzureOpenAI(
    api_key=os.getenv("AZURE_OPENAI_API_KEY"),
    api_version=os.getenv("AZURE_OPENAI_API_VERSION"),
    azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT")
)

DEPLOYMENT_NAME = os.getenv(
    "AZURE_OPENAI_EMBEDDING_DEPLOYMENT"
)


def generate_embeddings(texts):

    response = client.embeddings.create(
        input=texts,
        model=DEPLOYMENT_NAME
    )

    return [
        item.embedding
        for item in response.data
    ]


def generate_embedding(text):

    response = client.embeddings.create(
        input=text,
        model=DEPLOYMENT_NAME
    )

    return response.data[0].embedding