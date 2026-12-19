import assert from 'node:assert/strict'
import {racer,descend,center,routes,medals} from './descent.js'
// Drive from visual references along the same fixed-step controller.
// No changes to location, velocity or collision state during a run.
function testRun(route){
 const p=racer({...route,skate:true})
 while(!p.win&&!p.loss&&p.t<60){
 const r=route.stages[p.i],gap=r.b-p.s,z=r.c-p.s
 const off=Math.max(0,1-Math.abs(z-p.v*.21)/5)
 const dx=(r.kind==="v"&&z>0&&z<9.5?r.target:center(r,p.s+p.v*.36)+off*r.slot)-p.x
 const dir=Math.min(1,Math.max(-1,dx*.77-p.dx*.12))
 const jump=p.ground&&((r.kind==='v'&&z<2.15&&z>0)||gap<Math.max(.41,Math.min(1.5,p.v*.91-r.gap-.35))&&p.i<route.stages.length-1)
 const slide=r.kind==='s'&&z<2.28&&z>-.54
 descend(p,{dir,jump,trick:'flip',slide,brake:slide},1/120)
 }



 assert(p.win,route.key+' '+p.loss)
 assert.equal(p.splits.length,route.stages.length-1)
 assert.equal(medals(p),15)
 assert(p.board.points>0)
 return p
}
for(const route of routes('2026-12-19'))testRun(route)

import {rollIn,skate} from './skate.js'
const dt=1/120
// The starting bank launches directly toward a rail at full push.
function line(balance){
 const p=rollIn(),events=[]
 for(let i=0;i<420;i++){
  const dir=p.rail&&balance?.25:0
  skate(p,{push:true,dir,trick:p.rail&&balance&&p.s>-7?'flip':''},dt,a=>events.push(a))
 }
 assert(events.includes('lock'))
 return p
}
const clean=line(true)
assert(clean.tricks.has('grind')&&clean.tricks.has('flip'))
assert(clean.chain>=2)
assert(line(false).bail>0)
const slope=racer({...routes()[0],skate:true})
while(slope.s<19)descend(slope,{slide:true},dt)
descend(slope,{jump:true},dt)
assert(slope.board.lock)
while(slope.board.lock)descend(slope,{},dt)
assert.equal(slope.board.points,120)
assert(slope.vy>0)
console.log('Skate trials, rails, pop-outs, combinations and balance failures passed')
