import assert from 'node:assert/strict'
import {racer,descend,center,routes,medals} from './descent.js'
// Drive from visual references along the same fixed-step controller.
// No changes to location, velocity or collision state during a run.
function testRun(route,strict,digital=false){
 const p=racer({...route,skate:true})
 while(!p.win&&!p.loss&&p.t<60){
 const r=route.stages[p.i],gap=r.b-p.s,z=r.c-p.s
 const off=Math.max(0,1-Math.abs(z-p.v*.21)/5)
 const dx=(r.kind==="v"&&z>0&&z<9.5?r.target:center(r,p.s+p.v*.36)+off*r.slot)-p.x
 const dir=digital?Math.sign(dx-.14*p.dx):Math.min(1,Math.max(-1,dx*.77-p.dx*.12))
 const jump=p.ground&&((r.kind==='v'&&z<2.15&&z>0)||gap<Math.max(.41,Math.min(1.5,p.v*.91-r.gap-.35))&&p.i<route.stages.length-1)
 const slide=r.kind==='s'&&z<2.28&&z>-.54
 descend(p,{dir,jump,trick:1,slide,brake:slide},1/120)
 }


 if(p.loss)console.log(p.i,p.x,p.s,p.v,p.dx,p.route.stages[p.i])
 assert(p.win,route.key+' '+p.loss)
 assert.equal(p.splits.length,route.stages.length-1)
 console.log(route.key,p.t,p.seals,p.board.points)
 return p
}
for(const route of routes('2026-12-19'))testRun(route)
