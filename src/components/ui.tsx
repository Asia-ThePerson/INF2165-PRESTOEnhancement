import { ReactNode, useEffect, useRef } from 'react';
import { LINE_ORDER, LINE_OPERATOR, LINE_VAR, LINE_WORD, LineId, STEPS, SensoryKind, ZONE_WORD, zone as zoneData } from '../data';
import { useStore } from '../store';
import { go, useRoute } from '../router';

// ---------- icons (inline SVG, colour follows currentColor) ----------
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
export const Icon = {
  back: () => <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M20 12H5M11 6l-6 6 6 6" /></svg>,
  close: () => <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M6 6l12 12M18 6L6 18" /></svg>,
  chevron: () => <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="m9 18 6-6-6-6" /></svg>,
  menu: () => <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M4 7h16M4 12h16M4 17h16" /></svg>,
  bell: () => <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" /><path {...P} d="M10 20a2 2 0 0 0 4 0" /></svg>,
  gear: () => <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle {...P} cx="12" cy="12" r="3" /><path {...P} d="M10.3 3h3.4l.5 2.4 1.7 1 2.3-.8 1.7 2.9-1.8 1.6v2l1.8 1.6-1.7 2.9-2.3-.8-1.7 1-.5 2.4h-3.4l-.5-2.4-1.7-1-2.3.8-1.7-2.9 1.8-1.6v-2L4.1 8.5l1.7-2.9 2.3.8 1.7-1z" /></svg>,
  tap: ({ size = 24 }: { size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><rect {...P} x="5" y="3" width="9" height="16" rx="2" /><path {...P} d="M17 8a5 5 0 0 1 0 6M19.5 5.5a9 9 0 0 1 0 11" /></svg>,
  map: () => <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" /><path {...P} d="M9 4v14M15 6v14" /></svg>,
  route: () => <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle {...P} cx="6" cy="18" r="2.5" /><circle {...P} cx="18" cy="6" r="2.5" /><path {...P} d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5" /></svg>,
  updates: () => <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M4 6h16M4 12h16M4 18h10" /></svg>,
  speaker: () => <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M4 9h4l5-4v14l-5-4H4z" /><path {...P} d="M16.5 8.5a5 5 0 0 1 0 7" /></svg>,
  home: () => <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M4 11 12 4l8 7M6 9.5V20h4.5v-5.5h3V20H18V9.5" /></svg>,
  layers: () => <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M12 4 3 8.5l9 4.5 9-4.5zM3 12.5l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5" /></svg>,
  list: () => <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1.2" fill="currentColor" /><circle cx="4.5" cy="12" r="1.2" fill="currentColor" /><circle cx="4.5" cy="18" r="1.2" fill="currentColor" /></svg>,
  pause: ({ size = 14 }: { size?: number }) => <svg width={size} height={size} viewBox="0 0 14 14" aria-hidden="true"><rect x="3" y="2" width="3" height="10" fill="currentColor" /><rect x="8" y="2" width="3" height="10" fill="currentColor" /></svg>,
};

export function FloorLinesIcon({ w = 30 }: { w?: number }) {
  return (
    <svg width={w} height={w * 0.8} viewBox="0 0 30 24" aria-hidden="true">
      <rect y="2" width="30" height="5" fill="var(--line-go)" />
      <rect y="9.5" width="30" height="5" fill="var(--line-up)" />
      <rect y="17" width="30" height="5" fill="var(--line-ttc)" />
    </svg>
  );
}

// ---------- zone + line + pause point ----------
export function ZoneShape({ id, size = 14, color }: { id: string; size?: number; color?: string }) {
  const z = zoneData(id);
  const c = color || `var(--zone-${id})`;
  const s = z?.symbol;
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      {s === 'circle' && <circle cx="10" cy="10" r="8.5" fill={c} />}
      {s === 'square' && <rect x="2.5" y="2.5" width="15" height="15" fill={c} />}
      {s === 'triangle' && <polygon points="10,1.5 19,17.5 1,17.5" fill={c} />}
      {s === 'hexagon' && <polygon points="17.4,14.3 10,18.5 2.6,14.3 2.6,5.7 10,1.5 17.4,5.7" fill={c} />}
    </svg>
  );
}
/** ZoneBadge mirrors the column wraps: name + shape + colour, never colour alone. */
export function ZoneBadge({ id, word = false }: { id: string; word?: boolean }) {
  const z = zoneData(id);
  return (
    <span className="zone">
      <ZoneShape id={id} />
      <b>{z?.short}</b>
      {word && <span className="muted">· {ZONE_WORD[id]}</span>}
    </span>
  );
}
export function LineBadge({ id }: { id: LineId }) {
  return <span className="badge" style={{ background: LINE_VAR[id] }}>{id}</span>;
}
/** PausePointTile: quiet blue, black pause symbol, letter. Same as the floor marker and column sign. */
export function PauseTile({ id, size = 36 }: { id: string; size?: number }) {
  return (
    <span className="pp-tile" style={{ width: size, height: size }} aria-hidden="true">
      <span style={{ color: 'var(--on-quiet)' }}><Icon.pause size={size * 0.45} /></span>
      {id && <b>{id}</b>}
    </span>
  );
}

// ---------- sensory patterns (shared by the map, legend and route tags) ----------
export function Swatch({ kind, w = 30, h = 20 }: { kind: SensoryKind | 'quiet'; w?: number; h?: number }) {
  return (
    <svg className="swatch" width={w} height={h} viewBox="0 0 30 20" aria-hidden="true">
      {kind === 'loud' && <><rect x=".5" y=".5" width="29" height="19" fill="var(--card)" stroke="var(--ink)" /><path d="M0 14 14 0M6 20 26 0M16 20 30 6" stroke="var(--ink)" strokeWidth="2" opacity=".65" /></>}
      {kind === 'crowded' && <><rect x=".5" y=".5" width="29" height="19" fill="var(--card)" stroke="var(--ink)" />{[7, 15, 23].map((x) => [6, 14].map((y) => <circle key={x + '-' + y} cx={x} cy={y} r="2" fill="var(--ink)" />))}</>}
      {kind === 'signs' && <rect x="1" y="1" width="28" height="18" fill="var(--card)" stroke="var(--ink)" strokeWidth="2" strokeDasharray="5 3" />}
      {kind === 'spoken' && <><rect width="30" height="20" rx="3" fill="var(--ink)" /><rect x="6" y="8" width="18" height="4" rx="2" fill="var(--inv)" /></>}
      {kind === 'quiet' && <><rect x="6" y="1" width="18" height="18" rx="2" fill="var(--card)" stroke="var(--ink)" strokeWidth="1.5" /><text x="15" y="14.5" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--ink)" fontFamily="var(--font)">Q</text></>}
    </svg>
  );
}
/** StatusTag on route steps: the same pattern the sensory map uses (approved option 3). */
export function StatusTag({ kind, label }: { kind: SensoryKind; label: string }) {
  return <span className="tag"><Swatch kind={kind} w={26} h={17} />{label}</span>;
}

// ---------- controls ----------
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button role="switch" aria-checked={on} aria-label={label} className="toggle" onClick={() => onChange(!on)} />;
}
export function Setting({ title, desc, on, onChange, aside, children }: { title: string; desc?: string; on?: boolean; onChange?: (v: boolean) => void; aside?: ReactNode; children?: ReactNode }) {
  return (
    <div className="card">
      <div className="setting">
        <div className="grow"><div>{title}</div>{desc && <div className="muted small">{desc}</div>}</div>
        {aside}
        {onChange && <Toggle on={!!on} onChange={onChange} label={title} />}
      </div>
      {children}
    </div>
  );
}

