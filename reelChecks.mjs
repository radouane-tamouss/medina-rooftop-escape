import assert from 'node:assert/strict'
import {freeMove,solids} from './roam.js'
import {run} from './course.js'
import {take,routeX as x,terraces} from './reel.js'
for(const [a,b,top] of terraces)solids.push({x,w:4,s:(a+b)/2,d:(b-a)/2,top,bottom:-9.5})
for(const [s,y] of [[7,.45],[82,.2]])solids.push({x,w:3.8,s,d:.25,top:y+1.01,bottom:y})
solids.push({x,w:4,s:62,d:.07,bottom:1.29,top:2.91})
function spawn(){return Object.assign(run(),{x,y:.45,ds:0,v:0,wallTime:0,save:0,safe:{x,s:0,y:.45}})}
for(const offset of [-.69,0,.82]){
 const p=spawn(),events=[]
 for(let i=0;i<3;i++){
  let stage=take(i)
  while(!stage.fail&&!stage.done&&p.t<20){
   const s=p.s
   const jump=!!p.hang||p.ground&&[7,14,33,43,69,82,89].some(n=>s>n-(n===33?2.95:n===7||n===82?2.15:1.36)-offset&&s<n-.2)
   freeMove(p,{dir:0,yaw:0,fast:true,forward:1,jump,duck:s>43&&s<53.8||s>59&&s<63},1/120,a=>events.push(a))
   stage.update(p,1/120)
  }
  assert(stage.done&&!stage.fail,stage.fail||'Timeout')
 }
 for(const action of ['speed','stepUp','hang','roll'])assert(events.includes(action),action)
}
for(const [speed,move] of [[4.9,'safety'],[8,'feet']]){
 const p=Object.assign(spawn(),{s:5,v:speed,ds:speed})
 freeMove(p,{dir:0,yaw:0,fast:speed>6,forward:1,jump:speed<6,feet:speed>6},1/120,()=>{})
 assert.equal(p.action,move)
 while(p.trick){
  freeMove(p,{},1/120,()=>{})
  if(Math.abs(p.s-7)<.25)assert(p.y>1.46)
 }
 assert(p.ground&&p.s>8)
}
const p=Object.assign(spawn(),{s:32.76,ground:false,hang:{wx:0,ws:-1,b:solids[2]}})
freeMove(p,{forward:-1,jump:true},1/120,()=>{})
assert(p.ds<0&&p.vy>0&&!p.hang)
console.log('All story missions, three jump timings, both additional vaults and back eject passed')
