'use client';

import { SourceCitation } from '../types';
import { FileText, Percent, Eye } from 'lucide-react';
import React, { useState } from 'react';

interface SourcePanelProps {
  sources: SourceCitation[];
}

export default function SourcePanel({ sources }: SourcePanelProps) {
  const [activePreview, setActivePreview] = useState<number | null>(null);

  return (
    <aside className="w-80 border-l border-border bg-card flex flex-col h-screen select-none overflow-hidden text-foreground">
      <div className="h-16 flex items-center px-6 border-b border-border">
        <div>
          <h2 className="font-semibold text-sm tracking-wide">
            Retrieved Sources
          </h2>
          <span className="text-[10px] text-muted-foreground font-medium">
            ChromaDB Query Context
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {sources.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <FileText className="w-10 h-10 text-muted-foreground/35 mb-2.5" />
            <p className="text-xs font-semibold">No Sources Retrieved</p>
            <p className="text-[10px] text-muted-foreground mt-1 max-w-xs leading-relaxed">
              Ask a question in the AI Playground to display matching semantic chunks.
            </p>
          </div>
        ) : (
          sources.map((source, idx) => {
            const isPreviewOpen = activePreview === idx;

            return (
              <div
                key={idx}
                className="bg-secondary/40 border border-border rounded-lg p-3.5 space-y-2.5 transition-all duration-200 hover:border-muted-foreground/40 animate-fade-in"
              >
                {/* Header */}
                <div className="flex justify-between items-start gap-1">
                  <div className="flex items-start gap-2 max-w-[70%]">
                    <FileText className="w-4.5 h-4.5 text-primary flex-shrink-0 mt-0.5" />
                    <div className="overflow-hidden">
                      <p
                        className="text-xs font-semibold truncate"
                        title={source.source}
                      >
                        {source.source}
                      </p>
                      <span className="text-[10px] text-muted-foreground">
                        Chunk #{source.chunk_number}
                      </span>
                    </div>
                  </div>

                  {/* Similarity Badge */}
                  <div className="flex items-center gap-1 bg-primary/10 text-primary px-2 py-0.5 rounded text-[10px] font-semibold">
                    <Percent className="w-3 h-3" />
                    <span>{source.similarity}%</span>
                  </div>
                </div>

                {/* Content Preview */}
                <div className="relative">
                  <p
                    className={`text-xs text-muted-foreground font-normal leading-relaxed ${
                      isPreviewOpen ? '' : 'line-clamp-3'
                    }`}
                  >
                    {source.content || 'Content text not available.'}
                  </p>

                  {!isPreviewOpen && source.content && source.content.length > 120 && (
                    <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-card to-transparent pointer-events-none" />
                  )}
                </div>

                {/* View full chunk button */}
                {source.content && source.content.length > 120 && (
                  <button
                    onClick={() => setActivePreview(isPreviewOpen ? null : idx)}
                    className="text-[10px] text-primary font-semibold hover:text-primary/80 transition-colors flex items-center gap-1 mt-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {isPreviewOpen ? 'Show less' : 'View full text'}
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
