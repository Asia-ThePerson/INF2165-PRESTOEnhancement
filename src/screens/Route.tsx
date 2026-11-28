import { useEffect, useState } from 'react';
import { DemoTag, Header, Icon, LineBadge, PauseTile, Sheet, StatusTag, TabBar, ZoneBadge } from '../components/ui';
import { useStore } from '../store';
import { go } from '../router';
import { LINE_ORDER, LINE_OPERATOR, LINE_VAR, LINE_WORD, chipKind, pausePoint, route, S } from '../data';

const R = () => route('ttc-to-go');

export function RoutePicker() {
  const { set } = useStore();
  const notes: Record<string, string> = { GO: '5 steps · observed Oct 26', UP: 'Steps still being written', TTC: 'Reverse of the observed route, not built yet' };
  return (
    <>
      <Header title="Union Station" backTo="/union" gear />
      <div className="scroll"><main className="body">
        <h2 style={{ margin: 0, fontSize: 26 }}>Where are you going?</h2>
        {LINE_ORDER.map((id) => {
          const ready = id === 'GO';
          return (
            <button key={id} className="card" disabled={!ready} aria-disabled={!ready} style={{ flexDirection: 'row', padding: 0, overflow: 'hidden', opacity: ready ? 1 : 0.6, cursor: ready ? 'pointer' : 'default' }}
              onClick={() => { if (ready) { set({ destination: id }); go('/union/route/ttc-to-go'); } }}>
              <span style={{ width: 12, background: LINE_VAR[id] }} aria-hidden="true" />
              <span className="grow" style={{ padding: '16px 14px', display: 'flex', flexDirection: 'column', gap: 3 }}>
                <span className="row"><b style={{ fontSize: 22 }}>{LINE_WORD[id]}</b><LineBadge id={id} /></span>
                <span className="small muted">{LINE_OPERATOR[id]} · {notes[id]}</span>
              </span>
              {ready && <span style={{ alignSelf: 'center', paddingRight: 14 }} className="muted"><Icon.chevron /></span>}
            </button>
          );
        })}
        <p className="label">Where are you starting?</p>
        <button className="card" style={{ flexDirection: 'row', alignItems: 'center' }} onClick={() => go('/intro/3')}><ZoneBadge id="promenade" /><span className="grow" /><span className="link">Change</span></button>
        <p className="small muted">Prototype: the Trains route is fully clickable.</p>
      </main></div>
      <TabBar />
    </>
  );
}

export function RouteOverview() {
  const { s, set } = useStore();
  const r = R();
  const pp = (id: string) => pausePoint(id);
  const start = () => { set({ destination: 'GO', navigating: true, routeStep: 1 }); go('/union/route/ttc-to-go/step/1'); };
  const Stop = ({ n, title, sub, here }: any) => <div className={'stop' + (here ? ' here' : '')}>{n === 'J' ? <span className="num j">J</span> : <span className="num">{n}</span>}<span className="grow"><b>{title}</b><br /><span className="small muted">{sub}</span></span></div>;
  const Calm = ({ id, text }: any) => <button className="calm" onClick={() => go(`/union/pause?pp=${id}`)}><span className="dots" aria-hidden="true" /><PauseTile id={id} size={24} /><span>{id} · {text}</span></button>;
  return (
    <>
      <Header title="To GO trains" short />
      <div className="scroll"><main className="body" style={{ gap: 10 }}>
        <div className="row"><span style={{ width: 30, height: 10, background: LINE_VAR.GO }} aria-hidden="true" /><b style={{ fontSize: 20 }}>Trains</b><LineBadge id="GO" /><span className="grow muted small" style={{ textAlign: 'right' }}>5 steps</span></div>
        <div className="chips">{r.conditions.map((c: string) => <StatusTag key={c} kind={chipKind(c)} label={c} />)}</div>
        <div className="spine">
          <div className="rail" aria-hidden="true"><i style={{ background: LINE_VAR.GO }} /><i style={{ background: LINE_VAR.UP, opacity: 0.25 }} /><i style={{ background: LINE_VAR.TTC, opacity: 0.25 }} /></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <Stop n={1} title={r.steps[0].title} sub={`Pause Point A nearby`} />
            <Stop n={2} title={r.steps[1].title} sub={s.zone === 'promenade' ? 'You are here' : ''} here={s.zone === 'promenade'} />
            <Calm id="B" text={`${pp('B').name} · ${pp('B').caveat}`} />
            <Stop n="J" title="Junction J" sub="Keep straight for GO" />
            <Stop n={3} title={r.steps[2].title} sub="Find your track on the GO boards" />
            <Calm id="C" text={`${pp('C').name} · staff in sight`} />
            <Stop n={4} title={r.steps[3].title} sub="The loudest point on the route" />
            <Stop n={5} title={r.steps[4].title} sub={S.lines[0].endTile.label + ' · ' + S.lines[0].endTile.sub} />
          </div>
        </div>
        <p className="small muted" style={{ margin: 0 }}>Photos taken Mon Oct 26, 2026 · Pause Points on this route: {r.pausePoints.join(' ')}</p>
        <button className="btn" onClick={start}>{s.navigating ? `Continue at step ${s.routeStep}` : 'Start'}</button>
        {s.navigating && <button className="btn ghost" onClick={() => set({ navigating: false, routeStep: 1 })}>End route</button>}
      </main></div>
      <TabBar />
    </>
  );
}

