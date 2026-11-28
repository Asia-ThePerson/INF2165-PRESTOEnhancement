import { Header, Setting } from '../components/ui';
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
  return (
    <>
      <Header title="Union guide settings" pause={false} />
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
        <Setting title="Language" desc="For announcements. Untranslated text shows in English.">
          <Opts label="Language" value={s.settings.lang} options={LANGS.map((l) => [l.id, l.name])} onPick={(v: Lang) => setSettings({ lang: v })} />
        </Setting>
        <Setting title="Appearance" desc="Follows your phone unless you choose.">
          <Opts label="Appearance" value={s.settings.theme} options={[['system', 'Follow phone'], ['light', 'Light'], ['dark', 'Dark']]} onPick={(v: Theme) => setSettings({ theme: v })} />
        </Setting>
        <Setting title="Reduce motion" desc="Follows your phone. Nothing in the guide animates on its own." />
        <Setting title="Text size" desc="Follows your phone." />
        <p className="label">Help</p>
        <button className="card" style={{ textAlign: 'left' }} onClick={() => { set({ introDone: false }); go('/intro/1'); }}><b>Replay the intro</b></button>
        <button className="card" style={{ textAlign: 'left' }} onClick={() => go('/about')}><b>About this design</b><span className="small muted">Research basis, team and limits</span></button>
      </main></div>
    </>
  );
}

export function About() {
  const Block = ({ t, children }: any) => <section className="card"><p className="label">{t}</p><p style={{ margin: 0, lineHeight: 1.45 }}>{children}</p></section>;
  return (
    <>
      <Header title="About this design" pause={false} />
      <div className="scroll"><main className="body">
        <h2 style={{ margin: 0, fontSize: 24 }}>Getting on the Right Track</h2>
        <p style={{ margin: 0 }}>Union Station redesigned with autistic and other neurodivergent travellers. The station and this guide are one system: every line, zone and Pause Point has the same name, colour, symbol and order in both.</p>
        <Block t="What we measured">Monday Oct 26, 2026. 10 sessions, 2 observers, 2 routes. 32 of 50 barrier flags. Up to 45 sign systems in view, 242 people in 16 m², peaks of 100.5 dBA, 36 updates that were only spoken.</Block>
        <Block t="What it is built on">Inclusive design (Treviranus 2018). Change the environment, not the person (Wobbrock et al. 2011). Don't infer disability (Morris 2020). PAS 6463 (BSI 2022). Feedback from Rhonda Solomon, Samantha Leger and Anna Pyrtchenkov, Nov 2026.</Block>
        <Block t="Limits">No first-hand testing with neurodivergent travellers yet. One Monday, York side only. Bay, Bremner and VIA not observed. Data is schematic and static, and times are samples. Station screens and speakers stay the main source.</Block>
        <Block t="Team">INF2165 Group 9: Asia Apostol, Teina Cheng, Amy Cui, Kim Do, Leslie Lee.</Block>
        <p className="small muted" style={{ fontWeight: 700 }}>This is a student prototype. Not affiliated with Metrolinx or PRESTO.</p>
      </main></div>
    </>
  );
}
