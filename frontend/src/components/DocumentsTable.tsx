'use client';

import React, { useState } from 'react';
import { Document } from '../types';
import { FileText, Trash2, RefreshCw, Eye, EyeOff, Loader2, Database } from 'lucide-react';
import { deleteDocument, reindexDocument } from '../services/api';

interface DocumentsTableProps {
  documents: Document[];
  isLoading: boolean;
  onRefresh: () => void;
}

export default function DocumentsTable({
  documents,
  isLoading,
  onRefresh,
}: DocumentsTableProps) {
  const [actioningFile, setActioningFile] = useState<string | null>(null);
  const [actionType, setActionType] = useState<'deleting' | 'reindexing' | null>(null);
  const [expandedFile, setExpandedFile] = useState<string | null>(null);

  const handleDelete = async (filename: string) => {
    if (
      !confirm(
        `Are you sure you want to delete ${filename}? This removes it from storage and ChromaDB.`
      )
    )
      return;

    setActioningFile(filename);
    setActionType('deleting');
    try {
      await deleteDocument(filename);
      onRefresh();
    } catch (err: any) {
      alert(
        `Delete failed: ${err instanceof Error ? err.message : 'Unknown error'}`
      );
    } finally {
      setActioningFile(null);
      setActionType(null);
    }
  };

  const handleReindex = async (filename: string) => {
    setActioningFile(filename);
    setActionType('reindexing');
    try {
      await reindexDocument(filename);
      alert(`${filename} successfully re-indexed.`);
      onRefresh();
    } catch (err: any) {
      alert(
        `Re-indexing failed: ${
          err instanceof Error ? err.message : 'Unknown error'
        }`
      );
    } finally {
      setActioningFile(null);
      setActionType(null);
    }
  };

  const toggleDetails = (filename: string) => {
    if (expandedFile === filename) {
      setExpandedFile(null);
    } else {
      setExpandedFile(filename);
    }
  };

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden shadow-xl text-foreground">
      <div className="px-6 py-4.5 border-b border-border flex justify-between items-center bg-card">
        <div>
          <h2 className="text-base font-semibold">Indexed Documents</h2>
          <p className="text-xs text-muted-foreground">
            Total documents registered in your semantic vector index.
          </p>
        </div>
        <button
          onClick={onRefresh}
          className="p-2 bg-secondary hover:bg-border/60 text-muted-foreground hover:text-foreground rounded-lg transition-colors cursor-pointer"
          title="Refresh Table"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {isLoading ? (
        <div className="p-12 flex flex-col items-center justify-center gap-3 text-muted-foreground bg-card">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="text-sm">Fetching document indexes...</span>
        </div>
      ) : documents.length === 0 ? (
        <div className="p-12 flex flex-col items-center justify-center gap-3 text-muted-foreground bg-card">
          <Database className="w-12 h-12 text-muted-foreground/30" />
          <div className="text-center">
            <p className="text-sm font-semibold">No Documents Indexed</p>
            <p className="text-xs mt-1">
              Upload a PDF file above to get started with semantic RAG retrieval.
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground font-semibold bg-background/40 text-[11px] uppercase tracking-wider">
                <th className="py-3 px-6">Document Name</th>
                <th className="py-3 px-6">Upload Date</th>
                <th className="py-3 px-6">Chunks</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {documents.map((doc) => {
                const isWorking = actioningFile === doc.filename;
                const isExpanded = expandedFile === doc.filename;

                return (
                  <React.Fragment key={doc.filename}>
                    <tr
                      className={`hover:bg-background/30 transition-colors ${
                        isExpanded ? 'bg-background/20' : ''
                      }`}
                    >
                      <td className="py-3.5 px-6 font-medium max-w-xs truncate">
                        <div className="flex items-center gap-2.5">
                          <FileText className="w-4.5 h-4.5 text-primary flex-shrink-0" />
                          <span className="truncate" title={doc.filename}>
                            {doc.filename}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-6 text-muted-foreground text-xs">
                        {doc.upload_date !== 'Unknown'
                          ? new Date(doc.upload_date).toLocaleString(undefined, {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'Legacy Ingestion'}
                      </td>
                      <td className="py-3.5 px-6 font-mono text-muted-foreground text-xs font-semibold">
                        {doc.chunks_count}
                      </td>
                      <td className="py-3.5 px-6">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-green-500/10 text-green-600 dark:text-green-400">
                          <span className="w-1 h-1 rounded-full bg-green-500"></span>
                          {doc.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right space-x-1">
                        <button
                          onClick={() => toggleDetails(doc.filename)}
                          disabled={isWorking}
                          className="p-1.5 hover:bg-secondary text-muted-foreground hover:text-foreground rounded-md transition-colors inline-flex items-center gap-1 text-xs cursor-pointer"
                          title="View Details"
                        >
                          {isExpanded ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>

                        <button
                          onClick={() => handleReindex(doc.filename)}
                          disabled={isWorking}
                          className="p-1.5 hover:bg-secondary text-muted-foreground hover:text-primary rounded-md transition-colors disabled:opacity-40 inline-flex items-center cursor-pointer"
                          title="Re-index document"
                        >
                          {isWorking && actionType === 'reindexing' ? (
                            <Loader2 className="w-4 h-4 animate-spin text-primary" />
                          ) : (
                            <RefreshCw className="w-4 h-4" />
                          )}
                        </button>

                        <button
                          onClick={() => handleDelete(doc.filename)}
                          disabled={isWorking}
                          className="p-1.5 hover:bg-secondary text-muted-foreground hover:text-red-400 rounded-md transition-colors disabled:opacity-40 inline-flex items-center cursor-pointer"
                          title="Delete index & file"
                        >
                          {isWorking && actionType === 'deleting' ? (
                            <Loader2 className="w-4 h-4 animate-spin text-red-500" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                    </tr>

                    {/* Collapsible details panel */}
                    {isExpanded && (
                      <tr className="bg-background/50">
                        <td colSpan={5} className="py-4 px-6 border-t border-border">
                          <div className="space-y-3">
                            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                              Document Metadata Details
                            </h4>
                            <div className="grid grid-cols-2 gap-4 text-xs">
                              <div>
                                <span className="text-muted-foreground block mb-0.5">
                                  Source Filename
                                </span>
                                <span className="text-foreground font-mono select-all bg-secondary px-2 py-1 rounded border border-border inline-block">
                                  {doc.filename}
                                </span>
                              </div>
                              <div>
                                <span className="text-muted-foreground block mb-0.5">
                                  Indexing Strategy
                                </span>
                                <span className="text-foreground font-mono bg-secondary px-2 py-1 rounded border border-border inline-block">
                                  Recursive Character Splitting
                                </span>
                              </div>
                              <div>
                                <span className="text-muted-foreground block mb-0.5">
                                  Embedding Engine
                                </span>
                                <span className="text-foreground font-mono bg-secondary px-2 py-1 rounded border border-border inline-block">
                                  Azure OpenAI text-embedding-ada-002
                                </span>
                              </div>
                              <div>
                                <span className="text-muted-foreground block mb-0.5">
                                  Chroma Collection name
                                </span>
                                <span className="text-foreground font-mono bg-secondary px-2 py-1 rounded border border-border inline-block">
                                  "documents"
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
