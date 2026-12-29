import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Lista de Presentes — Zero Taxas',
    template: '%s | Lista de Presentes',
  },
  description:
    'Lista de presentes pessoal com taxa zero: presenteie via Pix direto, vaquinha, loja online ou presente livre.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FAF8F5',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-dvh bg-[#FAF8F5] font-sans antialiased text-stone-900">
        {children}
      </body>
    </html>
  );
}
