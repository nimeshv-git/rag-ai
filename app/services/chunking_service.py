from typing import List
from langchain_text_splitters import RecursiveCharacterTextSplitter

def chunk_text(
    text: str, 
    chunk_size: int = 1000, 
    chunk_overlap: int = 200
) -> List[str]:
    """
    Splits text into chunks using LangChain's RecursiveCharacterTextSplitter.
    
    Explanation of Chunking:
    - Chunking: RAG applications require dividing long documents into smaller segments (chunks)
      because LLMs have context window limits, and retrieval performs better on smaller, specific segments.
    - RecursiveCharacterTextSplitter: It splits text by looking at a list of separators recursively.
      The default separators are double newlines, single newlines, spaces, and empty strings.
      This attempts to keep paragraphs, sentences, and words together in that priority order.
    - chunk_size: The maximum number of characters inside a single chunk.
    - chunk_overlap: The number of characters that overlap between consecutive chunks.
      This overlap helps preserve contextual coherence near the split boundaries.
      
    Args:
      text (str): The full text to split.
      chunk_size (int): Max character count of each chunk.
      chunk_overlap (int): Overlap character count between chunks.
      
    Returns:
      List[str]: A list of text chunks.
    """
    # Initialize the splitter with dynamic chunk constraints
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        length_function=len,
        is_separator_regex=False
    )
    
    # Split text and return a list of raw strings
    return splitter.split_text(text)
