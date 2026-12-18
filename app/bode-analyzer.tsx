"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { divide, parseTransfer, type Transfer } from "../lib/bode";
import { bodeFactors, contribution, corners, type BodeFactor, type BodeField } from "../lib/bode-asymptotes";

import { exactAt, exactSamples, expressionText, type Analysis } from "../lib/analysis";
import { AnalysisSteps, PoleZeroMap } from "./analysis-details";
import { MathNumber, Polynomial } from "./math-display";
import SavedExamples from "./saved-examples";
import { factorColor as color } from "../lib/plot-style";
import ExportControls from "./export-controls";

const page35 = "50s/((s+4)(s+10)^2)";
const lecture = "5(s+2)(s+20)/(s+10)";
const minFrequency = 0.01;
const maxFrequency = 10000;
const probeSteps = 600;
const digits = (value: number) => Number(value.toPrecision(5)).toString();
type Mode = "derive" | "direct";
type Source = "signals" | "equation";
type PlotResult = Analysis;

function calculate(mode: Mode, source: Source, first: string, second: string): PlotResult {
  const parse = (value: string, label: string) => {
    try { return parseTransfer(value); }
    catch (error) { throw new Error(`${label} · ${(error as Error).message}`); }
  };
  const a = parse(first, mode === "direct" ? "H(s)" : source === "signals" ? "X(s)" : "A(s)");
  const b = mode === "derive" ? parse(second, source === "signals" ? "Y(s)" : "B(s)") : null;
  if (b && source === "equation" && (a.denominator.length > 1 || b.denominator.length > 1)) {
    throw new Error("Use polynomials for A(s) and B(s) in the differential equation.");
  }
  const transfer = b ? divide(b, a) : a;
  const commonOrigin = Math.min(
    transfer.numerator.findIndex(value => value !== 0),
    transfer.denominator.findIndex(value => value !== 0),
  );
  if (commonOrigin > 0) {
    transfer.numerator = transfer.numerator.slice(commonOrigin);
    transfer.denominator = transfer.denominator.slice(commonOrigin);
  }
  return {
    ...transfer,
    factors: bodeFactors(transfer),
    method: mode === "direct" ? "Direct entry" : source === "signals" ? "From the input and output transforms" : "From the differential equation with zero initial conditions",
  };
}

function FactorLabel({ factor }: { factor: BodeFactor }) {
  const count = Math.abs(factor.order);
  if (factor.kind === "gain") return <>Constant gain <math><mi>K</mi></math> ({digits(factor.gainDb!)} dB)</>;
  if (factor.kind === "pair") return <>Complex {factor.order > 0 ? "zero" : "pole"} pair{count > 1 ? ` × ${count}` : ""} <math><msub><mi>ω</mi><mi>n</mi></msub><mo>=</mo><MathNumber value={factor.corner}/></math></>;
  const base = factor.kind === "origin"
    ? <mrow><mi>j</mi><mi>ω</mi></mrow>
    : <mrow><mo>(</mo><mn>1</mn><mo>{factor.sense < 0 ? "−" : "+"}</mo><mfrac><mrow><mi>j</mi><mi>ω</mi></mrow><MathNumber value={factor.corner}/></mfrac><mo>)</mo></mrow>;
  const expression = count > 1 ? <msup>{base}<mn>{count}</mn></msup> : base;
  return <>{factor.kind === "origin" ? "At origin" : factor.order > 0 ? "Zero" : "Pole"} <math>{factor.order < 0 ? <mfrac><mn>1</mn>{expression}</mfrac> : expression}</math></>;
}

function verticalTicks(minimum: number, maximum: number, phase: boolean) {
  if (phase) {
    const step = 45 * Math.max(1, Math.ceil((maximum - minimum) / 225));
    const first = Math.floor(minimum / step + 1e-10);
    const last = Math.ceil(maximum / step - 1e-10);
    if (first === last) return [(first - 1) * step, first * step, (first + 1) * step];
    return Array.from({ length: last - first + 1 }, (_, i) => (first + i) * step);
  }
  const raw = (maximum - minimum) / 5;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].find(value => value * power >= raw) ?? 10) * power;
  const first = Math.floor(minimum / step);
  const last = Math.ceil(maximum / step);
  return Array.from({ length: last - first + 1 }, (_, i) => (first + i) * step);
}

const frequencyAt = (step: number) => minFrequency * (maxFrequency / minFrequency) ** (step / probeSteps);
const firstDecade = Math.log10(minFrequency);
const decadeCount = Math.log10(maxFrequency) - firstDecade;
const x = (omega: number) => 58 + 565 * (Math.log10(omega) - firstDecade) / decadeCount;
const grid = Array.from({ length: decadeCount }, (_, i) => Array.from({ length: 9 }, (_, j) => ({ frequency: (j + 1) * 10 ** (i + firstDecade), major: j === 0 }))).flat();
const ticksX = [...grid.filter(line => line.major).map(line => line.frequency), maxFrequency];

