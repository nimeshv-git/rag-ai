'use client';

import React, { useEffect, useState } from 'react';
import UploadZone from '@/components/UploadZone';
import StatisticsCards from '@/components/StatisticsCards';
import DocumentsTable from '@/components/DocumentsTable';
import { getDocuments, getStatistics } from '@/services/api';
import { Document, UploadStats } from '@/types';
import { FileText, Cpu, Database, Search, ArrowRight } from 'lucide-react';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [stats, setStats] = useState<UploadStats | null>(null);
  const [isDocsLoading, setIsDocsLoading] = useState(true);
  const [isStatsLoading, setIsStatsLoading] = useState(true);

  const fetchDocs = async () => {
    setIsDocsLoading(true);
    try {
      const data = await getDocuments();
      setDocuments(data);
    } catch (err) {
      console.error('Failed to load documents:', err);
    } finally {
      setIsDocsLoading(false);
    }
  };

  const fetchStats = async () => {
    setIsStatsLoading(true);
    try {
      const data = await getStatistics();
      setStats(data);
    } catch (err) {
      console.error('Failed to load statistics:', err);
    } finally {
      setIsStatsLoading(false);
    }
  };

  const handleRefreshAll = () => {
    fetchDocs();
    fetchStats();
  };

  useEffect(() => {
    fetchDocs();
    fetchStats();
  }, []);

  const pipelineSteps = [
    { title: 'PDF Upload', icon: FileText, desc: 'Async write to documents/' },
    {
      title: 'Text Extraction',
      icon: Cpu,
      desc: 'Synchronous PyMuPDF fitz layout extraction',
    },
    {
      title: 'Text Chunking',
      icon: Database,
      desc: 'RecursiveCharacterSplitter overlaps',
    },
    { title: 'Embeddings', icon: Search, desc: 'Azure OpenAI text-embedding-ada-002' },
    { title: 'ChromaDB', icon: Database, desc: 'Index updates & persistent storage' },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-background text-foreground">
      {/* Header section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">
            Knowledge Base Management
          </h1>
          <p className="text-xs text-muted-foreground">
            Ingest documents, configure chunk size, and manage vector indices.
          </p>
        </div>
      </div>

      {/* Statistics dashboard */}
      <StatisticsCards stats={stats} isLoading={isStatsLoading} />

      {/* Upload Zone & Pipeline Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <UploadZone onUploadSuccess={handleRefreshAll} />
        </div>

        {/* Processing Pipeline Visualization Card */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold">
              Ingestion Pipeline Architecture
            </h2>
            <p className="text-xs text-muted-foreground mb-4">
              Sequential stages executing automatically on document upload.
            </p>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-3 py-4 w-full">
            {pipelineSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <React.Fragment key={idx}>
                  <div className="flex flex-col items-center text-center p-3.5 bg-background/60 rounded-xl border border-border hover:border-muted-foreground/30 transition-all w-full md:w-36 h-36 justify-center group relative shadow-md">
                    <div className="p-3 bg-primary/10 text-primary rounded-lg mb-2.5 group-hover:scale-110 transition-transform duration-300">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-semibold block leading-tight">
                      {step.title}
                    </span>
                    <span className="text-[9px] text-muted-foreground block mt-1 leading-normal max-w-[100px]">
                      {step.desc}
                    </span>
                  </div>
                  {idx < pipelineSteps.length - 1 && (
                    <ArrowRight className="w-5 h-5 text-border rotate-90 md:rotate-0 flex-shrink-0" />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <div className="bg-background/40 p-3 rounded-lg border border-border text-[11px] text-muted-foreground mt-2">
            <span className="text-primary font-semibold uppercase tracking-wider block mb-1">
              Architecture details
            </span>
            Chunks are configured with dynamic metadata referencing the source file name and
            split indexes, enabling robust citation filtering.
          </div>
        </div>
      </div>

      {/* Documents Table */}
      <DocumentsTable
        documents={documents}
        isLoading={isDocsLoading}
        onRefresh={handleRefreshAll}
      />
    </div>
  );
}
