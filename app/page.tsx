"use client";

import { useEffect, useState } from "react";
import BodeAnalyzer from "./bode-analyzer";
import MaterialList from "./course-materials/material-list";

const presets = [
  { name: "Fast", r: 1, c: 100 },
  { name: "Baseline", r: 4.7, c: 100 },
  { name: "Slow", r: 10, c: 220 },
];
const timeTicks = [0, 1, 2, 3, 4, 5];
const frequencyTicks = [-2, -1, 0, 1, 2];
const pulseDuration = 6000;
const pulseResponse = (unit: number) => unit < 0.5
  ? 1 - Math.exp(-10 * unit)
  : (1 - Math.exp(-5)) * Math.exp(-10 * (unit - 0.5));
const short = (value: number) => Number(value.toPrecision(3)).toString();

function Circuit({ voltage,r,c }: { voltage?: number;r:number;c:number }) {
  return (
    <svg className="schematic" viewBox="0 0 330 132" role="img" aria-label="RC low-pass circuit. The resistor connects input to output and the capacitor connects output to ground.">
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
        <circle cx="30" cy="54" r="4"/><path d="M34 54h56l8-10 10 20 10-20 10 20 10-20 10 20 8-10h140"/><circle cx="300" cy="54" r="4"/>
        <path d="M219 54v26m-15 0h30m-30 8h30m-15 0v22m-12 0h24m-19 6h14m-10 6h6"/>
      </g>
      {voltage !== undefined && <g stroke="#719132" strokeWidth="7" opacity={voltage} strokeLinecap="round"><path d="M204 80h30m-30 8h30"/></g>}
      <circle cx="219" cy="54" r="4" fill="currentColor"/>
      <g fill="currentColor" fontSize="14"><text x="23" y="33">Vin</text><text x="123" y="32">R {r} kΩ</text><text x="244" y="89">C {c} nF</text><text x="280" y="33">Vout</text></g>
    </svg>
  );
}

