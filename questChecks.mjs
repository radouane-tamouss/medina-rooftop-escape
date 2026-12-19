import assert from 'node:assert/strict'
import {createJournal,quests} from './quests.js'
let saved,events=[]
const store={setItem:(_,s)=>{saved=s},getItem:()=>saved}
const open=()=>createJournal(Array.from({length:6},()=>({x:0,s:0})),store,(...event)=>events.push(event))
let book=open()
const step=(idx,d=.4,aim=true)=>book.update({...book.points[book.active][idx],y:-9.49},d,true,aim,()=>{})
book.wear(2);assert.equal(book.coat,0)
book.select(0);step(2);step(2);assert.equal(book.steps[0],1)
book=open();book.select(0);assert.equal(book.steps[0],1)
step(0);step(1);step(3);assert(book.completed[0])
book.select(1);step(1);step(0);assert.equal(book.steps[1],0)
for(const v of quests[1].recipe){assert.equal(book.target({x:0,s:0}).idx,v);step(v)}
assert(book.completed[1])
for(const i of [2,5]){
 book.select(i);assert.equal(book.countdown,null);step(0);step(1,30)
 assert(book.failed&&!book.completed[i])
 for(const t of [.45,.9]){
  book.select(i,true);book.points[i].forEach((_,n)=>step(n,t))
  assert(book.completed[i]);assert.equal(book.best[i],(book.points[i].length-1)*.45)
 }
}
book.select(3)
const photos=[]
const capture=(s,aim)=>book.update({x:0,y:-9.4,s},.4,true,aim,n=>photos.push(n))
capture(-12,false);capture(-1,true);assert.equal(book.steps[3],0)
capture(-12,true);capture(-5,true);assert.deepEqual(photos,[0,1])
book.select(4);step(1);step(1);step(0);step(2);step(3);assert(book.completed[4])
book.select(6)
const jump=(s,y,trick)=>book.update({x:1,s,y,ground:!trick,trick},.05)
jump(16,-.45);jump(23,-.45);assert(book.failed)
book.select(6,true);jump(16,-.45);jump(20,.75,{touch:true,handS:20.55});jump(32,-.5)
book=open();assert(book.completed.every(Boolean));assert.equal(book.coat,7)
book.wear(1);assert.equal(open().coat,1)
console.log('All seven quest flows, failures, personal bests, save / resume and jacket selection passed')
