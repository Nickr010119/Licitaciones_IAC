'use client';

import React, { useState } from 'react';
import { FileEdit, Copy, Check, ShieldCheck, Download, Sparkles } from 'lucide-react';

interface ObservationLetterProps {
  markdownText: string;
}

export default function ObservationLetter({ markdownText }: ObservationLetterProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(markdownText);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="bg-brand-dark rounded-2xl border border-brand-accent/20 p-8 shadow-sm mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FileEdit className="w-5 h-5 text-brand-accent" />
              3. Carta de Observaciones Radicable (US-003)
            </h3>
            <span className="bg-brand-accent/10 text-brand-accent text-xs font-semibold px-2 py-0.5 rounded-full border border-brand-accent/30 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Fundamentada en guia_gestion_bim.pdf
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Generada automáticamente por IA para subsanar cláusulas restrictivas o exigir neutralidad tecnológica openBIM / Bentley.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopy}
            className={`px-4 py-2 text-xs font-semibold rounded-xl border transition-all flex items-center gap-2 ${
              copied
                ? 'bg-brand-accent/10 text-brand-accent border-brand-accent/40'
                : 'bg-brand-accent text-white hover:bg-amber-500 border-indigo-600 shadow-sm'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-brand-accent" />
                ¡Copiado al Portapapeles!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copiar al Portapapeles
              </>
            )}
          </button>
        </div>
      </div>

      {/* Styled Corporate Document Box */}
      <div className="bg-brand-dark border-brand-accent/20 rounded-2xl border border-brand-accent/20 p-8 sm:p-8 font-serif shadow-inner">
        <div className="bg-brand-dark rounded-xl border border-brand-accent/20 p-8 sm:p-10 shadow-sm font-sans space-y-4 text-slate-200 text-xs sm:text-sm leading-relaxed">
          {markdownText.split('\n\n').map((paragraph, index) => {
            if (paragraph.startsWith('# ')) {
              return (
                <h2 key={index} className="text-lg sm:text-xl font-bold text-white border-b pb-3 mb-4 tracking-tight">
                  {paragraph.replace('# ', '')}
                </h2>
              );
            }
            if (paragraph.startsWith('### ')) {
              return (
                <h3 key={index} className="text-sm font-bold text-white mt-4 mb-2 uppercase tracking-wider">
                  {paragraph.replace('### ', '')}
                </h3>
              );
            }
            if (paragraph.startsWith('#### ')) {
              return (
                <h4 key={index} className="text-xs font-bold text-white mt-3 mb-1">
                  {paragraph.replace('#### ', '')}
                </h4>
              );
            }
            if (paragraph.startsWith('* ')) {
              return (
                <ul key={index} className="list-disc pl-5 space-y-1 my-2 text-slate-300">
                  {paragraph.split('\n').map((li, i) => (
                    <li key={i}>{li.replace('* ', '')}</li>
                  ))}
                </ul>
              );
            }
            return (
              <p key={index} className="text-slate-300 whitespace-pre-line">
                {paragraph}
              </p>
            );
          })}
        </div>
      </div>
    </div>
  );
}
