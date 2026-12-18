import { factorColor } from "./plot-style";
import { factorName, numberText as n, slopeTable, totalAt, type Analysis } from "./analysis";

function canvasPage() {
  const canvas=document.createElement("canvas");
  canvas.width=1240;canvas.height=1754;
  const context=canvas.getContext("2d");
  if (!context) throw new Error("PDF export is unavailable in this browser.");
  context.fillStyle="#ffffff";context.fillRect(0,0,1240,1754);
  context.fillStyle="#1b2018";context.font="bold 36px Arial";
  context.fillText("CircuitBench",70,75);
  context.strokeStyle="#cbd5bf";context.beginPath();context.moveTo(70,98);context.lineTo(1170,98);context.stroke();
  return {canvas,context};
}

async function plotImage(element: SVGSVGElement) {
  const copy=element.cloneNode(true) as SVGSVGElement;
  const originals=[element,...Array.from(element.querySelectorAll("*"))];
  const copies=[copy,...Array.from(copy.querySelectorAll("*"))];
  originals.forEach((original,i)=>{
    const style=getComputedStyle(original);
    for (const property of ["fill","stroke","stroke-width","stroke-dasharray","stroke-dashoffset","stroke-linecap","font-size","font-family","font-weight","text-anchor","opacity"]) {
      (copies[i] as SVGElement).style.setProperty(property,style.getPropertyValue(property));
    }
  });
  copy.setAttribute("xmlns","http://www.w3.org/2000/svg");
  copy.setAttribute("width","1100");copy.setAttribute("height","380");
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:"image/svg+xml"}));
  try {
    const image=new Image();
    image.src=url;
    await image.decode();
    return image;
  } finally {URL.revokeObjectURL(url);}
}

function drawPolynomial(context: CanvasRenderingContext2D, values: number[], center: number, baseline: number, size: number) {
  const tokens: {text:string;super?:boolean}[]=[];
  values.map((value,power)=>({value,power})).filter(t=>t.value!==0).reverse().forEach(({value,power},i)=>{
    if (i||value<0) tokens.push({text:value<0?" − ":" + "});
    if (Math.abs(value)!==1||power===0) {
      const [mantissa,exponent]=n(Math.abs(value)).split("e");
      tokens.push({text:mantissa});
      if (exponent) tokens.push({text:"×10"},{text:exponent,super:true});
    }
    if(power)tokens.push({text:"s"});
    if(power>1)tokens.push({text:String(power),super:true});
  });
  if(!tokens.length)tokens.push({text:"0"});
  let width=0;
  const widths=tokens.map(token=>{context.font=`${token.super?size*.65:size}px Arial`;const w=context.measureText(token.text).width;width+=w;return w;});
  if(width>950)return drawPolynomial(context,values,center,baseline,size*950/width);
  let x=center-width/2;
  tokens.forEach((token,i)=>{context.font=`${token.super?size*.65:size}px Arial`;context.fillText(token.text,x,baseline-(token.super?size*.45:0));x+=widths[i];});
  return width;
}

