'use client';

import React, { useState } from 'react';
import { X, Trash2, AlertTriangle } from 'lucide-react';

interface DeleteProcessModalProps {
  isOpen: boolean;
  onClose: () => void;
  processData: any;
  onConfirmDelete: (processId: string) => Promise<void>;
}

export default function DeleteProcessModal({
  isOpen,
  onClose,
  processData,
  onConfirmDelete,
}: DeleteProcessModalProps) {
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  if (!isOpen || !processData) return null;

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onConfirmDelete(processData.id);
      onClose();
    } catch (err) {
      console.error('Error eliminando el proceso:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-brand-dark border-brand-accent/20/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-brand-dark w-full max-w-md rounded-2xl shadow-2xl border border-brand-accent/20 overflow-hidden">
        {/* Header */}
        <div className="bg-rose-600 text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-brand-dark/10 backdrop-blur-md">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                Confirmación de Eliminación
              </span>
              <h3 className="text-base font-black text-white">Eliminar Proceso Licitatorio</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1.5 rounded-lg hover:bg-brand-dark/10 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 space-y-4">
          <p className="text-xs text-slate-400">
            ¿Estás seguro de que deseas eliminar permanentemente este proceso de la base de datos y la vista activa? Esta acción <strong>no se puede deshacer</strong>.
          </p>

          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 space-y-1">
            <div className="text-xs font-mono font-bold text-slate-700 bg-slate-200 border border-slate-300 px-2 py-0.5 rounded w-fit">
              {processData.id}
            </div>
            <h4 className="text-xs font-bold text-white line-clamp-2">
              {processData.titulo_licitacion}
            </h4>
            <p className="text-[11px] text-slate-500">
              Entidad: <span className="font-medium text-slate-300">{processData.entidad_licitante}</span>
            </p>
            <p className="text-[11px] font-bold text-slate-700">
              Cuantía: ${(processData.cuantia_estimada_cop / 1_000_000).toFixed(0)}M COP
            </p>
          </div>

          <div className="pt-2 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-400 hover:bg-slate-800 rounded-xl transition-all"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 disabled:bg-slate-300 rounded-xl shadow-md transition-all flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" />
              <span>{isDeleting ? 'Eliminando...' : 'Eliminar Definitive'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
