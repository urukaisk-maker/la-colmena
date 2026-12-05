import { ImageResponse } from 'next/og';
import proyectos from '@/data/proyectos.json';
import { computeCatalogStats, formatStars, type Proyecto } from '@/lib/catalogo';

export const alt =
  'La Colmena — Hub open-source de herramientas para vibe coding';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  const stats = computeCatalogStats(proyectos as Proyecto[]);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          backgroundColor: '#0a0a0a',
          backgroundImage:
            'radial-gradient(circle at 82% 18%, rgba(245, 158, 11, 0.24), transparent 52%), radial-gradient(circle at 14% 88%, rgba(52, 211, 153, 0.12), transparent 45%)',
          color: '#f5f5f5',
          fontFamily:
            'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        }}
      >
        {/* Cabecera */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <svg width="56" height="56" viewBox="0 0 64 64">
              <rect width="64" height="64" rx="14" fill="#141414" />
              <rect
                x="2"
                y="2"
                width="60"
                height="60"
                rx="12"
                fill="none"
                stroke="#f59e0b"
                strokeOpacity="0.45"
                strokeWidth="2"
              />
              <polygon
                points="32,12 42,18 42,29 32,35 22,29 22,18"
                fill="#f59e0b"
                fillOpacity="0.24"
                stroke="#f59e0b"
                strokeWidth="2.5"
              />
              <polygon
                points="22,29 32,35 32,46 22,52 12,46 12,35"
                fill="#fbbf24"
                fillOpacity="0.14"
                stroke="#f59e0b"
                strokeWidth="2.5"
              />
              <polygon
                points="42,29 52,35 52,46 42,52 32,46 32,35"
                fill="#fbbf24"
                fillOpacity="0.3"
                stroke="#f59e0b"
                strokeWidth="2.5"
              />
              <circle cx="32" cy="23.5" r="3" fill="#fbbf24" />
            </svg>
            <span
              style={{
                fontSize: '28px',
                fontWeight: 700,
                color: '#fbbf24',
                letterSpacing: '-0.02em',
              }}
            >
              La Colmena
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              padding: '10px 20px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(245, 158, 11, 0.12)',
              border: '1px solid rgba(245, 158, 11, 0.35)',
              color: '#fbbf24',
              fontSize: '20px',
              fontWeight: 600,
            }}
          >
            CLI + Hub Web Open-Source
          </div>
        </div>

        {/* Contenido central */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          <div
            style={{
              fontSize: '64px',
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              color: '#fafafa',
              maxWidth: '960px',
            }}
          >
            Las mejores herramientas open-source de vibe coding
          </div>
          <div
            style={{
              fontSize: '28px',
              color: '#a3a3a3',
              lineHeight: 1.4,
              maxWidth: '900px',
            }}
          >
            Explora, compara lado a lado, arma tu stack y clona al instante desde la web o con colmena CLI.
          </div>
        </div>

        {/* Métricas inferiores */}
        <div style={{ display: 'flex', gap: '20px' }}>
          {[
            { val: String(stats.total), label: 'Herramientas' },
            { val: String(stats.categorias), label: 'Categorías' },
            { val: formatStars(stats.totalEstrellas), label: 'Estrellas GitHub' },
            { val: `${stats.conUrl}/${stats.total}`, label: 'Repos verificados' },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                padding: '20px 24px',
                borderRadius: '16px',
                backgroundColor: '#141414',
                border: '1px solid #262626',
              }}
            >
              <span
                style={{
                  fontSize: '34px',
                  fontWeight: 800,
                  color: '#fbbf24',
                }}
              >
                {item.val}
              </span>
              <span
                style={{
                  fontSize: '18px',
                  color: '#a3a3a3',
                  marginTop: '4px',
                }}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
