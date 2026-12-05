import type { Metadata, Viewport } from 'next';
import './globals.css';

const SITE_URL = 'https://la-colmena-beige.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: '🐝 La Colmena — Hub open-source de vibe coding',
  description:
    'Explora, compara y clona 117 herramientas open-source para vibe coding filtrables por categoría, lenguaje, puntuación, estrellas y licencia.',
  keywords: [
    'vibe coding',
    'open source',
    'coding agents',
    'mcp servers',
    'ai tools',
    'rag',
    'la colmena',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: '🐝 La Colmena — Hub open-source de vibe coding',
    description:
      'Catálogo visual y CLI con 117 herramientas open-source, comparador lado a lado, recomendador de stacks e insights.',
    url: SITE_URL,
    siteName: 'La Colmena',
    type: 'website',
    locale: 'es_ES',
  },
  twitter: {
    card: 'summary_large_image',
    title: '🐝 La Colmena — Hub open-source de vibe coding',
    description:
      'Explora, compara y arma tu stack con 117 herramientas open-source para vibe coding.',
  },
};

export const viewport: Viewport = {
  themeColor: '#0a0a0a',
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
