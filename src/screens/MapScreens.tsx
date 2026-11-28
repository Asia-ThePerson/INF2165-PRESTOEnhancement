import { useState } from 'react';
import { DemoTag, Destinations, FloorLinesIcon, Header, Icon, LineBadge, PauseTile, Sheet, Swatch, TabBar, Toggle, ZoneBadge, ZoneChip } from '../components/ui';
import { StationMap } from '../components/StationMap';
import { useStore } from '../store';
import { go } from '../router';
import { LINE_ORDER, LINE_WORD, decisionPoint, pausePoint, route, S } from '../data';

// ---------- Intro (first open, 3 screens, skippable) ----------
export function Intro({ n }: { n: number }) {
  const { s, set } = useStore();
  const finish = (zone?: string) => { set({ introDone: true, ...(zone ? { zone } : {}) }); go('/union'); };
  return (
    <>
      <div className="row" style={{ justifyContent: 'flex-end', padding: '8px 16px', background: 'var(--card)' }}><button className="link" onClick={() => finish()}>Skip</button></div>
      <div className="scroll" style={{ background: 'var(--card)' }}><main className="body" style={{ padding: '16px 24px', gap: 18 }}>
        <p className="label muted">Union guide · {n} of 3</p>
        {n === 1 && <>
          <h2 style={{ fontSize: 28, lineHeight: 1.2, margin: 0 }}>Union has floor lines. Follow your colour.</h2>
          {LINE_ORDER.map((id) => (
            <div key={id} className="row" style={{ background: `var(--line-${id.toLowerCase()})`, color: 'var(--on-line)', padding: 14 }}>
              <span style={{ background: '#fff', color: '#000', fontWeight: 800, fontSize: 12, padding: '2px 6px' }}>{id}</span>
              <b style={{ fontSize: 18 }}>{LINE_WORD[id]}</b>
            </div>
          ))}
          <p className="muted">The order never changes: GO · UP · TTC. Each line carries its word on the floor every 10 m, and the overhead signs repeat it.</p>
        </>}
        {n === 2 && <>
          <h2 style={{ fontSize: 28, lineHeight: 1.2, margin: 0 }}>Columns tell you where you are.</h2>
          <div className="zonegrid">{S.zones.map((z: any) => <div key={z.id} className="card" style={{ background: 'var(--surface)' }}><ZoneBadge id={z.id} /><span className="small muted">{z.name}</span></div>)}</div>
          <p className="muted">Zones say where you are. Lines say where you are going.</p>
        </>}
        {n === 3 && <>
          <div className="row" style={{ alignItems: 'flex-start', gap: 14 }}><PauseTile id="C" size={48} /><h2 style={{ fontSize: 22, lineHeight: 1.25, margin: 0 }}>Pause Points are open seats in quieter spots. Anyone can use them.</h2></div>
          <h3 style={{ margin: 0 }}>Where are you now?</h3>
          {S.zones.map((z: any) => <button key={z.id} className="zonebtn" aria-pressed={s.zone === z.id} onClick={() => finish(z.id)}><ZoneBadge id={z.id} /><span className="grow" /><span className="small muted">Look for this on the columns</span></button>)}
          <button className="zonebtn" style={{ borderStyle: 'dashed', color: 'var(--muted)' }} onClick={() => finish()}>Not in the station yet</button>
        </>}
        <div className="row" aria-hidden="true">{[1, 2, 3].map((i) => <span key={i} style={{ width: 26, height: 6, borderRadius: 3, background: i <= n ? 'var(--ink)' : 'var(--edge)' }} />)}</div>
        {n < 3 && <button className="btn" onClick={() => go(`/intro/${n + 1}`)}>Next</button>}
      </main></div>
    </>
  );
}

