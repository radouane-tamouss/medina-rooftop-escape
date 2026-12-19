import assert from 'node:assert/strict'
import {run,move,line,roofs} from './course.js'
import {freeMove,solids,cables} from './roam.js'
let p,events
function setup(o){
 p=Object.assign(run(),{v:0,ds:0,wallTime:0,save:0,safe:{x:0,y:0,s:0}},o);events=[]
}
function advance(n,opt){
 for(let i=0;i<n;i++)freeMove(p,{yaw:0,dir:0,forward:0,...opt,jump:opt.jump&&i===0},1/120,a=>events.push(a))
}
solids.push({x:0,s:0,w:8,d:30,top:0,bottom:-10})
setup({});advance(130,{forward:1,fast:true});assert(p.s>7);advance(105,{jump:true,forward:1});assert(p.ground)
setup({y:2,ground:false,last:-1});advance(90,{duck:true});assert(events.includes('roll'))
setup({x:cables[0].x,s:cables[0].s});advance(220,{climb:true});console.log(p.s,p.travel);assert(p.zip&&p.s>20);advance(1,{jump:true});assert(!p.zip&&p.vy>3)
solids.push({x:1,s:0,w:.5,d:10,top:4,bottom:-10})
setup({x:.34,ds:7,ground:false,y:1,last:-1});advance(6,{forward:1,fast:true,dir:1});assert(p.wall);advance(1,{jump:true,dir:1});assert(p.dx<0&&p.vy>3)
solids[1].top=1.36
setup({x:.34});advance(62,{climb:true,dir:1});assert(p.y>=1.35)
setup({});for(let i=0;i<400&&!p.loss;i++)move(p,{dir:0,fast:true},1/120,()=>{})
assert(p.loss);console.log('Missed jump, sprint, landing, roll, zipline, jump release, wall run, kick and climb OK')
setup({x:.34,y:1,vy:-.8,ground:false,last:-1});advance(10,{dir:1,catchEdge:true});assert(p.hang)
advance(10,{dir:1,catchEdge:true});assert(p.s<0)
advance(65,{climb:true});assert(p.y>1.3)
setup({});advance(1,{spin:1});assert(p.flip&&p.vy>3);advance(128,{});assert(p.ground&&!p.flip)
setup({});advance(1,{dash:-1});assert(p.dx<-5&&p.vy>0)
console.log('Ledge catch, shimmy, pull-up, tuck and side hop OK')
// Free-run and chase use the same planted trajectory. Validate wall clearance
// against the actual feet coordinates, not only the state or event name.
solids.length=1
solids.push({x:0,s:3,w:3,d:.23,bottom:0,top:.985})
for(let kong of [false,true]){
 setup({s:1,v:8,ds:8})
 advance(1,{jump:!kong,kong,forward:1,fast:true});assert(p.trick)
 let ticks=0,clear=0
 while(p.trick&&ticks++<150){
  advance(1,{forward:1,fast:true})
  if(Math.abs(p.s-3)<.23){assert(p.y>.985);clear++}
 }
 assert(clear>3&&p.ground&&p.s>(kong?5.3:4.8))
 assert.equal(events.filter(e=>e==='plant').length,1)
 assert(events.includes(kong?'kong':'speed'))
}
solids.push({x:0,s:5,w:3,d:.34,bottom:0,top:2.8})
setup({s:1,v:8,ds:8});advance(1,{kong:true,forward:1,fast:true});assert(!p.trick)
solids.length=1
setup({ds:8,v:8});advance(65,{jump:true})
assert(p.s>4.1&&p.ds>7.7&&!p.ground)
advance(52,{precision:true});assert(p.ground&&p.v<.15&&events.includes('precision'))
setup({ds:8,v:8,y:2,ground:false,last:-1});advance(82,{duck:true,forward:1})
assert(p.roll&&p.v>7.2)
setup({});advance(120,{forward:1,dir:1,fast:true})
assert(Math.abs(p.v-8.45)<.001)
solids.push({x:0,s:0,w:3,d:3,bottom:2.03,top:2.25})
setup({});advance(22,{jump:true});assert(p.y<.4&&p.vy<0)
console.log('Vault clearance, blocked exit, air inertia, precision stop, roll energy, diagonal speed and ceiling checks passed')
for(const i of [4,8,16]){
 const r=roofs[i]
 setup({i,x:r.x+1.99,s:r.c+.24,y:r.y,done:i-1,v:8})
 for(let k=0;k<6;k++)move(p,{fast:true,dir:0},1/120,e=>events.push(e))
 assert(events.includes('bump')&&p.s<r.c+.3)
}
for(const i of [10,19]){
 const r=roofs[i]
 for(const duck of [false,true]){
  setup({i,x:r.x,s:r.c-.5,y:r.y,done:i-1,v:8})
  for(let k=0;k<8;k++)move(p,{fast:true,dir:0,duck},1/120,e=>events.push(e))
  assert(events.includes(duck?'clear':'bump'))
 }
}
console.log('Terrace passages and drying rug collisions passed')
