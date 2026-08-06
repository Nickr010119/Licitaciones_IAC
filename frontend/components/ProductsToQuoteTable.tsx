import React from 'react';
import { ShoppingCart, CheckCircle2, Box } from 'lucide-react';

interface ItemAQuotar {
  nombre: string;
  descripcion: string;
  cantidad: number;
  unidad: string;
}

interface ProductsToQuoteTableProps {
  items: ItemAQuotar[];
}

export default function ProductsToQuoteTable({ items }: ProductsToQuoteTableProps) {
  if (!items || items.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center shadow-sm">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <ShoppingCart className="w-8 h-8 text-slate-400" />
        </div>
        <h3 className="text-slate-800 font-bold mb-2">No hay ítems para cotizar</h3>
        <p className="text-slate-500 text-sm max-w-md mx-auto">
          La IA no detectó ninguna tabla de cantidades, anexo económico o listado de productos/servicios a cotizar en el pliego analizado.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-[calc(100vh-14rem)]">
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
            <ShoppingCart className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-slate-800 font-bold">Listado de Productos / Servicios a Cotizar</h2>
            <p className="text-slate-500 text-xs">Cantidades y especificaciones extraídas automáticamente del pliego</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="bg-white border border-slate-200 text-slate-700 text-xs font-medium px-3 py-1.5 rounded-full shadow-xs flex items-center gap-2">
            <Box className="w-3.5 h-3.5 text-emerald-600" />
            Total Ítems: {items.length}
          </span>
        </div>
      </div>

      <div className="overflow-auto flex-1 p-0">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 sticky top-0 z-10 shadow-sm border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 font-semibold">Ítem / Categoría</th>
              <th className="px-6 py-4 font-semibold">Descripción del Pliego</th>
              <th className="px-6 py-4 font-semibold text-center">Cant.</th>
              <th className="px-6 py-4 font-semibold text-center">Unidad</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {items.map((item, index) => (
              <tr key={index} className="hover:bg-slate-50/80 transition-colors group">
                <td className="px-6 py-4 align-top w-1/4">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold text-slate-500 group-hover:bg-emerald-100 group-hover:text-emerald-700 transition-colors">
                      {index + 1}
                    </div>
                    <span className="font-semibold text-slate-800 text-sm leading-tight">{item.nombre}</span>
                  </div>
                </td>
                <td className="px-6 py-4 align-top w-2/4">
                  <p className="text-sm text-slate-600 leading-relaxed">{item.descripcion}</p>
                </td>
                <td className="px-6 py-4 align-top text-center w-[10%]">
                  <span className="inline-block bg-slate-100 text-slate-800 font-bold px-2.5 py-1 rounded-md min-w-[3rem]">
                    {item.cantidad}
                  </span>
                </td>
                <td className="px-6 py-4 align-top text-center w-[15%]">
                  <span className="inline-block border border-slate-200 text-slate-600 bg-white text-xs px-2.5 py-1 rounded-md font-medium uppercase">
                    {item.unidad}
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
