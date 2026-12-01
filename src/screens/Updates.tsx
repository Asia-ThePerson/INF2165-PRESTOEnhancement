import { useEffect, useState } from 'react';
import { DemoTag, Header, Icon, LineBadge, PauseTile, TabBar, Toggle, ZoneBadge, ZoneChip, ZoneShape } from '../components/ui';
import { useStore } from '../store';
import { go, useRoute } from '../router';
import { KIND_WORD, LANGS, Lang, STEPS, announcementsUpTo, textIn } from '../data';

// TrackCountdown + AnnouncementCard: My train as one timeline card (approved E1 design).
const EVENTS = [
  { t: '17:29', label: 'Track: Standby', step: 1 },
  { t: '17:31', label: 'Track posts in about 4 min', step: 2 },
  { t: '17:35', label: 'Track 9', step: 3 },
  { t: '17:37', label: 'Platform change: now Track 7', step: 4 },
];

function Filter({ all, langOpen, setLangOpen }: { all: boolean; langOpen?: boolean; setLangOpen?: (v: boolean) => void }) {
  const { s } = useStore();
  const name = LANGS.find((l) => l.id === s.settings.lang)!.name;
  return (
    <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
      <button className="chip sm" aria-pressed={all} onClick={() => go('/union/updates/all')}>All</button>
      <button className="chip sm" aria-pressed={!all} onClick={() => go('/union/updates')}>My train</button>
      <span className="grow" />
      <button className="chip sm" aria-expanded={!!langOpen} aria-label={`Language: ${name}. Change language.`}
        onClick={() => { if (all) setLangOpen?.(!langOpen); else go('/union/updates/all?lang=1'); }}>{name}&nbsp;▾</button>
    </div>
  );
}

export function LanguageCard() {
  const { s, setSettings } = useStore();
  return (
    <section className="card" aria-label="Language" style={{ gap: 8 }}>
      <p className="label" style={{ fontSize: 11 }}>Language</p>
      <div className="chips" role="radiogroup" aria-label="Language">
        {LANGS.map((l) => <button key={l.id} className="chip sm" role="radio" aria-checked={s.settings.lang === l.id} onClick={() => setSettings({ lang: l.id as Lang })}>{l.name}</button>)}
      </div>
    </section>
  );
}

