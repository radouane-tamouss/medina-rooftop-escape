import {center} from './descent.js'
let racing=false
import {routeX,terraces} from './reel.js'
import {passage} from './barriers.js'
import {solids,cables} from './roam.js'
import * as T from 'three'
import {roofs,line,finish,clamp} from './course.js'
let seed=1681
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rnd()*a.length)],{sin,cos,PI}=Math
const wall=[0xe4a070,0xf8c895,0xe28456,0xed966d,0xdc754e,0xf6d2ad,0xffdbbb,0xd6865d,0xebac80],doors=[0x167475,0x17638a,0x5e3024,0x296262,0x953823],rug=[0xb51e20,0x157573,0x195290,0xde4b27,0xd3932b],iron=0x47352d,wood=0x705238,white=0xffe6c1
let mats={},pieces={},scene,chunk,cache={}
function mat(k){
 if(mats[k])return mats[k]
 const cfg={vertexColors:true}
 if(k==='ceramic')return mats[k]=new T.MeshStandardMaterial({vertexColors:true,roughness:.29,metalness:.08})
 if(k==='timber'){
 let c=document.createElement('canvas');c.width=1024;c.height=256
 let ctx=c.getContext('2d'),r=327416,rnd=()=>((r=Math.imul(r,16807)>>>0)/4294967296)
 ctx.fillStyle='#f8eacd';ctx.fillRect(0,0,1024,256)
 for(let n=0;n<1100;n++){
  let x=rnd()*1250-270,y=rnd()*256
  ctx.strokeStyle='rgba(58,29,17,'+rnd()*.29+')';ctx.lineWidth=.12+rnd()**3*2.7
  ctx.beginPath();ctx.moveTo(x,y)
  ctx.bezierCurveTo(x+160,y-2,x+240,y+rnd()*5,x+rnd()*800,y+1);ctx.stroke()
 }
 cfg.map=new T.CanvasTexture(c);cfg.map.colorSpace=T.SRGBColorSpace;cfg.map.anisotropy=8
 }
 if(k==='terrace'){
 const tex=new T.TextureLoader().load(art['weave.jpg'],image=>{
   let c=document.createElement('canvas'),p=c.getContext('2d'),h=image.image.height*.5
   c.width=c.height=640;p.drawImage(image.image,2,h+3,h-4,h-5,0,0,640,640)
   tex.image=c;tex.needsUpdate=true
   // Convert the grout and chipped ceramic into a tangent-space relief map.
   const data=p.getImageData(0,0,640,640).data,detail=p.createImageData(640,640)
   const height=(x,y)=>data[4*(((y+640)%640)*640+(x+640)%640)+1]/255
   for(let y=0;y<640;y++)for(let x=0;x<640;x++){
    let a=(height(x-1,y)-height(x+1,y))*1.6,b=(height(x,y+1)-height(x,y-1))*1.6
    let z=127/Math.hypot(a,b,1),i=(y*640+x)*4
    detail.data[i]=128+z*a;detail.data[i+1]=128+z*b;detail.data[i+2]=128+z;detail.data[i+3]=255
   }
   const tile=document.createElement('canvas');tile.width=tile.height=640;tile.getContext('2d').putImageData(detail,0,0)
   relief.image=tile;relief.needsUpdate=true
 })
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8
 const relief=new T.Texture()
 relief.wrapS=relief.wrapT=T.RepeatWrapping;relief.anisotropy=8
 cfg.map=tex;cfg.normalMap=relief;cfg.normalScale=new T.Vector2(.68,.68);cfg.roughness=.68
 }
 if(k==='sign'){
 let c=document.createElement('canvas');c.width=512;c.height=220
 let a=c.getContext('2d')
 a.fillStyle='#175971';a.fillRect(0,0,512,220)
 a.strokeStyle='#f8ecdc';a.lineWidth=5;a.strokeRect(8,8,496,204)
 a.textAlign='center';a.fillStyle='#fff5ee'
 a.font='bold 80px Arial';a.fillText('المدينة القديمة',256,108)
 a.font='bold 39px Arial';a.fillText('M É D I N A',256,181)
 cfg.map=new T.CanvasTexture(c);cfg.map.colorSpace=T.SRGBColorSpace;cfg.side=T.DoubleSide
 }
 if(k==='weave'||k==='marrakech'||k.startsWith('atlas')){
 const t=new T.TextureLoader().load(art[k+'.jpg']);t.colorSpace=T.SRGBColorSpace;t.anisotropy=6
 cfg.map=t;cfg.side=T.DoubleSide
 }
 if(['plaster','brick','tile','stucco','earth','roof','raw','red'].includes(k)){
 const name={earth:'rough_plaster_broken',roof:'grey_plaster_03',raw:'rough_plaster_brick_04',red:'red_brick_03',plaster:'worn_cracked_plaster',brick:'rough_plaster_brick_02',tile:'terracotta_floor_tiles',stucco:'white_stucco_02'}[k]
 for(const [attr,f] of [['map','Diffuse'],['normalMap','nor_gl']]){
 const t=new T.TextureLoader().load(art[name+f+'.jpg'])
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(attr==='map')t.colorSpace=T.SRGBColorSpace
 cfg[attr]=t
 }
 cfg.normalScale=new T.Vector2(1.08,1.08);cfg.roughness=k==='tile'?.61:.88
 }
 if(k==='facade'||k==='shadow'||k==='arrow'||k==='palm'||k==='rug'){
 let c=document.createElement('canvas');c.width=c.height=256;let a=c.getContext('2d')
 if(k==='facade'){
 c.width=c.height=1024
 let facadeImage=new Image()
 facadeImage.onload=()=>{a.drawImage(facadeImage,0,0,1024,1024);cfg.map.needsUpdate=true}
 facadeImage.src=art['marrakech.jpg']
 }else if(k==='shadow'){
 let gr=a.createRadialGradient(128,128,0,128,128,128)
 gr.addColorStop(0,'#25141ac4');gr.addColorStop(.6,'#361c223d');gr.addColorStop(1,'#26121600');a.fillStyle=gr;a.fillRect(0,0,256,256)
 Object.assign(cfg,{transparent:true,depthWrite:false})
 }else if(k==='arrow'){
 a.fillStyle='#fff';for(let y of [6,124]){a.beginPath();a.moveTo(12,y+68);a.lineTo(128,y);a.lineTo(244,y+68);a.lineTo(244,y+116);a.lineTo(128,y+50);a.lineTo(12,y+116);a.fill()}
 for(let i=0;i<4400;i++)a.clearRect(rnd()*256,rnd()*256,rnd()*2,rnd()*2)
 cfg.alphaTest=.45
 }else if(k==='palm'){
 // Use overlapping individual leaflets and a tapered central rachis.
 c.width=512;c.height=1024
 let seed=4149,noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 a.fillStyle='#d8c488';a.beginPath();a.moveTo(241,1024);a.lineTo(256,12);a.lineTo(268,1024);a.fill()
 for(let i=0;i<64;i++)for(const sign of [-1,1]){
  const t=i/64,y=951-837*t+noise()*14
  const span=sign*(22+223*sin(.49+2.56*t)**.72)*(.74+.26*noise())
  const len=(.62+.38*noise())*(107+106*sin(t*PI)),bend=noise()*75-39
  let gr=a.createLinearGradient(256,y,256+span,y-len)
  gr.addColorStop(0,'#819862');gr.addColorStop(.35,i%2?'#dee1aa':'#bac898')
  gr.addColorStop(1,i%7?'#ffffff':'#ebb46d')
  a.fillStyle=gr;a.beginPath();a.moveTo(256,y)
  a.quadraticCurveTo(256+span*.74,y-len*.33+bend,256+span,y-len)
  a.quadraticCurveTo(256+span*.66,y-len*.33+bend+23,256,y+8);a.fill()
 }
 cfg.alphaTest=.31
 }else{
 a.fillStyle='#efad84';a.fillRect(0,0,256,256)
 for(let x=0;x<256;x+=8)for(let y=0;y<256;y+=8){
 let dx=Math.abs(x-128),dy=Math.abs(y-128),v=dx+dy
 a.fillStyle=pick([0,1])&&v%32===0?'#ffce92':Math.max(dx,dy)%112<12?'#352832':v%56<21?'#fff4e2':'#bd4740'
 a.fillRect(x,y,8,8)}
 }
 cfg.side=T.DoubleSide;cfg.map=new T.CanvasTexture(c);cfg.map.colorSpace=T.SRGBColorSpace;if(k==='facade'){cfg.map.wrapS=cfg.map.wrapT=T.RepeatWrapping;cfg.map.anisotropy=4}
 }
 let m=k==='shadow'||k==='arrow'||k==='glow'?new T.MeshBasicMaterial(cfg):cfg.normalMap||cfg.bumpMap?new T.MeshStandardMaterial(cfg):new T.MeshLambertMaterial(cfg)
 if(cfg.normalMap&&k!=='terrace'){
 let grime=cache.dirt??=new T.TextureLoader().load(art['rough_plaster_brick_04Diffuse.jpg'])
 grime.wrapS=grime.wrapT=T.RepeatWrapping
 m.onBeforeCompile=sh=>{
 sh.uniforms.grime={value:grime}
 sh.vertexShader='varying vec3 wp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wp=position;')
 sh.fragmentShader='uniform sampler2D grime;varying vec3 wp;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec2 soilUV=vMapUv*.37+vec2(wp.y*.01+wp.z*.057,wp.x*.024);
 float soil=texture2D(grime,soilUV).g;
 float bits=texture2D(grime,soilUV*6.).r;
 float patina=smoothstep(.21,.59,soil*.68+bits*.32);
 diffuseColor.rgb*=mix(vec3(.29,.24,.21),vec3(1.28,1.25,1.23),patina);
 `)
 }
 }
 if(k==='weave'||k==='palm'){
   m.onBeforeCompile=shader=>{
    shader.uniforms.windTime=windTime
    shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     float billow=sin(windTime*2.8+position.x*1.5+position.z*.31)+.44*sin(windTime*4.3-position.x*3.2+position.z*.61);
     ${k==='weave'?'float hem=step(.505,uv.y)*clamp((.993-uv.y)*2.05,0.,1.); transformed.z+=hem*hem*.105*billow;transformed.y+=hem*.017*abs(billow);':'transformed.x+=uv.y*uv.y*.13*billow;transformed.z+=uv.y*.082*billow;'}
    `)
   }
   m.customProgramCacheKey=()=>k
 }
 return mats[k]=m
}
const windTime={value:0}
const temp=new T.Vector3(),rot=new T.Euler()
function put(g,x,y,s,w,h,d,col,k='plain',rx=0,ry=0,rz=0){
 if(!racing&&g===cube&&w>.17&&d>.17&&h>.07&&Math.abs(x)<129&&!rx&&!ry&&!rz)solids.push({x,s,w:w*.5,d:d*.5,bottom:y-h*.5,top:y+h*.5})
 let b=pieces[k]??={p:[],u:[],c:[],n:[],ix:[]},off=b.p.length/3
 let {position:p,normal:n,uv}=g.attributes,color=new T.Color(col),map=['terrace','plaster','brick','tile','stucco','earth','roof','raw','red'].includes(k),f=k==='terrace'?2.55:k==='tile'?2.4:3.8
 if(map)color.multiplyScalar(k==='terrace'?1.37:k==='red'?2.21:k==='earth'?1.7:k==='raw'?2.1:k==='roof'?1.58:k==='tile'?3.8:k==='plaster'?1.94:k==='brick'?1.45:1.52)
 rot.set(rx,ry,rz)
 let turn=rx||ry||rz
 for(let i=0;i<p.count;i++){
 let X=p.getX(i)*w,Y=p.getY(i)*h,Z=p.getZ(i)*d
 temp.set(X,Y,Z);if(turn)temp.applyEuler(rot); b.p.push(x+temp.x,y+temp.y,-s+temp.z)
 temp.fromBufferAttribute(n,i)
 if(k==='facade')b.u.push((Math.abs(temp.x)>.5?Z:X)/10.8+.5,(Y-h*.5)/10.8+1);else if(map)b.u.push((Math.abs(temp.x)>.5?Z:X)/f,(Math.abs(temp.y)>.5?Z:Y)/f)
 else b.u.push(uv.getX(i),uv.getY(i))
 if(turn)temp.applyEuler(rot);b.n.push(temp.x,temp.y,temp.z)
 let ao=Y<0&&h>1.5?.48:1;b.c.push(color.r*ao,color.g*ao,color.b*ao)
 }
 if(g.index){for(let i of g.index.array)b.ix.push(i+off)}else for(let j=0;j<p.count;j++)b.ix.push(j+off)
}
const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,10),pot=new T.CylinderGeometry(.5,.31,1,12),ball=new T.SphereGeometry(.5,10,7)
const box=(...args)=>put(cube,...args),round=(x,y,s,w,h,c,k,rx,rz)=>put(cyl,x,y,s,w,h,w,c,k,rx,0,rz)
function flush(center,far=false){
 for(const [k,b] of Object.entries(pieces)){
 const g=new T.BufferGeometry()
 for(const [a,v,l] of [['position',b.p,3],['uv',b.u,2],['color',b.c,3],['normal',b.n,3]])g.setAttribute(a,new T.Float32BufferAttribute(v,l))
 g.setIndex(b.ix)
 let mesh=new T.Mesh(g,mat(k));mesh.receiveShadow=true;mesh.castShadow=!far&&!['shadow','arrow'].includes(k)
 mesh.userData.at=center;mesh.userData.noShadow=!mesh.castShadow;mesh.matrixAutoUpdate=false;scene.add(mesh)
 }
 pieces={}
}
function shade(x,y,s,w,d){put(plane,x,y+.014,s,w,d,1,0xffffff,'shadow',-PI/2)}
function wire(x,y,s,X,Y,S,t=.026,c=iron){
 let dx=X-x,dy=Y-y,dz=s-S
 let l=Math.hypot(dx,dy,dz),a=Math.atan2(dx,dz),b=-Math.asin(dy/l)
 let v=new T.Vector3(dx,dy,dz).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),v),e=new T.Euler().setFromQuaternion(q)
 box((X+x)/2,(Y+y)/2,(S+s)/2,t,t,l,c,'plain',e.x,e.y,e.z)
}
let fronds=[]
function frond(i){
 if(fronds[i])return fronds[i]
 let geo=new T.PlaneGeometry(1,1,2,9),p=geo.attributes.position
 for(let j=0;j<p.count;j++){
 let t=p.getY(j)+.5,u=p.getX(j)
 let v=i/23
 p.setXYZ(j,u*.37+.047*sin(i+t*5)*t,(1.07-.73*v)*t-v*1.02*t*t-.15*Math.abs(u)+.065*sin(i)*t,t*(.33+v*.61))
 }
 geo.computeVertexNormals();return fronds[i]=geo
}
function palm(x,y,s,H){
 round(x,y+H/2,s,.08+H*.019,H,0x775340,'brick')
 put(ball,x,y+H,s,H*.037+.15,H*.046+.15,H*.037+.15,0x443621)
 for(let i=0;i<23;i++){
 let an=i*2.4,l=H*(.28+.1*rnd())+.63
 put(frond(i),x,y+H,s,l,l,l,pick([0x839a42,0x9cad56,0x658247,0xaabb67]),'palm',0,an)
 }
}
function planter(x,y,s,H){
 shade(x,y,s,1.5,1.3)
 put(pot,x,y+.27,s,.57,.54,.57,0xbc5a38,'brick');round(x,y+.5,s,.62,.09,0xd77b51)
 round(x,y+.55,s,.51,.028,0x39251e);palm(x,y+.51,s,H)
}
function dish(x,y,s){
 shade(x,y,s,1.4,1.2)
 round(x,y+.43,s,.067,.85,iron);round(x,y+.07,s,.44,.11,0x8c7460)
 put(ball,x,y+1,s,1.09,.19,1.09,0xd4cac0,'stucco',.86,0,.24)
 for(let j of [-1,1])wire(x,y+.53,s-.23,x+j*.24,y+.83,s+.062,.029,0x717170)
 wire(x,y+.62,s-.37,x+.1,y+1.31,s-.62,.046)
 box(x+.1,y+1.3,s-.62,.13,.1,.2,iron)
}
function aerial(x,y,s){
 let h=2+rnd()*2;round(x,y+h/2,s,.038,h,iron)
 wire(x-.8,y+h-.2,s,x+.9,y+h,s,.045)
 for(let i=0;i<7;i++)box(x-.75+i*.24,y+h-.2+i*.03,s,.023,.028,.82-i*.08,iron)
}
function sill(x,y,s,w,h,color){
 box(x,y,s,w+.19,h+.18,.085,white);box(x,y,s-.06,w,h,.074,0x281d21)
 for(let i of [-1,1])box(x+w*i*.4,y,s-.14,w*.28,h,.11,color)
 box(x,y-h/2,s-.12,w+.3,.13,.34,white)
 for(let j=-1;j<=1;j++)box(x+.11*j,y,s-.13,.022,h,.04,iron)
}
function minaret(x,y,s,H){
 let a=y+H
 box(x,y+H/2,s,3.7,H,3.7,0xd5b99c,'earth')
 for(let j of [-1,1])for(let i=-1;i<=1;i++){
 box(x+i*.92,a-3,s+j*1.86,.62,2.4,.13,0x87553a);box(x+j*1.86,a-3,s+i*.92,.13,2.4,.62,0x87553a)
 for(let k=-1;k<=1;k++)box(x+i*.9,a-6+k*.86,s+j*1.87,.64,.64,.08,0xc18a5a,'plain',0,0,.785)
 }
 for(let h of [-1.45,-.78,.1])box(x,a+h,s,4,.21,4,h===-.78?0x206359:white)
 for(let i=-3;i<=3;i++)for(let j of [-1,1]){box(x+i*.55,a+.46,s+j*1.8,.31,.66,.33,white);box(x+j*1.8,a+.46,s+i*.55,.31,.66,.33,white)}
 box(x,a+1.68,s,1.62,3.3,1.62,0xf7c898,'plaster')
 put(new T.ConeGeometry(1,1.8,4),x,a+4.14,s,1.47,1,1.47,0x14685b,'plain',0,.785)
 round(x,a+5.55,s,.065,2,0xd89936)
 for(let j=0;j<3;j++)put(ball,x,a+5+j*.52,s,.58-j*.13,.58-j*.13,.58-j*.13,0xeab34d)
}
function house(x,y,s,w,d,near){
 let c=pick(wall),D=pick(doors)
 box(x,(y-18)/2,s,w,y+18,d,c,near?(s%3>1?'earth':'stucco'):'facade')
 box(x,y,s,w+.2,.22,d+.2,near?white:c)
 for(let j of [-1,1]){
 box(x+j*(w-.18)/2,y+.36,s,.22,.71,d,c,near?'stucco':'plain')
 box(x,y+.36,s+j*d/2,w,.71,.22,c,near?'stucco':'plain')
 }
 if(rnd()<.67){
 box(x-.5,y+1.32,s,w*.45,2.64,d*.46,c,near?(s%3>1?'earth':'stucco'):'facade')
 box(x-.5,y+2.68,s,w*.45+.26,.21,d*.46+.27,white)
 if(near){
 facade(x-.5,y+1.59,s-d*.23-.024,w*.45,1.82,x>0?1:3,0,true)
 }
 }
 if(!near)return
 for(let j of [-1,1]){
  const u=x+j*(w*.5-.38)
  for(let z=0;z<5;z++)box(u,y+.69+z*.095,s-d/2+.02,.26+.015*z,.093,.41,0xcf8752,'earth')
 }
 for(let n=0;n<Math.floor(w/.29);n++){
  const u=x-w/2+.13+.29*n
  box(u,y+.754,s-d/2,.284,.069,.38,n%3?0x996345:0x865337,'timber')
 }
 if(s>0&&s%3<2) {
  let u=x-Math.sign(x)*w*.36,v=s-d*.5-.19
  wire(u,y+.23,v,u,y+.23,v-.55,.049,iron)
  wire(u,y+.23,v-.52,u,y-.14,v-.52,.016,iron)
  put(ball,u,y-.38,v-.52,.305,.504,.305,0xf5b05a)
  for(let j of [-1,1]){
   round(u,y-.38+.19*j,v-.52,.26,.055,iron)
   wire(u+j*.094,y-.16,v-.52,u+j*.16,y-.39,v-.52,.021,iron)
   wire(u+j*.094,y-.62,v-.52,u+j*.16,y-.39,v-.52,.021,iron)
  }
 }
 if(s>0&&s%4<1.68){
 let U=x+w*.28,V=s+d*.25
 for(let j of [-1,1])for(let k of [-1,1])box(U+j*.44,y+.49,V+k*.35,.058,.99,.058,iron)
 round(U,y+.87,V,1.49,.16,0x4b4b42)
 round(U,y+1.59,V,1.35,1.4,0x495a5a)
 for(let t=0;t<=6;t++)round(U,y+.98+t*.204,V,1.414,.061,0x344445)
 round(U,y+2.36,V,.85,.15,iron)
 }
 if(x<0){
 let h=.93
 box(x+w*.5+.12,y-h,s,.68,.7,1.08,0xd4c9b0,'stucco')
 round(x+w*.5+.48,y-h,s,.54,.08,0x514d49,'plain',0,Math.PI/2)
 for(let t=-3;t<=3;t++)box(x+w*.5+.526,y-h+t*.074,s,.023,.019,.57,white)
 put(plane,x+w*.5+.17,y-3.9,s-.64,1.43,.61,1,0xffffff,'sign',0,Math.PI/2)
 }
 
 for(let l of [-1,1]){
 let z=s+l*(d*.5+.12)
 box(x,y-.24,z,w+.09,.15,.29,0xd2a37d)
 box(x,y-3.13,z,w+.09,.12,.24,c)
 box(x,y-3.35,z,w+.09,.25,.18,white)
 box(x+w*.42,y-5.2,z,.115,10.5,.117,0x735647)
 for(let h=0;h<4;h++)box(x+w*.42,y-.58-h*2.57,z,.17,.085,.19,iron)
 if(l<0){
 for(let b of [-1,1]){
 let X=x+b*w*.25
 box(X,y-.87,z-.24,1.58,.139,.73,0x23605a,'plain',-.22)
 box(X,y-2.53,z-.22,1.46,.11,.58,white)
 for(let n=-3;n<=3;n++)box(X+n*.22,y-2.21,z-.49,.036,.63,.036,iron)
 box(X,y-1.91,z-.49,1.52,.052,.052,iron)
 }
 }
 }
 
 const choice=Math.abs(Math.floor(x*4+s))%4
 for(let j=0;j<2;j++){
 const y0=y-3.12-j*5.82
 facade(x,y0,s-d*.5-.016,w,5.81,(choice+j)%4)
 facade(x-Math.sign(x)*(w*.5+.017),y0,s,d,5.81,(choice+j+1)%4,-Math.sign(x)*PI/2)
 }
 if(choice%2===1){
  vine(x-w*.27,y+.58,s-d*.5-.15,1.12)
  vine(x-Math.sign(x)*w*.52,y+.55,s-.81,.9,-Math.sign(x)*PI/2)
 }
 let bx=x-Math.sign(x)*w*.39
 if(rnd()<.65)dish(bx,y+.12,s)
 else aerial(bx,y+.11,s)
 if(rnd()<.37)hanging(bx,y-.31,s-d/2-.24,1.42,2.15,choice)
 if(rnd()<.17)palm(x,y,s+2,3.5+rnd()*3)
}
// Orthographic material sheets. Inset each island to keep filtering inside the border.
const islands={}
function cut(n,u,v,w,h){
 if(islands[n])return islands[n]
 let p=plane.clone(),uv=p.attributes.uv
 for(let i=0;i<4;i++)uv.setXY(i,u+uv.getX(i)*w,1-v-h+uv.getY(i)*h)
 return islands[n]=p
}
function facade(x,y,s,w,h,n,angle=0,upper=false){
 const u=(n%2)*.5+.006,v=(n>1?.5:0)+.006
 put(cut('front'+n+upper,u,v,.488,upper?.175:.488),x,y,s,w,h,1,0xffffff,'marrakech',0,angle)
}
function hanging(x,y,s,w,h,n,angle=0,lean=0){
 const u=n%2?.506:.006
 let key='cloth'+(n%2)
 if(!islands[key]){
  let g=new T.PlaneGeometry(1,1,20,8),a=g.attributes.position,b=g.attributes.uv
  for(let i=0;i<a.count;i++){
   const X=a.getX(i),Y=a.getY(i)
   a.setZ(i,(.5-Y)*(.014*sin(X*31)+.02*cos(X*13))+.013*sin(X*32))
   b.setXY(i,u+b.getX(i)*.488,.507+b.getY(i)*.487)
  }
  g.computeVertexNormals();islands[key]=g
 }
 put(islands[key],x,y,s,w,h,1,0xffffff,'weave',lean,angle)
}
function band(x,y,s,w,h,angle=0){
 const count=Math.max(1,Math.round(w/1.12))
 for(let n=0;n<count;n++){
  let shift=(n+.5-count*.5)*w/count
  put(cut('border',.509,.51,.48,.145),x+shift*cos(angle),y,s+shift*sin(angle),w/count+.001,h,1,0xffffff,'weave',0,angle)
 }
}
// Group the flower and leaf clusters into the existing material batches.
const flower=new T.IcosahedronGeometry(.5,0)
function vine(x,y,s,size,rot=0){
 let seed=Math.floor(Math.abs(x*71+s*113))
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let n=0;n<10;n++){
  let side=(r()-.5)*1.75*size,l=(.2+r()*.85)*size
  for(let k=0;k<9;k++){
   let dx=side+.13*sin(k*.9+n),dz=(.12+k*.015)*size
   let X=x+cos(rot)*dx+sin(rot)*dz,Y=y+.26-l*k*.13,S=s+sin(rot)*dx-cos(rot)*dz
   put(flower,X,Y,S,.2+r()*.23,.24,.22,[0x314421,0x586528,0x486131][k%3],'plain',k,n)
   if(r()>.35)for(let a=0;a<3;a++)put(flower,X+r()*.24-.12,Y+.08+r()*.16,S-.047,.135,.11,.131,[0xc32d51,0xed5278,0x9a1752][a],'plain',k,n)
  }
 }
}
function urn(x,y,s,H){
 const profile=[[0,.185],[.04,.19],[.15,.23],[.47,.32],[.66,.3],[.84,.15],[.96,.139],[.97,.164],[1,.164],[1,.12],[.81,.112]]
 const g=new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(b,a)),20)
 put(g,x,y,s,H,H,H,0xd38352,'earth')
 for(let dy of [.45,.51,.6,.91])round(x,y+dy*H,s,(dy>.8?.292:.637)*H,.014*H,0x783f22)
 round(x,y+H*.91,s,.24*H,.024,0x3b251f)
 shade(x,y,s,H*1.25,H*1.25)
 solids.push({x,s,w:H*.27,d:H*.27,bottom:y,top:y+H})
}
function squeeze(r){
 const g=passage(r)
 if(!g)return
 for(const j of [-1,1]){
  const edge=g.x+j*g.half,width=Math.abs(r.x+j*r.w/2-edge),X=edge+j*width/2
  if(width<.26)continue
  const H=j>0?2.28:2.65
  box(X,r.y+H*.5,g.s,width,H,.9,0xe8aa84,'stucco')
  box(X,r.y+H,g.s,width+.064,.092,.96,0xf0d8b9,'plaster')
  if(width>1.36){
    facade(X,r.y+H*.59,g.s-.466,width-.14,1.4,r.i%4+1>3?2:1,0,true)
    band(X,r.y+.28,g.s-.465,width,.4)
  }else hanging(X,r.y+H*.6,g.s-.51,width*.88,H*.78,r.i)
  if(j===-1)vine(X,r.y+H,g.s-.49,.69)
  shade(X,r.y,g.s,width*1.5,2.1)
 }
}
function rooftop(r){
 let {x,y,w,c:s,a,b,kind,side,i}=r,d=b-a,color=pick(wall)
 box(x,(y-18)/2-.09,s,w,y+18,d,color,'stucco')
 facade(x,y-3.1,a-.04,w,5.91,i%4)
 if(i%2)vine(x-w*.31,y-.27,a-.08,.89)
 for(let j of [-1,1])facade(x+j*(w/2+.032),y-3.1,s,d,5.92,(i+1)%4,j*PI/2)
 box(x,y-.1,s,w+.08,.2,d+.03,i%3===1?0xfff3ec:0xfff7eb,i%4===2?'roof':i%4===3?'raw':'terrace')
 for(let j of [-1,1]){
 let X=x+j*(w/2-.09)
 for(let n=0;n<22;n++){
 let t=a+.4+rnd()*(d-.8),size=.014+.13*rnd()**3
 box(X-j*(.16+rnd()**3*1.3),y+.008,t,size,size*.51,size*.84,pick([0x977866,0xc5a88c,0x705044,0xe8ccab]),'plain',rnd()*.4,rnd()*6)
 }
 if(j===1&&i%3!==2){
 for(let n=0;n<3;n++){
 let ox=X-j*(.14+n*.055)
 wire(ox,y+.049,s-d*.21,ox,y+.049,s+d*.21,.046,n?0x643833:iron)
 }
 }
 
 if(i===0||i%3!==2){
 let L=d*.46
 box(X,y+.26,s,.21,.53,L,0xf9e1c7,i%2===0?'earth':'red');box(X,y+.54,s,.26,.09,L+.04,white)
 shade(X,y,s,.95,L*1.5)
 }
 if(i===0||rnd()<.32)planter(X-j*.5,y,a+3,1+rnd()*1.3)
 if(j===1&&i%2===0&&kind!=='room')dish(X-j*.61,y,b-3.6)
 if(j===-1&&i%2===1)aerial(X-j*.25,y,a+3)
 }
 for(let j of [-1,1]){
 let X=x+j*(w/2-.33)
 if(i%3!==2){
 for(let h=0;h<6;h++)box(X+j*.23,y+.59,s+(h-2.5)*d*.076,.264,.012,d*.074,pick([0x8d4537,0xb35b41,0x984637]))
 if(i%2===0)band(X+j*.086,y+.28,s,d*.438,.41,-j*PI*.5)
 }
 }
 if(i===0){
 urn(-3.17,y,2.39,1.08);urn(-2.51,y,2.7,.67);urn(2.86,y,2.18,.84)
 vine(-3.25,y+.97,2.49,.57)
 vine(-3.91,y+.69,5.18,.69,PI/2)
 vine(3.89,y+.72,3.71,.65,-PI/2)
 house(-6.5,3.6,1.5,4,7,true);house(6.6,1.65,1,4.4,8,true)
 hanging(-3.701,y+.12,3.1,1.37,.95,1,PI/2)
 planter(3.15,y,5.8,1.5)
 }
 squeeze(r)
 if(kind==='vault'){
 box(x,y+.45,s,w,.9,.36,i%2?0xf7b187:0xf9deb2,'stucco')
 parapet(x,y+.985,s,w+.08)
 band(x,y+.64,s-.189,w,.32)
 for(let k=-1;k<=1;k+=2)urn(x+k*(w*.5-.42),y,s+.66,.83)
 // Anchor the kilim below the coping and leave clearance for wind.
 if(i%2){
  hanging(x-.76,y+.445,s-.321,1.37,.823,i)
  round(x-.76,y+.849,s-.332,.037,1.51,wood,'timber',0,PI/2)
  for(const j of [-1,1])put(ball,x-.76+j*.69,y+.85,s-.357,.063,.066,.041,0xc1853a)
 }
 shade(x,y,s,w*1.44,1.4)
 }
 if(kind==='room'){
 let X=x-side*w*.25
 box(X,y+1.43,s,w*.5,2.86,3.8,0xefa882,'stucco');box(X,y+2.87,s,w*.5+.15,.196,4,white)
 put(plane,X,y+1.42,s-1.926,2.02,2.83,1,0xffffff,'atlas1')
 put(plane,X+side*(w*.125+.23),y+1.97,s-1.94,.61,.27,1,0xffffff,'sign')
 facade(X+side*(w*.25+.02),y+1.7,s,3.26,1.66,2,side*1.571,true)
 band(X+side*(w*.25+.025),y+.33,s,3.78,.49,side*1.571)
 vine(X-side*w*.207,y+2.78,s-2.02,.48)
 band(X,y+2.713,s-1.955,w*.5,.24)
 parapet(X,y+2.97,s-1.81,w*.5+.25)
 box(X,y+2.932,s+.206,w*.5+.2,.078,3.55,0xe4bda1,'tile')
 for(let j of [-1,1]){
  box(X+j*1.06,y+1.29,s-1.947,.115,2.61,.113,0xcd9664,'plaster')
  box(X+j*1.06,y+2.49,s-1.96,.21,.13,.158,white,'stucco')
 }
 shade(X,y,s-1.98,w*.94,1.68)
 parapet(X,y+2.977,s+1.769,w*.5+.2)
 shade(X,y,s,w*.92,6)
 }
 if(kind==='low'){
 solids.push({x,s,w:w*.5,d:.05,bottom:y+1.09,top:y+2.59})
 for(let j of [-1,1])round(x+j*(w*.5-.2),y+1.36,s,.1,2.72,wood)
 wire(x-w*.5,y+2.54,s,x+w*.5,y+2.54,s,.066)
 for(let j=-2;j<=2;j++){
 const X=x+j*w/5
 hanging(X,y+1.84+.022*sin(j*2),s,w*.19,1.48,i+j,0,.053*sin(j+i))
 for(let sign of [-1,1])box(X+sign*w*.071,y+2.55,s-.032,.032,.155,.037,wood)
 }
 }
 if(kind!=='exit'){
 let ax=clamp(line(b),x-w*.5+1,x+w*.5-1)
 // A worn strip of green Moroccan tiles caps the parapet.
 band(ax,y-.203,b+.014,2.44,.35,PI)
 for(let j=-4;j<=4;j++)box(ax+j*.267,y+.013,b-.099,.256,.029,.21,j%2?0x159682:0x369e8e,'ceramic')
 }else{
 for(let j of [-1,1])put(plane,x+j*2.82,y+2.13,finish+.44,1.72,3.1,1,0xffffff,'atlas0')
 box(x,y+2,finish+1,w,4,1,0xdda581,'stucco')
 box(x,y+1.5,finish+.44,2.55,3,.23,0x056967)
 for(let i=-5;i<=5;i++)box(x+i*.218,y+1.5,finish+.3,.03,3,.05,0x103a39)
 for(let j of [-1,1]){
 planter(x+j*2.32,y,finish-.3,2)
 box(x+j*1.48,y+1.78,finish+.22,.35,3.56,.47,white,'stucco')
 for(let l=0;l<11;l++)box(x+j*1.48,y+.2+l*.308,finish-.03,.201,.201,.05,0x148379,'plain',0,0,PI/4)
 }
 box(x,y+3.28,finish+.15,3.5,.5,.43,white,'stucco')
 box(x,y+3.6,finish+.02,3.9,.18,.71,0x09716a)
 for(let j=-5;j<=5;j++)for(let l=0;l<8;l++)put(ball,x+j*.218,y+.25+l*.35,finish+.24,.054,.054,.055,0xffc252)
 for(let j of [-1,1])put(ball,x+j*.22,y+1.25,finish+.16,.12,.12,.16,0xdab054)
 
 }
 // shop shades and timber beams down in the lanes
 if(i){
 // extra depth at the two ends of each alley
 for(let m of [-1,1]){
 let X=x+m*(w*.5-1)
 for(let h=0;h<3;h++)box(X,y-h*2.7-.7,a-.18,1.56,.11,.69,0x335c54,'plain',-.18)
 }
 for(let j=-1;j<=1;j++){
 box(x+j*2,y-4+rnd(),a-1.06,1.94,.072,1.91,pick(rug),'plain',.12)
 }
 }
}
// Use the city material batches for the carved timber galleries, ceramic
// borders and lanterns, without changing the geometry of a landing zone.
function galleries(r){
 const {x,y,w,a,b,i}=r
 const X=x+(i%2?1:-1)*(w/2+1.97),sign=i%2?-1:1
 const s=a+1.04
 const side=X+sign*.76
 if(i%3!==1){
  box(X,y-3.51,s,1.54,11.3,3.9,0xf4af7a,'stucco')
  box(X,y+2.17,s,1.71,.23,4.14,0xffd6ab,'plaster')
  band(X,y+1.73,s-1.965,1.53,.37)
  put(plane,X,y+.198,s-1.963,1.32,2.55,1,0xfbe3c6,'atlas1')
  facade(side+sign*.03,y-.35,s,3.8,4.71,i%4,sign*PI/2)
  for(const j of [-1,1]){
   const Z=s+j*1.3
   box(side+sign*.193,y+1.12,Z,.45,1.92,.093,wood,'timber')
   box(side+sign*.224,y+1.87,Z,.65,.12,.23,0x9c6039,'timber')
   box(side+sign*.237,y+1.97,Z,.72,.12,.37,0x9c6039,'timber')
  }
  for(let n=-5;n<=5;n++){
   box(side+sign*.37,y+.38,s+.234*n,.071,.61,.063,wood,'timber')
   box(side+sign*.39,y+.55,s+.234*n,.071,.16,.16,0xa76b3d,'timber',PI/4)
  }
  box(side+sign*.269,y+.088,s,.64,.14,2.93,wood,'timber')
  box(side+sign*.41,y+.709,s,.185,.071,2.86,wood,'timber')
  hanging(side+sign*.464,y+.052,s+.227,1.14,1.42,i,sign*PI/2)
  vine(side+sign*.077,y+2.39,s-1.11,.91,sign*PI/2)
  for(let n=-5;n<=5;n++){
   const X0=X+n*.151
   put(cyl,X0,y+2.32,s-1.89,.158,.57,.158,n%2?0x196653:0x0e5143,'plain',1.47)
  }
 }
 if(i%3===0){
  // Woven sunshade on the adjacent terrace, with a scalloped edge.
  const L=x+sign*(w*.5+1.56)
  for(let j of [-1,1]){
   round(L+j*1.41,y-1.54,b-1.76,.071,9.84,wood)
   round(L+j*1.41,y-1.54,b-5.63,.071,9.84,wood)
  }
  for(let n=0;n<10;n++){
   const U=L-1.31+n*.29,c=n%2?0xecce97:0x9c3926
   box(U,y+3.34,b-3.73,.295,.055,3.94,c,'plain',.05)
   put(ball,U,y+3.23,b-5.7,.292,.301,.036,c)
  }
 }
 // Small copper lamps fixed to the outside corners of the terrace.
 if(i%2===0)for(const j of [-1,1]){
   const px=x+j*(w*.5-.14),ps=b-1.77
   round(px,y+.43,ps,.048,.87,0x50392c)
   round(px,y+.863,ps,.286,.058,0x664125)
   put(ball,px,y+1.115,ps,.273,.46,.273,0xffba41,'glow')
   for(let n=0;n<8;n++)round(px+.126*sin(n*.7854),y+1.12,ps+.126*cos(n*.7854),.015,.48,0x965532)
   round(px,y+1.355,ps,.302,.06,0x583722)
   put(pot,px,y+1.445,ps,.298,.145,.298,0xc27d3b,'plain',PI)
   round(px,y+1.563,ps,.031,.161,0x633b19)
 }
}
// A recessed loggia with horseshoe arches cut out of plaster. Reuse the
// arch profile at each bay, including the curved inner reveal.
const profile=new T.Shape()
profile.moveTo(-1.1,0);profile.lineTo(-.77,0);profile.lineTo(-.77,1.26)
profile.bezierCurveTo(-1.17,1.99,-.73,2.55,0,2.78)
profile.bezierCurveTo(.73,2.55,1.17,1.99,.77,1.26)
profile.lineTo(.77,0);profile.lineTo(1.1,0);profile.lineTo(1.1,3.09)
profile.lineTo(-1.1,3.09);profile.closePath()
const arch=new T.ExtrudeGeometry(profile,{depth:.28,bevelEnabled:true,bevelSegments:2,bevelSize:.026,bevelThickness:.026,curveSegments:13})
const glaze=[0x077367,0x17877b,0x10554f,0x278979,0x135e5d]
function arcade(r){
 const {i,w,c,y}=r,dir=i%2?-1:1
 const x=r.x+dir*(w*.5+2.56),base=y-(i%3===1?.64:1.42)
 const warm=i%3!==2,stone=warm?0xffdda5:0xfff2d7
 const rot=-dir*PI/2
 box(x+dir*.81,base-5.27,c,2.16,10.6,6.7,warm?0xba6540:0xd69062,'earth')
 box(x+dir*1.54,base+1.57,c,.29,3.14,6.62,0x593327,'timber')
 box(x+dir*.62,base+3.15,c,2.35,.19,6.87,stone,'stucco')
 box(x-dir*.38,base+2.98,c,.29,.09,6.9,0x68301e,'timber')
 band(x-dir*.33,base+.23,c,6.6,.42,rot)
 for(let n=-1;n<=1;n++){
  const s=c+2.2*n
  put(arch,x,base,s,1,1,1,stone,'stucco',0,rot)
  // Carved diagonal cedar screens, hung lamps and a low rail.
  box(x+dir*1.35,base+1.37,s,.04,2.57,1.82,warm?0x301f1d:0x164343,'timber')
  for(let j=-5;j<=5;j++)for(let k of [-1,1]){
   const span=1.68-.235*Math.abs(j)
   wire(x+dir*1.29,base+1.47+span*.5+j*.119,s-span*.5*k+j*.119*k,x+dir*1.29,base+1.47-span*.5+j*.119,s+span*.5*k+j*.119*k,.045,0xad623a)
  }
  const lx=x+dir*.29
  round(lx,base+2.41,s,.022,.91,iron)
  put(pot,lx,base+1.98,s,.3,.21,.3,0x975320,'plain',PI)
  put(ball,lx,base+1.76,s,.25,.42,.25,0xffb537,'glow')
  round(lx,base+1.56,s,.206,.061,0x7f4325)
  box(x-dir*.13,base+.78,s,.13,.11,1.68,0x6b3921,'timber')
  for(let j=-4;j<=4;j++)round(x-dir*.13,base+.49,s+j*.159,.051,.55,0x925036)
  if(n===0)hanging(x-dir*.37,base+.18,s,1.24,1.26,i,rot)
 }
 for(let n=0;n<=3;n++){
  const s=c-3.3+n*2.2
  box(x-dir*.18,base+1.24,s,.48,.17,.71,stone,'plaster')
  box(x-dir*.17,base+1.12,s,.42,.075,.58,0xa7592c,'timber')
 }
 for(let j=0;j<44;j++){
  const z=c-3.4+j*.158
  put(cyl,x-dir*.39,base+3.27,z,.173,1.09,.173,glaze[(j*3+i)%5],'ceramic',0,0,dir*1.19)
 }
 vine(x-dir*.79,base+3.17,c-2.81,.76,rot)
}
function parapet(x,y,s,w){
 const count=Math.round(w/.238)
 for(let i=0;i<count;i++){
  const X=x+(i+.5-count*.5)*w/count
  box(X,y-.049,s,w/count-.003,.097,.48,glaze[(i*7+2)%5],'ceramic')
  round(X,y-.041,s-.237,.087,w/count-.002,glaze[(i*7+2)%5],'ceramic',0,PI/2)
 }
 box(x,y-.121,s-.204,w,.046,.095,0x733b22,'timber')
}