// ---------- Layers sheet (Navigation / How it feels) ----------
function LayersSheet({ onClose }: { onClose: () => void }) {
  const { s, setLayers } = useStore();
  const L = s.layers;
  const Row = ({ lead, label, on, k }: any) => (
    <div className="row item"><span style={{ width: 32, display: 'inline-flex', justifyContent: 'center' }}>{lead}</span><span className="grow" style={{ fontWeight: 600 }}>{label}</span><Toggle on={on} onChange={(v) => setLayers({ [k]: v })} label={label} /></div>
  );
  return (
    <Sheet label="Map layers" onClose={onClose}>
      <div className="row"><h2 className="grow" style={{ margin: 0, fontSize: 20 }}>Map layers</h2><button className="link" onClick={onClose}>Done</button></div>
      <section className="group"><b style={{ fontSize: 17 }}>Navigation</b><div className="small muted">Finding your way through the station</div>
        <Row lead={<FloorLinesIcon w={26} />} label="Floor lines" on={L.lines} k="lines" />
        <div className="chips" style={{ padding: '0 0 8px 40px' }} role="group" aria-label="Show lines">
          <button className="chip" aria-pressed={L.lineFilter === 'all'} onClick={() => setLayers({ lineFilter: 'all', lines: true })}>All</button>
          {LINE_ORDER.map((id) => <button key={id} className="chip" aria-pressed={L.lineFilter === id} aria-label={`Only ${LINE_WORD[id]} (${id})`} onClick={() => setLayers({ lineFilter: id, lines: true })}><LineBadge id={id} /></button>)}
        </div>
        <div className="small muted" style={{ paddingLeft: 40 }}>While you navigate, only your line shows.</div>
        <Row lead={<span style={{ fontWeight: 800 }}>◎</span>} label="Zones" on={L.zones} k="zones" />
        <Row lead={<Icon.pause />} label="Pause Points and the quiet path" on={L.pause} k="pause" />
      </section>
      <section className="group"><b style={{ fontSize: 17 }}>How it feels</b><div className="small muted">Measured Mon Oct 26, 2026 on two routes</div>
        <Row lead={<Swatch kind="loud" w={26} h={17} />} label="Loud" on={L.loud} k="loud" />
        <Row lead={<Swatch kind="crowded" w={26} h={17} />} label="Crowded" on={L.crowded} k="crowded" />
        <Row lead={<Swatch kind="quiet" w={26} h={17} />} label="Quiet spots" on={L.pause} k="pause" />
        <details style={{ padding: '8px 0' }}><summary style={{ fontWeight: 700, color: 'var(--muted)', cursor: 'pointer', minHeight: 32 }}>More layers: signs, spoken-only spots</summary>
          <Row lead={<Swatch kind="signs" w={26} h={17} />} label="Signs" on={L.signs} k="signs" />
          <Row lead={<Swatch kind="spoken" w={26} h={17} />} label="Spoken-only spots" on={L.spoken} k="spoken" />
        </details>
      </section>
    </Sheet>
  );
}

const LEGEND: [any, string, string][] = [
  ['loud', 'Loud', 'Peaks over 85 dBA'],
  ['crowded', 'Crowded', 'Over 1.08 people per m² (Fruin)'],
  ['signs', 'Signs', 'More than 3 sign systems in view'],
  ['spoken', 'Spoken only', 'Announced, not on screens'],
  ['quiet', 'Quiet', 'Under 60 dBA'],
];
function Legend() {
  const { s, set } = useStore();
  if (!s.legendOpen) return (
    <section className="card" aria-label="Legend">
      <div className="legend-strip">{LEGEND.map(([k, w]) => <span key={k}><Swatch kind={k} w={34} h={22} />{w}</span>)}</div>
      <button className="link" aria-expanded={false} onClick={() => set({ legendOpen: true })}>What these mean ▾</button>
    </section>
  );
  return (
    <section className="card" aria-label="Legend" style={{ gap: 10 }}>
      <div className="row"><b className="grow" style={{ fontSize: 15 }}>What these mean</b><button className="link small" aria-expanded={true} onClick={() => set({ legendOpen: false })}>Hide ▴</button></div>
      {LEGEND.map(([k, w, d]) => <div key={k} className="row" style={{ gap: 12 }}><Swatch kind={k} w={34} h={22} /><div><div style={{ fontWeight: 600 }}>{w}</div><div className="small muted">{d}</div></div></div>)}
      <p className="small muted" style={{ margin: 0 }}>Thresholds are a floor, not a ceiling. Many autistic riders feel crowded or overloaded sooner. Measured Mon Oct 26, 2026. Bay and Bremner not observed.</p>
    </section>
  );
}

