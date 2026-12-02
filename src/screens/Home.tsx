import { FloorLinesIcon, Icon, LineBadge, Setting, Sheet, TabBar, ZoneBadge, Destinations } from '../components/ui';
import { useStore } from '../store';
import { go } from '../router';
import { LINE_VAR, LINE_WORD, route, STEPS } from '../data';

function PrestoHeader() {
  return (
    <header className="header">
      <h1>PRESTO</h1>
      <button className="iconbtn" aria-label="Notification settings" onClick={() => go('/notifications')}><Icon.bell /></button>
      <button className="pausebtn" onClick={() => go('/union/pause')}><Icon.pause />Need a pause?</button>
    </header>
  );
}
// PRESTO card: artwork (public/img) with the live balance drawn on top. Relative path so it works from any base.
const CARD_ART = { backgroundImage: 'url(img/presto-card.png)' };
export const money = (n: number) => '$' + n.toFixed(2);
function PrestoCard({ onClick, wallet }: { onClick?: () => void; wallet?: boolean }) {
  const { s } = useStore();
  // Drawn in the artwork's own coordinates (956 × 594) so the balance shares PRESTO's baseline (y 544) at any size.
  const inner = (
    <svg className="pcard-text" viewBox="0 0 956 594" aria-hidden="true">
      <text x="62" y="446" fontSize="34" fontWeight="400" letterSpacing="1" fill="#fff">YOU HAVE</text>
      <text x="58" y="544" fontSize={money(s.balance).length > 6 ? 70 : 88} fontWeight="600" fill="#fff" style={{ fontVariantNumeric: 'tabular-nums' }}>{money(s.balance)}</text>
    </svg>
  );
  return onClick
    ? <button className="pcard" style={CARD_ART} aria-label={`PRESTO card, Sam, Adult. You have ${money(s.balance)}. Open PRESTO Card.`} onClick={onClick}>{inner}</button>
    : <div className={'pcard' + (wallet ? ' wallet' : '')} style={CARD_ART} role="img" aria-label={`PRESTO card. You have ${money(s.balance)}.`}>{inner}</div>;
}

function Balance({ slim }: { slim?: boolean }) {
  const { s } = useStore();
  if (slim) return (
    <div className="slim">
      <span className="grow small">Sam (Adult)</span><b style={{ fontSize: 18 }}>{money(s.balance)}</b>
      <button className="paybtn" onClick={() => go('/pay')}><Icon.tap size={15} />PAY</button>
    </div>
  );
  return (
    <PrestoCard onClick={() => go('/pay')} />
  );
}
/** The two front doors on the everyday home (Nov 30): PRESTO Card and Find your way. */
function DoorList() {
  const { s } = useStore();
  return (
    <div className="doorlist">
      <button className="doorrow" onClick={() => go('/pay')}>
        <span className="doorbar" style={{ background: 'var(--ink)' }} aria-hidden="true" />
        <span className="grow"><span className="row" style={{ gap: 8 }}><Icon.tap /><b>PRESTO Card</b></span><span className="small muted">Tap your phone to ride, or load funds onto your card</span></span>
        <Icon.chevron />
      </button>
      <button className="doorrow" onClick={() => go(s.introDone ? '/union' : '/intro/1')}>
        <span className="doorbar" aria-hidden="true"><i style={{ background: 'var(--line-go)' }} /><i style={{ background: 'var(--line-up)' }} /><i style={{ background: 'var(--line-ttc)' }} /></span>
        <span className="grow"><span className="row" style={{ gap: 8 }}><FloorLinesIcon /><b>Find your way</b></span><span className="small muted">Union map, your route and train updates</span></span>
        <Icon.chevron />
      </button>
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
            <h2 className="greeting">Good {greeting(s.tappedOn ? STEPS[s.step].t : '08:15')}, Sam</h2>
            <Balance />
            <p className="label">What do you need?</p>
            <DoorList />
            <section className="card trips" aria-label="Recent trips"><p className="label muted">Recent trips</p>
              <div className="row small"><b>Nov 25</b><span className="grow">TTC at Union</span><span className="muted">$3.30</span></div>
              <div className="row small"><b>Nov 25</b><span className="grow">GO, Union to Exhibition</span><span className="muted">Transfer</span></div>
            </section>
          </>
        )}
      </main></div>
      <TabBar />
    </>
  );
}

const greeting = (t: string) => { const h = +t.slice(0, 2); return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'; };

export function myTrainHeadline(step: number) {
  return ['Track: Standby', 'Track: Standby', 'Track posts in about 4 min', 'Track 9', 'Track 7 · platform change'][step];
}

export function Pay() {
  const { s, set } = useStore();
  return (
    <>
      <Home />
      <Sheet label="PRESTO Card" onClose={() => go('/')}>
        <div className="row"><h2 className="grow" style={{ margin: 0, fontSize: 20 }}>PRESTO Card</h2><button className="iconbtn" aria-label="Close" onClick={() => go('/')}><Icon.close /></button></div>
        <PrestoCard wallet />
        <p className="small muted" style={{ margin: 0 }}>PRESTO in Google Wallet. Hold near the reader.</p>
        <p className="label">Load more funds</p>
        <div className="funds" role="group" aria-label="Load more funds (sample, no payment)">{[10, 20, 50].map((a) => <button key={a} onClick={() => set({ balance: s.balance + a })}>+${a}</button>)}<button>Other</button></div>
      </Sheet>
    </>
  );
}

export function Notifications() {
  const { s, setSettings } = useStore();
  return (
    <>
      <header className="header"><button className="iconbtn" aria-label="Back" onClick={() => history.back()} style={{ marginLeft: -10 }}><Icon.back /></button><h1>Notifications</h1></header>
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
      <TabBar />
    </>
  );
}
