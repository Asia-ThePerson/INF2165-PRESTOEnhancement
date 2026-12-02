import { useEffect, useRef, useState } from 'react';
import { LINE_ORDER, LINE_VAR, LineId, S } from '../data';
import { Layers } from '../store';

// The Union map: schematic inline SVG drawn from station.json coordinates.
// Every element here also appears in the List view (the map is never the only way in).
interface Props {
  layers: Layers;
  onlyLine?: LineId | null; // while navigating, only your line shows
  here?: string;
  calmTo?: string | null;
  onDecisionPoint?: (id: number) => void;
  onPausePoint?: (id: string) => void;
  height?: number;
  zoom0?: number; // start zoomed in, centred on focusX (svg units)
  focusX?: number;
}

const VB = { x: 0, y: 20, w: 1290, h: 740 };
// Sensory areas around each observed decision point (approximate, schematic).
const AREA: Record<number, [number, number, number, number]> = {
  1: [590, 45, 110, 75], 2: [266, 293, 967, 43], 3: [415, 405, 150, 90], 4: [435, 540, 100, 80], 5: [8, 350, 180, 52],
};

function zonePath(sym: string, cx: number, cy: number, r: number) {
  if (sym === 'circle') return <circle cx={cx} cy={cy} r={r} />;
  if (sym === 'square') return <rect x={cx - r * 0.9} y={cy - r * 0.9} width={r * 1.8} height={r * 1.8} />;
  if (sym === 'triangle') return <polygon points={`${cx},${cy - r} ${cx + r * 1.05},${cy + r * 0.8} ${cx - r * 1.05},${cy + r * 0.8}`} />;
  const pts = [...Array(6)].map((_, i) => { const a = (Math.PI / 3) * i + Math.PI / 6; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
  return <polygon points={pts} />;
}

export function StationMap({ layers, onlyLine, here, calmTo, onDecisionPoint, onPausePoint, height = 230, zoom0 = 1, focusX }: Props) {
  const [zoom, setZoom] = useState(zoom0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current; if (!el || focusX == null) return;
    el.scrollLeft = (focusX / VB.w) * el.scrollWidth - el.clientWidth / 2;
  }, [focusX]);
  const showLine = (id: LineId) => layers.lines && (onlyLine ? onlyLine === id : layers.lineFilter === 'all' || layers.lineFilter === id);
  const dps = S.decisionPoints as any[];
  const crowded = (d: any) => d.crowding && ((d.crowding.perM2 ?? 0) > S.thresholds.crowdPerM2 || (d.crowding.surgePeople ?? 0) / (d.crowding.zoneM2 || 1) > S.thresholds.crowdPerM2);
  const loud = (d: any) => d.measurements.peakDba > S.thresholds.noisePeakDba;
  const spoken = (d: any) => d.measurements.audioOnlyUpdates !== '0';
  const sensory = layers.loud || layers.crowded || layers.quiet || layers.signs || layers.spoken;
  const label = 'Union Station map. ' + (onlyLine ? `Showing only the ${onlyLine} line.` : 'Floor plan with zones, lines and Pause Points.') + ' The Legend lists the zones, Pause Points and lines as text.';
  const key = (fn?: () => void) => (e: React.KeyboardEvent) => { if (fn && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fn(); } };
  return (
    <div className="mapwrap">
    <div className="mapbox" style={{ height }} ref={box}>
      <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} width={`${zoom * 100}%`} role="group" aria-label={label} style={{ fontFamily: 'Inter, var(--font)' }}>
        <defs>
          <pattern id="hatch" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="18" stroke="var(--ink)" strokeOpacity=".45" strokeWidth="5" /></pattern>
          <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="4" fill="var(--ink)" fillOpacity=".5" /></pattern>
        </defs>
        <rect x={VB.x} y={VB.y} width={VB.w} height={VB.h} fill="var(--map-bg)" />
        <rect x="222" y="51" width="1055" height="698" fill="none" stroke="var(--map-line)" strokeWidth="3" />
        {S.areas.filter((a: any) => ['west-wing', 'great-hall', 'east-wing', 'via'].includes(a.id)).map((a: any) => (
          <g key={a.id}><rect x={a.x} y={a.y} width={a.w} height={a.h} fill="none" stroke="var(--map-line)" strokeWidth="3" />
            <text x={a.x + 14} y={a.y + a.h - 16} fontSize="26" fill="var(--muted)">{a.id === 'via' ? 'VIA (own signs)' : a.name}</text></g>
        ))}
        <rect x="8" y="357" width="214" height="39" fill="var(--not-observed)" /><text x="20" y="428" fontSize="24" fill="var(--muted)">SkyWalk</text>

        {layers.zones && S.zones.map((z: any) => {
          const c = `var(--zone-${z.id})`; const isHere = here === z.id;
          return (
            <g key={z.id}>
              <rect x={z.x} y={z.y} width={z.w} height={z.h} fill={z.id === 'promenade' ? 'var(--map-bg)' : 'var(--zone-fill)'} stroke={isHere ? c : 'var(--map-line)'} strokeWidth={isHere ? 8 : 3} />
              <g fill={c}>{z.id === 'promenade' ? zonePath(z.symbol, z.x + z.w - 250, z.y + z.h / 2, 14) : zonePath(z.symbol, z.x + 30, z.y + z.h - 30, 14)}</g>
              <text x={z.id === 'promenade' ? z.x + z.w - 228 : z.x + 52} y={z.id === 'promenade' ? z.y + z.h / 2 + 11 : z.y + z.h - 19} fontSize="32" fontWeight="700" fill="var(--ink)">{z.short}</text>
              {!z.observed && sensory && <text x={z.id === 'bremner' ? z.x + 460 : z.x + 20} y={z.y + 42} fontSize="24" fill="var(--muted)">Not observed</text>}
            </g>
          );
        })}

        {(layers.loud || layers.crowded || layers.signs || layers.spoken) && dps.map((d) => {
          const [x, y, w, h] = AREA[d.id];
          return (
            <g key={'s' + d.id}>
              {layers.loud && loud(d) && <rect x={x} y={y} width={w} height={h} fill="url(#hatch)" />}
              {layers.crowded && crowded(d) && <rect x={x} y={y} width={w} height={h} fill="url(#dots)" />}
              {layers.signs && <rect x={x} y={y} width={w} height={h} fill="none" stroke="var(--ink)" strokeWidth="4" strokeDasharray="14 9" />}
              {layers.spoken && spoken(d) && <g><rect x={d.x + 30} y={d.y - 20} width="220" height="38" rx="4" fill="var(--ink)" /><text x={d.x + 40} y={d.y + 7} fontSize="22" fontWeight="700" fill="var(--inv)">{d.id === 5 ? 'No screens' : 'Audio only'} ({d.measurements.audioOnlyUpdates})</text></g>}
            </g>
          );
        })}

        {layers.pause && S.calmLines.map((c: any) => (
          <polyline key={'c' + c.to} points={c.points.map((p: number[]) => p.join(',')).join(' ')} fill="none" stroke="var(--quiet)" strokeWidth={calmTo === c.to ? 14 : 8} strokeDasharray={calmTo === c.to ? undefined : '2 14'} strokeLinecap="round" />
        ))}

        {LINE_ORDER.map((id) => showLine(id) && (S.lines.find((l: any) => l.id === id).segments as number[][][]).map((seg, i) => (
          <polyline key={id + i} points={seg.map((p) => p.join(',')).join(' ')} fill="none" stroke={LINE_VAR[id]} strokeWidth={onlyLine ? 12 : 9} strokeLinejoin="round" />
        )))}
        {layers.lines && <g aria-label="Junction tile J"><rect x={S.junction.x} y={S.junction.y} width={S.junction.w} height={S.junction.h} rx="8" fill="var(--card)" stroke="var(--ink)" strokeWidth="4" /><text x={S.junction.x + 16} y={S.junction.y + 38} fontSize="30" fontWeight="800" fill="var(--ink)">J</text></g>}
        {S.lines.map((l: any) => showLine(l.id) && [l.endTile, l.endTile2].filter(Boolean).map((t: any) => (
          <g key={'e' + l.id + t.label}><rect x={t.x} y={t.y} width={t.w + 40} height="40" rx="6" fill={LINE_VAR[l.id]} /><text x={t.x + 10} y={t.y + 28} fontSize="24" fontWeight="700" fill="var(--on-line)">{t.label}</text></g>
        )))}

        {onDecisionPoint && dps.filter((d) => d.id !== 5).map((d) => (
          <g key={'d' + d.id} className="hot" tabIndex={0} role="button" aria-label={`Decision point ${d.id}, ${d.name}. Show measurements.`} onClick={() => onDecisionPoint(d.id)} onKeyDown={key(() => onDecisionPoint(d.id))}>
            <circle cx={d.x + (d.id === 4 ? 0 : 0)} cy={d.y + (d.id === 4 ? 20 : 0)} r="20" fill="var(--card)" stroke="var(--ink)" strokeWidth="4" />
            <text x={d.x - 8} y={d.y + 10 + (d.id === 4 ? 20 : 0)} fontSize="26" fontWeight="800" fill="var(--ink)">{d.id}</text>
          </g>
        ))}

        {layers.pause && S.pausePoints.map((p: any) => (
          <g key={p.id} className="hot" tabIndex={onPausePoint ? 0 : -1} role={onPausePoint ? 'button' : undefined} aria-label={`Pause Point ${p.id}, ${p.name}`} onClick={() => onPausePoint?.(p.id)} onKeyDown={key(() => onPausePoint?.(p.id))}>
            <rect x={p.x - 26} y={p.y - 26} width="52" height="52" rx="12" fill="var(--quiet)" stroke="var(--ink)" strokeWidth={calmTo === p.id ? 8 : 3} strokeDasharray={p.status === 'under-assessment' ? '8 6' : undefined} />
            <rect x={p.x - 10} y={p.y - 13} width="7" height="26" fill="var(--on-quiet)" /><rect x={p.x + 3} y={p.y - 13} width="7" height="26" fill="var(--on-quiet)" />
            <text x={p.x + 30} y={p.y - 14} fontSize="28" fontWeight="800" fill="var(--ink)">{p.id}</text>
          </g>
        ))}
        {layers.quiet && S.pausePoints.filter((p: any) => p.under60dba).map((p: any) => (
          <g key={'q' + p.id} aria-hidden="true"><rect x={p.x + 30} y={p.y + 4} width="36" height="36" rx="4" fill="var(--card)" stroke="var(--ink)" strokeWidth="3" /><text x={p.x + 48} y={p.y + 31} textAnchor="middle" fontSize="24" fontWeight="800" fill="var(--ink)">Q</text></g>
        ))}
      </svg>
    </div>
      <div className="mapctl">
        <button aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(2.5, z + 0.5))}><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="2" /></svg></button>
        <button aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(1, z - 0.5))}><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 6h10" stroke="currentColor" strokeWidth="2" /></svg></button>
        <button aria-label="Reset zoom" onClick={() => setZoom(zoom0)}><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3.2 4.2A5 5 0 1 1 2 7" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M2 1.5v3.2h3.2" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg></button>
      </div>
    </div>
  );
}
