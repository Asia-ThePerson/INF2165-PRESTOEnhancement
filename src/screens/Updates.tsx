import { useEffect } from 'react';
import { DemoTag, Header, Icon, LineBadge, PauseTile, TabBar, Toggle, ZoneBadge, ZoneChip } from '../components/ui';
import { useStore } from '../store';
import { go } from '../router';
import { KIND_WORD, LANGS, Lang, STEPS, announcementsUpTo, textIn } from '../data';

// TrackCountdown + AnnouncementCard: My train as one timeline card (approved E1 design).
const EVENTS = [
  { t: '17:29', label: 'Track: Standby', step: 1 },
  { t: '17:31', label: 'Track posts in about 4 min', step: 2 },
  { t: '17:35', label: 'Track 9', step: 3 },
  { t: '17:37', label: 'Platform change: now Track 7', step: 4 },
];

function Filter({ all }: { all: boolean }) {
  const { s, setSettings } = useStore();
  return (
    <div className="row" style={{ flexWrap: 'wrap' }}>
      <button className="chip" aria-pressed={all} onClick={() => go('/union/updates/all')}>All</button>
      <button className="chip" aria-pressed={!all} onClick={() => go('/union/updates')}>My train</button>
      <span className="grow" />
      <label className="chip" style={{ gap: 4 }}><span className="sr-only">Language</span>
        <select value={s.settings.lang} onChange={(e) => setSettings({ lang: e.target.value as Lang })} style={{ font: 'inherit', fontWeight: 700, border: 0, background: 'transparent', color: 'inherit' }}>
          {LANGS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </label>
    </div>
  );
}

function MyTrain() {
  const { s } = useStore();
  const step = s.tappedOn ? s.step : 1;
  const big = ['Track: Standby', 'Track: Standby', 'Track posts in about 4 min', 'Track 9', 'Track 7'][step];
  const shown = step === 4 ? s.screenUpdated : true;
  return (
    <section className="card outlined" style={{ gap: 8, padding: 14 }} aria-label="My train">
      <div className="row small"><LineBadge id="GO" /><span className="muted">Lakeshore West · 17:42 · Sample</span></div>
      <h2 style={{ margin: 0, fontSize: step >= 3 ? 40 : 26, lineHeight: 1.1 }}>{big}</h2>
      {step <= 1 && <p className="muted small" style={{ margin: 0 }}>Tracks post about 10 min before departure.</p>}
      {step === 2 && s.settings.countdown && <div className="ticks" aria-hidden="true">{[...Array(10)].map((_, i) => <i key={i} className={i < 6 ? 'on' : ''} />)}</div>}
      {step === 3 && <div className="row">Stairs at <ZoneBadge id="york" /></div>}
      {step === 4 && <div className="row" style={{ flexWrap: 'wrap' }}>Platform change · was <s style={{ fontWeight: 700 }}>Track 9</s> · stairs at <ZoneBadge id="york" /></div>}
      <ol className="timeline" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {EVENTS.filter((e) => e.step <= Math.max(step, 1)).map((e) => (
          <li key={e.t} className={'ev' + (e.step === Math.max(step, 1) ? ' now' : '')}>
            <span className="railc"><span className="dotc" /><span className="seg" /></span>
            <span style={{ paddingBottom: 8 }}>
              <span className="small"><b>{e.t}</b> <span style={{ fontWeight: e.step === step ? 800 : 400, color: e.step < step ? 'var(--muted)' : undefined, textDecoration: step === 4 && e.step === 3 ? 'line-through' : undefined }}>{e.label}</span></span>
              {e.step === 4 && !shown && <><br /><span className="gap-label">Spoken only · not on station screens</span></>}
            </span>
          </li>
        ))}
        <li className="ev next"><span className="railc"><span className="dotc" /></span><span className="small"><b>17:42</b> Departs</span></li>
      </ol>
    </section>
  );
}

export function UpdatesScreen() {
  const { s, set } = useStore();
  useEffect(() => { set({ seenUpdatesStep: s.step }); }, [s.step]);
  const step = s.tappedOn ? s.step : 1;
  return (
    <>
      <Header title="Union Station" backTo="/" gear />
      <div className="scroll"><main className="body" style={{ gap: 10 }}>
        <ZoneChip />
        <Filter all={false} />
        <p className="label">My train</p>
        <MyTrain />
        {step >= 3 && <button className="btn" onClick={() => { set({ destination: 'GO', navigating: true, routeStep: Math.max(s.routeStep, 3) }); go('/union'); }}>Show me the way to Track {step === 4 ? 7 : 9}</button>}
        {step === 2 && (
          <button className="card" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, textAlign: 'left' }} onClick={() => go('/union/pause?pp=C')}>
            <PauseTile id="C" size={32} /><span className="small grow">The stairs get busy after posting. You could wait at C, by GO Tickets, under 1 min from the stairs.</span>
          </button>
        )}
        {step === 4 && <p className="small muted" style={{ margin: 0 }}>This update was only spoken on the PA. The app shows it anyway, and it stays until the train leaves.</p>}
        <button className="link" onClick={() => go('/union/updates/all')}>All updates and Listen</button>
        {s.tappedOn && s.step < 4 && <button className="btn dashed" onClick={() => set({ step: s.step + 1 })}>Demo: play next station event ▸</button>}
        {s.tappedOn && s.step === 3 && <button className="btn dashed" onClick={() => { set({ step: 4 }); go('/lock'); }}>Demo: phone in pocket at 17:37 ▸</button>}
      </main></div>
      <TabBar />
      {s.tappedOn && <DemoTag />}
    </>
  );
}

