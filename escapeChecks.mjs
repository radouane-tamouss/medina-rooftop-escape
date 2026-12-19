import assert from 'node:assert/strict'
import {run,move,roofs} from './course.js'
import {chain,catchPose} from './pursuit.js'
const d=1/120,dt=(p,options={},events=[])=>move(p,{fast:true,dir:0,...options},d,a=>{events.push(a);chain(p,a)})
const set=(i,offset,o={})=>Object.assign(run(),{i,x:roofs[i].mark,y:roofs[i].y,s:roofs[i].c-offset,done:i-1,v:8.25},o)
for(const [name,opts] of Object.entries({speed:{jump:true},kong:{kong:true},feet:{style:'feet'},reverse:{style:'reverse'},lazy:{jump:true,dir:1},safety:{jump:true,fast:false}})){
 const p=set(1,2.32,{v:name==='safety'?4.7:8.25,dx:name==='lazy'?3.4:0}),events=[]
 dt(p,opts,events)
 assert.equal(p.action,name)
 for(let i=0;p.trick&&i<160;i++){
  dt(p,{},events)
  if(Math.abs(p.s-roofs[1].c)<.22)assert(p.y>roofs[1].y+.98)
 }
 assert(p.ground&&!p.trick)
 assert.equal(events.filter(k=>k==='plant').length,1)
 assert(p.s>roofs[1].c+1.58)
}
for(let i of [2,5,9,14,18])for(let kick of [false,true]){
 const p=set(i,3.06),r=roofs[i],ev=[]
 dt(p,{jump:true},ev)
 assert(p.ride)
 for(let n=0;n<140;n++){
  dt(p,{jump:kick&&n===33},ev)
  if(p.s<r.c+2.18)assert((p.x-r.x)*r.side>.29)
  if(p.ground)break
 }
 assert(p.ground&&!p.loss&&!p.hit&&p.s<r.b&&p.s>r.c+1.8)
 assert.equal(ev.includes('pushOff'),kick)
}
for(let style of ['frontflip','backflip','twist']){
 const p=set(0,-5.9),ev=[]
 dt(p,{style},ev)
 assert(p.flip)
 for(let n=0;n<155&&!p.ground;n++)dt(p,{precision:true},ev)
 assert.equal(p.i,1);assert(!p.loss&&!p.flip&&ev.includes('precision'))
}
let p=run(),events=[]
dt(p,{dash:1},events);assert(p.dx>4&&events.includes('dodge'))
dt(p,{duck:true,jump:true},events);assert(events.includes('spring'))
p=set(1,6.5,{grab:.44,ground:false,y:-1.41,v:0})
dt(p,{jump:true},events)
for(let n=0;n<32;n++)dt(p)
assert(p.ground&&p.v>=6&&events.includes('cat'))
p=run()
for(let i=0;i<760&&!p.loss;i++){dt(p,{watch:true});assert(p.lead>0)}
assert.equal(p.loss,'Caught')
assert.equal(catchPose(0).reach,0)
assert.equal(catchPose(1).lock,1)
assert.equal(catchPose(2.48).dark,1)
console.log('Escape vaults, five wall runs and kicks, rotations, precision, slide jump, sidestep, cat grab and capture passed')
