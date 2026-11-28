import { FloorLinesIcon, Icon, LineBadge, Setting, Sheet, ZoneBadge, Destinations, DemoTag } from '../components/ui';
import { useStore } from '../store';
import { go } from '../router';
import { LINE_VAR, LINE_WORD, route, STEPS } from '../data';

function PrestoHeader() {
  return (
    <header className="header">
      <span className="iconbtn" aria-hidden="true"><Icon.menu /></span>
      <h1 style={{ fontWeight: 800, letterSpacing: '.06em' }}>PRESTO</h1>
      <button className="iconbtn" aria-label="Notification settings" onClick={() => go('/notifications')}><Icon.bell /></button>
    </header>
  );
}
function Balance({ slim }: { slim?: boolean }) {
  if (slim) return (
    <div className="slim">
      <span className="grow small">Sam · Adult</span><b style={{ fontSize: 18 }}>$50.00</b>
      <button className="paybtn" onClick={() => go('/pay')}><Icon.tap size={15} />PAY</button>
    </div>
  );
  return (
    <div className="pcard" aria-label="PRESTO card, Sam, Adult, balance 50 dollars">
      <div><b>Sam</b><div className="small">Adult</div></div>
      <div className="bal">$50.00</div>
      <div className="small">PRESTO card ····4021</div>
    </div>
  );
}
function Doors({ short }: { short?: boolean }) {
  const { s } = useStore();
  return (
    <div className={'doors' + (short ? ' short' : '')}>
      <button className="door pay" onClick={() => go('/pay')}><Icon.tap size={short ? 20 : 26} /><b>Pay</b>{!short && <span className="small">Tap with your phone or load funds</span>}</button>
      <button className="door find" onClick={() => go(s.introDone ? '/union' : '/intro/1')}><FloorLinesIcon w={short ? 24 : 30} /><b>Find your way</b>{!short && <span className="small muted">Union map, your route and train updates</span>}</button>
    </div>
  );
}

export function Home() {
  const { s, set } = useStore();
  const showBanner = s.tappedOn && s.settings.tapOnBanner && !s.bannerDismissed && !s.navigating;
  const steps = route('ttc-to-go').steps;
  return (
    <>
      <PrestoHeader />
      <div className="scroll"><main className="body">
        {s.navigating ? (
          <>
            <Balance slim />
            <section className="card outlined" style={{ gap: 12 }} aria-label="Your route">
              <div className="row"><span>You are in</span><ZoneBadge id={s.zone} /><span className="grow" /><button className="iconbtn" aria-label="Hide" onClick={() => set({ navigating: false })}><Icon.close /></button></div>
              <div className="row"><span style={{ width: 28, height: 9, background: LINE_VAR.GO }} aria-hidden="true" /><b style={{ fontSize: 17 }}>{LINE_WORD.GO}</b><LineBadge id="GO" /><span className="grow muted small" style={{ textAlign: 'right' }}>Step {s.routeStep} of 5</span></div>
              <div className="progress"><i style={{ width: `${(s.routeStep / 5) * 100}%` }} /></div>
              <p style={{ margin: 0 }}>{steps[s.routeStep - 1].instruction}</p>
              {s.step >= 1 && <button className="card outlined" style={{ textAlign: 'left' }} onClick={() => go('/union/updates')}><span className="muted small">Lakeshore West · 17:42 · Sample</span><b style={{ fontSize: 17 }}>{myTrainHeadline(s.step)}</b></button>}
              <button className="btn" onClick={() => go(`/union/route/ttc-to-go/step/${s.routeStep}`)}>Continue route</button>
              <button className="link" onClick={() => go('/union/pause')}><Icon.pause />&nbsp;Need a pause?</button>
            </section>
            <Doors short />
          </>
        ) : showBanner ? (
          <>
            <Balance slim />
            <section className="card outlined" style={{ gap: 18, padding: 16 }} aria-label="Union guide">
              <div className="row" style={{ alignItems: 'flex-start' }}>
                <div className="grow"><b>You tapped on at Union · {STEPS[0].t}</b><div className="small muted">Shown because of your tap-on. <button className="link small" style={{ fontSize: 12, minHeight: 0 }} onClick={() => go('/notifications')}>Turn off</button></div></div>
                <button className="iconbtn" aria-label="Hide this" onClick={() => set({ bannerDismissed: true })}><Icon.close /></button>
              </div>
              <div><p className="label" style={{ marginBottom: 8 }}>Where are you now?</p>
                <div className="zonegrid">
                  {['promenade', 'york', 'bay'].map((z) => <button key={z} className="zonebtn" aria-pressed={s.zone === z} onClick={() => { set({ zone: z, introDone: true }); go('/union'); }}><ZoneBadge id={z} /></button>)}
                  <button className="zonebtn" style={{ borderStyle: 'dashed', color: 'var(--muted)' }} onClick={() => go('/union/list')}>Not sure</button>
                </div></div>
              <div><p className="label" style={{ marginBottom: 8 }}>Where are you going?</p>
                <Destinations onPick={(id) => { set({ destination: id, introDone: true }); go(id === 'GO' ? '/union/route/ttc-to-go' : '/union/route'); }} /></div>
            </section>
            <Doors short />
          </>
        ) : (
          <>
            <Balance />
            <p className="label">What do you need?</p>
            <Doors />
            <section className="card" aria-label="Recent trips"><p className="label muted">Recent trips</p>
              <div className="row small"><b>Nov 25</b><span className="grow">TTC · Union</span><span className="muted">$3.30</span></div>
              <div className="row small"><b>Nov 25</b><span className="grow">GO · Union to Exhibition</span><span className="muted">Transfer</span></div>
            </section>
            <button className="btn dashed" onClick={() => set({ tappedOn: true, step: 0, bannerDismissed: false })}>Demo: tap on at Union</button>
          </>
        )}
      </main></div>
      {s.tappedOn && <DemoTag />}
    </>
  );
}