export function AllUpdates() {
  const { s, setSettings } = useStore();
  const time = s.tappedOn ? STEPS[s.step].t : STEPS[1].t;
  const list = announcementsUpTo(time).slice().reverse();
  return (
    <>
      <Header title="Union Station" gear />
      <div className="scroll"><main className="body" style={{ gap: 10 }}>
        <ZoneChip />
        <Filter all />
        <section className="card" style={{ gap: 10 }} aria-label="Listen to station announcements">
          <div className="row" style={{ alignItems: 'flex-start' }}><Icon.speaker /><div className="grow"><b>Listen to station announcements</b><div className="small muted">Plays new announcements through your headphones. Off unless you turn it on.</div></div>
            <Toggle on={s.settings.listen} onChange={(v) => setSettings({ listen: v })} label="Listen to station announcements" /></div>
          <div className="row"><span className="grow">Only my trip</span><Toggle on={s.settings.onlyMyTrip} onChange={(v) => setSettings({ onlyMyTrip: v })} label="Only my trip" /></div>
          <div className="row small"><span className="grow">Play through</span><span className="chip on">Headphones</span><span className="chip">Hearing aid</span><span className="sr-only">Headphones selected. Prototype: label only.</span></div>
          <p className="small muted" style={{ margin: 0 }}>Every audio item also has its text on screen.</p>
        </section>
        <p className="label">Last 60 min · newest first</p>
        {list.length === 0 && <p className="muted">No updates for your train in the last 60 min.</p>}
        {list.map((a: any) => {
          const { text, fallback } = textIn(a, s.settings.lang);
          const shown = a.id === 'a4' ? (s.screenUpdated ? a.announcedAt : null) : a.shownAt;
          return (
            <article key={a.id} className="card" style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
              <b>{a.t}</b>
              <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <div className="row small"><b style={{ textTransform: 'uppercase' }}>{KIND_WORD[a.kind]}</b><LineBadge id={a.line} />{a.route !== 'Lakeshore West' && <span className="muted">Not your train</span>}</div>
                <span lang={fallback ? 'en' : s.settings.lang}>{text}</span>
                {fallback && <span className="small muted">Not translated yet · shown in English</span>}
                <span className="small muted">Announced {a.announcedAt}{shown ? ` · On screens ${shown}` : ''}</span>
                {!shown && <span className="gap-label">Not shown on station screens</span>}
              </div>
            </article>
          );
        })}
        <p className="small muted">This list stays still. It never rotates or scrolls by itself.</p>
      </main></div>
      <TabBar />
      {s.tappedOn && <DemoTag />}
    </>
  );
}

export function LockScreen() {
  const { s } = useStore();
  const step = s.tappedOn ? s.step : 4;
  const big = ['Track: Standby', 'Track: Standby', 'Track soon', 'Track 9', 'Track 7'][step];
  return (
    <div className="lock">
      <div className="island" aria-hidden="true"><LineBadge id="GO" />{step >= 3 ? big : 'Standby'}</div>
      <div style={{ fontSize: 18, fontWeight: 600 }}>Thursday, November 26</div>
      <div className="clock">{STEPS[step].t}</div>
      <button className="live" onClick={() => go('/union/updates')} aria-label={`PRESTO live update. Lakeshore West 17:42, ${big}. Open updates.`}>
        <div className="row"><LineBadge id="GO" /><b className="grow">Lakeshore West · 17:42</b><span className="small" style={{ fontWeight: 800 }}>PRESTO</span></div>
        <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1 }}>{big}</div>
        {step === 4 && <div className="small">Changed from <s>Track 9</s> at 17:37</div>}
        <div className="stages">{['Standby', 'Track soon', 'Posted', 'Changed'].map((l, i) => <span key={l}><i className={i < step ? 'on' : ''} />{l}</span>)}</div>
        <div className="small">Stairs at York · Pause Point C under 1 min</div>
      </button>
      <p className="small" style={{ marginTop: 'auto', opacity: 0.85 }}>Demo: Sam's phone is in a pocket. Tap the card to open PRESTO.</p>
    </div>
  );
}
