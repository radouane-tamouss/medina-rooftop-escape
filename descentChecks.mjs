import assert from 'node:assert/strict'
import {racer,descend,center,routes,medals} from './descent.js'
// Drive from visual references along the same fixed-step controller.
// No changes to location, velocity or collision state during a run.
function testRun(route,strict,digital=false){
 const p=racer(route,strict)
 while(!p.win&&!p.loss&&p.t<60){
 const r=route.stages[p.i],gap=r.b-p.s,z=r.c-p.s
 const off=Math.max(0,1-Math.abs(z-p.v*.21)/5)
 const dx=(r.kind==="v"&&z>0&&z<9.5?r.target:center(r,p.s+p.v*.205)+off*r.slot)-p.x
 const dir=digital?Math.sign(dx-.14*p.dx):Math.min(1,Math.max(-1,dx*.92))
 const jump=p.ground&&((r.kind==='v'&&z<1.9&&z>0)||gap<Math.max(.41,Math.min(1.5,p.v*.91-r.gap-.35))&&p.i<route.stages.length-1)
 const slide=r.kind==='s'&&z<2.28&&z>-.54
 descend(p,{dir,jump,slide,brake:slide},1/120)
 }


 assert(p.win,route.key+' '+p.loss)
 assert.equal(p.splits.length,route.stages.length-1)
 assert.equal(medals(p),15,route.key+' '+p.t)
 return p
}
for(const route of routes('2026-12-19')){
 testRun(route,false)
 testRun(route,true)
 testRun(route,true,true)
}
for(let n=0;n<365;n++){
 const key=new Date(Date.UTC(2027,0,1+n)).toISOString().slice(0,10)
 const q=routes(key)[3]
 assert.deepEqual(q,routes(key)[3])
 testRun(q,true)
}
const q=routes()[0]
function fail(options,stage=0,strict=false){
 const p=racer(q,strict,stage)
 for(let i=0;i<800&&!p.loss;i++)descend(p,options,1/120)
 return p.loss
}
assert.equal(fail({}),'Caught the rug')
assert.equal(fail({dir:1}),'Off the edge')
assert.equal(fail({slide:true}),'Short jump')
assert.equal(fail({},1),'Hit the gate')
assert.equal(fail({dir:.05},3,true),'Missed the gold seal')
const a=racer(q),b=racer(q)
for(let i=0;i<40;i++){
 descend(a,{dir:1,brake:true},1/120)
 descend(b,{dir:1},1/120)
}
assert(a.v<b.v&&a.dx>b.dx)
console.log('Downhill trials, both difficulty levels, four marks, 365 daily Expert courses, traction and failures passed')
