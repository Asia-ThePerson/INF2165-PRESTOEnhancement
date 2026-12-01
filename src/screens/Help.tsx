import { Header, Icon, PauseTile, Sheet, TabBar, ZoneShape } from '../components/ui';
import { StationMap } from '../components/StationMap';
import { useStore } from '../store';
import { go, useRoute } from '../router';
import { pausePoint, zone } from '../data';

// "Need a pause?" (Nov 30): nearest Pause Point as a sheet over the map. Never routes to security, never asks why.
export function NeedAPause() {
  const { s, set } = useStore();
  const { query } = useRoute();
  const id = query.get('pp') || zone(s.zone)?.nearestPausePoint || 'C';
  const p = pausePoint(id);
  const close = () => history.back();
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  const near = id === 'C' ? 'york' : null;
  return (
    <>
      <Header title="Union Station" />
      <div className="scroll"><main className="body"><StationMap layers={s.layers} here={s.zone} calmTo={id} height={300} /></main></div>
      <TabBar />
      <Sheet label="Nearest Pause Point" onClose={close}>
        <div className="row"><span className="label muted grow">{query.get('pp') ? 'Pause Point' : 'Nearest Pause Point'}</span><button className="iconbtn" aria-label="Close" onClick={close}><Icon.close /></button></div>
        <div className="row" style={{ gap: 14, alignItems: 'flex-start' }}><PauseTile id={p.id} size={46} /><div className="grow"><h2 style={{ margin: 0, fontSize: 19, lineHeight: 1.3 }}>{p.id}: {p.name}</h2><span className="row small muted" style={{ gap: 5 }}>{near && <ZoneShape id={near} size={12} />}{p.detail}</span></div></div>
        <span className="quiet-badge">Staff are located near each pause point</span>
        {p.caveat && <span className="gap-label">{p.caveat}</span>}
        <dl className="card facts">
          {[['Walk', cap(p.walk || 'in the Great Hall')], ['Seating', cap(p.seating)], ['Sound', p.under60dba ? 'Under 60 dBA (design target)' : 'Not measured']].map(([a, v]) => (
            <div key={a} className="row" style={{ alignItems: 'flex-start' }}><dt className="muted" style={{ width: 110, flex: 'none' }}>{a}</dt><dd style={{ textAlign: 'left' }}>{v}</dd></div>
          ))}
        </dl>
        <button className="btn" onClick={() => { set({ calmTo: id }); go('/union'); }}>Show the closest pause point on map</button>
        <button className="btn ghost" onClick={() => go('/union/help')}>I need help</button>
      </Sheet>
    </>
  );
}

// Ask the app first, a person last (approved A1 option 4).
export function WhatWouldHelp() {
  const { s } = useStore();
  const pp = pausePoint(zone(s.zone)?.nearestPausePoint || 'C');
  const away: Record<string, string> = { A: 'about 0.5 min away', B: '0.5–1 min away', C: 'under 1 min away', D: 'about 3 min away', E: 'in the Great Hall' };
  const train = ['Track: Standby', 'Track: Standby', 'Track posts in about 4 min', 'Track 9', 'Now Track 7'][s.tappedOn ? s.step : 2];
  const Opt = ({ title, sub, to }: any) => (
    <button className="optcard" onClick={() => go(to)}>
      <span className="grow"><b>{title}</b><span className="small muted">{sub}</span></span><Icon.chevron />
    </button>
  );
  return (
    <>
      <Header title="Help" />
      <div className="scroll"><main className="body">
        <h2 className="title">What would help right now?</h2>
        <Opt title="A quieter spot" sub={`Pause Point ${pp.id}, ${away[pp.id]}`} to={`/union/pause?pp=${pp.id}`} />
        <Opt title="Which way to my train" sub="Open your route" to="/union/route/ttc-to-go" />
        <Opt title="What's happening with my train" sub={`Lakeshore West 17:42. ${train}`} to="/union/updates" />
        <Opt title="Talk to a staff member" sub="Customer service, about 1 min away" to="/union/help/person" />
      </main></div>
      <TabBar />
    </>
  );
}

export function HelpNearby() {
  return (
    <>
      <Header title="Help nearby" />
      <div className="scroll"><main className="body">
        <h2 className="title">Staff who can help</h2>
        <section className="card" style={{ gap: 8, padding: 14 }}>
          <span className="quiet-badge" style={{ fontSize: 12 }}>Staff in sight</span>
          <b style={{ fontSize: 17 }}>Customer service desk</b>
          <span className="small muted">York Concourse, by GO Tickets, about 1 min away</span>
          <div className="row small"><PauseTile id="C" size={24} />Pause Point C is right there if you want to sit first.</div>
        </section>
        <button className="btn" onClick={() => go('/union/pause?pp=C')}>Show me the way</button>
        <p className="small" style={{ margin: 0 }}>Look for someone wearing the following uniform:</p>
        <img className="uniform" src="img/staff-uniform.png" alt="Station staff uniform: a yellow-green high-visibility vest with reflective stripes over a dark top." />
      </main></div>
      <TabBar />
    </>
  );
}
