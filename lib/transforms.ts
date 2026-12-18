import {parseTransfer} from './bode';
export type Mode='series'|'fourier'|'inverse-fourier'|'laplace'|'inverse-laplace'|'z'|'dft'|'idft';
export type Config={mode:Mode;expression:string;imaginary:string;period:number;harmonics:number;start:number;end:number;extent:number;sigma:number;radius:number;samples:string};
export type Point={x:number;y:number};
export type Graph={title:string;xlabel:string;ylabel:string;lines:{name:string;color:string;points:Point[]}[];stems?:boolean};
export type Step={title:string;text:string;tex?:string};
export type Result={title:string;kind:string;steps:Step[];graphs:Graph[];rows?:{n:number;a:number;b:number;mag:number;phase:number}[];warnings:string[]};
export const fmt=(v:number)=>Math.abs(v)<1e-12?"0":Number(v.toPrecision(6)).toString();
const palette=['#ad3632','#35648a','#66833a'];
// Small mathematical parser: no eval, JavaScript, property access or arbitrary calls.
export function compile(source:string,variable='t'):(x:number)=>number {
 const tokens=source.match(/(?:\d*\.\d+|\d+\.?\d*)(?:e[+-]?\d+)?|[a-zA-Z]+|[+\-*/^(),]/g)||[];
 if(tokens.join('')!==source.replace(/\s/g,'')||tokens.length>200)throw Error('Use numbers, '+variable+', pi, e, + − * / ^, and the listed functions. Use * for multiplication.');
 let i=0;type Fn=(x:number)=>number;
 const functions:Record<string,(v:number)=>number>={floor:Math.floor,sin:Math.sin,cos:Math.cos,tan:Math.tan,exp:Math.exp,log:Math.log,sqrt:Math.sqrt,abs:Math.abs,sign:Math.sign,u:v=>v>0?1:v<0?0:.5,rect:v=>Math.abs(v)<.5?1:Math.abs(v)===.5?.5:0,sinc:v=>Math.abs(v)<1e-10?1:Math.sin(v)/v};
 function atom():Fn{let token=tokens[i++];if(token==='('){const f=sum();if(tokens[i++]!==')')throw Error('Close each parenthesis.');return f}if(token===variable)return x=>x;if(token==='pi')return()=>Math.PI;if(token==='e')return()=>Math.E;if(functions[token]){if(tokens[i++]!=='(')throw Error('Functions need parentheses.');const f=sum();if(tokens[i++]!==')')throw Error('Close the function parenthesis.');return x=>functions[token](f(x))}if(token&&Number.isFinite(Number(token)))return()=>Number(token);throw Error('Unrecognized term: '+(token||'end of expression'))}
 function power():Fn{const a=atom();if(tokens[i]==='^'){i++;const b=unary();return x=>a(x)**b(x)}return a}
 function unary():Fn{if(tokens[i]==='-'){i++;const f=unary();return x=>-f(x)}if(tokens[i]==='+'){i++;return unary()}return power()}
 function product():Fn{let a=unary();while(tokens[i]==='*'||tokens[i]==='/'){const op=tokens[i++],left=a,right=unary();a=x=>op==='*'?left(x)*right(x):left(x)/right(x)}return a}
 function sum():Fn{let a=product();while(tokens[i]==='+'||tokens[i]==='-'){const op=tokens[i++],left=a,right=product();a=x=>op==='+'?left(x)+right(x):left(x)-right(x)}return a}
 const f=sum();if(i!==tokens.length)throw Error('Unexpected term. Write multiplication explicitly, e.g. 2*t.');return x=>{const v=f(x);if(!Number.isFinite(v)||Math.abs(v)>1e100)throw Error('Expression is undefined or too large in the selected window. Check singularities and units.');return v};
}
const sample=(f:(x:number)=>number,a:number,b:number,n=500)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;const y=f(x);if(!Number.isFinite(y))throw Error("The result overflows in this window. Reduce the range.");return{x,y}});
const graph=(title:string,xlabel:string,ylabel:string,points:Point[],name=title):Graph=>({title,xlabel,ylabel,lines:[{name,color:palette[0],points}]});
function complexGraphs(xs:number[],re:number[],im:number[],label:string){const mag=re.map((r,i)=>Math.hypot(r,im[i])),peak=Math.max(...mag,1e-12);return [graph('Magnitude spectrum',label,'Magnitude',xs.map((x,i)=>({x,y:mag[i]}))),graph('Phase spectrum',label,'Phase (rad)',xs.map((x,i)=>({x,y:mag[i]<peak*1e-7?NaN:Math.atan2(im[i],re[i])}))),{title:'Real and imaginary parts',xlabel:label,ylabel:'Value',lines:[{name:'Real',color:palette[0],points:xs.map((x,i)=>({x,y:re[i]}))},{name:'Imaginary',color:palette[1],points:xs.map((x,i)=>({x,y:im[i]}))}]}]}
function grid(f:(x:number)=>number,a:number,b:number,n:number){const h=(b-a)/n;return{h,x:Array.from({length:n},(_,i)=>a+(i+.5)*h),y:Array.from({length:n},(_,i)=>f(a+(i+.5)*h))}}
function spectrum(g:ReturnType<typeof grid>,ws:number[],sigma=0){return ws.map(w=>g.x.reduce((s,t,i)=>{const v=g.y[i]*Math.exp(-sigma*t)*g.h;return [s[0]+v*Math.cos(w*t),s[1]-v*Math.sin(w*t)]},[0,0]))}
export function solve(c:Config):Result{
 for(const key of ['period','harmonics','start','end','extent','sigma','radius'] as const)if(!Number.isFinite(c[key]))throw Error('All parameters must be finite numbers.');
 if(c.end<=c.start||c.extent<=0||c.extent>10000||c.period<=0||c.radius<=0||c.harmonics<1||c.harmonics>80||!Number.isInteger(c.harmonics))throw Error('Use end > start, positive period/radius, 1–80 integer harmonics, and frequency/time extent between 0 and 10000.');
 const result:Result={title:'',kind:'Numerical approximation',steps:[],graphs:[],warnings:[]};
 const add=(title:string,text:string,tex?:string)=>result.steps.push({title,text,tex});
 if(c.mode==='inverse-laplace'){
 const {numerator:n,denominator:d}=parseTransfer(c.expression);if(d.length<2||d.length>3||n.length>=d.length)throw Error('Inverse Laplace supports strictly proper rational functions with a linear or quadratic denominator, including repeated and complex poles. Example: (s+3)/(s^2+4*s+13).');
 let f:(t:number)=>number,formula:string,roc:number;
 add('Choose the causal solution','Use the unilateral Laplace transform, with the result zero for t < 0.');
 if(d.length===2){const p=-d[0]/d[1],a=n[0]/d[1];roc=p;f=t=>a*Math.exp(p*t);formula=`${fmt(a)}e^{${fmt(p)}t}u(t)`;add('Isolate the first-order pole',`Pole p = ${fmt(p)}, residue A = ${fmt(a)}.`,`F(s)=\\frac{${fmt(a)}}{s-(${fmt(p)})}`)}else{
 const a=d[1]/(2*d[2]),q=d[0]/d[2]-a*a,A=(n[1]||0)/d[2],B=n[0]/d[2]-A*a;
 add('Normalize and complete the square',`Divide by ${fmt(d[2])}. The numerator becomes A(s+α)+B with A=${fmt(A)}, α=${fmt(a)}, B=${fmt(B)}.`,`F(s)=\\frac{${fmt(A)}(s+${fmt(a)})+${fmt(B)}}{(s+${fmt(a)})^2+(${fmt(q)})}`);
 if(Math.abs(q)<1e-10){roc=-a;f=t=>(A+B*t)*Math.exp(-a*t);formula=`(${fmt(A)}+${fmt(B)}t)e^{${fmt(-a)}t}u(t)`;add('Repeated pole','Use L⁻¹{1/(s+α)}=e⁻αt and L⁻¹{1/(s+α)²}=t e⁻αt.');}
 else if(q>0){const w=Math.sqrt(q);roc=-a;f=t=>Math.exp(-a*t)*(A*Math.cos(w*t)+B/w*Math.sin(w*t));formula=`e^{${fmt(-a)}t}\\left[${fmt(A)}\\cos(${fmt(w)}t)+${fmt(B/w)}\\sin(${fmt(w)}t)\\right]u(t)`;add('Match shifted sine and cosine pairs',`The damped angular frequency is ${fmt(w)} rad/s. Divide the sine coefficient by this frequency.`)}else{const v=Math.sqrt(-q),p=-a+v,r=-a-v,C=(A+B/v)/2,D=(A-B/v)/2;roc=p;f=t=>C*Math.exp(p*t)+D*Math.exp(r*t);formula=`[${fmt(C)}e^{${fmt(p)}t}+${fmt(D)}e^{${fmt(r)}t}]u(t)`;add('Separate two real poles',`p₁=${fmt(p)}, p₂=${fmt(r)}. Partial-fraction residues are ${fmt(C)} and ${fmt(D)}.`)}
 }
 result.title='Inverse Laplace transform';result.kind='Analytical solution (rounded display)';add('Write the answer',`Causal ROC: Re(s) > ${fmt(roc)}.`,`f(t)=${formula}`);result.graphs=[graph('Recovered time signal','Time t (s)','f(t)',sample(t=>t<0?0:f(t),Math.min(0,c.start),c.end))];return result;
 }
 if(c.mode==='dft'||c.mode==='idft'||c.mode==='z'){
 const parse=(s:string)=>s.trim().split(/[\s,]+/).map(Number);const real=parse(c.samples),imag=c.mode==='idft'?parse(c.imaginary):real.map(()=>0);if(real.length<2||real.length>128||real.some(x=>!Number.isFinite(x))||imag.some(x=>!Number.isFinite(x))||imag.length!==real.length)throw Error('Enter 2–128 finite samples separated by commas. IDFT real and imaginary lists must have equal lengths.');
 const N=real.length,inverse=c.mode==='idft',z=c.mode==='z',xs=z?Array.from({length:401},(_,i)=>-Math.PI+2*Math.PI*i/400):real.map((_,i)=>i);
 const vals=xs.map(k=>real.reduce((s,r,n)=>{const angle=z?-k*n:(inverse?1:-1)*2*Math.PI*k*n/N,scale=(z?c.radius**(-n):1)/(inverse?N:1);return[s[0]+scale*(r*Math.cos(angle)-imag[n]*Math.sin(angle)),s[1]+scale*(r*Math.sin(angle)+imag[n]*Math.cos(angle))]},[0,0]));
 result.title=z?'Z-transform of a finite sequence':inverse?'Inverse discrete Fourier transform':'Discrete Fourier transform';result.kind='Finite sum (floating-point)';
 add('Index the input',`${N} samples indexed from 0 to ${N-1}. ${z?'The sequence is zero outside these indices.':'The DFT treats this block as one period.'}`);
 add('Apply the definition',z?`Evaluate on z=${fmt(c.radius)}eʲω; ω is rad/sample.`:inverse?'Use the positive exponential and the 1/N normalization.':'Use the negative exponential; no forward normalization.',z?'X(z)=\\sum_{n=0}^{N-1}x[n]z^{-n}':inverse?'x[n]=\\frac1N\\sum_{k=0}^{N-1}X[k]e^{j2\\pi kn/N}':'X[k]=\\sum_{n=0}^{N-1}x[n]e^{-j2\\pi kn/N}');
 add('Expand one output',`At ${z?'ω':'index'}=${fmt(xs[0])}, the real sum is ${fmt(vals[0][0])}, and the imaginary sum is ${fmt(vals[0][1])}. Each term contributes x·cos(θ) to the real part and x·sin(θ) to the imaginary part.`);
 if(z){add('Polynomial and convergence','A finite right-sided sequence converges for all finite z ≠ 0 (z=0 is allowed only if all samples after n=0 vanish).',`X(z)=${real.map((v,i)=>`${i?' + ':''}(${fmt(v)})${i?`z^{-${i}}`:''}`).join('')}`)}
 result.graphs=[graph('Input samples',inverse?'Bin k':'Sample n',inverse?'Re X[k]':'x[n]',real.map((y,x)=>({x,y}))),...complexGraphs(xs,vals.map(v=>v[0]),vals.map(v=>v[1]),z?'ω (rad/sample)':inverse?'Sample n':'Bin k')];result.graphs.forEach(g=>g.stems=!z);result.rows=xs.filter((_,i)=>!z||i%20===0).map(x=>{const i=xs.indexOf(x),[a,b]=vals[i];return{n:x,a,b,mag:Math.hypot(a,b),phase:Math.hypot(a,b)<1e-10?NaN:Math.atan2(b,a)}});return result;
 }
 const variable=c.mode==='inverse-fourier'?'w':'t',f=compile(c.expression,variable);
 if(c.mode==='series'){
 const T=c.period,w0=2*Math.PI/T,N=c.harmonics,g=grid(f,c.start,c.start+T,4096),mean=g.y.reduce((a,b)=>a+b,0)/g.y.length;
 const rows=Array.from({length:N},(_,i)=>{const n=i+1,a=2*g.y.reduce((s,y,k)=>s+y*Math.cos(n*w0*g.x[k]),0)/g.y.length,b=2*g.y.reduce((s,y,k)=>s+y*Math.sin(n*w0*g.x[k]),0)/g.y.length,mag=Math.hypot(a,b);return{n,a,b,mag,phase:mag<1e-9?NaN:Math.atan2(-b,a)}});
 const recon=(t:number)=>mean+rows.reduce((s,r)=>s+r.a*Math.cos(r.n*w0*t)+r.b*Math.sin(r.n*w0*t),0),periodic=(t:number)=>f(c.start+((t-c.start)%T+T)%T);
 result.title='Trigonometric Fourier series';result.rows=[{n:0,a:2*mean,b:0,mag:Math.abs(mean),phase:mean<0?Math.PI:0},...rows];
 add('Define one period',`Repeat the input on [${fmt(c.start)}, ${fmt(c.start+T)}). T=${fmt(T)} s and ω₀=${fmt(w0)} rad/s.`,`\\omega_0=\\frac{2\\pi}{T}`);
 add('Find the DC coefficient',`4096 midpoint samples give a₀=${fmt(2*mean)}; the DC value is a₀/2=${fmt(mean)}.`,`a_0=\\frac2T\\int_{t_0}^{t_0+T} f(t)\\,dt`);
 add('Project onto each harmonic','Multiply by cosine or sine, integrate over a full period, then multiply by 2/T. Orthogonality isolates one coefficient.',`a_n=\\frac2T\\int_{t_0}^{t_0+T}f(t)\\cos(n\\omega_0t)\\,dt,\\quad b_n=\\frac2T\\int_{t_0}^{t_0+T}f(t)\\sin(n\\omega_0t)\\,dt`);
 add('Evaluate the first harmonic',`a₁=${fmt(rows[0].a)}, b₁=${fmt(rows[0].b)}. The table below repeats this calculation for every selected harmonic.`,`a_1\\approx\\frac{2}{4096}\\sum_{k=0}^{4095}f(t_k)\\cos(\\omega_0t_k),\\quad t_k=t_0+(k+\\tfrac12)\\frac{T}{4096}`);
 add('Assemble the series',`Use ${N} harmonics. This is the calculated partial sum; coefficients below are numerical.`,`f_N(t)=${fmt(mean)}+\\sum_{n=1}^{${N}}[a_n\\cos(n\\omega_0t)+b_n\\sin(n\\omega_0t)]`);
 add('Convert to amplitude and phase','The plotted one-sided amplitude is Cₙ; the phase convention is Cₙ cos(nω₀t+φₙ). DC amplitude is |a₀/2|.',`C_n=\\sqrt{a_n^2+b_n^2},\\quad\\phi_n=\\operatorname{atan2}(-b_n,a_n)`);
 const power=g.y.reduce((s,y)=>s+y*y,0)/g.y.length,partial=mean*mean+rows.reduce((s,r)=>s+(r.a*r.a+r.b*r.b)/2,0);add('Check Parseval and truncation',`Mean-square input ≈ ${fmt(power)}; retained harmonic power ≈ ${fmt(partial)}. Missing power ≈ ${fmt(Math.max(0,power-partial))}.`,`\\frac1T\\int_T f^2(t)dt=\\frac{a_0^2}{4}+\\frac12\\sum_{n=1}^{\\infty}(a_n^2+b_n^2)`);
 result.graphs=[{title:'Waveform and Fourier reconstruction',xlabel:'Time t (s)',ylabel:'Amplitude',lines:[{name:'Periodic input',color:palette[1],points:sample(periodic,c.start-T,c.start+2*T,1200)},{name:`${N}-harmonic reconstruction`,color:palette[0],points:sample(recon,c.start-T,c.start+2*T,1200)}]},graph('Reconstruction error','Time t (s)','f − fN',sample(t=>periodic(t)-recon(t),c.start,c.start+T,600)),{...graph('Harmonic amplitudes','Harmonic n','Cn',result.rows.map(r=>({x:r.n,y:r.mag}))),stems:true},{...graph('Harmonic phases','Harmonic n','Phase (rad)',result.rows.map(r=>({x:r.n,y:r.phase}))),stems:true}];result.graphs.push({title:'Individual harmonic components',xlabel:'Time t (s)',ylabel:'Amplitude',lines:rows.slice(0,5).map((r,i)=>({name:`Harmonic ${r.n}`,color:['#ad3632','#35648a','#66833a','#9b5da2','#bf8036'][i],points:sample(t=>r.a*Math.cos(r.n*w0*t)+r.b*Math.sin(r.n*w0*t),c.start,c.start+T,600)}))});result.warnings=['Discontinuities produce Gibbs overshoot. At a jump, the series converges to the midpoint of the limits. Coefficients use numerical quadrature, not symbolic integration.'];return result;
 }
 const inv=c.mode==='inverse-fourier',lap=c.mode==='laplace';if(lap&&c.start!==0)throw Error('Unilateral Laplace integration starts at 0. Set the window start to 0.');
 const h=compile(inv?c.imaginary:'0',variable),g=grid(f,c.start,c.end,4096),xs=Array.from({length:401},(_,i)=>inv?c.extent*i/400:-c.extent+2*c.extent*i/400);
 let vals:number[][];
 if(inv){const gi=grid(h,c.start,c.end,4096);vals=xs.map(t=>g.x.reduce((s,w,i)=>[s[0]+(g.y[i]*Math.cos(w*t)-gi.y[i]*Math.sin(w*t))*g.h/(2*Math.PI),s[1]+(g.y[i]*Math.sin(w*t)+gi.y[i]*Math.cos(w*t))*g.h/(2*Math.PI)],[0,0]));}else vals=spectrum(g,xs,lap?c.sigma:0);
 if(vals.flat().some(v=>!Number.isFinite(v)))throw Error('Transform overflow. Reduce the window or adjust σ.');
 result.title=inv?'Inverse Fourier transform':lap?'Unilateral Laplace transform':'Continuous Fourier transform';
 add('Choose the convention',inv?'Angular frequency convention, including the 1/(2π) inverse factor.':lap?`Compute on the vertical s-plane line s=${fmt(c.sigma)}+jω. This is a finite-window estimate, not a proof of convergence.`:'Angular frequency ω in rad/s; the forward transform has no normalization factor.',inv?'f(t)=\\frac1{2\\pi}\\int_{-\\infty}^{\\infty}F(\\omega)e^{j\\omega t}d\\omega':lap?'F(s)=\\int_0^\\infty f(t)e^{-st}dt':'F(\\omega)=\\int_{-\\infty}^{\\infty}f(t)e^{-j\\omega t}dt');
 add('Set the integration window',`Integrate from ${fmt(c.start)} to ${fmt(c.end)} with 4096 midpoint samples. Δ=${fmt(g.h)}. Values outside the window are omitted.`);
 add('Separate real and imaginary parts',inv?'Expand (Fr+jFi)(cos ωt+j sin ωt) before integrating.':'Euler’s identity separates cosine and negative sine integrals.',inv?'\\Re f=\\frac1{2\\pi}\\int(F_r\\cos\\omega t-F_i\\sin\\omega t)d\\omega':'\\Re F=\\int f(t)e^{-\\sigma t}\\cos(\\omega t)dt,\\quad\\Im F=-\\int f(t)e^{-\\sigma t}\\sin(\\omega t)dt');
 add('Evaluate the sums',`At ${inv?'t':'ω'}=${fmt(xs[200])}: real=${fmt(vals[200][0])}, imaginary=${fmt(vals[200][1])}. ${!lap?'For Fourier, σ=0.':''}`,'\\int_a^b q(x)dx\\approx\\Delta x\\sum_{k=0}^{4095}q(a+(k+\\tfrac12)\\Delta x)');
 add('Interpret the plots','Magnitude is √(Re²+Im²); phase is atan2(Im,Re). Phase is hidden where magnitude is effectively zero.');

 if(lap){
 const normalized=c.expression.replace(/\s/g,'');
 const match=normalized.match(/^exp\((-?\d+(?:\.\d+)?)\*t\)$/);
 if(match){const rate=Number(match[1]);add('Analytical cross-check: exponential',`For this input, f(t)=exp(${rate}t). Combine the exponents, integrate, and apply the limit at infinity. This step is valid only for Re(s)>${rate}.`,`F(s)=\\int_0^\\infty e^{-(s-(${rate}))t}dt=\\left[\\frac{-e^{-(s-(${rate}))t}}{s-(${rate})}\\right]_0^\\infty=\\frac1{s-(${rate})}`);if(c.sigma<=rate)result.warnings.push('The chosen σ lies outside the ROC for this exponential. The plotted finite-window integral is NOT the convergent Laplace transform.');}
 }
 if(c.mode==='fourier'&&c.expression.replace(/\s/g,'')==='rect(t/2)')add('Analytical cross-check: rectangular pulse','The pulse is 1 from −1 to 1 and zero elsewhere. Integrating the complex exponential gives this exact transform; the value at ω=0 follows by the limit.', 'F(\\omega)=\\int_{-1}^1e^{-j\\omega t}dt=\\frac{2\\sin\\omega}{\\omega},\\quad F(0)=2');
 result.graphs=[graph(inv?'Input spectrum (real part)':'Input time signal',inv?'ω (rad/s)':'Time t (s)',inv?'Re F(ω)':'f(t)',sample(f,c.start,c.end)),...complexGraphs(xs,vals.map(v=>v[0]),vals.map(v=>v[1]),inv?'Time t (s)':'ω (rad/s)')];
 if(inv){result.graphs[1].title='Recovered signal magnitude';result.graphs[2].title='Recovered signal phase';result.graphs[3].title='Recovered time signal';result.graphs[0].lines.push({name:'Imaginary',color:palette[1],points:sample(h,c.start,c.end)})}
 result.warnings=['Finite-window numerical integration: enlarge the window and compare results to check truncation. The chosen grid can miss very rapid oscillations or narrow pulses. Impulses and distribution-valued transforms are not supported as ordinary functions.',...(lap?['A finite integral can exist even when the infinite Laplace transform diverges. Choose σ inside the true region of convergence.']:[])];
 if(!inv){const coarse=spectrum(grid(f,c.start,c.end,2048),[xs[0],xs[200],xs[400]],lap?c.sigma:0),err=Math.max(...coarse.map((v,i)=>Math.hypot(v[0]-vals[i*200][0],v[1]-vals[i*200][1])));add('Check numerical resolution',`Doubling 2048 to 4096 samples changed the result by at most ${fmt(err)} at the two endpoints and centre. This checks these three points only and does not bound window truncation.`)}
 return result;
}
