'use client';

import React from 'react';
import { Database, ShieldCheck, Sparkles, Upload, FolderOpen, BarChart3 } from 'lucide-react';
import IacLogo from './IacLogo';

interface HeaderProps {
  activeMainTab: 'cargar' | 'procesos' | 'metricas';
  setActiveMainTab: (tab: 'cargar' | 'procesos' | 'metricas') => void;
  activeProcessesCount?: number;
}

export default function Header({ activeMainTab, setActiveMainTab, activeProcessesCount = 0 }: HeaderProps) {
  return (
    <header className="bg-brand-light border-b border-slate-200 sticky top-0 z-50 transition-all text-brand-dark shadow-md">
      {/* Top Corporate Branding Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between border-b border-slate-200">
        <div className="flex items-center space-x-4">
          {/* Main Official IAC SVG Logo Container */}
          <div className="flex items-center shrink-0">
            <IacLogo className="h-10 w-auto object-contain" />
          </div>

          <div className="hidden sm:block border-l border-slate-800 h-8"></div>

          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base sm:text-lg font-black text-brand-dark tracking-tight flex items-center gap-1.5">
                <span>Licitaciones AI</span>
                <span className="text-brand-accent font-extrabold">SaaS CRM</span>
              </h1>
              <span className="bg-brand-accent/10 text-brand-accent text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-brand-accent/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-brand-accent" /> Bentley BIM Enterprise
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Gestión RAG & Licitaciones NTC-ISO 19650 — <span className="text-brand-dark font-mono text-[10px] bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200">NIT 811.004.721-2</span>
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="hidden lg:flex items-center space-x-3 text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-brand-accent" />
              <span>RAG Corporativo: <strong className="text-brand-dark font-semibold">RUP, EEFF 2025, ISO 19650</strong></span>
            </div>
            <span className="text-slate-300">|</span>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-accent" />
              <span>NTC-ISO 19650</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-brand-accent/10 text-brand-accent border border-brand-accent/20">
              <span className="w-2 h-2 mr-1.5 bg-brand-accent rounded-full animate-pulse"></span>
              FastAPI Online
            </span>
          </div>
        </div>
      </div>

      {/* 3 Main Pages / Tabs Navigation Bar */}
      <div className="bg-slate-50/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex items-center space-x-2 overflow-x-auto border-b border-slate-200">
        <button
          onClick={() => setActiveMainTab('cargar')}
          className={`py-3 px-5 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2.5 whitespace-nowrap ${activeMainTab === 'cargar'
            ? 'border-brand-accent text-brand-accent bg-white'
            : 'border-transparent text-slate-500 hover:text-brand-dark hover:bg-slate-100'
            }`}
        >
          <Upload className={`w-4 h-4 ${activeMainTab === 'cargar' ? 'text-brand-accent' : 'text-slate-400'}`} />
          <span>1. Carga de Pliegos & RAG</span>
        </button>

        <button
          onClick={() => setActiveMainTab('procesos')}
          className={`py-3 px-5 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2.5 whitespace-nowrap ${activeMainTab === 'procesos'
            ? 'border-brand-accent text-brand-accent bg-white'
            : 'border-transparent text-slate-500 hover:text-brand-dark hover:bg-slate-100'
            }`}
        >
          <FolderOpen className={`w-4 h-4 ${activeMainTab === 'procesos' ? 'text-brand-accent' : 'text-slate-400'}`} />
          <span>2. Procesos Licitatorios Activos</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${activeMainTab === 'procesos' ? 'bg-brand-accent text-brand-dark' : 'bg-slate-200 text-slate-500'
            }`}>
            {activeProcessesCount}
          </span>
        </button>

        <button
          onClick={() => setActiveMainTab('metricas')}
          className={`py-3 px-5 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2.5 whitespace-nowrap ${activeMainTab === 'metricas'
            ? 'border-brand-accent text-brand-accent bg-white'
            : 'border-transparent text-slate-500 hover:text-brand-dark hover:bg-slate-100'
            }`}
        >
          <BarChart3 className={`w-4 h-4 ${activeMainTab === 'metricas' ? 'text-brand-accent' : 'text-slate-400'}`} />
          <span>3. Dashboard de Métricas CRM</span>
        </button>
      </div>
    </header>
  );
}
