import { useEffect, useState } from 'react';
import { Header, Icon, LineBadge, PauseTile, Sheet, StatusTag, TabBar, ZoneShape } from '../components/ui';
import { useStore } from '../store';
import { go } from '../router';
import { LINE_ORDER, LINE_VAR, LINE_WORD, LineId, chipKind, route, zone } from '../data';

const R = () => route('ttc-to-go');

export function RoutePicker() {
  const { s, set, setLayers } = useStore();
  const notes: Record<LineId, string> = { GO: 'GO Transit, 5 steps', UP: 'UP Express: steps still being written', TTC: 'TTC Line 1: reverse of the observed route' };
  // Trains is the built route. Airport and Subway open the map filtered to their line, to show where they will go.
  const pick = (id: LineId) => {
    set({ destination: id });
    if (id === 'GO') go('/union/route/ttc-to-go');
    else { setLayers({ lines: true, lineFilter: id }); go('/union'); }
  };
  return (
    <>
      <Header title="Union Station" />
      <div className="scroll"><main className="body">
        <h2 className="title">Where are you going?</h2>
        {LINE_ORDER.map((id) => (
          <button key={id} className="destcard" onClick={() => pick(id)}>
            <span className="doorbar" style={{ background: LINE_VAR[id] }} aria-hidden="true" />
            <span className="grow"><span className="row" style={{ gap: 8 }}><b>{LINE_WORD[id]}</b><LineBadge id={id} /></span><span className="small muted">{notes[id]}</span></span>
            <Icon.chevron />
          </button>
        ))}
        <p className="label">Where are you starting?</p>
        <div className="card zonechip"><ZoneShape id={s.zone} /><span className="grow small">{zone(s.zone)?.name}</span><button className="link small" onClick={() => go('/where')}>Change</button></div>
        <p className="small muted" style={{ margin: 0 }}>Prototype: the Trains route is fully clickable. Airport and Subway show where their routes will go.</p>
      </main></div>
      <TabBar />
    </>
  );
}

export function RouteOverview() {
  const { s, set } = useStore();
  const r = R();
  const start = () => { set({ destination: 'GO', navigating: true, routeStep: s.navigating ? s.routeStep : 1 }); go(`/union/route/ttc-to-go/step/${s.navigating ? s.routeStep : 1}`); };
  const here = (z: string) => s.zone === z;
  const Stop = ({ title, sub, on }: any) => <li className={'stop' + (on ? ' here' : '')}><span className="node" aria-hidden="true" /><span><b>{title}</b><span className="small muted">{sub}</span></span></li>;
  const Calm = ({ id, text }: any) => <li className="calm"><button onClick={() => go(`/union/pause?pp=${id}`)}><PauseTile id={id} size={20} /><span className="small muted">{id}: {text}</span></button></li>;
  return (
    <>
      <Header title="To GO trains" short />
      <div className="scroll"><main className="body" style={{ gap: 10 }}>
        <div className="row"><span style={{ width: 22, height: 6, background: LINE_VAR.GO }} aria-hidden="true" /><b style={{ fontSize: 17 }}>Trains</b><LineBadge id="GO" /><span className="grow muted small" style={{ textAlign: 'right' }}>5 steps</span></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>{r.conditions.map((c: string) => <StatusTag key={c} kind={chipKind(c)} label={c} />)}</div>
        <ol className="spine" aria-label="Route stops">
          <Stop title={r.steps[0].title} sub="Pause Point A nearby" on={false} />
          <Stop title={r.steps[1].title} on={here('promenade')} sub={here('promenade') ? <span className="row" style={{ gap: 4 }}>You are here in <ZoneShape id="promenade" size={11} />Promenade</span> : ''} />
          <Calm id="B" text="Bay St side, strong smell noted" />
          <Stop title="Junction J" sub="Keep straight for GO" />
          <Stop title={r.steps[2].title} sub="Find your track on the GO boards" on={here('york')} />
          <Calm id="C" text="by GO Tickets, staff in sight" />
          <Stop title={r.steps[3].title} sub="The loudest point on the route" />
          <Stop title={r.steps[4].title} sub="GO ends here" />
        </ol>
        <p className="small muted" style={{ margin: 0 }}>Photos from Oct 26. Pause Points on this route: {r.pausePoints.join(', ')}</p>
        <button className="btn" onClick={start}>{s.navigating ? `Continue at step ${s.routeStep}` : 'Start'}</button>
        {s.navigating && <button className="btn ghost" onClick={() => set({ navigating: false, routeStep: 1 })}>End route</button>}
      </main></div>
      <TabBar />
    </>
  );
}

