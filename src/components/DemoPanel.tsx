import { ReactNode } from 'react';
import { useStore, State } from '../store';
import { go, useRoute } from '../router';
import { Icon, Sheet, Toggle } from './ui';

// Two ways into the prototype (approved Nov 28):
//  - Presentation: the app plus a Station events panel. The presenter plays Sam's trip by triggering
//    what the station would send. Nothing plays by itself.
//  - Try it yourself: the app plus shortcuts to the six main features, with Sam's trip at 17:37.
// In both modes the phone screens stay fully interactive; the panels are only shortcuts.

export type Mode = 'start' | 'present' | 'try';

/** Try it yourself starts mid-trip (after the platform change) so every feature has content. */
export const TRY_STATE: Partial<State> = {
  tappedOn: true, step: 4, bannerDismissed: true, navigating: false, introDone: true, zone: 'york',
  destination: 'GO', screenUpdated: false, routeChanged: false, routeChangedSeen: false, routeStep: 1, seenUpdatesStep: 0,
};

// ---------- Presentation: Station events ----------
interface StationEvent { t?: string; label: string; done: (s: State) => boolean; enabled: (s: State) => boolean; run: () => void }

function useEvents(): StationEvent[] {
  const { set } = useStore();
  const { path } = useRoute();
  const toUpdates = () => { if (!path.startsWith('/union')) go('/union/updates'); };
  const track = (step: number, t: string, label: string): StationEvent => ({
    t, label,
    done: (s) => s.tappedOn && s.step >= step,
    enabled: (s) => s.tappedOn && s.step >= step - (step === 2 ? 2 : 1),
    run: () => { set({ step }); toUpdates(); },
  });
  return [
    { t: '17:28', label: 'Tap on at Union', done: (s) => s.tappedOn, enabled: () => true,
      run: () => { set({ tappedOn: true, step: 0, bannerDismissed: false, navigating: false }); go('/'); } },
    track(2, '17:31', 'Track posts soon'),
    track(3, '17:35', 'Track 9 posted'),
    track(4, '17:37', 'Platform change'),
    { label: 'Construction at Step 4', done: (s) => s.routeChanged, enabled: (s) => s.tappedOn,
      run: () => { set({ routeChanged: true, routeChangedSeen: false, destination: 'GO' }); go('/union/route/ttc-to-go/step/4'); } },
  ];
}

function StationEvents({ onRun }: { onRun?: () => void }) {
  const { s, set } = useStore();
  const { path } = useRoute();
  const events = useEvents();
  // The latest event played is shown in black; played ones grey; ones not yet available dashed.
  const latest = events.reduce((acc, e, i) => (e.done(s) && i < 4 ? i : acc), -1);
  return (
    <>
      <p className="small muted" style={{ margin: 0 }}>A real rider gets these from the station. Here, the presenter triggers them.</p>
      <ol className="events" aria-label="Station events">
        {events.map((e, i) => {
          const state = !e.enabled(s) ? 'locked' : i === latest || (i === 4 && e.done(s)) ? 'now' : e.done(s) ? 'done' : 'ready';
          return (
            <li key={e.label}>
              <button className={'ev ' + state} disabled={state === 'locked'} aria-current={state === 'now' ? 'step' : undefined}
                onClick={() => { e.run(); onRun?.(); }}>
                {e.t && <b className="t">{e.t}</b>}<span>{e.label}</span>
                {state === 'done' && <span className="sr-only"> (played)</span>}
                {state === 'locked' && <span className="sr-only"> (play the earlier events first)</span>}
              </button>
            </li>
          );
        })}
      </ol>
      <p className="label" style={{ margin: '4px 0 0' }}>Presenter options</p>
      <div className="row"><span className="grow small">Station screen caught the change</span><Toggle on={s.screenUpdated} onChange={(v) => set({ screenUpdated: v })} label="Station screen caught the change" /></div>
      <div className="row"><span className="grow small">Show phone lock screen</span><Toggle on={path === '/lock'} onChange={(v) => { if (v) { set({ tappedOn: true, step: Math.max(s.step, s.tappedOn ? s.step : 4) }); go('/lock'); } else go('/union/updates'); onRun?.(); }} label="Show phone lock screen" /></div>
      <p className="small muted" style={{ margin: 0 }}>The app updates the way the real station feed would. You can also tap anywhere in the app between events.</p>
    </>
  );
}

