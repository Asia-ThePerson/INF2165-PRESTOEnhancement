import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Lang, LineId } from './data';

export type Theme = 'system' | 'light' | 'dark';
export interface Settings {
  theme: Theme;
  countdown: boolean;
  showSeconds: boolean;
  leadMin: 2 | 4 | 6;
  listen: boolean;
  onlyMyTrip: boolean;
  lang: Lang;
  tapOnBanner: boolean;
  trackPosting: boolean;
  platformChanges: boolean;
}
export interface Layers {
  lines: boolean;
  lineFilter: 'all' | LineId;
  zones: boolean;
  pause: boolean;
  loud: boolean;
  crowded: boolean;
  quiet: boolean;
  signs: boolean;
  spoken: boolean;
}
export interface State {
  settings: Settings;
  balance: number; // PRESTO card balance in dollars (sample), changes when funds are loaded
  step: number; // demo clock index into STEPS
  tappedOn: boolean;
  bannerDismissed: boolean;
  screenUpdated: boolean; // demo toggle: did the station screen catch the platform change?
  routeChangedSeen: boolean; // the rider has seen the Step 4 platform-change pop-up
  zone: string;
  destination: LineId | null;
  navigating: boolean;
  routeStep: number;
  introDone: boolean;
  layers: Layers;
  legendOpen: boolean;
  seenUpdatesStep: number;
  calmTo: string | null;
}

const DEFAULT: State = {
  settings: {
    theme: 'system', countdown: true, showSeconds: false, leadMin: 4, listen: false, onlyMyTrip: true,
    lang: 'en', tapOnBanner: true, trackPosting: true, platformChanges: true,
  },
  step: 0,
  tappedOn: false,
  bannerDismissed: false,
  screenUpdated: false,
  routeChangedSeen: false,
  zone: 'promenade',
  destination: null,
  navigating: false,
  routeStep: 1,
  introDone: false,
  balance: 50,
  layers: { lines: true, lineFilter: 'all', zones: true, pause: true, loud: false, crowded: false, quiet: false, signs: false, spoken: false },
  legendOpen: false,
  seenUpdatesStep: 0,
  calmTo: null,
};

const KEY = 'at-union-prototype-v1';
function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT;
    const saved = JSON.parse(raw);
    // Only rider preferences persist; the demo story always starts fresh.
    return { ...DEFAULT, settings: { ...DEFAULT.settings, ...saved.settings }, introDone: !!saved.introDone };
  } catch {
    return DEFAULT;
  }
}

interface Ctx {
  s: State;
  set: (patch: Partial<State>) => void;
  setSettings: (patch: Partial<Settings>) => void;
  setLayers: (patch: Partial<Layers>) => void;
  reset: () => void;
}
const StoreCtx = createContext<Ctx>(null as any);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(load);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ settings: s.settings, introDone: s.introDone })); } catch { /* storage may be blocked */ }
  }, [s.settings, s.introDone]);
  useEffect(() => {
    const root = document.documentElement;
    if (s.settings.theme === 'system') delete root.dataset.theme; else root.dataset.theme = s.settings.theme;
  }, [s.settings.theme]);
  const ctx: Ctx = {
    s,
    set: (patch) => setS((p) => ({ ...p, ...patch })),
    setSettings: (patch) => setS((p) => ({ ...p, settings: { ...p.settings, ...patch } })),
    setLayers: (patch) => setS((p) => ({ ...p, layers: { ...p.layers, ...patch } })),
    reset: () => setS((p) => ({ ...DEFAULT, settings: p.settings, introDone: p.introDone })),
  };
  return <StoreCtx.Provider value={ctx}>{children}</StoreCtx.Provider>;
}
export const useStore = () => useContext(StoreCtx);
