import * as T from 'three'
import {quests,colors,createJournal} from './quests.js'
import {districts,floor} from './world.js'
const $=id=>document.getElementById(id)
const hex=c=>'#'+c.toString(16).padStart(6,'0')
const labels=['Fountain Court','The Dye Yards','Cedar Souk','Palm Garden','Copper Square','West Gate','Skyline']
const towns=['water','dye','souk','garden','copper','gate','roofs']
const verbs=['Collect','Dip','Collect','Shoot','Light']
function prop(type){
 const g=new T.Group()
 function make(geo,color,y){
  let m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.62}))
  m.position.y=y;m.castShadow=m.receiveShadow=true;g.add(m);return m
 }
 function ring(r,h,y,c){return make(new T.CylinderGeometry(r,r,h,12),c,y)}
 const brass=0xad6131
 if(type==='tile'){
  for(let a of [0,Math.PI/4]){
   make(new T.BoxGeometry(.38,.38,.071),0xead9a8,.63).rotation.z=a
   make(new T.BoxGeometry(.323,.323,.08),0x106aae,.63).rotation.z=a
  }
  make(new T.BoxGeometry(.163,.163,.09),0x31d7d4,.63).rotation.z=.785
  make(new T.BoxGeometry(.112,.112,.098),0xffe5a5,.63)
 }else if(type==='lamp'){
  ring(.27,.1,.05,brass);ring(.135,.54,.29,brass);ring(.236,.077,.572,brass)
  const glass=ring(.207,.51,.86,0xc58031)
  for(let k=0;k<8;k++)ring(.013,.55,.86,0x472c20).position.set(.207*Math.cos(.785*k),.86,.207*Math.sin(.785*k))
  ring(.234,.064,1.14,brass)
  make(new T.ConeGeometry(.241,.293,8),brass,1.306)
  ring(.032,.12,1.5,brass)
  const light=new T.PointLight(0xffb445,0,3.8)
  light.position.y=.72;g.add(light)
  g.userData.light=on=>{glass.material.emissive.setHex(on?0xffa024:0);glass.material.emissiveIntensity=2.8;light.intensity=on?5:0}
 }else if(type==='parcel'){
  ring(.35,.51,.255,0x74442c);ring(.384,.05,.52,0xac6541)
  make(new T.BoxGeometry(.46,.29,.33),0xefaf57,.7)
  make(new T.BoxGeometry(.042,.3,.345),0x873729,.7)
  make(new T.BoxGeometry(.477,.307,.028),0x873729,.7)
 }else{
  let c={Red:0xcf2232,Gold:0xffb314,Blue:0x165ac9}[type]
  make(new T.CylinderGeometry(.42,.295,.59,20),0xaa592e,.3)
  ring(.425,.08,.566,0xffce92);ring(.394,.045,.61,c)
  for(let k=0;k<3;k++)make(new T.SphereGeometry(.176,16,12),c,.68).position.x=(k-1)*.182
 }
 return g
}
export function questView(scene,renderer,notify,tone,mobile){
 const toast=$('questToast'),journal=$('journal')
 let selection=0,visibleFor=0,photos=['',''],pending=-1,validAim=false
 function notice(text,body,seconds=2.6){
  $('toastTitle').textContent=text;$('toastBody').textContent=body
  visibleFor=seconds
 }
 function event(name,i,value){
  if(name==='complete'){
   const q=quests[i]
   const title=(value.first?q.dye+' jacket unlocked':'Quest complete')+(value.time?' · '+value.time.toFixed(2)+' s':'')
   notice(title,q.end,4)
   for(let j=0;j<4;j++)tone([394,494,587,785][j],.51,.12,false,.105*j)
  }else if(name==='step'){tone(656,.21,.13);tone(880,.31,.09,false,.07)}
  else if(name==='wrong'){tone(140,.4,.2);notice('Wrong dye','Start again with blue.',1.4)}
  else if(name==='fail'){tone(103,.45,.14);notice(value,mobile?'Hold to open the menu':'Press R to retry')}
  else if(name==='far')notify(i===3?'CENTER THE DIAMOND':'MOVE CLOSER',.64)
 }
 let storage
 try{storage=window.localStorage}catch{}
 const book=createJournal(districts,storage,event)
 const props=book.points.map(arr=>arr.map(t=>{
   if(['local','gate','roof','view'].includes(t.type))return null
   const g=prop(t.type);g.position.set(t.x,floor+.022,-t.s);scene.add(g);g.visible=false;return g
 }))
 let pin=new T.Vector3(),aim=new T.Vector3()
 function refresh(idx){
  selection=idx
  const q=quests[idx],done=book.completed[idx],active=book.active===idx
  $('journalStatus').textContent=book.completed.filter(Boolean).length+' / 7 finished'+(book.persistent?'':' · Session only')
  $('taskList').replaceChildren()
  quests.forEach((task,n)=>{
   const b=document.createElement('button')
   b.setAttribute('aria-pressed',String(idx===n))
   b.innerHTML='<i>'+(book.completed[n]?'✓':String(n+1).padStart(2,'0'))+'</i><span>'+task.name+'<small>'+labels[n]+(n===book.active?' · ACTIVE':'')+'</small></span>'
   b.onclick=()=>refresh(n);$('taskList').append(b)
  })
  $('taskArt').style.backgroundImage='linear-gradient(0deg,#041c26cc,transparent 95%),url('+art['scene-'+towns[idx]+'.jpg']+')'
  $('taskArt').textContent=labels[idx]
  $('jobKind').textContent=q.kind+(q.limit?' · '+q.limit+' s':'')+(book.best[idx]?' · Best '+book.best[idx].toFixed(2)+' s':'')
  $('jobName').textContent=q.name
  $('jobText').textContent=q.story
  $('jobWho').textContent=q.client
  $('reward').textContent=(done?'Unlocked':'Reward')+' · '+q.dye+' jacket'
  $('reward').style.borderColor=hex(q.color)
  $('accept').textContent=active?(book.failed?'Retry quest':'Continue quest'):done?'Replay quest':book.steps[idx]?'Resume quest':'Start quest'
  $('abandon').hidden=book.active===-1
  $('abandon').textContent='Stop current quest'
  $('wardrobe').replaceChildren()
  colors.forEach((c,n)=>{
   let b=document.createElement('button'),unlocked=n===0||book.completed[n-1]
   b.disabled=!unlocked;b.style.backgroundColor=hex(c.color)
   b.setAttribute('aria-label',c.dye+' jacket')
   b.title=c.dye+(unlocked?'':' · Finish '+c.name)
   b.textContent=book.coat===n?'✓':unlocked?'':'×'
   b.onclick=()=>{book.wear(n);refresh(idx)}
   $('wardrobe').append(b)
  })
  $('photos').replaceChildren()
  if(idx===3)photos.forEach((src,n)=>{
   if(!src||!src.startsWith('data:image/jpeg;base64,'))return
   let a=document.createElement('a');a.href=src;a.download='Medina-'+(n?'Arch':'Fountain')+'.jpg';a.textContent='Save '+(n?'arch':'fountain')+' photo'
   $('photos').append(a)
  })
 }
 function open(){
  refresh(book.active>=0?book.active:book.last>=0?book.last:0)
  journal.showModal()
 }
 function start(retry=false){
  if(retry)selection=book.active
  if(selection===book.active&&!book.failed&&!retry){journal.close();return}
  book.select(selection,retry||(book.failed&&selection===book.active))
  visibleFor=0;validAim=false
  journal.close()
  return selection
 }
 $('abandon').onclick=()=>{book.select(-1);visibleFor=0;journal.close()}
 $('closeJournal').onclick=()=>journal.close()
 const marker=$('questPin'),action=$('useTask')
 function draw(p,cam,d,free,playing,locals){
  const i=book.active,t=book.target(p),active=free&&i>=0
  $('questBtn').hidden=!free||!playing
  $('questTrack').hidden=!active||!playing
  $('questBtn').textContent=(mobile?'Quests':'J  ·  Quests')+'  '+book.completed.filter(Boolean).length+'/7'
  if(free&&playing)visibleFor=Math.max(0,visibleFor-d)
  toast.hidden=!(visibleFor>0&&playing&&free)
  marker.hidden=true;action.hidden=true;$('focusFrame').hidden=true
  for(const [q,arr] of props.entries())for(const [k,m] of arr.entries()){
   if(!m)continue
   m.visible=active&&i===q&&(q!==0||!(book.masks[0]&(1<<k)))&&(q!==2||book.steps[q]===0)
   if(m.visible&&q===0){m.rotation.y=p.t*2;m.position.y=floor+.12+.091*Math.sin(p.t*2.4)}
   if(q===4){
    m.visible=free&&(i===4||book.completed[4])&&Math.hypot(m.position.x-p.x,m.position.z+p.s)<55
    m.userData.light(m.visible&&(i===4?book.masks[4]&(1<<k):book.completed[4]))
   }
  }
  if(!active)return
  const n=book.steps[i],q=quests[i]
  if(t?.type==='local'){
   locals[i===0?6:n===1?7:8](t.x,floor+.02,t.s,p.t,Math.atan2(t.x-p.x,t.s-p.s),false,true)
  }
  if(!playing)return
  $('questName').textContent=q.name
  $('questProgress').textContent=book.failed?'RETRY':book.countdown!=null?book.countdown.toFixed(1)+' s':n+' / '+(q.recipe||q.markers).length
  if(!t){$('questGoal').textContent=mobile?'Hold, then choose Retry':'R   /   Retry';return}
  cam.updateMatrixWorld()
  const dist=Math.hypot(t.x-p.x,t.s-p.s)
  pin.set(t.x,t.y+(t.type==='local'?1.22:t.type==='view'?0:.64),-t.s)
  aim.copy(pin);cam.worldToLocal(aim);pin.project(cam)
  validAim=aim.z<0&&Math.abs(pin.x)<.165&&Math.abs(pin.y)<.18
  const inside=aim.z<0&&Math.abs(pin.x)<.91&&Math.abs(pin.y)<.87
  marker.hidden=dist<1.65&&i!==3&&i!==6
  const forward=aim.z<0&&Math.abs(pin.x)<.91
  const horizontal=forward?pin.x:Math.sign(aim.x||1)*.83
  const vertical=forward?Math.min(.72,Math.max(-.72,pin.y)):0
  marker.style.left=(50+horizontal*49)+'%';marker.style.top=(50-vertical*47)+'%'
  marker.classList.toggle('framed',validAim&&i===3)
  $('pinIcon').textContent=inside?'◆':forward?(pin.y<0?'▼':'▲'):horizontal<0?'◀':'▶'
  $('pinDist').textContent=(i===1?t.type+' · ':'')+Math.round(dist)+' m'
  $('questGoal').textContent=book.guide(p,validAim)
  $('focusFrame').hidden=i!==3
  if(book.canUse(p,validAim)){
   
   action.hidden=false;action.textContent=(mobile?'':'E  /  ')+(i===2?['Pick up','Deliver','Return receipt'][n]:i===0&&n===3?'Return tiles':i===1?'Dip in '+book.nearbyJar(p).type:verbs[i])
  }
 }
 function after(){
  if(pending<0)return
  photos[pending]=renderer.domElement.toDataURL('image/jpeg',.94)
  try{storage.setItem('medina-shot-'+pending,photos[pending])}catch{}
  pending=-1
 }
 try{for(let j=0;j<2;j++)photos[j]=storage.getItem('medina-shot-'+j)||''}catch{}
 return {book,open,start,draw,after,get coat(){return colors[book.coat].color},
  update(p,d,use){book.update(p,d,use,validAim,n=>{pending=n;tone(815,.08,.25,true)})}}
}
