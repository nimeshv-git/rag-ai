import { useState, useCallback } from 'react';
import { Message, SourceCitation } from '../types';
import { sendChatMessage } from '../services/api';

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSources, setSelectedSources] = useState<SourceCitation[]>([]);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    setError(null);
    const userMessage: Message = {
      id: Math.random().toString(36).substring(7),
      role: 'user',
      content,
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await sendChatMessage(content);
      
      let parsedSources: SourceCitation[] = [];
      if (response.sources) {
        if (Array.isArray(response.sources)) {
          parsedSources = response.sources.map((s: any) => ({
            source: s.source || 'Unknown',
            chunk_number: s.chunk_number ?? 0,
            similarity: s.similarity ?? 'N/A',
            content: s.content || '',
          }));
        }
      }

      const assistantMessage: Message = {
        id: Math.random().toString(36).substring(7),
        role: 'assistant',
        content: response.answer,
        timestamp: new Date().toLocaleTimeString(),
        sources: parsedSources,
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setSelectedSources(parsedSources);
    } catch (err: any) {
      setError(err.message || 'An error occurred while sending message');
      
      const errorMessage: Message = {
        id: Math.random().toString(36).substring(7),
        role: 'assistant',
        content: `Error: ${err.message || 'Failed to communicate with RAG agent. Ensure backend is running.'}`,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearChat = useCallback(() => {
    setMessages([]);
    setSelectedSources([]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    selectedSources,
    setSelectedSources,
    error,
    sendMessage,
    clearChat,
  };
}
