'use client';

import React, { useState } from 'react';
import {
  X,
  Layers,
  Award,
  FileEdit,
  Calculator,
  Calendar,
  Building,
  Trophy,
  XCircle,
  Trash2,
  CheckCircle2,
  CheckSquare,
  MessageSquare,
  Archive,
  ShoppingCart
} from 'lucide-react';
import ViabilityScore from './ViabilityScore';
import ComplianceMatrix from './ComplianceMatrix';
import ObservationLetter from './ObservationLetter';
import KeyDatesTable from './KeyDatesTable';
import ProcessChat from './ProcessChat';
import RequirementTodoList from './RequirementTodoList';
import ProductsToQuoteTable from './ProductsToQuoteTable';

interface ProcessDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  processData: any;
  onRequestCloseStatus?: (process: any, nuevoEstado: 'Cerrado Ganado' | 'Cerrado Perdido') => void;
  onRequestDelete?: (process: any) => void;
  onUpdateProcess?: (updatedProcess: any) => void;
}

export default function ProcessDetailModal({
  isOpen,
  onClose,
  processData,
  onRequestCloseStatus,
  onRequestDelete,
  onUpdateProcess,
}: ProcessDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'score' | 'todo' | 'matriz' | 'carta' | 'cotizacion' | 'gantt' | 'chat'>('score');

  if (!isOpen || !processData) return null;

  const isClosed = processData.estado_proceso && processData.estado_proceso !== 'Activo';
  const isWon = processData.estado_proceso === 'Cerrado Ganado';

  const tabs = [
    { id: 'score', label: 'Score & Diagnóstico', icon: Award, count: null },
    { id: 'todo', label: 'To-Do Requisitos', icon: CheckSquare, count: processData.requisitos?.length || 0 },
    { id: 'matriz', label: 'Repositorio Documental', icon: Archive, count: processData.requisitos?.length || 0 },
    { id: 'carta', label: 'Carta Observaciones', icon: FileEdit, count: null },
    { id: 'cotizacion', label: 'A Cotizar', icon: ShoppingCart, count: processData.productos_servicios_a_cotizar?.length || 0 },
    { id: 'gantt', label: 'Fechas Clave', icon: Calendar, count: processData.fechas_clave?.length || 0 },
    { id: 'chat', label: 'Chat RAG Pliego', icon: MessageSquare, count: 'IA' },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-brand-dark border-brand-accent/20/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8 animate-fadeIn">
      <div className="bg-brand-light w-full max-w-6xl rounded-2xl shadow-2xl border border-brand-accent/20 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-brand-light px-6 py-4 border-b border-brand-accent/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-20">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-brand-dark bg-brand-accent px-2 py-0.5 rounded border border-brand-accent">
                {processData.id}
              </span>

              {isClosed ? (
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                    isWon
                      ? 'bg-brand-accent/20 text-brand-dark border-brand-accent/40'
                      : 'bg-slate-200 text-slate-300 border-slate-700'
                  }`}
                >
                  {processData.estado_proceso}
                </span>
              ) : (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-accent/10 text-brand-accent border border-brand-accent/20 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Activo
                </span>
              )}

              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-brand-dark text-white border border-brand-dark">
                Score: {processData.score_viabilidad_go_nogo}/100
              </span>
            </div>

            <h2 className="text-base sm:text-lg font-bold text-white line-clamp-1">
              {processData.titulo_licitacion}
            </h2>

            <p className="text-xs text-slate-500 flex items-center gap-2">
              <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{processData.entidad_licitante}</span>
            </p>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {!isClosed && onRequestCloseStatus && (
              <>
                <button
                  onClick={() => onRequestCloseStatus(processData, 'Cerrado Ganado')}
                  className="bg-brand-accent hover:bg-amber-500 text-brand-dark text-xs font-bold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 shadow-2xs"
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Ganado</span>
                </button>

                <button
                  onClick={() => onRequestCloseStatus(processData, 'Cerrado Perdido')}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 shadow-2xs"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Perdido</span>
                </button>
              </>
            )}

            {onRequestDelete && (
              <button
                onClick={() => onRequestDelete(processData)}
                className="bg-slate-800 hover:bg-slate-200 text-slate-500 hover:text-brand-dark border border-brand-accent/20 p-1.5 rounded-lg transition-all"
                title="Eliminar Proceso"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-400 p-1.5 rounded-lg hover:bg-slate-800 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="bg-slate-800 border-b border-brand-accent/20 px-6 flex items-center space-x-2 overflow-x-auto shrink-0">
          {tabs.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`py-3 px-3.5 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  isActive
                    ? 'border-indigo-600 text-indigo-900 bg-brand-dark shadow-2xs'
                    : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-200/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-brand-accent' : 'text-slate-400'}`} />
                <span>{t.label}</span>
                {t.count !== null && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                      isActive ? 'bg-brand-accent/20 text-brand-dark font-bold' : 'bg-slate-200 text-slate-300'
                    }`}
                  >
                    {t.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Modal Content Panel */}
        <div className="p-8 overflow-y-auto flex-1">
          {activeTab === 'score' && (
            <ViabilityScore
              titulo={processData.titulo_licitacion}
              entidad={processData.entidad_licitante}
              cuantia={processData.cuantia_estimada_cop}
              score={processData.score_viabilidad_go_nogo}
              resumen={processData.resumen_ejecutivo}
            />
          )}

          {activeTab === 'todo' && (
            <RequirementTodoList
              processId={processData.id}
              requisitos={processData.requisitos || []}
              onUploadDocument={onUpdateProcess}
            />
          )}

          {activeTab === 'matriz' && (
            <ComplianceMatrix processId={processData.id || ''} requisitos={processData.requisitos || []} />
          )}

          {activeTab === 'carta' && (
            <ObservationLetter markdownText={processData.carta_observaciones_markdown || ''} />
          )}

          {activeTab === 'cotizacion' && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
              <ProductsToQuoteTable items={processData.productos_servicios_a_cotizar || []} />
            </div>
          )}

          {activeTab === 'gantt' && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
              <KeyDatesTable fechas={processData.fechas_clave || []} />
            </div>
          )}

          {activeTab === 'chat' && (
            <ProcessChat
              processId={processData.id}
              processTitle={processData.titulo_licitacion}
              entidad={processData.entidad_licitante}
              score={processData.score_viabilidad_go_nogo}
            />
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-brand-dark px-6 py-3 border-t border-brand-accent/20 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span>IAC S.A.S. - Sistema RAG Licitaciones NTC-ISO 19650</span>
          <button
            onClick={onClose}
            className="bg-brand-dark border-brand-accent/20 text-white font-medium px-4 py-1.5 rounded-lg text-xs hover:bg-slate-800 transition-all"
          >
            Cerrar Pestaña
          </button>
        </div>
      </div>
    </div>
  );
}
