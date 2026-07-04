'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Message, SourceCitation } from '../types';
import { Send, Trash2, Bot, User, FileText } from 'lucide-react';

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (content: string) => void;
  onClearChat: () => void;
  onSelectSources: (sources: SourceCitation[]) => void;
}

export default function ChatWindow({
  messages,
  isLoading,
  onSendMessage,
  onClearChat,
  onSelectSources,
}: ChatWindowProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-screen bg-background text-foreground">
      {/* Chat Window Header */}
      <div className="h-16 flex items-center justify-between px-6 border-b border-border bg-card">
        <div>
          <h2 className="font-semibold text-sm tracking-wide">
            RAG Chat Playground
          </h2>
          <span className="text-[10px] text-muted-foreground font-medium">
            Model: Azure OpenAI GPT-4
          </span>
        </div>
        {messages.length > 0 && (
          <button
            onClick={onClearChat}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary border border-border hover:bg-border/60 text-muted-foreground hover:text-foreground rounded-lg text-xs font-semibold transition-all cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Playground
          </button>
        )}
      </div>

      {/* Dialogue Space */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 bg-dot-grid">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">
                Interactive Document Intelligence
              </h3>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Ask questions about your uploaded documents. The model will perform a
                semantic vector search on ChromaDB, retrieve the most relevant matching
                chunks, and answer using Azure OpenAI.
              </p>
            </div>
          </div>
        ) : (
          messages.map((message) => {
            const isUser = message.role === 'user';

            return (
              <div
                key={message.id}
                className={`flex gap-4 max-w-3xl animate-fade-in ${
                  isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'
                }`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold flex-shrink-0 border ${
                    isUser
                      ? 'bg-primary border-primary text-white'
                      : 'bg-card border-border text-foreground'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Bubble */}
                <div className="space-y-2">
                  <div
                    className={`rounded-xl px-4 py-3 text-xs leading-relaxed border ${
                      isUser
                        ? 'bg-primary/5 border-primary/20 text-foreground'
                        : 'bg-card border-border text-foreground'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>

                  {/* Sources Citations footer */}
                  {!isUser && message.sources && message.sources.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
                        Sources:
                      </span>
                      {message.sources.map((src, i) => (
                        <button
                          key={i}
                          onClick={() => src.content && onSelectSources([src])}
                          className="flex items-center gap-1 bg-secondary border border-border hover:bg-card transition-all px-2 py-0.5 rounded text-[10px] text-primary hover:text-primary/80 font-medium select-none cursor-pointer"
                        >
                          <FileText className="w-3 h-3" />
                          <span className="max-w-[120px] truncate">{src.source}</span>
                          <span className="text-muted-foreground font-normal">
                            #{src.chunk_number}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        {/* Loading Indicator with Typing Animation */}
        {isLoading && (
          <div className="flex gap-4 max-w-3xl mr-auto">
            <div className="w-8 h-8 rounded-lg bg-card border border-border text-foreground flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <div className="bg-card border border-border rounded-xl px-4 py-3.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-muted-foreground typing-dot"></span>
                <span className="w-2 h-2 rounded-full bg-muted-foreground typing-dot"></span>
                <span className="w-2 h-2 rounded-full bg-muted-foreground typing-dot"></span>
              </div>
              <span className="text-[9px] text-muted-foreground italic font-mono pl-1">
                Searching indexes & generating response...
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Panel */}
      <div className="p-4 border-t border-border bg-card">
        <form
          onSubmit={handleSend}
          className="max-w-3xl mx-auto relative bg-secondary border border-border rounded-xl focus-within:border-primary/50 transition-all pr-12"
        >
          <textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about the knowledge base..."
            disabled={isLoading}
            className="w-full bg-transparent outline-none border-none py-3.5 pl-4.5 pr-2 text-xs text-foreground placeholder-muted-foreground resize-none min-h-[48px] max-h-[120px]"
          />
          <div className="absolute right-3 bottom-2.5 flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground font-mono select-none hidden sm:inline">
              ↵ to send
            </span>
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="p-1.5 bg-primary hover:bg-primary/90 disabled:opacity-40 disabled:hover:bg-primary text-white rounded-lg transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
        <p className="text-[10px] text-muted-foreground/60 text-center mt-2.5">
          Copilot Studio RAG uses AI to answer questions. Verify sensitive details against
          source files.
        </p>
      </div>
    </div>
  );
}
