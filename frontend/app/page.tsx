'use client';

import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import FileUpload from '../components/FileUpload';
import ProcessMetrics from '../components/ProcessMetrics';
import ProcessDetailModal from '../components/ProcessDetailModal';
import CloseProcessModal from '../components/CloseProcessModal';
import DeleteProcessModal from '../components/DeleteProcessModal';
import ViabilityScore from '../components/ViabilityScore';
import ComplianceMatrix from '../components/ComplianceMatrix';
import ObservationLetter from '../components/ObservationLetter';
import KeyDatesTable from '../components/KeyDatesTable';
import ProcessChat from '../components/ProcessChat';
import RequirementTodoList from '../components/RequirementTodoList';
import ProductsToQuoteTable from '../components/ProductsToQuoteTable';

import {
  Layers,
  Award,
  FileEdit,
  Calculator,
  Calendar,
  FolderOpen,
  Plus,
  ExternalLink,
  CheckCircle2,
  Building,
  ChevronRight,
  Trophy,
  XCircle,
  Trash2,
  History,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Upload,
  BarChart3,
  MessageSquare,
  CheckSquare,
  ShoppingCart
} from 'lucide-react';

export default function Home() {
  // Main Navigation Tabs State: 'cargar' | 'procesos' | 'metricas'
  const [activeMainTab, setActiveMainTab] = useState<'cargar' | 'procesos' | 'metricas'>('procesos');

  const [processes, setProcesses] = useState<any[]>([]);
  const [selectedProcessId, setSelectedProcessId] = useState<string | null>(null);
  const [modalProcessData, setModalProcessData] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [viewClosedHistory, setViewClosedHistory] = useState<boolean>(false);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals for Close & Delete actions
  const [closeModalProc, setCloseModalProc] = useState<any | null>(null);
  const [closeTargetState, setCloseTargetState] = useState<'Cerrado Ganado' | 'Cerrado Perdido'>('Cerrado Ganado');
  const [deleteModalProc, setDeleteModalProc] = useState<any | null>(null);

  // Deliverable tabs inside active process workspace
  const [activeTab, setActiveTab] = useState<'score' | 'todo' | 'matriz' | 'carta' | 'cotizacion' | 'gantt' | 'chat'>('score');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  // Fetch processes on load from database/backend
  useEffect(() => {
    async function loadInitialData() {
      setIsLoading(true);
      try {
        const res = await fetch(`${apiUrl}/api/procesos`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setProcesses(data);
            const activeFirst = data.find((p) => !p.estado_proceso || p.estado_proceso === 'Activo') || data[0];
            setSelectedProcessId(activeFirst.id);
          }
        }
      } catch (err) {
        console.log('Error conectando con backend:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadInitialData();
  }, [apiUrl]);

  const handleNewProcessCreated = (newProc: any) => {
    setProcesses((prev) => {
      const exists = prev.some((p) => p.id === newProc.id);
      if (exists) return prev.map((p) => (p.id === newProc.id ? newProc : p));
      return [newProc, ...prev];
    });
    if (newProc?.id) {
      setSelectedProcessId(newProc.id);
    }
    setModalProcessData(newProc);

    // Auto-switch to active processes view when analysis completes
    setActiveMainTab('procesos');
    setIsModalOpen(true);
  };

  const openCloseModal = (proc: any, targetState: 'Cerrado Ganado' | 'Cerrado Perdido') => {
    setCloseModalProc(proc);
    setCloseTargetState(targetState);
  };

  const openDeleteModal = (proc: any) => {
    setDeleteModalProc(proc);
  };

  const handleStatusChangeWithReason = async (
    processId: string,
    nuevoEstado: string,
    motivoCierre: string
  ) => {
    try {
      const res = await fetch(`${apiUrl}/api/procesos/${processId}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nuevo_estado: nuevoEstado,
          motivo_cierre: motivoCierre,
        }),
      });

      if (res.ok) {
        const updatedProc = await res.json();
        setProcesses((prev) => prev.map((p) => (p.id === processId ? updatedProc : p)));

        if (modalProcessData?.id === processId) {
          setModalProcessData(updatedProc);
        }

        const remainingActive = processes.filter(
          (p) => p.id !== processId && (!p.estado_proceso || p.estado_proceso === 'Activo')
        );
        if (selectedProcessId === processId && remainingActive.length > 0) {
          setSelectedProcessId(remainingActive[0].id);
        }
      }
    } catch (err) {
      console.error('Error actualizando estado del proceso:', err);
    }
  };

  const handleReopenProcess = async (processId: string) => {
    try {
      const res = await fetch(`${apiUrl}/api/procesos/${processId}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nuevo_estado: 'Activo', motivo_cierre: null }),
      });

      if (res.ok) {
        const updatedProc = await res.json();
        setProcesses((prev) => prev.map((p) => (p.id === processId ? updatedProc : p)));
        if (modalProcessData?.id === processId) {
          setModalProcessData(updatedProc);
        }
        setSelectedProcessId(processId);
      }
    } catch (err) {
      console.error('Error reabriendo proceso:', err);
    }
  };

  const handleDeleteProcessConfirm = async (processId: string) => {
    try {
      const res = await fetch(`${apiUrl}/api/procesos/${processId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setProcesses((prev) => prev.filter((p) => p.id !== processId));
        if (modalProcessData?.id === processId) {
          setIsModalOpen(false);
          setModalProcessData(null);
        }
        const remaining = processes.filter((p) => p.id !== processId);
        if (selectedProcessId === processId && remaining.length > 0) {
          setSelectedProcessId(remaining[0].id);
        }
      }
    } catch (err) {
      console.error('Error eliminando proceso:', err);
    }
  };

  const handleToggleRequirementInState = (procId: string, reqId: string, completado: boolean) => {
    setProcesses((prev) =>
      prev.map((p) => {
        if (p.id === procId) {
          const reqs = (p.requisitos || []).map((r: any) =>
            r.id === reqId ? { ...r, completado } : r
          );
          return { ...p, requisitos: reqs };
        }
        return p;
      })
    );
  };

  const handleUpdateProcessInState = (updatedProcess: any) => {
    setProcesses((prev) =>
      prev.map((p) => (p.id === updatedProcess.id ? updatedProcess : p))
    );
    if (modalProcessData?.id === updatedProcess.id) {
      setModalProcessData(updatedProcess);
    }
  };

  // Filter processes based on search query
  const filteredProcesses = processes.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.id?.toLowerCase().includes(q) ||
      p.titulo_licitacion?.toLowerCase().includes(q) ||
      p.entidad_licitante?.toLowerCase().includes(q)
    );
  });

  const activeProcesses = filteredProcesses.filter((p) => !p.estado_proceso || p.estado_proceso === 'Activo');
  const closedProcesses = filteredProcesses.filter((p) => p.estado_proceso && p.estado_proceso !== 'Activo');

  const selectedProcess = processes.find((p) => p.id === selectedProcessId) || activeProcesses[0] || processes[0];

  return (
    <div className="min-h-screen bg-brand-light flex flex-col font-sans antialiased text-brand-dark">
      {/* Header with 3 Main Navigation Tabs */}
      <Header
        activeMainTab={activeMainTab}
        setActiveMainTab={setActiveMainTab}
        activeProcessesCount={activeProcesses.length}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ======================================================== */}
        {/* PESTAÑA 1: CARGA DE PLIEGOS & DIAGNÓSTICO RAG            */}
        {/* ======================================================== */}
        {activeMainTab === 'cargar' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="bg-brand-dark text-white p-8 sm:p-10 rounded-3xl border border-brand-accent/20 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="bg-brand-accent text-brand-dark text-[11px] font-black px-3 py-0.5 rounded-full uppercase tracking-wider">
                    Pestaña 1
                  </span>
                  <span className="text-xs font-mono text-slate-300 font-bold">
                    US-001 — Carga & RAG
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  Carga de Pliegos de Condiciones & Diagnóstico RAG
                </h2>
                <p className="text-xs text-slate-400 max-w-2xl">
                  Sube los pliegos definitivos, términos de referencia y anexos BIM. El motor AI evaluará de forma instantánea la viabilidad contra la capacidad de IAC S.A.S.
                </p>
              </div>

              {activeProcesses.length > 0 && (
                <button
                  onClick={() => setActiveMainTab('procesos')}
                  className="bg-brand-accent hover:bg-amber-500 text-brand-dark text-xs font-bold px-4 py-2.5 rounded-xl shadow-md flex items-center gap-2 transition-all shrink-0"
                >
                  <FolderOpen className="w-4 h-4 text-brand-dark" />
                  <span>Ver Procesos Activos ({activeProcesses.length})</span>
                </button>
              )}
            </div>

            <FileUpload
              onAnalysisComplete={handleNewProcessCreated}
              isLoading={isLoading}
              setIsLoading={setIsLoading}
            />
          </div>
        )}

        {/* ======================================================== */}
        {/* PESTAÑA 2: PROCESOS LICITATORIOS ACTIVOS & ESPACIO DE TRABAJO */}
        {/* ======================================================== */}
        {activeMainTab === 'procesos' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Search & Filter Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-brand-dark p-6 sm:p-8 rounded-3xl border border-brand-accent/20 shadow-md">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar procesos por ID, título o entidad licitante..."
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-900/50 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-400 focus:bg-slate-900 focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/20 outline-none transition-all"
                />
              </div>

              <div className="flex items-center space-x-3 text-xs text-slate-300 font-medium">
                <div className="flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                  <span>Filtro: <strong>{activeProcesses.length} activos</strong> / <strong>{closedProcesses.length} cerrados</strong></span>
                </div>

                <button
                  onClick={() => setActiveMainTab('cargar')}
                  className="bg-brand-accent text-brand-dark hover:bg-amber-500 text-sm font-bold px-5 py-3 rounded-xl transition-all flex items-center gap-2 shadow-md"
                >
                  <Plus className="w-4 h-4 text-brand-dark" />
                  <span>Nuevo Pliego</span>
                </button>
              </div>
            </div>

            {/* Active Processes Grid Section */}
            <div className="bg-brand-dark rounded-3xl border border-brand-accent/20 p-8 sm:p-10 shadow-lg space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2.5">
                    <FolderOpen className="w-5 h-5 text-brand-accent shrink-0" />
                    Procesos Licitatorios Activos ({activeProcesses.length})
                  </h2>
                  <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                    Licitaciones en estructuración. Al marcar como <strong className="text-white">Ganado</strong> o <strong className="text-white">Perdido</strong>, se solicita la causal y se registra en el historial CRM.
                  </p>
                </div>

                {closedProcesses.length > 0 && (
                  <button
                    onClick={() => setViewClosedHistory(!viewClosedHistory)}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-4 py-2.5 rounded-xl border border-slate-700 transition-all flex items-center gap-1.5 shrink-0 shadow-2xs"
                  >
                    <History className="w-4 h-4 text-slate-300" />
                    <span>{viewClosedHistory ? 'Ocultar Cierres' : `Ver Cierres (${closedProcesses.length})`}</span>
                  </button>
                )}
              </div>

              {activeProcesses.length === 0 ? (
                <div className="p-10 text-center bg-slate-900/50 rounded-2xl border border-dashed border-slate-700">
                  <FolderOpen className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-300">No hay procesos activos que coincidan con la búsqueda.</p>
                  <p className="text-xs text-slate-400 mt-2">
                    <button
                      onClick={() => setActiveMainTab('cargar')}
                      className="text-brand-accent font-bold hover:underline"
                    >
                      Haz clic aquí para cargar un nuevo pliego de condiciones.
                    </button>
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {activeProcesses.map((proc) => {
                    const isSelected = proc.id === selectedProcessId;
                    return (
                      <div
                        key={proc.id}
                        className={`p-8 rounded-2xl border transition-all ease-out duration-200 text-left flex flex-col justify-between space-y-6 cursor-pointer ${
                          isSelected
                            ? 'bg-brand-dark border-brand-accent shadow-lg ring-2 ring-brand-accent/30 scale-[1.02]'
                            : 'bg-slate-900/50 hover:bg-brand-dark border-slate-800 hover:border-brand-accent hover:shadow-md'
                        }`}
                        onClick={() => setSelectedProcessId(proc.id)}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-brand-dark bg-brand-accent px-2.5 py-1 rounded-md border border-brand-accent shadow-2xs">
                              {proc.id}
                            </span>
                            <span className="text-xs font-bold px-3 py-1 rounded-full bg-brand-accent/10 text-brand-accent border border-brand-accent/30">
                              Score: {proc.score_viabilidad_go_nogo}/100
                            </span>
                          </div>

                          <h3 className="text-xs sm:text-sm font-bold text-white line-clamp-2 leading-snug">
                            {proc.titulo_licitacion}
                          </h3>

                          <p className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
                            <Building className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            <span className="truncate">{proc.entidad_licitante}</span>
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-800 flex flex-col space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-white">
                              Cuantía: ${(proc.cuantia_estimada_cop / 1_000_000).toFixed(0)}M COP
                            </span>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedProcessId(proc.id);
                                setModalProcessData(proc);
                                setIsModalOpen(true);
                              }}
                              className="bg-brand-accent hover:bg-amber-500 text-brand-dark text-xs font-bold px-3.5 py-1.5 rounded-xl shadow-2xs flex items-center gap-1.5 transition-all"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              Abrir Modal
                            </button>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center space-x-2 pt-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openCloseModal(proc, 'Cerrado Ganado');
                              }}
                              className="flex-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300/80 text-xs font-bold py-2 px-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all"
                              title="Marcar como Ganado"
                            >
                              <Trophy className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span>Ganado</span>
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openCloseModal(proc, 'Cerrado Perdido');
                              }}
                              className="flex-1 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300/80 text-xs font-bold py-2 px-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all"
                              title="Marcar como Perdido"
                            >
                              <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                              <span>Perdido</span>
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openDeleteModal(proc);
                              }}
                              className="bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 p-2 rounded-xl transition-all shrink-0"
                              title="Eliminar Proceso"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Closed Processes History Section */}
            {viewClosedHistory && closedProcesses.length > 0 && (
              <div className="bg-slate-100/90 rounded-2xl border border-slate-300/80 p-6 sm:p-7 shadow-sm animate-fadeIn space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <History className="w-4 h-4 text-slate-700" />
                    Historial de Procesos Cerrados ({closedProcesses.length})
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {closedProcesses.map((proc) => {
                    const isWon = proc.estado_proceso === 'Cerrado Ganado';
                    return (
                      <div
                        key={proc.id}
                        className={`p-6 rounded-2xl border bg-white flex flex-col justify-between space-y-4 ${
                          isWon ? 'border-emerald-300 shadow-sm' : 'border-rose-200 shadow-sm'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                              {proc.id}
                            </span>
                            <span
                              className={`text-xs font-bold px-3 py-1 rounded-full border ${
                                isWon
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  : 'bg-rose-100 text-rose-800 border-rose-300'
                              }`}
                            >
                              {proc.estado_proceso}
                            </span>
                          </div>

                          <h4 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                            {proc.titulo_licitacion}
                          </h4>

                          <p className="text-xs text-slate-500">
                            Entidad: {proc.entidad_licitante}
                          </p>

                          {proc.motivo_cierre && (
                            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-xs text-slate-700">
                              <span className="font-bold text-slate-500 block mb-0.5">Motivo Cierre:</span>
                              <p className="line-clamp-2">{proc.motivo_cierre}</p>
                            </div>
                          )}

                          {proc.fecha_cierre && (
                            <p className="text-[11px] text-slate-400 font-mono">
                              Fecha de Cierre: {proc.fecha_cierre}
                            </p>
                          )}
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                          <button
                            onClick={() => handleReopenProcess(proc.id)}
                            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5 py-1"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Reabrir Proceso
                          </button>

                          <button
                            onClick={() => openDeleteModal(proc)}
                            className="text-slate-400 hover:text-rose-600 p-1.5 transition-all"
                            title="Eliminar Registro"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Selected Process Workspace */}
            {selectedProcess && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden animate-fadeIn">
                {/* Workspace Header Banner */}
                <div className="bg-slate-950 text-white p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5 border-b border-slate-800">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="bg-amber-400 text-amber-950 text-[11px] font-black px-3 py-0.5 rounded-full uppercase tracking-wider">
                        Espacio de Trabajo Activo
                      </span>
                      <span className="text-xs font-mono text-slate-300 font-bold">
                        {selectedProcess.id}
                      </span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-black text-white tracking-tight leading-snug">
                      {selectedProcess.titulo_licitacion}
                    </h2>
                    <p className="text-xs text-slate-400">
                      IAC S.A.S. (NIT 811.004.721-2) — Entidad: {selectedProcess.entidad_licitante}
                    </p>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    {(!selectedProcess.estado_proceso || selectedProcess.estado_proceso === 'Activo') && (
                      <>
                        <button
                          onClick={() => openCloseModal(selectedProcess, 'Cerrado Ganado')}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md flex items-center gap-1.5 transition-all"
                        >
                          <Trophy className="w-4 h-4" />
                          Marcar Ganado
                        </button>

                        <button
                          onClick={() => openCloseModal(selectedProcess, 'Cerrado Perdido')}
                          className="bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md flex items-center gap-1.5 transition-all"
                        >
                          <XCircle className="w-4 h-4" />
                          Marcar Perdido
                        </button>
                      </>
                    )}

                    <button
                      onClick={() => {
                        setModalProcessData(selectedProcess);
                        setIsModalOpen(true);
                      }}
                      className="bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-400/30 text-xs font-bold px-4 py-2.5 rounded-xl shadow-md flex items-center gap-1.5 transition-all"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Pestaña Flotante
                    </button>
                  </div>
                </div>

                {/* Deliverables Tab Selector Bar */}
                <div className="bg-slate-100 border-b border-slate-200 px-6 flex items-center space-x-2 overflow-x-auto">
                  <button
                    onClick={() => setActiveTab('score')}
                    className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                      activeTab === 'score'
                        ? 'border-amber-500 text-slate-900 bg-white shadow-2xs'
                        : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <Award className="w-4 h-4" />
                    <span>1. Diagnóstico & Score (US-002)</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('todo')}
                    className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                      activeTab === 'todo'
                        ? 'border-amber-500 text-slate-900 bg-white shadow-2xs'
                        : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <CheckSquare className="w-4 h-4 text-amber-500" />
                    <span>2. Checklist To-Do Requisitos</span>
                    <span className="bg-amber-400 text-amber-950 px-2 py-0.5 rounded-full text-[10px] font-black">
                      {selectedProcess.requisitos?.length || 0}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('matriz')}
                    className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                      activeTab === 'matriz'
                        ? 'border-amber-500 text-slate-900 bg-white shadow-2xs'
                        : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <Layers className="w-4 h-4" />
                    <span>3. Repositorio Documental (US-002)</span>
                    <span className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded-full text-[10px]">
                      {selectedProcess.requisitos?.length || 0}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('carta')}
                    className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                      activeTab === 'carta'
                        ? 'border-amber-500 text-slate-900 bg-white shadow-2xs'
                        : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <FileEdit className="w-4 h-4" />
                    <span>4. Carta Observaciones (US-003)</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('cotizacion')}
                    className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                      activeTab === 'cotizacion'
                        ? 'border-amber-500 text-slate-900 bg-white shadow-2xs'
                        : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>5. Ítems a Cotizar (US-004)</span>
                    <span className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded-full text-[10px]">
                      {selectedProcess.productos_servicios_a_cotizar?.length || 0}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('gantt')}
                    className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                      activeTab === 'gantt'
                        ? 'border-amber-500 text-slate-900 bg-white shadow-2xs'
                        : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <Calendar className="w-4 h-4" />
                    <span>6. Cronograma Gantt Extraído (US-005)</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('chat')}
                    className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                      activeTab === 'chat'
                        ? 'border-amber-500 text-slate-900 bg-white shadow-2xs'
                        : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4 text-amber-500" />
                    <span>7. Chat RAG con el Pliego (IA)</span>
                  </button>
                </div>

                {/* Deliverable Content Panel */}
                <div className="p-6 sm:p-7">
                  {activeTab === 'score' && (
                    <ViabilityScore
                      titulo={selectedProcess.titulo_licitacion}
                      entidad={selectedProcess.entidad_licitante}
                      cuantia={selectedProcess.cuantia_estimada_cop}
                      score={selectedProcess.score_viabilidad_go_nogo}
                      resumen={selectedProcess.resumen_ejecutivo}
                    />
                  )}

                  {activeTab === 'todo' && (
                    <RequirementTodoList
                      processId={selectedProcess.id}
                      requisitos={selectedProcess.requisitos || []}
                      onToggleRequisito={handleToggleRequirementInState}
                      onUploadDocument={handleUpdateProcessInState}
                    />
                  )}

                  {activeTab === 'matriz' && (
                    <ComplianceMatrix processId={selectedProcess.id || ''} requisitos={selectedProcess.requisitos || []} />
                  )}

                  {activeTab === 'carta' && (
                    <ObservationLetter markdownText={selectedProcess.carta_observaciones_markdown || ''} />
                  )}

                  {activeTab === 'cotizacion' && (
                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                      <ProductsToQuoteTable items={selectedProcess.productos_servicios_a_cotizar || []} />
                    </div>
                  )}

                  {activeTab === 'gantt' && (
                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                      <KeyDatesTable fechas={selectedProcess?.fechas_clave || []} />
                    </div>
                  )}

                  {activeTab === 'chat' && (
                    <ProcessChat
                      processId={selectedProcess.id}
                      processTitle={selectedProcess.titulo_licitacion}
                      entidad={selectedProcess.entidad_licitante}
                      score={selectedProcess.score_viabilidad_go_nogo}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* PESTAÑA 3: DASHBOARD DE MÉTRICAS CRM                     */}
        {/* ======================================================== */}
        {activeMainTab === 'metricas' && (
          <div className="space-y-6 animate-fadeIn">
            <ProcessMetrics processes={processes} />
          </div>
        )}

        {/* Global Modals */}
        <ProcessDetailModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          processData={modalProcessData}
          onRequestCloseStatus={openCloseModal}
          onRequestDelete={openDeleteModal}
          onUpdateProcess={handleUpdateProcessInState}
        />

        {/* Action Modal for Closing a Process */}
        <CloseProcessModal
          isOpen={!!closeModalProc}
          onClose={() => setCloseModalProc(null)}
          processData={closeModalProc}
          targetState={closeTargetState}
          onConfirm={handleStatusChangeWithReason}
        />

        {/* Action Modal for Deleting a Process */}
        <DeleteProcessModal
          isOpen={!!deleteModalProc}
          onClose={() => setDeleteModalProc(null)}
          processData={deleteModalProc}
          onConfirmDelete={handleDeleteProcessConfirm}
        />
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 SaaS CRM Licitaciones IA — INGENIERÍA ASISTIDA POR COMPUTADOR S.A.S. (IAC S.A.S.) NIT 811.004.721-2.</p>
        </div>
      </footer>
    </div>
  );
}
