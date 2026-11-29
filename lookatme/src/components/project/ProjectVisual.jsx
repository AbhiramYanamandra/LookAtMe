/**
 * Small animated illustrations for projects that have no screenshot, one per
 * kind of work. Pure SVG + CSS (animations live in src/styles/work.css), so
 * they cost no JavaScript. They are decorative (aria-hidden) and paused until
 * their card is near the viewport. Each shows only what the project's
 * write-up supports.
 */
import { DETECTIONS, detectionSrc } from "@/lib/pest-detections";
import { PipelineCard } from "./PipelineDiagram";
import { HogConveyor } from "./HogConveyor";
import { NavMapCard } from "./NavMapCard";
import { ClapCard } from "./ClapCard";
import { WyaCard } from "./WyaCard";
import { ErdCard } from "./ErdCard";

const VB = "0 0 240 150";

/**
 * Real test-set photos with RT-DETR's actual predicted boxes, two sets of
 * three that alternate. The last tile is a genuine miss: a beetle the model
 * called an earwig.
 */
const DETECT_SETS = [
  ["ants", "caterpillar", "weevil"],
  ["snail", "grasshopper", "beetle"],
];
const TILE = 74;

function Detect() {
  const byId = Object.fromEntries(DETECTIONS.map((d) => [d.id, d]));
  return (
    <svg viewBox="0 0 240 96" className="pv pv-detect">
      {DETECT_SETS.map((set, s) => (
        <g key={s} className={`pv-dt-set pv-dt-set${s}`}>
          {set.map((id, i) => {
            const d = byId[id];
            const x = i * (TILE + 9);
            const wrong = d.pred[0].label !== d.truth;
            return (
              <g key={id} transform={`translate(${x} 2)`} style={{ "--i": i + s * 10 }}>
                <image href={detectionSrc(id, true)} width={TILE} height={TILE} preserveAspectRatio="xMidYMid slice" />
                <rect className="pv-dt-frame" width={TILE} height={TILE} />
                {d.pred.map(({ label, box: [x0, y0, x1, y1] }, k) => (
                  <g key={k} className={wrong ? "pv-dt-box pv-dt-wrong" : "pv-dt-box"} style={{ "--k": k }}>
                    <rect pathLength="1" x={x0 * TILE} y={y0 * TILE} width={(x1 - x0) * TILE} height={(y1 - y0) * TILE} />
                    <rect className="pv-dt-tag" x={x0 * TILE} y={Math.max(0, y0 * TILE - 7)} width={label.length * 3.4 + 4} height="7" />
                    <text x={x0 * TILE + 2} y={Math.max(0, y0 * TILE - 7) + 5.3}>
                      {label}
                    </text>
                  </g>
                ))}
                <text className={wrong ? "pv-dt-cap pv-dt-cap-wrong" : "pv-dt-cap"} x={TILE / 2} y={TILE + 10} textAnchor="middle">
                  {wrong ? `actually a ${d.truth.toLowerCase().replace(/s$/, "")}` : d.pred.length > 1 ? `${d.pred.length} found` : `IoU ${d.pred[0].iou.toFixed(2)}`}
                </text>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

/** A 10 · 10 · 12-bit virtual address walked through a two-level page table. */
function PageTable() {
  const segments = [
    { x: 20, w: 60, label: "dir · 10", value: "0x001", step: 1 },
    { x: 80, w: 60, label: "table · 10", value: "0x003", step: 2 },
    { x: 140, w: 80, label: "offset · 12", value: "0xA7C", step: 3 },
  ];
  const columns = [
    { x: 20, label: "pgdir", hit: 1, step: 1 },
    { x: 100, label: "pgtable", hit: 3, step: 2 },
  ];
  return (
    <svg viewBox={VB} className="pv pv-pagetable">
      {segments.map((seg) => (
        <g key={seg.label}>
          <text className="pv-pt-label" x={seg.x + seg.w / 2} y="9" textAnchor="middle">
            {seg.label}
          </text>
          <rect className="pv-pt-cell" x={seg.x} y="13" width={seg.w} height="16" />
          <rect className={`pv-pt-hl pv-pt-s${seg.step}`} x={seg.x} y="13" width={seg.w} height="16" />
          <text x={seg.x + seg.w / 2} y="24" textAnchor="middle">
            {seg.value}
          </text>
        </g>
      ))}
      {columns.map((col) => (
        <g key={col.label}>
          {Array.from({ length: 6 }, (_, row) => (
            <rect key={row} className="pv-pt-cell" x={col.x} y={50 + row * 12} width="40" height="12" />
          ))}
          <rect className={`pv-pt-row pv-pt-s${col.step}`} x={col.x} y={50 + col.hit * 12} width="40" height="12" />
          <text className="pv-pt-label" x={col.x + 20} y="134" textAnchor="middle">
            {col.label}
          </text>
        </g>
      ))}
      <rect className="pv-pt-cell" x="176" y="50" width="44" height="72" />
      <rect className="pv-pt-row pv-pt-s4" x="176" y="95" width="44" height="4" />
      <text className="pv-pt-label" x="198" y="134" textAnchor="middle">
        frame
      </text>
      <path className="pv-pt-link pv-pt-d1" d="M60 68 C80 68, 80 52, 100 52" />
      <path className="pv-pt-link pv-pt-d2" d="M140 92 C158 92, 158 70, 176 70" />
      <path className="pv-pt-link pv-pt-d3" d="M196 29 V95" />
      <text className="pv-pt-tlb pv-pt-s5" x="120" y="146" textAnchor="middle">
        TLB ← EntryLo
      </text>
    </svg>
  );
}

const VISUALS = { clap: ClapCard, dataflow: HogConveyor, detect: Detect, erd: ErdCard, navmap: NavMapCard, pagetable: PageTable, stages: PipelineCard, rsvp: WyaCard };

export const GENERATED_VISUALS = Object.keys(VISUALS);

export function ProjectVisual({ kind }) {
  const Visual = VISUALS[kind];
  return Visual ? <Visual /> : null;
}