function DecisionPointSheet({ id, onClose }: { id: number; onClose: () => void }) {
  const d = decisionPoint(id); const m = d.measurements; const pp = pausePoint(d.nearestPausePoint);
  return (
    <Sheet label={d.name} onClose={onClose}>
      <div className="row"><span className="num">{d.id}</span><h2 className="grow" style={{ margin: 0, fontSize: 20 }}>{d.name}</h2><button className="iconbtn" aria-label="Close" onClick={onClose}><Icon.close /></button></div>
      {d.zone && <ZoneBadge id={d.zone} />}
      <dl className="card" style={{ background: 'var(--surface)', margin: 0 }}>
        {[['Average', `${m.avgDbaRange[0]}–${m.avgDbaRange[1]} dBA`], ['Peak', `${m.peakDba} dBA`], ['Sign systems in view', m.signSystems], ['Spoken-only updates', m.audioOnlyUpdates], ['Walk to a quiet spot', m.walkToQuiet]].map(([a, v]) => (
          <div key={a} className="row"><dt className="grow muted">{a}</dt><dd style={{ margin: 0, fontWeight: 700 }}>{v}</dd></div>
        ))}
        {d.crowding && <div className="row"><dt className="grow muted">Crowding</dt><dd style={{ margin: 0, fontWeight: 700 }}>{d.crowding.peakPeople ? `${d.crowding.peakPeople} in ${d.crowding.zoneM2} m²` : `${d.crowding.surgePeople} in ${d.crowding.zoneM2} m² after a track posts`}</dd></div>}
      </dl>
      {d.sensoryLabels && <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{d.sensoryLabels.map((l: string) => <li key={l}>{l}</li>)}</ul>}
      <p className="small muted" style={{ margin: 0 }}>Measured Mon Oct 26, 2026.</p>
      <button className="card" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, border: '1px solid var(--rule)', textAlign: 'left' }} onClick={() => go(`/union/pause?pp=${pp.id}`)}>
        <PauseTile id={pp.id} /><span className="grow"><b>Nearest Pause Point {pp.id}</b><br /><span className="small muted">{pp.name} · {d.measurements.walkToQuiet}</span></span><Icon.chevron />
      </button>
    </Sheet>
  );
}

// ---------- Map (hub) ----------
export function MapScreen() {
  const { s, set } = useStore();
  const [layersOpen, setLayersOpen] = useState(false);
  const [dp, setDp] = useState<number | null>(null);
  const sensoryOn = s.layers.loud || s.layers.crowded || s.layers.signs || s.layers.spoken;
  const nav = s.navigating && s.destination;
  const steps = route('ttc-to-go').steps;
  const onCount = [s.layers.lines, s.layers.zones, s.layers.pause].filter(Boolean).length + [s.layers.loud, s.layers.crowded, s.layers.signs, s.layers.spoken].filter(Boolean).length;
  return (
    <>
      <Header title="Union Station" backTo="/" gear />
      <div className="scroll"><main className="body" style={{ gap: 10 }}>
        {nav ? (
          <div className="row"><span style={{ width: 28, height: 9, background: 'var(--line-go)' }} aria-hidden="true" /><b style={{ fontSize: 18 }}>Trains</b><LineBadge id="GO" /><span className="grow muted small" style={{ textAlign: 'right' }}>Step {s.routeStep} of 5</span></div>
        ) : (
          <>
            <ZoneChip />
            <div className="row">
              <button className="chip" style={{ borderRadius: 0 }} onClick={() => setLayersOpen(true)}><Icon.map />Layers · {sensoryOn ? 'How it feels on' : `${onCount} on`}</button>
              <span className="grow" />
              <button className="chip" style={{ borderRadius: 0 }} onClick={() => go('/union/list')}>List view</button>
            </div>
          </>
        )}
        <StationMap layers={s.layers} onlyLine={nav ? s.destination : null} here={s.zone} calmTo={s.calmTo} height={nav ? 330 : 230}
          onDecisionPoint={setDp} onPausePoint={(id) => go(`/union/pause?pp=${id}`)} />
        {nav ? (
          <section className="card outlined" style={{ gap: 8 }}>
            <p className="label muted">Next · step {s.routeStep}</p>
            <b style={{ fontSize: 17 }}>{steps[s.routeStep - 1].instruction}</b>
            <button className="btn" onClick={() => go(`/union/route/ttc-to-go/step/${s.routeStep}`)}>Continue</button>
          </section>
        ) : (
          <>
            {sensoryOn && <Legend />}
            <p className="label">Where are you going?</p>
            <Destinations onPick={(id) => { set({ destination: id }); go(id === 'GO' ? '/union/route/ttc-to-go' : '/union/route'); }} />
            <p className="small muted" style={{ margin: 0 }}>Tap a numbered point or a Pause Point for details. Positions are approximate.</p>
          </>
        )}
      </main></div>
      <TabBar />
      {s.tappedOn && <DemoTag />}
      {layersOpen && <LayersSheet onClose={() => setLayersOpen(false)} />}
      {dp && <DecisionPointSheet id={dp} onClose={() => setDp(null)} />}
    </>
  );
}