export function downloadPdf(pages: HTMLCanvasElement[]) {
  const encode=(text:string)=>new TextEncoder().encode(text);
  const objects: Uint8Array[]=[];
  const count=pages.length;
  const pageIds=pages.map((_,i)=>3+i*3);
  objects.push(encode("<< /Type /Catalog /Pages 2 0 R >>"));
  objects.push(encode(`<< /Type /Pages /Kids [${pageIds.map(id=>`${id} 0 R`).join(" ")}] /Count ${count} >>`));
  pages.forEach((canvas,i)=>{
    const pageId=pageIds[i],imageId=pageId+1,contentId=pageId+2;
    const image=Uint8Array.from(atob(canvas.toDataURL("image/jpeg",.94).split(",")[1]),c=>c.charCodeAt(0));
    objects.push(encode(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`));
    const header=encode(`<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.length} >>\nstream\n`);
    const footer=encode("\nendstream");
    const imageObject=new Uint8Array(header.length+image.length+footer.length);
    imageObject.set(header);imageObject.set(image,header.length);imageObject.set(footer,header.length+image.length);
    objects.push(imageObject);
    const commands="q 595.28 0 0 841.89 0 0 cm /Im0 Do Q";
    objects.push(encode(`<< /Length ${commands.length} >>\nstream\n${commands}\nendstream`));
  });
  const chunks: Uint8Array[]=[encode("%PDF-1.4\n")];
  const offsets=[0];
  let length=chunks[0].length;
  objects.forEach((object,i)=>{
    offsets.push(length);
    const before=encode(`${i+1} 0 obj\n`),after=encode("\nendobj\n");
    chunks.push(before,object,after);length+=before.length+object.length+after.length;
  });
  const xref=length;
  chunks.push(encode(`xref\n0 ${objects.length+1}\n0000000000 65535 f \n${offsets.slice(1).map(offset=>String(offset).padStart(10,"0")+" 00000 n \n").join("")}trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`));
  const blob=new Blob(chunks as BlobPart[],{type:"application/pdf"});
  return blob;
}

export async function exportReport(result: Analysis, plots: SVGSVGElement[], overlay: boolean, visible: boolean[] = []) {
  const first=canvasPage();
  const ctx=first.context;
  ctx.font="bold 30px Arial";ctx.fillText("Bode plots and worked solution",70,148);
  ctx.font="22px Arial";ctx.fillText(result.method,70,185);
  ctx.font="30px Arial";ctx.fillText("H(s) =",70,260);
  const width=Math.max(drawPolynomial(ctx,result.numerator,680,240,30),drawPolynomial(ctx,result.denominator,680,288,30));
  ctx.beginPath();ctx.moveTo(680-width/2-10,252);ctx.lineTo(680+width/2+10,252);ctx.strokeStyle="#333";ctx.stroke();
  const pages: HTMLCanvasElement[]=[];
  for(let i=0;i<plots.length;i++){
    let plotPage=i===0?first:canvasPage();
    let c=plotPage.context;
    c.font="bold 25px Arial";c.fillText(i===0?"Magnitude (dB)":"Phase (degrees)",70,350);
    c.drawImage(await plotImage(plots[i]),70,370,1100,380);
    c.font="20px Arial";c.fillText("Fixed angular-frequency range 0.01–10,000 rad/s.",70,790);
    c.font="bold 24px Arial";c.fillText("Automatic line labels",70,845);
    let legendY=890;
    const entries=[
      {label:"Combined asymptote — sum of ALL factors",color:"#ae302d",dash:[]},
      ...(overlay?[{label:"Exact response",color:"#08736e",dash:[12,6]}]:[]),
      ...result.factors.map((factor,index)=>({label:`Factor ${index+1}: ${factorName(factor)}${visible[index]===false?" (hidden in plot)":""}`,color:factorColor(index),dash:[3,7]})),
    ];
    for(const entry of entries){
      if(legendY>1500){
        pages.push(plotPage.canvas);plotPage=canvasPage();c=plotPage.context;
        c.font="bold 24px Arial";c.fillText(`${i===0?"Magnitude":"Phase"} line labels (continued)`,70,150);legendY=200;
      }
      c.save();c.strokeStyle=entry.color;c.lineWidth=3;c.setLineDash(entry.dash);
      c.beginPath();c.moveTo(70,legendY-7);c.lineTo(135,legendY-7);c.stroke();c.restore();
      c.fillStyle="#1b2018";c.font="22px Arial";
      const words=entry.label.split(" ");let row="";
      for(const word of words){
        const next=row?row+" "+word:word;
        if(c.measureText(next).width>1000&&row){c.fillText(row,155,legendY);legendY+=30;row=word;}else row=next;
      }
      c.fillText(row,155,legendY);legendY+=55;
    }
    c.font="18px Arial";c.fillText("Hidden factors remain part of the combined response. Coincident lines may overlap.",70,legendY+10);
    pages.push(plotPage.canvas);
  }
  let page=canvasPage(),y=150;
  function line(text:string,bold=false) {
    page.context.font=`${bold?"bold ":""}22px Arial`;
    const words=text.split(" ");let current="";
    for(const word of words){
      const next=current?current+" "+word:word;
      if(page.context.measureText(next).width>1100&&current){write(current);current=word;}else current=next;
    }
    if(current)write(current);
    y+=10;
    function write(value:string){
      if(y>1620){pages.push(page.canvas);page=canvasPage();y=150;page.context.font=`${bold?"bold ":""}22px Arial`;}
      page.context.fillText(value,70,y);y+=32;
    }
  }
  line("1. Normalize the function",true);
  line(`Constant gain = ${result.factors[0].sense<0?"−":""}${n(10**(result.factors[0].gainDb!/20))}; contribution = ${n(result.factors[0].gainDb!)} dB.`);
  line("2. List the factors and phase transitions",true);
  result.factors.slice(1).forEach(f=>{
    line(factorName(f));
    const order=f.order*(f.kind==="pair"?2:1);
    if(f.kind==="origin")line(`Origin contribution: ${20*order} dB/decade, ${90*order} degrees.`);
    else line(`Adds ${20*order} dB/decade after ${n(f.corner)} rad/s. Phase changes by ${90*order*f.sense} degrees from ${n(f.corner/10)} to ${n(f.corner*10)} rad/s.`);
  });
  line("3. Accumulate magnitude slopes",true);
  slopeTable(result).forEach(row=>line(`${row.from===0?"Below":n(row.from)+" to"} ${row.to===Infinity?"infinity":n(row.to)} rad/s: ${row.slope} dB/decade.`));
  line("4. Add the ordinates and check the asymptotes",true);
  line(`At 10 rad/s, the approximation is ${n(totalAt(result,"magnitude",10))} dB and ${n(totalAt(result,"phase",10))} degrees.`);
  line(`Final slope = 20 × (${result.numerator.length-1} − ${result.denominator.length-1}) = ${20*(result.numerator.length-result.denominator.length)} dB/decade.`);
  line("For complex pairs, the two-decade phase ramp is approximate. The exact response depends on damping.");
  pages.push(page.canvas);
  pages.forEach((canvas,i)=>{const c=canvas.getContext("2d")!;c.font="18px Arial";c.fillStyle="#556148";c.fillText(`CircuitBench · ${i+1} / ${pages.length}`,70,1700);});
  return downloadPdf(pages);
}
