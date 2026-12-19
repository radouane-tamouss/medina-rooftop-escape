import {probe,plant,over} from './motion.js'
import {clamp,roofs} from './course.js'
export const solids=[]
export let localCollisions=()=>solids,ladderSet=[]
export function configure(get,l){localCollisions=get;ladderSet=l}
export const cables=[0,3,7,9,12,15,18].map(i=>{
 let a=roofs[i],b=roofs[i+2]
 return {x:a.x-1.49,s:a.b-3.5,y:a.y+3.88,X:b.mark,S:b.a+1.68,Y:b.y+2.1}
})
export function ride(p,k,d,emit){
 const {hypot}=Math
 p.cool=Math.max(0,(p.cool||0)-d)
 p.near=null
 if(k.cablesEnabled!==false&&!p.zip&&!p.cool)for(let c of cables){
  if(hypot(c.x-p.x,c.s-p.s,c.y-p.y-3.11)<2.21){
   p.near=c
   if(k.climb){p.zip=c;p.travel=0;p.rideStart=p.y;p.climb=null;p.grab=p.roll=p.duck=0;p.rideV=Math.max(5,p.v);emit('ride')}
   break
  }
 }
 if(!p.zip)return false
 let c=p.zip,len=hypot(c.X-c.x,c.S-c.s)
 p.rideV=Math.min(14,p.rideV+d*(2.6+9.81*(c.y-c.Y)/len))
 p.travel+=p.rideV*d/len;let t=Math.min(1,p.travel)
 p.dx=(c.X-c.x)*p.rideV/len;p.ds=(c.S-c.s)*p.rideV/len;p.v=p.rideV
 p.x+=(c.x+(c.X-c.x)*t-p.x)*Math.min(1,28*d)
 p.s+=(c.s+(c.S-c.s)*t-p.s)*Math.min(1,28*d)
 let lift=clamp(t*9,0,1);p.y=p.rideStart+(c.y+(c.Y-c.y)*t-1.94-p.rideStart)*lift*lift*(3-2*lift)
 p.vy=0;p.ground=false;p.action='ride'
 if(t>=1||k.jump){p.last=-1;p.zip=null;p.cool=1;p.vy=k.jump?3.65:.1;p.action='leap';emit('jump')}
 return true
}
export function freeMove(p,k,d,emit){
 p.t+=d
 const {sin,cos,hypot,abs}=Math
 for(let k of ['roll','hit','duck','vault','buf','kick'])p[k]=Math.max(0,(p[k]||0)-d)
 p.dash=Math.max(0,(p.dash||0)-d);p.recover=Math.max(0,(p.recover||0)-d)
 if(p.trick){over(p,d,emit);return}
 p.brace=k.duck?.17:Math.max(0,p.brace-d)
 p.stick=Math.max(0,(p.stick||0)-d)
 if(k.kong)p.kongTime=p.t+.24
 if(k.feet)p.feetTime=p.t+.21
 if(p.drive){
  // A single running step against a vertical face trades approach speed for lift.
  const a=p.drive
  a.t+=d;p.vy-=9.81*d;p.y+=p.vy*d
  if(p.y>=a.b.top-1.52){
   p.y=a.b.top-1.52;p.vy=0;p.drive=null;p.hang={...a,at:p.t};p.action='hang';p.buf=0;emit('hang')
  }else if(p.vy<=0){p.drive=null;p.recover=.35;p.action='fall'}
  return
 }
 if(p.flip){p.flip.time+=d;if(p.flip.time>=.76)p.flip=null}
 if(p.hang){
 let h=p.hang
 if(k.jump&&k.forward<0){
  p.hang=null;p.dx=h.wx*5.6;p.ds=h.ws*5.6;p.v=5.6;p.vy=4.1;p.recover=.36;p.action='leap';p.last=-1;p.kick=.32;emit('eject')
 }else if(k.jump||k.climb){
  p.climb={edge:h,t:.44,y:p.y,x:p.x,s:p.s,dx:-h.wx*.77,ds:-h.ws*.77,top:h.b.top};p.grab=.44;p.hang=null;emit('grab')
 }else if(k.duck){p.hang=null;p.dx=h.wx*1.9;p.ds=h.ws*1.9;p.recover=.45}
 else{
 p.x=clamp(p.x-k.dir*h.ws*2.28*d,h.b.x-h.b.w-.19,h.b.x+h.b.w+.19)
 p.s=clamp(p.s+k.dir*h.wx*2.28*d,h.b.s-h.b.d-.19,h.b.s+h.b.d+.19)
 }
 return
 }
 if(p.ladder){
  let L=p.ladder
  if(k.jump||k.duck){p.last=-1;p.ladder=null;p.recover=.45;p.vy=k.jump?3.6:0;p.ds=-3.3;p.ground=false;return}
  p.x+=(L.x-p.x)*Math.min(1,d*12);p.s+=(L.s-.26-p.s)*Math.min(1,d*12)
  let dy=k.forward<0?-3.4:k.climb||k.forward>0?3.64:0
  p.y+=dy*d;p.v=Math.abs(dy);p.dx=p.ds=p.vy=0;p.ground=false
  if(p.y>=L.y){p.y=L.y;p.s=L.s+.89;p.ladder=null;p.ground=true;p.recover=.37;emit('clear')}
  if(p.y< -9.51){p.y=-9.5;p.ladder=null;p.ground=true}
  return
 }
 if(ride(p,k,d,emit))return
 p.rung=ladderSet.find(l=>abs(l.x-p.x)<.92&&abs(l.s-p.s)<1.28&&p.y<l.y-.12)
 if(!p.recover&&p.rung&&k.climb){p.ladder=p.rung;p.climb=null;p.grab=0;return}
 if(p.ground&&k.dash&&!p.recover){
 p.recover=1.1;p.dash=.22;p.dx=cos(k.yaw)*k.dash*7.85;p.ds=-sin(k.yaw)*k.dash*7.85
 p.vy=1.49;p.ground=false;p.last=-1;emit('dash')
 }
 if(k.spin&&!p.flip&&p.ground){p.flip={time:0,dir:k.spin};p.buf=.14}
 
 if(k.jump)p.buf=.18
 if(p.climb){
 let c=p.climb
 p.grab=Math.max(0,p.grab-d)
 let f=1-p.grab/c.t
 p.y=c.y+(c.top-c.y)*(f*f*(3-2*f)+.17*Math.sin(f*Math.PI))
 p.s=c.s+f*f*c.ds;p.x=c.x+f*f*c.dx
 if(!p.grab){p.climb=null;p.ground=true;p.action='';p.last=p.t}
 return
 }
 let dx=k.dir,ds=k.forward,scale=(k.fast?8.45:5.05)/Math.max(1,hypot(dx,ds))
 let X=(dx*cos(k.yaw)+ds*sin(k.yaw))*scale,S=(ds*cos(k.yaw)-dx*sin(k.yaw))*scale
 if(p.ground){p.last=p.t;p.wallTime=0;p.usedWall=false;p.stepped=false
  if(k.duck)p.duck=.28
  const covered=localCollisions(p.x,p.s).some(b=>b.bottom>p.y+.94&&b.bottom<p.y+1.66&&abs(p.x-b.x)<b.w+.15&&abs(p.s-b.s)<b.d+.15)
  if(covered){p.duck=Math.max(p.duck,.09);p.buf=0;p.flip=null}
 }
 // Use one vector acceleration limit, so diagonals have no traction bonus.
 let moving=dx||ds, old=hypot(p.dx,p.ds)
 let ax=X-p.dx,as=S-p.ds,delta=hypot(ax,as)
 let accel=p.ground?(p.duck?4:!moving?21:old<4?18.7:12.4):moving?4.15:0
 if(p.ground&&moving&&old>1&&!p.duck){
  const alignment=(X*p.dx+S*p.ds)/(scale*old)
  accel*=1+.27*Math.max(0,-alignment)+.33*(1-Math.abs(alignment))
 }
 if(p.buf&&!moving)accel=0
 if(p.stick&&p.ground){ax=-p.dx;as=-p.ds;delta=old;accel=37}
 if(!p.ground&&moving&&old>scale&&X*p.dx+S*p.ds>0){
  ax=X*old/scale-p.dx;as=S*old/scale-p.ds;delta=hypot(ax,as)
 }
 const impulse=Math.min(1,accel*d/Math.max(delta,.001))
 let drag=Math.exp(-d*(p.duck?(p.roll?.17:.88):p.ground?0:.035))
 p.dx=(p.dx+ax*impulse)*drag;p.ds=(p.ds+as*impulse)*drag
 p.v=hypot(p.dx,p.ds)
 if(p.ground&&!p.flip&&!p.duck&&p.v>=2.65&&(k.climb||p.buf||p.kongTime>=p.t||p.feetTime>=p.t)){
  let kong=p.kongTime>=p.t,hit=probe(p,localCollisions,kong)
  if(hit){
   const feet=!kong&&p.feetTime>=p.t&&p.v>=5.5
   p.feetTime=p.kongTime=0;plant(p,hit,kong,emit,feet);return
  }
 }
 if(p.buf&&p.t-p.last<.11){
  p.vy=(p.flip?4.72:p.duck?4.65:3.68+Math.min(.55,p.v*.069));p.action='leap';p.ground=false;p.last=-1;p.buf=p.duck=0;emit('jump')
 }
 let y=p.y,nx=p.x+p.dx*d,ns=p.s+p.ds*d
 p.vy-=9.81*d;let ny=y+p.vy*d,ground=false,wall=null
 const height=p.duck?.94:1.64
 let bounds=localCollisions(nx,ns).filter(b=>abs(b.s-ns)<b.d+.45&&abs(b.x-nx)<b.w+.45&&b.top>ny-.24&&b.bottom<Math.max(y,ny)+height)
 for(const b of bounds){
  if(abs(b.x-nx)>=b.w+.15||abs(b.s-ns)>=b.d+.15)continue
  if(p.vy>0&&y+height<=b.bottom+.005&&ny+height>=b.bottom){
   ny=b.bottom-height;p.vy=0
  }
 }
 for(let b of bounds){
  let ax=abs(b.x-nx)-b.w,az=abs(b.s-ns)-b.d
  if(ax>=.15||az>=.15){if(ax<.21&&az<.21&&b.top-y>1)wall={wx:ax>az?Math.sign(nx-b.x):0,ws:ax>az?0:Math.sign(ns-b.s),b};continue}
  if(y>=b.top-.068&&ny<=b.top&&p.vy<=0){
   ny=b.top;ground=true;continue
  }
  if(b.top<=y+.069||ny>=b.top||ny+height<=b.bottom+.001)continue
  let h=b.top-y
  let wx=ax>az?Math.sign(nx-b.x):0,ws=ax>az?0:Math.sign(ns-b.s)
  if(h<.39&&p.ground){ny=b.top;ground=true;continue}
  const approach=-(wx*p.dx+ws*p.ds)
  if(!p.ground&&!p.recover&&!p.flip&&!p.stepped&&k.fast&&k.forward>0&&approach>4.25&&h>1.52&&h<2.95&&p.vy>-.95&&b.d>.45&&b.w>.45&&b.bottom<=p.y+.01){
   const push=3.85+Math.min(1.54,(approach-4.25)*.54)-Math.max(0,approach-7.1)*.23
   if(h-1.52<push*push/19.62-.02){
    p.drive={wx,ws,b,t:0};p.stepped=true;p.usedWall=b;p.last=-1
    p.x=wx?b.x+wx*(b.w+.24):nx;p.s=ws?b.s+ws*(b.d+.24):ns
    p.vy=push;p.v=p.dx=p.ds=p.buf=p.wall=0;p.action='stepUp';emit('stepUp');return
   }
  }
  if(k.catchEdge&&!p.ground&&!p.recover&&p.vy<0&&h>0&&h<1.61&&b.w>.41&&b.d>.41){
   p.hang={wx,ws,b,at:p.t};p.x=wx?b.x+wx*(b.w+.19):nx;p.s=ws?b.s+ws*(b.d+.19):ns;p.y=b.top-1.52;p.vy=p.dx=p.ds=p.v=0;p.flip=null;emit('hang');return
  }
  if((k.climb||(p.buf>0&&p.ground))&&h<1.84&&h>.28&&p.usedWall!==b){
   let t=h>.95?.46:.255
   p.grab=t;p.climb={t,y,x:p.x,s:p.s,dx:-wx*Math.min(.56,b.w+.14),ds:-ws*Math.min(.56,b.d+.14),top:b.top}
   p.buf=p.vy=0;p.action=h>.95?'grab':'vault';p.ground=false;p.vault=t;emit(p.action==='grab'?'grab':'clear');return
  }
  if(wx){nx=b.x+wx*(b.w+.151);p.dx=0}
  else{ns=b.s+ws*(b.d+.151);p.ds=0}
  if(h>1)wall={wx,ws,b}
 }
 p.wall=0
 if(!ground&&wall&&p.usedWall!==wall.b){
  let {wx,ws,b}=wall
  if(p.buf&&p.kick===0){
    // Project onto the wall tangent. An oblique stride retains more travel along it.
    const normal=p.dx*wx+p.ds*ws,tangent=p.dx*ws-p.ds*wx
    const out=4.45+1.48*clamp(Math.abs(normal)/7,0,1)
    p.dx=ws*tangent*.87+wx*out;p.ds=-wx*tangent*.87+ws*out
    p.vy=3.86+.48*clamp(Math.abs(tangent)/6,0,1);p.usedWall=b;p.kick=.32;p.buf=0;emit('kick')
  }else if(k.fast&&hypot(p.dx,p.ds)>3.85&&p.wallTime<.79){
   p.wallTime+=d;p.wall=wx*cos(k.yaw)-ws*sin(k.yaw)
   const drive=Math.min(1,hypot(p.dx,p.ds)/7.4)*(1-p.wallTime/.85)
   p.vy+=d*9.81*drive*.94
   p.dx*=Math.exp(-.23*d);p.ds*=Math.exp(-.23*d)
   ny=y+p.vy*d
  }
 }
 p.x=nx;p.s=ns;p.y=ny;p.v=hypot(p.dx,p.ds)
 if(ground){
  if(!p.ground&&p.vy< -2){
   if(p.brace&&p.vy< -4.35){
    const keep=clamp(1.08+.019*p.vy,.69,1)
    p.dx*=keep;p.ds*=keep;p.roll=.46;p.duck=.4;emit('roll')
   }
   else if(k.precision){p.stick=.255;p.dx*=.45;p.ds*=.45;emit('precision')}
   else if(p.vy< -6){const keep=clamp(1+(p.vy+5)*.16,.17,.82);p.dx*=keep;p.ds*=keep;emit('heavy')}
   emit('land',-p.vy)
  }
  p.v=hypot(p.dx,p.ds);p.action='';p.vy=0;p.flip=null;p.step+=p.duck?0:p.v*d
  if(p.step>1.47+.09*p.v){p.step=0;emit('step')}
  if(p.t>p.save+1&&p.v<2&&y>-8&&bounds.some(b=>abs(b.top-y)<.09&&abs(b.s-ns)<b.d-.4&&abs(b.x-nx)<b.w-.4)){
   p.safe={x:nx,y:p.y,s:ns};p.save=p.t
  }
 }
 p.ground=ground
 if(p.y< -10.6||abs(p.x)>119||p.s< -23||p.s>373){
  Object.assign(p,p.safe,{ground:true,vy:0,v:0,dx:0,ds:0,action:'',hit:.39});emit('return')
 }
}