function Plot({ result, field, omega, visible, overlay }: { result: PlotResult; field: BodeField; omega: number; visible: boolean[]; overlay: boolean }) {
  const isGain = field === "magnitude";
  const exact = useMemo(()=>overlay ? exactSamples(result) : [],[result,overlay]);
  const geometry = useMemo(() => {
    const frequencies = [...new Set([minFrequency, maxFrequency, ...result.factors.flatMap(factor => corners(factor, field))
      .filter(frequency => frequency > minFrequency && frequency < maxFrequency)
      .map(frequency => Number(frequency.toPrecision(10)))])].sort((a, b) => a - b);
    const contributions = result.factors.map(factor => frequencies.map(frequency => contribution(factor, field, frequency)));
    const total = frequencies.map((_, i) => contributions.reduce((sum, values) => sum + values[i], 0));
    const values = [0, ...total, ...contributions.filter((_, i) => visible[i] !== false).flat(), ...exact.flatMap(point=>point[field]===null?[]:[point[field]!])];
    const lowest = Math.min(...values);
    const highest = Math.max(...values);
    const padding = isGain ? Math.max((highest - lowest) * 0.06, 1) : 0;
    const ticks = verticalTicks(lowest - padding, highest + padding, !isGain);
    const bottom = ticks[0];
    const top = ticks[ticks.length - 1];
    const y = (value: number) => 163 - 138 * (value - bottom) / (top - bottom);
    const path = (values: number[]) => frequencies.map((frequency, i) => `${i ? "L" : "M"}${x(frequency).toFixed(2)},${y(values[i]).toFixed(2)}`).join(" ");
    return { y, ticks, contributions, total, frequencies, path };
  }, [result, field, isGain, visible, exact]);
  const { y, ticks, contributions, total, frequencies, path } = geometry;
  const combined = result.factors.reduce((sum, factor) => sum + contribution(factor, field, omega), 0);
  let drawing = false;
  const exactPath = exact.map(point=>{
    const value=point[field];
    if(value===null){drawing=false;return "";}
    const command=drawing?"L":"M";drawing=true;
    return `${command}${x(point.omega).toFixed(2)},${y(value).toFixed(2)}`;
  }).join(" ");
  const title = isGain ? "Magnitude (dB)" : "Phase (degrees)";

  return (
    <figure className="bode-plot">
      <figcaption><strong>{title}</strong><span>Straight-line approximation</span></figcaption>
      <svg viewBox="0 0 650 205" role="img" aria-label={`${title}. Solid red combined approximation and dotted individual contributions.`}>
        {grid.map(line => <line key={line.frequency} className={line.major ? "bode-grid major" : "bode-grid"} x1={x(line.frequency)} x2={x(line.frequency)} y1="25" y2="163"/>)}
        {ticks.map(tick => <g key={tick}><line className={tick === 0 ? "bode-axis" : "bode-grid major"} x1="58" x2="623" y1={y(tick)} y2={y(tick)}/><text x="51" y={y(tick) + 4} textAnchor="end">{digits(tick)}</text></g>)}
        <path className="bode-axis" d="M58 25V163H623"/>
        {ticksX.map(frequency => <text key={frequency} x={x(frequency)} y="180" textAnchor="middle">{digits(frequency)}</text>)}
        {frequencies.slice(1, -1).map(frequency => (
          <g key={frequency}><line className="bode-guide" x1={x(frequency)} x2={x(frequency)} y1="25" y2="163"/>{frequencies.length <= 8 && <text x={x(frequency)} y="15" textAnchor="middle">{digits(frequency)}</text>}</g>
        ))}
        {contributions.map((values, i) => visible[i] !== false && (
          <path key={i} className="bode-factor" style={{ stroke: color(i), strokeDashoffset: i * 2 }} d={path(values)}><title>{`Factor ${i + 1}`}</title></path>
        ))}
        <path className="bode-line" d={path(total)}><title>Combined approximation</title></path>
        {overlay && <path className="bode-exact" d={exactPath}><title>Exact response</title></path>}
        {frequencies.slice(1, -1).map((frequency, i) => <circle key={frequency} className="bode-corner" cx={x(frequency)} cy={y(total[i + 1])} r="3"/>)}
        <line className="bode-probe" x1={x(omega)} x2={x(omega)} y1="25" y2="163"/>
        <circle className="bode-probe-point" cx={x(omega)} cy={y(combined)} r="4"/>
        <text x="340" y="199" textAnchor="middle">Angular frequency ω (rad/s, log scale)</text>
      </svg>
    </figure>
  );
}

