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

import {flick} from './flick.js'
for(const [x,y,move] of [[0,-1,'ollie'],[.6,-.7,'flip'],[-.6,-.7,'heel'],[1,0,'shove']]){
 const stick={}
 assert.equal(flick(stick,0,.9,0),'')
 assert.equal(flick(stick,x,y,.14),move)
 assert.equal(flick(stick,x,y,.15),'')
 flick(stick,0,0,.2)
 flick(stick,.65,.7,.3)
 assert.equal(flick(stick,.5,-.7,.4),'tre')
}
const flat=()=>rollIn({x:5,s:-22,v:5,angle:0})
const rider=flat(),quick=flat()
for(let i=0;i<65;i++)skate(rider,{load:true},dt)
assert(rider.v<5&&rider.v>4)
skate(rider,{trick:'ollie'},dt)
skate(quick,{trick:'ollie'},dt)
assert(rider.vy>quick.vy+.9)
for(let i=0;i<24;i++)skate(quick,{},dt)
skate(quick,{trick:'flip'},dt)
for(let i=0;i<65;i++)skate(quick,{},dt)
assert(quick.bail&&quick.score===0)
const stopped=flat()
for(let i=0;i<180;i++)skate(stopped,{brake:i<80},dt)
assert.equal(stopped.v,0)
console.log('Flick directions, coast, charged pop, late flip and braking passed')

import {captured} from './nightLine.js'
assert(captured(0,{lastTrick:'heel'}))
assert(!captured(0,{lastTrick:'ollie'}))
assert(captured(1,clean)===false) // Last move was the flip out.
assert(captured(1,{lastTrick:'slide'}))
assert(captured(2,{chain:3}))
assert(!captured(2,{chain:2}))
assert(!captured(3,{chain:5}))
