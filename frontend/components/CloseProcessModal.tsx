'use client';

import React, { useState } from 'react';
import { X, Trophy, XCircle, CheckCircle2, AlertTriangle, MessageSquare } from 'lucide-react';

interface CloseProcessModalProps {
  isOpen: boolean;
  onClose: () => void;
  processData: any;
  targetState: 'Cerrado Ganado' | 'Cerrado Perdido';
  onConfirm: (processId: string, nuevoEstado: string, motivoCierre: string) => Promise<void>;
}

const PREDEFINED_REASONS_WON = [
  'Propuesta económica competitiva y óptima',
  'Cumplimiento 100% de la capacidad técnica, RUP y EEFF (IAC S.A.S.)',
  'Diferenciación tecnológica por Suite Bentley BIM y NTC-ISO 19650',
  'Adjudicación por mayor puntuación en evaluación global',
  'Otro motivo'
];

const PREDEFINED_REASONS_LOST = [
  'Precio del competidor más bajo / descuento agresivo',
  'Inhabilitación por requisito técnico o experiencia específica',
  'Proceso declarado desierto o cancelado por la entidad licitante',
  'Descalificación por no cumplir aclaraciones en adenda',
  'Otro motivo'
];

export default function CloseProcessModal({
  isOpen,
  onClose,
  processData,
  targetState,
  onConfirm,
}: CloseProcessModalProps) {
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [customNotes, setCustomNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isOpen || !processData) return null;

  const isWon = targetState === 'Cerrado Ganado';
  const reasonList = isWon ? PREDEFINED_REASONS_WON : PREDEFINED_REASONS_LOST;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalReason =
      selectedReason === 'Otro motivo'
        ? customNotes
        : selectedReason + (customNotes ? ` — ${customNotes}` : '');

    if (!finalReason.trim()) {
      alert('Por favor selecciona o escribe un motivo de cierre.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onConfirm(processData.id, targetState, finalReason);
      onClose();
      setSelectedReason('');
      setCustomNotes('');
    } catch (err) {
      console.error('Error cerrando proceso:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-brand-dark border-brand-accent/20/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-brand-dark w-full max-w-lg rounded-2xl shadow-2xl border border-brand-accent/20 overflow-hidden">
        {/* Header */}
        <div
          className={`p-6 flex items-center justify-between border-b ${
            isWon
              ? 'bg-brand-accent text-white border-emerald-700'
              : 'bg-rose-600 text-white border-rose-700'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-brand-dark/10 backdrop-blur-md">
              {isWon ? <Trophy className="w-6 h-6 text-white" /> : <XCircle className="w-6 h-6 text-white" />}
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                Confirmar Cierre de Proceso
              </span>
              <h3 className="text-base font-black text-white">
                {isWon ? 'Marcar como Cerrado Ganado' : 'Marcar como Cerrado Perdido'}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1.5 rounded-lg hover:bg-brand-dark/10 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Process Info */}
        <div className="p-6 bg-brand-dark border-brand-accent/20 border-b border-brand-accent/20">
          <div className="text-xs font-mono font-bold text-brand-accent bg-brand-accent/10 border border-indigo-100 px-2 py-0.5 rounded w-fit mb-1">
            {processData.id}
          </div>
          <h4 className="text-sm font-bold text-white line-clamp-2">
            {processData.titulo_licitacion}
          </h4>
          <p className="text-xs text-slate-500 mt-1">
            Entidad: <span className="font-medium text-slate-300">{processData.entidad_licitante}</span>
          </p>
          <p className="text-xs font-bold text-slate-300 mt-0.5">
            Cuantía: ${(processData.cuantia_estimada_cop / 1_000_000).toFixed(0)}M COP
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Motivo Principal de {isWon ? 'Adjudicación (Ganado)' : 'Pérdida (Perdido)'} *
            </label>

            <div className="space-y-2">
              {reasonList.map((reason) => {
                const isSelected = selectedReason === reason;
                return (
                  <button
                    type="button"
                    key={reason}
                    onClick={() => setSelectedReason(reason)}
                    className={`w-full text-left p-3 rounded-xl border text-xs font-semibold transition-all flex items-center justify-between ${
                      isSelected
                        ? isWon
                          ? 'bg-brand-accent/10 border-brand-accent text-emerald-950 ring-2 ring-brand-accent/20'
                          : 'bg-rose-50 border-rose-500 text-rose-950 ring-2 ring-rose-500/20'
                        : 'bg-brand-dark border-brand-accent/20 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <span>{reason}</span>
                    {isSelected && (
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          isWon ? 'text-brand-accent' : 'text-rose-600'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
              Observaciones o Detalles Adicionales
            </label>
            <textarea
              rows={3}
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder={
                isWon
                  ? 'Ej: Contrato adjudicado por la ANI con resolución N° 849-2026. Inicio de ejecución en 15 días.'
                  : 'Ej: El competidor A ofreció un 12% de descuento adicional en licenciamiento BIM.'
              }
              className="w-full p-3 rounded-xl border border-slate-700 focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/20 text-xs text-white placeholder:text-slate-400 outline-none transition-all resize-none"
            />
          </div>

          {/* Footer actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-400 hover:bg-slate-800 rounded-xl transition-all"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={isSubmitting || !selectedReason}
              className={`px-5 py-2 text-xs font-bold text-white rounded-xl shadow-md transition-all flex items-center gap-1.5 ${
                isWon
                  ? 'bg-brand-accent hover:bg-brand-accent disabled:bg-slate-300'
                  : 'bg-rose-600 hover:bg-slate-700 disabled:bg-slate-300'
              }`}
            >
              {isSubmitting ? (
                <span>Guardando...</span>
              ) : (
                <>
                  {isWon ? <Trophy className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  <span>Confirmar {isWon ? 'Cierre Ganado' : 'Cierre Perdido'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
