import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '🐝 La Colmena — Hub open-source de vibe coding',
  description:
    'Explora 117 herramientas open-source para vibe coding filtrables por categoría, puntuación, estrellas y licencia.',
  openGraph: {
    title: '🐝 La Colmena',
    description:
      'Catálogo visual y CLI de herramientas open-source para vibe coding.',
    type: 'website',
    locale: 'es_ES',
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
