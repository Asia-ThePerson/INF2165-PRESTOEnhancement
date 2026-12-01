// Single source of truth: data/station.json and data/announcements.json (copied into src/data).
// Never show a measurement that is not in these files.
import station from './data/station.json';
import announcements from './data/announcements.json';

export const S: any = station;
export const A: any = announcements;

export type LineId = 'GO' | 'UP' | 'TTC';
// Order never changes: GO · UP · TTC (PL1 rule 2).
export const LINE_ORDER: LineId[] = ['GO', 'UP', 'TTC'];
export const LINE_WORD: Record<LineId, string> = { GO: 'Trains', UP: 'Airport', TTC: 'Subway' };
export const LINE_OPERATOR: Record<LineId, string> = { GO: 'GO Transit', UP: 'UP Express', TTC: 'TTC Line 1' };
export const LINE_VAR: Record<LineId, string> = { GO: 'var(--line-go)', UP: 'var(--line-up)', TTC: 'var(--line-ttc)' };

export const ZONE_WORD: Record<string, string> = { york: 'Orange', bay: 'Purple', bremner: 'Magenta', promenade: 'Teal' };
export const zone = (id: string) => S.zones.find((z: any) => z.id === id);
export const pausePoint = (id: string) => S.pausePoints.find((p: any) => p.id === id);
export const decisionPoint = (id: number) => S.decisionPoints.find((d: any) => d.id === id);
export const route = (id: string) => S.routes.find((r: any) => r.id === id);

// Demo clock: the scripted scenario from docs/07-demo-scenario.md (sample times).
export const STEPS = [
  { t: '17:28', label: 'Sam taps on at Union' },
  { t: '17:29', label: 'Track: Standby' },
  { t: '17:31', label: 'Track posts in about 4 min' },
  { t: '17:35', label: 'Track 9 posted' },
  { t: '17:37', label: 'Platform change, spoken on the PA only' },
];

export type Lang = 'en' | 'fr' | 'es' | 'zh';
export const LANGS: { id: Lang; name: string }[] = [
  { id: 'en', name: 'English' },
  { id: 'fr', name: 'Français' },
  { id: 'es', name: 'Español' },
  { id: 'zh', name: 'Chinese' },
];

export const announcementsUpTo = (time: string) =>
  A.demoScenario.filter((e: any) => e.type === 'announcement' && e.t <= time);

export const textIn = (a: any, lang: Lang) => ({
  text: a.text[lang] || a.text.en,
  fallback: !a.text[lang] && lang !== 'en',
});

export const KIND_WORD: Record<string, string> = {
  'track-countdown': 'Track soon',
  track: 'Track',
  delay: 'Delay',
  'platform-change': 'Platform change',
};

export type SensoryKind = 'loud' | 'crowded' | 'signs' | 'spoken';
// Map a route-step condition chip to the same pattern the sensory map uses.
export const chipKind = (chip: string): SensoryKind => {
  const c = chip.toLowerCase();
  if (c.includes('loud')) return 'loud';
  if (c.includes('busy') || c.includes('crowd')) return 'crowded';
  return 'signs';
};