// ---------- Try it yourself: feature shortcuts ----------
const FEATURES: { id: string; label: string; desc: string; icon: ReactNode; open: (set: (p: Partial<State>) => void) => void; match: (path: string, s: State) => boolean }[] = [
  { id: 'home', label: 'Home', desc: 'PRESTO home: Pay or Find your way', icon: <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8 8 2.5 14 8M4 7v6.5h8V7" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>,
    open: (set) => { set({ bannerDismissed: true, navigating: false }); go('/'); }, match: (p, s) => (p === '/' && (s.bannerDismissed || !s.tappedOn)) || p === '/pay' || p === '/notifications' },
  { id: 'map', label: 'Map', desc: 'Zones, floor lines and sensory layers', icon: <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 3.5 5.5 2l5 1.5 4-1.5v10.5l-4 1.5-5-1.5-4 1.5zM5.5 2v10.5M10.5 3.5V14" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>,
    open: (set) => { set({ introDone: true }); go('/union'); }, match: (p) => p === '/union' || p === '/union/list' || p.startsWith('/intro') },
  { id: 'guide', label: 'Union guide', desc: 'Where are you? Where are you going?', icon: <b aria-hidden="true" style={{ fontSize: 13 }}>i</b>,
    open: (set) => { set({ bannerDismissed: false, navigating: false }); go('/'); }, match: (p, s) => p === '/' && s.tappedOn && !s.bannerDismissed },
  { id: 'route', label: 'Route', desc: 'TTC to GO in 5 steps, with photos', icon: <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>,
    open: (set) => { set({ destination: 'GO' }); go('/union/route/ttc-to-go'); }, match: (p) => p.startsWith('/union/route') },
  { id: 'updates', label: 'Updates', desc: 'My train, platform change, Listen', icon: <b aria-hidden="true" style={{ fontSize: 13 }}>!</b>,
    open: () => go('/union/updates'), match: (p) => p.startsWith('/union/updates') || p === '/lock' },
  { id: 'pause', label: 'Pause Points', desc: 'Need a pause? A–E, open to anyone', icon: <Icon.pause size={14} />,
    open: () => go('/union/pause'), match: (p) => p === '/union/pause' || p.startsWith('/union/help') },
];

