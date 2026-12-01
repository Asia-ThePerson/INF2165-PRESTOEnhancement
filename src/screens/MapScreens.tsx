import { useState } from 'react';
import { DemoTag, Destinations, FloorLinesIcon, Header, Icon, LineBadge, PauseTile, Sheet, Swatch, TabBar, Toggle, ZoneChip, ZoneShape } from '../components/ui';
import { StationMap } from '../components/StationMap';
import { useStore } from '../store';
import { go } from '../router';
import { LINE_OPERATOR, LINE_ORDER, LINE_VAR, LINE_WORD, ZONE_WORD, decisionPoint, pausePoint, S, zone } from '../data';

// ---------- Intro (first open, 3 screens, skippable) ----------
const HOW: [() => JSX.Element, string, string][] = [
  [Icon.home, 'Home', 'Pay or load your PRESTO card and see your recent trips.'],
  [Icon.map, 'Map', 'See where you are in Union. Layers show loud, crowded and quiet spots.'],
  [Icon.route, 'My route', 'Pick where you’re going, then follow one step at a time with a photo of what to look for.'],
  [Icon.updates, 'Updates', 'Your track and platform changes as soon as they’re posted. A red dot means something new.'],
];
export function Intro({ n }: { n: number }) {
  const { set } = useStore();
  const skip = () => { set({ introDone: true }); go('/where'); };
  return (
    <div className="scroll intro">
      <main className="body">
        <p className="label muted">Union guide, {n} of 3</p>
        {n === 1 && <>
          <h2>Union has floor lines. Follow your colour.</h2>
          <div className="introlines">{LINE_ORDER.map((id) => (
            <div key={id} className="row" style={{ background: LINE_VAR[id], color: 'var(--on-line)' }}>
              <span className="lb">{id}</span><b>{LINE_WORD[id]}</b><span className="small">{id === 'TTC' ? 'TTC' : LINE_OPERATOR[id]}</span>
            </div>
          ))}</div>
          <p className="muted">The order never changes: GO, UP, TTC. Each line carries its word on the floor every 10 m, and the overhead signs repeat it.</p>
        </>}
        {n === 2 && <>
          <h2>Shapes and colours tell you where you are.</h2>
          <div className="zonegrid">{['york', 'bay', 'bremner', 'promenade'].map((id) => (
            <div key={id} className="zonecard"><ZoneShape id={id} size={26} /><b>{zone(id).short}</b><span className="small muted">{ZONE_WORD[id]} {zone(id).symbol}</span></div>
          ))}</div>
          <p className="muted">Zones say where you are. Lines say where you are going.</p>
        </>}
        {n === 3 && <>
          <h2>Here’s how the app works.</h2>
          <ul className="howlist">
            {HOW.map(([Ic, t, d]) => <li key={t}><span className="howic"><Ic /></span><span><b>{t}</b><span className="small muted">{d}</span></span></li>)}
            <li><PauseTile id="" size={30} /><span><b>Need a pause?</b><span className="small muted">On every screen. Shows the nearest Pause Point or a staff member who can help.</span></span></li>
          </ul>
        </>}
        <span className="grow" />
        <div className="row" aria-hidden="true">{[1, 2, 3].map((i) => <span key={i} style={{ width: 26, height: 6, borderRadius: 3, background: i <= n ? 'var(--ink)' : 'var(--edge)' }} />)}</div>
        <button className="btn" onClick={() => (n < 3 ? go(`/intro/${n + 1}`) : skip())}>Next</button>
        <button className="link" style={{ alignSelf: 'center' }} onClick={skip}>Skip intro</button>
      </main>
    </div>
  );
}

// ---------- Where are you now? (end of the intro, and every "Change" link) ----------
export function WhereNow() {
  const { s, set } = useStore();
  const pick = (z?: string) => { set({ introDone: true, ...(z ? { zone: z } : {}) }); go('/union'); };
  return (
    <>
      <Header title="Union Station" />
      <div className="scroll"><main className="body">
        <h2 className="title">Where are you now?</h2>
        <p className="small muted" style={{ margin: 0 }}>Find the symbol on the nearest column.</p>
        {['promenade', 'york', 'bay', 'bremner'].map((id) => (
          <button key={id} className="zonebtn" aria-pressed={s.zone === id} onClick={() => pick(id)}>
            <ZoneShape id={id} /><span>{zone(id).short}</span><span className="grow" /><span className="small muted" style={{ fontWeight: 400 }}>Look for the symbol or colour</span>
          </button>
        ))}
        <button className="zonebtn" style={{ fontWeight: 400 }} onClick={() => pick()}>Not in the station yet</button>
      </main></div>
    </>
  );
}