export default function BodeAnalyzer() {
  const [mode, setMode] = useState<Mode>("direct");
  const [source, setSource] = useState<Source>("signals");
  const [signals, setSignals] = useState({ input: "1/s", output: "1/(s(s+1))" });
  const [equation, setEquation] = useState({ a: "1+0.00047s", b: "1" });
  const [direct, setDirect] = useState(page35);
  const [result, setResult] = useState(() => calculate("direct", "signals", page35, ""));
  const [cursor, setCursor] = useState(300);
  const [visible, setVisible] = useState<boolean[]>([]);
  const [overlay,setOverlay] = useState(false);
  const [exporting,setExporting] = useState(false);
  const [exportMessage,setExportMessage] = useState("");
  const resultsRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  useEffect(()=>{const value=new URLSearchParams(window.location.search).get("transfer");if(value){try{setDirect(value);setResult(calculate("direct","signals",value,""));setMode("direct");setVisible([]);}catch(e){setError((e as Error).message);}}},[]);
  const omega = frequencyAt(cursor);
  const sum = (field: BodeField) => result.factors.reduce((total, factor) => total + contribution(factor, field, omega), 0);

  function loadSaved(loaded: Analysis) {
    setMode("direct");setDirect(expressionText(loaded));setResult(loaded);setVisible([]);setError("");setDirty(false);
  }

  function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const first = mode === "direct" ? direct : source === "signals" ? signals.input : equation.a;
    const second = source === "signals" ? signals.output : equation.b;
    try {
      setResult(calculate(mode, source, first, second));
      setVisible([]);
      setError("");
      setDirty(false);
    } catch (failure) {
      setError((failure as Error).message);
    }
  }

  function changed() {
    setDirty(true);
    setError("");
  }

  function loadExample(kind: "page35" | "lecture" | "rc") {
    if (kind === "rc") {
      setMode("derive");
      setSource("equation");
      setEquation({ a: "1+0.00047s", b: "1" });
      setResult(calculate("derive", "equation", "1+0.00047s", "1"));
    } else {
      const expression = kind === "page35" ? page35 : lecture;
      setMode("direct");
      setDirect(expression);
      setResult(calculate("direct", "signals", expression, ""));
    }
    setVisible([]);
    setError("");
    setDirty(false);
  }

  return (
    <section id="bode" className="bode-section" aria-labelledby="bode-title">
      <div className="section-head">
        <div><div className="eyebrow"><span className="index">02</span> FREQUENCY RESPONSE</div><h2 id="bode-title">Bode analyzer</h2></div>
        <span className="section-aside">ELE2111 / TRANSFER FUNCTIONS</span>
      </div>
      <div className="bode-window">
        <form className="bode-form" onSubmit={generate} onChange={changed} noValidate>
          <div className="micro">MODEL INPUT</div>
          <div className="bode-modes" role="group" aria-label="How to enter the model">
            <button type="button" aria-pressed={mode === "derive"} onClick={() => { setMode("derive"); if (mode !== "derive") changed(); }}>Derive H(s)</button>
            <button type="button" aria-pressed={mode === "direct"} onClick={() => { setMode("direct"); if (mode !== "direct") changed(); }}>Enter H(s) directly</button>
          </div>
          {mode === "derive" && <>
            <label htmlFor="bode-source">Derive from</label>
            <select id="bode-source" value={source} onChange={event => setSource(event.target.value as Source)}>
              <option value="signals">Input and output transforms</option>
              <option value="equation">Linear differential equation</option>
            </select>
          </>}
          {mode === "direct" ? <>
            <label htmlFor="bode-direct">Transfer function H(s)</label>
            <input id="bode-direct" className="expression" value={direct} onChange={event => setDirect(event.target.value)} aria-describedby="bode-syntax" maxLength={240} spellCheck={false}/>
          </> : source === "signals" ? <>
            <label htmlFor="bode-x">Input transform X(s)</label>
            <input id="bode-x" className="expression" value={signals.input} onChange={event => setSignals({ ...signals, input: event.target.value })} aria-describedby="bode-syntax" maxLength={240} spellCheck={false}/>
            <label htmlFor="bode-y">Output transform Y(s)</label>
            <input id="bode-y" className="expression" value={signals.output} onChange={event => setSignals({ ...signals, output: event.target.value })} aria-describedby="bode-syntax" maxLength={240} spellCheck={false}/>
            <p className="bode-help">Enter Laplace-domain expressions. The analyzer calculates <math><mfrac><mrow><mi>Y</mi><mo>(</mo><mi>s</mi><mo>)</mo></mrow><mrow><mi>X</mi><mo>(</mo><mi>s</mi><mo>)</mo></mrow></mfrac></math>.</p>
          </> : <>
            <p className="bode-help">Write the equation as A(s)Y(s) = B(s)X(s). With zero initial conditions, replace each derivative by a power of s. For example, 0.00047y′ + y = x becomes A(s) = 1 + 0.00047s and B(s) = 1.</p>
            <label htmlFor="bode-a">Output-side polynomial A(s)</label>
            <input id="bode-a" className="expression" value={equation.a} onChange={event => setEquation({ ...equation, a: event.target.value })} aria-describedby="bode-syntax" maxLength={240} spellCheck={false}/>
            <label htmlFor="bode-b">Input-side polynomial B(s)</label>
            <input id="bode-b" className="expression" value={equation.b} onChange={event => setEquation({ ...equation, b: event.target.value })} aria-describedby="bode-syntax" maxLength={240} spellCheck={false}/>
          </>}
          <p id="bode-syntax" className="bode-help">Use a rational expression in s. Group each denominator in parentheses, as in <code>1/(s+10)</code>.</p>
          <p className="bode-help bode-fixed">Fixed frequency axis <math><msup><mn>10</mn><mn>−2</mn></msup><mo>–</mo><msup><mn>10</mn><mn>4</mn></msup></math> rad/s on both plots.</p>
          <button className="bode-submit" type="submit">Calculate and plot <span aria-hidden="true">→</span></button>
          {error && <p className="bode-error" role="alert">{error}</p>}
          <div className="bode-examples">
            <div className="micro">LOAD AN EXAMPLE</div>
            <button type="button" onClick={() => loadExample("page35")}>Asymptotes · pp. 35–36</button>
            <button type="button" onClick={() => loadExample("lecture")}>Lecture example · p. 47</button>
            <button type="button" onClick={() => loadExample("rc")}>RC differential equation</button>
          </div>
        </form>
        <div className="bode-results" ref={resultsRef}>
          <div className="bode-result-head">
            <div className="micro">TRANSFER FUNCTION</div>
            <div className="bode-equation" role="status">
              <math display="block"><mrow><mi>H</mi><mo>(</mo><mi>s</mi><mo>)</mo></mrow><mo>=</mo><mfrac><Polynomial values={result.numerator}/><Polynomial values={result.denominator}/></mfrac></math>
            </div>
            <p>{result.method}</p>
            {dirty && <p className="bode-stale">Showing the last result. Select Calculate and plot to apply your edits.</p>}
          </div>
          <div className="tool-actions">
            <label className="check-label"><input type="checkbox" checked={overlay} onChange={e=>setOverlay(e.target.checked)}/> Show exact response</label>
            <a className="action-link" href="/transforms">Transform analyser →</a><ExportControls result={result} overlay={overlay} visible={visible} dirty={dirty} getPlots={()=>Array.from(resultsRef.current?.querySelectorAll<SVGSVGElement>(".bode-plot svg")??[])}/>
          </div>
          <p className="bode-help" role="status">{exportMessage}</p>
          <div className="bode-legend" role="group" aria-label="Plot line labels and visibility">
            <span className="bode-combined-key"><i/> Combined asymptote</span>{overlay && <span className="bode-exact-key"><i/> Exact response</span>}
            {result.factors.map((factor, i) => (
              <button key={i} type="button" aria-pressed={visible[i] !== false}
                onClick={() => setVisible(previous => result.factors.map((_, j) => j === i ? previous[j] === false : previous[j] !== false))}>
                <i style={{ color: color(i) }}/><FactorLabel factor={factor}/>
              </button>
            ))}
          </div>
          <Plot result={result} field="magnitude" omega={omega} visible={visible} overlay={overlay}/>
          <Plot result={result} field="phase" omega={omega} visible={visible} overlay={overlay}/>
          <div className="bode-cursor">
            <label htmlFor="bode-probe">Frequency cursor</label>
            <input id="bode-probe" type="range" min="0" max={probeSteps} value={cursor} onChange={event => setCursor(Number(event.target.value))} aria-valuetext={`${digits(omega)} radians per second`}/>
            <div className="bode-probe-values">
              <span><strong>{digits(omega)}</strong> rad/s</span>
              <span><strong>{sum("magnitude").toFixed(2)}</strong> dB</span>
              <span><strong>{sum("phase").toFixed(2)}</strong>°</span>
            </div>
          </div>
          {overlay && <p className="exact-readout">Exact at cursor · {exactAt(result,omega).magnitude?.toFixed(2) ?? "undefined"} dB · {exactAt(result,omega).phase?.toFixed(2) ?? "undefined"}°</p>}
          {overlay && <p className="bode-help">Exact curves use numerical frequency evaluation. At a zero or pole on the imaginary axis the corresponding value is undefined.</p>}
        </div>
      </div>
      <div className="analysis-extras">
        <AnalysisSteps result={result}/>
        <PoleZeroMap result={result}/>
        <SavedExamples result={result} onLoad={loadSaved} dirty={dirty}/>
      </div>
    </section>
  );
}
