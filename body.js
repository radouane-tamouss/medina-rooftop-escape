import {mitt,watch,jacket} from './gear.js'
import {ease,flex} from './motion.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const skin=0xb56c49,black=0x221f23,sleeve=0x283438,red=0xcf401f
function group(parent,x=0,y=0,z=0){
 let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
function part(parent,x,y,z,w,h,d,c,type=0){
 let geo=type===1?new T.SphereGeometry(.5,14,10):type===2?new T.CylinderGeometry(.44,.5,1,12):new RoundedBoxGeometry(1,1,1,2,.16)
 let o=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.85}));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);o.castShadow=true;o.receiveShadow=true;return o
}
// Elliptical sections along the local wrist / limb axis.
function shape(parent,sections,c,fold=0){
 let pos=[],uv=[],ix=[],N=24
 sections.forEach(([z,w,h,offset=0,side=0],i)=>{
  for(let n=0;n<=N;n++){
   let a=n/N*Math.PI*2,t=1+fold*(Math.cos(7*a+i*.51)+Math.sin(3*a-i*.41))
   pos.push(Math.cos(a)*w*t+side,Math.sin(a)*h*t+offset,z)
   uv.push(n/N,i/sections.length)
   if(i&&n){
    let j=i*(N+1)+n
    ix.push(j-N-2,j-N-1,j,j-N-2,j,j-1)
   }
  }
 })
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
 let obj=new T.Mesh(g,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.73}))
 obj.receiveShadow=true;obj.castShadow=true;parent.add(obj);return obj
}
// Reuse the textured Blender pair, split at the sagittal plane in bind pose.
function footwear(pair,j,boot){
 const g=pair.geometry.clone(),idx=g.index.array,pos=g.getAttribute('position'),tri=[]
 for(let i=0;i<idx.length;i+=3)if(pos.getX(idx[i])*j<0)tri.push(idx[i],idx[i+1],idx[i+2])
 g.setIndex(tri);g.translate(.192*j,.76,-.05);g.rotateY(Math.PI)
 const shoe=new T.Mesh(g,pair.material)
 shoe.receiveShadow=true;boot.add(shoe)
 const shin=group(boot,0,.089,.027)
 shin.rotation.x=-.7
 shape(shin,[[-.054,.047,.045],[.008,.053,.067],[.055,.062,.069],[.13,.076,.079],[.23,.081,.084],[.38,.095,.108],[.54,.115,.112],[.79,.106,.106]],0x262d38,.034)
}
export function hands(camera,template,shoes){
 let arms=[],timepiece
 let grip=group(camera)
 let bar=part(grip,0,.176,-.352,.031,.408,.031,0x34383d,2)
 bar.rotation.z=Math.PI/2
 for(let sign of [-1,1]){
  let handle=part(grip,.102*sign,.176,-.352,.037,.129,.037,0x282b2d,2);handle.rotation.z=Math.PI/2
  let end=part(grip,.181*sign,.176,-.352,.039,.022,.039,0x1aafa5,2);end.rotation.z=Math.PI/2
  part(grip,.024*sign,.232,-.352,.014,.127,.023,0x4d5359).rotation.z=sign*.21
 }
 part(grip,0,.318,-.352,.019,.09,.022,0x17181a)
 
 for(let j of [-1,1]){
 let a=group(camera),p=template.clone()
 p.scale.set(j*.96,.96,.96)
 p.position.z=.067
 mitt(p);p.frustumCulled=false;a.add(p)
 const fingers=[k=>{
   const grab=grip.visible?1:0
   p.morphTargetInfluences[0]=grab*.92
   p.morphTargetInfluences[1]=k*(1-grab)*.86
   p.morphTargetInfluences[2]=(1-grab)*(1-k)*.88
 }]
 jacket(shape(a,[[.197,.034,.035],[.20,.048,.047],[.215,.048,.047],[.233,.048,.046],[.241,.061,.058],[.26,.068,.066],[.275,.063,.064],[.301,.078,.076],[.32,.074,.075],[.345,.081,.081],[.394,.084,.083],[.46,.084,.09],[.55,.088,.095],[.63,.094,.098],[.87,.105,.112]],0xea5014,.055))
 let band=group(p,0,0,-.067)
 shape(band,[[.058,.031,.023],[.064,.034,.026],[.097,.034,.026],[.105,.031,.024]],0x1b2025)
 if(j<0)timepiece=watch(band,part)
 else{
  part(band,0,.025,.081,.045,.006,.024,0x303337)
  for(let n=-1;n<=1;n++)part(band,n*.007,.0285,.081,.003,.001,.011,0xf16624).rotation.y=-.35
 }
 let boot=group(camera)
 footwear(shoes,j,boot)
 arms.push({a,p,fingers,boot})
 }
 const point=new T.Vector3()
 const sleeves=[]
 camera.traverse(o=>{o.castShadow=false;if(o.userData.sleeve)sleeves.push(o.material)})
 return (p,phase,air,duck,back,coat)=>{
 for(const m of sleeves)m.color.setHex(coat)
 timepiece(p.t)
 const v=p.trick,bend=flex(p),roll=Math.sin(Math.PI*p.roll/.46)
 const launch=air*ease((p.vy+1)/5),fall=air*ease((-p.vy+.4)/4)
 const edge=p.hang||p.drive||p.climb?.edge
 const stepUp=p.drive?Math.sin(Math.min(1,p.drive.t/.32)*Math.PI):0
 if(v||edge||p.pop)camera.updateMatrixWorld()
 grip.visible=!!p.zip;arms.forEach(({a,p:hand,fingers,boot},i)=>{
 let j=i*2-1,l=j*Math.sin(phase),out=p.action==='vault'||p.grab>0,reach=out?1:0
 let speed=Math.min(p.v/7,1),swing=l*speed*(1-air)*(1-duck)
 let lead=j*(p.leadFoot||1),punch=lead*launch+.36*air*Math.sin(p.t*6+j)
 let breath=.008*Math.sin(p.t*3.9+j*.37)*(1-speed)
 a.visible=back<.21
 a.scale.setScalar(p.zip?.93:1)
 a.position.set(j*(.203-.043*swing+air*.075-.084*reach+.042*fall),-.273+.081*swing+air*.093-duck*.033+reach*.044+.067*punch+breath+.21*bend,-.34-swing*.137-air*.128-.06*punch-.029*reach)
 a.rotation.set(.43+swing*.18-air*.28-reach*.09-.19*fall,j*(.49-.33*air+.16*swing),j*(.99-.71*air-.18*swing+.085*Math.sin(phase+.72)),'YXZ')
 // Forearm follows the shoulder with a quarter-stride lag.
 const trailing=j*Math.cos(phase)*speed*(1-air)*(1-duck)
 a.position.x+=.026*trailing+.031*swing
 a.position.y+=.026*swing*swing-.018*trailing
 a.rotation.y+=.16*trailing
 hand.rotation.x=.1+.1*swing+.055*trailing
 hand.rotation.z=.06*trailing
 fingers.forEach(f=>f(Math.max(0,Math.min(1,.11+.13*swing+.68*air+.135*punch+reach+bend))))
 a.position.y+=.025*(1-speed)*(1-air)
 if(!p.ground&&p.climb){let pull=1-p.grab/p.climb.t;a.position.set(.211*j,-.11-.34*pull,-.51+.24*pull);a.rotation.x=.075-.27*pull}
 if(p.ladder){a.position.set(j*.197,.036+.145*l,-.403-.07*l);a.rotation.set(.19,j*.21,j*.48);fingers.forEach(f=>f(.13))}
 if(p.flip?.twist){a.position.z+=.09;a.position.x*=.5;a.rotation.z+=j*.56}
 else if(p.flip){a.position.y+=.12;a.position.x*=.62;a.rotation.z*=.26}
 if(p.dash>0)a.position.z-=.085
 if(p.ride&&j*p.ride.side>0){a.position.set(j*.21,.009,-.44);a.rotation.set(.37,j*.57,j*1.31)}
 if(p.action==='grab'&&!p.climb){
  const u=1-p.grab/.47
  a.position.set(.211*j,-.41-.28*u,-.483+.26*u)
  a.rotation.set(-.24+.45*u,.12*j,.1*j)
 }
 if(edge){
   const {wx,ws,b}=edge
   const pull=p.climb?1-p.grab/p.climb.t:0
   const weight=p.drive?.91+.09*ease((p.y+2.18-b.top)/.66):1-ease((pull-.39)/.35)
   const along=.223*j+.025*Math.sin(p.t*9)*Number(!!p.hang)
   const x=wx?b.x+wx*(b.w+.015):T.MathUtils.clamp(p.x-ws*along,b.x-b.w+.04,b.x+b.w-.04)
   const s=ws?b.s+ws*(b.d+.015):T.MathUtils.clamp(p.s+wx*along,b.s-b.d+.04,b.s+b.d-.04)
   point.set(x,b.top+.065+(p.drive?.07:0),-s)
   camera.worldToLocal(point)
   a.position.lerp(point,weight)
   a.rotation.set(.63-camera.rotation.x-.43*pull,j*.18,.04*j)
   hand.rotation.x=-.11
   fingers.forEach(f=>f(.68+.25*pull))
 }
 
 if(p.pop){
  const c=p.pop,weight=c.press,lift=c.drive
  a.position.y+=lift*(.24+j*.055)
  a.position.x-=lift*j*.052
  a.rotation.x+=lift*.76
  point.set(c.x+j*.235,c.top+.054,-c.face+.036)
  camera.worldToLocal(point)
  a.position.lerp(point,weight)
  a.rotation.x+=(.13-camera.rotation.x-a.rotation.x)*weight
  a.rotation.y*=1-weight*.87
  a.rotation.z*=1-weight
  hand.rotation.x=-.14*weight
  fingers.forEach(f=>f(.56+.4*weight))
 }
 if(p.flight?.autoRoll){
  const stretch=ease((p.flight.end-p.t)/.36)
  a.position.z-=.16*stretch
  a.position.x-=j*.072*stretch
  a.position.y+=.104*stretch
  a.rotation.z*=1-stretch
 }
 if(p.wall*j<-.2){a.position.set(-.39*Math.sign(p.wall),-.035,-.39);a.rotation.set(.19,j*1.06,-j*1.39)}
 if(p.zip){
   a.position.set(.103*j,.145,-.281)
   a.rotation.set(.91,j*.22,j*.14,'YXZ')
   fingers.forEach(f=>f(0))
  }
 if(roll>0){
   a.position.x*=1-.56*roll;a.position.y+=.159*roll;a.position.z-=.075*roll
   a.rotation.z-=j*.8*roll
 }
 if(v){
  const active=v.feet||v.kong||v.side===j
  if(active){
   // Plant on a point on the obstacle, independent of camera pitch.
   const w=v.feet?.31:v.kong?.217:.29
   point.set(v.handX+j*w*v.us,v.top+.042,-v.handS+j*w*v.ux)
   camera.worldToLocal(point)
   a.position.lerp(point,v.press)
   if(v.feet){a.position.x+=j*.08*v.lift;a.rotation.x+=.6*v.lift}
   a.position.y+=.095*Math.sin(v.press*Math.PI);a.rotation.x+=(-camera.rotation.x-.23-a.rotation.x)*v.press
   a.rotation.z*=1-v.press
   a.rotation.y*=1-v.press
   hand.rotation.x=-.12*v.press
   fingers.forEach(f=>f(1))
  }else{
   a.position.x+=j*.126*v.lift;a.position.y+=.16*v.lift
   a.rotation.z+=j*.65*v.lift
   if(v.lazy){
    const swap=ease((v.u-.37)/.19)*(1-ease((v.u-.58)/.24))
    a.position.lerp(point.set(j*.29,-.43,-.21),swap)
    a.rotation.z*=1-swap
   }
  }
 }
 if(v?.reverse){
  const u=ease((v.u-.25)/.45)
  a.position.x+=.14*v.side*Math.sin(Math.PI*u)
  a.rotation.z+=j*.35*v.lift
 }
 if(p.capture){
  const {brace,lock,recoil,strain,turn,pull}=p.capture
  a.visible=turn>.23
  const side=j>0?1:.82
  const narrow=camera.aspect<.8
  a.position.set(j*(narrow?.158+.026*recoil:.234+.051*recoil)+.022*strain,-.55+brace*side*(narrow?.384:.485)-.12*pull+.031*strain,-.32-.17*brace+.047*lock)
  if(narrow)a.scale.setScalar(.88)
  a.rotation.set(.54+.25*lock,.37*j,.75*j+.37*j*recoil)
  hand.rotation.x=.39*brace+.32*lock;hand.rotation.z=.17*j
  fingers.forEach(f=>f(.96-.62*lock))
 }
 const knee=air*(.49-.41*lead)*ease((5-p.vy)/4)*(1-.51*fall)
 const tuck=p.flip?Math.sin(p.flip.time/.76*Math.PI):0
 const rise=p.pop?(j===1?p.pop.drive*.81:p.pop.press):Math.max(j===1?stepUp:0,p.zip?.73:.0,duck*(.89+j*.11),knee,tuck)
 boot.visible=!p.capture&&back<.2&&!p.grab&&!p.hang&&!p.ladder&&(rise>.03||!!v)
 boot.position.set(.116*j,-.94+rise*.43,-.55-rise*.154+.025*j)
 boot.rotation.set(1.15+.16*duck-.21*knee,-j*.108,j*.103)
 if(p.pop){
  boot.position.set(.125*j,-.91+rise*.39,-.26-.092*rise)
  boot.rotation.x=1.45-rise*.31
 }
 if(p.drive&&j===1){
  boot.position.set(.11,-.76+stepUp*.39,-.21)
  boot.rotation.x=1.57
 }
 if(v){
  const f=ease((v.u-.21)*4)*(1-ease((v.u-.59)*3.1))
  boot.position.set(.127*j-(v.kong?0:v.side*.318*f),-.946+f*(v.kong?.446:.575+j*.056),-.53-.185*f)
  boot.rotation.set(1.08,-.14*j,v.kong?.09*j:-.87*v.side*f)
  if(v.lazy){
   const pass=ease((v.u-.09-.10*j)*4)*(1-ease((v.u-.48-.09*j)*3))
   boot.position.set(.143*j-v.side*.26*pass,-.95+.53*pass,-.58-.23*pass)
   boot.rotation.set(.89,-.19*j,-.48*v.side*pass)
  }else if(v.feet){
   const ext=ease((v.u-.06)*4.2)*(1-ease((v.u-.54)*2.6))
   boot.position.set(j*.113,-.91+ext*(.59+.045*j),-.43-ext*(.36+.044*j))
   boot.rotation.set(1.32-.56*ext,j*.15,j*.06)
  }else if(v.safety&&j!==v.side){
   point.set(v.handX+j*.32*v.us,v.top+.09,-v.handS+j*.32*v.ux)
   camera.worldToLocal(point)
   boot.position.lerp(point,v.press)
   boot.rotation.x*=1-v.press
  }
 }
 })
 }
}
