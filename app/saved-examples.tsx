"use client";

import { useEffect, useState } from "react";
import { analyze, type Analysis } from "../lib/analysis";

type Saved = { id: string; name: string; numerator: number[]; denominator: number[]; method: string; savedAt: string };
const key = "circuitbench-examples-v1";
function readExamples(): Saved[] {
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  const items: unknown = JSON.parse(raw);
  if (!Array.isArray(items)) throw new Error("The saved examples could not be read.");
  return items.filter((item): item is Saved => Boolean(item && typeof item === "object" &&
    typeof item.id === "string" && typeof item.name === "string" && typeof item.method === "string" &&
    Array.isArray(item.numerator) && Array.isArray(item.denominator) &&
    item.numerator.length>0 && item.denominator.length>0 && item.numerator.length<=17 && item.denominator.length<=17 &&
    [...item.numerator,...item.denominator].every(Number.isFinite)));
}

export default function SavedExamples({ result, onLoad, dirty }: { result: Analysis; onLoad: (result: Analysis) => void; dirty: boolean }) {
  const [saved,setSaved] = useState<Saved[]>([]);
  const [name,setName] = useState("");
  const [message,setMessage] = useState("");
  useEffect(()=>{ try {setSaved(readExamples());} catch {setMessage("Browser storage is unavailable or unreadable. You can still export a PDF.");} },[]);
  function save() {
    try {
      const title=name.trim();
      if (!title) {setMessage("Enter a name for this example.");return;}
      const existing=readExamples();
      if (existing.length>=50) {setMessage("You have 50 examples. Remove one before saving another.");return;}
      const next=[{id:crypto.randomUUID(),name:title.slice(0,80),numerator:result.numerator,denominator:result.denominator,method:result.method,savedAt:new Date().toISOString()},...existing];
      localStorage.setItem(key,JSON.stringify(next));
      setSaved(next);setName("");setMessage("Saved in this browser.");
    } catch {setMessage("Saving failed. Browser storage may be blocked or full. Export a PDF to keep this result.");}
  }
  function remove(id:string) {
    try {const next=readExamples().filter(item=>item.id!==id);localStorage.setItem(key,JSON.stringify(next));setSaved(next);setMessage("Example removed.");}
    catch {setMessage("Could not update browser storage.");}
  }
  return <details className="tool-panel"><summary>Saved examples <span className="count-badge">{saved.length}</span></summary>
    <p>Saved in this browser on this device. Export a PDF for a copy you can keep or share.</p>
    <div className="tool-actions"><label htmlFor="save-example-name">Example name<input id="save-example-name" maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Double-pole revision"/></label><button type="button" onClick={save} disabled={dirty}>Save calculated result</button></div>
    {dirty && <p>Calculate your edited function before saving it.</p>}
    <p role="status">{message}</p>
    <ul className="saved-list">{saved.map(item=><li key={item.id}><span>{item.name}</span><button type="button" onClick={()=>{try {onLoad(analyze(item,item.method));setMessage(`Loaded ${item.name}.`);} catch {setMessage("This example cannot be calculated. Its stored data may be damaged.");}}}>Load</button><button type="button" onClick={()=>remove(item.id)} aria-label={`Remove ${item.name}`}>Remove</button></li>)}</ul>
  </details>;
}
