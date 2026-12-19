// Distances are metres. A vault owns motion from takeoff to first foot strike.
// Separate approach and exit lengths let a late step shorten the approach.
const unit=x=>Math.max(0,Math.min(1,x))
export function ease(x){x=unit(x);return x*x*(3-2*x)}
export function plant(p,hit,kong,emit,feet=false){
 const {front,end,top,ux,us,exit}=hit
 const safety=!hit.reverse&&!hit.lazy&&!kong&&!feet&&p.v<5.5
 const pace=Math.max(3.25,p.v),late=unit((1.25-front)/.94)
 const enter=Math.max(.18,2*front/(pace*1.84))+.063*late
 const across=(end-front+(hit.reverse?1.46:hit.lazy?.68:.28))/Math.max(3.45,pace*(kong?.91:.95))
 const leave=Math.max(.206,exit/pace)
 const hand=front+(end-front)*(feet?.78:kong?.41:.5)
 // Keep forward motion continuous on either side of the support phase.
 const speed=pace*(1-((safety?.22:kong?.115:.057)+late*.29))
 const cross=(end-front)/across
 const tangent=(a,b)=>2*a*b/Math.max(.001,a+b)
 const inRate=tangent(front/enter,cross),outRate=tangent(cross,exit/leave)
 p.trick={x:p.x,s:p.s,y:p.y,side:p.dx*us-(p.ds??p.v)*ux>0?-1:1,
   ...hit,kong,safety,feet,speed,inRate,outRate,time:0,enter,across,leave,total:enter+across+leave,
   handX:p.x+ux*hand,handS:p.s+us*hand,pace,late,u:0,lift:0,press:0}
 p.ground=false;p.action=hit.reverse?'reverse':hit.lazy?'lazy':feet?'feet':safety?'safety':kong?'kong':'speed';p.last=-1
 p.vy=p.duck=p.roll=p.buf=p.wall=0;p.flip=null;p.near=null
 emit(p.action)
}
function travel(u,length,time,v0,v1){
 // Cubic Hermite, monotone even with a very late approach
 const a=Math.min(v0*time,2*length),b=Math.min(v1*time,2*length)
 return u*(a+u*(3*length-2*a-b+u*(a+b-2*length)))
}
export function over(p,d,emit){
 const a=p.trick
 const {enter,leave,across,total,front,end,top,ux,us,exit,pace,late,kong}=a
 let t=a.time=Math.min(total,a.time+d)
 let i=unit(t/enter),j=unit((t-enter)/across),k=unit((t-enter-across)/leave)
 // The sole clears the front and far edges before the extension into landing.
 let h=top-a.y+.075
 let z=travel(i,front,enter,pace,a.inRate)+travel(j,end-front,across,a.inRate,a.outRate)+travel(k,exit,leave,a.outRate,a.speed)
 let prevY=p.y
 a.u=t/total
 a.lift=1-(1-i)**2-k*k
 a.press=a.reverse?ease((i-.58)/.42)*(1-ease(j/.44)):a.feet?ease((j+.14)/.72)*(1-ease(k/.62)):ease((i-.58)/.42)*(1-ease((j-(a.safety?.48:.08))/.56))
 p.y=a.y+(a.offset||0)*(1-i)**2+h*a.lift+(a.feet?.152:kong?.195:.095)*Math.sin(Math.PI*a.u)
 p.vy=(p.y-prevY)/d
 p.x=a.x+ux*z;p.s=a.s+us*z
 p.v=pace+(a.speed-pace)*ease(i)
 p.dx=ux*p.v;if(p.ds!=null)p.ds=us*p.v
 if(!a.touch&&(a.feet?j>=.41:i>=.89)){a.touch=true;emit('plant')}
 if(t>=total){
  p.trick=null;p.action='';p.ground=true;p.y=a.y;p.last=p.t;p.vy=p.step=0
  emit('land',kong?3.9:3.15)
 }
}
// Probe in the direction of momentum. Compound barriers may have a cap
// wider than their base. Require a clear run-out on a supported surface.
export function probe(p,get,kong){
 if(p.v<2.65)return
 let ux=p.dx/p.v,us=p.ds/p.v,front,end,top
 const exit=kong?2.12:1.61
 for(let n=0;n<=98;n++){
  let z=n*.08,x=p.x+ux*z,s=p.s+us*z
  let floor=false,high=0
  for(const b of get(x,s)){
   if(Math.abs(b.x-x)>=b.w+.14||Math.abs(b.s-s)>=b.d+.14||b.bottom>p.y+2.32)continue
   if(Math.abs(b.top-p.y)<.09)floor=true
   high=Math.max(high,b.top-p.y)
  }
  if(high>1.31)return
  if(high>.36){
   if(end!==undefined)return
   if(front===undefined)front=z
   if(z-front>(kong?1.94:1.12))return
   top=Math.max(top||0,high)
  }else if(front!==undefined){
   if(end===undefined)end=z
   if(z>=end+exit){
    if(floor&&high<.1)return {front:Math.max(.025,front-.08),end,top:p.y+top,ux,us,exit}
    return
   }
  }else if(z>Math.max(2.45,p.v*.396))return
 }
}
// Visual compression is separate from the collision capsule and doesn't
// alter jump height. The recovery takes longer than the initial bend.
export function compress(p,power,stick=false){
 const energy=power*power
 p.bend={start:p.t,depth:Math.min(.43,.062+.0046*energy)*(p.roll?.52:stick?1.18:1),length:p.roll?.42:stick?.49:.218+.016*power}
}
export function flex(p){
 if(!p.bend||!p.ground)return 0
 let u=(p.t-p.bend.start)/p.bend.length
 return p.bend.depth*(u<.29?ease(u/.29):1-ease((u-.29)/.71))
}
