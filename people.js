import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
const gltf=new GLTFLoader(),V=T.Vector3
export async function load(){
 const models={}
 await Promise.all(['runner','local3','local6','hands','gateway','fountain'].map(async n=>{
 let b=Uint8Array.from(atob(art[n]),x=>x.charCodeAt(0))
 let m=(await gltf.parseAsync(b.buffer,'')).scene
 m.traverse(o=>{
  if(o.isMesh){
   o.receiveShadow=true;o.castShadow=true
   o.material.name=o.material.name.split(".")[0];if(o.material.map)o.material.map.anisotropy=4
   if(o.isSkinnedMesh)o.frustumCulled=false
   if(['Hair','Brow','Eyes'].includes(o.material.name)){o.material.transparent=false;o.material.depthWrite=true;o.material.alphaTest=.15;o.material.side=T.DoubleSide}
   if(o.material.name==='Skin')o.material.color.setHex(0xd9ac88)
  }
 })
 models[n]=m
 }))
 return models
}
const Q=T.Quaternion,rad=Math.PI
// Resolve the two arm segments in the shoulder parent's coordinates. Keep
// the elbow on the outside of the torso as the target approaches the chest.
function reachFor(up,lo,wrist,target,weight,j){
 up.parent.updateWorldMatrix(true,false)
 const delta=up.parent.worldToLocal(target.clone()).sub(up.position)
 const a=lo.position.length(),b=wrist.position.length()
 const distance=T.MathUtils.clamp(delta.length(),Math.abs(a-b)+.005,a+b-.003)
 const front=delta.normalize(),pole=new V(.52*j,-1,-.1)
 pole.addScaledVector(front,-pole.dot(front)).normalize()
 const length=(a*a-b*b+distance*distance)/(2*distance)
 const elbow=front.clone().multiplyScalar(length).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-length*length)))
 const q0=new Q().setFromUnitVectors(lo.position.clone().normalize(),elbow.clone().normalize())
 const q1=new Q().setFromUnitVectors(wrist.position.clone().normalize(),front.multiplyScalar(distance).sub(elbow).normalize())
 up.quaternion.slerp(q0,weight)
 lo.quaternion.slerp(q0.clone().invert().multiply(q1),weight)
}
function puppet(scene,source,tint,scale,enemy,shadow=false){
 let root=clone(source),b={}
 root.scale.setScalar(scale);scene.add(root)
 root.traverse(o=>{
  if(o.isBone)b[o.name.replace('.','')]=o
  if(o.material?.name==='Denim'){o.material=o.material.clone();o.material.color.setHex(tint)}
 })
 if(shadow){
  const hidden=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false})
  root.traverse(o=>{if(o.isMesh){o.material=hidden;o.receiveShadow=false}})
 }
 if(enemy){
 root.traverse(o=>{
  if(!o.material)return
  const name=o.material.name
  if(!['Skin','Eyes','Brow','Denim'].includes(name))return
  const m=o.material=o.material.clone()
  if(name==='Eyes'){m.roughness=.21;return}
  if(name==='Brow'){m.color.multiplyScalar(.61);return}
  m.roughness=name==='Skin'?.56:.82
  m.customProgramCacheKey=()=>'pursuer-'+name
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 restPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n restPoint=position;')
   shader.fragmentShader='varying vec3 restPoint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec3 rp=restPoint;
    float grain=fract(52.982*fract(dot(floor((rp.xy+rp.zz*vec2(.42,.73))*910.),vec2(.06711,.005837))));
    ${name==='Skin'?`
    // Rest-space beard edge, lip cutout, sockets and sparse stubble.
    float face=smoothstep(.68,.71,rp.y)*smoothstep(.035,.091,rp.z)*(1.-smoothstep(.065,.082,abs(rp.x)));
    float jaw=1.-smoothstep(.739,.765,rp.y-.81*abs(rp.x));
    float lip=1.-smoothstep(.009,.016,length(vec2(rp.x*.43,rp.y-.769)));
    float moustache=(1.-smoothstep(.014,.022,abs(rp.x)*.7+abs(rp.y-.781)*1.73));
    float beard=face*max(jaw,moustache)*(1.-lip);
    float socket=1.-smoothstep(.012,.034,length(vec2(abs(rp.x)-.033,(rp.y-.842)*1.48)));
    diffuseColor.rgb*=mix(vec3(1.),vec3(.23,.25,.32),beard*(.68+.3*grain));
    diffuseColor.rgb*=(.961+grain*.079)*(1.-.34*socket*face);
    diffuseColor.rgb+=vec3(.012,.004,.003)*face;
    `:`
    float weft=sin((rp.x+rp.z*.7)*1660.)*sin(rp.y*1420.);
    diffuseColor.rgb*=1.+.093*weft+.11*(grain-.5);
    `}
   `)
  }
 })
 const knife=new T.Group()
 let handle=new T.Mesh(new T.CylinderGeometry(.016,.016,.15,9),new T.MeshStandardMaterial({color:0x31271c}))
 let blade=new T.Mesh(new T.ConeGeometry(.03,.211,4),new T.MeshStandardMaterial({color:0xd8d8dd,metalness:.22,roughness:.28}))
 blade.scale.x=.18;blade.position.y=.17;knife.add(blade,handle)
 knife.position.set(.042,-.069,.084);knife.rotation.x=1.4;b.wristL.add(knife)
 }
 const joints=['L','R'].map((k,i)=>{
 let j=i?-1:1,up=b['upperarm01'+k],lo=b['lowerarm01'+k],wrist=b['wrist'+k],hip=b['upperleg01'+k],knee=b['lowerleg01'+k],foot=b['foot'+k]
 let upper=new Q().setFromUnitVectors(lo.position.clone().normalize(),new V(j*.13,-.99,0).normalize())
 let low=new Q().setFromUnitVectors(wrist.position.clone().normalize(),new V(0,-1,0))
 return {j,up,lo,wrist,hip,knee,foot,upper,low}
 })
 const axis=new V(1,0,0),rot=a=>new Q().setFromAxisAngle(axis,a)
 const animate=function(x,y,s,t,yaw,run=true,rest=false,pose=null){
  root.rotation.set(0,0,0)
  root.visible=y>-29
  if(!root.visible)return
  let pace=rest?.01:run?1:.47,cycle=Math.sin(t)
  root.position.set(x,y+scale*(.834-(run?.085:.032)*pace+.045*Math.cos(2*t)*pace),-s);root.rotation.y=rad+(run?yaw:-yaw)
  b.spine02.rotation.set(run?.28:.046,.28*cycle*pace,.04*cycle*pace);b.head.rotation.set(run?-.24:-.03,-cycle*.15*pace+(rest?.33*Math.sin(t*.3):0),0)
  const jump=pose?.air||0,crouch=pose?.duck||0
  if(pose){
    root.position.y-=.48*crouch+.19*jump
    b.spine02.rotation.x+=.73*crouch+.22*jump
    b.spine02.rotation.z+=pose.lean
  }
  const hold=pose?.caught
  if(hold){
   const {turn,lock,reach,pull,strain}=hold
   root.position.y-=.084*reach+.065*pull
   b.spine02.rotation.x=.205+.2*reach+.12*pull+.057*strain
   b.spine02.rotation.y=.12*turn-.37*reach+.09*strain
   b.spine02.rotation.z=.091*lock
   b.head.rotation.set(-.19-.019*reach+.59*pull,.32*reach+.07*strain,-.043*lock)
  }
  const breathe=Math.sin(t*2.3)
  if(rest){
    b.spine02.rotation.x+=.015*breathe
    b.head.rotation.y*=.25
    b.head.rotation.x+=.035*Math.cos(t*1.9)
    root.position.y+=.006*breathe
  }
  for(let {j,up,lo,wrist,hip,knee,foot,upper,low} of joints){
   const swing=j*cycle*pace,bend=run?1.31:.22
   const wave=rest&&j>0?Math.pow(Math.max(0,Math.cos(t*.88)),.5):0
   let a=run?-.31-.8*swing:-.1-.99*swing
   let flex=run?.71+.61*Math.cos(t+.35)*j:(.24+.2*Math.cos(t+.35)*j)*pace
   if(rest){a=-.02;flex=.04}
   a-=.95*crouch+(.53+j*.35)*jump;flex+=1.11*crouch+.47*jump
   if(hold){
    const impact=hold.reach
    a+=(j*.29-.39-a)*impact;flex+=(.67-j*.22-flex)*impact
   }
   hip.rotation.set(a,0,-j*.122+j*.21*jump,'XYZ');knee.rotation.x=flex;foot.rotation.x=-(a+flex)*.58
   let reach=(run?-.09:.03)+swing*.88-.75*jump-.7*crouch
   up.quaternion.copy(rot(reach-.91*wave)).multiply(upper)
   if(wave>0)up.rotateZ(-j*wave*.48)
   lo.quaternion.copy(upper).invert().multiply(rot(-bend-.16*swing-1.55*wave)).multiply(low)
   wrist.rotation.set(.12+.09*swing,0,wave*.35*Math.sin(t*9))
   if(hold&&j<0){
    reachFor(up,lo,wrist,pose.target,hold.reach,j)
    wrist.rotation.set(.12-.43*hold.lock,-.23*hold.reach,.32*hold.lock)
   }else if(hold){
    up.quaternion.slerp(rot(.26).multiply(upper),hold.turn)
    lo.quaternion.slerp(upper.clone().invert().multiply(rot(-.32)).multiply(low),hold.turn)
   }else if(pose?.vault){
    const w=pose.vault
    up.quaternion.slerp(rot(-.75).multiply(upper),w)
    lo.quaternion.slerp(upper.clone().invert().multiply(rot(-.39)).multiply(low),w)
   }
   if(pose?.player){
    const {p,angle}=pose
    if(p.trick&&p.trick.press&&(p.trick.kong||p.trick.feet||j===-p.trick.side)){
     const a=p.trick
     reachFor(up,lo,wrist,new V(a.handX-.23*j*a.us,a.top+.075,-a.handS-.23*j*a.ux),a.press,j)
    }
    if(p.pop)reachFor(up,lo,wrist,new V(p.pop.x-j*.235,p.pop.top+.06,-p.pop.face+.018),p.pop.press,j)
   }
  }
  if(pose?.player){
   const p=pose.p
   const u=p.flip?Math.min(1,p.flip.time/.76):0
   const spin=PI*(1-Math.cos(PI*u))
   root.rotation.order='YXZ'
   if(p.flip?.twist)root.rotation.y+=spin
   else if(p.flip)root.rotation.x+=spin*p.flip.dir
   if(p.trick?.reverse)root.rotation.y+=p.trick.u*PI*2*p.trick.side
   if(p.roll)root.rotation.x+=2*PI*(1-p.roll/.46)
   if(p.ride)root.rotation.z+=p.wall*.31
  }
 }
 animate.root=root
 return animate
}
export function people(scene,models){
 const chase=puppet(scene,models.runner,0xfaa37f,1.03,true)
 const people=Array.from({length:9},(_,i)=>puppet(scene,[models.local6,models.local3,models.runner][i%3],[0xb6e9d2,0xd3b582,0xdb8475,0x99b3ef,0xffffff][i%5],.89+.035*(i%5)))
 return {chase,people,player:puppet(scene,models.runner,0xffb970,1,false),shadow:puppet(scene,models.runner,0xffffff,1,false,true)}
}
