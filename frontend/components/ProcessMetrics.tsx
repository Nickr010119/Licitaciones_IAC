'use client';

import React, { useState } from 'react';
import {
  TrendingUp,
  Trophy,
  XCircle,
  PieChart,
  DollarSign,
  Activity,
  Award,
  BarChart3,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface ProcessMetricsProps {
  processes: any[];
}

export default function ProcessMetrics({ processes }: ProcessMetricsProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'viability' | 'reasons'>('overview');

  const activeProcesses = processes.filter((p) => !p.estado_proceso || p.estado_proceso === 'Activo');
  const wonProcesses = processes.filter((p) => p.estado_proceso === 'Cerrado Ganado');
  const lostProcesses = processes.filter((p) => p.estado_proceso === 'Cerrado Perdido');
  const closedProcesses = processes.filter((p) => p.estado_proceso && p.estado_proceso !== 'Activo');

  const totalActiveCOP = activeProcesses.reduce((acc, p) => acc + (p.cuantia_estimada_cop || 0), 0);
  const totalWonCOP = wonProcesses.reduce((acc, p) => acc + (p.cuantia_estimada_cop || 0), 0);
  const totalLostCOP = lostProcesses.reduce((acc, p) => acc + (p.cuantia_estimada_cop || 0), 0);
  const grandTotalCOP = totalActiveCOP + totalWonCOP + totalLostCOP;

  const closedTotal = wonProcesses.length + lostProcesses.length;
  const winRate = closedTotal > 0 ? Math.round((wonProcesses.length / closedTotal) * 100) : 0;

  const validScores = processes.filter((p) => typeof p.score_viabilidad_go_nogo === 'number');
  const avgScore =
    validScores.length > 0
      ? Math.round(validScores.reduce((acc, p) => acc + p.score_viabilidad_go_nogo, 0) / validScores.length)
      : 0;

  const highViabilityCount = processes.filter((p) => p.score_viabilidad_go_nogo >= 80).length;
  const mediumViabilityCount = processes.filter(
    (p) => p.score_viabilidad_go_nogo >= 50 && p.score_viabilidad_go_nogo < 80
  ).length;
  const lowViabilityCount = processes.filter((p) => p.score_viabilidad_go_nogo < 50).length;

  const formatCOP = (val: number) => {
    if (val >= 1_000_000_000) {
      return `$${(val / 1_000_000_000).toFixed(1)}B COP`;
    } else if (val >= 1_000_000) {
      return `$${(val / 1_000_000).toFixed(0)}M COP`;
    }
    return `$${val.toLocaleString('es-CO')} COP`;
  };

  const totalCount = processes.length || 1;
  const pctActive = Math.round((activeProcesses.length / totalCount) * 100);
  const pctWon = Math.round((wonProcesses.length / totalCount) * 100);
  const pctLost = Math.round((lostProcesses.length / totalCount) * 100);

  return (
    <div className="bg-brand-dark rounded-2xl border border-brand-accent/20 p-8 sm:p-7 shadow-sm mb-8 transition-all">
      {/* Header & Navigation Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-100">
        <div>
          <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2.5 tracking-tight">
            <PieChart className="w-5 h-5 text-amber-500 shrink-0" />
            Dashboard de Métricas CRM & Desempeño Licitatorio
          </h2>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            Analítica en tiempo real basada en cierres ganados/perdidos y volumen total evaluado para <strong>IAC S.A.S.</strong>
          </p>
        </div>

        <div className="flex items-center space-x-1.5 bg-slate-800 p-1.5 rounded-xl shrink-0 border border-brand-accent/20">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'overview'
                ? 'bg-brand-dark text-amber-400 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Visión General KPIs
          </button>
          <button
            onClick={() => setActiveTab('viability')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'viability'
                ? 'bg-brand-dark text-amber-400 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Rango Viabilidad
          </button>
          <button
            onClick={() => setActiveTab('reasons')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'reasons'
                ? 'bg-brand-dark text-amber-400 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Motivos de Cierre
          </button>
        </div>
      </div>

      {/* KPI Cards Grid with Generous Padding */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        {/* Card 1: Pipeline Activo (Negro Obsidiana con Acento Amarillo) */}
        <div className="bg-brand-dark text-white p-8 rounded-2xl border border-slate-800 shadow-md hover:border-amber-400/50 transition-all flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              Pipeline Activo
            </span>
            <div className="p-2 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/20 shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>

          <div className="my-1">
            <div className="text-2xl sm:text-3xl font-black text-white leading-none">
              {activeProcesses.length} <span className="text-xs font-semibold text-slate-400">procesos</span>
            </div>
            <p className="text-base font-black text-amber-400 mt-2">
              {formatCOP(totalActiveCOP)}
            </p>
          </div>

          <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400 font-medium">
            En estructuración y adendas.
          </div>
        </div>

        {/* Card 2: Licitaciones Ganadas (Verde Esmeralda) */}
        <div className="bg-brand-dark text-white p-8 rounded-2xl border border-brand-accent/20 shadow-md transition-all flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-brand-accent uppercase tracking-wider">
              Cerrado Ganado
            </span>
            <div className="p-2 rounded-xl bg-brand-accent/20 text-emerald-400 border border-brand-accent/30 shrink-0">
              <Trophy className="w-4 h-4" />
            </div>
          </div>

          <div className="my-1">
            <div className="text-2xl sm:text-3xl font-black text-white leading-none">
              {wonProcesses.length} <span className="text-xs font-semibold text-emerald-200">adjudicados</span>
            </div>
            <p className="text-base font-black text-brand-accent mt-2">
              {formatCOP(totalWonCOP)}
            </p>
          </div>

          <div className="pt-3 border-t border-emerald-900 text-[11px] text-emerald-200 font-medium">
            Contratos ganados por IAC S.A.S.
          </div>
        </div>

        {/* Card 3: Licitaciones Perdidas (Rojo Carmesí) */}
        <div className="bg-brand-dark text-white p-8 rounded-2xl border border-brand-accent/20 shadow-md transition-all flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Cerrado Perdido
            </span>
            <div className="p-2 rounded-xl bg-slate-700/20 text-rose-400 border border-rose-500/30 shrink-0">
              <XCircle className="w-4 h-4" />
            </div>
          </div>

          <div className="my-1">
            <div className="text-2xl sm:text-3xl font-black text-white leading-none">
              {lostProcesses.length} <span className="text-xs font-semibold text-rose-200">descartados</span>
            </div>
            <p className="text-base font-black text-slate-400 mt-2">
              {formatCOP(totalLostCOP)}
            </p>
          </div>

          <div className="pt-3 border-t border-rose-900 text-[11px] text-rose-200 font-medium">
            Licitaciones no adjudicadas.
          </div>
        </div>

        {/* Card 4: Tasa de Éxito & Score (Negro con Acento Amarillo) */}
        <div className="bg-brand-dark border-brand-accent/20 text-white p-8 rounded-2xl border border-amber-400/30 shadow-md transition-all flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
              Tasa de Éxito (Win Rate)
            </span>
            <div className="p-2 rounded-xl bg-amber-400/20 text-amber-400 border border-amber-400/40 shrink-0">
              <Award className="w-4 h-4" />
            </div>
          </div>

          <div className="my-1">
            <div className="flex items-baseline justify-between gap-2">
              <div className="text-2xl sm:text-3xl font-black text-amber-400 leading-none">{winRate}%</div>
              <span className="text-xs font-bold text-slate-300">Score Avg: {avgScore}/100</span>
            </div>
            <div className="w-full bg-slate-800 h-2.5 rounded-full mt-3 overflow-hidden border border-slate-700">
              <div
                className="bg-amber-400 h-full transition-all duration-500"
                style={{ width: `${winRate}%` }}
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400 font-medium">
            {closedTotal > 0 ? `${wonProcesses.length} de ${closedTotal} cierres ganados.` : 'Sin cierres finalizados.'}
          </div>
        </div>
      </div>

      {/* Tab Panels */}
      {activeTab === 'overview' && (
        <div className="bg-brand-dark border-brand-accent/20 rounded-2xl p-8 border border-brand-accent/20 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-amber-500 shrink-0" />
              Distribución Total del Pipeline CRM
            </h4>
            <span className="text-xs text-slate-400">
              Volumen Total Evaluado: <strong className="text-white font-bold">{formatCOP(grandTotalCOP)}</strong>
            </span>
          </div>

          <div className="w-full bg-slate-200 h-4 rounded-full overflow-hidden flex shadow-inner my-2">
            <div
              style={{ width: `${pctActive}%` }}
              className="bg-brand-dark h-full transition-all duration-500"
              title={`Activos: ${pctActive}%`}
            />
            <div
              style={{ width: `${pctWon}%` }}
              className="bg-brand-accent h-full transition-all duration-500"
              title={`Ganados: ${pctWon}%`}
            />
            <div
              style={{ width: `${pctLost}%` }}
              className="bg-slate-700 h-full transition-all duration-500"
              title={`Perdidos: ${pctLost}%`}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between text-xs text-slate-200 pt-1 font-semibold gap-2">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-brand-dark inline-block border border-amber-400" />
              <span>Activos ({activeProcesses.length} / {pctActive}%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-brand-accent inline-block" />
              <span>Ganados ({wonProcesses.length} / {pctWon}%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-slate-700 inline-block" />
              <span>Perdidos ({lostProcesses.length} / {pctLost}%)</span>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'viability' && (
        <div className="bg-brand-dark border-brand-accent/20 rounded-2xl p-8 border border-brand-accent/20 space-y-4">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500 shrink-0" />
            Desglose por Tier de Viabilidad Go/No-Go
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-brand-dark p-6 rounded-2xl border border-brand-accent/30 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900">Alto (&ge; 80 pts)</span>
                <span className="text-xs font-black text-emerald-900 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-brand-accent/40">
                  {highViabilityCount}
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Licitaciones con altísimo cumplimiento RUP y de perfil corporativo IAC.
              </p>
            </div>

            <div className="bg-brand-dark p-6 rounded-2xl border border-amber-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-950">Medio (50 - 79 pts)</span>
                <span className="text-xs font-black text-amber-950 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                  {mediumViabilityCount}
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Requiere aclaración por observaciones NTC-ISO 19650 o adendas.
              </p>
            </div>

            <div className="bg-brand-dark p-6 rounded-2xl border border-rose-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-brand-dark">Bajo (&lt; 50 pts)</span>
                <span className="text-xs font-black text-brand-dark bg-slate-200 px-2.5 py-0.5 rounded-full border border-slate-300">
                  {lowViabilityCount}
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Alto riesgo financiero o inhabilitación técnica de la oferta.
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'reasons' && (
        <div className="bg-brand-dark border-brand-accent/20 rounded-2xl p-8 border border-brand-accent/20 space-y-4">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
            Motivos de Cierre Registrados en CRM
          </h4>

          {closedProcesses.length === 0 ? (
            <p className="text-xs text-slate-500 italic py-2">
              Aún no hay motivos de cierre registrados. Cierra una licitación marcándola como Ganada o Perdida para nutrir las métricas CRM.
            </p>
          ) : (
            <div className="space-y-3">
              {closedProcesses.map((proc) => {
                const isWon = proc.estado_proceso === 'Cerrado Ganado';
                return (
                  <div
                    key={proc.id}
                    className="p-4 bg-brand-dark rounded-2xl border border-brand-accent/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs shadow-sm"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-200 bg-slate-800 px-2.5 py-0.5 rounded-md border border-brand-accent/20">
                          {proc.id}
                        </span>
                        <span
                          className={`font-bold px-2.5 py-0.5 rounded-full text-[10px] ${
                            isWon ? 'bg-emerald-100 text-brand-accent border border-brand-accent/40' : 'bg-slate-200 text-slate-700 border border-slate-300'
                          }`}
                        >
                          {proc.estado_proceso}
                        </span>
                      </div>
                      <p className="font-bold text-white line-clamp-1">
                        {proc.titulo_licitacion}
                      </p>
                    </div>

                    <div className="bg-brand-dark border-brand-accent/20 p-3 rounded-xl border border-brand-accent/20 text-slate-200 max-w-md w-full">
                      <span className="font-bold text-[11px] text-slate-500 block mb-0.5">Motivo de cierre:</span>
                      <span className="text-xs font-medium">{proc.motivo_cierre || 'Sin motivo registrado'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
