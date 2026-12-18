"use client";

import { Polynomial } from "../math-display";
import { parseTransfer } from "../../lib/bode";
import { useState } from "react";

const questions=[
  {title:"Single-pole cutoff",expression:"H(s) = 10 / (s + 10)",prompt:"What is the corner frequency in rad/s?",answer:10,tolerance:.01,unit:"rad/s",hints:["Normalize the denominator as 10(1 + s/10).","A factor 1 + s/a has corner frequency a."],steps:["Extract 10 from the denominator. The normalized DC gain is 10/10 = 1.","The pole is at −10, so the corner is 10 rad/s.","The asymptotic magnitude is 0 dB up to 10 rad/s, then −20 dB/decade."]},
  {title:"Cumulative slope",expression:"H(s) = 50s / [(s + 4)(s + 10)²]",prompt:"What is the magnitude slope above 10 rad/s?",answer:-40,tolerance:.01,unit:"dB/decade",hints:["The origin zero contributes +20 dB/decade.","Count the pole at 4 once and the pole at 10 twice."],steps:["+20 from the origin zero, −20 from the pole at 4, and −40 from the double pole.","Total = +20 −20 −40 = −40 dB/decade.","The numerator has degree 1 and denominator degree 3. 20(1−3) confirms −40."]},
  {title:"Constant gain",expression:"H(s) = 100 / (s + 10)",prompt:"What is the low-frequency gain in dB?",answer:20,tolerance:.1,unit:"dB",hints:["Evaluate H(0) before taking the logarithm.","Use 20 log₁₀ of the amplitude ratio."],steps:["H(0) = 100/10 = 10.","20 log₁₀(10) = 20 dB.","The curve starts at 20 dB, then rolls off after 10 rad/s."]},
  {title:"Phase at cutoff",expression:"H(s) = 1 / (1 + s/20)",prompt:"What is the exact phase at 20 rad/s?",answer:-45,tolerance:.1,unit:"degrees",hints:["At the corner the denominator is 1 + j.","The denominator has angle +45°. The reciprocal reverses that angle."],steps:["Substitute s = j20 to get H = 1/(1+j).","arg(H) = −atan(1) = −45°.","The two-decade phase approximation also crosses −45° at the corner."]},
  {title:"RC design",expression:"R = 4.7 kΩ, C = 100 nF",prompt:"What is the cutoff frequency in Hz? Round to the nearest whole number.",answer:339,tolerance:1,unit:"Hz",hints:["Compute RC in seconds. 100 nF = 100 × 10⁻⁹ F.","Use fᶜ = 1/(2πRC)."],steps:["RC = 4700 × 100 × 10⁻⁹ = 0.00047 s.","ωᶜ = 1/RC = 2127.66 rad/s.","fᶜ = 2127.66/(2π) ≈ 338.63 Hz, or 339 Hz."]},
  {title:"RLC resonance",expression:"L = 100 mH, C = 100 nF",prompt:"What is the natural angular frequency in rad/s?",answer:10000,tolerance:1,unit:"rad/s",hints:["Convert 100 mH to 0.1 H.","Use ω₀ = 1/√(LC)."],steps:["LC = 0.1 × 100 × 10⁻⁹ = 10⁻⁸.","√(LC) = 10⁻⁴ s, so ω₀ = 10,000 rad/s.","The peak location of a low-pass response also depends on damping."]},
];

export default function Practice(){
  const [index,setIndex]=useState(0),[answer,setAnswer]=useState(""),[hints,setHints]=useState(0),[solution,setSolution]=useState(false),[feedback,setFeedback]=useState("");
  const q=questions[index];
  function choose(i:number){setIndex(i);setAnswer("");setHints(0);setSolution(false);setFeedback("");}
  return <main className="shell study-page">
    <header className="study-hero"><div className="eyebrow"><span className="index">PRACTICE</span> TRY · CHECK · EXPLAIN</div><h1>Exam practice</h1><p>Attempt a question first, then reveal one hint at a time and compare your reasoning with the worked solution.</p></header>
    <div className="practice-layout">
      <nav className="question-list" aria-label="Practice questions">{questions.map((item,i)=><button type="button" key={item.title} aria-pressed={index===i} onClick={()=>choose(i)}>{i+1}. {item.title}</button>)}</nav>
      <section className="tool-panel practice-card" aria-labelledby="question-title">
        <div className="micro">QUESTION {index+1} OF {questions.length}</div><h2 id="question-title">{q.title}</h2>
        <div className="practice-equation">{index<4?<math><mi>H</mi><mo>(</mo><mi>s</mi><mo>)</mo><mo>=</mo><mfrac><Polynomial values={parseTransfer(["10/(s+10)","50s/((s+4)(s+10)^2)","100/(s+10)","1/(1+s/20)"][index]).numerator}/><Polynomial values={parseTransfer(["10/(s+10)","50s/((s+4)(s+10)^2)","100/(s+10)","1/(1+s/20)"][index]).denominator}/></mfrac></math>:q.expression}</div><p>{q.prompt}</p>
        <form onSubmit={event=>{event.preventDefault();const value=Number(answer);if(!answer.trim()||!Number.isFinite(value)){setFeedback("Enter a finite numeric answer.");return;}setFeedback(Math.abs(value-q.answer)<=q.tolerance?"Correct. Compare your method with the worked solution.":"That value needs another look. Try a hint and check the units.");}}>
          <label htmlFor="practice-answer">Your answer ({q.unit})<input id="practice-answer" inputMode="decimal" value={answer} onChange={e=>{setAnswer(e.target.value);setFeedback("");}} autoComplete="off"/></label>
          <div className="tool-actions"><button type="submit">Check answer</button><button type="button" disabled={hints===q.hints.length} onClick={()=>setHints(h=>h+1)}>Reveal hint {Math.min(hints+1,q.hints.length)}</button><button type="button" onClick={()=>setSolution(s=>!s)}>{solution?"Hide solution":"Show worked solution"}</button></div>
        </form>
        <p role="status">{feedback}</p>
        {hints>0&&<ol className="hint-list">{q.hints.slice(0,hints).map(hint=><li key={hint}>{hint}</li>)}</ol>}
        {solution&&<div className="practice-solution"><h3>Worked solution</h3><ol>{q.steps.map(step=><li key={step}>{step}</li>)}</ol><strong>Answer · {q.answer} {q.unit}</strong></div>}
        <div className="tool-actions"><button type="button" onClick={()=>choose(index)}>Start again</button><button type="button" disabled={index===questions.length-1} onClick={()=>choose(index+1)}>Next question →</button></div>
      </section>
    </div>
  </main>;
}
