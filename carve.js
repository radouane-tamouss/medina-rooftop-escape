import {clamp,mix} from './course.js'

// A rail starts beyond each obstacle and ends short of the takeoff tiles.
export function rail(r){
 return {x:r.end,start:r.c+1.3,end:r.b-1.25,height:r.base+.32}
}
export function award(p,name,value){
 const b=p.board
 b.chain=p.t-b.at<2.25?Math.min(8,b.chain+1):1
 b.at=p.t;b.name=name;b.points+=value*b.chain
}
export function carve(p,k,d,grade){
 const b=p.board
 // Load the trucks gradually. A powerslide sheds speed but frees the tail.
 b.bank=mix(b.bank,clamp(k.dir||0,-1,1),1-Math.exp(-d*(k.slide?16:10)))
 const grip=p.ground?(k.slide?36:27):4
 const target=b.bank*Math.min(7.4,.72*p.v)
 p.dx+=clamp((target-p.dx)*(p.ground?10:1.5),-grip,grip)*d
 if(!p.ground)return
 const drive=Math.max(0,10.6-p.v)*1.12
 const drag=.011*p.v*p.v+.034*p.dx*p.dx+10*p.brake
 p.v=clamp(p.v+d*(drive+9.81*grade-drag),4,14)
}
export function grind(p,k,r,d,emit){
 const b=p.board,line=rail(r)
 if(!b.lock){
  if(!p.buf||!p.ground||p.s<line.start-.7||p.s>line.end-.6||
     Math.abs(p.x-line.x)>.52||Math.abs(p.dx)>3.2)return false
  b.lock=true;p.buf=p.duck=0;p.dx=0
  emit('grind')
 }
 if(p.buf||p.s>=line.end){
  b.lock=false;p.buf=.1
  award(p,'50–50',120)
  return false
 }
 p.x=mix(p.x,line.x,1-Math.exp(-25*d))
 p.y=mix(p.y,line.height,1-Math.exp(-32*d))
 p.v=Math.max(4,p.v-.82*d);p.s+=p.v*d
 return true
}
