import { useEffect, useRef, useState } from 'react';
import { StoreProvider, useStore } from './store';
import { go, useRoute } from './router';
import { StatusBar } from './components/ui';
import { DemoPanel } from './components/DemoPanel';
import { Home, Pay, Notifications } from './screens/Home';
import { Intro, ListView, MapScreen } from './screens/MapScreens';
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
  if (path === '/') return <Home />;
  if (path === '/pay') return <Pay />;
  if (path === '/notifications') return <Notifications />;
  const intro = path.match(/^\/intro\/(\d)$/); if (intro) return <Intro n={+intro[1]} />;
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

function Shell() {
  const { path } = useRoute();
  const [demoOpen, setDemoOpen] = useState(false);
  return (
    <div className="stage">
      <div className="phone">
        <div className="screen">
          {path !== '/lock' && <StatusBar />}
          <Screen />
          <button className="mobile-demo" onClick={() => setDemoOpen(true)}>Demo</button>
          {demoOpen && <DemoPanel mobile onClose={() => setDemoOpen(false)} />}
        </div>
      </div>
      <DemoPanel />
      <Announcer />
    </div>
  );
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>;
}
