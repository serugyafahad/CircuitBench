export const circuitTypes = [
  {id:"rc-low",name:"RC low-pass",family:"RC",output:"capacitor"},
  {id:"rc-high",name:"RC high-pass",family:"RC",output:"resistor"},
  {id:"rl-low",name:"RL low-pass",family:"RL",output:"resistor"},
  {id:"rl-high",name:"RL high-pass",family:"RL",output:"inductor"},
  {id:"rlc-low",name:"Series RLC low-pass",family:"RLC",output:"capacitor"},
  {id:"rlc-band",name:"Series RLC band-pass",family:"RLC",output:"resistor"},
  {id:"rlc-high",name:"Series RLC high-pass",family:"RLC",output:"inductor"},
] as const;
export type CircuitId = (typeof circuitTypes)[number]["id"];
export type Components = { r: number; l: number; c: number };

export function circuitModel(id: CircuitId, {r,l,c}:Components) {
  const type=circuitTypes.find(item=>item.id===id)!;
  if (type.family==="RC") {
    const tau=r*c;
    return {numerator:id==="rc-low"?[1]:[0,tau],denominator:[1,tau],frequency:1/tau,tau,damping:null,duration:6*tau};
  }
  if (type.family==="RL") {
    const tau=l/r;
    return {numerator:id==="rl-low"?[1]:[0,tau],denominator:[1,tau],frequency:1/tau,tau,damping:null,duration:6*tau};
  }
  const wn=1/Math.sqrt(l*c),alpha=r/(2*l),zeta=alpha/wn;
  const slow=zeta>1 ? wn/(zeta+Math.sqrt(zeta*zeta-1)) : alpha;
  const numerator=id==="rlc-low"?[1]:id==="rlc-band"?[0,r*c]:[0,0,l*c];
  return {numerator,denominator:[1,r*c,l*c],frequency:wn,tau:1/slow,damping:zeta,duration:Math.max(6/slow,2*Math.PI/wn*2)};
}

// Zero-state unit-step response. RLC outputs use capacitor voltage, resistor voltage and KVL.
export function stepResponse(id: CircuitId, parts: Components, time: number) {
  const {r,l,c}=parts;
  const model=circuitModel(id,parts);
  if(model.damping===null){
    const low=-Math.expm1(-time/model.tau);
    return id.endsWith("low")?low:1-low;
  }
  const wn=model.frequency,alpha=r/(2*l);
  let vc:number,derivative:number;
  if(Math.abs(alpha/wn-1)<1e-6){
    const decay=Math.exp(-wn*time);
    vc=1-decay*(1+wn*time);derivative=wn*wn*time*decay;
  }else if(alpha<wn){
    const wd=Math.sqrt(wn*wn-alpha*alpha),decay=Math.exp(-alpha*time);
    vc=1-decay*(Math.cos(wd*time)+alpha/wd*Math.sin(wd*time));
    derivative=wn*wn/wd*decay*Math.sin(wd*time);
  }else{
    const root=Math.sqrt(alpha*alpha-wn*wn);
    const p1=-wn*wn/(alpha+root),p2=-alpha-root;
    const e1=Math.exp(p1*time),e2=Math.exp(p2*time);
    vc=1+(p2*e1-p1*e2)/(p1-p2);
    derivative=wn*wn*(e1-e2)/(p1-p2);
  }
  const vr=r*c*derivative;
  if(id==="rlc-low")return vc;
  if(id==="rlc-band")return vr;
  return 1-vc-vr;
}
