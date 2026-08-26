'use client';

import React, { useState } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Filter, Archive, Paperclip, ExternalLink, Download } from 'lucide-react';

interface RequisitoItem {
  id: string;
  categoria: string;
  descripcion: string;
  estado: string;
  referencia_pliego: string;
  observacion_rag?: string;
  documento_adjunto?: string;
  nombre_documento?: string;
}

interface ComplianceMatrixProps {
  processId: string;
  requisitos: RequisitoItem[];
}

export default function ComplianceMatrix({ processId, requisitos }: ComplianceMatrixProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  const categories = ['Todas', 'Técnica', 'Legal', 'Financiera'];

  const filteredRequisitos = selectedCategory === 'Todas'
    ? requisitos
    : requisitos.filter(r => r.categoria.toLowerCase() === selectedCategory.toLowerCase());

  const getStatusBadge = (estado: string) => {
    switch (estado) {
      case 'Cumple':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-brand-accent border border-brand-accent/40">
            <CheckCircle2 className="w-3.5 h-3.5 text-brand-accent" />
            Cumple
          </span>
        );
      case 'No Cumple':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-200 text-slate-700 border border-slate-300">
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            No Cumple
          </span>
        );
      case 'Requiere Revisión':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            Requiere Revisión
          </span>
        );
    }
  };

  return (
    <div className="bg-brand-dark rounded-2xl border border-brand-accent/20 p-8 shadow-sm mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-6 border-b border-slate-100">
        <div className="flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Archive className="w-5 h-5 text-brand-accent" />
                Repositorio Documental (Evidencias)
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Archivos y documentos asociados a los requisitos legales, técnicos y financieros del proceso.
              </p>
            </div>
            {requisitos.some(r => r.documento_adjunto) && (
              <a 
                href={`${apiUrl}/api/procesos/${processId}/descargar-documentos`}
                download
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-brand-accent text-white hover:bg-brand-accent/90 transition-all shadow-[0_0_15px_rgba(206,255,26,0.3)] hover:shadow-[0_0_25px_rgba(206,255,26,0.5)] shrink-0 self-start sm:self-center"
              >
                <Download className="w-4 h-4" />
                Descargar ZIP
              </a>
            )}
          </div>
        </div>

        {/* Filter categories */}
        <div className="flex items-center space-x-1 overflow-x-auto pb-2 sm:pb-0">
          <Filter className="w-4 h-4 text-slate-400 mr-1 shrink-0" />
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-brand-accent text-white shadow-sm'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-brand-accent/20">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-brand-dark border-brand-accent/20 border-b border-brand-accent/20 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Código</th>
              <th className="py-3 px-4">Categoría</th>
              <th className="py-3 px-4">Requisito del Pliego</th>
              <th className="py-3 px-4">Documento Adjunto</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filteredRequisitos.map((item) => (
              <tr key={item.id} className="hover:bg-brand-dark border-brand-accent/20/80 transition-colors">
                <td className="py-4 px-4 font-mono font-bold text-brand-accent whitespace-nowrap">
                  {item.id}
                </td>
                <td className="py-4 px-4">
                  <span className="bg-slate-800 text-slate-300 font-medium px-2.5 py-1 rounded-md border border-brand-accent/20 text-[11px]">
                    {item.categoria}
                  </span>
                </td>
                <td className="py-4 px-4 font-medium text-white max-w-sm leading-relaxed">
                  {item.descripcion}
                </td>
                <td className="py-4 px-4 whitespace-nowrap">
                  {item.documento_adjunto ? (
                    <a 
                      href={`${apiUrl}${item.documento_adjunto}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-900/40 text-emerald-400 border border-emerald-800/50 hover:bg-emerald-800/60 transition-colors"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      <span className="truncate max-w-[150px]">{item.nombre_documento}</span>
                      <ExternalLink className="w-3 h-3 ml-1 opacity-70" />
                    </a>
                  ) : (
                    <span className="text-slate-500 italic text-[11px]">Sin documento</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