export function myTrainHeadline(step: number) {
  return ['Track: Standby', 'Track: Standby', 'Track posts in about 4 min', 'Track 9', 'Track 7 · platform change'][step];
}

export function Pay() {
  return (
    <>
      <Home />
      <Sheet label="Pay" onClose={() => go('/')}>
        <div className="row"><h2 className="grow" style={{ margin: 0, fontSize: 22 }}>Pay</h2><button className="iconbtn" aria-label="Close" onClick={() => go('/')}><Icon.close /></button></div>
        <div className="card" style={{ border: '1.5px dashed var(--ink)', alignItems: 'center', padding: 22 }}>
          <Icon.tap size={40} /><b style={{ fontSize: 17 }}>Hold near the reader</b><span className="small muted">PRESTO in Google Wallet · $50.00 available</span>
        </div>
        <p className="label">Load funds</p>
        <div className="row">{['+$10', '+$20', '+$50', 'Other'].map((a) => <button key={a} className="chip grow" style={{ justifyContent: 'center', borderRadius: 0 }}>{a}</button>)}</div>
        <button className="btn ghost">Set up Autoload</button>
        <p className="small muted" style={{ margin: 0 }}>Prototype: payment buttons are not connected.</p>
      </Sheet>
    </>
  );
}

export function Notifications() {
  const { s, setSettings } = useStore();
  return (
    <>
      <header className="header"><button className="iconbtn" aria-label="Back" onClick={() => history.back()}><Icon.back /></button><h1>Notifications</h1></header>
      <div className="scroll"><main className="body">
        <p className="label">Push notification</p>
        <Setting title="Card Status" desc="Notify you when your card has been blocked, unblocked, or removed from another device." on onChange={() => {}} />
        <Setting title="Travel Updates" desc="Notify you when you tap on, or tap off." on onChange={() => {}} />
        <p className="label">At Union Station</p>
        <Setting title="Union banner on home" desc="After you tap on at Union, show the map and destinations at the top of home." on={s.settings.tapOnBanner} onChange={(v) => setSettings({ tapOnBanner: v })} />
        <Setting title="Track posting" desc="Tell me when my train's track is about to post." on={s.settings.trackPosting} onChange={(v) => setSettings({ trackPosting: v })}>
          <div className="row small" role="radiogroup" aria-label="How early"><span className="muted">How early:</span>
            {[2, 4, 6].map((m) => <button key={m} className="chip" role="radio" aria-checked={s.settings.leadMin === m} onClick={() => setSettings({ leadMin: m as 2 | 4 | 6 })}>{m} min</button>)}
          </div>
        </Setting>
        <Setting title="Platform and track changes" desc="Tell me if my train's track or platform changes." on={s.settings.platformChanges} onChange={(v) => setSettings({ platformChanges: v })} />
        <Setting title="Listen to station announcements" desc="Plays station announcements through your headphones. Off unless you turn it on." on={s.settings.listen} onChange={(v) => setSettings({ listen: v })} />
      </main></div>
    </>
  );
}
