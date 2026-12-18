"use client";
import {useEffect,useRef,useState} from 'react';
import {type Analysis} from '../lib/analysis';
import {plotSvg,pngBlob} from '../lib/export-assets';
import {exportReport} from '../lib/export-report';
export default function ExportControls({result,overlay,visible,dirty,getPlots}:{result:Analysis;overlay:boolean;visible:boolean[];dirty:boolean;getPlots:()=>SVGSVGElement[]}){
 const [message,setMessage]=useState(''),[busy,setBusy]=useState(false),[file,setFile]=useState<{url:string;name:string}|null>(null);const url=useRef<string|null>(null);
 useEffect(()=>()=>{if(url.current)URL.revokeObjectURL(url.current)},[]);
 useEffect(()=>{setFile(null);setMessage('');if(url.current){URL.revokeObjectURL(url.current);url.current=null}},[result,overlay,visible,dirty]);
 function ready(blob:Blob,ext:string){if(url.current)URL.revokeObjectURL(url.current);url.current=URL.createObjectURL(blob);setFile({url:url.current,name:`CircuitBench-Bode.${ext}`});setMessage('Ready. Click the download link below. If your browser opens a preview, use its Save command.');}
 async function run(kind:'svg'|'png'|'pdf'|'copy'){setBusy(true);setMessage('Preparing export…');try{const plots=getPlots();if(plots.length!==2)throw Error('Calculate both plots first.');if(kind==='pdf'){ready(await exportReport(result,plots,overlay,visible),'pdf');return;}const svg=plotSvg(plots,result,overlay,visible);if(kind==='svg'){ready(svg,'svg');return;}const png=pngBlob(svg);if(kind==='copy'&&navigator.clipboard?.write&&typeof ClipboardItem!=='undefined'){try{await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);setMessage('Image copied. Paste it into Word or another image-compatible app.');}catch{ready(await png,'png');setMessage('Clipboard access was blocked. Save the PNG below, then insert it in your document.');}}else{ready(await png,'png');if(kind==='copy')setMessage('Clipboard images are unavailable here. Save the PNG below.');}}catch(e){setMessage(`Export failed: ${(e as Error).message}. Try SVG, which does not require image rendering.`);}finally{setBusy(false);}}
 return <div className="export-controls"><details><summary>Export / copy plots</summary><div className="tool-actions">{(['copy','svg','png','pdf'] as const).map((k,i)=><button type="button" key={k} disabled={busy||dirty} onClick={()=>run(k)}>{['Copy as image','Save SVG','Save image (PNG)','Export PDF'][i]}</button>)}</div><p role="status">{message}</p>{file&&<a className="action-link" href={file.url} download={file.name}>Download {file.name}</a>}</details></div>
}