export default function Home() {
  const [r, setR] = useState(4.7);
  const [c, setC] = useState(100);
  const [view, setView] = useState<"step" | "frequency" | "pulse">("step");
  const [playback, setPlayback] = useState({ elapsed: 0, playing: false });
  const { elapsed, playing } = playback;
  const pulse = view === "pulse";
  const progress = elapsed / pulseDuration;
  const outputVoltage = pulseResponse(progress);
  const inputHigh = progress < 0.5;
  const timeView = view !== "frequency";

  useEffect(() => {
    if (!pulse || !playing) return;
    let frame: number;
    let previous: number | undefined;
    function animate(now: number) {
      const delta = previous === undefined ? 0 : now - previous;
      previous = now;
      setPlayback(current => {
        if (!current.playing) return current;
        const next = Math.min(current.elapsed + delta, pulseDuration);
        return { elapsed: next, playing: next < pulseDuration };
      });
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [pulse, playing]);

  function selectView(next: typeof view) {
    setView(next);
    setPlayback(current => ({ ...current, playing: false }));
  }

  function togglePlayback() {
    setPlayback(current => ({
      elapsed: current.elapsed === pulseDuration ? 0 : current.elapsed,
      playing: !current.playing,
    }));
  }

  const [answer, setAnswer] = useState<string | null>(null);
  const tau = r * c / 1000;
  const cutoff = 1 / (2 * Math.PI * tau / 1000);
  const step = view === "step";
  const x = (unit: number) => 53 + unit * 467;
  const y = (unit: number) => 183 - unit * 149;
  const response = (unit: number) => pulse ? pulseResponse(unit) : step
    ? 1 - Math.exp(-5 * unit)
    : 1 - 10 * Math.log10(1 + 10 ** (8 * unit - 4)) / 40.01;
  const path = Array.from({length: 101}, (_, i) => {
    const unit = i / 100;
    return `${i === 0 ? "M" : "L"}${x(unit).toFixed(2)},${y(response(unit)).toFixed(2)}`;
  }).join(" ");
  const marker = step ? 0.2 : 0.5;

  return (
    <>
      <main id="top" className="shell">
        <section className="hero" aria-labelledby="title">
          <div>
            <div className="eyebrow"><span className="dash"/> THE ELECTRICAL ENGINEERING FIELDBOOK</div>
            <h1 id="title">Circuit<span>Bench.</span></h1>
            <p className="intro">Fahad’s workbench for exploring circuits, predicting their behavior, and checking what the signals actually do.</p>
          </div>
          <div className="hero-circuit">
            <div className="spec"><span>FIG 01</span><span>RC LOW-PASS</span></div>
            <Circuit r={r} c={c} voltage={pulse ? outputVoltage : undefined} />
            <div className="spec fig-foot"><span>MAKERERE UNIVERSITY</span><span>EE / 01</span></div>
          </div>
        </section>

        <section className="preview-launcher" aria-labelledby="tools-title">
          <div className="eyebrow">OPEN YOUR WORKSPACE</div>
          <h2 id="tools-title">Choose your next experiment</h2>
          <nav className="preview-buttons" aria-label="Workbench tools">
            <a href="/circuit-lab">Circuit lab →</a><a href="/rlc-lab">RLC simulator →</a>
            <a href="#bode">Bode analyzer ↓</a><a href="/transforms">Transform analyzer →</a>
            <a href="/convolution">Convolution →</a><a href="/practice">Practice questions →</a>
            <a href="/multisim">Multisim guide →</a><a href="/study-notes">Study notes →</a>
            <a href="#course-materials">Course materials ↓</a>
          </nav>
        </section>
        <section id="course-materials" className="home-materials" aria-labelledby="materials-title">
          <div className="section-head"><div><p className="eyebrow">YOUR ORIGINAL DOCUMENTS</p><h2 id="materials-title">Course materials</h2></div><a href="/course-materials">Open bookshelf →</a></div>
          <p>Six Network Theory lecture documents and the ELE2122 Tutorial 3 questions and solutions. Each file has its own open and download buttons.</p>
          <MaterialList />
        </section>

        <section id="bench" aria-labelledby="bench-title">
          <div className="section-head"><div><div className="eyebrow"><span className="index">01</span> INTERACTIVE LAB</div><h2 id="bench-title">The circuit bench</h2></div><span className="section-aside">RC FILTER / IDEAL MODEL</span></div>
          <div className="bench">
            <div className="controls">
              <div className="micro">COMPONENTS</div>
              <label htmlFor="resistor">Resistance <output htmlFor="resistor">{r} <small>kΩ</small></output></label>
              <input id="resistor" type="range" min="1" max="20" step=".1" value={r} onChange={e => setR(Number(e.target.value))} aria-valuetext={`${r} kilohms`} />
              <div className="range"><span>1 kΩ</span><span>20 kΩ</span></div>
              <label htmlFor="capacitor">Capacitance <output htmlFor="capacitor">{c} <small>nF</small></output></label>
              <input id="capacitor" type="range" min="10" max="470" step="1" value={c} onChange={e => setC(Number(e.target.value))} aria-valuetext={`${c} nanofarads`} />
              <div className="range"><span>10 nF</span><span>470 nF</span></div>
              <div className="presets" aria-label="Component presets">
                {presets.map(p => <button type="button" key={p.name} aria-pressed={r === p.r && c === p.c} onClick={() => {setR(p.r); setC(p.c);}}>{p.name}</button>)}
              </div>
              <div className="readings">
                <div><span>TIME CONSTANT</span><strong>{short(tau)} <small>ms</small></strong></div>
                <div><span>CUTOFF</span><strong>{short(cutoff)} <small>Hz</small></strong></div>
              </div>
            </div>
            <div className="scope">
              <div className="scope-head">
                <div className="micro"><i/> SIGNAL VIEW</div>
                <div className="mode" role="group" aria-label="Signal view">
                  <button type="button" aria-pressed={step} onClick={() => selectView("step")}>Step response</button>
                  <button type="button" aria-pressed={!timeView} onClick={() => selectView("frequency")}>Bode plot</button>
                  <button type="button" aria-pressed={pulse} onClick={() => selectView("pulse")}>Pulse animation</button>
                </div>
              </div>
              <svg className="plot" viewBox="0 0 550 227" role="img" aria-label={pulse ? "A one volt input pulse lasting five time constants, with the capacitor charging and then discharging." : step ? `Capacitor voltage after a one volt step. It reaches 0.632 volts at ${short(tau)} milliseconds.` : `Low-pass gain in decibels. It is down about 3 decibels at ${short(cutoff)} hertz.`}>
                <defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#d9ff62" stopOpacity=".25"/><stop offset="1" stopColor="#d9ff62" stopOpacity=".015"/></linearGradient></defs>
                <text x="13" y="17">{timeView ? "V" : "dB"}</text>
                {[0, 1, 2, 3, 4].map(i => <g key={i}><line className="gridline" x1={x(0)} x2={x(1)} y1={y(i / 4)} y2={y(i / 4)}/><text x="42" y={y(i / 4) + 4} textAnchor="end">{timeView ? (i / 4).toFixed(2) : (i - 4) * 10}</text></g>)}
                {(timeView ? timeTicks : frequencyTicks).map((tick, i) => {
                  const unit = i / (timeView ? 5 : 4);
                  return <g key={tick}><line className="gridline" x1={x(unit)} x2={x(unit)} y1={y(0)} y2={y(1)}/><text x={x(unit)} y="201" textAnchor="middle">{short(timeView ? tick * tau * (pulse ? 2 : 1) : 10 ** tick * cutoff)}</text></g>;
                })}
                <path d={`${path} L${x(1)},${y(0)} L${x(0)},${y(0)} Z`} fill="url(#fill)"/>
                {pulse && <path className="pulse-input" d={`M${x(0)},${y(1)} H${x(0.5)} V${y(0)} H${x(1)}`}/>}
                <path className="trace" d={path}/>
                {pulse ? <>
                  <line className="pulse-cursor" x1={x(progress)} x2={x(progress)} y1={y(0)} y2={y(1)}/>
                  <circle className="point" cx={x(progress)} cy={y(outputVoltage)} r="5"/>
                </> : <>
                <line className="marker" x1={x(marker)} x2={x(marker)} y1={y(response(marker))} y2={y(0)}/>
                <circle className="point" cx={x(marker)} cy={y(response(marker))} r="4.5"/>
                <text className="marker-label" x={x(marker) + 10} y={y(response(marker)) + (step ? 20 : 25)}>{step ? "τ / 63.2%" : "fc / −3 dB"}</text>
                </>}
                <text x="520" y="221" textAnchor="end">{timeView ? "TIME (ms)" : "FREQUENCY (Hz, LOG)"}</text>
              </svg>
              {pulse && <div className="playback">
                <div className="play-buttons">
                  <button type="button" onClick={togglePlayback}>{playing ? "Pause" : elapsed === pulseDuration ? "Replay" : "Play"}</button>
                  <button type="button" onClick={() => setPlayback({ elapsed: 0, playing: false })}>Reset</button>
                </div>
                <div className="pulse-readings">
                  <span>{inputHigh ? "Charging" : "Discharging"}</span>
                  <span className="input-key">V<sub>in</sub> {inputHigh ? "1" : "0"} V</span>
                  <span className="output-key">V<sub>out</sub> {outputVoltage.toFixed(2)} V</span>
                  <span>{(progress * 10 * tau).toFixed(3)} ms</span>
                </div>
              </div>}
              <p className="scope-note">{pulse ? "When the input drops to 0 V, the capacitor discharges through the resistor." : step ? "After one time constant, the capacitor reaches 63.2% of the final voltage." : "At cutoff, the output amplitude is about 70.7% of the input amplitude."}</p>
              <p className="scope-scale">{pulse ? "The animation stretches 10 time constants into six seconds. The axis shows circuit time." : "The horizontal axis rescales as R and C change. Compare the tick labels."}</p>
            </div>
          </div>
        </section>

        <BodeAnalyzer />

        <section id="notes" aria-labelledby="notes-title">
          <div className="section-head"><div><div className="eyebrow"><span className="index">03</span> FROM THEORY TO SIMULATION</div><h2 id="notes-title">Field notes</h2></div><span className="section-aside">PREDICT / TEST / EXPLAIN</span></div>
          <div className="notes">
            <article><div className="micro">01 / DERIVE</div><h3>Start with the current.</h3><p>The current through the resistor also charges the capacitor. Equate (V<sub>in</sub> − V<sub>out</sub>)/R with C·dV<sub>out</sub>/dt. The resulting equation gives the time constant τ = RC.</p></article>
            <article><div className="micro">02 / SIMULATE</div><h3>Try it in Multisim.</h3><p>Build the circuit above with the baseline values. Apply a 0-to-1 V input step and plot V<sub>out</sub> in a transient analysis. Measure when the trace reaches 0.632 V and compare with 0.470 ms after the step.</p></article>
            <article className="challenge"><div className="micro">03 / PREDICT</div><h3>Double R. What happens?</h3><p>Keep C fixed. Predict how the cutoff frequency changes, then try it on the bench.</p><div className="choices">{["Halves", "Doubles", "Stays fixed"].map(choice => <button type="button" key={choice} aria-pressed={answer === choice} onClick={() => setAnswer(choice)}>{choice}</button>)}</div><div className="feedback" role="status">{answer && (answer === "Halves" ? "Correct. Cutoff is inversely proportional to R." : "Try again. Use f꜀ = 1 / (2πRC).")}</div></article>
          </div>
        </section>
      </main>
      <footer className="shell footer"><span>CircuitBench.</span><span>FAHAD’S ELECTRICAL ENGINEERING FIELDBOOK</span><a href="#top">Back to top ↑</a></footer>
    </>
  );
}
