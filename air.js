import * as T from 'three'
import {roofs} from './course.js'
const {sin,cos,PI}=Math
// Recycle a small pool of grit and petals. Each mote follows a world-space arc.
export function air(sc){
 const geo=new T.BufferGeometry(),count=94,pts=[]
 const pos=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
 const rgb=new T.BufferAttribute(new Float32Array(count*3),3)
 geo.setAttribute('position',pos);geo.setAttribute('color',rgb)
 const c=document.createElement('canvas');c.width=c.height=64
 const ctx=c.getContext('2d'),falloff=ctx.createRadialGradient(32,32,0,32,32,32)
 falloff.addColorStop(0,'#fff');falloff.addColorStop(.23,'#fffe');falloff.addColorStop(1,'#fff0')
 ctx.fillStyle=falloff;ctx.fillRect(0,0,64,64)
 const clouds=new T.Points(geo,new T.PointsMaterial({size:.068,opacity:.61,map:new T.CanvasTexture(c),transparent:true,depthWrite:false,vertexColors:true}))
 clouds.frustumCulled=false;sc.add(clouds)
 let i=0
 const spawn=(x,y,s,n,height,petal=false)=>{
  for(let k=0;k<n;k++){
   const a=k*2.4+Math.random(),v=.41+Math.random()*1.72
   pts[i]={x:x+.24*sin(a),y,s,dx:v*sin(a),dy:height*(.43+Math.random()),ds:v*cos(a),t:0,petal}
   i=(i+1)%count
  }
  rgb.needsUpdate=true
 }
 function burst(p,a){
  if(a==='plant'&&p.pop)spawn(p.pop.x,p.pop.top,p.pop.face,12,.96)
  if(a==='plant'&&p.trick)spawn(p.trick.handX,p.trick.top,p.trick.handS,16,1.3)
  if(a==='land'||a==='heavy'||a==='roll')spawn(p.x,p.y+.12,p.s+.56,22,1.85)
  if(a==='bump')spawn(p.x,p.y+1,p.s+.39,29,1.56)
  if(a==='pushOff')spawn(p.x,p.y,p.s+.21,17,1.72)
 }
 let prev=0
 function draw(p,d,playing){
  if(playing&&p.s>prev&&p.s-prev<1){
   const r=roofs[p.i]
   if(r&&r.i%2===0&&prev<r.b-5.1&&p.s>=r.b-5.1)
    spawn(r.x-.9,r.y+1.84,r.b-.23,27,1.05,true)
  }
  prev=p.s
  let total=0
  for(const a of pts){
   if(!a||a.t>1.5)continue
   a.t+=d
   const t=a.t,y=t*(a.dy-(a.petal?1.84:4.9)*t)
   if(y<(a.petal?-1.92:-.04))continue
   pos.setXYZ(total,a.x+t*a.dx+(a.petal?.21*sin(9*t+a.dx):0),a.y+y,-a.s+t*a.ds)
   if(a.petal)rgb.setXYZ(total,1,.079,.17)
   else rgb.setXYZ(total,1,.72,.38)
   total++
  }
  geo.setDrawRange(0,total);clouds.visible=total>0;pos.needsUpdate=rgb.needsUpdate=true
 }
 return {burst,draw}
}
// Modelled pigeons settle on the coping, then take off from a fixed perch.
export function pigeons(sc){
 const flock=[],feather=new T.MeshStandardMaterial({color:0x555363,roughness:.76,side:T.DoubleSide})
 const body=new T.SphereGeometry(1,10,7),wing=new T.BufferGeometry()
 wing.setAttribute('position',new T.Float32BufferAttribute([0,0,.04,.115,.047,.061,.31,.005,-.052,.255,0,-.134,.08,0,-.069,0,0,-.046],3))
 wing.setIndex([0,1,4,1,2,3,1,3,4,0,4,5]);wing.computeVertexNormals()
 const colors=[0x6e7784,0x777783,0x424255,0xaca89b].map(color=>new T.MeshStandardMaterial({color}))
 const neck=new T.MeshStandardMaterial({color:0x1b4b49,roughness:.4}),bill=new T.MeshStandardMaterial({color:0xdfaf76})
 for(let k=0;k<7;k++){
  const root=new T.Group();sc.add(root)
  const part=(m,x,y,z,w,h,l)=>{
   const o=new T.Mesh(body,m);o.position.set(x,y,z);o.scale.set(w,h,l);o.castShadow=true;root.add(o);return o
  }
  part(colors[k%4],0,.107,0,.074,.077,.14).rotation.x=-.21
  part(neck,0,.173,.075,.052,.062,.054)
  const head=part(feather,0,.222,.098,.042,.045,.051)
  part(bill,0,.22,.154,.013,.012,.034)
  part(feather,0,.084,-.14,.059,.014,.081)
  const wings=[]
  for(let j of [-1,1]){
   const wingMesh=new T.Mesh(wing,feather);wingMesh.scale.x=j;wingMesh.position.set(j*.048,.13,.025)
   wingMesh.castShadow=true;root.add(wingMesh);wings.push(wingMesh)
  }
  flock.push({root,wings,head,k})
 }
 let perch=null,lift=0,was=0
 return (p,t,d,active)=>{
  if(p.s<was-2||!active){perch=null;lift=0}
  was=p.s
  if(!perch&&active)perch=roofs.find(r=>r.i%4===0&&r.b>p.s+1&&r.b<p.s+29)
  if(perch&&perch.b-p.s<7.26)lift+=d
  for(const {root,wings,head,k} of flock){
   root.visible=!!perch&&active
   if(!root.visible)continue
   const f=Math.max(0,lift-.036*k),j=k%2?-1:1
   root.position.set(perch.x+j*(.76+.31*k+f*3.05),perch.y+.016+f*(2.35+.17*k),-perch.b+.52+.31*sin(k*2.8)-f*2.91)
   root.rotation.y=j*(.43+Math.min(1,f*5)*1.86)
   head.position.z=.099+.011*cos(t*7+k*4)
   for(const [i,m] of wings.entries()){
    const dir=i?1:-1
    m.rotation.z=dir*(f>0?.32+sin(f*26+k)*1.06:-1.44)
    m.scale.x=dir*(f>0?1:.27)
   }
  }
  if(lift>2.36){perch=null;lift=0}
 }
}
