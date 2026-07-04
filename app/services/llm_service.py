from openai import AzureOpenAI
import os

client = AzureOpenAI(
    api_key=os.getenv("AZURE_OPENAI_API_KEY_1"),
    api_version=os.getenv("AZURE_OPENAI_API_VERSION_1"),
    azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT_1")
)

CHAT_DEPLOYMENT = os.getenv(
    "AZURE_OPENAI_CHAT_DEPLOYMENT"
)

def generate_answer(
    question: str,
    context: str
):

    prompt = f"""
Answer the question using only the context.[Adjust the description as per the uscase]

Context:
{context}

Question:
{question}
"""

    response = client.chat.completions.create(
        model=CHAT_DEPLOYMENT,
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0
    )

    return response.choices[0].message.content