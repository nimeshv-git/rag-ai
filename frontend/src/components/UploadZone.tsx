'use client';

import React, { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { uploadDocument } from '../services/api';

interface UploadZoneProps {
  onUploadSuccess: () => void;
}

export default function UploadZone({ onUploadSuccess }: UploadZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [progress, setProgress] = useState(0);
  const [chunkSize, setChunkSize] = useState(1000);
  const [chunkOverlap, setChunkOverlap] = useState(200);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    if (selectedFile.type !== 'application/pdf' && !selectedFile.name.endsWith('.pdf')) {
      setStatus('error');
      setErrorMessage('Invalid file format. Only PDF documents are supported.');
      setFile(null);
      return false;
    }

    if (selectedFile.size > 25 * 1024 * 1024) {
      setStatus('error');
      setErrorMessage('File is too large. Maximum size is 25MB.');
      setFile(null);
      return false;
    }

    setFile(selectedFile);
    setStatus('idle');
    setErrorMessage('');
    return true;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const simulateProgress = () => {
    setProgress(0);
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);

    progressIntervalRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
          return 90;
        }
        return prev + 10;
      });
    }, 400);
  };

  const handleUpload = async () => {
    if (!file) return;

    setStatus('uploading');
    simulateProgress();

    try {
      await uploadDocument(file, chunkSize, chunkOverlap);
      setProgress(100);
      setStatus('success');
      setFile(null);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      setTimeout(() => {
        onUploadSuccess();
        setStatus('idle');
        setProgress(0);
      }, 2000);
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(err.message || 'An error occurred during file ingestion.');
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-xl space-y-6 text-foreground">
      <div>
        <h2 className="text-base font-semibold">Ingest New Document</h2>
        <p className="text-xs text-muted-foreground">
          Upload a PDF document to parse, chunk, embed, and store in ChromaDB.
        </p>
      </div>

      {/* Drag & Drop Zone */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={status === 'uploading' ? undefined : onButtonClick}
        className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
          isDragActive
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-muted-foreground bg-background/40 hover:bg-background/60'
        } ${status === 'uploading' ? 'pointer-events-none opacity-60' : ''}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf"
          onChange={handleFileChange}
        />

        {file ? (
          <div className="flex flex-col items-center space-y-3">
            <div className="p-3 bg-primary/10 text-primary rounded-lg">
              <FileText className="w-8 h-8" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium max-w-xs truncate">{file.name}</p>
              <p className="text-[10px] text-muted-foreground">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-3 text-center">
            <div className="p-3 bg-secondary text-muted-foreground rounded-lg">
              <Upload className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-medium">Drag & drop your PDF file here</p>
              <p className="text-xs text-muted-foreground mt-1">
                or click to browse local files
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Split Hyperparameters Settings */}
      {status !== 'uploading' && (
        <div className="grid grid-cols-2 gap-4 pt-1">
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1.5">
              Chunk Size
            </label>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="100"
                max="5000"
                step="100"
                value={chunkSize}
                onChange={(e) => setChunkSize(parseInt(e.target.value))}
                className="w-full accent-primary h-1 bg-secondary rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-xs font-mono w-12 text-right">{chunkSize}</span>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground uppercase mb-1.5">
              Chunk Overlap
            </label>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="0"
                max="1000"
                step="50"
                value={chunkOverlap}
                onChange={(e) => setChunkOverlap(parseInt(e.target.value))}
                className="w-full accent-primary h-1 bg-secondary rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-xs font-mono w-12 text-right">{chunkOverlap}</span>
            </div>
          </div>
        </div>
      )}

      {/* Progress & Notification Logs */}
      {status === 'uploading' && (
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-primary flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Running Ingestion Pipeline...
            </span>
            <span className="text-muted-foreground font-mono">{progress}%</span>
          </div>
          <div className="w-full bg-secondary h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-primary h-full rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[10px] text-muted-foreground italic text-center">
            {progress < 30 && 'Reading PDF file bytes...'}
            {progress >= 30 && progress < 60 && 'Extracting text layouts...'}
            {progress >= 60 &&
              progress < 90 &&
              'Generating chunk embeddings via Azure OpenAI...'}
            {progress >= 90 && 'Writing indexes to ChromaDB vector store...'}
          </p>
        </div>
      )}

      {status === 'success' && (
        <div className="flex items-center gap-3 p-3.5 bg-green-500/10 border border-green-500/20 text-green-605 dark:text-green-400 rounded-lg animate-fade-in">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <div className="text-xs">
            <span className="font-semibold block">Ingestion Complete</span>
            Document chunked and vectors saved successfully!
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="flex items-start gap-3 p-3.5 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 rounded-lg animate-fade-in">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-semibold block">Ingestion Failed</span>
            {errorMessage}
          </div>
        </div>
      )}

      {/* Process Button */}
      {file && status !== 'uploading' && status !== 'success' && (
        <button
          onClick={handleUpload}
          className="w-full py-2.5 bg-primary hover:bg-primary/90 text-white rounded-lg text-sm font-semibold transition-all shadow-md cursor-pointer"
        >
          Process and Index Document
        </button>
      )}
    </div>
  );
}
