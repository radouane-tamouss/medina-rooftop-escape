// Finger travel is in CSS pixels. A stationary hold opens the pause menu.
// Each pointer owns its gesture until release, so a second thumb can jump.
import {flick} from './flick.js'
export function gestures({swap,chaseBoard,skating,playTrick,chase,canPlay,roam,airborne,look,jump,menu}){
 const touches=new Map()
 const g={forward:0,side:0,brace:0,climb:false,started:false,release:0}
 const clamp=v=>Math.max(-1,Math.min(1,v))
 function stop(id){
  const a=touches.get(id)
  if(!a)return
  clearTimeout(a.timer)
  if(a.role==='deck')g.load=false
  if(a.role==='ride'){g.forward=g.side=0}
  if(a.role==='move')g.forward=0
  if(a.role==='move'||a.role==='run'){g.side=0;g.release=0}
  touches.delete(id)
 }
 g.clear=()=>{
  for(const id of touches.keys())stop(id)
  g.side=g.forward=g.brace=g.release=0;g.climb=g.started=g.watch=false
 }
 g.tick=d=>{
  g.watch=chase()&&touches.size>1&&Array.from(touches.values()).every(a=>a.watching)
  g.brace=Math.max(0,g.brace-d)
  if(g.release>0){g.release-=d;if(g.release<=0)g.side=0}
 }
 // The compatibility click from a held finger can otherwise land on the
 // new pause dialog. A fresh touch on an actual menu button re-enables clicks.
 let gameplayPress=false
 addEventListener('click',e=>{
  if(gameplayPress&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
 },true)
 addEventListener('pointerdown',e=>{
  gameplayPress=false
  if((e.pointerType==='mouse'&&!skating())||!canPlay()||e.target.closest('dialog,button,a'))return
  gameplayPress=true;e.preventDefault()
  const id=e.pointerId,x=e.clientX,y=e.clientY
  const a={x,y,X:x,Y:y,t:performance.now(),stamp:e.timeStamp,role:skating()?(e.pointerType==='mouse'||x>=innerWidth*.5?'deck':'ride'):roam()?(x<innerWidth*.45?'move':'look'):'run'}
  a.timer=setTimeout(()=>{
   if(!touches.has(id)||!canPlay()||a.moved)return
   stop(id);menu()
  },480)
  touches.set(id,a)
  if(chaseBoard?.()&&touches.size===2&&Array.from(touches.values()).every(a=>!a.moved)){
   for(const ptr of touches.values()){
    ptr.moved=ptr.consumed=true;clearTimeout(ptr.timer)
   }
   g.side=0;swap()
  }else if(chase()&&touches.size===2&&Array.from(touches.values()).every(a=>!a.moved)){
   for(const ptr of touches.values()){
    ptr.moved=ptr.watching=ptr.consumed=true;clearTimeout(ptr.timer)
   }
  }
  e.target.setPointerCapture?.(id)
 },{passive:false})
 addEventListener('pointermove',e=>{
  const a=touches.get(e.pointerId)
  if(!a||!canPlay())return
  const x=e.clientX,y=e.clientY,dx=x-a.x,dy=y-a.y,dt=performance.now()-a.t
  const dist=Math.hypot(dx,dy)
  if(dist>9){a.moved=true;clearTimeout(a.timer)}
  if(!a.moved||a.consumed)return
  if(a.role==='deck'&&a.loaded&&a.Y-a.y>29)a.at=performance.now()/1000
  if(a.role==='deck'){
   const name=flick(a,dx/56,dy/56,performance.now()/1000)
   g.load=a.loaded
   if(name){a.consumed=true;playTrick(name)}
  }else if(a.role==='ride'){
   g.side=clamp((dx-Math.sign(dx)*Math.min(8,Math.abs(dx)))/52)
   g.forward=clamp(-dy/56)
  }else if(a.role==='move'){
   const axis=v=>Math.abs(v)<9?0:clamp((v-9*Math.sign(v))/43)
   g.forward=axis(-dy);g.side=axis(dx)
  }else if(Math.abs(dy)>26&&Math.abs(dy)>1.35*Math.abs(dx)&&dt<275&&!a.steering){
   a.consumed=true
   if(dy<0)jump(true,Math.abs(dx)>Math.abs(dy)*.32?Math.sign(dx):0)
   else g.brace=airborne()?1.36:.79
  }else if(a.role==='look'){
   look((x-a.X)*.0068,dt>240||Math.abs(dx)>Math.abs(dy)?(y-a.Y)*.005:0)
  }else if(Math.abs(dx)>13){
   a.steering=true;g.side=clamp(dx/48)
  }
  a.X=x;a.Y=y
 })
 addEventListener('pointerup',e=>{
  const a=touches.get(e.pointerId)
  if(!a)return
  const side=g.side
  stop(e.pointerId)
  if(!canPlay())return
  if(!a.moved&&e.timeStamp-a.stamp>=460)menu()
  else if(!a.moved)jump(false)
  else if(a.role==='deck'&&!a.consumed){
   const dx=e.clientX-a.x,dy=e.clientY-a.y
   const name=flick(a,dx/56,dy/56,performance.now()/1000)
   if(name)playTrick(name)
   else if(dy< -25)jump(true,Math.abs(dx)>Math.abs(dy)*.32?Math.sign(dx):0)
   else if(dy>25)g.brace=.79
  }
  else if(a.role==='run'&&a.steering&&performance.now()-a.t<230){
    g.side=side;g.release=.16
  }
 })
 for(const name of ['pointercancel','lostpointercapture'])addEventListener(name,e=>stop(e.pointerId))
 return g
}
