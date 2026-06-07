import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Club, Race } from '@/lib/types';

// Same data the website serves. Switch to https://runhouston.app/data
// once the custom domain is live.
const BASE = 'https://sbezner.github.io/run-houston2/data';

async function fetchWithCache<T>(file: string): Promise<T> {
  const key = `cache:${file}`;
  try {
    const res = await fetch(`${BASE}/${file}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as T;
    AsyncStorage.setItem(key, JSON.stringify(data)).catch(() => {});
    return data;
  } catch (err) {
    const cached = await AsyncStorage.getItem(key);
    if (cached) return JSON.parse(cached) as T;
    throw err;
  }
}

export const getRaces = () => fetchWithCache<Race[]>('races-upcoming.json');
export const getClubs = () => fetchWithCache<Club[]>('clubs.json');
