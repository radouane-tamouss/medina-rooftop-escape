import * as T from 'three'
import {puppet} from './people.js'
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {ease} from './motion.js'
import {clamp} from './course.js'
const {sin,cos,PI}=Math,V=T.Vector3,Q=T.Quaternion
function deck(){
 const board=new T.Group()
 function part(geo,x,y,z,color){
  const mat=new T.MeshStandardMaterial({color,roughness:.69})
  const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;board.add(o);return o
 }
 for(const [h,c] of [[-.014,0x096e69],[0,0xe7af60],[.01,0x182027]]){
  const geo=new RoundedBoxGeometry(.238,.013,.861,7,.006)
  const p=geo.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=Math.abs(p.getZ(i))
   p.setX(i,x*(1-.48*ease((z-.35)/.09)))
   p.setY(i,p.getY(i)+Math.max(0,z-.251)**2*2.54+x*x*.52)
  }
  geo.computeVertexNormals();part(geo,0,h,0,c)
 }
 for(const j of [-1,1]){
  for(const k of [-1,1]){
   const wheel=part(new T.CylinderGeometry(.037,.037,.039,20),k*.106,-.071,j*.254,0xffe2a1)
   wheel.rotation.z=PI/2
   part(new T.CylinderGeometry(.014,.014,.048,14),k*.105,-.071,j*.254,0x37291e).rotation.z=PI/2
  }
  part(new T.BoxGeometry(.05,.048,.092),0,-.038,j*.254,0xb5b9b8)
  part(new T.CylinderGeometry(.017,.012,.211,10),0,-.068,j*.254,0xc8c5b9).rotation.z=PI/2
  part(new T.BoxGeometry(.222,.003,.012),0,.021,j*.145,0xff7130)
  part(new T.BoxGeometry(.118,.004,.118),0,-.024,j*.063,0xff8a28).rotation.y=PI/4
 }
 return board
}
// Solve a two-link leg in the coordinate space of its hip, with a forward
// knee pole. Counter-rotate the ankle so soles stay level on the deck.
function leg(thigh,shin,ankle,target){
 const v=thigh.parent.worldToLocal(target.clone()).sub(thigh.position)
 const a=shin.position.length(),b=ankle.position.length(),l=clamp(v.length(),.09,a+b-.001)
 v.normalize()
 const pole=new V(0,0,1);pole.addScaledVector(v,-v.dot(pole)).normalize()
 const d=(a*a+l*l-b*b)/(2*l)
 const knee=pole.multiplyScalar(Math.sqrt(Math.max(0,a*a-d*d))).addScaledVector(v,d)
 const upper=new Q().setFromUnitVectors(shin.position.clone().normalize(),knee.clone().normalize())
 const lower=new Q().setFromUnitVectors(ankle.position.clone().normalize(),v.multiplyScalar(l).sub(knee).normalize())
 thigh.quaternion.copy(upper)
 shin.quaternion.copy(upper).invert().multiply(lower)
 ankle.quaternion.copy(lower).invert()
}
export function makeRider(model){
 const root=new T.Group(),body=clone(model),board=deck(),b={},skins=new Set()
 root.add(body,board)
 const dye={value:new T.Color(0x15a89b)}
 function jacket(m){
  m.customProgramCacheKey=()=>'medina-terrace-jacket'
  m.onBeforeCompile=shader=>{
   shader.uniforms.dye=dye
   shader.vertexShader='varying vec3 cloth;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cloth=position;')
   shader.fragmentShader='uniform vec3 dye; varying vec3 cloth;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec3 q=cloth;
    float fold=clamp(dot(diffuseColor.rgb,vec3(.55,1.3,.24))+.24,.22,1.);
    float seam=q.y-.27*abs(q.x);
    vec3 fabric=q.y<.11?vec3(.065,.077,.102):seam>.407?dye:vec3(.042,.063,.086);
    if(abs(seam-.405)<.018||abs(seam-.34)<.005)fabric=vec3(.95,.79,.54);
    vec2 uv=vec2(q.x,q.y-.51);
    float crest=abs(uv.x)+abs(uv.y);
    if(q.z<.04&&abs(crest-.071)<.012)fabric=vec3(1.,.83,.49);
    float knit=.96+.04*sin(q.y*1300.)*sin(q.x*1150.);
    diffuseColor.rgb=fabric*fold*knit*1.65;
   `)
  }
 }
 body.traverse(o=>{
  if(o.isSkinnedMesh)skins.add(o.skeleton)
  if(o.isBone)b[o.name.replace('.','')]=o
  if(o.material?.name==='Denim'){o.material=o.material.clone();jacket(o.material)}
 })
 // Knit cap with a folded ribbed cuff, fitted in the head bone's space.
 const cap=new T.Group()
 b.head.add(cap);cap.position.set(0,.078,-.003)
 const wool=new T.MeshStandardMaterial({color:0xed571d,roughness:.95})
 const crown=new T.Mesh(new T.SphereGeometry(1,24,14,0,PI*2,0,PI*.53),wool)
 crown.scale.set(.1,.118,.119);crown.castShadow=true;cap.add(crown)
 const cuff=new T.Mesh(new T.CylinderGeometry(.101,.105,.047,32),wool)
 cuff.scale.z=1.17;cuff.position.y=.013;cap.add(cuff)
 const tag=new T.Mesh(new T.BoxGeometry(.038,.03,.006),new T.MeshStandardMaterial({color:0xffe3a4}))
 tag.position.set(0,.014,-.121);cap.add(tag)
 // The running skeleton wears the same kit, with the deck strapped to
 // the spine so it follows tucks and leaves both hands free to vault.
 const carrier=puppet(root,model,0xffffff,1,false)
 const pack=deck()
 pack.position.set(0,.055,-.25)
 pack.rotation.set(-PI/2,0,.18)
 carrier.root.traverse(o=>{
  if(o.material?.name==='Denim')jacket(o.material)
 })
 carrier.root.getObjectByName('head').add(cap.clone())
 carrier.root.getObjectByName('spine02').add(pack)
 root.remove(carrier.root)
 const limbs=['L','R'].map((k,i)=>({
  j:i?-1:1,hip:b['upperleg01'+k],knee:b['lowerleg01'+k],foot:b['foot'+k],
  up:b['upperarm01'+k],lo:b['lowerarm01'+k],hand:b['wrist'+k]
 }))
 function pose(p,first){
  const a=p.airTrick,t=a?clamp((a.t-(a.start||0))/.64,0,1):0
  const flip=ease((t-.12)/.71),float=sin(t*PI),id=a?.name
  const turn=id==='spin'?flip*2*PI:p.rail?.id==='slide'?PI/2:0
  const spin=(id==='shove'?PI:id==='tre'?PI*2:0)*flip
  const roll=(id==='heel'?-1:id==='flip'||id==='tre'?1:0)*flip*2*PI
  const bail=p.bail?sin(PI*p.bail/.93):0
  root.position.set(p.x,p.y,-p.s)
  root.rotation.set(p.pitch,-p.angle,p.bank-p.carve*.095,'YXZ')
  board.position.set(-bail*.85,.109+.21*float,0)
  board.rotation.set(.29*sin(t*PI*2),spin+turn,roll+bail*PI,'YXZ')
  body.visible=!first
  const crouch=.20*(p.charge||0)+.145*p.pump+.16*float+.12*Number(id==='grab')+.07*Math.abs(p.carve)
  body.position.set(.035+bail*.26,.788-crouch+.11*float-.53*bail,.025)
  body.rotation.set(.08+bail*1.19,PI/2+turn,-.08-p.carve*.08,'YXZ')
  b.spine02.rotation.set(.24+crouch*1.36,.69,.046+p.tilt*.28)
  b.head.rotation.set(-.17-crouch*.62,.69,0)
  root.updateMatrixWorld(true)
  for(const {j,hip,knee,foot,up,lo,hand} of limbs){
   const push=j<0&&p.ground&&p.pushing?Math.max(0,sin(p.dist*1.31)):0
   const position=new V(-.047+push*.29,.203+float*(.34+.057*j)-push*.115,-.223*j-push*.23*cos((p.dist??0)*1.31))
   position.applyAxisAngle(new V(0,1,0),turn)
   leg(hip,knee,foot,root.localToWorld(position))
   if(bail){hip.rotation.x-=bail*.88;knee.rotation.x+=bail*.92}
   foot.rotateY(j*.11)
   const spread=.41+.64*float+.52*Number(!!p.rail)+.31*Math.abs(p.carve)
   const reach=id==='grab'&&j<0?1:0
   const vec=new V(j*sin(spread)*(1-reach),-cos(spread)-reach,.22+j*p.carve*.52)
   up.quaternion.setFromUnitVectors(lo.position.clone().normalize(),vec.normalize())
   lo.quaternion.copy(up.quaternion).invert().multiply(new Q().setFromUnitVectors(hand.position.clone().normalize(),new V(j*.31,-.69,.7).normalize()))
  }
  root.updateMatrixWorld(true)
  // Keep the skinned feet in sync with the rigid deck between shadow refreshes.
  for(const skin of skins)skin.update()
 }
 return {root,pose,carrier,gold:on=>dye.value.setHex(on?0xffab25:0x15a89b)}
}
