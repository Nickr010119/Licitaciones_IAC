import React from 'react';
import { Calendar, FileText } from 'lucide-react';

interface FechaClave {
  actividad: string;
  fecha_plazo: string;
}

interface KeyDatesTableProps {
  fechas: FechaClave[];
}

export default function KeyDatesTable({ fechas }: KeyDatesTableProps) {
  if (!fechas || fechas.length === 0) {
    return (
      <div className="bg-brand-dark rounded-2xl border border-brand-accent/20 shadow-sm p-10 flex flex-col items-center justify-center text-center">
        <div className="bg-brand-dark border-brand-accent/20 p-4 rounded-full mb-4">
          <Calendar className="w-8 h-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-semibold text-slate-200">Sin fechas clave</h3>
        <p className="text-slate-500 mt-2 max-w-md">
          No se encontraron fechas clave o plazos definidos en el pliego para mostrar.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-brand-dark rounded-2xl border border-brand-accent/20 shadow-sm p-8 overflow-hidden">
      <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
        <div className="p-2 bg-brand-accent/10 rounded-lg">
          <Calendar className="w-5 h-5 text-brand-accent" />
        </div>
        <h2 className="text-lg font-bold text-slate-200">Fechas Clave del Proceso</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-brand-dark border-brand-accent/20/80 border-b border-brand-accent/20">
              <th className="py-3.5 px-4 font-semibold text-slate-300 text-sm w-1/2">
                Actividad / Hito
              </th>
              <th className="py-3.5 px-4 font-semibold text-slate-300 text-sm w-1/2">
                Fecha Límite / Plazo
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {fechas.map((f, i) => (
              <tr key={i} className="hover:bg-brand-dark border-brand-accent/20/50 transition-colors">
                <td className="py-4 px-4 text-sm font-medium text-slate-200">
                  {f.actividad}
                </td>
                <td className="py-4 px-4 text-sm text-slate-300">
                  <span className="flex items-center gap-2">
                    {f.fecha_plazo}
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 text-slate-500 text-[10px] font-medium uppercase tracking-wider">
                      PDF
                    </span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
