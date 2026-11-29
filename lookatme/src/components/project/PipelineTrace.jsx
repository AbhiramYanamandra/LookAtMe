"use client";

import { useEffect, useRef, useState } from "react";
import { SCENARIOS, STAGES } from "@/lib/pipeline-trace";

const hex = (n) => `0x${n.toString(16).toUpperCase()}`;
const KEY = 0x8ae2;

/*
 * The ballot-counting core's datapath, drawn like the textbook figure, in a
 * 1000 × 540 viewBox: five stage bands, the four pipeline registers, the
 * blocks each stage uses, and the record + tag bus that rides through every
 * register with its instruction.
 */
const BANDS = {
  IF: { x: 16, w: 186 },
  ID: { x: 222, w: 190 },
  EX: { x: 430, w: 162 },
  MEM: { x: 612, w: 230 },
  WB: { x: 862, w: 122 },
};
const REGS = [
  { x: 205, label: "IF/ID", after: "ID" },
  { x: 415, label: "ID/EX", after: "EX" },
  { x: 595, label: "EX/MEM", after: "MEM" },
  { x: 845, label: "MEM/WB", after: "WB" },
];

// Every wire, by the stage that drives it. `use` says which instructions
// light it: "all", "tally" (SEC, BNE and WRITE), one opcode, or "reg" for
// register-to-register paths these traces never exercise.
const WIRES = [
  { id: "pc-im", stage: "IF", use: "all", d: "M80 270 H100" },
  { id: "pc-add", stage: "IF", use: "all", d: "M60 230 V102 H100" },
  { id: "add-pc", stage: "IF", use: "all", d: "M150 110 H186 V40 H24 V270 H40" },
  { id: "im-ifid", stage: "IF", use: "all", d: "M185 270 H205" },
  { id: "rec-ifid", stage: "IF", use: "all", d: "M92 440 H205" },
  { id: "ifid-ctrl", stage: "ID", use: "all", d: "M215 270 H232 V100 H256" },
  { id: "ifid-rf", stage: "ID", use: "reg", d: "M232 270 H245" },
  { id: "ifid-sx", stage: "ID", use: "reg", d: "M232 270 V395 H275" },
  { id: "rf-idex", stage: "ID", use: "reg", d: "M365 250 H415 M365 310 H415" },
  { id: "sx-idex", stage: "ID", use: "reg", d: "M335 395 H415" },
  { id: "ctrl-idex", stage: "ID", use: "all", d: "M324 100 H415" },
  { id: "rec-id", stage: "ID", use: "all", d: "M215 440 H415" },
  { id: "ex-alu", stage: "EX", use: "reg", d: "M425 250 H490 M425 310 H455 M473 295 H490 M560 265 H595" },
  { id: "ex-pass", stage: "EX", use: "tally", d: "M425 440 H595" },
  { id: "ex-ctrl", stage: "EX", use: "all", d: "M425 100 H595" },
  { id: "key-in", stage: "MEM", use: "SEC", d: "M605 90 H625" },
  { id: "dec-in", stage: "MEM", use: "BNE", d: "M605 440 H612 V170 H625" },
  { id: "key-dec", stage: "MEM", use: "BNE", d: "M670 110 V140" },
  { id: "tag-cmp", stage: "MEM", use: "BNE", d: "M605 470 H790 V192" },
  { id: "tally-in", stage: "MEM", use: "WRITE", d: "M605 440 H612 V330 H705" },
  { id: "tally-out", stage: "MEM", use: "WRITE", d: "M825 330 H845" },
  { id: "memwb-wb", stage: "WB", use: "tally", d: "M855 290 H900" },
  { id: "wb-rf", stage: "WB", use: "reg", d: "M922 290 H952 V526 H232 V330 H245" },
];
// Drawn separately: the decoder's tag into the comparator (lit by the check)
// and the flush back to IF/ID (lit when it fires).
const CHECK_WIRE = "M735 170 H768";
const FLUSH_WIRE = "M790 148 V34 H210 V50";

