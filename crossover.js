import {move,roofs,clamp} from './course.js'

// Keep the chase clock, collisions and momentum on the same timeline on foot
// and on wheels. Only the board-specific contacts are resolved here.
export const lines=roofs.filter(r=>[0,4,8,16,17].includes(r.i)).map(r=>({
 i:r.i,x:r.x+({4:-.72,8:.85}[r.i]||0),a:r.i?r.a+2:1.6,b:r.b-1.65,y:r.y+.31
}))
export function railAhead(p){
 if(!p.ground||p.onFoot||p.duck||p.stun||p.roll)return
 return lines.find(l=>l.i===p.i&&p.s>=l.a-1.12&&p.s<l.b-1.75&&Math.abs(p.x-l.x)<.53&&Math.abs(p.dx)<3)
}
export function onDeck(p){
 return !p.onFoot&&!p.ride&&!p.grab&&!p.pop&&!p.trick&&!p.flight&&!p.flip&&!p.roll&&!p.stun
}
export function cross(p,k,dt,emit){
 const rail=railAhead(p)
 if(k.switch&&p.ground&&!p.stun&&!p.roll){
  p.onFoot=!p.onFoot
  p.grinding=null;p.y=roofs[p.i].y
  emit(p.onFoot?'runOut':'mount')
 }
 // Snap into a 50-50 only on a deliberate, aligned press. A second
 // press pops off, while riding to the end gives a short window to jump.
 if(rail&&k.jump&&!k.style&&!k.kong&&!p.grinding&&!p.onFoot&&!k.switch){
  p.grinding=rail;p.rideStart=p.s;p.dx=0;k={...k,jump:false}
  emit('lock')
 }
 if(p.grinding){
  const l=p.grinding
  if(k.jump||k.style||k.kong||k.duck||p.s>=l.b){
   if(p.s-p.rideStart>.85)emit('roofGrind')
   p.grinding=null
   if(!k.jump&&!k.style&&!k.kong)p.y=roofs[p.i].y
  }else{
   p.x+=(l.x-p.x)*(1-Math.exp(-dt*25))
   k={...k,dir:0,dash:0}
  }
 }
 const board=onDeck(p)
 const style=board&&['kickflip','heelflip','shove'].includes(k.style)?k.style:''
 if(k.jump||k.style||k.kong)p.nextDeck=style
 // Preserve the normal wall, vault and roll priority even on a trick input.
 move(p,{...k,fast:true},dt,(a,v)=>{
  if(a==='jump'&&board&&onDeck(p)){
   p.deckAir={t:0,id:p.nextDeck||'ollie'}
   p.nextDeck=''
  }
  if(a==='bump'||a==='heavy'||a==='grab'){
   p.deckAir=null;p.grinding=null
  }
  emit(a,v)
 })
 if(p.grinding)p.y=p.grinding.y-.31*(1-clamp((p.s-p.rideStart)/.82,0,1))**2
 if(p.deckAir){
  const a=p.deckAir
  a.t+=dt
  if(p.loss||!onDeck(p)){p.deckAir=null;return}
  if(p.ground){
   p.deckAir=null
   if(a.id!=='ollie'&&a.t>=.54){
    p.surge=p.t+.44
    emit(a.id)
   }
  }
 }
}
