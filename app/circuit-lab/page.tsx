"use client";

import { useEffect, useMemo, useState } from "react";
import { circuitTypes,circuitModel,stepResponse,type CircuitId } from "../../lib/circuits";
import EngineeringSchematic from "../engineering-schematic";
import EngineeringExport from "../engineering-export";
import SystemAnalysis from "../system-analysis";
import Equation from "../equation";
import { numberText as n } from "../../lib/analysis";

export default function CircuitLab() {
  const [id,setId]=useState<CircuitId>("rc-low");
  const [r,setR]=useState(1000),[l,setL]=useState(100),[c,setC]=useState(100);
  const [playback,setPlayback]=useState({elapsed:0,playing:false});
  const parts=useMemo(()=>({r,l:l/1000,c:c*1e-9}),[r,l,c]);
  const type=circuitTypes.find(item=>item.id===id)!;
  const model=useMemo(()=>circuitModel(id,parts),[id,parts]);
  const samples=useMemo(()=>Array.from({length:1001},(_,i)=>stepResponse(id,parts,i/1000*model.duration)),[id,parts,model.duration]);
  const lower=Math.min(0,...samples),upper=Math.max(1,...samples),pad=(upper-lower)*.12;
  const y=(v:number)=>185-(v-lower+pad)/(upper-lower+2*pad)*155;
  const x=(progress:number)=>55+650*progress;
  const path=samples.map((v,i)=>`${i?"L":"M"}${x(i/1000)},${y(v)}`).join(" ");
  const progress=playback.elapsed/6000;
  const time=progress*model.duration,voltage=stepResponse(id,parts,time);
  useEffect(()=>{
    if(!playback.playing)return;
    let previous:number|undefined,frame:number;
    const tick=(now:number)=>{
      const delta=previous===undefined?0:now-previous;previous=now;
      setPlayback(current=>{const elapsed=Math.min(6000,current.elapsed+delta);return {elapsed,playing:current.playing&&elapsed<6000};});
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
  },[playback.playing]);
  function reset(){setPlayback({elapsed:0,playing:false});}
  return <main className="shell study-page">
    <header className="study-hero"><div className="eyebrow"><span className="index">LAB</span> TIME DOMAIN</div><h1>Circuit lab</h1><a className="action-link" href="/rlc-lab">RLC problem bench · losses and initial conditions →</a><p>Change the components and watch a one-volt step travel through RC, RL and RLC filters.</p></header>
    <div className="lab-layout">
      <div className="tool-panel lab-controls">
        <label htmlFor="circuit-model">Circuit model<select id="circuit-model" value={id} onChange={e=>{setId(e.target.value as CircuitId);reset();}}>{circuitTypes.map(t=><option value={t.id} key={t.id}>{t.name}</option>)}</select></label>
        <label htmlFor="lab-r">Resistance <output>{r} Ω</output></label><input id="lab-r" type="range" min="100" max="10000" step="100" value={r} onChange={e=>{setR(Number(e.target.value));reset();}}/>
        {type.family!=="RC"&&<><label htmlFor="lab-l">Inductance <output>{l} mH</output></label><input id="lab-l" type="range" min="10" max="500" step="10" value={l} onChange={e=>{setL(Number(e.target.value));reset();}}/></>}
        {type.family!=="RL"&&<><label htmlFor="lab-c">Capacitance <output>{c} nF</output></label><input id="lab-c" type="range" min="10" max="1000" step="10" value={c} onChange={e=>{setC(Number(e.target.value));reset();}}/></>}
        <div className="readings"><div><span>{type.family==="RLC"?"NATURAL FREQUENCY":"CUTOFF"}</span><strong>{n(model.frequency/(2*Math.PI))} <small>Hz</small></strong></div><div><span>{model.damping===null?"TIME CONSTANT":"DAMPING RATIO"}</span><strong>{n(model.damping??model.tau*1000)} <small>{model.damping===null?"ms":"ζ"}</small></strong></div></div>
        <p>Ideal components, zero initial energy, and an unloaded output. Measure voltage across the {type.output}.</p>
        {model.damping!==null&&<p>{model.damping<1?"Underdamped · the response can oscillate.":model.damping>1?"Overdamped · two real decay modes.":"Critically damped · repeated real poles."}</p>}
        <a className="action-link" href="/multisim">Build this family in Multisim →</a>
      </div>
      <div className="tool-panel">
        <EngineeringSchematic family={type.family} r={parts.r} l={parts.l} c={parts.c} output={type.output}/>
        <h2 className="small-heading">Unit-step response</h2>
        <svg className="lab-plot" viewBox="0 0 740 235" role="img" aria-label="Output voltage after a one-volt input step">
          {[0,.25,.5,.75,1].map(t=><g key={t}><line x1={x(t)} x2={x(t)} y1="30" y2="185" stroke="#d8ddcf"/><text x={x(t)} y="205" textAnchor="middle">{n(t*model.duration*1000)}</text></g>)}
          {[lower,(lower+upper)/2,upper].map((v,i)=><g key={i}><line x1="55" x2="705" y1={y(v)} y2={y(v)} stroke="#d8ddcf"/><text x="47" y={y(v)+4} textAnchor="end">{n(v)}</text></g>)}
          <text x="13" y="22">V</text><path d={`M55 ${y(1)}H705`} stroke="#849276" strokeDasharray="4 4" fill="none"/>
          <path d={path} stroke="#ae302d" strokeWidth="2.5" fill="none"/>
          <line x1={x(progress)} x2={x(progress)} y1="30" y2="185" stroke="#607d36"/><circle cx={x(progress)} cy={y(voltage)} r="5" fill="#597738"/>
          <text x="705" y="226" textAnchor="end">Time (ms)</text>
        </svg>
        <div className="tool-actions"><button type="button" onClick={()=>setPlayback(p=>({elapsed:p.elapsed===6000?0:p.elapsed,playing:!p.playing}))}>{playback.playing?"Pause":playback.elapsed===6000?"Replay":"Play animation"}</button><button type="button" onClick={reset}>Reset animation</button><button type="button" onClick={()=>{setR(1000);setL(100);setC(100);setId("rc-low");reset()}}>Reset components</button><span>{n(time*1000)} ms · {voltage.toFixed(3)} V</span></div>
        <p>Six seconds of playback represent the displayed circuit time. Changing components resets the animation and rescales the time axis.</p>
        <div className="mini-legend"><span>Solid red · output</span><span>Dotted gray · 1 V input</span></div>
      </div>
    </div>
    <section className="tool-panel"><h2>Derive and verify</h2><p>1. Current enters the positive terminal of each passive component. KVL makes the source equal the sum of voltage drops.</p><Equation tex={type.family==='RC'?String.raw`v_s=Ri+v_C,\quad i=C\frac{dv_C}{dt}`:type.family==='RL'?String.raw`v_s=L\frac{di}{dt}+Ri`:String.raw`v_s=Ri+L\frac{di}{dt}+v_C,\quad i=C\frac{dv_C}{dt}`}/><p>2. Under zero initial conditions, transform each derivative into multiplication by s. Impedances are R, sL and 1/(sC).</p><Equation tex={String.raw`\boxed{H(s)=\frac{Z_{\mathrm{output}}(s)}{\sum Z(s)}}`}/><p>3. Select the impedance of the {type.output} for the numerator. The model below substitutes your values. All component controls update its plots and roots.</p><p>4. Check the DC gain, high-frequency gain and final step value. These are analytical predictions, not actual Multisim measurements.</p><Equation tex={type.family==='RC'?String.raw`\boxed{\tau=RC=${n(model.tau)}\;\mathrm{s}}`:type.family==='RL'?String.raw`\boxed{\tau=\frac LR=${n(model.tau)}\;\mathrm{s}}`:String.raw`\boxed{\omega_0=\frac1{\sqrt{LC}}=${n(model.frequency)}\;\mathrm{rad/s},\quad\zeta=${n(model.damping!)}}`}/></section>
    <SystemAnalysis model={model}/><EngineeringExport selector=".lab-plot,.real-schematic,.system-analysis svg" title={type.name} settings={{id,...parts,source:'1 V step',initialConditions:'zero'}} data={'time_s,input_V,output_V\n'+samples.map((v,i)=>`${i/1000*model.duration},1,${v}`).join('\n')}/>
  </main>;
}
