import * as T from 'three'
import {routeX as X} from './reel.js'
const {sin,cos,PI}=Math
// A tiny hand-drawn film inside the game, projected at twelve frames per second.
function showFilm(ctx,t){
 const c=ctx
 const sky=c.createLinearGradient(0,0,0,350)
 sky.addColorStop(0,'#823e43');sky.addColorStop(.58,'#ed8240');sky.addColorStop(1,'#ffcb74')
 c.fillStyle=sky;c.fillRect(0,0,640,360)
 function disc(x,y,r){c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 c.fillStyle='#ffefae';disc(462,150,78)
 for(let i=0;i<3;i++){
  c.fillStyle=['#b84d30','#823735','#4b2830'][i]
  for(let k=-1;k<14;k++){
   let n=Math.floor(t*(i+1)*14/60)+k,x=k*60-t*(i+1)*14%60,y=183+28*sin(n*1.77)+29*i
   c.fillRect(x,y,63,210)
   if(n%5===0){c.fillRect(x+16,y-88,29,90);c.fillRect(x+23,y-109,15,24);disc(x+30,y-113,5)}
  }
 }
 c.fillStyle='#171b29'
 for(let k=-1;k<4;k++)c.fillRect(k*300-(t*150)%300+185,290,225,80)
 const u=(t*150+300)%300,leap=Math.max(0,sin((Math.min(190,Math.max(40,u))-40)*PI/150))
 const a=sin(t*13)*(1-leap)+leap
 c.save();c.translate(240,245-56*leap+3*cos(t*26));c.rotate(.24)
 disc(0,-40,10)
 function stroke(w,...pts){c.lineCap='round';c.strokeStyle='#171b29';c.lineWidth=w;c.beginPath();for(let p of pts)c.lineTo(...p);c.stroke()}
 stroke(17,[0,-27],[0,0])
 for(let j of [-1,1]){
  stroke(9,[0,0],[j*a*23,18-13*leap],[j*a*22-12,39-16*leap])
  stroke(7,[0,-27],[-j*a*20,-14],[-j*a*27+7,-25-j*leap*14])
 }
 c.restore()
 c.fillStyle='#fff0b4';c.font='bold 22px Arial';c.fillText('MARRAKECH    /    1976',25,40)
 c.fillStyle='#ffedb644';c.fillRect(180+sin(t*4)*67,0,1,360)
 for(let i=0;i<74;i++)c.fillRect(Math.random()*640,Math.random()*360,2,1)
}
export function cinema(sc){
 const set=new T.Group();set.position.x=X;sc.add(set)
 function mesh(geo,c,x,y,s,parent=set){
  const o=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.47}))
  o.position.set(x,y,-s);o.receiveShadow=o.castShadow=true;parent.add(o);return o
 }
 const brass=0xb58042,black=0x25232a
 function box(x,y,s,w,h,d,c){return mesh(new T.BoxGeometry(w,h,d),c,x,y,s)}
 function disc(r,h,x,y,s,c){return mesh(new T.CylinderGeometry(r,r,h,40),c,x,y,s)}
 const tins=[disc(.39,.16,0,.62,24,black),disc(.398,.045,0,.697,24,brass),disc(.25,.012,0,.725,24,0xf5e7bb)]
 box(0,.492,24,.87,.084,.87,0x59371d)
 box(1.45,.68,101,.67,.96,.98,0x552c19)
 box(1.45,1.43,101,.46,.59,.82,black)
 disc(.119,.62,1.45,1.58,101.49,brass).rotation.x=PI/2
 const wheels=[]
 for(let s of [100.64,101.34]){
  let g=new T.Group();set.add(g);g.position.set(1.45,1.982,-s);wheels.push(g)
  for(let x of [-.06,.06])mesh(new T.TorusGeometry(.301,.023,6,36),brass,x,0,0,g).rotation.y=PI/2
  for(let i=0;i<4;i++)mesh(new T.BoxGeometry(.125,.61,.032),brass,0,0,0,g).rotation.x=i*PI/4
 }
 let canvas=document.createElement('canvas');canvas.width=640;canvas.height=360
 const film=new T.CanvasTexture(canvas);film.colorSpace=T.SRGBColorSpace
 const screen=mesh(new T.PlaneGeometry(6.62,3.724),0xffebcf,0,2.51,107.98)
 const blank=screen.material,lit=new T.MeshBasicMaterial({map:film,color:new T.Color(1.45,1.45,1.45)})
 let last=-1
 const beam=new T.Mesh(new T.ConeGeometry(1.8,6.23,48,1,true),new T.MeshBasicMaterial({color:0xffcb81,transparent:true,opacity:.023,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}))
 beam.position.set(.73,2.04,-104.83);beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(1.45,-.93,6.18).normalize());set.add(beam)
 return (p,t,story,screening,locals)=>{
  set.visible=Math.abs(p.x-X)<67&&p.s<180
  if(!set.visible)return
  for(let o of tins)o.visible=!screening&&(!story||story.i===0)
  if(story||screening){
   for(let [i,s] of [24.8,54.6,101.8,103.6].entries()){
    if(Math.abs(s-p.s)<33)locals[8-i](X+(i%2?-1.62:1.48),i===0?.46:.21,s,t+i,Math.PI,false,true)
   }
  }
  screen.material=screening?lit:blank;beam.visible=!!screening
  if(!screening)return
  for(let wheel of wheels)wheel.rotation.x=t*2.4
  const n=Math.floor(t*12)
  if(last!==n){last=n;showFilm(canvas.getContext('2d'),n/12);film.needsUpdate=true}
 }
}

// Swifts with swept, articulated wings. Nearby roof flocks scatter on approach.
export function swifts(sc){
 const mat=new T.MeshStandardMaterial({color:0x352d2a,side:T.DoubleSide})
 const body=new T.SphereGeometry(.062,8,6),wing=new T.BufferGeometry()
 wing.setAttribute('position',new T.Float32BufferAttribute([0,0,.06,.21,.048,-.04,.49,0,.16,.18,0,.125,0,0,.1],3))
 wing.setIndex([0,1,3,1,2,3,0,3,4]);wing.computeVertexNormals()
 const birds=Array.from({length:25},(_,i)=>{
  const g=new T.Group(),o=new T.Mesh(body,mat);g.add(o);o.scale.set(.7,.62,2.38);sc.add(g)
  for(let j of [-1,1]){let m=new T.Mesh(wing,mat);m.scale.x=j;g.add(m)}
  return g
 })
 return (p,t)=>birds.forEach((g,i)=>{
  const a=t*.47+i*4.03,k=sin(a*.87+i),f=i<8&&Math.abs(p.x-X)<18
  const flight=f?Math.min(1,Math.max(0,(p.s-4-i*.15)/10)):1
  if(f){
   g.position.set(X+(i%2?1:-1)*(2+.18*i+5*flight),.55+flight*(5+.3*i),-10-i*.43-flight*15)
   g.visible=p.s<31;g.rotation.y=i%2?-.52:.52
  }else{
   g.visible=true;g.position.set(p.x+24*sin(a),6+i%6+2*k,-p.s-30+12*cos(a))
   g.rotation.y=-a+PI/2
  }
  g.rotation.z=k*.31*flight
  const flap=flight?(.22+.7*Math.max(0,k))*sin(t*17+i)+.17:-1.24
  for(let j of [1,2]){let w=g.children[j];w.rotation.z=j===1?-flap:flap;w.scale.x=(j===1?-1:1)*(flight||.19)}
 })
}
