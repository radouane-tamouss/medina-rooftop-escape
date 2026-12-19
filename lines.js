// Alternate lines keep the same collision and gravity solver as ordinary
// jumps. Only the wall contact and the push from the hands are constrained.
import {ease} from './motion.js'
const limit=(v,a,b)=>Math.max(a,Math.min(b,v))
export const coping=2.97
export function canAscend(p,r){
 const z=r.c-p.s
 return r.kind==='room'&&p.ground&&p.v>=4.75&&z>=2.18&&z<5.25&&(p.x-r.x)*r.side<.22
}
export function ascend(p,r,emit){
 const face=r.c-2
 const x=r.x-r.side*limit((r.x-p.x)*r.side,.51,r.w/2-.52)
 const contact=Math.max(face-.52,p.s),approach=Math.max(.105,(contact-p.s)/p.v)
 p.pop={x,face,contact,run:0,approach,from:p.s,x0:p.x,base:r.y,top:r.y+coping,time:0,press:0,drive:0}
 p.action='ascent';p.buf=p.vy=p.dx=p.duck=p.roll=0
 p.ground=false;p.last=-1;p.done=r.i
 emit('ascent');emit('jump')
}
// Choose the time of flight to strike the first two metres of the next roof.
// Lateral correction is a limited impulse that the player can steer out of.
function launch(p,next,speed,depth,emit){
 const length=next.a+depth-p.s
 const t=limit(length/speed,.84,1.27)
 p.v=length*.033/(1-Math.exp(-.033*t))
 p.vy=(next.y-p.y)/t+4.905*t
 p.dx=limit((next.x-next.side*.72-p.x)/t,-5.8,5.8)
 p.flight={end:p.t+t,aim:p.dx}
 p.action='leap';p.last=-1;p.buf=p.roll=p.duck=0;p.ground=false
 emit('jump')
}
export function mantle(p,n,d,emit){
 const a=p.pop,prev=p.y,prevS=p.s
 const t=a.time+=d,u=t-a.approach
 const f=Math.min(1,t/a.approach),rise=ease(u/.53)
 if(p.buf&&u>.13){a.bound=true;p.buf=0}
 // Run up to the face, drive the knee, load both palms and bring
 // the trailing foot over the coping. Feet top out before moving past it.
 a.press=ease((u-.009)/.14)*(1-ease((u-.275)/.159))
 a.drive=ease((u+.11)/.16)*(1-ease((u-.19)/.21))
 p.x=a.x0+(a.x-a.x0)*ease(t/(a.approach+.09))
 const jump=Math.min(.94,a.approach*3.66)
 const push=Math.max(0,Math.min(1,u/.54))
 p.y=a.base+jump*f*(1.19-.19*f)+(coping-jump)*(.67*(2*push-push*push)+.33*rise)
 p.s=a.from+(a.contact-a.from)*f+(a.face-.39-a.contact)*rise
 if(!a.foot&&u>=0){a.foot=true;emit('stepUp')}
 if(!a.hand&&u>=.218){a.hand=true;emit('plant')}
 if(u>.411){
  const z=u-.411,pace=a.bound?9.45:8.15
  const distance=t=>t<.22?t*t/.44:t-.11
  a.run+=pace*(distance(z)-distance(Math.max(0,z-d)))
  p.s+=a.run
  if(!a.over&&u>.555){a.over=true;emit('step')}
  if(!a.stride&&p.s>a.face+2.06){a.stride=true;emit('step')}
 }
 p.vy=(p.y-prev)/d;p.v=(p.s-prevS)/d
 if(p.s>=a.face+3.89){
  p.pop=null
  launch(p,n,a.bound?10.4:8.2,a.bound?2.12:1.41,emit)
  if(a.bound){p.flight.autoRoll=true;emit('bound')}
 }
}
export function linkVault(p,n,emit){
 const a=p.trick
 if(!a||a.safety||a.reverse||a.lazy||a.late>.73)return
 if(p.buf&&a.time>.075){a.link=true;p.buf=0}
 if(!a.link||a.time<a.enter+a.across)return
 p.trick=null
 launch(p,n,9.48,1.42,emit)
 p.flight.link=true;emit('kongLeap')
 return true
}