function Photo({ n, file }: { n: number; file: string }) {
  const [ok, setOk] = useState(true);
  useEffect(() => setOk(true), [file]);
  return ok
    ? <img className="photo" src={`photos/${file}`} alt={`Photo of step ${n}, taken Oct 26, with what to look for circled`} onError={() => setOk(false)} />
    : <div className="photo" role="img" aria-label="Photo to be added">Photo to be added · {file}</div>;
}

// Nearest Pause Point line for each step (Nov 30 copy).
const PP_LINE: Record<number, [string, string]> = {
  1: ['0.5 min away', 'Front & Bay entrance, informal seating'],
  2: ['0.5–1 min away', 'Bay St side, strong smell noted'],
  3: ['under 1 min away', 'By GO Tickets, staff in sight'],
  4: ['1 min back', 'By GO Tickets, staff in sight'],
  5: ['1 min back', 'Up the stairs, by GO Tickets'],
};

export function Step({ n }: { n: number }) {
  const { s, set } = useStore();
  const r = R(); const st = r.steps[n - 1];
  const pc = st._platformChange;
  // Step 4 follows the platform change (Track 9 → Track 7, spoken on the PA only).
  const changed = n === 4 && s.tappedOn && s.step >= 4;
  const [popup, setPopup] = useState(false);
  useEffect(() => { set({ routeStep: n, navigating: true, destination: 'GO' }); }, [n]);
  // On Step 4 the platform change arrives 2 s after the rider gets there (as in the Figma flow).
  useEffect(() => {
    if (n !== 4 || changed) return;
    const t = setTimeout(() => set({ tappedOn: true, step: 4 }), 2000);
    return () => clearTimeout(t);
  }, [n, changed]);
  useEffect(() => { if (changed && !s.routeChangedSeen) setPopup(true); }, [changed]);
  const closePopup = () => { setPopup(false); set({ routeChangedSeen: true }); };
  const prev = () => go(n === 1 ? '/union/route/ttc-to-go' : `/union/route/ttc-to-go/step/${n - 1}`);
  const next = () => { if (n === 5) { set({ navigating: false, routeStep: 1 }); go('/union'); } else go(`/union/route/ttc-to-go/step/${n + 1}`); };
  const [walk, where] = PP_LINE[n];
  return (
    <>
      <Header title="To GO trains" short />
      <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={5} aria-valuenow={n} aria-label={`Step ${n} of 5`}><i style={{ width: `${n * 20}%` }} /></div>
      <div className="scroll"><main className="body step">
        <div className="row stephead"><span className="row" style={{ gap: 5 }}>Step {n} of 5: follow <LineBadge id="GO" /> Trains</span><span className="grow" /><span className="muted checked">✓ Checked Nov 26</span></div>
        {changed && <button className="tag" onClick={() => setPopup(true)}>{pc.tag} <span style={{ textDecoration: 'underline' }}>Details</span></button>}
        <h2>{st.title}</h2>
        <p>{changed ? pc.instruction : st.instruction}</p>
        {st.chip && <StatusTag kind={chipKind(st.chip)} label={st.chip} />}
        <Photo n={n} file={changed ? pc.photo : st.photo} />
        <div className="lookfor"><span className="label muted">Look for</span><span>{changed ? pc.lookFor : st.lookFor}</span></div>
        <button className="ppcard" onClick={() => go(`/union/pause?pp=${st.nearestPausePoint}`)}>
          <PauseTile id={st.nearestPausePoint} size={30} /><span className="grow"><b>Pause Point {st.nearestPausePoint}, {walk}</b><span className="small muted">{where}</span></span><Icon.chevron />
        </button>
        {n === 2 && <button className="link small" style={{ alignSelf: 'flex-start' }} onClick={() => go('/')}>Leave the guide (keeps your place)</button>}
        <span className="grow" />
        <div className="row stepnav"><button className="btn ghost" onClick={prev}>Back</button><button className="btn" onClick={next}>{n === 5 ? 'Done' : 'Next'}</button></div>
      </main></div>
      <TabBar />
      {popup && (
        <Sheet dialog label="Platform changed" onClose={closePopup}>
          <div className="row"><h2 className="grow" style={{ margin: 0, fontSize: 17 }}>Platform changed</h2><button className="iconbtn" aria-label="Close" onClick={closePopup}><Icon.close /></button></div>
          <p className="small muted" style={{ margin: 0 }}>17:38, Step 4 of 5</p>
          <p style={{ margin: 0 }}>{pc.message}</p>
          <p className="small muted" style={{ margin: 0 }}>Step 4 below already shows the new way.</p>
          <button className="btn" onClick={closePopup}>Show the new step</button>
        </Sheet>
      )}
    </>
  );
}