/** Bottom sheet: traps focus, Esc closes, returns focus on close. */
export function Sheet({ label, onClose, children, dialog = false }: { label: string; onClose: () => void; children: ReactNode; dialog?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const el = ref.current!;
    const f = () => Array.from(el.querySelectorAll<HTMLElement>('button, a, [tabindex="0"]'));
    f()[0]?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
      if (e.key === 'Tab') {
        const list = f(); if (!list.length) return;
        const first = list[0], last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    el.addEventListener('keydown', key);
    return () => { el.removeEventListener('keydown', key); prev?.focus?.(); };
  }, []);
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={label} ref={ref} style={dialog ? { justifyContent: 'center' } : undefined}>
      <div className="scrim" onClick={onClose} />
      <div className={dialog ? 'dialog' : 'sheet'}>{!dialog && <span className="grab" />}{children}</div>
    </div>
  );
}

// ---------- chrome ----------
export function StatusBar() {
  const { s } = useStore();
  return <div className="statusbar" aria-hidden="true"><span>{s.tappedOn ? STEPS[s.step].t : '08:15'}</span><span>LTE 100%</span></div>;
}
/** Header (Nov 30): screen title and the Need a pause? button on every screen. Navigation lives in the tab bar. */
export function Header({ title, pause = true, short = false, children }: { title: string; pause?: boolean; short?: boolean; children?: ReactNode }) {
  return (
    <header className="header">
      <h1>{title}</h1>
      {children}
      {pause && <button className="pausebtn" onClick={() => go('/union/pause')}><Icon.pause />{short ? 'Pause' : 'Need a pause?'}</button>}
    </header>
  );
}
/** Tab bar (Nov 30): Home · Map · My route · Updates · Settings on every screen.
 *  A red dot on Updates means something new, including a platform change. Nothing blinks. */
