import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'IA en el ciclo de la licitación | SaaS CRM Licitaciones BIM',
  description: 'Plataforma SaaS CRM para análisis inteligente de pliegos de licitación, matrices RAG de cumplimiento, cotizador Bentley BIM y carta de observaciones.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="bg-brand-light text-brand-dark min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
