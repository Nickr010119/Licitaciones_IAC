'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, HelpCircle, ShieldCheck, RefreshCw, Copy, Check, MessageSquare } from 'lucide-react';

interface ProcessChatProps {
  processId: string;
  processTitle: string;
  entidad: string;
  score: number;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  referencias?: string[];
}

export default function ProcessChat({ processId, processTitle, entidad, score }: ProcessChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content: `¡Hola! Soy tu **Asistente Experto Gemini RAG** para la licitación **${processId}**.\n\nHe indexado todo el pliego de condiciones (*"${processTitle}"*), la normativa **NTC-ISO 19650**, la suite **Bentley Systems** y el perfil corporativo de **IAC S.A.S. (RUP 2026 & EEFF 2025)**.\n\n¿Qué deseas consultar o verificar sobre este proceso?`,
      timestamp: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
      referencias: ['Pliego ' + processId, 'RUP IAC 2026', 'EEFF 2025']
    }
  ]);

  const [inputQuery, setInputQuery] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending]);

  const suggestedQuestions = [
    '¿Cómo aplican nuestros indicadores RUP 2026 y EEFF 2025?',
    '¿Qué observaciones NTC-ISO 19650 debemos radicar?',
    '¿Cuál es el desglose de la cotización Bentley BIM?',
    '¿Cuáles son los hitos críticos del cronograma Gantt?'
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputQuery).trim();
    if (!query || isSending) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsSending(true);

    try {
      // Map previous messages for context
      const historialPayload = messages.map((m) => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch(`${apiUrl}/api/procesos/${processId}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pregunta: query,
          historial: historialPayload
        })
      });

      if (res.ok) {
        const data = await res.json();
        const assistantMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.respuesta || 'No se recibió una respuesta clara.',
          timestamp: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
          referencias: data.referencias || ['Pliego ' + processId]
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } else {
        throw new Error('Error en el servidor al procesar la pregunta.');
      }
    } catch (err) {
      console.error('Error enviando pregunta al chat RAG:', err);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '⚠️ Ocurrió un inconveniente al consultar el motor RAG. Por favor intenta nuevamente.',
        timestamp: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="bg-brand-dark rounded-2xl border border-brand-accent/20 shadow-sm overflow-hidden flex flex-col h-[650px] mb-8">
      {/* Header Bar */}
      <div className="bg-brand-dark text-white p-6 border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          <div className="bg-amber-400 text-amber-950 p-2.5 rounded-xl font-black shadow-sm flex items-center justify-center">
            <Bot className="w-5 h-5 text-amber-950" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-sm font-black text-white tracking-tight flex items-center gap-1.5">
                <span>Chat RAG con el Pliego</span>
                <span className="font-mono text-amber-400">({processId})</span>
              </h3>
              <span className="bg-brand-dark text-brand-accent border border-brand-accent/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                Go Score: {score}/100
              </span>
            </div>
            <p className="text-xs text-slate-400 truncate max-w-xl">
              Entidad: {entidad} — IAC S.A.S. (NIT 811.004.721-2)
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center space-x-2 text-xs text-slate-400 bg-brand-dark border-brand-accent/20 px-3 py-1.5 rounded-xl border border-slate-800">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Gemini 2.5 RAG</span>
        </div>
      </div>

      {/* Suggested Questions Pill Bar */}
      <div className="bg-slate-800/90 border-b border-brand-accent/20 p-3 px-5 flex items-center space-x-2 overflow-x-auto shrink-0">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5 text-amber-500" /> Sugeridas:
        </span>
        {suggestedQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(q)}
            disabled={isSending}
            className="text-xs font-semibold text-slate-300 hover:text-slate-950 bg-brand-dark hover:bg-amber-40/60 border border-brand-accent/20 hover:border-amber-400 px-3 py-1 rounded-full transition-all whitespace-nowrap shadow-2xs disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Messages Body */}
      <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-brand-dark border-brand-accent/20/50">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold shadow-xs ${
                  isUser
                    ? 'bg-brand-accent text-white'
                    : 'bg-brand-dark text-amber-400 border border-slate-800'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-amber-400" />}
              </div>

              <div className={`max-w-2xl space-y-1.5 ${isUser ? 'items-end text-right' : 'items-start'}`}>
                <div
                  className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-2xs relative group ${
                    isUser
                      ? 'bg-brand-accent text-white font-medium rounded-tr-none'
                      : 'bg-brand-dark text-white border border-brand-accent/20 rounded-tl-none'
                  }`}
                >
                  <div className="whitespace-pre-wrap font-sans">{msg.content}</div>

                  {!isUser && (
                    <button
                      onClick={() => copyToClipboard(msg.id, msg.content)}
                      className="absolute top-2.5 right-2.5 text-slate-400 hover:text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-slate-800"
                      title="Copiar respuesta"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3.5 h-3.5 text-brand-accent" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>

                <div className={`flex items-center space-x-2 text-[10px] text-slate-400 ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <span>{msg.timestamp}</span>
                  {msg.referencias && msg.referencias.length > 0 && (
                    <span className="text-slate-500 font-mono">
                      • Ref: {msg.referencias.join(', ')}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-xl bg-brand-dark text-amber-400 border border-slate-800 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-amber-400 animate-bounce" />
            </div>
            <div className="bg-brand-dark border border-brand-accent/20 p-4 rounded-2xl rounded-tl-none text-xs text-slate-500 flex items-center gap-2 shadow-2xs">
              <RefreshCw className="w-3.5 h-3.5 text-amber-500 animate-spin" />
              <span>Consultando pliego y matriz RAG corporativa...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box Footer */}
      <div className="bg-brand-dark p-4 border-t border-brand-accent/20 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center space-x-3"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder={`Escribe una pregunta sobre la licitación ${processId}...`}
            disabled={isSending}
            className="flex-1 bg-brand-dark border-brand-accent/20 border border-brand-accent/20 rounded-xl px-4 py-3 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:bg-brand-dark focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none transition-all disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={!inputQuery.trim() || isSending}
            className="bg-brand-dark hover:bg-brand-dark border-brand-accent/20 text-amber-400 disabled:opacity-50 font-bold px-5 py-3 rounded-xl shadow-md flex items-center gap-2 text-xs sm:text-sm transition-all shrink-0"
          >
            <span>Consultar</span>
            <Send className="w-4 h-4 text-amber-400" />
          </button>
        </form>
      </div>
    </div>
  );
}