function FeatureNav({ compact, onPick }: { compact?: boolean; onPick?: () => void }) {
  const { s, set } = useStore();
  const { path } = useRoute();
  return (
    <ul className={compact ? 'nav-grid' : 'nav-list'} aria-label="Go to a feature">
      {FEATURES.map((f) => {
        const on = f.match(path, s);
        return (
          <li key={f.id}>
            <button className={'nav-item' + (on ? ' on' : '')} aria-current={on ? 'page' : undefined} onClick={() => { f.open(set); onPick?.(); }}>
              <span className="ic">{f.icon}</span>
              <span>{f.label}{!compact && <small>{f.desc}</small>}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

// ---------- shared chrome ----------
export function ModeBar({ mode, setMode, onReset }: { mode: Mode; setMode: (m: Mode) => void; onReset: () => void }) {
  return (
    <header className="modebar">
      <button className="brand" onClick={() => setMode('start')} aria-label="At Union, back to the start screen">At Union</button>
      <span className="muted small">· Sample times</span>
      <div className="seg" role="group" aria-label="Prototype mode">
        <button aria-pressed={mode === 'present'} onClick={() => setMode('present')}>Presentation</button>
        <button aria-pressed={mode === 'try'} onClick={() => setMode('try')}>Try it yourself</button>
      </div>
      <button className="link small" onClick={onReset}>Reset</button>
    </header>
  );
}

/** Desktop side panel for the current mode. */
export function SidePanel({ mode, side }: { mode: Mode; side: 'left' | 'right' }) {
  if (mode === 'present' && side === 'right') return <aside className="presenter" aria-label="Station events"><h2 className="label" style={{ fontSize: 12 }}>Station events</h2><StationEvents /></aside>;
  if (mode === 'try' && side === 'left') return <nav className="presenter navp" aria-label="Features"><h2 className="label" style={{ fontSize: 12 }}>Go to</h2><FeatureNav /></nav>;
  if (mode === 'try' && side === 'right') return (
    <aside className="presenter about" aria-label="About this mode">
      <h2 className="label" style={{ fontSize: 12 }}>About this mode</h2>
      <p className="small muted" style={{ margin: 0 }}>Explore freely: tap anything in the app, or use the shortcuts. The station feed is paused at 17:37, after the platform change, so Updates shows the full timeline.</p>
      <p className="small muted" style={{ margin: 0 }}>Tap Reset to start again.</p>
      <p className="small muted" style={{ margin: 0 }}>Sam is a composite persona, not a real participant.</p>
    </aside>
  );
  return null;
}

/** Phone: a small button in the corner opens the current mode's panel as a sheet. */
export function MobilePanel({ mode, open, setOpen, setMode, onReset }: { mode: Mode; open: boolean; setOpen: (v: boolean) => void; setMode: (m: Mode) => void; onReset: () => void }) {
  const label = mode === 'present' ? 'Station events' : 'Go to';
  const close = () => setOpen(false);
  return (
    <>
      <button className="mobile-demo" onClick={() => setOpen(true)} aria-haspopup="dialog">{mode === 'present' ? 'Events' : 'Go to'} ▾</button>
      {open && (
        <Sheet label={label} onClose={close}>
          <div className="row"><h2 className="grow label" style={{ margin: 0, fontSize: 12 }}>{label}</h2><button className="iconbtn" aria-label="Close" onClick={close}><Icon.close /></button></div>
          {mode === 'present' ? <StationEvents onRun={close} /> : <FeatureNav compact onPick={close} />}
          <div className="row" style={{ gap: 8 }}>
            <button className="btn ghost" onClick={() => { setMode(mode === 'present' ? 'try' : 'present'); close(); }}>{mode === 'present' ? 'Try it yourself' : 'Start presentation'}</button>
            <button className="btn ghost" style={{ width: 'auto', flex: 'none', padding: '0 16px' }} onClick={() => { onReset(); close(); }}>Reset</button>
          </div>
          <button className="link small" onClick={() => { setMode('start'); close(); }}>Back to the start screen</button>
        </Sheet>
      )}
    </>
  );
}

export function StartScreen({ setMode }: { setMode: (m: Mode) => void }) {
  return (
    <main className="start">
      <div className="start-brand"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><rect x="2" y="2" width="5" height="18" fill="var(--line-go)" /><rect x="8.5" y="2" width="5" height="18" fill="var(--line-up)" /><rect x="15" y="2" width="5" height="18" fill="var(--line-ttc)" /></svg><b>At Union</b></div>
      <div className="start-head">
        <h1>A Union Station guide inside PRESTO</h1>
        <p className="muted">INF2165 Group 9 prototype. Choose how you want to see it.</p>
      </div>
      <div className="choices">
        <section className="choice" aria-labelledby="c-present">
          <p className="label">For the showcase</p>
          <h2 id="c-present">Presentation</h2>
          <p className="small muted">Play Sam's trip from the TTC to the 17:42 GO train, one station event at a time.</p>
          <button className="btn" onClick={() => setMode('present')}>Start presentation</button>
        </section>
        <section className="choice" aria-labelledby="c-try">
          <p className="label">On your own</p>
          <h2 id="c-try">Try it yourself</h2>
          <p className="small muted">Jump to the map, route, updates or Pause Points and explore in any order.</p>
          <button className="btn ghost" onClick={() => setMode('try')}>Open the app</button>
        </section>
      </div>
      <p className="small muted">Student prototype. Not affiliated with Metrolinx or PRESTO. All times are samples. Sam is a composite persona.</p>
    </main>
  );
}