// ---------- Map layers sheet (Navigation / Map noise icons) ----------
function LayersSheet({ onClose }: { onClose: () => void }) {
  const { s, setLayers } = useStore();
  const L = s.layers;
  const [more, setMore] = useState(L.signs || L.spoken);
  const Row = ({ lead, label, on, k }: any) => (
    <div className="row item"><span className="lead">{lead}</span><span className="grow">{label}</span><Toggle on={on} onChange={(v) => setLayers({ [k]: v })} label={label} /></div>
  );
  return (
    <Sheet label="Map layers" onClose={onClose}>
      <div className="row"><h2 className="grow" style={{ margin: 0, fontSize: 17 }}>Map layers</h2><button className="link" onClick={onClose}>Done</button></div>
      <section className="group"><b>Navigation</b><div className="small muted">Finding your way through the station</div>
        <Row lead={<FloorLinesIcon w={24} />} label="Floor lines" on={L.lines} k="lines" />
        <div className="chips" style={{ padding: '0 0 6px 30px' }} role="group" aria-label="Show lines">
          <button className="chip sm" aria-pressed={L.lineFilter === 'all'} onClick={() => setLayers({ lineFilter: 'all', lines: true })}>{L.lineFilter === 'all' && '✓ '}All</button>
          {LINE_ORDER.map((id) => <button key={id} className="chip sm" aria-pressed={L.lineFilter === id} aria-label={`Only ${LINE_WORD[id]} (${id})`} onClick={() => setLayers({ lineFilter: id, lines: true })}><LineBadge id={id} /></button>)}
        </div>
        <div className="small muted" style={{ paddingLeft: 30, paddingBottom: 4 }}>While you navigate, only your line shows.</div>
        <Row lead={<Icon.pause />} label="Pause Points and the quiet path" on={L.pause} k="pause" />
      </section>
      <section className="group"><b>Map Noise Icons</b><div className="small muted">Measured Mon Oct 26, 2026 on two routes</div>
        <Row lead={<Swatch kind="loud" w={22} h={15} />} label="Loud" on={L.loud} k="loud" />
        <Row lead={<Swatch kind="crowded" w={22} h={15} />} label="Crowded" on={L.crowded} k="crowded" />
        <Row lead={<Swatch kind="quiet" w={22} h={15} />} label="Quiet spots" on={L.quiet} k="quiet" />
        <button className="row item small muted" aria-expanded={more} onClick={() => setMore(!more)} style={{ width: '100%' }}><span className="grow">More layers: signs, spoken-only spots</span><span aria-hidden="true">{more ? '⌄' : '›'}</span></button>
        {more && <>
          <Row lead={<Swatch kind="signs" w={22} h={15} />} label="Signs" on={L.signs} k="signs" />
          <Row lead={<Swatch kind="spoken" w={22} h={15} />} label="Spoken-only spots" on={L.spoken} k="spoken" />
        </>}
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
      <button className="link small" aria-expanded={false} onClick={() => set({ legendOpen: true })}>What these mean&nbsp;▾</button>
    </section>
  );
  return (
    <section className="card" aria-label="Legend" style={{ gap: 10 }}>
      <div className="row"><b className="grow small">What these mean</b><button className="link small" aria-expanded={true} onClick={() => set({ legendOpen: false })}>Hide&nbsp;▴</button></div>
      {LEGEND.map(([k, w, d]) => <div key={k} className="row" style={{ gap: 12 }}><Swatch kind={k} w={30} h={20} /><div className="small"><div>{w}</div><div className="muted">{d}</div></div></div>)}
      <p className="small muted" style={{ margin: 0, fontSize: 11 }}>Thresholds are a floor, not a ceiling. Many autistic riders feel crowded or overloaded sooner. Measured Mon Oct 26, 2026.</p>
    </section>
  );
}

