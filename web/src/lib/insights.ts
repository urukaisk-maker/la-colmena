import {
  type Proyecto,
  type ScoreTier,
  getCategoriaInfo,
  getScoreTier,
} from '@/lib/catalogo';

export type CategoryInsight = {
  id: string;
  emoji: string;
  nombre: string;
  etiqueta: string;
  count: number;
  pct: number;
  totalStars: number;
  avgScore: number;
  topProyecto: Proyecto;
};

export type LanguageInsight = {
  lenguaje: string;
  count: number;
  pct: number;
  totalStars: number;
  avgScore: number;
};

export type LicenseInsight = {
  licencia: string;
  count: number;
  pct: number;
  color: string;
};

export type ScoreTierInsight = {
  id: ScoreTier['id'];
  label: string;
  range: string;
  count: number;
  pct: number;
};

export type CatalogInsights = {
  total: number;
  categoriasTotal: number;
  totalStars: number;
  avgStars: number;
  medianStars: number;
  avgScore: number;
  maxScore: number;
  conUrl: number;
  conWeb: number;
  pctWeb: number;
  tiers: ScoreTierInsight[];
  categories: CategoryInsight[];
  languages: LanguageInsight[];
  licenses: LicenseInsight[];
  topByScore: Proyecto[];
  topByStars: Proyecto[];
};

const LICENSE_COLORS = [
  '#f59e0b', // amber
  '#34d399', // emerald
  '#60a5fa', // sky
  '#c084fc', // violet
  '#fb7185', // rose
  '#a3a3a3', // neutral
];

export function computeInsights(proyectos: Proyecto[]): CatalogInsights {
  const total = proyectos.length;
  if (total === 0) {
    return {
      total: 0,
      categoriasTotal: 0,
      totalStars: 0,
      avgStars: 0,
      medianStars: 0,
      avgScore: 0,
      maxScore: 0,
      conUrl: 0,
      conWeb: 0,
      pctWeb: 0,
      tiers: [],
      categories: [],
      languages: [],
      licenses: [],
      topByScore: [],
      topByStars: [],
    };
  }

  let totalStars = 0;
  let sumScore = 0;
  let maxScore = 0;
  let conUrl = 0;
  let conWeb = 0;

  const tierCounts: Record<ScoreTier['id'], number> = {
    elite: 0,
    destacado: 0,
    solido: 0,
    emergente: 0,
  };

  const catAcc = new Map<
    string,
    { count: number; stars: number; scoreSum: number; top: Proyecto }
  >();
  const langAcc = new Map<
    string,
    { count: number; stars: number; scoreSum: number }
  >();
  const licAcc = new Map<string, number>();

  for (const p of proyectos) {
    totalStars += p.estrellas;
    sumScore += p.score;
    if (p.score > maxScore) maxScore = p.score;
    if (p.url) conUrl += 1;
    if (p.web) conWeb += 1;

    const tier = getScoreTier(p.score);
    tierCounts[tier.id] += 1;

    const existingCat = catAcc.get(p.categoria);
    if (!existingCat) {
      catAcc.set(p.categoria, {
        count: 1,
        stars: p.estrellas,
        scoreSum: p.score,
        top: p,
      });
    } else {
      existingCat.count += 1;
      existingCat.stars += p.estrellas;
      existingCat.scoreSum += p.score;
      if (
        p.score > existingCat.top.score ||
        (p.score === existingCat.top.score &&
          p.estrellas > existingCat.top.estrellas)
      ) {
        existingCat.top = p;
      }
    }

    if (p.lenguaje) {
      const existingLang = langAcc.get(p.lenguaje);
      if (!existingLang) {
        langAcc.set(p.lenguaje, {
          count: 1,
          stars: p.estrellas,
          scoreSum: p.score,
        });
      } else {
        existingLang.count += 1;
        existingLang.stars += p.estrellas;
        existingLang.scoreSum += p.score;
      }
    }

    licAcc.set(p.licencia, (licAcc.get(p.licencia) || 0) + 1);
  }

  const sortedStars = [...proyectos]
    .map((p) => p.estrellas)
    .sort((a, b) => a - b);
  const mid = Math.floor(sortedStars.length / 2);
  const medianStars =
    sortedStars.length % 2 === 0
      ? Math.round((sortedStars[mid - 1] + sortedStars[mid]) / 2)
      : sortedStars[mid];

  const tiers: ScoreTierInsight[] = [
    {
      id: 'elite',
      label: 'Imprescindible',
      range: '80–100',
      count: tierCounts.elite,
      pct: Math.round((tierCounts.elite / total) * 100),
    },
    {
      id: 'destacado',
      label: 'Destacado',
      range: '60–79',
      count: tierCounts.destacado,
      pct: Math.round((tierCounts.destacado / total) * 100),
    },
    {
      id: 'solido',
      label: 'Sólido',
      range: '40–59',
      count: tierCounts.solido,
      pct: Math.round((tierCounts.solido / total) * 100),
    },
    {
      id: 'emergente',
      label: 'Emergente',
      range: '0–39',
      count: tierCounts.emergente,
      pct: Math.round((tierCounts.emergente / total) * 100),
    },
  ];

  const categories: CategoryInsight[] = Array.from(catAcc.entries())
    .map(([id, data]) => {
      const info = getCategoriaInfo(id);
      return {
        id,
        emoji: info.emoji,
        nombre: info.nombre,
        etiqueta: info.etiqueta,
        count: data.count,
        pct: Math.round((data.count / total) * 1000) / 10,
        totalStars: data.stars,
        avgScore: Math.round(data.scoreSum / data.count),
        topProyecto: data.top,
      };
    })
    .sort((a, b) => b.count - a.count || b.totalStars - a.totalStars);

  const languages: LanguageInsight[] = Array.from(langAcc.entries())
    .map(([lenguaje, data]) => ({
      lenguaje,
      count: data.count,
      pct: Math.round((data.count / total) * 1000) / 10,
      totalStars: data.stars,
      avgScore: Math.round(data.scoreSum / data.count),
    }))
    .sort((a, b) => b.count - a.count || b.totalStars - a.totalStars);

  const licenses: LicenseInsight[] = Array.from(licAcc.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([licencia, count], idx) => ({
      licencia,
      count,
      pct: Math.round((count / total) * 1000) / 10,
      color: LICENSE_COLORS[idx % LICENSE_COLORS.length],
    }));

  const topByScore = [...proyectos]
    .sort((a, b) => b.score - a.score || b.estrellas - a.estrellas)
    .slice(0, 10);

  const topByStars = [...proyectos]
    .sort((a, b) => b.estrellas - a.estrellas || b.score - a.score)
    .slice(0, 10);

  return {
    total,
    categoriasTotal: categories.length,
    totalStars,
    avgStars: Math.round(totalStars / total),
    medianStars,
    avgScore: Math.round(sumScore / total),
    maxScore,
    conUrl,
    conWeb,
    pctWeb: Math.round((conWeb / total) * 100),
    tiers,
    categories,
    languages,
    licenses,
    topByScore,
    topByStars,
  };
}
