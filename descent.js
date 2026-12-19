import {award,carve,grind} from './carve.js'
import {run,clamp,mix} from './course.js'
import {plant,over,compress,ease} from './motion.js'
// Signed offsets describe the exit of each run of steps. The takeoff
// and the next landing line up even when the middle of the flight bends.
const courses=[
 ['Saffron Steps', [0,3,-4,0,4,-3,2], 'sgvgsag', 22],
 ['Copper Souk',[3,-4,5,-3,-5,4,4,-5,3], 'gsvagsvag', 29],
 ['Atlas Edge',[-4,5,-6,4,5,-5,-4,6,-5,5,-4], 'vagsgvagsvg', 35]
]
export function routes(day=new Date().toISOString().slice(0,10)){
 let seed=Number(day.replaceAll('-',''))
 function rand(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n}
 let path=[],str='',total=0
 for(let i=0;i<9;i++){
  const sign=Math.abs(total)>4?-Math.sign(total):rand(17)%2?1:-1
  const dx=sign*(3+rand(3))
  path.push(dx);total+=dx;str+='gsvag'[rand(5)]
 }
 return [...courses,['Daily descent',path,str,30]].map(([name,bends,kinds,gold],id)=>{
  const level=Math.min(2,id),stages=[]
  let a=0,x=0,y=32
  for(let i=0;i<bends.length;i++){
   const len=24+(i%3===0?2:0)-(level===2?1:0),b=a+len
   const kind=kinds[i],end=x+bends[i],turn=kind==='v'?8:14
   const step=kind==='v'?.088:.144+(i%3)*.016
   const r={i,a,b,x,end,y,step,kind,turn,width:6.4-level*.7,
    start:a+4,c:b-8.4,slot:(i%2===0?1:-1)*(.44+level*.14),
    half:1.48-.17*level,gap:5.05+level*.48+(i%3)*.3}
   r.base=y-10*step
   r.target=center(r,r.c)+r.slot
   stages.push(r);a=b+r.gap;x=end;y=r.base-.72
  }
  return {id,name,key:id===3?day:String(id),gold,stages,finish:stages.at(-1).b-1.5}
 })
}
export function center(r,s){return mix(r.x,r.end,ease((s-r.start)/r.turn))}
export function surface(r,s){
 const t=clamp((s-r.a-4)/.8,0,10)
 return r.y-t*r.step
}
export const objectives=['Finish','All seals','Clean run','Gold time']
export function racer(route,strict=false,stage=0){
 const r=route.stages[stage]
 return Object.assign(run(),{s:r.a,x:r.x,y:r.y,v:6.8,i:stage,strict,route,
  board:route.skate?{bank:0,points:0,chain:0,at:-10}:null,seals:0,clean:true,splits:[],done:stage-1,flash:0,brake:0,crossing:false,wide:0,trace:[]})
}
export const margin=p=>p.strict?.61:.23
export function descend(p,k,dt,emit=()=>{}){
 if(p.win||p.loss)return
 const {stages,finish}=p.route,r=stages[p.i],n=stages[p.i+1]
 p.t+=dt
 const board=p.board
 if(board){
  if(k.jump)board.next=k.trick||0
  if(board.flight)board.flight.time+=dt
 }
 p.buf=k.jump?.13:Math.max(0,p.buf-dt)
 p.hit=Math.max(0,p.hit-dt);p.wide=Math.max(0,p.wide-dt)
 p.flash=Math.max(0,p.flash-dt)
 p.roll=Math.max(0,p.roll-dt)
 p.duck=k.slide&&p.ground?.26:Math.max(0,p.duck-dt)
 p.brake=mix(p.brake,Number(!!k.brake),1-Math.exp(-dt*14))
 const fail=reason=>{p.loss=reason;emit('bump')}
 const seal=()=>{
  p.done=r.i
  if(Math.abs(p.x-r.target)<.86){
   p.seals++;p.flash=.55;emit('seal')
  }else if(p.strict)fail('Missed the gold seal')
 }
 if(p.trick){
  over(p,dt,emit)
  if(p.s>=r.c&&p.done<r.i)seal()
  return
 }
 const steer=clamp(k.dir||0,-1,1)
 // Turning under full load costs speed. Braking plants the outside foot
 // and increases available side force. In the air only a small trim remains.
 const grade=p.s>=r.a+4&&p.s<r.a+12?r.step/.8:0
 if(board){
  if(grind(p,k,r,dt,emit))return
  carve(p,k,dt,grade)
 }else{
 const grip=p.ground?22+15*p.brake-Math.max(0,p.v-9)*1.95:5.8
 p.dx+=clamp((steer*6.55-p.dx)*(p.ground?12:2.4),-grip,grip)*dt
 }
 const z=r.c-p.s
 if(p.ground){
  p.last=p.t
  if(!board){
  const push=4.15+9.81*grade-.034*p.v*p.v-.068*p.dx*p.dx-13*p.brake
  p.v=clamp(p.v+dt*push,4.4,12.9)
  }
  if(!board&&p.buf&&r.kind==='v'&&z>.47&&z<Math.max(2.7,.36*p.v)){
   plant(p,{front:z-.22,end:z+.22,top:r.base+.96,ux:0,us:1,exit:1.81},true,emit)
   return
  }
 }
 if(p.buf&&(p.ground||p.t-p.last<.065)){
  if(board)board.flight={time:0,trick:board.next}
  p.vy=board?4.05:3.92;p.last=-1;p.buf=0;p.ground=false;p.duck=0;p.roll=0;p.action='leap';emit('jump')
 }
 const pre=p.s
 p.s+=p.v*dt;p.x+=p.dx*dt
 if(p.ground&&p.s>r.b){p.ground=false;p.vy=0;p.action='fall'}
 if(!p.ground){
  p.vy-=9.81*dt;p.y+=p.vy*dt
  if(n&&p.s>=n.a){
   if(p.y<n.y-.15||p.action==='fall')return fail('Short jump')
   if(Math.abs(p.x-n.x)>n.width/2-margin(p))return fail('Wide landing')
   p.i++;p.crossing=true;p.splits.push(p.t)
  }else if(p.y<r.base-2.2)return fail('Short jump')
 }
 const q=stages[p.i],floor=surface(q,p.s)
 if(p.s<=q.b){
  if(Math.abs(p.x-center(q,p.s))>q.width/2-margin(p))return fail('Off the edge')
  if(!p.ground&&p.y<=floor&&p.vy<0){
   if(p.crossing&&Math.abs(p.x-center(q,p.s))>1.45){p.clean=false;p.wide=.78}
   p.crossing=false
   p.ground=true;p.action=''
   if(board&&board.flight){
    const {trick}=board.flight
    const clean=Math.abs(p.dx)<3.6
    if(clean)award(p,trick===1?'Kickflip':trick===-1?'Heelflip':trick===2?'Shove-it':'Ollie',trick?180:60)
    else {board.chain=0;board.at=-10;p.v*=.81}
    board.flight=null
   }else if(-p.vy>5){
    if(k.slide){p.roll=.46;emit('roll')}
    else p.v*=.94
   }
   compress(p,-p.vy);emit('land',-p.vy)
  }
  if(p.ground){
   p.y=floor;p.vy=0;p.step+=p.v*dt
   if(p.step>1.98){p.step-=1.98;emit('step')}
  }
 }
 if(z>-.55&&p.s>r.c-.48){
  if(r.kind==='v'&&p.y<r.base+(board?.38:.95))return fail('Missed the vault')
  if(r.kind==='s'&&(!p.ground||!p.duck&&!p.roll))return fail('Caught the rug')
  if(r.kind==='g'&&Math.abs(p.x-r.target)>r.half-margin(p)*.58)return fail('Hit the gate')
 }
 if(pre<r.c&&p.s>=r.c&&p.done<r.i)seal()
 if(p.s>=finish&&!p.loss){
  if(!p.ground)return fail('Land before the finish')
  p.win=true;emit('finish')
 }
}
export function medals(p){
 if(!p.win)return 0
 return 1|(p.seals===p.route.stages.length?2:0)|(p.clean?4:0)|(p.t<=p.route.gold?8:0)
}
