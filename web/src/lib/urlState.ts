'use client';

import { useSyncExternalStore } from 'react';
import type { OrdenCampo } from '@/lib/catalogo';

import { VALID_STACK_IDS } from '@/lib/stacks';

const URL_CHANGE_EVENT = 'colmena:url-change';
const VALID_SORTS: readonly OrdenCampo[] = ['score', 'estrellas', 'nombre'];

export type VistaHub = 'catalogo' | 'stacks' | 'insights';

export type HubUrlState = {
  vista: VistaHub;
  stackId: string | null;
  busqueda: string;
  categoria: string | null;
  licencia: string | null;
  lenguaje: string | null;
  soloConWeb: boolean;
  soloFavoritos: boolean;
  orden: OrdenCampo;
  direccion: 'asc' | 'desc';
  proyectoId: string | null;
  compararIds: string[];
  comparadorAbierto: boolean;
};

export const DEFAULT_URL_STATE: HubUrlState = {
  vista: 'catalogo',
  stackId: null,
  busqueda: '',
  categoria: null,
  licencia: null,
  lenguaje: null,
  soloConWeb: false,
  soloFavoritos: false,
  orden: 'score',
  direccion: 'desc',
  proyectoId: null,
  compararIds: [],
  comparadorAbierto: false,
};

function getSearchSnapshot(): string {
  if (typeof window === 'undefined') return '';
  return window.location.search;
}

function subscribeUrl(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('popstate', callback);
  window.addEventListener(URL_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener(URL_CHANGE_EVENT, callback);
  };
}

export function useUrlSearch(): string {
  return useSyncExternalStore(subscribeUrl, getSearchSnapshot, () => '');
}

export function parseUrlState(
  search: string,
  validProjectIds: Set<string>,
  validCategories: Set<string>,
  validLicenses: Set<string>,
  validLanguages: Set<string>
): HubUrlState {
  if (!search) return DEFAULT_URL_STATE;
  const params = new URLSearchParams(search);

  const rawVista = params.get('vista');
  const vista: VistaHub =
    rawVista === 'insights' || rawVista === 'stacks' ? rawVista : 'catalogo';

  const rawStack = params.get('stack');
  const stackId = rawStack && VALID_STACK_IDS.has(rawStack) ? rawStack : null;

  const busqueda = params.get('q') ?? '';
  const rawCat = params.get('cat');
  const categoria = rawCat && validCategories.has(rawCat) ? rawCat : null;

  const rawLic = params.get('lic');
  const licencia = rawLic && validLicenses.has(rawLic) ? rawLic : null;

  const rawLang = params.get('lang');
  const lenguaje = rawLang && validLanguages.has(rawLang) ? rawLang : null;

  const soloConWeb = params.get('web') === '1';
  const soloFavoritos = params.get('fav') === '1';

  const rawSort = params.get('sort') as OrdenCampo | null;
  const orden: OrdenCampo =
    rawSort && VALID_SORTS.includes(rawSort) ? rawSort : 'score';

  const rawDir = params.get('dir');
  const defaultDir = orden === 'nombre' ? 'asc' : 'desc';
  const direccion: 'asc' | 'desc' =
    rawDir === 'asc' || rawDir === 'desc' ? rawDir : defaultDir;

  const rawProyecto = params.get('proyecto');
  const proyectoId =
    rawProyecto && validProjectIds.has(rawProyecto) ? rawProyecto : null;

  const rawComparar = params.get('comparar');
  const compararIds = rawComparar
    ? Array.from(
        new Set(
          rawComparar
            .split(',')
            .map((id) => id.trim())
            .filter((id) => validProjectIds.has(id))
        )
      ).slice(0, 3)
    : [];

  const comparadorAbierto =
    compararIds.length >= 2 && params.get('ver') !== '0' && !proyectoId;

  return {
    vista,
    stackId,
    busqueda,
    categoria,
    licencia,
    lenguaje,
    soloConWeb,
    soloFavoritos,
    orden,
    direccion,
    proyectoId,
    compararIds,
    comparadorAbierto,
  };
}

export function buildUrlSearch(state: HubUrlState): string {
  const params = new URLSearchParams();

  if (state.vista !== 'catalogo') params.set('vista', state.vista);
  if (state.vista === 'stacks' && state.stackId) {
    params.set('stack', state.stackId);
  }
  if (state.busqueda.trim()) params.set('q', state.busqueda);
  if (state.categoria) params.set('cat', state.categoria);
  if (state.lenguaje) params.set('lang', state.lenguaje);
  if (state.licencia) params.set('lic', state.licencia);
  if (state.soloConWeb) params.set('web', '1');
  if (state.soloFavoritos) params.set('fav', '1');

  if (state.orden !== 'score') params.set('sort', state.orden);
  const defaultDir = state.orden === 'nombre' ? 'asc' : 'desc';
  if (state.direccion !== defaultDir) params.set('dir', state.direccion);

  if (state.proyectoId) params.set('proyecto', state.proyectoId);
  if (state.compararIds.length > 0) {
    params.set('comparar', state.compararIds.join(','));
    if (state.compararIds.length >= 2 && !state.comparadorAbierto) {
      params.set('ver', '0');
    }
  }

  const query = params.toString();
  return query ? `?${query}` : '';
}

export function replaceUrlState(nextState: HubUrlState) {
  if (typeof window === 'undefined') return;
  const search = buildUrlSearch(nextState);
  const nextUrl = `${window.location.pathname}${search}${window.location.hash}`;
  window.history.replaceState(null, '', nextUrl);
  window.dispatchEvent(new Event(URL_CHANGE_EVENT));
}

export function buildShareUrl(state: HubUrlState): string {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}${window.location.pathname}${buildUrlSearch(state)}`;
}
