// State shared by the controller, rig and camera. Time is in simulation seconds.
import {ease} from './motion.js'
const {sin,PI}=Math
export const names={roofGrind:'Rooftop 50–50',kickflip:'Kickflip',heelflip:'Heelflip',shove:'Pop shove-it',ascent:'Wall climb',bound:'Dive roll',kongLeap:'Vault to precision',speed:'Speed vault',kong:'Kong vault',feet:'Dash vault',safety:'Step vault',reverse:'Reverse vault',lazy:'Lazy vault',wallride:'Wall run',pushOff:'Wall kick',backflip:'Back tuck',frontflip:'Front tuck',twist:'Full twist',spring:'Slide jump',dodge:'Sidestep',precision:'Precision',roll:'Shoulder roll',cat:'Cat grab',stride:'Running stride',gap:'Thread the gap',clear:'Low slide'}
export function chain(p,a){
 if(a==='bump'||a==='heavy'||a==='grab'){p.chain=0;return}
 if(!names[a])return
 if(p.t-(p.skillAt??-10)>3.1)p.chain=0
 p.chain=(p.chain||0)+1
 p.longest=Math.max(p.longest||0,p.chain)
 p.moves=(p.moves||0)+1
 p.skillAt=p.t;p.skill=names[a]
}
export function startWall(p,r,emit){
 const side=r.side,dist=(p.x-r.x)*side,near=r.c-p.s
 if(r.kind!=='room'||near<.47||near>3.65||dist<.22||dist>2.22||p.v<4.6||p.usedRun===p.i)return false
 p.usedRun=p.i
 p.ride={side,base:r.y,x:p.x,start:p.s,face:r.x+side*.39,end:r.c+1.86}
 p.last=-1;p.ground=false;p.action='wallride';p.buf=p.duck=p.vy=p.dx=p.roll=0
 emit('wallride');return true
}
export function rideWall(p,d,emit){
 const a=p.ride
 const old=p.x,before=p.y
 const f=Math.min(1,(p.s-a.start)/(a.end-a.start))
 // Enter the wall tangentially, press against it, then plant for the exit.
 p.wall=a.side*ease(f/.28)
 p.x=a.x+(a.face-a.x)*ease(f/.4)
 p.y=a.base+.65*ease(f/.42)+.09*sin(f*PI)-.17*ease((f-.66)/.34)
 p.dx=(p.x-old)/d;p.vy=(p.y-before)/d
 p.v=Math.max(4.55,p.v-.89*d)
 if(f>.33&&!a.planted){a.planted=true;emit('plant')}
 if(f>.72&&!a.second){a.second=true;emit('step')}
 if((p.buf>0&&f>.24)||f>=1){
  let push=p.buf>0
  p.action='leap';p.ride=null;p.buf=0;p.wall=0;p.last=-1
  // Trade some forward momentum for the lateral impulse at the plant.
  const drive=Math.min(1,p.v/8.85)
  p.dx=a.side*(push?2.34+drive:1.86);p.vy=push?.86+.48*drive:-.82
  if(push){p.v=Math.sqrt(Math.max(16,p.v*p.v-.36*p.dx*p.dx));emit('pushOff')}
 }
}
export function turnOver(p,style,emit){
 p.flip={time:0,dir:style==='backflip'?-1:1,twist:style==='twist'}
 emit(style)
}
export function catchPose(t){
 const u=(a,b)=>ease((t-a)/(b-a))
 const turn=u(.04,.58),reach=u(.39,.86),lock=u(.78,.99),pull=u(.94,1.45),rise=u(1.41,2.13)
 return {time:t,turn,reach,lock,pull,rise,
  strain:sin((t-.86)*19)*Math.exp(-Math.max(0,t-.86)*3.6)*lock,
  recoil:sin(PI*u(.78,1.23)),brace:u(.25,.73)-.43*u(1.04,1.8),
  dark:u(2.02,2.46),gap:1.96-.80*turn-.44*reach+.18*pull-.07*rise}
}
