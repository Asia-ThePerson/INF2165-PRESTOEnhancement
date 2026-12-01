import { useEffect, useRef, useState } from 'react';
import { StoreProvider, useStore } from './store';
import { go, useRoute } from './router';
import { StatusBar } from './components/ui';
import { MobilePanel, Mode, ModeBar, SidePanel, StartScreen, TRY_STATE } from './components/DemoPanel';
import { Home, Pay, Notifications } from './screens/Home';
import { Intro, ListView, MapScreen, WhereNow } from './screens/MapScreens';
import { RouteOverview, RoutePicker, Step } from './screens/Route';
import { AllUpdates, LockScreen, UpdatesScreen } from './screens/Updates';
import { HelpNearby, NeedAPause, WhatWouldHelp } from './screens/Help';
import { About, SettingsScreen } from './screens/Settings';
import { A, STEPS, textIn } from './data';

function Screen() {
  const { path, query } = useRoute();
  const { s, set } = useStore();
  // QR deep links: #/union?zone=york
  useEffect(() => { const z = query.get('zone'); if (z && z !== s.zone) set({ zone: z, introDone: true }); }, [query.toString()]);
  useEffect(() => { document.querySelector('.scroll')?.scrollTo?.(0, 0); }, [path]);
  if (ENTRY[path]) return null;
  if (path === '/') return <Home />;
  if (path === '/pay') return <Pay />;
  if (path === '/notifications') return <Notifications />;
  const intro = path.match(/^\/intro\/(\d)$/); if (intro) return <Intro n={+intro[1]} />;
  if (path === '/where') return <WhereNow />;
  if (path === '/union') return s.introDone || query.get('zone') ? <MapScreen /> : <Intro n={1} />;
  if (path === '/union/list') return <ListView />;
  if (path === '/union/route') return <RoutePicker />;
  if (path === '/union/route/ttc-to-go') { const st = query.get('step'); if (st) { go(`/union/route/ttc-to-go/step/${st}`); return null; } return <RouteOverview />; }
  const step = path.match(/^\/union\/route\/ttc-to-go\/step\/([1-5])$/); if (step) return <Step n={+step[1]} />;
  if (path === '/union/updates') return <UpdatesScreen />;
  if (path === '/union/updates/all') return <AllUpdates />;
  if (path === '/union/pause') return <NeedAPause />;
  if (path === '/union/help') return <WhatWouldHelp />;
  if (path === '/union/help/person') return <HelpNearby />;
  if (path === '/settings') return <SettingsScreen />;
  if (path === '/about') return <About />;
  if (path === '/lock') return <LockScreen />;
  return <Home />;
}

/** Screen-reader live regions + optional spoken announcements (Web Speech API, only if Listen is on). */
function Announcer() {
  const { s } = useStore();
  const [polite, setPolite] = useState('');
  const [assertive, setAssertive] = useState('');
  const last = useRef(-1);
  useEffect(() => {
    if (!s.tappedOn || s.step === last.current) return;
    const prev = last.current; last.current = s.step;
    if (prev === -1 && s.step === 0) return;
    const t = STEPS[s.step].t;
    const a = A.demoScenario.filter((e: any) => e.type === 'announcement' && e.t <= t && e.route === 'Lakeshore West').pop();
    if (!a) return;
    const { text } = textIn(a, s.settings.lang);
    if (a.kind === 'platform-change') { setAssertive(''); setTimeout(() => setAssertive(text), 50); } else { setPolite(''); setTimeout(() => setPolite(text), 50); }
    if (s.settings.listen && 'speechSynthesis' in window) {
      try { const u = new SpeechSynthesisUtterance(text); u.lang = { en: 'en-CA', fr: 'fr-CA', es: 'es-ES', zh: 'zh-CN' }[s.settings.lang]; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); } catch { /* speech unavailable */ }
    }
  }, [s.step, s.tappedOn]);
  return <>
    <div className="sr-only" aria-live="polite" role="status">{polite}</div>
    <div className="sr-only" aria-live="assertive" role="alert">{assertive}</div>
  </>;
}

const MODE_KEY = 'at-union-mode';
const ENTRY: Record<string, Mode> = { '/start': 'start', '/present': 'present', '/try': 'try' };

/** Which mode to open in: an entry link (#/start, #/present, #/try) wins; then the mode used earlier in
 *  this tab; then the main link shows the start screen and any other deep link (QR) opens Try it yourself. */
function initialMode(): Mode {
  const raw = window.location.hash.replace(/^#/, '');
  const path = raw.split('?')[0] || '/';
  if (ENTRY[path]) return ENTRY[path];
  try { const m = sessionStorage.getItem(MODE_KEY) as Mode | null; if (m === 'present' || m === 'try') return m; } catch { /* storage blocked */ }
  return path === '/' ? 'start' : 'try';
}

function Shell() {
  const { path, query } = useRoute();
  const { set, reset } = useStore();
  const [mode, setModeState] = useState<Mode>(initialMode);
  const [panelOpen, setPanelOpen] = useState(false);
  const enter = (m: Mode, keepPath = false) => {
    setModeState(m);
    try { if (m === 'start') sessionStorage.removeItem(MODE_KEY); else sessionStorage.setItem(MODE_KEY, m); } catch { /* storage blocked */ }
    if (m === 'start') return;
    reset();
    if (m === 'try') { const { zone, ...rest } = TRY_STATE; set(keepPath && query.get('zone') ? rest : TRY_STATE); }
    if (!keepPath) go('/');
  };
  // Entry links, both on first load and when typed later.
  useEffect(() => { if (ENTRY[path]) enter(ENTRY[path]); }, [path]);
  // First load on a normal or QR link in Try it yourself: set up Sam's trip but keep the link's screen.
  useEffect(() => { if (!ENTRY[path] && mode === 'try') enter('try', true); }, []);
  const setMode = (m: Mode) => go('/' + m);
  const onReset = () => go('/' + mode);

  if (mode === 'start') return <div className="start-page"><StartScreen setMode={setMode} /></div>;
  return (
    <div className="app-page">
      <ModeBar mode={mode} setMode={setMode} onReset={onReset} />
      <div className="stage">
        <SidePanel mode={mode} side="left" />
        <div className="phone">
          <div className="screen">
            {path !== '/lock' && <StatusBar />}
            <Screen />
            <MobilePanel mode={mode} open={panelOpen} setOpen={setPanelOpen} setMode={setMode} onReset={onReset} />
          </div>
        </div>
        <SidePanel mode={mode} side="right" />
        <Announcer />
      </div>
    </div>
  );
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>;
}