export function city(sc){
 scene=sc
 
 box(0,-9,-13,8,18,18,0xc5916e,'stucco')
 for(const sign of [-1,1]){
   const x=sign*3.56
   box(x,.38,-10,.26,.76,11.8,0xe8a87a,'stucco')
   band(x-sign*.147,.37,-10,11.79,.46,-sign*PI/2)
   vine(x,.82,-7.81,.84,-sign*PI/2)
   box(x,.812,-10,.31,.12,11.88,0x206b5d,'stucco')
 }
 facade(0,1.47,-19.13,7.99,5.54,2,PI)
 box(0,1.31,-19.53,8,3.93,.36,0xefa16b,'earth')
 house(-6,2,-10,4,9,true); house(7,4,-10,5,10,true)
 flush(-8)
 for(let i=0;i<roofs.length;i++){
 let r=roofs[i];rooftop(r);galleries(r)
 if([1,2,5,7,10,13,16,18,21].includes(i))arcade(r)
 // Small brass lamps just above the sightline of the approaching player.
 if(i%3===1){
  for(let n=-7;n<=7;n++){
   const x=r.x+n*.87,y=r.y+3.76+n*n*.022
   wire(x,y,r.a+.25,x+.87,r.y+3.76+(n+1)**2*.022,r.a+.25,.018,0x342625)
   if(n%2===0){
    round(x,y-.1,r.a+.25,.044,.21,iron)
    put(ball,x,y-.29,r.a+.25,.184,.29,.184,n%4===0?0xffb83e:0xf77c47,'glow')
    for(let j of [-1,1])round(x,y-.29+j*.12,r.a+.25,.123,.052,0x78512d)
   }
  }
 }
 for(let j of [-1,1]){
 let X=r.x+j*(r.w/2+6.1+rnd()*2)
 house(X,r.y-4+rnd()*7.9,r.c,6+rnd()*2,7+rnd()*2,true)
 if(i%2===1)palm(X-j*3,-13,r.c+4.8,14+rnd()*4)
 if(i%4===2){
 let H=r.y+(r.kind==='room'?6.96:4.85)
 for(let k=-6;k<6;k++){
 let f=k*.1,Y=H+4*f*f
 if(j===1){
 wire(r.x+k*1.6,Y,r.c+1,r.x+(k+1)*1.6,H+4*(f+.1)**2,r.c+1)
 if(k%4!==0){const n=Math.floor(rnd()*4);hanging(r.x+(k+.52)*1.6,Y-.64,r.c+1,1.15,1.31,n,0,.08)}
 }
 }
 }
 }
 flush(r.c)
 }
 quarter()
 cinemaLane()
 for(let [x,s,h] of [[14,40,24],[-22,78,21],[32,125,31],[-16,160,26],[18,237,22],[-22,285,28],[10,353,22],[-42,38,19]])minaret(x,-9,s,h)
 flush(null,true)
}
export function zipLines(sc){
 let start=sc.children.length
 for(let {x,y,s,X,Y,S} of cables){
  for(let [u,v,w] of [[x,y,s],[X,Y,S]]){
   round(u-.42,v-(u===x?1.87:1.02),w,.101,u===x?4.12:2.36,iron)
   round(u-.42,v-.41,w,.107,.52,0xe97125)
   box(u-.42,v-(u===x?3.8:2.03),w,.48,.19,.47,iron)
   wire(u-.42,v+.11,w,u+.23,v+.11,w,.09)
   wire(u-.42,v-.51,w,u,v+.11,w,.052)
   round(u,v+.046,w,.074,.17,0x40434a)
  }
  wire(x,y,s,X,Y,S,.042,0x292722)
  wire(x,y+.078,s,X,Y+.078,S,.021,0x55463a)
  shade(x,y-3.86,s,1.3,1)
  put(plane,x,y-3.85,s,1,1,1,0x15c5b2,'arrow',-PI/2)
 wire(x,y-.05,s,x,y-1.61,s,.024,0x2d2525)
 wire(x-.32,y-1.61,s,x+.32,y-1.61,s,.064,0x184e4c)
 }
 flush(null)
 return sc.children.slice(start)
}
export function flags(sc){
 let c=document.createElement('canvas');c.width=384;c.height=256
 let a=c.getContext('2d')
 a.fillStyle='#bc152a';a.fillRect(0,0,384,256)
 a.strokeStyle='#00643d';a.lineWidth=6;a.beginPath()
 for(let i=0;i<5;i++){let v=i*4*Math.PI/5;a.lineTo(192+Math.sin(v)*49,128-Math.cos(v)*49)}
 a.closePath();a.stroke()
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 let f=new T.PlaneGeometry(1.59,1.06,20,5),fl=new T.MeshStandardMaterial({map,side:T.DoubleSide})
 for(let i of [0,4,9,13,17,21]){
  let r=roofs[i],x=r.x+(i%2?-1:1)*(r.w*.5-.21)
  round(x,r.y+1.9,r.b-1.4,.042,3.82,iron)
  let flag=new T.Mesh(f,fl)
  flag.position.set(x+.795,r.y+3.12,1.4-r.b);flag.castShadow=true;sc.add(flag)
 }
 flush(null)
 return t=>{
 windTime.value=t
 let p=f.attributes.position
 for(let i=0;i<p.count;i++){
 let u=f.attributes.uv.getX(i)
 p.setZ(i,u*(.18*sin(u*7-t*4)+.046*cos(u*13-t*9)))
 p.setY(i,(f.attributes.uv.getY(i)-.5)*1.06-u*u*.16+.055*u*sin(9*u-t*5))
 }
 p.needsUpdate=true;f.computeVertexNormals()
 }
}
export const lightMix={value:0}
export function sky(sc){
 let pano=new T.TextureLoader().load(art['sky.jpg']);pano.colorSpace=T.SRGBColorSpace;pano.wrapS=T.RepeatWrapping;pano.minFilter=T.LinearFilter;pano.generateMipmaps=false
 let dome=new T.Mesh(new T.SphereGeometry(580,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{dusk:lightMix,panorama:{value:pano}},vertexShader:`
 varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 v;uniform sampler2D panorama;uniform float dusk;
 float rand1(float x){return fract(sin(x*31.753)*9832.52);}
 float crag(float x){
 float base=floor(x),u=fract(x);return mix(rand1(base),rand1(base+1.),u*u*(3.-2.*u));
 }
 float ridge(float x){
 return crag(x)*.072+crag(x*3.4)*.032+crag(x*8.)*.014+crag(x*19.)*.006+crag(x*52.)*.003+crag(x*103.)*.002;
 }
 void main(){
 vec3 d=normalize(v);
 float a=length(d-normalize(mix(vec3(.76,.64,-1.),vec3(-.73,.28,-1.),dusk)));
 vec2 t=vec2(.472+atan(d.x,-d.z)/6.28318,.525+asin(max(.0,d.y))*.31831);
 vec3 col=texture2D(panorama,t).rgb;
 col=mix(vec3(dot(col,vec3(.28,.62,.1))),col,.76)*vec3(.86,1.01,1.21)+.048;
 col=mix(col,col*vec3(1.29,.74,.61)+vec3(.14,.046,.01),dusk);
 col=mix(mix(vec3(1.45,1.29,1.12),vec3(2.4,1.34,.58),dusk),col,smoothstep(-.05,.28,d.y));
 col+=mix(vec3(1.1,1.,.76),vec3(2.2,1.1,.36),dusk)*(.19/(.085+a*2.8)+.42*exp(-a*8.)+6.*(1.-smoothstep(.012,.018,a)));
 // Layered foothills across the horizon with aerial perspective.
 if(d.y<.19){
   float bearing=atan(d.x,-d.z);
   for(int i=0;i<3;i++){
    float k=float(i),b=bearing*6.8+18.3*k;
    float h=ridge(b)+.013-.024*k;
    float fog=smoothstep(-.04,.113,d.y);
    float face=clamp((ridge(b+.027)-h+.013-.024*k)*32.+.41,.06,.92);
    vec3 rock=mix(vec3(.35,.39,.50),vec3(.83,.55,.39),face*.84+dusk*.1);
    vec3 dust=mix(vec3(1.18,1.15,1.09),vec3(1.65,1.02,.62),dusk);
    vec3 bank=mix(dust,rock,.19+.16*k+.2*fog);
    col=mix(col,bank,1.-smoothstep(h-.0008,h+.0009,d.y));
   }
 }
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`}))
 sc.add(dome)
 return cam=>{dome.position.copy(cam.position)}
}