export type Tab = 'home' | 'map' | 'route' | 'updates' | 'settings';
export function tabFor(path: string): Tab {
  if (path === '/' || path === '/pay' || path === '/notifications') return 'home';
  if (path.startsWith('/union/route')) return 'route';
  if (path.startsWith('/union/updates') || path === '/lock') return 'updates';
  if (path === '/settings' || path === '/about') return 'settings';
  return 'map';
}
export function TabBar() {
  const { s } = useStore();
  const { path } = useRoute();
  const on = tabFor(path);
  const change = s.tappedOn && s.step >= 4 && s.seenUpdatesStep < 4;
  const dot = on !== 'updates' && (change || (s.tappedOn && s.step >= 2 && s.seenUpdatesStep < s.step));
  const routeTarget = s.navigating ? `/union/route/ttc-to-go/step/${s.routeStep}` : s.destination === 'GO' ? '/union/route/ttc-to-go' : '/union/route';
  const tabs: [Tab, string, () => JSX.Element, string][] = [
    ['home', 'Home', Icon.home, '/'],
    ['map', 'Map', Icon.map, '/union'],
    ['route', 'My route', Icon.route, routeTarget],
    ['updates', 'Updates', Icon.updates, '/union/updates'],
    ['settings', 'Settings', Icon.gear, '/settings'],
  ];
  return (
    <nav className="tabs" aria-label="PRESTO">
      {tabs.map(([id, label, Ic, to]) => (
        <button key={id} className="tab" aria-current={on === id ? 'page' : undefined} onClick={() => go(to)}
          aria-label={id === 'updates' && dot ? (change ? 'Updates, platform change, Track 7' : 'Updates, new update') : undefined}>
          <span className="tab-ic"><Ic />{id === 'updates' && dot && <span className="dot" aria-hidden="true" />}</span>{label}
        </button>
      ))}
    </nav>
  );
}

export function ZoneChip() {
  const { s } = useStore();
  return (
    <div className="card zonechip">
      <span className="small">You are in</span><span className="zone small"><ZoneShape id={s.zone} /><b>{zoneData(s.zone)?.short}</b></span>
      <button className="link small" onClick={() => go('/where')}>Change</button>
    </div>
  );
}

/** The three destinations, always in the order GO · UP · TTC. */
export function Destinations({ onPick }: { onPick: (id: LineId) => void }) {
  return (
    <div className="destlist">
      {LINE_ORDER.map((id) => (
        <button key={id} className="dest" onClick={() => onPick(id)}>
          <span className="bar" style={{ background: LINE_VAR[id] }} aria-hidden="true" />
          <b>{LINE_WORD[id]}</b><LineBadge id={id} />
          <span className="muted small grow">{LINE_OPERATOR[id]}</span>
          <span className="muted"><Icon.chevron /></span>
        </button>
      ))}
    </div>
  );
}
