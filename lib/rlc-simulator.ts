export type RlcSettings={r:number;l:number;c:number;rs:number;rl:number;esr:number;amplitude:number;frequency:number;v0:number;i0:number;duration:number;topology:'series'|'parallel';drive:'step'|'sine'|'pulse'|'free'};
export const rlcDefaults:RlcSettings={r:10,l:.1,c:.00001,rs:0,rl:0,esr:0,amplitude:1,frequency:159.154943,v0:0,i0:0,duration:.08,topology:'series',drive:'step'};
export const presets:Record<string,Partial<RlcSettings>>={damping:{r:40,l:4,c:.25,drive:'free',v0:1,duration:60},practice:{r:10,l:5,c:.002,drive:'free',v0:1,duration:6},resonance:{drive:'sine'},critical:{r:200,duration:.01},parallel:{r:1000,topology:'parallel',amplitude:.001}};
export function rlcModel(p:RlcSettings){const rt=p.r+p.rs+p.rl+p.esr,series=p.topology==='series';const a=series?0:-1/(p.r*p.c),b=(series?1:-1)/p.c,c=(series?-1:1)/p.l,d=series?-rt/p.l:-p.rl/p.l,det=a*d-b*c,alpha=-(a+d)/2,wn=Math.sqrt(det);return {a,b,c,d,det,alpha,wn,zeta:alpha/wn,rt,numerator:series?[1]:[p.rl,p.l],denominator:series?[1,rt*p.c,p.l*p.c]:[1+p.rl/p.r,p.l/p.r+p.rl*p.c,p.l*p.c]};}
export function simulateRlc(p:RlcSettings){
 if(Object.values(p).some(x=>typeof x==='number'&&!Number.isFinite(x)))throw Error('Enter finite numbers in every field.');
 if(p.r<=0||p.l<=0||p.c<=0||p.frequency<=0||p.duration<=0||p.rs<0||p.rl<0||p.esr<0)throw Error('R, L, C, frequency and duration must be positive. Loss resistances cannot be negative.');
 const m=rlcModel(p),{a,b,c,d,det,alpha}=m,cycles=(p.drive==='sine'||p.drive==='pulse')?p.frequency*p.duration:0,count=Math.max(1600,Math.ceil(cycles*120),Math.ceil(p.duration*m.wn/Math.PI*30));
 if(count>120000)throw Error('Reduce the duration or frequency: this combination exceeds the 120,000-step limit.');
 const dt=p.duration/count,delta=alpha*alpha-det;let k:number,z:number;
 if(Math.abs(delta)<1e-12*det){k=Math.exp(-alpha*dt);z=dt*k;}else if(delta>0){const root=Math.sqrt(delta),e1=Math.exp((-alpha+root)*dt),e2=Math.exp((-alpha-root)*dt);k=(e1+e2)/2;z=(e1-e2)/(2*root);}else{const w=Math.sqrt(-delta),e=Math.exp(-alpha*dt);k=e*Math.cos(w*dt);z=e*Math.sin(w*dt)/w;}
 const e00=k+z*(a+alpha),e01=z*b,e10=z*c,e11=k+z*(d+alpha),source=(t:number)=>p.drive==='free'?0:p.drive==='step'?p.amplitude:p.drive==='sine'?p.amplitude*Math.sin(2*Math.PI*p.frequency*t):((t*p.frequency)%1<.5?p.amplitude:0);
 let v=p.v0,i=p.i0,peakV=Math.abs(v),peakI=Math.abs(i),peakPower=p.topology==='series'?p.r*i*i:v*v/p.r;
 const points:{t:number;v:number;i:number;input:number;vr:number;vl:number;energy:number}[]=[];
 const record=(t:number)=>{const input=source(t);points.push({t,v,i,input,vr:p.topology==='series'?p.r*i:v,vl:p.topology==='series'?input-m.rt*i-v:v-p.rl*i,energy:.5*p.c*v*v+.5*p.l*i*i});};record(0);const stride=Math.max(1,Math.floor(count/2400));
 for(let j=0;j<count;j++){const u=source((j+.5)*dt),f0=p.topology==='series'?0:u/p.c,f1=p.topology==='series'?u/p.l:0,veq=(-d*f0+b*f1)/det,ieq=(c*f0-a*f1)/det,dv=v-veq,di=i-ieq;v=veq+e00*dv+e01*di;i=ieq+e10*dv+e11*di;peakV=Math.max(peakV,Math.abs(v));peakI=Math.max(peakI,Math.abs(i));peakPower=Math.max(peakPower,p.topology==='series'?p.r*i*i:v*v/p.r);if((j+1)%stride===0||j===count-1)record((j+1)*dt);}
 return {points,peakV,peakI,peakPower,model:m};
}
