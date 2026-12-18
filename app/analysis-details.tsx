"use client";

import { useMemo, useState } from "react";
import { factorName, numberText as n, poleZeroData, slopeTable, totalAt, type Analysis } from "../lib/analysis";
import { Polynomial } from "./math-display";

export function AnalysisSteps({ result }: { result: Analysis }) {
  const slopes = slopeTable(result);
  const gain = result.factors[0];
  const origin = result.factors.find(f => f.kind === "origin")?.order ?? 0;
  return (
    <details className="tool-panel solution-steps" open>
      <summary>Worked solution for your function</summary>
      <ol className="study-steps">
        <li><strong>Write the ratio and collect coefficients.</strong><div className="study-equation"><math display="block"><mi>H</mi><mo>(</mo><mi>s</mi><mo>)</mo><mo>=</mo><mfrac><Polynomial values={result.numerator}/><Polynomial values={result.denominator}/></mfrac></math></div><p>{result.method}. A transfer function assumes zero initial conditions.</p></li>
        <li><strong>Normalize the factors.</strong><p>The normalized constant gain is <strong>{gain.sense < 0 ? "−" : ""}{n(10 ** (gain.gainDb! / 20))}</strong>, giving {n(gain.gainDb!)} dB and {gain.sense < 0 ? "180" : "0"}° phase. The net power at the origin is <math><msup><mi>s</mi><mn>{origin}</mn></msup></math>, contributing {20*origin} dB/decade and {90*origin}°.</p>
          <div className="study-table"><table><thead><tr><th>Normalized factor</th><th>Magnitude slope added</th><th>Phase change and interval</th></tr></thead><tbody>
            {result.factors.filter(f => f.kind !== "gain" && f.kind !== "origin").map((factor,i) => {
              const order = factor.order * (factor.kind === "pair" ? 2 : 1);
              return <tr key={i}><td>{factorName(factor)}{factor.kind === "pair" && <div>ζ = {n(factor.damping ?? 0)}</div>}</td><td>{20*order} dB/decade above {n(factor.corner)} rad/s</td><td>{90*order*factor.sense}°, from {n(factor.corner/10)} to {n(factor.corner*10)} rad/s</td></tr>;
            })}
          </tbody></table></div>
          {result.factors.some(f=>f.kind==="pair") && <p>For a conjugate pair, the standard two-decade phase ramp is an approximation. Use the exact overlay to inspect damping and resonance.</p>}
        </li>
        <li><strong>Anchor the magnitude before the first finite corner.</strong><p>At {n(slopes[0].to === Infinity ? 1 : slopes[0].to / 10)} rad/s, the straight-line gain is {n(totalAt(result,"magnitude",slopes[0].to === Infinity ? 1 : slopes[0].to/10))} dB. Start with slope {slopes[0].slope} dB/decade.</p></li>
        <li><strong>Accumulate slopes at each corner.</strong><div className="study-table"><table><thead><tr><th>Interval (rad/s)</th><th>Slope change</th><th>Total slope</th></tr></thead><tbody>{slopes.map((row,i)=><tr key={i}><td>{row.from===0 ? "Below" : n(row.from)+" to"} {row.to===Infinity ? "∞" : n(row.to)}</td><td>{row.change} dB/decade</td><td>{row.slope} dB/decade</td></tr>)}</tbody></table></div><p>Continue each new segment from the previous segment’s endpoint. The table covers all corners, including any outside the fixed visible frequency range.</p></li>
        <li><strong>Add phase contributions.</strong><p>Start at {90*origin+(gain.sense<0?180:0)}°. Add the overlapping ramps in the factor table. At 10 rad/s, the combined straight-line phase is {n(totalAt(result,"phase",10))}°.</p></li>
        <li><strong>Check the final slope.</strong><p>Numerator degree {result.numerator.length-1}, denominator degree {result.denominator.length-1}. The high-frequency slope is 20 × ({result.numerator.length-1} − {result.denominator.length-1}) = {20*(result.numerator.length-result.denominator.length)} dB/decade.</p></li>
      </ol>
    </details>
  );
}

export function PoleZeroMap({ result }: { result: Analysis }) {
  const data = useMemo(()=>poleZeroData(result),[result]);
  const [selected,setSelected] = useState<number | null>(null);
  const all = [...data.zeros.map(z=>({...z,kind:"Zero"})),...data.poles.map(p=>({...p,kind:"Pole"}))];
  const extent = Math.max(1,...all.flatMap(root=>[Math.abs(root.re),Math.abs(root.im)]))*1.25;
  const x=(re:number)=>210+145*re/extent, y=(im:number)=>165-145*im/extent;
  return <details className="tool-panel" open>
    <summary>Pole–zero diagram</summary>
    <p>{data.status}</p>
    <div className="pole-layout">
      <svg className="pole-map" viewBox="0 0 430 350" role="img" aria-label="Pole-zero map. Crosses are poles and circles are zeros.">
        <rect x="65" y="20" width="145" height="290" fill="#e9f0df"/>
        {[-1,-.5,0,.5,1].map(v=><g key={v}><line x1={x(v*extent)} x2={x(v*extent)} y1="20" y2="310" stroke="#d5dbce"/><line x1="65" x2="355" y1={y(v*extent)} y2={y(v*extent)} stroke="#d5dbce"/><text x={x(v*extent)} y="328" textAnchor="middle">{n(v*extent)}</text><text x="59" y={y(v*extent)+4} textAnchor="end">{n(v*extent)}</text></g>)}
        <path d="M65 165H370M210 310V10" stroke="#495942" fill="none"/>
        <text x="375" y="170">Re(s)</text><text x="216" y="14">Im(s)</text>
        {all.map((root,i)=><g key={i} stroke={selected===i?"#d15b20":root.kind==="Pole"?"#ad302b":"#315f94"} strokeWidth={selected===i?3:2} fill="none">
          {root.kind==="Zero"?<circle cx={x(root.re)} cy={y(root.im)} r="6"/>:<path d={`M${x(root.re)-5} ${y(root.im)-5}l10 10m-10 0l10 -10`}/>}
          <title>{`${root.kind} ${n(root.re)} ${root.im>=0?"+":"−"} j${n(Math.abs(root.im))}`}</title>
        </g>)}
        <text x="75" y="342">○ zero</text><text x="140" y="342">× pole</text>
      </svg>
      <div><p>Negative real parts correspond to decaying modes. A complex pole pair can produce oscillation. Select a root to highlight it.</p>
      <div className="root-list">{all.length?all.map((root,i)=><button type="button" key={i} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{root.kind} {i+1} · {n(root.re)} {root.im>=0?"+":"−"} j{n(Math.abs(root.im))}</button>):<p>This constant transfer function has no finite poles or zeros.</p>}</div>
      {data.cancellations>0 && <p>{data.cancellations} pole–zero cancellation(s) found numerically. The stability description refers to the reduced input–output response. Internal states can still contain cancelled modes.</p>}
      <p className="bode-help">Repeated roots overlap. The list shows every root, including multiplicity. Coordinates are calculated numerically.</p></div>
    </div>
  </details>;
}