// Each block: what it is, shown when a visitor taps it.
const BLOCKS = {
  pc: { name: "Program counter", text: "Holds the address of the next instruction and steps forward each clock." },
  adder: { name: "PC + 1 adder", text: "Works out the next instruction's address." },
  im: { name: "Instruction memory", text: "Holds the opcode stream. Each record is sent as SEC, BNE, WRITE back to back." },
  rec: { name: "Record input", text: "The record (vote count, district, candidate), its tag and the secret key enter here and are latched into IF/ID with their instruction." },
  ctrl: { name: "Control unit", text: "Decodes the opcode into sec_enable, bne_enable and a two-bit tally-memory mode." },
  hazard: { name: "Hazard detection", text: "Stalls the pipeline when a register value isn't ready yet. Kept from the base core; tally instructions don't need it." },
  rf: { name: "Register file", text: "General registers for ordinary instructions. The tally instructions don't read or write it." },
  sx: { name: "Sign extend", text: "Widens immediates for ordinary instructions." },
  alu: { name: "ALU", text: "Arithmetic for ordinary instructions. Tally instructions pass straight through EX." },
  fwd: { name: "Forwarding unit", text: "Routes results from MEM and WB back into EX so dependent instructions don't wait." },
  key: { name: "Secret-key register", text: "Loads the shared secret key when SEC reaches MEM." },
  dec: { name: "Tag decoder", text: "Combinational: splits the record into blocks, then flips, swaps, shifts and XORs them under the key to regenerate the tag." },
  cmp: { name: "Tag comparator", text: "Checks the regenerated tag against the one that arrived with the record. A mismatch raises sig_flush." },
  tally: { name: "Tally memory", text: "Adds the vote to three cells on one clock edge: the candidate in the district, the candidate's total, and the district's total." },
  gate: { name: "The fix", text: "One line of VHDL: forces tally memory's mode to idle in the same cycle the tag check fails, so a tampered vote is dropped." },
  wb: { name: "Write-back mux", text: "Chooses what to write back to the register file. Tally instructions retire in MEM, so nothing is written." },
};

const CONTROL = { SEC: "sec_enable", BNE: "bne_enable", WRITE: "mode: add" };

function lit(wire, cycle) {
  const op = cycle.stages[wire.stage];
  if (!op || wire.use === "reg") return null;
  if (wire.use === "all" || wire.use === "tally" || wire.use === op) return op;
  return null;
}

function Block({ id, selected, on, onPick, children, label, lx, ly }) {
  return (
    <g
      className="dp-block"
      data-on={on || undefined}
      data-selected={selected === id || undefined}
      role="button"
      tabIndex={0}
      aria-label={BLOCKS[id].name}
      aria-pressed={selected === id}
      onClick={() => onPick(id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onPick(id);
        }
      }}
    >
      {children}
      {label && (
        <text className="dp-label" x={lx} y={ly} textAnchor="middle">
          {label}
        </text>
      )}
    </g>
  );
}

/**
 * The simulated core, drawn as its datapath and stepped one clock at a time,
 * for a valid record, a tampered one, and the tampered one with the fix. Each
 * cycle lights the wires every instruction is using, in that instruction's
 * colour, and labels the blocks with the values the simulation recorded.
 * Every value comes from the trace in src/lib/pipeline-trace.js.
 */