// Six courtyards interconnected by alleys, market lanes, ladders and elevated crossings.
export const districts=[
 {x:56,s:28,name:'Fountain Court',mode:'pool'},
 {x:-70,s:70,name:'The Dye Yards',mode:'dye'},
 {x:84,s:154,name:'Cedar Souk',mode:'market'},
 {x:-56,s:196,name:'Palm Garden',mode:'garden'},
 {x:56,s:280,name:'Copper Square',mode:'copper'},
 {x:-84,s:322,name:'West Gate',mode:'gate'}
]
export const floor=-9.5, blocks=[],ladders=[],arches=[],waters=[]
function ladder(x,h,s){
 ladders.push({x,y:h,s})
 let H=h-floor
 for(let j of [-1,1])box(x+.41*j,floor+H*.5+.36,s,.071,H+.77,.092,wood)
 for(let z=.22;z<H+.06;z+=.308)box(x,floor+z,s,.88,.055,.092,z>H-.74?0xe0a735:0xb07742)
 for(let j of [-1,1])box(x+j*.41,h+.65,s,.089,.27,.112,0xad7345)
}
function stall(x,s,k){
 let c=pick(rug)
 box(x,floor+.45,s,3.24,.91,1.75,wood,'brick')
 for(let j of [-1,1])for(let f of [-1,1])box(x+1.55*j,floor+1.35,s+f*.75,.075,2.7,.075,wood)
 for(let i=-4;i<=4;i++){
 box(x+i*.39,floor+2.64,s,.39,.071,2.4,i%2?white:c,'plain',.12)
 box(x+i*.39,floor+2.35,s-1.16,.39,.29,.055,i%2?white:c)
 }
 for(let i=-2;i<=2;i++){
 if(k%2){
 let col=pick([0xe7921f,0xd24c24,0xad572b,0xa5a539,0x862e14])
 put(pot,x+i*.59,floor+1.02,s,.54,.28,.52,0xbd8051)
 put(ball,x+i*.59,floor+1.19,s,.54,.24,.58,col)
 }else put(plane,x+i*.59,floor+.53,s-.89,.57,1,1,pick(rug),'rug')
 }
}
function gate(x,s,turn=false){
 arches.push({x,s,turn})
 for(let j of [-1,1])solids.push({x:x+(turn?0:j*1.89),s:s+(turn?j*1.89:0),w:.57,d:.57,top:floor+5.5,bottom:floor})
}
function court(q){
 let {x,s,mode}=q
 box(x,floor-.044,s,40,.116,40,0xf5e1d0,mode==='garden'?'roof':'terrace')
 for(let j of [-1,1]){
 gate(x,s+j*18)
 gate(x+j*18,s,true)
 for(let t of [-1,1]){
 let X=x+j*13,S=s+t*13
 planter(X,floor,S,5+2*rnd())
 for(let u of [-1,1])box(X+u*2,floor+.28,S,1.14,.56,3.37,white,'stucco')
 if(mode==='garden'||mode==='pool')for(let z=0;z<3;z++)palm(X+j*z*1.45,floor,S-t*3,5+rnd()*4)
 if(mode==='market'||mode==='copper')stall(x+8*j,s+8*t,j+1)
 }
 }
 if(mode==='dye'){
 for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
 let X=x+a*3,S=s+b*3
 round(X,floor+.43,S,2.52,.86,0xde996e,'earth')
 round(X,floor+.88,S,2.12,.034,pick([0xa74222,0x426388,0x692023,0xd18224,0x815239]))
 solids.push({x:X,s:S,w:1.08,d:1.08,bottom:floor,top:floor+.88})
 }
 }else if(mode==='market'){
 for(let j of [-1,1])for(let t=-2;t<=2;t++)stall(x+t*4,s+4*j,t)
 }else{
 waters.push({x,s})
 solids.push({x,s,w:1.64,d:1.64,bottom:floor,top:floor+.67})
 if(mode==='gate')for(let j of [-1,1])minaret(x+11.65*j,floor,s+6,18)
 if(mode==='copper')for(let j of [-1,1])for(let a=0;a<4;a++)stall(x-6+a*4,s+12*j,1)
 }
 for(let sign of [-1,1]){
  for(let a of [-1,1]){
   let X=x+a*8.1,S=s+sign*16.7
   if(mode!=='copper')stall(X,S,1)
   for(let j of [-1,1]){
    planter(X+2.24*j,floor,S,.97)
    let L=x+sign*16.46,Z=s+8*a+2*j
    round(L,floor+1.62,Z,.073,3.24,iron)
    put(ball,L,floor+3.19,Z,.43,.74,.43,0xffb156)
    round(L,floor+3.57,Z,.46,.071,iron)
   }
  }
 }
 for(let i=-1;i<=1;i++){
 let z=s+i*10
 wire(x-20,floor+6,z,x+20,floor+6,z)
 for(let t=-7;t<=7;t+=2)hanging(x+t*2.18,floor+5.4,z,1.26,1.21,Math.abs(t+i),0,.035*t)
 }
 flush(s)
}
function quarter(){
 box(0,floor-.15,175,253,.3,408,0xcdc1b3,'raw')
 // Paved courtyards with a recessed star and concentric zellige borders.
 for(const q of districts){
   const {x,s}=q
   put(cube,x,floor-.009,s,34,.036,34,0xf6d7b5,'tile')
   for(let i=0;i<32;i++){
    const a=i*PI/16
    for(const r of [3.65,9.4]){
     const w=r*.195
     put(cube,x+r*sin(a),floor+.016,s-r*cos(a),w,.022,.26,i%2?0x156b70:0xeee4cc,'stucco',0,a)
     put(cube,x+(r+.21)*sin(a),floor+.014,s-(r+.21)*cos(a),w+.04,.018,.091,0x282f39,'plain',0,a)
    }
   }
 }
 for(let j of [-1,1]){
 box(121*j,floor+5,175,3,10,406,0xcf825d,'stucco')
 box(0,floor+5,175+j*200,242,10,3,0xce9169,'earth')
 for(let n=0;n<22;n++){
 box(120*j,floor+6,n*18-13,4,12,4,0xd89671,'stucco')
 }
 }
 flush(null)
 for(let q of districts)court(q)
 for(let side of [-1,1])for(let col=0;col<7;col++){
 let x=(28+col*14)*side
 for(let row=0;row<26;row++){
 let s=row*14
 if(!(x===routeX&&row<9)&&!districts.some(q=>Math.abs(x-q.x)<20&&Math.abs(s-q.s)<20)){
 let w=9.5+rnd()*1.15,d=9.5+rnd()*.83
 let y= -2.18+2.5*sin(row*.41+col*.48)+rnd()*1.32
 let c=pick(wall)
 blocks.push({x,s,w,d,y})
 box(x,(floor+y)/2-.12,s,w,y-floor+.24,d,0xfff2df,'facade')
 const trimColor=pick([0x5a3122,0x286364,0x354c43,0x8d3021,0x26486b])
 let z=s-d*.5-.08
 for(let j of [-1,1]){
  box(x+j*(w*.5-.23),floor+(y-floor)/2,z,.14,y-floor,.12,0x9e7358)
  box(x+j*(w*.5-.29),floor+1.39,s,.73,2.78,2.26,0x794838,'red')
  put(plane,x+j*(w*.5+.09),floor+1.35,s,1.95,2.7,1,0xfdfaf4,'atlas1',0,j*1.5708)
  box(x+j*(w*.5+.269),floor+2.87,s,1.14,.21,2.76,trimColor)
  for(let t of [-1,1]){
   box(x+j*w*.5,y-2.32,s+t*3,.76,.159,1.91,white)
   box(x+j*w*.5,y-1.41,s+t*3,.19,1.7,1.13,trimColor)
   box(x+j*(w*.5+.35),y-1.72,s+t*3,.075,.083,1.83,iron)
   for(let n=-2;n<=2;n++)box(x+j*(w*.5+.35),y-2.01,s+t*3+n*.38,.035,.59,.04,iron)
  }
 }
 box(x,floor+.47,z,w,.94,.127,0xebcfa9,'earth')
 box(x+1.79,floor+1.53,z,2.31,3.06,.168,0x755645,'stucco')
 box(x+3.76,floor+1.47,z,.92,2.07,.098,trimColor)
 if(col%2===1&&row%2===1){
   hanging(x-2.7,floor+1.72,z-.057,3.19,2.48,col)
   box(x-2.64,floor+3.04,z-.76,3.95,.099,1.82,trimColor,'plain',-.17)
   box(x-2.64,floor+.384,z-.55,3.16,.77,1.03,wood,'brick')
 }
 if(col%2===0&&row%2===0){
   wire(x-w*.35,y+.56,s,x+6.98,y-.3,s+5)
   wire(x+6.98,y-.3,s+5,x+10,y+1.7,s+8)
 }
 box(x,y-.097,s,w+.22,.194,d+.2,0xead2b8,(col+row)%3===0?'earth':'roof')
 for(let t of [-1,1]){
 box(x+w*.44*t,y+.21,s,.21,.42,d*.55,c,'stucco')
 box(x+t*(w*.5-.14),y-.52,s,.53,.14,d+.09,white)
 box(x,y-.41,s+t*d*.5,w+.17,.15,.31,white)
 if((col+row)%4===1)hanging(x+2*t,y-1.54,s-d*.5-.091,1.8,2.37,col+row)
 }
 put(plane,x+1.72,floor+1.52,s-d*.5-.188,2.23,3.04,1,0xfffff3,'atlas1')
 box(x+1.72,floor+3.12,s-d*.5-.29,2.63,.176,.77,0x1f7665)
 if((row+col)%2===0||col===0)ladder(x-1.72,y,s-d/2-.33)
 if(row%3===0)box(x+2,y+.63,s+1.9,2.38,1.26,1.83,0xc8977a,'red')
 if((row+col)%4===0) aerial(x-3,y,s+2)
 if((row+col)%5===1)dish(x+2.38,y,s+2.6)
 if(row%4===1&&row<25)box(x,y-.105,s+6.7,1.37,.215,4.37,wood,'brick')
 if(row%5===3&&col%2===0)box(x+side*6.85,y-.116,s-2.54,4.44,.23,1.41,wood,'brick')
 }
 if(row%5===4||row===25){
 let start=scene.children.length;flush(s-24)
 for(let o of scene.children.slice(start))o.userData.districtX=x
 }
 }
 }
 // Escape course access from the alleys.
 for(let r of roofs)if(r.i%2===0)ladder(r.x-r.w*.5+.73,r.y,r.a-.34)
 flush(null)
}

