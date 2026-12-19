import {ascend,mantle,canAscend,linkVault} from './lines.js'
import {startWall,rideWall,turnOver} from './pursuit.js'
import {contact} from './barriers.js'
import {plant,over} from './motion.js'
// centre, length, clear gap leading in, elevation, width, hazard, landing line
let data=[
[0,15,0,0,8],[1,13,3.05,-.45,7,'vault'],[3,12,2.65,-.5,8,'room',1],
[6,14,2.3,0,7,'low'],[6,10,3.2,-1.25,6],[3,14,2.7,-1,7,'room',-1],
[-1,12,2.9,-1.5,6,'vault'],[-4,13,2.6,-1,7,'low'],[-5,10,3.7,-2,5],
[-2,13,2.4,-1.6,7,'room',1],[2,11,2.8,-2,6,'low'],[5,14,2.9,-1.55,7,'vault'],
[7,11,3.55,-2.6,6,'low'],[4,10,2.7,-2.3,6,'vault'], [1,15,3.4,-2.6,7,'room',-1],
[-2,11,2.55,-2,6,'vault'],[-3,10,3.6,-3,5],[-1,13,3,-2.65,7,'low'],
[3,12,3.6,-3.6,6,'room',1],[6,11,3,-3.2,6,'low'],[6,14,3.2,-3.6,7,'vault'],
[3,13,3.55,-4.6,7,'low'],[0,16,4,-5.7,8,'exit']]
let end=-4
export const roofs=data.map(([x,len,gap,y,w,kind,side=0],i)=>{
 const a=end+gap,b=end=a+len
 return {i,x,a,b,y,w,kind,side,c:(a+b)/2,mark:x+side*1.58}
})
export const finish=end-5
export const clamp=(v,l,h)=>Math.min(h,Math.max(l,v))
export const mix=(a,b,k)=>a+(b-a)*k
export function line(s){
 let i=roofs.findIndex(r=>r.c>=s)
 if(i<=0)return i===0?0:roofs.at(-1).x
 let a=roofs[i-1],b=roofs[i]
 return mix(a.mark,b.mark,clamp((s-a.c)/(b.c-a.c),0,1))
}
export function run(){
 return {x:0,s:0,y:0,v:4,dx:0,vy:0,i:0,ground:true,t:0,lead:9,stun:0,duck:0,last:0,buf:0,grab:0,hit:0,step:0,action:'',loss:'',win:false,brace:0,roll:0,load:0,vault:0,done:-1,combo:0,best:0}
}
export function move(p,k,d,emit){
 p.t+=d
 const r=roofs[p.i],n=roofs[p.i+1],inside=(q)=>Math.abs(p.x-q.x)<q.w*.5-.3
 p.stun=Math.max(0,p.stun-d);p.buf=Math.max(0,p.buf-d)
 p.hit=Math.max(0,p.hit-d);p.duck=Math.max(0,p.duck-d)
 if(k.jump||k.kong||k.style){
  p.style=k.style||'';p.kong=!!k.kong;p.buf=.17
 }
 p.dash=Math.max(0,(p.dash||0)-d)
 p.recover=Math.max(0,(p.recover||0)-d)
 if(p.flip){p.flip.time+=d;if(p.flip.time>=.76)p.flip=null}
 p.roll=Math.max(0,p.roll-d);p.vault=Math.max(0,p.vault-d)
 p.brace=k.duck?.18:Math.max(0,p.brace-d)
 if(k.duck&&p.ground)p.duck=.27
 // A clean high-line exit carries momentum through the next few strides.
 const target=k.watch?3.52:k.fast?(p.t<p.surge?10.3:8.85):6.65
 p.lead+=d*(p.v-(p.t<1?6.2:7.55+Math.min(.64,p.s*.0019)+Math.max(0,p.lead-10)*.24))
 p.lead=clamp(p.lead,.84,16)
 if(p.lead<1.2&&!p.trick&&!p.ride&&!p.grab&&p.ground&&p.s>=r.a+1.1){p.loss='Caught';return}
 if(p.pop){mantle(p,n,d,emit);return}
 if(p.trick){if(!linkVault(p,n,emit))over(p,d,emit);return}
 if(p.ride){p.s+=p.v*d;rideWall(p,d,emit);return}
 if(p.grab>0){
  if(p.buf&&p.grab>.16){
   p.grab=Math.max(.06,p.grab-d*1.8);p.quick=true;p.buf=0;emit('cat')
  }
  p.grab=Math.max(0,p.grab-d*(p.quick?2:1));p.s=r.a-.21+.71*(1-p.grab/.47)**2;p.y=mix(r.y-.96,r.y,1-(p.grab/.47)**2)
  if(!p.grab){p.ground=true;p.action='';p.v=p.quick?6.19:4;p.quick=false;p.s=r.a+.5}
  return
 }
 // Ground traction and limited sideways impulse while airborne.
 let dir=k.dir
 if(k.dash&&p.ground&&!p.recover&&!p.stun&&Math.abs(p.x-r.x+k.dash*.92)<r.w*.5-.26){
  p.dx=6.55*k.dash;p.recover=.51;p.dash=.22;emit('dodge')
 }
 const slip=p.duck>0||p.roll>0
 let want=dir*(slip?3.5:5.6)
 if(p.flight){
  if(dir)p.flight.aim=0
  else want=p.flight.aim
 }
 let accel=p.dash?17:p.ground?(slip?15:33):9.4
 let turn=clamp((want-p.dx)*(p.ground?12:3),-accel,accel)
 p.dx+=turn*d
 let pace=Math.sqrt(Math.max(8,target*target-.68*p.dx*p.dx))
 if(p.ground){
  if(slip)pace=Math.max(4.25,p.v-1.2*d)
  p.v+=clamp((p.stun?1.65:pace)-p.v,-d*16,d*(p.v>6?4.65:8.15))
 }else p.v*=Math.exp(-.033*d)
 if(p.ground){p.last=p.t;p.vy=0}
 const toWall=r.c-p.s
 if(p.buf>0&&(p.ground||p.t-p.last<.105)&&!p.stun){
  if(!slip&&canAscend(p,r)){ascend(p,r,emit);return}
  if(!slip&&startWall(p,r,emit))return
  if(r.kind==='vault'&&toWall>.38&&toWall<Math.max(2.72,p.v*.4)&&p.done!==r.i){
   p.done=r.i
   const feet=p.style==='feet'&&p.v>=4.8
   const reverse=p.style==='reverse'
   const lazy=!reverse&&!feet&&!p.kong&&Math.abs(p.dx)>2.52
   plant(p,{front:toWall-.29,end:toWall+.29,top:r.y+.985,ux:0,us:1,exit:feet?2.31:p.kong?2.01:1.62,reverse,lazy},p.kong,emit,feet)
   return
  }
  const stunt=['frontflip','backflip','twist'].includes(p.style)
  if(stunt)turnOver(p,p.style,emit)
  else if(slip)emit('spring')
  else if(r.b-p.s<.81&&r.b-p.s>-.1&&p.v>=7.85)emit('stride')
  p.vy=stunt?4.48:slip?4.27:3.63+Math.min(1,p.v/8.7)*.47;p.ground=false;p.last=-1;p.buf=p.duck=0;p.action='leap';emit('jump')
 }
 let before=p.s;p.s+=p.v*d;p.x+=p.dx*d
 if(p.ground){
  if((r.i===0||r.i%3!==2)&&Math.abs(r.c-p.s)<(r.b-r.a)*.235&&Math.abs(r.x-p.x)>r.w*.5-.48){
    p.x=r.x+Math.sign(p.x-r.x)*(r.w*.5-.48);p.dx=0
  }
  if(p.s>r.b||!inside(r)&&r.a<p.s){p.ground=false;p.action='fall'}
  p.step+=slip?0:p.v*d
  if(p.step>2.36){p.step-=2.36;emit('step')}
 }
 if(!p.ground){p.vy-=9.81*d;p.y+=p.vy*d}
 const bump=()=>{p.flip=null;p.v=1;p.stun=.35;p.combo=0;p.hit=.44;emit('bump')}
 contact(p,r,before,bump,emit)
 // Resolve the leading face separately from the long wall. Preserve tangent speed on glancing contact.
 if(r.kind==='room'&&p.y<r.y+2.95&&Math.abs(r.c-p.s)<2.18&&(p.x-r.x)*r.side<.305){
  if(before<=r.c-2.18){
   p.s=r.c-2.18;p.v=0
   if(!p.stun&&!p.hit)bump()
   p.dx+=r.side*d*15
  }else{p.x=r.x+.31*r.side;p.dx=Math.max(0,p.dx*r.side)*r.side}
 }
 if(p.ground){
  for(let sign of [-1,1]){
   if(sign<0&&r.i%2===0)continue
   let ox=r.x+sign*(r.w*.5-(sign===1?.72:.35)),os=r.b-3.6
   let rad=sign===1?.64:.39
   if(sign===1&&(r.i%2||r.kind==='room'))continue
   let dist=Math.hypot(p.x-ox,p.s-os)
   if(dist<rad){
    p.x=ox-sign*Math.sqrt(Math.max(0,rad*rad-(p.s-os)**2));p.dx=-sign*1.45
    p.v=Math.max(1,p.v-.32)
   }
  }
 }
 if(p.s>=r.c-.44&&p.done<r.i){
  p.done=r.i
  if(r.kind==='vault'){
   let late=p.y<r.y+.44
   if(late)bump()
   plant(p,{front:.15,end:.81,top:r.y+.985,ux:0,us:1,exit:1.18},false,late?()=>{}:emit)
   p.trick.offset=p.y-r.y;p.trick.y=r.y
   return
  }
  if(r.kind==='low'){if((!p.duck&&!p.roll)||!p.ground){bump();p.duck=.75}else emit('clear')}
 }
 if(!p.ground){
  let land=n&&p.s>=n.a-.07?n:r
  if(land!==r&&inside(land)&&p.action==='fall'&&p.y<land.y-.06){
   p.loss='Missed the roof';return
  }
  if(land!==r&&inside(land)&&p.y<land.y-.02&&p.y>land.y-1.42&&p.s<land.a+.25){
   p.flight=null;p.flip=null;p.i++;p.s=land.a-.21;p.y=land.y-.96;p.grab=.47;p.action='grab';p.v=p.dx=p.vy=0;p.combo=0;emit('grab');return
  }
  if(inside(land)&&p.s<=land.b&&p.s>=land.a-.07&&p.y<=land.y&&p.y>land.y-.16&&p.vy<0){
   if(land!==r){
    p.i++;p.best=Math.max(++p.combo,p.best)
    if(p.flight?.link&&-p.vy<5.96&&!p.brace){
     p.dx*=.48
    }else if(k.precision&&-p.vy<6.6&&p.brace<=0){
     p.v*=.87;p.dx*=.29;emit('precision')
    }else if(-p.vy>5.1){
     if(p.brace>0||p.flight?.autoRoll){p.roll=.46;p.duck=.31;emit('roll')}
     else if(!(p.deckAir?.t>=.54&&Math.abs(p.dx)<3.2&&-p.vy<5.95)){p.v*=.69;emit('heavy')}
    }
    if(p.flight?.autoRoll||p.flight?.link&&(p.roll||-p.vy<5.96)){
     p.surge=p.t+.85
     p.v=Math.min(10.3,p.v+.82)
    }
    emit('land',-p.vy)
   }
   else emit('step')
   p.flight=null;p.flip=null;p.y=land.y;p.vy=0;p.ground=true;p.action=''
  }
  if((land!==r&&inside(land)&&p.y<land.y-1.42)||p.y<r.y-4.4)p.loss='Missed the roof'
 }
 if(p.s>=finish&&!p.loss){if(Math.abs(p.x-r.x)<1.23&&p.ground)p.win=true;else {p.s=finish-.13;p.v=.2;if(!inside(r))p.loss='Missed the roof'}}
}
