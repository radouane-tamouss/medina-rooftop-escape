import assert from 'node:assert/strict'
import {run,roofs,line} from './course.js'
import {cross,onDeck} from './crossover.js'
import {chain} from './pursuit.js'

for(const rate of [60,120]){
 const p=Object.assign(run(),{v:7}),events=[]
 while(!p.win&&!p.loss&&p.t<80){
  const r=roofs[p.i],gap=r.b-p.s,z=r.c-p.s
  const first=p.i===0
  const style=first&&p.grinding&&gap<2.25?'kickflip':''
  const jump=p.ground&&(first?p.s>1&&!p.grinding:gap<1.04||r.kind==='vault'&&z>0&&z<2.1)
  cross(p,{style,jump,dir:Math.min(1,Math.max(-1,(line(p.s+1.4)-p.x)*2)),duck:r.kind==='low'&&z<2.7&&z>-.48},1/rate,a=>{
   events.push(a);chain(p,a)
   if(a==='speed')assert(!onDeck(p))
  })
 }
 assert(p.win,JSON.stringify([p.i,p.loss,p.s,events.slice(0,14)]))
 for(const e of ['roofGrind','kickflip','speed'])assert(events.includes(e),e)
 assert(p.longest>=3)
}
const p=run()
cross(p,{switch:true,dir:0},1/120,()=>{})
assert(!onDeck(p))
const speed=p.v
cross(p,{switch:true,dir:0},1/120,()=>{})
assert(onDeck(p)&&p.v>=speed)
console.log('Skate + Parkour grind, kickflip, vault, 23 roofs and board switching passed')