// The projectionist's roof and dye house share the city's normal collision mesh.
function cinemaLane(){
 const x=routeX
 // Beyond the ramparts, a second row of buildings breaks up the skyline.
 for(let i=0;i<17;i++){
  const s=-12+10*i,y=2.6+Math.sin(i*2.26)*3.2
  box(-133,y-8,s,11,16,9.8,0xf5b083,'stucco')
  facade(-127.44,y-3.6,s,9.74,6.8,i%4,Math.PI*.5)
  box(-133,y+.24,s,11.26,.48,9.99,0xffc7a1,'red')
  if(i%3===0)minaret(-137,-10,s+3,20+i%7)
  flush(s,true)
 }
 for(let [i,[a,b,y]] of terraces.entries()){
  const s=(a+b)/2,d=b-a
  blocks.push({x,s,w:8,d,y})
  box(x,(y+floor)/2-(i===2?0:.12),s,8,y-floor-(i===2?0:.24),d,0xf5ab79,'stucco')
  if(i===2){
   put(plane,x,y+.004,s,8,d,1,0xe8b094,'terrace',-PI/2)
  }else box(x,y-.12,s,8,.24,d,0xfff3e6,'terrace')
  if(i!==2){
   facade(x,y-3.35,a-.023,7.95,5.88,i%4)
   ladder(x-2.8,y,a-.36)
  }
  if(i!==2)band(x,y-.25,a-.053,8,.38)
  for(const side of [-1,1]){
   let X=x+3.88*side
   box(X,y+.28,s,.24,.56,d-.6,0xffcf9b,'stucco')
   band(X-side*.132,y+.31,s,d-.7,.37,-side*PI/2)
   for(let j=0;j<d-1;j++){
    box(X,y+.61,a+j+.96,.31,.117,.978,j%2?0xa74c32:0x97372c,'red')
   }
   shade(X,y,s,1.7,d*1.38)
   urn(X-.59*side,y,a+2.4,.87)
   planter(X-.53*side,y,a+3.6,1.54)
   if(i!==1)vine(X-.42*side,y+.69,b-2.65,.6,-side*PI/2)
   facade(X+.16*side,y-3.8,s,d,6.3,i%4,side*PI/2)
   if(i!==1&&side===-1)palm(x-6.05,floor,b-1.85,14+i*.48)
   const L=x+side*5.7
   if(i%2===0||side===1){
    box(L+side*1.75,y-6.25,s,3.5,18,7.8,0xf2af86,'stucco')
    facade(L+side*1.75,y+.11,s-3.932,3.45,5.23,(i+1)%4)
    band(L+side*1.75,y+2.35,s-3.95,3.5,.46)
    facade(L-side*.025,y+.15,s,7.7,5.1,(i+(side+1)/2)%4,-side*PI/2)
    box(L+side*1.66,y+2.85,s,3.95,.23,8.09,white,'plaster')
    band(L-side*.03,y+2.41,s,7.8,.37,-side*PI/2)
    for(let z=-3;z<=3;z++)box(L-side*.24,y+2.68,s+z,.58,.12,.125,wood,'timber')
    hanging(L-side*.13,y+1.29,s-.7,2,2.5,i,-side*PI/2)
    vine(L-side*.24,y+2.97,s+1.3,1.42,-side*PI/2)
    for(let n=-1;n<=1;n++)planter(L+.49*side,y+2.98,s+n*2.4,.62+.15*n)
   }
  }
  if([0,2,3,4].includes(i)){
   for(let n=-7;n<=7;n++)box(x+n*.27,y+.008,b-.39,.255,.024,.74,n%2?0x1b8b79:0x106965,'stucco')
   put(plane,x,y+.026,b-.37,.82,.52,1,0xffe9b8,'arrow',-PI/2)
  }
  // Lanterns hang below a sagging cord.
  for(let n=-8;n<=8;n++){
   let X=x+n*.65,h=y+4.53+.019*n*n
   wire(X,h,a+2.8,X+.65,y+4.53+.019*(n+1)**2,a+2.8,.018)
   if(n%2===0){
    round(X,h-.22,a+2.8,.023,.42,iron)
    put(ball,X,h-.51,a+2.8,.22,.36,.22,0xffb438,'glow')
    for(let j of [-1,1])round(X,h-.51+j*.142,a+2.8,.16,.072,0x713925)
    for(let k=0;k<6;k++)round(X+.098*sin(k*PI/3),h-.51,a+2.8+.098*cos(k*PI/3),.014,.256,iron)
   }
  }
  flush(s)
 }
 for(let [s,y] of [[7,.45],[82,.20]]){
  box(x,y+.45,s,7.62,.9,.37,0xffb782,'stucco')
  box(x,y+.94,s,7.64,.14,.5,0xffe6c2,'plaster')
  band(x,y+.55,s-.196,7.5,.59)
  shade(x,y,s,10,1.75)
  for(let side of [-1,1])hanging(x+2.49*side,y+.53,s-.28,1.46,.96,side+2)
  flush(s)
 }
 box(x,3.019,33.015,8,.161,.055,0x288578,'stucco')
 band(x,2.77,32.977,7.8,.28)
 for(let side of [-1,1])vine(x+side*2.88,3.07,32.99,1.12)
 put(plane,x,1.94,32.965,.77,.78,1,0xfff4ce,'arrow')
 shade(x,.45,32.86,10,2.57)
 flush(33)
 solids.push({x,s:62,w:3.95,d:.07,bottom:1.29,top:2.91})
 wire(x-4,2.93,62,x+4,2.93,62,.052)
 for(let side of [-1,1])round(x+side*3.81,1.55,62,.09,2.82,wood)
 for(let j=-2;j<=2;j++)hanging(x+j*1.52,2.1,62,1.49,1.6,j+2,0,.03*j)
 flush(62)
 minaret(x+12,floor,43,26)
 for(let j of [-1,1]){
  box(x+j*3.46,2.29,108,.14,4.33,.22,wood,'timber')
  for(let n=0;n<3;n++){
   box(x+j*2.67,.44,101+n*1.65,1.13,.48,1.23,0xb44d2a,'rug')
  }
 }
 box(x,4.43,108,7.35,.15,.23,wood,'timber')
 flush(84)
}

