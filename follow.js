import * as T from 'three'
import {puppet} from './people.js'
import {ease,flex} from './motion.js'

function skateboard(){
 const deck=new T.Group()
 function part(geo,color,x,y,z){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.68}))
  m.position.set(x,y,z);m.castShadow=true;deck.add(m)
  return m
 }
 const box=(w,h,d,...args)=>part(new T.BoxGeometry(w,h,d),...args)
 box(.235,.026,.68,0xdf9d58,0,0,0)
 box(.23,.007,.68,0x132328,0,.016,0)
 box(.23,.006,.64,0x0f9986,0,-.015,0)
 for(const j of [-1,1]){
  box(.225,.029,.14,0x18756e,0,.021,j*.397).rotation.x=-j*.32
  box(.215,.027,.048,0x989797,0,-.042,j*.254)
  for(const k of [-1,1]){
   part(new T.CylinderGeometry(.038,.038,.036,14),0xffe9ab,k*.104,-.058,j*.254).rotation.z=Math.PI/2
  }
 }
 return deck
}
export function rider(model){
 const group=new T.Group(),body=puppet(group,model,0xffffff,1,false),deck=skateboard()
 group.add(deck)
 return (scene,p,cam,third,yaw,phase,lean,air,slide,tilt,coat)=>{
  if(group.parent!==scene)scene.add(group)
  group.visible=third
  if(!third)return
  const b=p.board,flip=p.flip,spin=flip?flip.dir*2*Math.PI*ease(flip.time/.76):0
  const turn=b?Math.atan2(p.dx,p.v):yaw
  body(p.x,p.y+(b?.12:0),p.s,phase,-turn,true,!b&&p.v<.25,{
   board:b,coat,air,duck:slide+flex(p),lean:lean*.025+(p.wall||0)*.27,
   vault:p.trick?.lift||0,pitch:flip?.twist?0:spin,twist:flip?.twist?spin:0
  })
  deck.visible=!!b
  if(b){
   const f=b.flight,u=ease(((f?.time||0)-.045)/.62)
   deck.position.set(p.x,p.y+.098,-p.s)
   deck.rotation.set(.24*Math.sin(Math.PI*u),-turn+(f?.trick===2?Math.PI*2*u:0),
    -.09*b.bank+(Math.abs(f?.trick)===1?f.trick*Math.PI*2*u:0),'YXZ')
  }
  const distance=3.55
  cam.position.set(p.x-distance*Math.sin(yaw),p.y+2.12+.65*Math.cos(tilt)-tilt,-p.s+distance*Math.cos(yaw))
  cam.rotation.set(-.325+tilt*.64,-yaw,0,'YXZ')
 }
}
