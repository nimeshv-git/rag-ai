'use client';

import { UploadStats } from '../types';
import { FileText, Cpu, Database, Binary, Calendar } from 'lucide-react';

interface StatisticsCardsProps {
  stats: UploadStats | null;
  isLoading: boolean;
}

export default function StatisticsCards({ stats, isLoading }: StatisticsCardsProps) {
  const cards = [
    {
      title: 'Total Documents',
      value: stats?.total_documents ?? 0,
      icon: FileText,
      color: 'text-blue-500 bg-blue-500/10',
    },
    {
      title: 'Total Chunks',
      value: stats?.total_chunks ?? 0,
      icon: Database,
      color: 'text-purple-500 bg-purple-500/10',
    },
    {
      title: 'Total Embeddings',
      value: stats?.total_embeddings ?? 0,
      icon: Binary,
      color: 'text-teal-500 bg-teal-500/10',
    },
    {
      title: 'Avg Chunk Size',
      value: stats?.average_chunk_size
        ? `${stats.average_chunk_size} chars`
        : '0 chars',
      icon: Cpu,
      color: 'text-amber-500 bg-amber-500/10',
    },
    {
      title: 'Last Indexed Date',
      value: stats?.last_indexed_date
        ? new Date(stats.last_indexed_date).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })
        : 'Never',
      icon: Calendar,
      color: 'text-pink-500 bg-pink-500/10',
      fullWidth: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className={`bg-card border border-border rounded-xl p-4.5 flex flex-col justify-between shadow-md relative overflow-hidden group hover:border-muted-foreground/30 transition-all ${
              card.fullWidth ? 'sm:col-span-2 lg:col-span-1' : ''
            }`}
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-xl group-hover:scale-150 transition-transform duration-500" />

            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                {card.title}
              </span>
              <div className={`p-2.5 rounded-lg ${card.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div className="z-10">
              {isLoading ? (
                <div className="h-7 w-20 bg-secondary animate-pulse rounded" />
              ) : (
                <p className="text-xl font-bold tracking-tight">
                  {card.value}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