// ---------- List view: the same content as the map, as text ----------
export function ListView() {
  const Section = ({ title, children }: any) => <><h2 className="label" style={{ marginTop: 6 }}>{title}</h2><ul className="card" style={{ listStyle: 'none', margin: 0, padding: '4px 14px' }}>{children}</ul></>;
  const Li = ({ lead, title, desc, onClick }: any) => {
    const inner = <><span style={{ flex: 'none' }}>{lead}</span><span className="grow"><b>{title}</b><br /><span className="small muted">{desc}</span></span></>;
    return <li style={{ borderBottom: '1px solid var(--rule)', padding: '10px 0' }}>{onClick ? <button className="row" style={{ width: '100%', alignItems: 'flex-start', gap: 10 }} onClick={onClick}>{inner}</button> : <div className="row" style={{ alignItems: 'flex-start', gap: 10 }}>{inner}</div>}</li>;
  };
  return (
    <>
      <Header title="Union Station" gear />
      <div className="scroll"><main className="body" style={{ gap: 10 }}>
        <ZoneChip />
        <div className="row" role="group" aria-label="View"><button className="chip grow" style={{ borderRadius: 0, justifyContent: 'center' }} onClick={() => go('/union')}>Map</button><button className="chip grow" aria-pressed="true" style={{ borderRadius: 0, justifyContent: 'center' }}>List</button></div>
        <Section title="Zones">{S.zones.map((z: any) => <Li key={z.id} lead={<ZoneBadge id={z.id} />} title={z.name} desc={z.observed ? 'Observed' : 'Not observed'} />)}</Section>
        <Section title="Decision points (measured)">{S.decisionPoints.map((d: any) => <Li key={d.id} lead={<span className="num">{d.id}</span>} title={d.name}
          desc={`Avg ${d.measurements.avgDbaRange[0]}–${d.measurements.avgDbaRange[1]} dBA · peak ${d.measurements.peakDba} dBA · ${d.measurements.signSystems} sign systems · spoken-only ${d.measurements.audioOnlyUpdates} · Pause Point ${d.nearestPausePoint} ${d.measurements.walkToQuiet}`} />)}</Section>
        <Section title="Pause Points">{S.pausePoints.map((p: any) => <Li key={p.id} lead={<PauseTile id={p.id} size={30} />} title={`${p.id} · ${p.name}`} desc={`${p.status.replace('-', ' ')} · ${p.detail}${p.caveat ? ' · ' + p.caveat : ''}`} onClick={() => go(`/union/pause?pp=${p.id}`)} />)}</Section>
        <Section title="Floor lines (order never changes)">{S.lines.map((l: any) => <Li key={l.id} lead={<LineBadge id={l.id} />} title={`${l.word} (${l.id})`} desc={`${l.endTile.label}${l.endTile.sub ? ' · ' + l.endTile.sub : ''}`} />)}</Section>
        <p className="small muted">Measured Mon Oct 26, 2026 on two routes. Areas marked "Not observed" have no data.</p>
      </main></div>
      <TabBar />
    </>
  );
}
