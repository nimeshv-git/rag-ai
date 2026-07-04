export interface Document {
  filename: string;
  upload_date: string;
  chunks_count: number;
  status: 'Indexed' | 'Processing' | 'Error';
}

export interface UploadStats {
  total_documents: number;
  total_chunks: number;
  total_embeddings: number;
  average_chunk_size: number;
  last_indexed_date: string | null;
}

export interface SourceCitation {
  source: string;
  chunk_number: number;
  similarity?: number | string;
  content?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: SourceCitation[];
}

export interface ChatResponse {
  answer: string;
  sources?: SourceCitation[] | Record<string, any>;
}

export interface UploadResponse {
  message: string;
  filename: string;
  statistics: {
    total_characters: number;
    total_chunks: number;
    average_chunk_size: number;
    min_chunk_size: number;
    max_chunk_size: number;
  };
  sample_chunks: string[];
}