function MyTrain() {
  const { s } = useStore();
  const step = s.tappedOn ? s.step : 1;
  const big = ['Track: Standby', 'Track: Standby', 'Track posts in about 4 min', 'Track 9', 'Track 7'][step];
  const shown = step === 4 ? s.screenUpdated : true;
  return (
    <section className="card outlined" style={{ gap: 8, padding: 14 }} aria-label="My train">
      <div className="row small"><LineBadge id="GO" /><span className="muted">Lakeshore West 17:42 (sample)</span></div>
      <h2 style={{ margin: 0, fontSize: step >= 3 ? 40 : 22, lineHeight: 1.15 }}>{big}</h2>
      {step <= 1 && <p className="muted small" style={{ margin: 0 }}>Tracks post about 10 min before departure.</p>}
      {step === 2 && s.settings.countdown && <div className="ticks" aria-hidden="true">{[...Array(10)].map((_, i) => <i key={i} className={i < 6 ? 'on' : ''} />)}</div>}
      {step === 3 && <div className="row small">Stairs at <ZoneBadge id="york" /></div>}
      {step === 4 && <div className="row small" style={{ flexWrap: 'wrap', gap: 5 }}>Platform change, was <s style={{ fontWeight: 700 }}>Track 9</s> Stairs at <ZoneBadge id="york" /></div>}
      <ol className="timeline" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {EVENTS.filter((e) => e.step <= Math.max(step, 1)).map((e) => (
          <li key={e.t} className={'ev' + (e.step === Math.max(step, 1) ? ' now' : '')}>
            <span className="railc"><span className="dotc" /><span className="seg" /></span>
            <span style={{ paddingBottom: 8 }}>
              <span className="small"><b>{e.t}</b> <span style={{ fontWeight: e.step === step ? 800 : 400, color: e.step < step ? 'var(--muted)' : undefined, textDecoration: step === 4 && e.step === 3 ? 'line-through' : undefined }}>{e.label}</span></span>
              {e.step === 4 && !shown && <><br /><span className="gap-label">Spoken only, not on station screens</span></>}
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
      <Header title="Union Station" />
      <div className="scroll"><main className="body" style={{ gap: 10 }}>
        <ZoneChip />
        <Filter all={false} />
        <p className="label">My train</p>
        <MyTrain />
        {step >= 3 && <button className="btn" onClick={() => { set({ destination: 'GO', navigating: true, routeStep: Math.max(s.routeStep, 3) }); go(`/union/route/ttc-to-go/step/${Math.max(s.routeStep, 3)}`); }}>Show me the way to Track {step === 4 ? 7 : 9}</button>}
        {step === 2 && (
          <>
            <button className="ppcard" onClick={() => go('/union/pause?pp=C')}>
              <PauseTile id="C" size={30} /><span className="small grow">The stairs get busy after posting. You could wait at C, by GO Tickets, under 1 min from the stairs.</span>
            </button>
            <button className="link small" style={{ alignSelf: 'flex-start' }} onClick={() => { set({ calmTo: 'C' }); go('/union'); }}>Show on map</button>
          </>
        )}
        {step === 3 && <p className="small muted" style={{ margin: 0 }}>Pause Point C is under 1 min from the stairs if you want to wait.</p>}
        {step === 4 && <>
          <button className="link small" style={{ alignSelf: 'flex-start' }} onClick={() => go('/union/updates/all')}>Earlier updates (2)</button>
          <p className="small muted" style={{ margin: 0 }}>This update was only spoken on the PA. The app shows it anyway.</p>
        </>}
      </main></div>
      <TabBar />
      {s.tappedOn && <DemoTag />}
    </>
  );
}

// Strings for the demo languages (French shown in the Nov 30 design; others fall back to English).
const L10N: Record<string, Record<string, string>> = {
  fr: { last: '60 dernières minutes', announced: 'Annoncé', screens: 'à l’écran', 'track-countdown': 'Voie bientôt', track: 'Voie', 'platform-change': 'Changement de voie' },
};
const fmt = (t: string, lang: Lang) => (lang === 'fr' ? t.replace(':', ' h ') : t);

export function AllUpdates() {
  const { s, setSettings } = useStore();
  const { query } = useRoute();
  const [langOpen, setLangOpen] = useState(query.get('lang') === '1');
  const lang = s.settings.lang;
  const tr = L10N[lang] || {};
  const time = s.tappedOn ? STEPS[s.step].t : STEPS[1].t;
  const list = announcementsUpTo(time).slice().reverse();
  return (
    <>
      <Header title="Union Station" />
      <div className="scroll"><main className="body" style={{ gap: 10 }}>
        <ZoneChip />
        <Filter all langOpen={langOpen} setLangOpen={setLangOpen} />
        {langOpen ? <LanguageCard /> : (
          <section className="card" style={{ gap: 10 }} aria-label="Listen to station announcements">
            <div className="row small muted" style={{ alignItems: 'flex-start' }}><Icon.speaker /><span className="grow">Plays new announcements through your headphones. Off unless you turn it on.</span></div>
            <div className="row small"><span className="grow">Listen to station announcements</span><Toggle on={s.settings.listen} onChange={(v) => setSettings({ listen: v })} label="Listen to station announcements" /></div>
            <div className="row small"><span className="grow">Only my trip</span><Toggle on={s.settings.onlyMyTrip} onChange={(v) => setSettings({ onlyMyTrip: v })} label="Only my trip" /></div>
            <div className="row small"><span className="grow">Play through</span><span className="chip sm on">Headphones</span><span className="chip sm">Hearing aid</span><span className="sr-only">Headphones selected. Prototype: label only.</span></div>
            <p className="small muted" style={{ margin: 0, fontSize: 11 }}>Every audio item also has its text on screen.</p>
          </section>
        )}
        <p className="label">{tr.last || 'Last 60 min, newest first'}</p>
        {list.length === 0 && <p className="muted">No updates for your train in the last 60 min.</p>}
        {list.map((a: any) => {
          const { text, fallback } = textIn(a, s.settings.lang);
          const shown = a.id === 'a4' ? (s.screenUpdated ? a.announcedAt : null) : a.shownAt;
          const replaced = a.id === 'a2' && s.step >= 4 ? ' Replaced at 17:37.' : '';
          const t = fallback ? {} as Record<string, string> : tr;
          return (
            <article key={a.id} className="card" style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
              <b>{a.t}</b>
              <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <div className="row small"><b style={{ textTransform: 'uppercase' }}>{t[a.kind] || KIND_WORD[a.kind]}</b><LineBadge id={a.line} /></div>
                <span className="small" lang={fallback ? 'en' : lang}>{text}</span>
                {fallback ? <span className="small muted">Not translated yet, shown in English</span>
                  : <span className="small muted">{t.announced || 'Announced'} {fmt(a.announcedAt, lang)}{shown ? `, ${t.screens || 'on screens'} ${fmt(shown, lang)}` : ''}{lang === 'en' ? (a.route !== 'Lakeshore West' ? '. Not your train.' : replaced) : ''}</span>}
                {!shown && <span className="gap-label">Not shown on station screens</span>}
              </div>
            </article>
          );
        })}
        <p className="small muted">{lang === 'en' ? 'This list stays still. It never rotates or scrolls by itself.' : 'Prototype: French, Spanish and Chinese cover the demo strings only.'}</p>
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
        <div className="row"><LineBadge id="GO" /><b className="grow small">Lakeshore West 17:42</b><span className="small" style={{ fontWeight: 800 }}>PRESTO</span></div>
        <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1 }}>{big}</div>
        {step === 4 && <div className="small">Changed from <s>Track 9</s> at 17:37</div>}
        <div className="stages">{['Standby', 'Track soon', 'Posted', 'Changed'].map((l, i) => <span key={l}><i className={i < step ? 'on' : ''} />{l}</span>)}</div>
        <div className="small row" style={{ gap: 5 }}>Stairs at <ZoneShape id="york" size={12} /> York. Pause Point C under 1 min away</div>
      </button>
      <p className="lock-note small">Demo: User’s phone is in sleep mode. Tap the notification to open PRESTO.</p>
    </div>
  );
}
