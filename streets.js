import * as T from 'three'
import {districts,arches,waters,floor,blocks,ladders} from './world.js'
import {roofs} from './course.js'
import {solids} from './roam.js'
let cells=new Map(),id=(x,s)=>Math.floor(x/6)+Math.floor(s/6)*100
export function indexCity(){
 for(let b of solids){
  for(let x=Math.floor((b.x-b.w-.7)/6);x<=Math.floor((b.x+b.w+.7)/6);x++)
   for(let s=Math.floor((b.s-b.d-.7)/6);s<=Math.floor((b.s+b.d+.7)/6);s++){
    const i=x+s*100;if(!cells.has(i))cells.set(i,[]);cells.get(i).push(b)
   }
 }
}
export function nearby(x,s){return cells.get(id(x,s))||solids}
export function addMonuments(sc,models){
 let landmarks=[]
 for(let {x,s,turn} of arches){
 let o=models.gateway.clone();o.position.set(x,floor,-s);o.rotation.y=turn?Math.PI/2:0;sc.add(o);landmarks.push(o)
 }
 for(let {x,s} of waters){
 let o=models.fountain.clone();o.position.set(x,floor,-s);sc.add(o);landmarks.push(o)
 for(let [r,h] of [[1.56,.58],[.80,1.72]]){
 let water=new T.Mesh(new T.CylinderGeometry(r,r,.071,48),new T.MeshPhysicalMaterial({color:0x249798,roughness:.12,metalness:.34,clearcoat:1}))
 water.position.y=h;o.add(water)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(576),3))
 const jets=new T.Points(geo,new T.PointsMaterial({size:.046,color:0xb1efff,transparent:true,opacity:.78}))
 jets.frustumCulled=false;o.add(jets);o.userData.jet=geo.attributes.position
 }
 return (p,t)=>{
  for(let o of landmarks){
   o.visible=Math.hypot(p.x-o.position.x,p.s+o.position.z)<97
   if(o.visible&&o.userData.jet){
    let buf=o.userData.jet
    for(let i=0;i<192;i++){
     let f=(i%24/24+t*1.93)%1,a=Math.floor(i/24)*.7854+.013*Math.sin(i*3),r=.8+f*.57
     buf.setXYZ(i,r*Math.cos(a),1.73+.15*f-f*f*1.27,r*Math.sin(a))
    }
    buf.needsUpdate=true
   }
  }
 }
}
export const nearest=p=>districts.reduce((best,q)=>dist(p,q)<dist(p,best)?q:best)
const dist=(a,b)=>Math.hypot(a.x-b.x,a.s-b.s)
const $=s=>document.getElementById(s)
export function chart(p,heading,large,goal=null){
 let c=$(large?'mapview':'radar'),a=c.getContext('2d'),w=c.width,h=c.height
 let z=large?1.95:3.25
 a.resetTransform();a.fillStyle='#1b2023';a.fillRect(0,0,w,h)
 a.save();a.translate(w/2,h/2);a.scale(z,-z);a.translate(large?0:-p.x,large?-175:-p.s)
 a.fillStyle='#4f4f4b';a.fillRect(-120,-24,240,398)
 a.fillStyle='#786857'
 for(let r of blocks)a.fillRect(r.x-r.w/2,r.s-r.d/2,r.w,r.d)
 a.fillStyle='#cfa378'
 for(let r of roofs)a.fillRect(r.x-r.w/2,r.a,r.w,r.b-r.a)
 a.fillStyle='#edb745';for(let l of ladders)a.fillRect(l.x-1,l.s-.4,2,.8)
 for(let q of districts){
  a.fillStyle=q.seen?'#237f74':'#925035';a.fillRect(q.x-18,q.s-18,36,36)
  a.fillStyle='#ffdca6';a.beginPath();a.arc(q.x,q.s,2.5,0,7);a.fill()
  if(large){
   a.save();a.translate(q.x,q.s-8);a.scale(1,-1);a.textAlign='center';a.font='bold 8px Arial';let label=q.name.toUpperCase(),l=a.measureText(label).width
   a.fillStyle='#191b1ce8';a.fillRect(-l/2-4,-7,l+8,11);a.fillStyle='white';a.fillText(label,0,1);a.restore()
  }
 }
 if(goal){
  const dx=goal.x-p.x,ds=goal.s-p.s
  const f=large?1:Math.min(1,32/Math.max(.1,Math.hypot(dx,ds)))
  a.save();a.translate(p.x+dx*f,p.s+ds*f);a.rotate(Math.PI/4)
  a.fillStyle='#ffca53';a.strokeStyle='#281809';a.lineWidth=1;a.fillRect(-2.3,-2.3,4.6,4.6);a.strokeRect(-2.3,-2.3,4.6,4.6);a.restore()
 }
 a.translate(p.x,p.s);a.rotate(-heading)
 a.fillStyle='#fff';a.strokeStyle='#c13918';a.lineWidth=1.15;a.beginPath();a.moveTo(0,6);a.lineTo(-3.6,-4.1);a.lineTo(0,-2.7);a.lineTo(3.6,-4.1);a.closePath();a.fill();a.stroke();a.restore()
}
export function populate(locals,p,t,free){
 let q=nearest(p)
 for(let i=0;i<locals.length;i++){
  let k=t*.106+i*1.25,X=q.x+Math.cos(k)*14,S=q.s+Math.sin(k)*14
  if(i>=5){
   let side=i%2?1:-1
   X=side*20.5;S=Math.floor(p.s/96)*96+(i<7?18:70)+17*Math.sin(k)
  }
  if(!free||Math.hypot(X-p.x,S-p.s)>33)locals[i](0,-60,0,0,0)
  else locals[i](X,floor+.02,S,6.84*t+4*i,i<5?-k:Math.cos(k)>0?0:Math.PI,false)
 }
}
