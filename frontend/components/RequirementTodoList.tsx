'use client';

import React, { useState } from 'react';
import {
  CheckSquare,
  Square,
  CheckCircle2,
  FileText,
  Filter,
  Clock,
  Upload,
  Paperclip,
  Loader2,
  AlertTriangle,
  XCircle
} from 'lucide-react';

interface Requisito {
  id: string;
  categoria: string;
  descripcion: string;
  referencia_pliego: string;
  completado?: boolean;
  documento_adjunto?: string;
  nombre_documento?: string;
  subtareas?: string[];
  validacion_ia_estado?: string;
  validacion_ia_observaciones?: string;
}

interface RequirementTodoListProps {
  processId: string;
  requisitos: Requisito[];
  onToggleRequisito?: (processId: string, requisitoId: string, completado: boolean) => void;
  onUploadDocument?: (updatedProcess: any) => void;
}

export default function RequirementTodoList({
  processId,
  requisitos,
  onToggleRequisito,
  onUploadDocument
}: RequirementTodoListProps) {
  const [localRequisitos, setLocalRequisitos] = useState<Requisito[]>(requisitos);
  const [filterCategory, setFilterCategory] = useState<string>('Todos');
  const [uploadingReqId, setUploadingReqId] = useState<string | null>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  const completedCount = localRequisitos.filter((r) => r.completado).length;
  const totalCount = localRequisitos.length;
  const pctCompleted = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleToggle = async (reqId: string, currentStatus: boolean) => {
    const nextStatus = !currentStatus;

    // Optimistic UI update
    setLocalRequisitos((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, completado: nextStatus } : r))
    );

    if (onToggleRequisito) {
      onToggleRequisito(processId, reqId, nextStatus);
    }

    try {
      await fetch(`${apiUrl}/api/procesos/${processId}/requisitos/${reqId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completado: nextStatus })
      });
    } catch (err) {
      console.error('Error actualizando requisito To-Do:', err);
    }
  };

  const handleFileUpload = async (reqId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingReqId(reqId);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${apiUrl}/api/procesos/${processId}/requisitos/${reqId}/documento`, {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const updatedProcess = await res.json();
        const updatedReq = updatedProcess.requisitos.find((r: any) => r.id === reqId);
        
        if (updatedReq) {
          setLocalRequisitos((prev) =>
            prev.map((r) => (r.id === reqId ? { 
              ...r, 
              documento_adjunto: updatedReq.documento_adjunto, 
              nombre_documento: updatedReq.nombre_documento,
              validacion_ia_estado: updatedReq.validacion_ia_estado,
              validacion_ia_observaciones: updatedReq.validacion_ia_observaciones
            } : r))
          );
        }
        
        if (onUploadDocument) {
          onUploadDocument(updatedProcess);
        }
      } else {
        console.error('Error subiendo documento');
      }
    } catch (err) {
      console.error('Error de red al subir documento:', err);
    } finally {
      setUploadingReqId(null);
    }
  };

  const categories = ['Todos', 'Técnica', 'Financiera', 'Legal'];

  const filtered = localRequisitos.filter((r) => {
    if (filterCategory === 'Todos') return true;
    return r.categoria?.toLowerCase() === filterCategory.toLowerCase();
  });

  return (
    <div className="bg-brand-dark rounded-2xl border border-brand-accent/20 p-8 shadow-sm mb-8 space-y-6">
      {/* Header & Overall Progress Banner */}
      <div className="bg-brand-dark text-white p-8 rounded-2xl border border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="bg-amber-400 text-amber-950 text-[11px] font-black px-3 py-0.5 rounded-full uppercase tracking-wider">
              To-Do List del Pliego Cargado
            </span>
            <span className="text-xs font-mono text-slate-300 font-bold">
              {processId}
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-amber-400 shrink-0" />
            Checklist de Requisitos Extraídos del Pliego
          </h2>
          <p className="text-xs text-slate-400 max-w-xl">
            Lista de obligaciones y requisitos extraídos directamente del documento en formato PDF/TXT subido por el usuario. Marca los requisitos cumplidos a medida que estructures la propuesta.
          </p>
        </div>

        {/* Progress Gauge */}
        <div className="bg-brand-dark border-brand-accent/20 p-4 rounded-xl border border-slate-800 shrink-0 min-w-[220px] space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-300">Avance de Requisitos:</span>
            <span className="text-amber-400 font-extrabold">{pctCompleted}%</span>
          </div>

          <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden border border-slate-700">
            <div
              className="bg-brand-accent h-full transition-all duration-500"
              style={{ width: `${pctCompleted}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <span>{completedCount} de {totalCount} completadas</span>
            <span>{totalCount - completedCount} pendientes</span>
          </div>
        </div>
      </div>

      {/* Filter Category Toolbar */}
      <div className="flex items-center justify-between gap-4 pb-2 border-b border-slate-100">
        <div className="flex items-center space-x-1.5 overflow-x-auto">
          <span className="text-xs font-bold text-slate-500 flex items-center gap-1 mr-2">
            <Filter className="w-3.5 h-3.5 text-amber-500" /> Categoría:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
                filterCategory === cat
                  ? 'bg-brand-dark text-amber-400 shadow-2xs'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-200 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-500 font-medium shrink-0">
          Mostrando <strong>{filtered.length}</strong> de {totalCount} requisitos
        </span>
      </div>

      {/* Requirement Items Checklist */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-4 text-center">
            No hay requisitos registrados para esta categoría en el pliego cargado.
          </p>
        ) : (
          filtered.map((req) => {
            const isDone = !!req.completado;

            const categoryBadge =
              req.categoria === 'Técnica'
                ? 'bg-slate-200 text-slate-700 border-slate-300'
                : req.categoria === 'Financiera'
                ? 'bg-brand-accent/20 text-brand-dark border-brand-accent/40'
                : 'bg-amber-100 text-amber-950 border-amber-300';

            return (
              <div
                key={req.id}
                onClick={() => handleToggle(req.id, isDone)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                  isDone
                    ? 'bg-brand-accent/10/40 border-brand-accent/30/90 shadow-2xs opacity-85'
                    : 'bg-brand-dark hover:bg-brand-dark border-brand-accent/20/80 border-brand-accent/20 shadow-sm'
                }`}
              >
                {/* Interactive Checkbox */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggle(req.id, isDone);
                  }}
                  className="mt-0.5 text-slate-400 hover:text-brand-accent transition-colors shrink-0"
                >
                  {isDone ? (
                    <CheckSquare className="w-5 h-5 text-brand-accent fill-emerald-100" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-400" />
                  )}
                </button>

                {/* Content Box */}
                <div className="flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-300 bg-slate-800 px-2 py-0.5 rounded border border-brand-accent/20">
                        {req.id}
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${categoryBadge}`}>
                        {req.categoria}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                        <FileText className="w-3 h-3 text-slate-400" />
                        {req.referencia_pliego}
                      </span>
                    </div>

                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${
                        isDone
                          ? 'bg-emerald-100 text-brand-accent border-brand-accent/40'
                          : 'bg-amber-100 text-amber-900 border-amber-300'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="w-3.5 h-3.5 text-brand-accent" /> : <Clock className="w-3.5 h-3.5 text-amber-600" />}
                      <span>{isDone ? 'COMPLETADO' : 'PENDIENTE'}</span>
                    </span>
                  </div>

                  <p
                    className={`text-xs sm:text-sm font-bold text-white leading-snug ${
                      isDone ? 'line-through text-slate-500 font-normal' : ''
                    }`}
                  >
                    {req.descripcion}
                  </p>

                  {req.subtareas && req.subtareas.length > 0 && (
                    <div className="mt-2.5 pl-3 border-l-2 border-brand-accent/30">
                      <ul className="space-y-1.5">
                        {req.subtareas.map((sub, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-[11px] sm:text-xs text-slate-300 leading-snug">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1" />
                            <span className={`${isDone ? 'line-through opacity-60' : ''}`}>{sub}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Document Upload Area */}
                  <div className="pt-2 mt-2 border-t border-brand-accent/10 flex items-center justify-between" onClick={(e) => e.stopPropagation()}>
                    {req.nombre_documento ? (
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold bg-emerald-900/20 px-3 py-1.5 rounded-lg border border-emerald-800/50 w-fit">
                          <Paperclip className="w-3.5 h-3.5" />
                          <span className="truncate max-w-[200px] sm:max-w-sm">{req.nombre_documento}</span>
                          <label className="ml-3 cursor-pointer text-[10px] text-slate-400 hover:text-white underline underline-offset-2">
                            {uploadingReqId === req.id ? 'Subiendo...' : 'Cambiar'}
                            <input type="file" className="hidden" onChange={(e) => handleFileUpload(req.id, e)} disabled={uploadingReqId === req.id} />
                          </label>
                        </div>
                        {req.validacion_ia_estado && (
                          <div className={`flex items-start gap-2 p-3 rounded-lg border text-xs leading-relaxed max-w-2xl ${
                            req.validacion_ia_estado === 'Cumple' 
                              ? 'bg-emerald-900/10 border-emerald-800/30 text-emerald-300' 
                              : 'bg-red-900/10 border-red-800/30 text-red-300'
                          }`}>
                            {req.validacion_ia_estado === 'Cumple' ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                            )}
                            <div>
                              <strong className="block mb-1">{req.validacion_ia_estado === 'Cumple' ? 'Documento Válido' : 'Documento Inválido'}</strong>
                              <span>{req.validacion_ia_observaciones}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <label className="cursor-pointer flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-brand-accent bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-colors border border-slate-700">
                          {uploadingReqId === req.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>{uploadingReqId === req.id ? 'Subiendo...' : 'Adjuntar Documento'}</span>
                          <input type="file" className="hidden" onChange={(e) => handleFileUpload(req.id, e)} disabled={uploadingReqId === req.id} />
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
