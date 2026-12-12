// node tests/academic.mjs   •   no external dependencies
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const read=n=>readFileSync(new URL('../docs/'+n,import.meta.url),'utf8')
const model=(name,keys)=>{
  const code=read(name+'.js')
  // Expose lexical model functions in a test-only copy. No DOM emulation.
  let kernel
  Function('register','capture',code.replace("register('"+name+"'",'capture({'+keys+'});register(\''+name+'\''))(()=>{},x=>kernel=x)
  return kernel
}
let count=0
const near=(a,b,t=1e-6)=>{assert.ok(Math.abs(a-b)<=t, a+' ≠ '+b);count++}
const F=model('fund','section,shear,steel')
for(let fc of [21,28,35,42])for(let A=400;A<=4000;A+=50){
 const {x,n}=F.section(fc,A)
 near(150*x*x,n*A*(450-x),1e-5)
}
near(F.shear(100,0).t,1);near(F.shear(100,250).t,0);near(F.steel(.003),400)
const B=model('beam','beam,transverse')
for(let kind of ['S','D','T'])for(let A=400;A<=5200;A+=50){
 const r=B.beam(A,kind)
 near(r.R,0,1e-4)
 for(let e=1;e<=10;e++) near(B.beam(A,kind,.0003*e,true).R,0,1e-4)
}
near(B.beam(1200,'S').M,236.47865546)
near(B.transverse(150,45,900).Vs,2*Math.PI*25*400*533/150000)
const C=model('column','section,audit')
near((C.audit().match(/✓/g)||[]).length,6)
const col=C.section(400,500,28,400,500)
for(let i=0;i<180;i+=5)for(let c=10;c<1000;c+=20){
 const a=col.plane(i).at(c),b=col.plane(i+180).at(c)
 near(a.P,b.P);near(a.X,-b.X,1e-4);near(a.Y,-b.Y,1e-4)
 assert.ok(a.phi>=.65&&a.phi<=.9)
}
const S=model('slab','contact,panel,punching')
for(let i=0;i<49;i++){
 const r=S.contact(2,3,800,i/50)
 near(r.force,800);near(r.centroid,i/50)
}
for(let two of [true,false]){let p=S.panel(4,6,10,two);near(2*(p.short+p.long),240)}
near(S.punching(300,300,200,28,500,10).b0,2000)
const D=model('detail','bond,service,stm')
for(let w=1;w<=50;w++){
 const r=D.service(6,w,1800,28)
 assert.ok(r.Ie>=r.Icr&&r.Ie<=r.Ig&&r.delta>0)
 near(D.stm(w,4,1.2).t*1.2,w)
}
near(D.bond(16,28,50,1,2,50).ld,420*.8*16/(1.1*Math.sqrt(28)*2.5))
const P=model('practice','frame,bank')
for(let s=2;s<=4;s+=.5)for(let L=1;L<=4;L++){
 const r=P.frame(6,s,4,L,2)
 near(2*r.edge+r.p,24*r.w+24)
 near(r.gross*4,r.p+38.4)
}
const tasks=P.bank(a=>a[0]);near(tasks.length,12);assert.ok(tasks.every(a=>Number.isFinite(a[2])))
const chapters=Function('let window={};'+read('chapters.js')+';return window.chapters')()
near(chapters.length,27);chapters.forEach((c,i)=>assert.ok(c.includes('Chapter '+(i+1)+' ')))
for(const name of ['studio','review'])new Function(read(name+'.js'))
console.log(count+' numeric checks passed + bounds, syntax and chapter inventory')
