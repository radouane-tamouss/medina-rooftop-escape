import {passage} from './barriers.js'
import {chain} from './pursuit.js'
import assert from 'node:assert/strict'
import {run,roofs,move} from './course.js'
for(const r of roofs.filter(r=>['vault','room'].includes(r.kind))){
 const up=r.kind==='room'
 for(const link of [true,false]){
  for(const dt of [1/120,1/60]){
   const p=Object.assign(run(),{x:r.x-r.side*1.1,s:r.c-(up?3.55:2.36),i:r.i,done:r.i-1,y:r.y,v:8.5})
   const events=[]
   for(let i=0;i<400&&p.i===r.i&&!p.loss;i++){
    const jump=i===0||link&&i===Math.round((up?.54:.24)/dt)
    move(p,{jump,fast:true,dir:0},dt,a=>events.push(a))
    if(up&&Math.abs(p.s-r.c)<2)assert(p.y>=r.y+2.96)
    if(!up&&!link&&p.ground)break
   }
   assert(!p.loss&&!p.hit&&!p.grab&&p.ground,JSON.stringify({p,events}))
   assert.equal(p.i,r.i+Number(up||link))
   assert.equal(events.includes(up?'bound':'kongLeap'),link)
   if(link&&up)assert(events.includes('roll'))
   assert.equal(events.filter(e=>e==='plant').length,1)
  }
 }
}
console.log('High routes, dive rolls and linked vaults passed at 60 and 120 Hz')

// Play through all eleven alternate lines in a single chase.
const p=run(),counts={}
for(let i=0;i<9000&&!p.win&&!p.loss;i++){
 const r=roofs[p.i],n=roofs[r.i+1],z=r.c-p.s
 const aim=q=>q.kind==='room'?q.x-q.side*.77:passage(q)?.x??q.x
 const x=aim(n&&z<.5?n:r)
 const dir=p.flight||p.trick||p.pop?0:Math.max(-1,Math.min(1,(x-p.x)*1.54))
 const jump=p.ground&&(r.kind==='room'&&z<4.16&&z>2.18||r.kind==='vault'&&z<2.48&&z>0||r.b-p.s<2.03)||!!p.pop&&p.pop.time>.54&&!p.pop.bound||!!p.trick&&p.trick.time>.22&&!p.trick.link
 const duck=r.kind==='low'&&p.ground&&z<3.22&&z>-.48
 move(p,{fast:true,jump,dir,duck,kong:jump&&r.kind==='vault'&&p.ground},1/120,a=>{counts[a]=(counts[a]||0)+1;chain(p,a)})
}
assert(p.win&&!p.loss&&p.i===22)
assert.equal(counts.bound,5)
assert.equal(counts.kongLeap,6)
assert.equal(counts.clear,7)
assert.equal(counts.gap,3)
assert(!counts.bump&&!counts.grab)
console.log('Full 23-roof alternate route passed')