// Build one descent on demand. The circuit shares the city's materials,
// but owns its geometry and never adds colliders to the open-world index.
import {rail} from './carve.js'
export function raceWorld(route){
 const oldScene=scene,oldSeed=seed,group=new T.Group()
 scene=group;seed=1787+route.id
 racing=true
 try{
 for(const r of route.stages){
  const {i,a,b,width:w,base:y,c,target:x}=r
  // Shear each tread in world space so both sides follow the same
  // curve used by the contact solver. Narrow teal edging marks the drop.
  function tread(lo,hi,h,k){
   const start=center(r,lo),end=center(r,hi),s=(lo+hi)/2
   const slab=(offset,Y,width,height,color,m)=>{
    const geo=cube.clone(),pos=geo.attributes.position
    for(let j=0;j<pos.count;j++)pos.setX(j,pos.getX(j)+(pos.getZ(j)>0?start:end)/width)
    if(route.skate&&k){
     for(let j=0;j<pos.count;j++)pos.setY(j,pos.getY(j)+Math.sign(pos.getZ(j))*r.step/(2*height))
    }
    geo.computeVertexNormals()
    put(geo,offset,Y,s,width,height,hi-lo+.002,color,m)
    geo.dispose()
   }
   slab(0,h-10.19,w,20,0xd6865d,'stucco')
   slab(0,h-.1,w,.2,k?0xf7ddbc:0xffead1,k?'plaster':i%2?'tile':'terrace')
   for(const j of [-1,1]){
    slab(j*(w/2-.106),h+.018,.208,.046,k%2?0x1e776c:0x115b57,'ceramic')
   }
   if(k&&!route.skate){
    box(start,h+.009,lo+.042,w-.44,.016,.079,k%2?0xd9be83:0x996039,'timber')
   }
  }
  tread(a-(i===0?4:0),a+4,r.y,0)
  for(let j=0;j<10;j++)tread(a+4+j*.8,a+4+(j+1)*.8,r.y-(j+.5)*r.step,j+1)
  for(let z=a+12;z<b;z++)tread(z,z+1,y,0)
  facade(r.x,r.y-3.22,a-.024,w,5.97,i%4)
  band(r.x,r.y-.26,a-.034,w,.39)
  const X=center(r,c)
  if(route.skate){
   const line=rail(r)
   box(line.x,line.height-.036,(line.start+line.end)/2,.108,.072,line.end-line.start,0xffba43,'ceramic')
   for(const s of [line.start+.16,line.end-.16])box(line.x,y+.13,s,.07,.26,.07,0x263039)
  }
  if(route.skate&&r.kind==='v'){
   box(X,y+.18,c,w,.36,.36,0x175951,'ceramic')
   band(X,y+.19,c-.19,w,.28)
  }else if(r.kind==='v'){
   box(X,y+.44,c,w,.88,.36,0xde926a,'stucco')
   band(X,y+.57,c-.193,w,.35)
   parapet(X,y+.96,c,w)
  }
  if(r.kind==='g'){
   for(const j of [-1,1]){
    const edge=x+j*r.half,far=X+j*(w/2+.67),l=Math.abs(far-edge),u=(edge+far)/2
    box(u,y+1.91,c,l,3.82,.72,0xe8a370,'stucco')
    band(u,y+.55,c-.38,l,.51)
    box(edge+j*.086,y+1.64,c,.18,3.28,.83,white,'plaster')
    vine(far-j*.34,y+3.87,c-.39,.68)
   }
   put(arch,x,y,c-.39,r.half/.77,1.19,1,0xffe6bb,'stucco')
   for(let n=-8;n<=8;n++){
    const a=n*.16
    box(x+Math.sin(a)*r.half*1.22,y+1.7+1.71*Math.cos(a),c-.72,.16,.16,.08,glaze[(n+8)%5],'ceramic',0,0,-a)
   }
   box(X,y+3.7,c,w+1.42,.83,.81,0xf5c596,'earth')
   band(X,y+3.61,c-.423,w+1.3,.39)
   parapet(X,y+4.15,c-.25,w+1.42)
  }
  if(r.kind==='s'){
   for(const j of [-1,1])round(X+j*w*.5,y+1.61,c,.073,3.22,wood)
   wire(X-w/2,y+3.11,c,X+w/2,y+3.11,c,.055)
   for(let k=-2;k<=2;k++)hanging(X+k*w/5,y+2.1,c,w*.205,2,i+k+4)
  }
  if(r.kind==='a'){
   for(const j of [-1,1]){
    const u=X+j*(w*.5+.22)
    planter(u,y,c,2.76)
    box(u,y-1,c,1.2,2,2,0xd97643,'stucco')
   }
  }
  // A hammered eight-point brass seal on the racing line.
  const seal=new T.Group()
  const gold=mat('glow')
  const piece=(g,color)=>{
   const colors=new Float32Array(g.attributes.position.count*3)
   const rgb=new T.Color(color)
   for(let j=0;j<colors.length;j+=3)rgb.toArray(colors,j)
   g.setAttribute('color',new T.BufferAttribute(colors,3))
   const o=new T.Mesh(g,gold);seal.add(o);return o
  }
  for(const a of [0,PI/4])piece(new T.BoxGeometry(.468,.468,.048),0xffac1b).rotation.z=a
  piece(new T.TorusGeometry(.335,.021,5,28),0xffe8a2)
  piece(new T.BoxGeometry(.22,.22,.062),0x863209).rotation.z=.785
  piece(new T.BoxGeometry(.128,.128,.071),0xffe25b).rotation.z=.785
  seal.position.set(x,y+(r.kind==='s'?.5:r.kind==='v'?1.61:1.06),-c)
  seal.userData.seal=i;group.add(seal)
  const end=r.end
  if(i===route.stages.length-1){
   for(const j of [-1,1]){
    box(end+j*w*.53,y+2,b,.58,4,.84,white,'earth')
    vine(end+j*w*.5,y+3.8,b,.71)
   }
   box(end,y+3.96,b,w+1,.52,.92,0x1e5f5c)
   band(end,y+3.96,b-.48,w+1,.42)
   for(let n=0;n<14;n++)for(let j=0;j<2;j++)box(end+(n-6.5)*w/14,y+.014,route.finish+j*.29,w/14,.028,.29,(j+n)%2?white:0x162f33)
  }else{
   parapet(end,y+.038,b-.242,w)
   for(let j=0;j<2;j++)for(let side of [-1,1])box(end+side*.275,y+.023,b-.91-j*.61,.68,.03,.132,0xffda70,'glow',0,side*-.62)
  }
  for(const j of [-1,1]){
   const side=j*w*.5
   for(let q=0;q<3;q++){
    const s=a+3+q*9,tx=center(r,s)+side+j*6.13
    house(tx,y+rnd()*4.65-2,s,6.6,8.5,true)
    house(tx+j*10,y+rnd()*9-3,s,8,8.7,false)
    if(q===0||q===2&&j>0)palm(tx-j*3.8,y-5,s+1,8+rnd()*3)
   }
   if((i+j)%3===0)minaret(end+j*24,y-15,b,24+rnd()*6)
   if(j===(i%2?-1:1))arcade({x:r.x,i,w,c:a+1.21,y:r.y})
   for(let z=0;z<3;z++){
    const u=end+side+j*(1.4+z*.86)
    wire(u,y-1,b-.55,u,y-4,b+3.14,.038,wood)
   }
  }
  for(let k=-6;k<6;k++){
   const H=n=>y+5+.046*n*n
   wire(end+k,H(k),b+1,end+k+1,H(k+1),b+1,.021)
   if(k%2===0){
    round(end+k,H(k)-.16,b+1,.023,.34,iron)
    put(ball,end+k,H(k)-.44,b+1,.242,.39,.242,0xffad3a,'glow')
   }
  }
  flush((a+b)*.5)
 }
 }finally{scene=oldScene;seed=oldSeed;racing=false}
 return group
}

