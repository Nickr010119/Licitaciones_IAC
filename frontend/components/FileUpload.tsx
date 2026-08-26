'use client';

import React, { useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, Info, FolderCheck, Sparkles } from 'lucide-react';

interface FileUploadProps {
  onAnalysisComplete: (data: any) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export default function FileUpload({ onAnalysisComplete, isLoading, setIsLoading }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const files = Array.from(e.dataTransfer.files);
      setSelectedFiles(files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const files = Array.from(e.target.files);
      setSelectedFiles(files);
    }
  };

  const handleProcessUpload = async () => {
    setIsLoading(true);
    setErrorMsg(null);

    const formData = new FormData();
    if (selectedFiles.length > 0) {
      selectedFiles.forEach((file) => formData.append('files', file));
    }

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiUrl}/api/analizar-pliego`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        let detailMsg = res.statusText || `Código ${res.status}`;
        try {
          const errData = await res.json();
          if (errData.detail) {
            detailMsg = typeof errData.detail === 'string' ? errData.detail : JSON.stringify(errData.detail);
          }
        } catch (_) {}
        throw new Error(`Error en servidor: ${detailMsg}`);
      }

      const data = await res.json();
      onAnalysisComplete(data);
    } catch (err: any) {
      console.error('Error procesando pliego:', err);
      if (err.name === 'TypeError' || err.message?.includes('fetch') || err.message?.includes('Failed to fetch')) {
        setErrorMsg('No se pudo conectar con el backend FastAPI (http://localhost:8000). Asegúrate de que el servidor esté activo.');
      } else {
        setErrorMsg(err.message || 'Error inesperado al procesar el pliego.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-brand-dark rounded-2xl border border-brand-accent/20 p-8 shadow-sm mb-8 transition-all hover:shadow-md">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Upload className="w-5 h-5 text-brand-accent shrink-0" />
            Cargar Pliego de Condiciones & Anexos Técnicos
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-3xl">
            Evaluación RAG inteligente y verificación de requisitos RUP / EEFF contrastados con la Suite Bentley BIM y norma NTC-ISO 19650 para <strong>IAC S.A.S.</strong>
          </p>
        </div>

        <div className="bg-brand-dark border-brand-accent/20 px-3.5 py-2 rounded-xl border border-brand-accent/20 text-xs text-slate-400 flex items-center gap-2 shrink-0">
          <FolderCheck className="w-4 h-4 text-brand-accent shrink-0" />
          <span>
            Contexto RAG Base: <strong className="text-slate-200 font-semibold">RUP 2026, EEFF 2025, Certificados Bentley</strong>
          </span>
        </div>
      </div>

      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all ease-out duration-200 ${
          dragActive
            ? 'border-brand-accent bg-brand-accent/5 scale-[1.002] ring-4 ring-brand-accent/20'
            : 'border-slate-700 hover:border-brand-accent/50 bg-brand-dark border-brand-accent/20/50 hover:bg-brand-dark border-brand-accent/20/80'
        }`}
      >
        <input
          type="file"
          id="file-upload"
          multiple
          accept=".pdf,.txt,.doc,.docx"
          className="hidden"
          onChange={handleChange}
        />

        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="bg-brand-accent/10 text-emerald-400 p-4 rounded-2xl shadow-inner border border-brand-accent/20">
            <FileText className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="file-upload"
              className="text-sm font-bold text-emerald-400 hover:text-brand-accent cursor-pointer underline underline-offset-4 decoration-emerald-500/40 hover:decoration-emerald-400 transition-all"
            >
              Seleccionar archivos PDF o TXT
            </label>
            <span className="text-sm text-slate-400 font-medium"> o arrastra tus documentos aquí</span>
          </div>

          <p className="text-xs text-slate-400 max-w-md">
            Admite pliegos definitivos, anexos técnicos BIM, resoluciones y términos de referencia.
          </p>
        </div>
      </div>

      {selectedFiles.length > 0 && (
        <div className="mt-4 p-4 bg-brand-accent/10/60 rounded-xl border border-indigo-100 space-y-2">
          <p className="text-xs font-bold text-indigo-950 flex items-center justify-between">
            <span>Archivos cargados ({selectedFiles.length}):</span>
            <button
              onClick={() => setSelectedFiles([])}
              className="text-[11px] text-brand-accent hover:text-rose-600 font-medium underline"
            >
              Limpiar selección
            </button>
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {selectedFiles.map((file, idx) => (
              <li
                key={idx}
                className="text-xs text-slate-300 flex items-center justify-between bg-brand-dark px-3 py-2 rounded-lg border border-brand-accent/20/80 shadow-2xs"
              >
                <span className="truncate font-medium flex items-center gap-2 max-w-[200px]">
                  <FileText className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                  <span className="truncate">{file.name}</span>
                </span>
                <span className="text-slate-400 font-mono text-[11px]">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {errorMsg && (
        <div className="mt-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-xs text-slate-700 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100">
        <div className="flex items-center text-xs text-slate-500 gap-1.5">
          <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>Verificación instantánea contra RUP 2026 y Estados Financieros 2025 de IAC S.A.S.</span>
        </div>

        <button
          onClick={handleProcessUpload}
          disabled={isLoading || selectedFiles.length === 0}
          className="bg-brand-accent hover:bg-amber-500 active:bg-amber-600 text-white font-bold px-6 py-2.5 rounded-xl shadow-md hover:shadow-brand-accent/25 transition-all flex items-center justify-center gap-2 text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Procesando Pliego con Gemini AI...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Ejecutar Diagnóstico Licitatorio
            </>
          )}
        </button>
      </div>
    </div>
  );
}
