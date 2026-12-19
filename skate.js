// Plaza coordinates are in metres, positive s points north.
import {run,clamp,mix} from './course.js'
import {ease} from './motion.js'
const {sin,cos,abs,PI,atan2,hypot}=Math
export const rails=[
 {x:0,a:-11,b:-2,h:.54},{x:-9,a:4,b:16,h:.66},
 {x:8,a:10,b:20,h:.48},{x:12,a:-24,b:-15,h:.42}]
export const tricks={ollie:['Ollie',90],flip:['Kickflip',240],heel:['Heelflip',270],shove:['Pop shove-it',220],tre:['360 flip',480],grab:['Melon grab',300],spin:['Body 360',370],grind:['50-50 grind',240],slide:['Boardslide',350],air:['Bank air',160]}
export function parkHeight(x,s){
 // Continuous roll-ins at the edge. Banks are modelled with the same
 // profiles for the mesh, wheel contact, takeoff and collision tests.
 const e=Math.max(0,abs(x)-15,abs(s)-30)
 const bank=(X,S,w,length,h)=>h*ease((w-abs(x-X))*.74)*ease((length-abs(s-S))/(length-.65))
 return .104*e*e+bank(0,-16,3.4,3.75,1.02)+bank(-9,0,3,3.38,1.15)
   +bank(8,6,3.8,4.15,1.14)+bank(0,20,5,5,1.62)+bank(-10,-21,3,5,1.36)
}
export function rollIn(pin){
 const x=pin?.x??0,s=pin?.s??-28
 return Object.assign(run(),{x,s,y:parkHeight(x,s),v:pin?.v??5.5,angle:pin?.angle??0,
  carve:0,pitch:0,bank:0,score:0,chain:0,streak:0,record:0,bail:0,hit:0,
  charge:0,tilt:0,pump:0,queue:'',pin,tricks:new Set(),line:[],last:-1,dist:0})
}
function reward(p,id,emit,extra=0){
 const [name,value]=tricks[id],fresh=p.lastTrick!==id
 p.chain=p.t-p.last<3.35?p.chain+1:1
 const pts=Math.round((value+extra)*(fresh?1:.48)*Math.min(4,1+(p.chain-1)*.5))
 p.score+=pts;p.streak=Math.max(p.streak,p.chain);p.tricks.add(id)
 p.last=p.t;p.lastTrick=id;p.line=[name,pts]
 emit('landed')
}
export function skate(p,k,dt,emit=()=>{}){
 p.t+=dt
 p.hit=Math.max(0,p.hit-dt)
 if(p.bail){
  p.bail=Math.max(0,p.bail-dt)
  if(!p.bail){p.v=2.6;p.angle=atan2(-p.x,-p.s);p.carve=0}
  return
 }
 const crash=()=>{
  p.chain=0;p.charge=0;p.tilt=0;p.buf=0;p.bail=.93;p.v=0;p.rail=p.airTrick=null;p.ground=true;p.hit=.43;p.vy=0;p.y=parkHeight(p.x,p.s);p.queue=''
  emit('crash')
 }
 const loading=k.load&&(p.ground||p.rail)
 if(loading)p.charge=Math.min(1,p.charge+dt*2.1)
 else if(!k.trick)p.charge=Math.max(0,p.charge-dt*6)
 if(k.trick){p.queue=k.trick;p.buf=.15}
 else p.buf=Math.max(0,p.buf-dt)
 const pop=(name,lift)=>{
  p.airTrick={name,t:0,start:0,from:p.y,peak:p.y}
  if(name!=='air')lift+=p.charge*1.04
  p.charge=0
  p.rail=null;p.tilt=0;p.ground=false;p.buf=0;p.vy=lift;p.queue=''
  emit('pop')
 }
 if(p.rail){
  const a=p.rail
  p.v=Math.max(2,p.v-dt*1.35);p.s+=a.sign*p.v*dt
  p.x=mix(p.x,a.r.x,1-Math.exp(-dt*29))
  p.tilt+=((k.dir||0)*2.7+a.drift*.66+p.tilt*1.1)*dt
  if(abs(p.tilt)>1.02){crash();return}
  if(p.buf||p.s<a.r.a||p.s>a.r.b){
   reward(p,a.id,emit,Math.floor(abs(p.s-a.start)*38))
   pop(p.buf?p.queue:'drop',p.buf?3.65:1.04)
  }
  return
 }
 const slow=!!k.brake
 const tension=1-Math.exp(-dt*(k.dir?8.5:12))
 p.carve=mix(p.carve,clamp(k.dir||0,-1,1),tension)
 const H=parkHeight(p.x,p.s),h=.09
 const gx=(parkHeight(p.x+h,p.s)-parkHeight(p.x-h,p.s))/(2*h)
 const gs=(parkHeight(p.x,p.s+h)-parkHeight(p.x,p.s-h))/(2*h)
 const grade=gx*sin(p.angle)+gs*cos(p.angle)
 if(p.ground){
  p.angle+=p.carve*dt*(slow?2.94:clamp(2.5-.075*p.v,1.37,2.42))
  // A push adds work at low speed. Unpowered wheels coast with rolling
  // resistance, drag and scrub proportional to the load on the trucks.
  const resistance=.23+.008*p.v*p.v+.013*p.v*p.v*p.carve*p.carve
  const drive=slow?-10:k.push?Math.max(0,5.4-.032*p.v*p.v): -resistance
  p.v=clamp(p.v+dt*(drive-9.81*grade),0,14.8)
  p.pitch=Math.atan(grade)
  p.bank=Math.atan(gx*cos(p.angle)-gs*sin(p.angle))
  p.pump=slow?1:Math.max(0,p.pump-4*dt)
  if(p.buf)pop(p.queue,3.48+clamp(grade*p.v*.66,-.48,3.2)+p.pump*.54)
  else if(p.v<.4&&grade>.16)p.angle=atan2(-gx,-gs)
 }else{
  p.angle+=dt*p.carve*.29
  p.pitch*=Math.exp(-dt*6);p.bank*=Math.exp(-dt*8)
 }
 p.dx=p.v*sin(p.angle);p.ds=p.v*cos(p.angle)
 p.x+=p.dx*dt;p.s+=p.ds*dt;p.dist+=p.v*dt
 if(abs(p.x)>20||abs(p.s)>35){
  p.x=clamp(p.x,-20,20);p.s=clamp(p.s,-35,35)
  if(p.v>11.5){crash();return}
  p.angle=abs(p.x)>19.99?-p.angle:PI-p.angle;p.v*=.76
  emit('turn')
 }
 let floor=parkHeight(p.x,p.s)
 if(p.ground){
  const slope=(floor-H)/dt
  if(p.vy>1.85&&p.vy-slope>dt*12&&slope<2.85)pop('air',p.vy)
  else{p.y=floor;p.vy=slope}
 }
 if(!p.ground){
  const a=p.airTrick,prev=p.y
  a.t+=dt;p.vy-=9.81*dt;p.y+=p.vy*dt;a.peak=Math.max(a.peak,p.y)
  if(k.trick&&a.t>.07&&a.t<.27&&['air','ollie'].includes(a.name)){
   a.name=k.trick;a.start=a.t;p.buf=0
  }
  // A late flick starts its own rotation clock. Both trucks must have
  // returned under the feet before a landing or a grind can count.
  const ready=['air','drop','ollie'].includes(a.name)||a.t-a.start>=.54
  for(const r of rails){
   if(p.s<r.a||p.s>r.b||abs(p.x-r.x)>.47||abs(p.dx)>3.3||p.v<3)continue
   if(prev>=r.h&&p.y<=r.h){
    if(!ready){crash();return}
    if(a.name!=='air'&&a.name!=='drop')reward(p,a.name,emit)
    const sign=Math.sign(p.ds)
    p.rail={r,sign,id:k.brake?'slide':'grind',start:p.s,drift:sign*(r.x>0?1:-1)}
    p.airTrick=null;p.angle=sign===1?0:PI;p.y=r.h;p.tilt=p.vy=p.carve=0
    emit('lock');return
   }
  }
  if(p.y<=floor&&p.vy<1.2){
   if(!ready||p.vy< -9.8){crash();return}
   p.airTrick=null;p.y=floor;p.ground=true;p.vy=0;p.pump=.95
   if(a.name!=='drop')reward(p,a.name,emit,Math.round(36*(a.peak-a.from)))
  }
 }
}
