import * as T from 'three'
// Knit relief is anchored to the original hand surface, including when
// the fingers curl. The Blender attribute tracks the individual openings.
export function mitt(mesh){
 const m=mesh.material=mesh.material.clone()
 m.color.setHex(0xe0ae8a);m.roughness=.61;m.map.anisotropy=8
 m.onBeforeCompile=sh=>{
 sh.vertexShader='attribute float _glove;varying float seam;varying vec3 rest;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 seam=_glove;rest=position;`).replace('#include <morphtarget_vertex>',`#include <morphtarget_vertex>
 transformed+=objectNormal*smoothstep(-.001,.001,_glove)*(.00185+.0014*(1.-smoothstep(.003,.006,_glove)));`)
 sh.fragmentShader='varying float seam;varying vec3 rest;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float edge=smoothstep(-.00032,.00032,seam);
 float grain=sin(3100.*(rest.x+rest.y-rest.z))*sin(3300.*(rest.x+rest.z));
 float pad=1.-smoothstep(.022,.025,abs(rest.z+.079)+.45*abs(rest.x));
 float vent=smoothstep(.76,.98,sin((rest.x+.23*rest.z)*980.)*sin(rest.z*1030.));
 vec3 cloth=mix(vec3(.029,.036,.045),vec3(.063,.073,.081),pad)*(1.+.28*grain-.55*vent);
 float stitch=(1.-smoothstep(.00038,.0007,abs(seam-.0039)))*step(.0,sin(1400.*(rest.x+rest.y)));
 cloth=mix(cloth,vec3(.48,.31,.13),stitch);
 float slash=rest.z-.58*rest.x;
 float stripeMask=(1.-smoothstep(.013,.014,abs(rest.x)))*step(0.,rest.y);
 cloth=mix(cloth,vec3(.96,.161,.016),stripeMask*step(abs(slash+.068),.0065)*step(0.,sin(1350.*slash)));
 diffuseColor.rgb=mix(diffuseColor.rgb*(1.+.033*grain),cloth,edge);`)
 }
}
export function watch(parent,part){
 const c=document.createElement('canvas');c.width=256;c.height=224
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const g=c.getContext('2d')
 const lens=new T.Mesh(new T.PlaneGeometry(.038,.032),new T.MeshBasicMaterial({map}))
 lens.rotation.x=-Math.PI/2;lens.position.set(0,.039,.085);parent.add(lens)
 const black=0x161c22
 part(parent,0,.028,.085,.049,.016,.046,black)
 part(parent,0,.036,.085,.042,.005,.037,0x36424a)
 for(const j of [-1,1])part(parent,.025*j,.028,.085,.003,.006,.01,j===1?0xcf4210:black)
 let last=-1
 return t=>{
 const tick=Math.floor(t*10)
 if(tick===last)return
 last=tick;g.fillStyle='#0a1820';g.fillRect(0,0,256,224)
 g.textAlign='center';g.fillStyle='#fd762c';g.font='bold 36px Arial';g.fillText('RUN',128,52)
 g.fillStyle='#effdf8';g.font='bold 74px monospace'
 g.fillText(String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0'),128,144)
 for(let i=0;i<=tick%10;i++)g.fillRect(21+i*22,172,16,15)
 map.needsUpdate=true
 }
}
export function jacket(mesh){
 mesh.userData.sleeve=true
 const m=mesh.material
 m.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec2 weave;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n weave=uv;')
  sh.fragmentShader='varying vec2 weave;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float fold=sin(weave.x*113.+5.*sin(17.*weave.y)+weave.y*31.);
   float fibre=sin(weave.x*1300.)*sin(weave.y*1550.);
   diffuseColor.rgb*=.92+.17*fold+.1*fibre;
   if(weave.y<.24)diffuseColor.rgb*=.62+.17*sin(weave.x*381.);
   if(abs(weave.y-.222)<.006)diffuseColor.rgb*=.24;
   if(abs(weave.x-.214)<.006)diffuseColor.rgb*=.34;`)
 }
}