export function PipelineTrace() {
  const [sid, setSid] = useState("valid");
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState(null);
  const scroller = useRef(null);
  const scenario = SCENARIOS.find((s) => s.id === sid);
  const last = scenario.cycles.length - 1;
  const cycle = scenario.cycles[i];
  const after = cycle.tally + (cycle.write ? 1 : 0);
  const fixed = sid === "fixed";

  useEffect(() => {
    if (!playing) return undefined;
    if (i >= last) {
      setPlaying(false);
      return undefined;
    }
    const t = setTimeout(() => setI((n) => n + 1), 1600);
    return () => clearTimeout(t);
  }, [playing, i, last]);

  // When the datapath is wider than the screen (phones), keep the stage
  // where things are happening in view: MEM while it's busy, otherwise the
  // furthest-along instruction.
  useEffect(() => {
    const el = scroller.current;
    if (!el || el.scrollWidth <= el.clientWidth + 1) return;
    const c = scenario.cycles[i];
    const focus = c.stages.MEM || c.flush ? "MEM" : [...STAGES].reverse().find((s) => c.stages[s]) ?? "IF";
    const scale = el.scrollWidth / 1000;
    const centre = (BANDS[focus].x + BANDS[focus].w / 2) * scale;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: centre - el.clientWidth / 2, behavior: reduce ? "auto" : "smooth" });
  }, [i, scenario]);

  const pick = (id) => {
    setSid(id);
    setI(0);
    setPlaying(false);
  };

  const at = (op) => STAGES.find((s) => cycle.stages[s] === op) ?? null;
  const mem = cycle.stages.MEM;
  // The key register loads on the edge that ends SEC's MEM cycle.
  const secMem = scenario.cycles.findIndex((c) => c.stages.MEM === "SEC");
  const keyLoading = i === secMem;
  const keyLoaded = i > secMem;
  const mismatch = cycle.cmp && cycle.latched !== cycle.decoded;
  const dropped = fixed && mem === "WRITE" && cycle.flush;
  const tagShown = mem === "BNE" || cycle.cmp;
  const block = selected && BLOCKS[selected];

  return (
    <figure className="cs-figure pt" data-reveal>
      <div className="pt-bar">
        <div className="dg-toggle" role="group" aria-label="Record">
          {SCENARIOS.map((s) => (
            <button key={s.id} type="button" aria-pressed={sid === s.id} onClick={() => pick(s.id)}>
              {s.label}
            </button>
          ))}
        </div>
        <span className="al-mono">tag in {hex(scenario.cycles[0].tagIn)}</span>
      </div>
      <p className="pt-summary">{scenario.summary}</p>

      <div className="dp-scroll" ref={scroller}>
        <svg
          viewBox="0 0 1000 540"
          className="dp-svg"
          role="img"
          aria-label={`Cycle ${i + 1} of ${last + 1}: ${STAGES.map((s) => `${s} ${cycle.stages[s] ?? "empty"}`).join(", ")}.`}
        >
          <defs>
            <filter id="dp-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Stage bands, each headed by the instruction in it this cycle. */}
          {STAGES.map((s) => {
            const op = cycle.stages[s];
            return (
              <g key={s}>
                <rect className="dp-band" data-op={op ?? undefined} x={BANDS[s].x} y="10" width={BANDS[s].w} height="524" rx="10" />
                <text className="dp-stage" x={BANDS[s].x + 12} y="34">
                  {s}
                </text>
                {op && (
                  <g className="dp-chip" data-op={op}>
                    <rect x={BANDS[s].x + BANDS[s].w - 78} y="18" width="66" height="24" rx="12" />
                    <text x={BANDS[s].x + BANDS[s].w - 45} y="35" textAnchor="middle">
                      {op}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Wires: dim underneath, lit and flowing when in use. */}
          {WIRES.map((w) => (
            <path key={w.id} className="dp-wire" data-reg={w.use === "reg" || undefined} d={w.d} />
          ))}
          <path className="dp-wire" d={CHECK_WIRE} />
          <path className="dp-wire dp-wire-flush" d={FLUSH_WIRE} />
          {WIRES.map((w) => {
            const op = lit(w, cycle);
            if (!op) return null;
            // With the fix, a failed check stops the write at the gate.
            const d = w.id === "tally-in" && dropped ? "M605 440 H612 V330 H640" : w.id === "tally-out" && dropped ? null : w.d;
            return d && <path key={`lit-${w.id}`} className="dp-lit" data-op={op} d={d} />;
          })}
          {cycle.cmp && <path className="dp-lit" data-op={mismatch ? "bad" : "BNE"} d={CHECK_WIRE} />}
          {cycle.flush && <path className="dp-lit" data-op="bad" d={FLUSH_WIRE} />}

          {/* Pipeline registers: they flash as an instruction latches in. */}
          {REGS.map((r) => (
            <g key={r.label}>
              <rect className="dp-reg" data-latch={cycle.stages[r.after] ? "" : undefined} x={r.x} y="50" width="10" height="450" rx="3" />
              <text className="dp-reg-label" x={r.x + 5} y="516" textAnchor="middle">
                {r.label}
              </text>
            </g>
          ))}

          {/* IF */}
          <Block id="pc" selected={selected} onPick={setSelected} on={!!cycle.stages.IF} label="PC" lx={60} ly={275}>
            <rect x="40" y="230" width="40" height="80" rx="6" />
          </Block>
          <Block id="adder" selected={selected} onPick={setSelected} on={!!cycle.stages.IF} label="+1" lx={128} ly={115}>
            <polygon points="100,80 150,95 150,125 100,140 100,118 108,110 100,102" />
          </Block>
          <Block id="im" selected={selected} onPick={setSelected} on={!!cycle.stages.IF} label="Instr mem" lx={142} ly={275}>
            <rect x="100" y="210" width="85" height="120" rx="6" />
          </Block>
          <Block id="rec" selected={selected} onPick={setSelected} on={!!cycle.stages.IF} label="record in" lx={56} ly={445}>
            <rect x="20" y="420" width="72" height="40" rx="20" />
          </Block>

          {/* ID */}
          <Block id="ctrl" selected={selected} onPick={setSelected} on={!!cycle.stages.ID} label="Control" lx={290} ly={105}>
            <ellipse cx="290" cy="100" rx="34" ry="26" />
          </Block>
          <Block id="hazard" selected={selected} onPick={setSelected} label="Hazard" lx={374} ly={104}>
            <rect x="345" y="82" width="58" height="34" rx="6" />
          </Block>
          <Block id="rf" selected={selected} onPick={setSelected} label="Registers" lx={305} ly={280}>
            <rect x="245" y="200" width="120" height="150" rx="6" />
          </Block>
          <Block id="sx" selected={selected} onPick={setSelected} label="Sign ext" lx={305} ly={400}>
            <ellipse cx="305" cy="395" rx="30" ry="20" />
          </Block>

          {/* EX */}
          <Block id="alu" selected={selected} onPick={setSelected} label="ALU" lx={528} ly={270}>
            <polygon points="490,200 560,230 560,300 490,330 490,282 502,265 490,248" />
          </Block>
          <rect className="dp-mux" x="455" y="260" width="18" height="70" rx="9" />
          <Block id="fwd" selected={selected} onPick={setSelected} label="Forwarding" lx={510} ly={402}>
            <rect x="470" y="380" width="80" height="36" rx="6" />
          </Block>

          {/* MEM */}
          <Block id="key" selected={selected} onPick={setSelected} on={mem === "SEC" || keyLoaded} label="Key reg" lx={670} ly={84}>
            <rect x="625" y="70" width="90" height="40" rx="6" />
          </Block>
          <Block id="dec" selected={selected} onPick={setSelected} on={mem === "BNE" || cycle.cmp} label="Tag decoder" lx={680} ly={166}>
            <rect x="625" y="140" width="110" height="60" rx="6" />
          </Block>
          <Block id="cmp" selected={selected} onPick={setSelected} on={cycle.cmp} label="=?" lx={790} ly={177}>
            <circle className="dp-cmp" data-state={cycle.cmp ? (mismatch ? "bad" : "ok") : undefined} cx="790" cy="170" r="22" />
          </Block>
          <Block id="tally" selected={selected} onPick={setSelected} on={mem === "WRITE"} label="Tally memory" lx={765} ly={282}>
            <rect className="dp-tally" data-flash={cycle.write || undefined} x="705" y="260" width="120" height="140" rx="6" />
          </Block>
          {fixed && (
            <Block id="gate" selected={selected} onPick={setSelected} on={dropped} label="gate" lx={663} ly={334}>
              <rect className="dp-gate" data-shut={dropped || undefined} x="640" y="312" width="46" height="36" rx="6" />
            </Block>
          )}

          {/* WB */}
          <Block id="wb" selected={selected} onPick={setSelected} on={!!cycle.stages.WB} label="WB" lx={911} ly={295}>
            <rect x="900" y="250" width="22" height="80" rx="11" />
          </Block>

          {/* Values from the simulation, pinned to the blocks that hold them. */}
          {cycle.stages.IF && <Callout x={142} y={192} op={cycle.stages.IF} text={`fetch ${cycle.stages.IF}`} />}
          {cycle.stages.ID && <Callout x={290} y={150} op={cycle.stages.ID} text={CONTROL[cycle.stages.ID]} />}
          {cycle.stages.EX && <Callout x={510} y={460} op={cycle.stages.EX} text="passes through" />}
          <text className="dp-value" x="670" y="102" textAnchor="middle">
            {keyLoading ? `← ${hex(KEY)}` : keyLoaded ? hex(KEY) : "—"}
          </text>
          <text className="dp-value" x="680" y="188" textAnchor="middle">
            tag {hex(cycle.decoded)}
          </text>
          {tagShown && (
            <text className="dp-value dp-value-sm" x="700" y="462" textAnchor="middle">
              tag in {hex(cycle.cmp ? cycle.latched : cycle.tagIn)}
            </text>
          )}
          {cycle.cmp && (
            <Callout
              x={790}
              y={226}
              op={mismatch ? "bad" : "ok"}
              text={mismatch ? `${hex(cycle.latched).slice(2)} ≠ ${hex(cycle.decoded).slice(2)}` : `${hex(cycle.latched).slice(2)} = ${hex(cycle.decoded).slice(2)} ✓`}
            />
          )}
          <text className="dp-count" x="765" y="352" textAnchor="middle">
            {cycle.write ? `${cycle.tally} → ${after}` : cycle.tally}
          </text>
          <text className="dp-value dp-value-sm" x="765" y="384" textAnchor="middle">
            {dropped ? "write dropped" : "candidate 1"}
          </text>
          {cycle.flush && (
            <Callout x={700} y={54} op="bad" text={fixed ? "sig_flush → IF/ID, mode → idle" : "sig_flush → IF/ID (empty)"} />
          )}
        </svg>
      </div>
      <p className="dp-hint" aria-hidden="true">
        Swipe the diagram to see every stage
      </p>

      <div className="pt-controls">
        <button type="button" onClick={() => setI((n) => Math.max(0, n - 1))} disabled={i === 0} aria-label="Previous cycle">
          ←
        </button>
        <button type="button" className="pt-play" onClick={() => (i >= last ? (setI(0), setPlaying(true)) : setPlaying((p) => !p))}>
          {playing ? "Pause" : i >= last ? "Replay" : "Play"}
        </button>
        <button type="button" onClick={() => setI((n) => Math.min(last, n + 1))} disabled={i === last} aria-label="Next cycle">
          →
        </button>
        <ol className="pt-dots" aria-label="Cycle">
          {scenario.cycles.map((_, n) => (
            <li key={n}>
              <button type="button" aria-current={n === i ? "step" : undefined} onClick={() => setI(n)}>
                {n + 1}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="pt-readout">
        <div>
          <p className="pt-note" aria-live="polite">
            <b>Cycle {i + 1}.</b> {scenario.notes[i]}
          </p>
          <p className="dp-info" aria-live="polite">
            {block ? (
              <>
                <b>{block.name}.</b> {block.text}
              </>
            ) : (
              "Tap any block in the datapath to see what it does."
            )}
          </p>
        </div>
        <dl>
          <div>
            <dt>SEC</dt>
            <dd>{at("SEC") ?? "—"}</dd>
          </div>
          <div>
            <dt>BNE</dt>
            <dd>{at("BNE") ?? "—"}</dd>
          </div>
          <div>
            <dt>WRITE</dt>
            <dd>{at("WRITE") ?? "—"}</dd>
          </div>
          <div>
            <dt>sig_flush</dt>
            <dd data-hot={cycle.flush ? "" : undefined}>{cycle.flush ? "1" : "0"}</dd>
          </div>
        </dl>
      </div>
      <figcaption className="cs-figcaption">
        <span>Re-simulated from the submitted VHDL: which instruction is in each stage, the key, both tags, the flush and the tally are signals sampled from the core each clock. The fix is a one-line change tested the same way.</span>
        <span className="al-mono">Simulation</span>
      </figcaption>
    </figure>
  );
}

function Callout({ x, y, op, text }) {
  const w = Math.max(70, text.length * 8.4 + 22);
  return (
    <g className="dp-callout" data-op={op}>
      <rect x={x - w / 2} y={y - 15} width={w} height="26" rx="13" />
      <text x={x} y={y + 3} textAnchor="middle">
        {text}
      </text>
    </g>
  );
}
