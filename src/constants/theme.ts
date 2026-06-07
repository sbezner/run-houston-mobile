// Palette mirrors assets/css/styles.css in the run-houston2 site repo.
export const Colors = {
  light: {
    background: '#faf8f4',
    card: '#ffffff',
    border: '#e8e3d9',
    text: '#111318',
    text2: '#363a46',
    muted: '#6b6e7a',
    accent: '#e8302a',
    accentSoft: '#fde8e8',
    accentSoftText: '#c4221d',
  },
  dark: {
    background: '#0d1117',
    card: '#161b27',
    border: 'rgba(255, 255, 255, 0.07)',
    text: '#f0efe9',
    text2: 'rgba(240, 239, 233, 0.72)',
    muted: 'rgba(240, 239, 233, 0.48)',
    accent: '#e8302a',
    accentSoft: 'rgba(232, 48, 42, 0.18)',
    accentSoftText: '#ff8a85',
  },
};

export type ThemeColors = typeof Colors.light;

export const SurfaceColors: Record<
  'light' | 'dark',
  Record<string, { fg: string; bg: string }>
> = {
  light: {
    road: { fg: '#1660c7', bg: '#e0ecfb' },
    trail: { fg: '#1f8a3a', bg: '#e3f5e8' },
    track: { fg: '#6b3fa8', bg: '#ede3f8' },
    virtual: { fg: '#5a5a5a', bg: '#eeede8' },
    other: { fg: '#6b6e7a', bg: '#eeede8' },
  },
  dark: {
    road: { fg: '#8ab8f2', bg: 'rgba(63, 131, 222, 0.22)' },
    trail: { fg: '#86d49e', bg: 'rgba(47, 158, 79, 0.22)' },
    track: { fg: '#c3a6ee', bg: 'rgba(139, 92, 211, 0.24)' },
    virtual: { fg: 'rgba(240, 239, 233, 0.65)', bg: 'rgba(240, 239, 233, 0.1)' },
    other: { fg: 'rgba(240, 239, 233, 0.65)', bg: 'rgba(240, 239, 233, 0.1)' },
  },
};

// Display order for distance filter chips and badges; mirrors
// CANONICAL_DISTANCES in the site repo's validate-data.py.
export const DistanceOrder = [
  '1 Mile', '5K', '6K', '10K', '12K', '15K', '10 Mile',
  'Half Marathon', 'Marathon',
  '50K', '50 Mile', '100K', '100 Mile', 'Ultra', 'Kids',
];