function Photo({ n }: { n: number }) {
  const [ok, setOk] = useState(true);
  useEffect(() => setOk(true), [n]);
  return ok
    ? <img className="photo" src={`photos/step${n}_photo.jpg`} alt={`Photo of step ${n}, taken Oct 26`} onError={() => setOk(false)} />
    : <div className="photo" role="img" aria-label="Photo to be added">Photo to be added · step{n}_photo.jpg</div>;
}

export function Step({ n }: { n: number }) {
  const { s, set } = useStore();
  const r = R(); const st = r.steps[n - 1]; const pp = pausePoint(st.nearestPausePoint);
  const changed = s.routeChanged && n === 4;
  const [popup, setPopup] = useState(false);
  useEffect(() => { set({ routeStep: n, navigating: true, destination: 'GO' }); if (changed && !s.routeChangedSeen) setPopup(true); }, [n]);
  const ex = r.steps[3]._changedExample;
  const prev = () => go(n === 1 ? '/union/route/ttc-to-go' : `/union/route/ttc-to-go/step/${n - 1}`);
  const next = () => { if (n === 5) { set({ navigating: false, routeStep: 1 }); go('/union'); } else go(`/union/route/ttc-to-go/step/${n + 1}`); };
  return (
    <>
      <Header title="To GO trains" backTo="/union/route/ttc-to-go" short />
      <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={5} aria-valuenow={n} aria-label={`Step ${n} of 5`}><i style={{ width: `${n * 20}%` }} /></div>
      <div className="scroll"><main className="body" style={{ gap: 9 }}>
        <div className="row small" style={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em' }}>Step {n} of 5 · follow <LineBadge id="GO" /> Trains</div>
        <div className="small muted" style={{ fontWeight: 700 }}>✓ Route checked Nov 26 · photos Oct 26</div>
        {changed && <button className="tag" onClick={() => setPopup(true)}>Route changed · [date] · <span style={{ textDecoration: 'underline' }}>Details</span></button>}
        <Photo n={n} />
        <h2 style={{ margin: 0, fontSize: 20 }}>{st.title}</h2>
        <p style={{ margin: 0, fontSize: 19, fontWeight: 700, lineHeight: 1.3 }}>{changed ? ex.instruction : st.instruction}</p>
        {st.chip && <StatusTag kind={chipKind(st.chip)} label={st.chip} />}
        <div className="card"><span className="label muted">Look for</span><b>{st.lookFor}</b></div>
        {(n === 2 || n === 3) && <div className="row small">Your line: follow <LineBadge id="GO" /> Trains to the J tile</div>}
        {n === 1 && <p className="small muted" style={{ margin: 0 }}>Also opens from the station QR sign at Point 1.</p>}
        <button className="card" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, textAlign: 'left' }} onClick={() => go(`/union/pause?pp=${pp.id}`)}>
          <PauseTile id={pp.id} /><span className="grow"><b>Nearest Pause Point {pp.id} · {pp.name}</b><br /><span className="small muted">{pp.walk}{pp.caveat ? ' · ' + pp.caveat : ''}</span></span><Icon.chevron />
        </button>
        {n === 2 && <button className="link" onClick={() => go('/')}>Leave the guide (keeps your place)</button>}
        {n === 3 && <button className="btn dashed" onClick={() => { set({ routeChanged: true, routeChangedSeen: false }); go('/union/route/ttc-to-go/step/4'); }}>Demo: construction changes Step 4 ▸</button>}
        <div className="row" style={{ marginTop: 6 }}><button className="btn ghost" onClick={prev}>Back</button><button className="btn" onClick={next}>{n === 5 ? 'Done' : 'Next'}</button></div>
      </main></div>
      <TabBar />
      {s.tappedOn && <DemoTag />}
      {popup && (
        <Sheet dialog label="Route changed" onClose={() => { setPopup(false); set({ routeChangedSeen: true }); }}>
          <div className="row"><h2 className="grow" style={{ margin: 0, fontSize: 20 }}>Route changed</h2><button className="iconbtn" aria-label="Close" onClick={() => { setPopup(false); set({ routeChangedSeen: true }); }}><Icon.close /></button></div>
          <p className="label muted">[date] · Step 4 of 5</p>
          <p style={{ margin: 0, fontSize: 16 }}>{ex.message}</p>
          <p className="small muted" style={{ margin: 0 }}>Step 4 below already shows the new way.</p>
          <button className="btn" onClick={() => { setPopup(false); set({ routeChangedSeen: true }); }}>Show the new step</button>
        </Sheet>
      )}
    </>
  );
}
