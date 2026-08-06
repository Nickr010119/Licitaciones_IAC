'use client';

import React from 'react';
import { Award, Building2, DollarSign, CheckCircle2, ShieldAlert, Sparkles, Building } from 'lucide-react';

interface ViabilityScoreProps {
  titulo: string;
  entidad: string;
  cuantia: number;
  score: number;
  resumen: string;
}

export default function ViabilityScore({
  titulo,
  entidad,
  cuantia,
  score,
  resumen,
}: ViabilityScoreProps) {
  const cuantiaFormatted = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(cuantia);

  const isGo = score >= 75;
  const isWarning = score >= 50 && score < 75;
  
  const scoreColor = isGo
    ? 'text-brand-accent border-brand-accent'
    : isWarning
    ? 'text-amber-400 border-amber-400'
    : 'text-rose-500 border-rose-500';

  const badgeBg = isGo
    ? 'bg-brand-dark text-brand-accent border-brand-accent/30'
    : isWarning
    ? 'bg-amber-950/80 text-amber-300 border-amber-800'
    : 'bg-slate-900 text-slate-400 border-slate-800';

  return (
    <div className="bg-brand-dark rounded-2xl border border-brand-accent/20 p-8 shadow-sm mb-8">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-brand-dark text-amber-400 text-xs font-bold px-3 py-1 rounded-full border border-slate-800 shadow-2xs flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-amber-400" />
              Proponente: INGENIERÍA ASISTIDA POR COMPUTADOR S.A.S. (IAC S.A.S.)
            </span>
            <span className="bg-slate-800 text-slate-200 text-xs font-mono font-bold px-2.5 py-1 rounded-full border border-brand-accent/20">
              NIT 811.004.721-2
            </span>
            <span className={`text-xs font-bold px-3 py-1 rounded-full border flex items-center gap-1 ${badgeBg}`}>
              {isGo ? <CheckCircle2 className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
              Recomendación: {isGo ? 'VIABLE (GO)' : 'REQUIERE REVISIÓN (NO-GO)'}
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight leading-snug">
            {titulo}
          </h2>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1 font-medium">
            <div className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-amber-500" />
              <span>Entidad Licitante: <strong>{entidad}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-brand-accent" />
              <span>Cuantía Estimada: <strong className="text-white font-bold">{cuantiaFormatted} COP</strong></span>
            </div>
          </div>
        </div>

        {/* Radial Viability Score Card (Obsidian Black Card with Gold Accent) */}
        <div className="flex items-center gap-4 bg-brand-dark text-white p-4 rounded-2xl border border-slate-800 shrink-0 w-full lg:w-auto shadow-md">
          <div className="relative flex items-center justify-center w-24 h-24">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-200"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className={scoreColor}
                strokeDasharray={`${score}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-black text-amber-400 leading-none">{score}</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">/ 100</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1 text-xs font-bold text-white">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Score Viabilidad IAC</span>
            </div>
            <p className="text-xs text-slate-400 max-w-[140px] leading-tight">
              Auditado contra RUP 2026 y EEFF auditados 2025
            </p>
          </div>
        </div>
      </div>

      {/* Executive Summary Box */}
      <div className="mt-4 bg-brand-dark border-brand-accent/20 text-white p-4 rounded-xl border border-slate-800">
        <div className="flex items-center gap-2 mb-1.5">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider">Resumen Ejecutivo RAG - IAC S.A.S. (NIT 811.004.721-2)</h3>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed font-normal">
          {resumen}
        </p>
      </div>
    </div>
  );
}