function spokenText(v: string) {
  // "8–15" → "8 off-peak, 15 at PM peak" (the two sessions we measured).
  const m = v.match(/^(\d+)–(\d+)$/);
  return m && m[1] !== '0' ? `${m[1]} off-peak, ${m[2]} at PM peak` : v;
}
export function DecisionPointSheet({ id, onClose }: { id: number; onClose: () => void }) {
  const d = decisionPoint(id); const m = d.measurements; const pp = pausePoint(d.nearestPausePoint);
  const z = d.zone ? zone(d.zone) : null;
  const sub = z ? `${z.name}${d.mostAffected ? ', the most affected location' : ''}` : null;
  const note = d.id === 4 ? 'Consistently the loudest point on both trips. ' : '';
  return (
    <Sheet label={d.name} onClose={onClose}>
      <div className="row"><span className="num">{d.id}</span><h2 className="grow" style={{ margin: 0, fontSize: 17 }}>{d.name}</h2><button className="iconbtn" aria-label="Close" onClick={onClose}><Icon.close /></button></div>
      {sub && <span className="row small muted" style={{ marginTop: -8 }}><ZoneShape id={d.zone} size={12} />{sub}</span>}
      <dl className="card facts">
        {[['Average', `${m.avgDbaRange[0]}–${m.avgDbaRange[1]} dBA`], ['Peak', `${m.peakDba} dBA`], ['Sign systems in view', m.signSystems], ['Audio-only updates', spokenText(m.audioOnlyUpdates)], ['Walk to a quiet spot', m.walkToQuiet]].map(([a, v]) => (
          <div key={a} className="row"><dt className="grow muted">{a}</dt><dd>{v}</dd></div>
        ))}
        {d.crowding && <div className="row"><dt className="grow muted">Crowding</dt><dd>{d.crowding.peakPeople ? `${d.crowding.peakPeople} in ${d.crowding.zoneM2} m²` : `${d.crowding.surgePeople} in ${d.crowding.zoneM2} m² after a track posts`}</dd></div>}
      </dl>
      <p className="small muted" style={{ margin: 0, fontSize: 11 }}>{note}Measured Mon Oct 26, 2026.</p>
      <button className="ppcard" onClick={() => go(`/union/pause?pp=${pp.id}`)}>
        <PauseTile id={pp.id} size={30} /><span className="grow"><b>Nearest Pause Point {pp.id}</b><span className="small muted">{pp.name.replace('York Concourse, by ', 'By ')}, {d.measurements.walkToQuiet}{pp.staffInSight === 'yes' ? ', staff in sight' : ''}</span></span>
      </button>
    </Sheet>
  );
}

function MapTools({ text }: { text?: boolean }) {
  const { s, setLayers } = useStore();
  const [layersOpen, setLayersOpen] = useState(false);
  const sensoryOn = s.layers.loud || s.layers.crowded || s.layers.quiet || s.layers.signs || s.layers.spoken;
  const f = s.layers.lineFilter;
  if (text) return (
    <div className="seg2" role="group" aria-label="View">
      <button aria-pressed={false} onClick={() => go('/union')}>Map</button>
      <button aria-pressed={true}>Text view</button>
    </div>
  );
  return (
    <div className="row maptools">
      <button className="tool" onClick={() => setLayersOpen(true)} aria-label={'Map layers' + (sensoryOn ? ', noise icons on' : '')}><Icon.map />Map layers{sensoryOn && <span className="tooldot" aria-hidden="true" />}</button>
      {f !== 'all' && <button className="chip filter" aria-label={`Showing only ${LINE_WORD[f]} (${f}). Show all lines.`} onClick={() => setLayers({ lineFilter: 'all' })}>{f}&nbsp;✕</button>}
      <span className="grow" />
      <button className="tool" onClick={() => go('/union/list')}><Icon.list />Text view</button>
      {layersOpen && <LayersSheet onClose={() => setLayersOpen(false)} />}
    </div>
  );
}

