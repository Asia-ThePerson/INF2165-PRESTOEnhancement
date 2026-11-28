import { useStore } from '../store';
import { go } from '../router';
import { STEPS } from '../data';
import { Sheet, Toggle } from './ui';

// Presenter panel: plays docs/07-demo-scenario.md step by step. Desktop: beside the phone. Phone: a sheet.
export function DemoPanel({ mobile, onClose }: { mobile?: boolean; onClose?: () => void }) {
  const { s, set, reset } = useStore();
  const jump = (i: number) => {
    set({ tappedOn: true, step: i, bannerDismissed: i > 0 ? s.bannerDismissed : false });
    if (i === 0) go('/');
    else if (i >= 1 && !location.hash.includes('/union')) go('/union/updates');
  };
  const body = (
    <>
      <h2>Presenter</h2>
      <p className="small muted" style={{ margin: 0 }}>Sam's PM-peak trip: TTC Line 1 to the Lakeshore West 17:42. Sam is a composite persona, not a real participant. All times are samples.</p>
      <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {STEPS.map((st, i) => (
          <li key={st.t}><button className="ev-btn" aria-current={s.tappedOn && s.step === i ? 'step' : undefined} onClick={() => jump(i)}><b style={{ fontVariantNumeric: 'tabular-nums' }}>{st.t}</b><span>{st.label}</span></button></li>
        ))}
      </ol>
      <div className="row">
        <button className="btn" onClick={() => jump(Math.min(4, s.tappedOn ? s.step + 1 : 0))}>Next event</button>
      </div>
      <div className="row"><span className="grow small">Station screen caught the platform change in time</span><Toggle on={s.screenUpdated} onChange={(v) => set({ screenUpdated: v })} label="Station screen updated in time" /></div>
      <div className="row"><span className="grow small">Construction changes Step 4</span><Toggle on={s.routeChanged} onChange={(v) => set({ routeChanged: v, routeChangedSeen: false })} label="Construction changes Step 4" /></div>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <button className="chip" onClick={() => { set({ tappedOn: true, step: Math.max(s.step, 4) }); go('/lock'); }}>Lock screen at 17:37</button>
        <button className="chip" onClick={() => go('/union/help')}>Asking for help</button>
        <button className="chip" onClick={() => go('/union?zone=york')}>QR sign: York</button>
      </div>
      <button className="btn ghost" onClick={() => { reset(); go('/'); }}>Reset demo</button>
      <p className="small muted" style={{ margin: 0 }}>Student prototype · INF2165 Group 9 · not affiliated with Metrolinx or PRESTO.</p>
    </>
  );
  if (mobile) return <Sheet label="Presenter" onClose={onClose!}>{body}</Sheet>;
  return <aside className="presenter" aria-label="Presenter controls">{body}</aside>;
}
