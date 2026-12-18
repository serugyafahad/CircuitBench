'use client';
import {useMemo,useState} from 'react';
import {analyze,exactAt,expressionText} from '../lib/analysis';
import type {Transfer} from '../lib/bode';
import EngineeringPlot from './engineering-plot';
import {PoleZeroMap} from './analysis-details';
import {Polynomial} from './math-display';
export default function SystemAnalysis({model,unit=""}:{model:Transfer;unit?:string}){
 const [cursor,setCursor]=useState<number|null>(null),result=useMemo(()=>analyze(model),[model]),points=useMemo(()=>Array.from({length:501},(_,i)=>{const x=-2+6*i/500;return{x,...exactAt(result,10**x)}}),[result]);
 return <section className="system-analysis"><h2>Same model, frequency domain</h2><p>The transfer function assumes zero initial energy. Frequency plots use log₁₀(ω): 3 means 1000 rad/s.</p><div className="boxed-equation"><math display="block"><mi>H</mi><mo>(</mo><mi>s</mi><mo>)</mo><mo>=</mo><mfrac><Polynomial values={model.numerator}/><Polynomial values={model.denominator}/></mfrac></math></div><div className="transform-plots">{(['magnitude','phase'] as const).map(field=><EngineeringPlot key={field} cursor={cursor} onCursor={setCursor} g={{title:field==='magnitude'?'Exact Bode magnitude':'Exact Bode phase',xlabel:'log₁₀(ω / rad s⁻¹)',ylabel:field==='magnitude'?(unit?'Magnitude (dB re 1 '+unit+')':'Gain (dB)'):'Phase (degrees)',lines:[{name:field,color:'#a93431',points:points.map(p=>({x:p.x,y:p[field]??NaN}))}]}}/>)}</div><PoleZeroMap result={result}/><a className="action-link" href={`/?transfer=${encodeURIComponent(expressionText(model))}#bode`}>Full Bode derivation and asymptotes →</a></section>
}