// ---------- Map (hub) ----------
export function MapScreen() {
  const { s, set } = useStore();
  const [dp, setDp] = useState<number | null>(null);
  const sensoryOn = s.layers.loud || s.layers.crowded || s.layers.quiet || s.layers.signs || s.layers.spoken;
  const nav = s.navigating && s.destination;
  return (
    <>
      <Header title="Union Station" />
      <div className="scroll"><main className="body" style={{ gap: 10 }}>
        {nav ? (
          <div className="row"><span style={{ width: 22, height: 6, background: 'var(--line-go)' }} aria-hidden="true" /><b>Trains</b><LineBadge id="GO" /><span className="grow muted small" style={{ textAlign: 'right' }}>5 steps</span></div>
        ) : (
          <><ZoneChip /><MapTools /></>
        )}
        <StationMap layers={s.layers} onlyLine={nav ? s.destination : null} here={s.zone} calmTo={s.calmTo} height={nav ? 370 : 216} zoom0={nav ? 1.7 : 1} focusX={nav ? 560 : undefined}
          onDecisionPoint={setDp} onPausePoint={(id) => go(`/union/pause?pp=${id}`)} />
        {nav ? (
          <section className="card outlined" style={{ gap: 8 }}>
            <span className="label muted row" style={{ gap: 6 }}>You are in <ZoneShape id={s.zone} size={12} />{zone(s.zone)?.short}</span>
            <b>The green line and numbers 1 to 4 are your way to the GO trains at York.</b>
            <button className="btn" onClick={() => go(`/union/route/ttc-to-go/step/${s.routeStep}`)}>Back to my step</button>
          </section>
        ) : sensoryOn ? (
          <Legend />
        ) : (
          <>
            <p className="label">Where are you going?</p>
            <Destinations onPick={(id) => { set({ destination: id }); go(id === 'GO' ? '/union/route/ttc-to-go' : '/union/route'); }} />
            <p className="small muted" style={{ margin: 0 }}>Tap a numbered point or a Pause Point for details. Positions are approximate.</p>
          </>
        )}
      </main></div>
      <TabBar />
      {s.tappedOn && <DemoTag />}
      {dp && <DecisionPointSheet id={dp} onClose={() => setDp(null)} />}
    </>
  );
}

// ---------- Text view: the same content as the map, as text ----------
export function ListView() {
  const [dp, setDp] = useState<number | null>(null);
  const Section = ({ title, children }: any) => <><h2 className="label" style={{ marginTop: 6 }}>{title}</h2><ul className="card textlist">{children}</ul></>;
  const Li = ({ lead, title, onClick }: any) => {
    const inner = <><span className="lead">{lead}</span><span className="grow">{title}</span></>;
    return <li>{onClick ? <button className="row" onClick={onClick}>{inner}</button> : <div className="row">{inner}</div>}</li>;
  };
  return (
    <>
      <Header title="Union Station" />
      <div className="scroll"><main className="body" style={{ gap: 10 }}>
        <ZoneChip />
        <MapTools text />
        <Section title="Zones">{['promenade', 'york', 'bay', 'bremner'].map((id) => <Li key={id} lead={<ZoneShape id={id} />} title={`${zone(id).name} (${ZONE_WORD[id].toLowerCase()} ${zone(id).symbol})${zone(id).observed ? '' : ', not observed'}`} />)}</Section>
        <Section title="Decision points (measured)">{S.decisionPoints.map((d: any) => <Li key={d.id} lead={<span className="num">{d.id}</span>} title={d.name} onClick={() => setDp(d.id)} />)}</Section>
        <Section title="Pause Points">{S.pausePoints.map((p: any) => <Li key={p.id} lead={<PauseTile id={p.id} size={24} />} title={`${p.id}: ${p.name}`} onClick={() => go(`/union/pause?pp=${p.id}`)} />)}</Section>
        <Section title="Floor lines">{LINE_ORDER.map((id) => <Li key={id} lead={<span style={{ width: 22, height: 6, background: LINE_VAR[id], display: 'block' }} />} title={`${LINE_WORD[id]} (${id})`} />)}</Section>
        <p className="small muted">Measured Mon Oct 26, 2026 on two routes. Areas marked "not observed" have no data.</p>
      </main></div>
      <TabBar />
      {dp && <DecisionPointSheet id={dp} onClose={() => setDp(null)} />}
    </>
  );
}
