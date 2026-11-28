import { Header, Icon, PauseTile, Sheet, TabBar, ZoneBadge } from '../components/ui';
import { StationMap } from '../components/StationMap';
import { useStore } from '../store';
import { go, useRoute } from '../router';
import { pausePoint, zone } from '../data';

// "Need a pause?" — nearest Pause Point to the rider's chosen zone. Never routes to security, never asks why.
export function NeedAPause() {
  const { s, set } = useStore();
  const { query } = useRoute();
  const id = query.get('pp') || zone(s.zone)?.nearestPausePoint || 'C';
  const p = pausePoint(id);
  const staff = p.staffInSight === 'yes';
  const close = () => history.back();
  return (
    <>
      <Header title="Union Station" gear pause={false} />
      <div className="scroll"><main className="body"><StationMap layers={s.layers} here={s.zone} calmTo={id} height={300} /></main></div>
      <TabBar />
      <Sheet label="Nearest Pause Point" onClose={close}>
        <div className="row"><span className="label muted grow">{query.get('pp') ? 'Pause Point' : 'Nearest Pause Point'}</span><button className="iconbtn" aria-label="Close" onClick={close}><Icon.close /></button></div>
        <div className="row" style={{ gap: 14 }}><PauseTile id={p.id} size={48} /><div className="grow"><h2 style={{ margin: 0, fontSize: 19 }}>{p.id} · {p.name}</h2><span className="small muted">{p.detail}</span></div></div>
        {staff && <span className="quiet-badge">Staff in sight · customer service desk</span>}
        {p.caveat && <span className="gap-label">{p.caveat}</span>}
        <dl className="card" style={{ background: 'var(--surface)', margin: 0 }}>
          {[['Walk', p.walk || 'In the Great Hall'], ['Seating', p.seating], ['Sound', p.under60dba ? 'Under 60 dBA (design target)' : 'Not measured']].map(([a, v]) => (
            <div key={a} className="row" style={{ alignItems: 'flex-start' }}><dt className="muted" style={{ width: 90, flex: 'none' }}>{a}</dt><dd style={{ margin: 0, fontWeight: 700 }}>{v}</dd></div>
          ))}
        </dl>
        <button className="btn" onClick={() => { set({ calmTo: id }); go('/union'); }}>Show the quiet way on map</button>
        <button className="btn ghost" onClick={() => go('/union/help')}>Ask staff for help</button>
        <p className="small muted" style={{ margin: 0 }}>Open to anyone. Staff nearby can help if you want them to. You don't need to explain why. Position approximate.</p>
      </Sheet>
    </>
  );
}

// Approved A1 option 4: ask the app first, a person last.
export function WhatWouldHelp() {
  const { s } = useStore();
  const pp = pausePoint(zone(s.zone)?.nearestPausePoint || 'C');
  const train = ['Lakeshore West 17:42 · track: standby', 'Lakeshore West 17:42 · track: standby', 'Lakeshore West 17:42 · track posts in about 4 min', 'Lakeshore West 17:42 · Track 9', 'Lakeshore West 17:42 · now Track 7'][s.tappedOn ? s.step : 1];
  const Opt = ({ title, sub, to, em }: any) => (
    <button className="card" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, border: em ? '2px solid var(--ink)' : undefined, textAlign: 'left' }} onClick={() => go(to)}>
      <span className="grow"><b style={{ fontSize: 16 }}>{title}</b><br /><span className="small muted">{sub}</span></span><Icon.chevron />
    </button>
  );
  return (
    <>
      <Header title="What would help?" pause={false} />
      <div className="scroll"><main className="body">
        <h2 style={{ margin: 0, fontSize: 22 }}>What would help right now?</h2>
        <Opt title="A quieter spot" sub={`Pause Point ${pp.id} · ${pp.walk || 'nearby'}`} to={`/union/pause?pp=${pp.id}`} />
        <Opt title="Which way to my train" sub="Open your route" to="/union/route/ttc-to-go" />
        <Opt title="What's happening with my train" sub={train} to="/union/updates" />
        <Opt title="Talk to a person" sub="Customer service · about 1 min" to="/union/help/person" em />
        <p className="small muted">Most things can be answered here. A person is always one tap away.</p>
      </main></div>
      <TabBar />
    </>
  );
}

export function HelpNearby() {
  return (
    <>
      <Header title="Help nearby" pause={false} />
      <div className="scroll"><main className="body">
        <h2 style={{ margin: 0, fontSize: 22 }}>Staff who can help</h2>
        <section className="card" style={{ gap: 8 }}>
          <span className="quiet-badge" style={{ fontSize: 12 }}>Staff in sight</span>
          <b style={{ fontSize: 18 }}>Customer service desk</b>
          <span className="small muted">York Concourse, by GO Tickets · about 1 min</span>
          <div className="row small"><PauseTile id="C" size={26} />Pause Point C is right there if you want to sit first.</div>
          <div className="row small muted"><ZoneBadge id="york" /> zone</div>
        </section>
        <button className="btn" onClick={() => go('/union/pause?pp=C')}>Show me the way</button>
        <p style={{ margin: 0, fontWeight: 600 }}>You can just ask: "Can you help me?"</p>
        <p className="small muted" style={{ margin: 0 }}>Nothing to show and nothing to explain.</p>
      </main></div>
      <TabBar />
    </>
  );
}
