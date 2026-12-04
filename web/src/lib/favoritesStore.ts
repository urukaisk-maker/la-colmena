'use client';

import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'la-colmena:favoritos:v1';
const CHANGE_EVENT = 'colmena:favoritos-change';
const EMPTY_FAVS: readonly string[] = [];

let cachedRaw: string | null = null;
let cachedParsed: readonly string[] = EMPTY_FAVS;

function readFavorites(): readonly string[] {
  if (typeof window === 'undefined') return EMPTY_FAVS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_FAVS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      cachedParsed = parsed.filter((x): x is string => typeof x === 'string');
      return cachedParsed;
    }
  } catch {
    // localStorage no disponible o JSON inválido
  }
  cachedParsed = EMPTY_FAVS;
  return cachedParsed;
}

function writeFavorites(ids: string[]) {
  if (typeof window === 'undefined') return;
  const unique = Array.from(new Set(ids));
  const raw = JSON.stringify(unique);
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedParsed = unique;
  } catch {
    cachedParsed = unique;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) callback();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

export function toggleFavorite(id: string) {
  const current = readFavorites();
  if (current.includes(id)) {
    writeFavorites(current.filter((item) => item !== id));
  } else {
    writeFavorites([...current, id]);
  }
}

export function addFavorites(ids: string[]) {
  const current = readFavorites();
  writeFavorites([...current, ...ids]);
}

export function clearFavorites() {
  writeFavorites([]);
}

export function useFavorites(): readonly string[] {
  return useSyncExternalStore(subscribe, readFavorites, () => EMPTY_FAVS);
}
