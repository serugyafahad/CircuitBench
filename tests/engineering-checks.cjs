const esbuild=require('esbuild'),assert=require('node:assert/strict'),os=require('node:os'),path=require('node:path'),fs=require('node:fs');const temp=fs.mkdtempSync(path.join(os.tmpdir(),'circuitbench-'));
function load(file){const dest=path.join(temp,path.basename(file)+'.cjs');esbuild.buildSync({entryPoints:[file],bundle:true,platform:'node',format:'cjs',outfile:dest});return require(dest)}
const {solve,compile}=load('lib/transforms.ts'),{convolve}=load('lib/convolution.ts'),{simulateRlc,rlcDefaults}=load('lib/rlc-simulator.ts'),{stepResponse}=load('lib/circuits.ts');const near=(a,b,t=1e-5)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
const c={mode:'series',expression:'sign(sin(2*pi*t))',imaginary:'0',period:1,harmonics:15,start:0,end:12,extent:20,sigma:1,radius:1,samples:'1,0,-1,0'};
let r=solve(c);near(r.rows[1].b,4/Math.PI);near(r.rows[2].mag,0);assert.equal(r.graphs.length,5);
for(const T of [.4,2]){r=solve({...c,period:T,expression:`sign(cos(2*pi*t/${T})-cos(pi*0.3))`});near(r.rows[0].a/2,-.4,.001);near(r.rows[1].a,4*Math.sin(.3*Math.PI)/Math.PI,.001);}
r=solve({...c,mode:'fourier',expression:'rect(t/2)',start:-4,end:4});near(r.graphs[1].lines[0].points[200].y,2);
r=solve({...c,mode:'laplace',expression:'exp(-2*t)'});near(r.graphs[1].lines[0].points[200].y,1/3,2e-6);
for(const [expr,fn] of [['1/(s+2)^2',t=>t*Math.exp(-2*t)],['1/(s^2+2*s+10)',t=>Math.exp(-t)*Math.sin(3*t)/3],['1/((s+1)*(s+2))',t=>Math.exp(-t)-Math.exp(-2*t)]]){r=solve({...c,mode:'inverse-laplace',expression:expr});r.graphs[0].lines[0].points.forEach(p=>near(p.y,fn(p.x)));}
r=solve({...c,mode:'idft',samples:'0,2,0,2',imaginary:'0,0,0,0'});[1,0,-1,0].forEach((v,i)=>near(r.rows[i].a,v));
r=solve({...c,mode:'inverse-fourier',expression:'sqrt(pi)*exp(-w^2/4)',start:-12,end:12,extent:4});r.graphs[3].lines[0].points.forEach(p=>near(p.y,Math.exp(-p.x*p.x)));
for(const R of [10,200,500]){const p={...rlcDefaults,r:R};const a=simulateRlc(p);a.points.forEach(x=>near(x.v,stepResponse('rlc-low',p,x.t),1e-7));}
let a=simulateRlc({...rlcDefaults,drive:'free',v0:1});for(let i=1;i<a.points.length;i++)assert.ok(a.points[i].energy<=a.points[i-1].energy+1e-10);
for(const lag of [-1.5,-.5,0,.5,1.5])near(convolve('rect(t)','rect(t)',-2,2,lag).value,Math.max(0,1-Math.abs(lag)),.01);
near(compile('floor(t)')(1.9),1);assert.throws(()=>compile('window.alert(1)'));
const katex=require('katex');for(const mode of ['series','laplace','fourier','inverse-laplace','inverse-fourier','z','dft','idft']){r=solve({...c,mode,expression:mode==='inverse-laplace'?'1/(s+2)^2':mode==='inverse-fourier'?'exp(-w^2)':mode==='laplace'?'exp(-2*t)':c.expression,imaginary:mode==='idft'?'0,0,0,0':'0'});for(const s of r.steps)if(s.tex)katex.renderToString(s.tex,{throwOnError:true});}
console.log('PASS: Fourier, inverse transforms, parser, three damping cases, passive energy decay and convolution.');fs.rmSync(temp,{recursive:true});
