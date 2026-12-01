import { Header, Icon, Setting, TabBar } from '../components/ui';
import { useStore, Theme } from '../store';
import { go } from '../router';
import { LANGS, Lang } from '../data';

export function SettingsScreen() {
  const { s, setSettings, set } = useStore();
  const Opts = ({ label, value, options, onPick }: any) => (
    <div className="row small" role="radiogroup" aria-label={label} style={{ flexWrap: 'wrap' }}>
      {options.map(([v, l]: any) => <button key={v} className="chip" role="radio" aria-checked={value === v} onClick={() => onPick(v)}>{l}</button>)}
    </div>
  );
  // Right-aligned value with a native picker (keeps it keyboard and screen-reader friendly).
  const Pick = ({ label, value, options, onPick }: any) => (
    <label className="pick small"><span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onPick(typeof value === 'number' ? +e.target.value : e.target.value)}>
        {options.map(([v, l]: any) => <option key={v} value={v}>{l}</option>)}
      </select>&nbsp;▾
    </label>
  );
  return (
    <>
      <Header title="Union guide settings" />
      <div className="scroll"><main className="body" style={{ gap: 10 }}>
        <p className="label">Track updates</p>
        <Setting title="Track countdown" desc="Shows minutes until the track posts." on={s.settings.countdown} onChange={(v) => setSettings({ countdown: v })} />
        <Setting title="Show seconds" desc="Off by default. Minutes are calmer." on={s.settings.showSeconds} onChange={(v) => setSettings({ showSeconds: v })} />
        <Setting title="Lead time" desc="How early to tell you.">
          <Opts label="Lead time" value={s.settings.leadMin} options={[[2, '2 min'], [4, '4 min'], [6, '6 min']]} onPick={(v: any) => setSettings({ leadMin: v })} />
        </Setting>
        <p className="label">Sound</p>
        <Setting title="Listen to station announcements" desc="Through your headphones. Off unless you turn it on." on={s.settings.listen} onChange={(v) => setSettings({ listen: v })} />
        <Setting title="Only my trip" on={s.settings.onlyMyTrip} onChange={(v) => setSettings({ onlyMyTrip: v })} />
        <p className="label">Display</p>
        <Setting title="Language" desc="English, Français, Español, Chinese" aside={<Pick label="Language" value={s.settings.lang} options={LANGS.map((l) => [l.id, l.name])} onPick={(v: Lang) => setSettings({ lang: v })} />} />
        <Setting title="Reduce motion" desc="Follows your phone. No animation when on." aside={<span className="small muted">Follows phone</span>} />
        <Setting title="Text size" aside={<span className="small muted">Follows phone</span>} />
        <Setting title="Dark mode" aside={<Pick label="Dark mode" value={s.settings.theme} options={[['system', 'Follows phone'], ['light', 'Off'], ['dark', 'On']]} onPick={(v: Theme) => setSettings({ theme: v })} />} />
        <p className="label">Help</p>
        <button className="card navrow" onClick={() => { set({ introDone: false }); go('/intro/1'); }}><span className="grow"><b>Replay the intro</b></span><Icon.chevron /></button>
        <button className="card navrow" onClick={() => go('/about')}><span className="grow"><b>About this design</b><span className="small muted">Research basis, team and limits</span></span><Icon.chevron /></button>
      </main></div>
      <TabBar />
    </>
  );
}

export function About() {
  const Block = ({ t, children }: any) => <section className="card"><p className="label">{t}</p><p style={{ margin: 0, lineHeight: 1.45 }}>{children}</p></section>;
  return (
    <>
      <Header title="About this design" />
      <div className="scroll"><main className="body">
        <h2 style={{ margin: 0, fontSize: 24 }}>Getting on the Right Track</h2>
        <p style={{ margin: 0 }}>Union Station redesigned for neurodivergent travellers. The station and this guide are one system: every line, zone and Pause Point has the same name, colour, symbol and order in both.</p>
        <Block t="What we measured">Monday Oct 26, 2026. 10 sessions, 2 observers, 2 routes. 32 of 50 barrier flags. Up to 45 sign systems in view, 242 people in 16 m², peaks of 100.5 dBA, 36 updates that were only spoken.</Block>
        <Block t="What it is built on">Inclusive design (Treviranus 2018). Change the environment, not the person (Wobbrock et al. 2011). Don't infer disability (Morris 2020). PAS 6463 (BSI 2022).</Block>
        <Block t="Limits">No first-hand input from neurodivergent travellers yet. One Monday, York side only. Bay, Bremner and VIA not observed. Data is schematic and static. Station screens and speakers stay the main source.</Block>
        <Block t="Team">INF2165 Group 9: Asia Apostol, Teina Cheng, Amy Cui, Kim Do, Leslie Lee.</Block>
        <p className="small muted" style={{ fontWeight: 700 }}>This is a student prototype. Not affiliated with Metrolinx or PRESTO.</p>
      </main></div>
      <TabBar />
    </>
  );
}