// The skate terrace uses a continuous surface shared with the wheel solver.
export function skateTerrace(sc,height,rails){
 const prev=scene,old=seed
 scene=sc;seed=911;racing=true
 try{
  const geo=new T.PlaneGeometry(40,70,160,280)
  geo.rotateX(-PI*.5)
  const {position,uv}=geo.attributes
  const colors=[]
  for(let i=0;i<position.count;i++){
   const x=position.getX(i),s=-position.getZ(i),h=height(x,s)
   position.setY(i,h)
   uv.setXY(i,x/5.4,s/5.4)
   const c=new T.Color(h>.15?0xe8ba88:0xf3d0a8)
   if(Math.abs(x)>14||Math.abs(s)>29)c.setHex(0xde7a50)
   c.multiplyScalar(1.47)
   colors.push(c.r,c.g,c.b)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const floor=new T.Mesh(geo,mat('roof'));floor.receiveShadow=true;sc.add(floor)
  // Expansion joints follow the concrete, including the curved banks.
  function stripe(x,s,X,S,w,color){
   const n=Math.max(1,Math.ceil(Math.hypot(x-X,s-S)*4))
   for(let i=0;i<n;i++){
    let u=i/n,v=(i+1)/n
    let from=x+(X-x)*u,to=x+(X-x)*v,a=s+(S-s)*u,b=s+(S-s)*v
    wire(from,height(from,a)+.014,a,to,height(to,b)+.014,b,w,color)
   }
  }
  for(let x=-12;x<=12;x+=4)stripe(x,-30,x,30,.018,0x926e56)
  for(let s=-28;s<=28;s+=4)stripe(-15,s,15,s,.018,0x926e56)
  for(const j of [-1,1]){
   for(let n=-3;n<=3;n++){
    const S=n*11,X=j*24
    house(X,2+rnd()*7,S,7.3,10.34,true)
    house(X+j*10,4+rnd()*11,S,9.6,10.92,false)
    if(n%2===0)palm(j*20.32,1,S,8.5+rnd()*3.6)
    if(n%2)vine(j*20,3.74,S,1.6,-j*PI/2)
   }
   box(j*20,3.07,0,.28,1.36,70,0xd88b59,'earth')
   band(j*19.85,3.39,0,70,.47,-j*PI/2)
   for(let n=-2;n<=2;n++){
    const X=9*n,S=j*40
    house(X,3+rnd()*5,S,8.84,8.75,true)
    if(n%2)palm(X,2,j*35.6,10)
   }
   box(0,3.11,35*j,40,1.37,.28,0xd98c63,'earth')
   band(0,3.41,34.85*j,40,.49,j===1?0:PI)
   minaret(j*15,0,j*49,17.7)
   // Tile-framed horseshoe bays and cedar shutters above the end walls.
   for(let n=-4;n<=4;n++){
    const x=n*4
    put(arch,x,3.55,j*36,1.8,1.25,1,0xffd8ae,'stucco',0,j>0?0:PI)
    box(x,5.3,j*36.54,3.96,3.77,.28,n%2?0x135550:0x653629,'timber')
    for(let k=-3;k<=3;k++)box(x+k*.35,5.23,j*36.35,.034,3.2,.12,0x402426,'timber')
    box(x,7.49,j*36,4,.22,1.45,glaze[(n+4)%5],'ceramic')
    if(n%2)vine(x,3.92,j*34.8,.6)
   }
   for(let x=-10;x<=10;x++){
    const y=5.45+.042*x*x
    wire(2*x,y,28*j,2*x+2,5.45+.042*(x+1)**2,28*j,.028)
    if(x%2===0){
     round(x*2,y-.16,28*j,.044,.35,iron)
     put(ball,x*2,y-.44,28*j,.314,.48,.314,0xffbe46,'glow')
    }else hanging(2*x,y-.64,28*j,1.18,1.3,x+11)
   }
   for(let s of [-16,0,6,20,-21]){
    const x=s===0?-9:s===6?8:s===-21?-10:0
    stripe(x+j*.86,s-1.93,x,s-.92,.088,0xffecbc)
    stripe(x+j*.86,s-2.66,x,s-1.65,.088,0x006659)
   }
   stripe(14.9*j,-30,14.9*j,30,.1,0x0d7566)
   stripe(-14.9,30*j,14.9,30*j,.1,0x0d7566)
   for(let a=0;a<96;a++){
    let t=a*PI/48
    const r=3.2+(a%2?0:.46)
    box(0+r*sin(t),.018,8+r*cos(t),.26,.029,.26,a%2?0xe5a444:0x216a63,'plain',0,t+PI/4)
   }
  }
  for(const {x,a,b,h} of rails){
   const len=b-a
   round(x,h-.041,(a+b)/2,.091,len,0xb38d5a,'ceramic',PI/2)
   for(let s=a+.22;s<=b;s+=(len-.44)/4){
    round(x,h*.475,s,.068,h*.95,0x155447)
    box(x,.032,s,.28,.064,.24,0x996931)
    shade(x,.012,s,.59,.61)
   }
   shade(x,.008,(a+b)/2,.76,len*1.42)
  }
  flush(null)
 }finally{racing=false;scene=prev;seed=old}
}
