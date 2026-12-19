import {cross,onDeck,railAhead,lines as grindLines} from './crossover.js'
import {scenes,captured as capturedShot} from './nightLine.js'
import {flick} from './flick.js'
import {rollIn,skate,parkHeight,rails} from './skate.js'
import {skateTerrace} from './world.js'
import {soundtrack} from './score.js'
import {makeRider} from './rider.js'
import {center as laneCenter,racer,descend} from './descent.js'
import {raceWorld} from './world.js'
import {tour} from './raceUI.js'
import {canAscend} from './lines.js'
import {air as makeAir,pigeons} from './air.js'
import {capture} from './catch.js'
import {chain,names} from './pursuit.js'
import {gestures} from './gestures.js'
import {cinema,swifts} from './cinema.js'
import {take,cue,chapters,routeX} from './reel.js'
import {questView} from './questView.js'
import {passage} from './barriers.js'
import {compress,flex,ease} from './motion.js'
import {indexCity,nearby,chart,nearest,addMonuments,populate} from './streets.js'
import {configure} from './roam.js'
import {districts,ladders,floor,lightMix} from './world.js'
import {freeMove} from './roam.js'
import {lens} from './lens.js'
import * as T from 'three'
import {city,sky,zipLines,flags} from './world.js'
import {load,people} from './people.js'
import {hands} from './body.js'
import {run,move,roofs,line,finish,clamp,mix} from './course.js'
const $=id=>document.getElementById(id), {sin,cos,PI}=Math, mobile=matchMedia('(pointer:coarse)').matches
let sc=new T.Scene(),cam=new T.PerspectiveCamera(72,1,.038,700),ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false})
document.body.prepend(ren.domElement);sc.add(cam)
sc.fog=new T.FogExp2(0xd1c5ba,.014)
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap
let sun=new T.DirectionalLight(0xffe6c8,3.42),ambient=new T.HemisphereLight(0xcce2ff,0xffbf8b,1.68)
sc.add(sun,sun.target,ambient)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-29,right:29,top:29,bottom:-29,near:.5,far:144});sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.setScalar(mobile?1024:2048);sun.shadow.normalBias=.032;sun.shadow.bias=-.00021
const renderFilm=lens(ren)
const filmOK=ren.extensions.has('EXT_color_buffer_float')
let high=!mobile&&filmOK
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
 ren.setPixelRatio(Math.min(high?1.65:mobile?1.45:1,devicePixelRatio,Math.sqrt((high?2600000:1050000)/(innerWidth*innerHeight))))
 ren.setSize(innerWidth,innerHeight);$('quality').textContent=high?'High':'Fast'
}
resize();window.addEventListener('resize',resize)
$('quality').onclick=()=>{high=!high&&filmOK;resize();ren.shadowMap.enabled=true;ren.shadowMap.needsUpdate=true}
// Distress the live title with a sparse print mask.
{
 const plate=document.createElement('canvas'),c=plate.getContext('2d')
 plate.width=1060;plate.height=300;c.fillRect(0,0,1060,300)
 for(let i=0;i<5300;i++){
  const x=Math.random()*1060,y=Math.random()*300
  c.clearRect(x,y,.85+Math.random()**5*5,.9+Math.random()**6*2.6)
 }
 document.documentElement.style.setProperty('--ink','url('+plate.toDataURL()+')')
}
async function init(){
 const models=await load()
 const backdrop=sky(sc),dome=sc.children.at(-1),arms=hands(cam,models.hands.getObjectByName('FreerunnerHand'),models.runner.getObjectByName('Sneakers')),{chase:pursuer,people:locals,player,shadow}=people(sc,models)
 
city(sc)
const cables=zipLines(sc),wave=flags(sc)
indexCity();configure(nearby,ladders)
const monuments=addMonuments(sc,models)
function light(dusk){
 lightMix.value=+dusk
 sun.color.setHex(dusk?0xffd09c:0xffe7cd);sun.intensity=dusk?4.32:3.91
 ambient.color.setHex(dusk?0xb3d5ff:0xc1d9ff);ambient.intensity=dusk?1.89:1.69
 ambient.groundColor.setHex(dusk?0xffbb87:0xffbf8b)
 sc.fog.color.setHex(dusk?0xeab48e:0xe0d0be);sc.fog.density=dusk?.0106:.0098
 $('day').textContent=dusk?'Sunset':'Daylight'
 lastShadow=-1000
}

// Sunlit dust motes drift around the roof line.
const dustGeo=new T.BufferGeometry(),specks=new Float32Array(540)
dustGeo.setAttribute('position',new T.BufferAttribute(specks,3))
const dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xffdc98,opacity:.48,size:.017,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
dust.frustumCulled=false;sc.add(dust)
const flock=swifts(sc),project=cinema(sc),grit=makeAir(sc),perches=pigeons(sc)
let ac,master,noise,wind,hiss,muted=false
function audio(){
 if(!window.AudioContext)return
 if(ac){ac.resume();return}
 ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);master.gain.value=muted?0:.76
 noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let a=noise.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 let s=ac.createBufferSource();s.buffer=noise;s.loop=true
 wind=ac.createBiquadFilter();wind.type='lowpass';hiss=ac.createGain();hiss.gain.value=0;s.connect(wind).connect(hiss).connect(master);s.start()
}
function sound(f,l,v,n=false,delay=0){
 if(!ac||muted)return
 let t=ac.currentTime+delay,src=n?ac.createBufferSource():ac.createOscillator(),gain=ac.createGain()
 if(n){src.buffer=noise;let b=ac.createBiquadFilter();b.frequency.value=f;b.type='bandpass';src.connect(b).connect(gain)}
 else{src.frequency.setValueAtTime(f,t);src.frequency.exponentialRampToValueAtTime(f*.44,t+l);src.connect(gain)}
 gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(v,t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+l)
 gain.connect(master);src.start(t);src.stop(t+l+.02)
}
let grabScene=null,style='',p=run(),mode='intro',phase=0,air=0,slide=0,yaw=0,back=0,impact=0,hint='',until=0,clock=0,prev=0,acc=0,heartbeat=0,foot=0,steady=false
let cablesEnabled=false,drill=false,kong=false,zoom=0,lean=0,spin=0,dash=0,lastTap={},free=false,heading=0,tilt=0,drag=null,first=true,opening=0,practice=false,keys={},tap=false,best=0,frames=[]
try{best=+localStorage.getItem('medina1')||0}catch{}
const fmt=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')
const record=()=>$('best').textContent=(best?'Personal best   '+fmt(best)+'    /    ':'')+Math.round(finish)+' m   •   23 roofs   •   '+(mobile?'Auto sprint':'First person')
function say(t,len=.65){hint=t;until=p.t+len}
function event(a,v){
 if(hybrid){
  if(a==='step'&&onDeck(p)){sound(770,.12,.046,true);return}
  if(a==='lock')sound(2100,.55,.14,true)
  if(a==='mount'||a==='runOut')sound(260,.14,.23)
 }
 if(!free){
  chain(p,a);grit.burst(p,a)
  if(names[a]){

   if(['reverse','lazy','wallride','pushOff','dodge','twist','backflip','frontflip'].includes(a))sound(430,.28,.21,true)
  }
 }
 if(a==='gap'){say('CLEAN PASS',.46);sound(800,.15,.06)}
 if(a==='speed'||a==='kong'){say(a==='speed'?'SPEED VAULT':'KONG VAULT',.68);sound(520,.27,.19,true)}
 if(a==='bound'||a==='kongLeap'){sound(605,.48,.31,true);sound(145,.18,.16)}
 if(a==='stepUp'){say('WALL STEP');sound(118,.18,.26);sound(530,.21,.3,true)}
 if(a==='safety'||a==='feet'){say(a==='safety'?'STEP VAULT':'DASH VAULT');sound(480,.21,.16,true)}
 if(a==='eject'){say('BACK EJECT');sound(256,.22,.25,true)}
 if(a==='plant'){sound(144,.125,.18);sound(1200,.132,.19,true)}
 if(a==='precision'){say('PRECISION LANDING',.77);sound(932,.17,.055)}
 if(a==='jump'){p.leadFoot=Math.cos(phase)>0?1:-1;p.bend=null}
 if(a==='roll'){say('ROLL   /   SPEED KEPT');sound(385,.41,.35,true)}
 if(a==='heavy'){say('HARD LANDING');sound(81,.26,.26)}
 if(a==='kick'){say('WALL KICK');sound(110,.24,.36)}
 if(a==='return')say('BACK ON THE ROOF')
 if(a==='ride'){sound(1450,.36,.24,true);sound(320,.22,.14)}
 if(a==='dash')sound(340,.3,.26,true)
 if(a==='hang')sound(120,.28,.24)
 if(a==='jump'){sound(720,.23,.18,true);sound(142,.097,.11)}
 if(a==='step'){let r=.89+.22*Math.random();sound(116*r,.131,.13);sound((p.y< -9?510:950)*r,.116,.16,true);sound(2350*r,.159,.06,true,.047)}
 if(a==='bump'){impact=.28;say('STUMBLED');sound(99,.5,.46);sound(310,.42,.55,true)}
 if(a==='clear'){say('CLEAN');sound(810,.18,.08)}
 if(a==='land'&&v>4.1){sound(1370,.19,.09,true,.066);sound(102,.21,Math.min(.36,v*.023),false,.051)}
 if(a==='land'||a==='grab'){
 if(a==='grab')impact=.135;else compress(p,v,!!p.stick)
 sound(110,.24,.33);sound(420,.31,.39,true);sound(1100,.18,.12,true,.049)
 if(a==='grab')say('LEDGE GRAB')
 else if(p.combo&&p.combo%5===0)say(p.combo+' CLEAN LANDINGS')
 }
}
const journal=$('journal'),jobs=questView(sc,ren,say,sound,mobile),book=jobs.book
let useTask=false,feet=false,film=null,screening=false,screenAt=0,chapterIndex=0,recordTime=0,marathon=false,fullBest=0
const chapter=$('chapter')
try{
 const save=JSON.parse(localStorage.getItem('medina-reel-v1')||'{}')
 chapterIndex=clamp(save.chapter|0,0,3);recordTime=Number(save.best)||0;fullBest=Number(save.full)||0
}catch{}
function filmLabel(){
 $('filmStart').textContent=chapterIndex===3?'Replay story':chapterIndex?'Continue story':'Story mode'
}
filmLabel()
function panel(title,voice,line,goal,button,action){
 $('uncut').textContent='One take';$('uncut').onclick=()=>{chapter.close();launch(0,true,true)}
 unlock();keys={};acc=0
 $('uncut').hidden=chapterIndex<3||marathon||!(screening||film.i===0&&film.elapsed===0)
 $('actNo').textContent=marathon?'ONE TAKE    /    100 M':'The Last Reel   /   '+String(film.i+1).padStart(2,'0')+' of 03'
 $('actTitle').textContent=title;$('voice').textContent=voice;$('line').textContent=line;$('goal').textContent=goal
 $('take').textContent=button;$('take').onclick=()=>{chapter.close();prev=performance.now();action();document.activeElement.blur()}
 if(!chapter.open)chapter.showModal()
}
function launch(i,brief=true,all=false){
 marathon=all
 free=true;drill=false;mode='end';start()
 film=take(i);screening=false
 const q=film.q,loc={x:routeX,s:q.start,y:q.y}
 Object.assign(p,loc,{safe:loc})
 heading=tilt=yaw=0;keys={};feet=false;lastShadow=-1000
 $('mapbutton').hidden=true;$('filmTag').hidden=false
 $('filmTag').innerHTML='<small>THE LAST REEL   /   0'+(i+1)+'</small>'+q.title
 $('free').hidden=true
 draw(.016)
 if(marathon){
  $('filmTag').innerHTML='<small>THE LAST REEL</small>ONE TAKE'
  if(brief)panel('One take','Lina   /   Rooftop relay','“From the old studio all the way to the screen. No cuts this time. Show me how she did it.”','Finish all three missions in one run under 20 seconds. No checkpoints.'+(fullBest?' Best  ·  '+fullBest.toFixed(2)+' s':''),'Start run',toneStart)
 }else if(brief)panel(q.title,q.voice,q.line,q.goal+(mobile?' Tap to run. Tap again to jump. Swipe down to slide or roll.':''),'Start mission',toneStart)
}
function endFilm(){
 chapter.close();film=null;screening=false;$('filmTag').hidden=true;$('free').hidden=false;keys={};$('home').click()
}
chapter.oncancel=e=>{e.preventDefault();endFilm()}
$('leaveFilm').onclick=endFilm
$('filmStart').onclick=()=>launch(chapterIndex%3)
function runFilm(d){
 film.update(p,d)
 if(marathon&&film.i===0&&!film.started){p.t=0;p.last=0}
 if(marathon&&p.t>20)film.fail='Out of time'
 if(marathon&&film.done&&!film.fail&&film.i<2){film=take(film.i+1);toneStart();return}
 const {i,q,elapsed,fail,done}=film
 if(fail){
  sound(98,.61,.21)
  panel(fail,'Try again',q.goal,'Your previous missions are saved.','Retry mission',()=>launch(marathon?0:i,false,marathon))
 }else if(done){
  chapterIndex=Math.max(chapterIndex,i+1)
  if(marathon)fullBest=Math.min(fullBest||Infinity,p.t)
  else if(i===2)recordTime=Math.min(recordTime||Infinity,elapsed)
  try{localStorage.setItem('medina-reel-v1',JSON.stringify({chapter:chapterIndex,best:recordTime,full:fullBest}))}catch{}
  filmLabel();toneStart()
  if(i<2){
   panel(i?'The reel is safe':'Film collected',i?'Idris':'Nour',i?'“You made that drop just like she did. Lina’s on the roof beyond the laundry. Hurry!”':'“Look at the writing on the lid. That’s Mum’s name, but who was behind the camera?”',q.title+'  ·  '+elapsed.toFixed(2)+' s','Next mission',()=>launch(i+1))
  }else{
   screening=true;screenAt=clock;keys={};unlock();$('filmTag').hidden=true;$('hud').hidden=$('pause').hidden=true
   for(let j=0;j<8;j++)sound([392,440,523,659,587,523,440,392][j],.78,.09,false,j*.42)
  }
 }
}
function unlock(){
 touch.clear();captured=false
 if(document.pointerLockElement)document.exitPointerLock()
 drag=null;feet=tap=kong=useTask=false;spin=dash=0
}
function menu(t,u,desc,b){
 unlock()
 for(const id of ['questBtn','questTrack','questToast','questPin','focusFrame','useTask'])$(id).hidden=true
 $('mapbutton').hidden=true;$('setup').hidden=$('help').hidden=false;$('free').textContent=free?'Escape mode':'Open world';$('hud').hidden=true;$('menu').hidden=false;$('pause').hidden=true;$('day').hidden=$('steady').hidden=$('quality').hidden=$('audio').hidden=false
 $('title').textContent=t;$('subtitle').textContent=u;$('story').textContent=desc;$('go').innerHTML=b+'<span>→</span>';record()
}
const boardKeys={KeyX:'flip',KeyZ:'heel',KeyF:'shove'}
let hybrid=false,swap=false
const railsGroup=new T.Group()
sc.add(railsGroup)
for(const l of grindLines){
 const part=(w,h,d,y,s,color)=>{
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,metalness:.25,roughness:.31}))
  m.position.set(l.x,y,-s);m.castShadow=true;railsGroup.add(m)
 }
 part(.12,.075,l.b-l.a,l.y-.038,(l.a+l.b)/2,0xffbb39)
 for(const s of [l.a+.23,(l.a+l.b)/2,l.b-.23])part(.08,.26,.08,l.y-.19,s,0x144c4c)
}
let boardTrick='',skating=false,third=false,music=true,track=null,trick='',marker=null,highScore=0,openingShot=0,follow=0
const plaza=new T.Scene(),rider=makeRider(models.runner)
sc.add(rider.carrier.root)
$('cross').onclick=()=>{
 hybrid=true;first=false;free=drill=false;mode='end';setView(true);start()
 if(!track&&ac)track=soundtrack(ac,master,noise)
}
plaza.fog=sc.fog;sc.add(rider.root)
let readyPark=false
try{highScore=Number(localStorage.getItem('medina-skate-best'))||0}catch{}
function setView(value){
 third=value
 for(const id of ['view6','pauseCam'])$(id).textContent=third?'Third person':'First person'
}
function toggleView(){setView(!third)}
$('view6').onclick=$('pauseCam').onclick=toggleView
$('track6').onclick=()=>{music=!music;$('track6').textContent=music?'On':'Off'}
function dropPin(){
 if(!p.ground||p.bail)return
 marker={x:p.x,s:p.s,angle:p.angle,v:p.v}
 p.pinAt=p.t;toneStart()
}
let filming=false,cut=0
const filmKey='medina-night-line-1'
try{cut=clamp(Number(localStorage.getItem(filmKey))|0,0,3)}catch{}
let golden=cut===3
rider.gold(golden)
function slate(){
 const [title,voice,line,goal]=scenes[cut]
 keys={};touch.clear();tap=false;trick='';acc=0
 $('actNo').textContent='Night Line   /   '+(cut===3?'Credits':(cut+1)+' of 3')
 $('actTitle').textContent=title;$('voice').textContent=voice
 $('line').textContent=line;$('goal').textContent=goal
 $('take').textContent=cut===3?'Replay':cut===0?'Start story':'Continue'
 $('uncut').hidden=false;$('uncut').textContent='Free skate'
 function resume(story){
  chapter.close();filming=story
  if(story&&cut===3)cut=0
  marker=null;session(true)
  document.activeElement.blur()
 }
 $('take').onclick=()=>resume(true)
 $('uncut').onclick=()=>resume(false)
 chapter.showModal()
}
let stick={}
function session(reset=false){
 stick={}
 if(!readyPark){skateTerrace(plaza,parkHeight,rails);readyPark=true}
 switchScene(plaza)
 if(!reset){setView(true);marker=null}
 skating=true;free=first=drill=false;race=null;keys={};mode='end'
 start()
 p=rollIn(marker);follow=p.angle;trick='';openingShot=reset?0:2.18
 $('comboN').textContent=''
 $('hud').classList.add('skate6');$('threat').hidden=true
 $('hud').hidden=!!openingShot;$('fly6').hidden=!openingShot
 $('fly6').classList.toggle('move6',!!openingShot)
 $('clock').firstChild.textContent='Session'
 $('pace').firstChild.textContent='km/h'
 $('split5').hidden=false
 lastShadow=-1000
 if(!track&&ac)track=soundtrack(ac,master,noise)
}
$('skate6').onclick=()=>{filming=false;session()}
$('pin6').onclick=()=>{dropPin();breakMenu.close()}
function wheels(k,d){
 let pad
 try{pad=navigator.getGamepads?.()?.[0]}catch{/* Embedded browsers may disable controllers. */}
 const mapped=pad?.mapping==='standard'&&pad.axes.length>=4&&pad.buttons.length>=2
 const axis=mapped?pad.axes[0]:0
 const dir=k.dir||(Math.abs(axis)>.14?axis:0)
 const stroke=mapped?flick(stick,pad.axes[2],pad.axes[3],p.t):''
 const push=keys.KeyW||keys.ArrowUp||touch.forward>.3||(mapped&&pad.buttons[0].pressed)
 const brake=k.duck||touch.forward<-.3||(mapped&&pad.buttons[1].pressed)
 const load=touch.load||keys.ShiftLeft||keys.ShiftRight||(mapped&&stick.loaded)
 const boardTrick=trick||stroke||(k.jump?'ollie':'')
 trick=''
 p.pushing=!!push&&!brake&&!load&&p.v<10
 skate(p,{dir,brake,push,load,trick:boardTrick},d,a=>{
  if(a==='pop'){sound(161,.095,.32);sound(2160,.16,.17,true)}
  if(a==='landed'){
   if(filming&&capturedShot(cut,p)){
    cut++
    if(cut===3){golden=true;rider.gold(true)}
    try{if(!golden||cut===3)localStorage.setItem(filmKey,String(cut))}catch{}
    toneStart();slate()
   }
   sound(114,.16,.36);sound(1650,.18,.19,true)
   if(p.score>highScore){highScore=p.score;try{localStorage.setItem('medina-skate-best',highScore)}catch{}}
  }
  if(a==='lock'){sound(730,.16,.16);sound(2500,.41,.22,true)}
  if(a==='crash'){sound(97,.55,.51);sound(891,.43,.43,true)}
  if(a==='turn')sound(630,.21,.14,true)
 })
 if(p.t>foot&&(p.ground||p.rail)&&p.v>1){
  foot=p.t+(p.rail?.069:.22)
  sound(p.rail?2330:645,p.rail?.115:.215,p.rail?.149:.069,true)
 }
}
function skateHud(){
 const balance=$('balance6')
 balance.hidden=!p.rail
 if(p.rail)balance.firstChild.style.left=(50+48*p.tilt)+'%'
 $('timer').textContent=p.score
 $('speed').textContent=Math.round(p.v*3.6)
 $('sector').textContent='Best  '+highScore
 $('split5').textContent=filming&&cut<3?scenes[cut][4]+(cut===2?'  '+p.chain+'/3':''):p.tricks.size+' / 10 tricks'
 $('bar').style.width=p.tricks.size*10+'%'
 const active=p.t-p.last<2.6&&p.line.length&&!p.bail
 $('combo').hidden=!active
 if(active){
  $('comboName').textContent=p.line[0]+'  +'+p.line[1]
  $('comboN').hidden=p.chain<2;$('comboN').textContent='×'+p.chain
 }
 const cue=p.bail?'BAIL':p.rail?Math.abs(p.tilt)>.56?(p.tilt>0?'←  BALANCE':'BALANCE  →'):p.rail.id==='slide'?'BOARDSLIDE':'50-50 GRIND':
  p.charge>.12?'POP  '+Math.round(p.charge*100)+'%':p.t-p.pinAt<1?'MARKER SET':p.t<3.1?(mobile?'LEFT THUMB UP  ·  PUSH':'W  PUSH   ·   SPACE  OLLIE'):p.t<6.5&&!active?(mobile?'RIGHT THUMB  ↓ ↑  OLLIE':'DRAG  ↓ ↑  TO POP'):''
 $('hint').hidden=!cue;$('hint').firstChild.textContent=cue
}
function skateCam(d){
 follow+=Math.atan2(sin(p.angle-follow),cos(p.angle-follow))*(1-Math.exp(-d*7.8))
 const ca=cos(follow),sa=sin(follow)
 const u=ease(openingShot/2.18),dist=third?3.92+zoom*.034:0
 const shift=third?1.16+.18*p.carve:0
 const X=p.x-sa*dist+ca*shift,S=p.s-ca*dist-sa*shift
 const height=third?Math.max(p.y+2.17+air*.42,parkHeight(clamp(X,-20,20),clamp(S,-35,35))+.63):p.y+1.58-.26*p.pump
 cam.position.set(mix(X,10,u),mix(height,14,u),mix(-S,26,u))
 cam.rotation.set(-.292-.42*u+.11*p.pitch-.105*air,-follow+.23*Number(third)+.32*u,steady?0:-p.carve*.047,'YXZ')
 cam.fov=(cam.aspect<1?82:third?60:75)+zoom*.65
 if(chapter.open){
  const angle=p.angle+.6+.18*sin(clock*.46)
  cam.position.set(p.x+sin(angle)*2.6,p.y+1.22,-p.s-cos(angle)*2.6)
  cam.lookAt(p.x,p.y+(cam.aspect<1?.8:1.06),-p.s);cam.fov=cam.aspect<1?58:42
 }
 rider.pose(p,!third&&!chapter.open)
}
function chaseCamera(lift){
 const angle=yaw-back*PI,sa=sin(angle),ca=cos(angle)
 let dist=3.34
 if(free){
  for(let z=.35;z<3.4;z+=.19){
   const x=p.x-z*sa,s=p.s-z*ca,h=p.y+1.33+z*.26
   if(nearby(x,s).some(q=>q.top>h&&q.bottom<h&&Math.abs(x-q.x)<q.w+.12&&Math.abs(s-q.s)<q.d+.12)){
    dist=Math.max(.17,z-.26);break
   }
  }
 }else{
  const r=race?race.stages[p.i]:roofs[p.i],z=p.s-r.c
  if(z>0&&z<4.2&&(r.kind==='s'||r.kind==='low'||r.kind==='room'&&!p.pop||r.kind==='g'))dist=Math.max(.24,z-.56)
 }
 cam.position.set(p.x-sa*dist+ca*.39*dist/3.34,p.y+1.43+dist*.265-.39*slide-.26*lift,-p.s+ca*dist+sa*.39*dist/3.34)
 cam.rotation.set(-.264+tilt*.6-.064*air,-angle-.043,steady?0:-lean*.005,'YXZ')
 cam.fov=(cam.aspect<1?87:66)+zoom*.48
 return dist>.8
}

const downhill=new T.Scene()
// The best run leaves a short ribbon visible just ahead at race pace.
// Sampling by elapsed time makes the ghost independent of the frame rate.
const ghostPoints=new T.BufferAttribute(new Float32Array(18*3),3).setUsage(T.DynamicDrawUsage)
const ghostGeometry=new T.BufferGeometry()
ghostGeometry.setAttribute('position',ghostPoints)
const ghost=new T.Points(ghostGeometry,new T.PointsMaterial({color:0x5cffde,size:.085,transparent:true,opacity:.84,depthWrite:false}))
ghost.frustumCulled=false;downhill.add(ghost)
downhill.fog=sc.fog
let race=null,courseGroup=null,courseKey='',display=sc
const circuits=tour(mobile,beginDescent,()=>$('home').click())
function switchScene(dest){
 if(display===dest)return
 display=dest;display.add(cam,dome,sun,sun.target,ambient,dust,player.root,rider.root);lastShadow=-1000
}
function beginDescent(route,strict,stage){
 const id=route.key+':'+route.skate
 if(courseKey!==id){
  if(courseGroup){
   downhill.remove(courseGroup)
   courseGroup.traverse(o=>o.geometry?.dispose())
  }
  courseKey=id;courseGroup=raceWorld(route);downhill.add(courseGroup)
 }
 if(route.skate&&!race?.skate)setView(true)
 boardTrick=''
 switchScene(downhill)
 first=false;free=drill=false;mode='end';keys={};race=route
 start()
 if(route.skate&&!track&&ac)track=soundtrack(ac,master,noise)
 opening=0;lastShadow=-1000;p=racer(route,strict,stage)
 $('threat').hidden=true;$('split5').hidden=false;$('hud').classList.add('racing')
 $('clock').firstChild.textContent='Run time'
 circuits.hud(p);toneStart()
}
function start(restart=false){
 if(free||skating||race)hybrid=false
 swap=false
 $('hint').hidden=true;$('hint').firstChild.textContent=''
 grabScene=null;style='';$('captureFade').hidden=true;$('combo').hidden=true
 audio()
 if(mode!=='pause')book.select(-1)
 if(!free&&first&&mode!=='pause'){first=false;
 opening=4.5
 if(!track&&ac)track=soundtrack(ac,master,noise)
 sound(260,.55,.12);sound(170,.67,.25,false,.16);sound(720,.25,.19,true,.54);sound(190,.62,.27,false,.88)
 }else if(mode!=='pause')opening=0
 if(mode!=='pause'){
 let idx=restart===true?Math.max(0,p.i-1):0
 practice=idx>0
 p=run();if(hybrid)p.v=7;frames=[];heading=tilt=0
 lastTap={};spin=dash=zoom=lean=0;kong=false;
 if(free){
 const loc=drill?{x:roofs[1].x,s:roofs[1].a+.6,y:roofs[1].y}:{x:0,s:0,y:0}
 Object.assign(p,loc,{v:0,ds:0,wallTime:0,save:0,safe:loc})
 }
 if(practice){let r=roofs[idx];Object.assign(p,{i:idx,s:r.a+.42,y:r.y,x:r.mark,done:idx-1,v:6.7})}
 $('practice').hidden=true;back=yaw=air=slide=phase=until=impact=foot=heartbeat=0
 sound(90,.31,.37);sound(95,.21,.16,false,.19)
 }
 $('menu').classList.remove('launch')
 mode='play';$('hud').classList.toggle('escape',!free);$('mapbutton').hidden=!free;$('setup').hidden=$('help').hidden=true
 $('threat').hidden=free;touch.clear()
 $('menu').hidden=true;$('hud').hidden=$('pause').hidden=false;$('day').hidden=$('steady').hidden=$('audio').hidden=$('quality').hidden=true
 acc=0;prev=performance.now();tap=false;document.activeElement.blur()
}
function pause(){
 if(screening||chapter.open)return
 if(race||skating||third||hybrid){if(mode==='play')mobilePause();return}
 if(mobile&&mode==='play'){mobilePause();return}
 if(mode==='play'){
 if(film){panel('Paused',film.q.title,film.q.goal,'R retries this mission.','Resume',()=>{});return}
 mode='pause';keys={};menu('PAUSED','CATCH YOUR BREATH',free?'Explore at your own pace. Press J to choose a side quest or change jackets.':fmt(p.t)+'   /   Roof '+(p.i+1)+' of 23. Press R for a fresh run.','Resume')
 }else if(mode==='pause')start()
}
function caught(){
 mode='capture';unlock();keys={}
 $('hud').hidden=$('pause').hidden=true
 $('captureFade').hidden=false
 grabScene=capture(p,cam,steady,sound)
 sound(520,.41,.23,true);sound(146,.17,.28,false,.16)
}
function finishRun(){
 $('captureFade').hidden=true
 $('combo').hidden=true
 mode='end';keys={};$('practice').hidden=p.win||p.i<2;$('practice').textContent='Practice roof '+p.i
 if(p.win){
 let pb=!hybrid&&!practice&&(!best||p.t<best)
 if(pb){best=p.t;try{localStorage.setItem('medina1',best)}catch{}}
 menu('FREE',practice?'PRACTICE COMPLETE':pb?'NEW BEST   /   '+fmt(p.t):'ESCAPED   /   '+fmt(p.t),'You slip through the turquoise door and bolt it behind you. Best streak of '+p.best+' roofs. Longest move chain of '+(p.longest||0)+'.','Run again')
 for(let i=0;i<4;i++)sound([390,490,585,780][i],.85,.14,false,i*.13)
 }else{
 let caught=p.loss==='Caught'
 menu(caught?'CAUGHT':'FALLEN','ROOF '+(p.i+1)+'   /   23',Math.round(p.s)+' m in '+fmt(p.t)+'. '+(caught?'He caught up. '+(p.longest?'Best chain of '+p.longest+'. ':'')+(mobile?'Tap to vault and swipe down to roll.':'Hold W to sprint. Tap Space to vault or jump.'):'Follow the green tiles and jump just before the edge.'),'Retry')
 sound(98,.87,.43);sound(187,.7,.29,true)
 }
}
const citymap=$('districts')
function showJournal(){
 if(journal.open){journal.close();return}
 if(film||!free||mode!=='play')return
 if(citymap.open)citymap.close()
 keys={};unlock();if(hiss)hiss.gain.setTargetAtTime(0,ac.currentTime,.06)
 touch.clear();jobs.open()
}
function beginTask(retry=false){
 const i=jobs.start(retry)
 if(i===undefined)return
 const q=districts[i]
 const offset=[-13,-13,-13,-13,-10,-13]
 const loc=q?{x:q.x,s:q.s+offset[i],y:floor+.02}:{x:0,s:0,y:0}
 p=Object.assign(run(),loc,{t:p.t,ds:0,v:0,wallTime:0,safe:loc,save:0})
 heading=i===5?Math.PI:0;tilt=i===6?0:.13
 yaw=heading;drill=false;air=slide=impact=zoom=lean=until=acc=0;lastShadow=-1000
 keys={};tap=kong=useTask=false;spin=dash=0;prev=performance.now()
 toneStart()
}
function toneStart(){sound(480,.23,.085);sound(650,.3,.09,false,.1)}
journal.onclose=()=>{prev=performance.now();document.activeElement.blur()}
$('accept').onclick=()=>beginTask()
$('mapJobs').onclick=showJournal
$('questBtn').onclick=showJournal
$('jobs').onclick=()=>{free=true;drill=false;mode='end';start();showJournal()}
$('useTask').onclick=()=>{useTask=true;document.activeElement.blur()}
function showMap(){
 if(citymap.open){citymap.close();return}
 if(film||!free||mode!=='play')return
 unlock();if(hiss)hiss.gain.setTargetAtTime(0,ac.currentTime,.06);keys={};drag=null;touch.clear();chart(p,heading,true,book.target(p));$('stopWarning').hidden=book.active<0;citymap.showModal()
}
citymap.onclose=()=>{prev=performance.now()}
$('backmap').onclick=()=>citymap.close()
$('mapbutton').onclick=showMap
for(let q of [{name:'Rooftop start'},{name:'Cinema lane',x:routeX,film:true},...districts,{name:'Vault practice',drill:true}]){
 let b=document.createElement('button');b.textContent=q.name;$('locations').appendChild(b)
 b.onclick=()=>{
  citymap.close();book.select(-1);let t=p.t
  drill=!!q.drill;let loc=q.film?{x:routeX,s:0,y:.45}:q.drill?{x:roofs[1].x,s:roofs[1].a+.6,y:roofs[1].y}:q.x?{x:q.x,s:q.s-13,y:floor+.02}:{x:0,s:0,y:0}
  p=Object.assign(run(),loc,{t,ds:0,v:0,wallTime:0,safe:loc,save:0})
  tilt=q.drill||q.film?0:.14;heading=yaw=air=slide=impact=zoom=lean=0;lastShadow=-1000;say(q.name.toUpperCase(),1)
 }
}
$('transit').onclick=()=>{
 cablesEnabled=!cablesEnabled
 $('transit').textContent=cablesEnabled?'Enabled':'Off'
}
$('setup').onclick=()=>$('settings').showModal()
$('done').onclick=()=>$('settings').close()
$('help').onclick=()=>$('guide').showModal()
$('close').onclick=()=>$('guide').close()
$('free').onclick=()=>{drill=false;free=!free;mode='end';start();if(free)say(mobile?'LEFT DRAG TO MOVE   /   RIGHT DRAG TO LOOK':'M   /   CITY MAP      •      SHIFT   /   SPRINT      •      CLICK TO LOOK',2.3)}
// A click captures the mouse. Drag, arrows and touch also work without lock.
let captured=false
addEventListener('pointerdown',e=>{
 if(mobile||chapter.open||screening||citymap.open||journal.open||document.pointerLockElement)return
 if(free&&mode==='play'&&!e.target.closest('button'))drag={id:e.pointerId,x:e.clientX,y:e.clientY}
})
addEventListener('pointermove',e=>{
 if(free&&mode==='play'&&document.pointerLockElement){
   heading+=clamp(e.movementX,-240,240)*.0026
   tilt=clamp(tilt-e.movementY*.0024,-1.03,1.29);return
 }
 if(!drag||drag.id!==e.pointerId||!free||mode!=='play')return
 heading+=(e.clientX-drag.x)*.005;tilt=clamp(tilt-(e.clientY-drag.y)*.004,-1.03,1.29)
 drag.moved=true;drag.x=e.clientX;drag.y=e.clientY
})
addEventListener('pointerup',e=>{
 if(e.pointerId!==drag?.id)return
 if(!drag.moved&&e.pointerType==='mouse'&&free&&mode==='play'&&!citymap.open){
   try{ren.domElement.requestPointerLock?.()?.catch(()=>say('DRAG TO LOOK'))}catch{}
 }
 drag=null
})
document.addEventListener('pointerlockchange',()=>{
 if(captured&&!document.pointerLockElement&&mode==='play'&&!citymap.open)pause()
 captured=!!document.pointerLockElement
})
$('home').onclick=()=>{
 if(skating||race?.skate||hybrid)setView(false)
 hybrid=swap=false
 $('balance6').hidden=true
 skating=false;openingShot=0;$('fly6').hidden=true;$('hud').classList.remove('skate6');$('pace').firstChild.textContent='Speed · km/h'
 track?.(false,0)
 race=null;switchScene(sc);$('hud').classList.remove('racing');$('split5').hidden=true
 p=run();prev=0
 
 for(const id of ['questBtn','questTrack','questToast','questPin','focusFrame','useTask','mapbutton'])$(id).hidden=true
 if(hiss)hiss.gain.setTargetAtTime(0,ac.currentTime,.06)
 $('alarm').style.opacity='0'
 grabScene=null;$('captureFade').hidden=$('combo').hidden=true;unlock();keys={};mode='intro';film=null;screening=false;$('filmTag').hidden=true;$('free').hidden=false
 $('hud').hidden=$('pause').hidden=$('questBtn').hidden=true;$('menu').hidden=false
 $('setup').hidden=$('help').hidden=false;free=practice=drill=false;first=true;opening=0
 $('title').textContent='MEDINA';$('subtitle').textContent='ROOFTOP ESCAPE'
 $('go').textContent='Start escape';$('free').textContent='Open world';$('practice').hidden=true
 $('menu').classList.add('launch')
}
$('practice').onclick=()=>start(true)
$('steady').onclick=()=>{steady=!steady;$('steady').textContent=steady?'Steady cam':'Head bob'}
$('go').onclick=()=>start();$('pause').onclick=pause
$('audio').onclick=()=>{muted=!muted;$('audio').textContent=muted?'Sound off':'Sound on';if(master)master.gain.value=muted?0:.76}
addEventListener('keydown',e=>{
 if(mode==='capture'){
  if(e.code==='KeyR'){mode='end';start()}
  else if(e.code==='Space'||e.code==='Escape')finishRun()
  return
 }
 if($('tour').open)return
 if($('result').open){
  if(e.code==='KeyR'&&!e.repeat)circuits.retry()
  return
 }
 if(breakMenu.open){if((race||skating)&&e.code==='KeyR'&&!e.repeat)$('tryAgain').click();return}
 if(chapter.open||screening){
  if(skating)return
  if(chapter.open&&e.code==='KeyR'&&!e.repeat){chapter.close();launch(marathon?0:film.i,false,marathon)}
  if(!chapter.open&&e.code==='Escape')endFilm()
  return
 }
 if($('guide').open||$('settings').open||((e.code==='Space'||e.code==='Enter')&&e.target.tagName==='BUTTON'))return
 if(!skating&&!hybrid&&e.code==='KeyJ'&&!e.repeat){showJournal();return}
 if(journal.open)return
 if(!skating&&e.code==='KeyM'&&!e.repeat){showMap();return}
 if(citymap.open)return
 let c=e.code;if(c==='Space'||c.startsWith('Arrow'))e.preventDefault()
 if(e.repeat)return
 if(hybrid&&mode==='play'){
  if(c==='KeyH'){swap=true;return}
  const deck={KeyJ:'kickflip',KeyK:'heelflip',KeyU:'shove'}[c]
  if(deck&&!p.onFoot){style=deck;return}
 }
 if(p.board&&mode==='play'&&boardKeys[c]){
  boardTrick=boardKeys[c];tap=true;return
 }
 if(c==='KeyY'&&mode==='play'){toggleView();return}
 if(skating&&mode==='play'){
  if(c==='KeyR'){session(true);return}
  if(c==='KeyM'){dropPin();return}
  const chosen={...boardKeys,KeyT:'tre',KeyG:'grab',KeyB:'spin'}[c]
  if(chosen){trick=chosen;return}
 }
 if(c==='KeyR'&&race){circuits.retry();return}
 if(c==='KeyR'&&film){launch(marathon?0:film.i,false,marathon);return}
 if(c==='KeyG'&&mode==='play'&&free)feet=true
 if(!skating&&!race&&!free&&mode==='play'&&opening<=0){
  const chosen={KeyG:'feet',KeyE:'reverse',KeyT:'twist',KeyF:'frontflip',KeyB:'backflip'}[c]
  if(chosen)style=chosen
  if(c==='KeyA'||c==='KeyD'){
   if(p.t-(lastTap[c]??-2)<.216)dash=c==='KeyA'?-1:1
   lastTap[c]=p.t
  }
 }
 if(c==='KeyR'&&mode==='play'&&free&&book.active>=0){beginTask(true);return}
 if(c==='KeyE'&&mode==='play'&&free&&book.active>=0)useTask=true
 if(!skating&&c==='KeyX'&&mode==='play')kong=true
 if(mode==='play'&&free){
  if(c==='KeyF'||c==='KeyB')spin=c==='KeyF'?1:-1
  if(c==='KeyQ')heading+=Math.PI
  if(c==='KeyA'||c==='KeyD'){if(p.t-(lastTap[c]??-3)<.228&&p.t>=lastTap[c])dash=c==='KeyA'?-1:1;lastTap[c]=p.t}
 }
 keys[c]=true
 if(c==='KeyL')light(!lightMix.value)
 else if(c==='KeyR'){mode='end';start()}
 else if(c==='KeyC')$('steady').onclick()
 else if(c==='Escape'||c==='KeyP'){e.preventDefault();pause()}
 else if(mode!=='play'&&['Space','Enter','KeyW','ArrowUp'].includes(c))start()
 else if(c==='Space')tap=true
})
addEventListener('keyup',e=>keys[e.code]=false)
addEventListener('pointerdown',e=>{
 if(mode==='capture'&&p.capture?.time>.62){e.preventDefault();finishRun()}
})
addEventListener('blur',()=>{keys={};if(mode==='play'&&!citymap.open&&!journal.open)pause()})
const breakMenu=$('breakMenu')
function mobilePause(){
 if(breakMenu.open||screening||chapter.open||citymap.open||journal.open||mode!=='play')return
 const explore=free&&!film
 const running=touch.started
 touch.clear();touch.started=running
 keys={};stick={};trick='';tap=kong=useTask=false;acc=0
 if(hiss)hiss.gain.setTargetAtTime(0,ac.currentTime,.06)
 $('findMap').hidden=$('findJobs').hidden=!explore
 $('fingerGuide').textContent=race?(mobile?'Drag to steer. Tap to jump or vault. Swipe down to brake and slide.':'Steer with A / D. Hold S to brake and slide. Space jumps or vaults.') :explore?'Drag on the left to move and on the right to look. Tap to jump or interact. Swipe down on the right to slide.':'Drag sideways to steer. Tap or swipe up to jump. Swipe down to slide or roll.'
 $('pin6').hidden=!skating
 $('pauseCam').textContent=third?'Third person':'First person'
 if(hybrid)$('fingerGuide').textContent=mobile?'Two fingers switch board and feet. Swipe up for tricks. Tap at a rail to grind, tap again to pop. Tap at walls to vault or run.':'H switches board and feet. J / K / U do tricks. Space grinds, jumps or vaults. F / B tuck. Y changes view.'
 if(p.board)$('fingerGuide').textContent=mobile?'Drag to carve. Tap to ollie or grind. Swipe up or diagonally for tricks, down to slide.':'A / D carve. Space ollies or grinds. X / Z flip, F shoves. S slides.'
 if(skating)$('fingerGuide').textContent=mobile?'Left thumb steers, up pushes and down brakes. Right thumb pulls down then flicks up to ollie or diagonally to flip. Tap for a quick ollie.':'A / D carve, W push, S brake, Space ollie. X kickflip, Z heelflip, F shove-it, T 360 flip, G grab, B spin. M pins a return point. R returns.'
 $('tryAgain').textContent=skating?'Return to marker':film?'Retry mission':book.active>=0?'Retry quest':free?'Restart':'Retry'
 track?.(false,0);breakMenu.showModal()
}
const touch=gestures({
 chaseBoard:()=>hybrid,swap:()=>{swap=true},
 skating:()=>skating,playTrick:name=>{trick=name},
 chase:()=>!skating&&!free&&!race,canPlay:()=>(mobile||skating)&&mode==='play'&&!screening&&!chapter.open&&!citymap.open&&!journal.open&&!breakMenu.open,
 roam:()=>free&&!film,airborne:()=>!p.ground,
 look:(dx,dy)=>{heading+=dx;tilt=clamp(tilt-dy,-1.03,1.29)},
 jump:(swipe,angle)=>{
  const move=!swipe?'ollie':angle>0?'shove':angle<0?'heel':'flip'
  if(hybrid&&swipe&&!p.onFoot&&!p.trick&&!p.ride&&!p.grab){
   style=angle>0?'shove':angle<0?'heelflip':'kickflip';return
  }
  if(p.board&&swipe)boardTrick=move
  if(skating){trick=move;return}
  if(!free&&!race&&swipe&&opening<=0&&!p.ride&&!p.grab){
   if(roofs[p.i].kind==='vault'&&p.s<roofs[p.i].c){
    if(!angle)kong=true
    else style=angle>0?'feet':'reverse'
   }else style=angle===1?'twist':angle===-1?'backflip':'frontflip'
   return
  }
  if(film&&!touch.started){touch.started=true;return}
  if(free&&!film&&!swipe){
   if(!$('useTask').hidden){useTask=true;return}
   if(p.rung||p.near){touch.climb=true;return}
  }
  tap=true
 },
 menu:mobilePause
})
breakMenu.onclose=()=>{prev=performance.now();document.activeElement.blur()}
$('backIn').onclick=()=>breakMenu.close()
$('findMap').onclick=()=>{breakMenu.close();showMap()}
$('findJobs').onclick=()=>{breakMenu.close();showJournal()}
$('backHome').onclick=()=>{breakMenu.close();endFilm()}
$('tryAgain').onclick=()=>{
 breakMenu.close()
 if(skating)session(true)
 else if(race)circuits.retry()
 else if(film)launch(marathon?0:film.i,false,marathon)
 else if(book.active>=0)beginTask(true)
 else{mode='end';start()}
}
function physics(d){
 touch.tick(d)
 const dir=mobile?touch.side:+(!!(keys.KeyD||keys.ArrowRight))-+(!!(keys.KeyA||keys.ArrowLeft))
 let k={dir,dash,style,watch:keys.KeyQ||touch.watch,precision:keys.KeyZ,kong,fast:mobile||keys.KeyW||keys.ArrowUp,duck:keys.KeyS||keys.ArrowDown||touch.brace>0,jump:tap}
 tap=kong=false;let last=p.duck
 if(skating){wheels(k,d);return}
 if(race){
  descend(p,{dir,trick:boardTrick,jump:k.jump,slide:k.duck,brake:mobile?touch.brace>.54:k.duck},d,(a,v)=>{
   if(p.board&&a==='step')return
   if(a==='grind'){sound(1830,.43,.18,true);return}
   if(a==='seal'){sound(845,.17,.11);sound(1270,.22,.08,false,.05)}
   else if(a==='finish'){toneStart();sound(970,.44,.11,false,.2)}
   else event(a,v)
  })
  boardTrick=''
  if(p.duck&&!last)sound(1750,.36,.17,true)
  phase+=p.ground?PI*p.v*d/2.09:1.4*d
  if(p.t>=p.trace.length/30)p.trace.push([Math.round(p.x*100),Math.round(p.y*100),Math.round(p.s*100)])
  if(p.win||p.loss){
   track?.(false,0)
   mode='end';keys={};unlock();$('pause').hidden=$('hud').hidden=true
   if(hiss)hiss.gain.setTargetAtTime(0,ac.currentTime,.09)
   circuits.finish(p)
  }
  return
 }
 if(free){
  heading+=((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*2.36*d
  tilt=clamp(tilt+((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0))*1.73*d,-1.03,1.29)
  freeMove(p,{feet,cablesEnabled,spin,dash,kong:k.kong,precision:keys.KeyZ,catchEdge:keys.KeyV,yaw:heading,dir:mobile?touch.side:(keys.KeyD?1:0)-(keys.KeyA?1:0),jump:k.jump,forward:mobile?(film?Number(touch.started):touch.forward):(keys.KeyW?1:0)-(keys.KeyS?1:0),
   fast:mobile||keys.ShiftLeft||keys.ShiftRight,duck:keys.ControlLeft||keys.ControlRight||touch.brace>0,climb:keys.KeyE||touch.climb},d,event);dash=spin=0
  if(!p.ladder&&!p.rung&&!p.near)touch.climb=false
  feet=false;if(film)runFilm(d);else jobs.update(p,d,useTask);useTask=false
 }else{
  if(hybrid)cross(p,{...k,switch:swap},d,event)
  else move(p,k,d,event)
  swap=false;dash=0;style=''
 }
 if(!last&&p.duck)sound(1750,.49,.19,true)
 phase+=p.ladder?p.v*2.6*d:p.ground?PI*p.v*d/(free?1.47+.09*p.v:2.36):1.4*d
 if(free)return
 if(p.t>foot){foot=p.t+.315;sound(157,.17,1.1/(p.lead+3));sound(620,.12,.85/(p.lead+3),true)}
 if(p.t>heartbeat&&p.lead<8){heartbeat=p.t+.58;sound(83,.22,.33);sound(72,.17,.2,false,.16)}
 if(!frames.length||p.s-frames.at(-1).s>.16)frames.push({s:p.s,x:p.x,y:p.y,air:+!p.ground,duck:p.duck?.91:0,lean:(p.wall||0)*.18,vault:p.trick?.lift||0})
 if(frames.length>230)frames.shift()
 if(p.loss==='Caught')caught()
 else if(p.loss||p.win)finishRun()
}
function escapeCue(r,gap,block){
 const key=mobile?'TAP':'SPACE',slide=mobile?'SWIPE DOWN':'S'
 if(opening>0)return ''
 if(back>.35)return mobile?'RELEASE TO SPRINT':'RELEASE Q'
 if(p.ride)return key+'  ·  KICK'
 if(hybrid&&p.grinding)return (mobile?'TAP':'SPACE')+'  ·  POP OUT'
 if(hybrid&&railAhead(p))return (mobile?'TAP':'SPACE')+'  ·  GRIND'
 if(p.grab)return key+'  ·  PULL UP'
 if(p.trick){
  const a=p.trick
  return !a.link&&!a.lazy&&!a.reverse&&!a.safety&&a.late<=.73&&a.time<a.enter+a.across?key+' AGAIN  ·  LEAP':''
 }
 if(p.pop)return p.pop.bound||p.pop.time<p.pop.approach+.22?'':key+'  ·  DIVE ROLL'
 if(p.hit)return 'STUMBLED'
 const n=roofs[p.i+1]
 if(!n)return Math.abs(p.x-r.x)<1.2?'':p.x>r.x?'←  DOOR':'DOOR  →'
 if(p.ground&&gap>0&&gap<Math.max(1.86,p.v*.31))return mobile?'TAP TO JUMP':p.i===0?'SPACE  ·  JUMP!':'JUMP!'
 if(p.ground&&r.kind==='vault'&&block>.38&&block<Math.max(2.72,p.v*.4))return mobile?'TAP TO VAULT':'SPACE  ·  VAULT'
 if(canAscend(p,r)||p.flight?.link&&n.kind==='room'&&p.flight.end-p.t<.14&&(p.x-n.x)*n.side<.22)return key+'  ·  CLIMB'
 if(p.ground&&r.kind==='room'&&(p.x-r.x)*r.side>.22&&block>.5&&block<3.6&&(p.x-r.x)*r.side<2.22)return key+'  ·  WALL RUN'
 if(p.ground&&r.kind==='low'&&!p.duck&&!p.roll&&block>-.44&&block<4.3)return slide+'  ·  SLIDE'
 const target=passage(r)||(!p.ground?passage(n):null)
 if(target&&target.s>p.s&&target.s-p.s<10&&Math.abs(target.x-p.x)>target.half-.25)return target.x>p.x?'RIGHT  →':'←  LEFT'
 if(!p.ground&&p.vy<-.35&&!p.brace&&!p.flight?.autoRoll){
  if(n.kind==='low'&&p.s>r.b+1)return slide+'  ·  SLIDE'
  if(p.flight&&!p.flight.link||n.y<r.y-.72)return slide+'  ·  ROLL'
 }
 if(p.ground&&p.i===0&&p.s<6)return mobile?'DRAG TO STEER':keys.KeyW||keys.ArrowUp?'':'HOLD W TO SPRINT'
 return ''
}
function hud(){
 let r=roofs[p.i],gap=r.b-p.s,block=r.c-p.s
 $('bar').style.width=(p.s/finish*100)+'%'

 if(!free&&!opening&&p.lead<=6.5)$('distance').textContent=p.lead.toFixed(1)+' m'
 if(!film)$('timer').textContent=fmt(p.t)
 $('speed').textContent=Math.round(p.v*3.6);$('threat').style.color=p.lead<6?'#ff5936':''
 let t=until>p.t?hint:''
 if(!free){
  $('threat').hidden=p.lead>6.5||!!opening
  $('sector').textContent=(practice?'Practice  ·  ':'')+Math.ceil(Math.max(0,finish-p.s))+' m'
 }
 if(free){
 $('bar').style.width='0%'
 let q=nearest(p),distance=Math.hypot(p.x-q.x,p.s-q.s)
 if(distance<21&&!q.seen){q.seen=true;if(book.active<0){sound(682,.37,.079);say(q.name.toUpperCase()+'   /   DISCOVERED',1.35)}}
 $('sector').textContent=(distance<22?q.name:Math.abs(p.x)<19?'Skyline':'Old Medina')+'  ·  '+districts.filter(x=>x.seen).length+'/6'
 chart(p,heading,false,book.target(p))
 t=p.flip?(p.flip.dir>0?'FRONT TUCK':'BACK TUCK'):p.hang?'A / D  SHIMMY   •   SPACE  PULL UP':p.ladder?'CLIMBING   /   JUMP TO RELEASE':p.rung?(mobile?'HOLD CLIMB':'E  /  LADDER'):p.zip?'ZIPLINE   /   JUMP TO RELEASE':p.near?(mobile?'CLIMB   /   ZIPLINE':'E   /   RIDE ZIPLINE'):p.wall?'WALL RUN   /   JUMP TO KICK':until>p.t?hint:''
 }
 if(free&&(p.action==='leap'||p.v>6)&&t.includes('CLICK TO LOOK'))t=''
 if(free&&p.ground&&!p.zip&&!p.near&&!p.rung){
  let barrier=roofs.find(r=>r.kind==='vault'&&Math.abs(p.x-r.x)<r.w*.5&&Math.abs(p.y-r.y)<.12&&(r.c-p.s)*cos(heading)>0&&Math.abs(r.c-p.s)<6.1)
  if(barrier){
   const gap=Math.abs(barrier.c-p.s)
   t=p.v>2.65&&gap<Math.max(2.74,p.v*.396+.3)?mobile?'JUMP NOW':'SPACE  SPEED VAULT   /   X  KONG':mobile?'RUN TO THE WALL':'SPRINT AT THE WALL'
  }else if(drill&&p.s>21&&p.s<24&&until<=p.t&&!mobile)t='R   /   REPEAT VAULT'
 }
 if(free&&Math.abs(p.x-routeX)<4&&!film&&p.ground&&p.s>=0&&p.s<33){
  t=p.s<7?(mobile?'RUN + JUMP':'SPACE   /   VAULT     G   /   DASH VAULT'):p.s<14?'JUMP FROM THE GREEN TILES':p.s>24?'SPRINT + JUMP   /   WALL STEP':t
 }
 if(p.trick&&!p.hit)t=p.trick.feet?'DASH VAULT':p.trick.safety?'STEP VAULT':p.trick.kong?'KONG VAULT':'SPEED VAULT'
 if(free&&!p.ground&&p.vy< -5&&!p.trick&&!p.flip)t=mobile?'HOLD SLIDE TO ROLL':'CTRL  ROLL   /   Z  PRECISION'
 if(film){
  $('sector').textContent='THE LAST REEL    /    '+Math.ceil(Math.max(0,film.q.end-p.s))+' M'
  $('bar').style.width=clamp((p.s-film.q.start)/(film.q.end-film.q.start)*100,0,100)+'%'
  $('timer').textContent=film.i===2?(Math.max(0,12-film.elapsed)).toFixed(2):fmt(film.elapsed)
  $('clock').firstChild.textContent=film.i===2?'Time left':'Run time'
  if(marathon){
   $('bar').style.width=clamp(p.s,0,100)+'%'
   $('sector').textContent='ONE TAKE    /    '+Math.ceil(Math.max(0,100-p.s))+' M'
   $('timer').textContent=(20-Math.min(p.t,20)).toFixed(2)
   $('clock').firstChild.textContent='Time left'
  }
  t=p.trick?t:cue(film,p,mobile)||t
 }else $('clock').firstChild.textContent='Run time'
 if(mobile){
  if(free&&!film&&!$('useTask').hidden)t='TAP TO '+$('useTask').textContent.toUpperCase()
  else if(free&&p.hang)t='TAP TO PULL UP'
  else if(p.rung&&!p.ladder||p.near)t=p.near?'TAP TO RIDE':'TAP TO CLIMB'
  else if(p.wall)t='TAP TO KICK'
  else if(t.includes('HOLD SLIDE'))t=t.includes('ROLL')?'SWIPE DOWN TO ROLL':'SWIPE DOWN TO SLIDE'
  if(free&&!film&&book.failed)t='HOLD TO RETRY'
  if(film&&t==='TAP / VAULT')t='TAP TO VAULT'
  if(film&&!touch.started)t='TAP TO RUN'
 }
 if(!free){
  const active=!!p.chain&&p.t-p.skillAt<1.35&&!opening
  $('combo').hidden=!active
  if(active){
   $('comboName').textContent=p.skill
   $('comboN').textContent='×'+p.chain
 
  }
  $('comboN').hidden=p.chain<2
  t=escapeCue(r,gap,block)
  if(hybrid){
   if(p.i===0&&p.s<6&&!p.grinding&&!railAhead(p))t=''
   if(!t)t=(mobile?'TWO FINGERS':'H')+(p.onFoot?'  ·  SKATE':'  ·  RUN')
  }
 }
 if($('hint').hidden!==!t)$('hint').hidden=!t
 if($('hint').firstChild.textContent!==t)$('hint').firstChild.textContent=t
}
T.DefaultLoadingManager.onLoad=()=>{lastShadow=-1000};let lastShadow=-1000,lastDepth=-1
const chunks=sc.children.filter(o=>o.userData.at!=null)
light(true);$('day').onclick=()=>light(!lightMix.value)
function draw(d){
 let intro=mode==='intro',playing=mode==='play',rate=1-Math.exp(-11*d)
 air=mix(air,p.ground?0:1,rate);slide=mix(slide,p.duck?1:0,rate);back=mix(back,!skating&&playing&&!free&&(keys.KeyQ||touch.watch)?1:0,rate*1.22)
 impact*=Math.exp(-d*9)
 let look=race?Math.atan2(laneCenter(race.stages[p.i],p.s+7)-p.x,8):Math.atan2((p.flight?roofs[p.i+1].x:line(p.s+10))-p.x,10)
 yaw=mix(yaw,look,1-Math.exp(-4*d))
 if(free)yaw=heading
 else if(!skating)yaw+=clamp(p.dx*.013,-.064,.064)*(1-Math.exp(-4*d))
 for(let m of cables)m.visible=free&&cablesEnabled;wave(clock)
 let bob=steady||p.board?0:Math.min(1,p.v*.19)*(1-.85*slide)
 let side=free?p.dx*cos(yaw)-p.ds*sin(yaw):p.dx
 lean=mix(lean,side,1-Math.exp(-8*d))
 zoom=mix(zoom,Math.min(p.v,12),1-Math.exp(-6*d))
 const v=p.trick,bend=flex(p),lift=v?v.lift:0
 const vy=v?0:p.vy
 cam.position.set(p.x+sin(phase)*.037*bob,p.y+1.66-slide*.91-impact-bend*(steady?.32:1)-lift*(v?.kong?.91:.82)+(1-air)*.041*cos(phase*2)*bob,-p.s)
 cam.rotation.set(-.205-.052*air+.038*slide+clamp(vy*.012,-.10,.065)+bob*(cos(phase*2)*.008-impact*.26),-yaw+back*PI,bob*(-lean*.005+.012*sin(phase)+p.hit*.14),'YXZ')
 cam.fov=(cam.aspect<1?87:71)+zoom*.96+slide*3
 let rolling=p.roll?sin(PI*p.roll/.46):0
 cam.rotation.x+=tilt-(steady?0:.41*rolling+.25*bend)-.095*air-.1*(p.grab>0?1:0)
 if(v){
   cam.rotation.x-=(v.feet?.14:v.kong?.39:.26)*lift
   cam.position.x-=.18*lift*v.ux;cam.position.z+=.18*lift*v.us
 }
 if(!steady&&v&&!v.kong&&!v.feet)cam.rotation.z-=v.side*.33*lift
 cam.rotation.z+=(steady?0:1)*(.49*rolling+.1*(p.wall||0)+.105*sin(Math.min(1,p.vault/.37)*PI))
 cam.position.y-=.12*rolling
 if(p.flip&&!steady){
  const spin=p.flip.dir*Math.PI*(1-cos(Math.PI*p.flip.time/.76))
  if(p.flip.twist)cam.rotation.y+=spin
  else cam.rotation.x-=spin
 }
 if(v?.reverse&&!steady)cam.rotation.y+=v.side*PI*2*ease((v.u-.18)/.74)
 if(p.pop){
   const a=p.pop,t=a.time-a.approach
   const up=ease(a.time/.151)*(1-ease((t-.041)/.181))
   const over=ease((t-.099)/.243)*(1-ease((t-.44)/.28))
   const plant=ease((t+.015)/.175)*(1-ease((t-.264)/.31))
   cam.rotation.x+=.71*up-.43*over
   cam.rotation.y*=1-Math.max(up,plant)
   cam.position.y=mix(cam.position.y,a.top+.095+.38*ease((t-.16)/.22),plant)
   cam.position.z+=.075*plant
   if(!steady)cam.rotation.z+=.051*a.drive-.082*over
 }
 if(p.flight){
   const arc=Math.sin(PI*clamp((p.flight.end-p.t)/1.15,0,1))
   cam.rotation.x-=arc*.162
   if(!steady)cam.fov+=arc*3
 }
 if(p.ride&&!steady){
  cam.rotation.z+=p.wall*.19
  cam.rotation.x+=.135
 }
 if(p.dash&&!free&&!steady)cam.rotation.z+=.11*sin(p.dash/.22*PI)*Math.sign(p.dx)
 if(p.ladder){cam.rotation.x=.31+.041*sin(phase);cam.rotation.y=0;heading=0;tilt=0}
 if(p.drive||p.hang||p.climb?.edge){
  const edge=p.drive||p.hang||p.climb.edge
  const u=p.climb?1-p.grab/p.climb.t:0
  const catchDip=p.hang?Math.sin(Math.min(1,(p.t-edge.at)/.27)*PI):0
  heading=Math.atan2(-edge.wx,-edge.ws);cam.rotation.y=-heading
  cam.rotation.x=p.drive?.13:-.037-.20*sin(u*PI)
  cam.position.x+=edge.wx*.31*(1-u)
  cam.position.z-=edge.ws*.31*(1-u)
  cam.position.y-=.053*catchDip+.179*sin(PI*u)
  if(!steady)cam.rotation.z+=.07*Math.sin(2*u*PI)
 }
 if(free&&p.dash>0&&!steady)cam.rotation.z+=Math.sin(p.dash/.22*Math.PI)*p.dx*.016
 if(p.zip){cam.rotation.z+=.058*sin(p.t*4);cam.rotation.x+=.28}
 if(free){cam.position.x+=cos(yaw)*sin(phase)*.034*bob-sin(phase)*.037*bob;cam.position.z+=sin(yaw)*sin(phase)*.034*bob}
 if(playing&&!skating&&!free&&!race)$('hud').hidden=opening>0
 if(opening>0){
 const sweep=ease((opening-1)/3.5)
 cam.position.set(3.6*sweep,1.66+6.8*sweep,5.8*sweep)
 cam.fov-=12*sweep
 let a=clamp((opening-.08)/.8,0,1)
 back=a*a*(3-2*a)
 cam.rotation.set(-.205+back*.07-.44*sweep,PI*back*(1-sweep)+.41*sweep,-.051*sin(PI*back),'YXZ')
 }
 if(intro){
 cam.position.set(.4+.23*sin(clock*.34),1.52+.08*sin(clock*.5),1.18)
 cam.rotation.set(-.04,.19+.026*sin(clock*.26),-.032,'YXZ');cam.fov=cam.aspect<1?85:66
 }
 if(screening){
  const u=ease((clock-screenAt)/2.65)
  cam.position.set(routeX+.31*(1-u),1.71+.32*u,-99.4-1.96*u)
  cam.rotation.set(.053,.016*(1-u),0,'YXZ');cam.fov=cam.aspect<1?86:67-u*9
 }else if(chapter.open&&film&&film.elapsed===0){
  cam.rotation.x=-.073;cam.rotation.y=-.05+.028*Math.sin(clock*.39)
 }
 if(race){
  const r=race.stages[p.i]
  const steps=p.ground&&p.s>=r.a+4&&p.s<r.a+12
  cam.rotation.x-=.095+.062*Number(steps)
  if(!steady){
   cam.rotation.z-=lean*.004
   if(steps)cam.position.y+=.024*cos((p.s-r.a)*PI/.4)
  }
  const bestLine=circuits.ghost(p)
  let dots=0
  if(bestLine){
   for(let j=0;j<18;j++){
    const mark=bestLine[Math.floor(p.t*30)-j*2]
    if(!mark||mark[2]*.01<p.s+.64)continue
    ghostPoints.setXYZ(dots++,mark[0]*.01,mark[1]*.01+.15,-mark[2]*.01)
   }
  }
  ghost.visible=dots>0;ghostGeometry.setDrawRange(0,dots)
  if(dots)ghostPoints.needsUpdate=true
  for(const mesh of courseGroup.children){
   const tag=mesh.userData
   if(tag.seal!=null){
    mesh.visible=tag.seal>p.done&&tag.seal<=p.i+2
    mesh.rotation.y=sin(clock*3.8)*.64
    mesh.scale.setScalar(ease((-mesh.position.z-p.s)/1.83))
   }else{
    const distance=tag.at-p.s
    mesh.visible=distance>-18&&distance<(high?104:78)
    mesh.castShadow=distance<46&&distance>-17&&!tag.noShadow
   }
  }
 }
 const shot=grabScene?.pose()
 if(shot){
   $('captureFade').style.opacity=.3+.55*p.capture.lock+.15*p.capture.dark
   $('captureFade').style.setProperty('--shade',String(p.capture.dark*.59))
 }
 if(skating)skateCam(d)
 const outside=third&&!skating&&!intro&&!screening&&!shot&&!opening&&!chapter.open
 const runner=outside&&chaseCamera(lift)
 const angle=free?heading+Math.atan2(side,p.dx*sin(heading)+p.ds*cos(heading)):Math.atan2(p.dx,Math.max(3,p.v))
 railsGroup.visible=hybrid
 const deckMode=hybrid&&onDeck(p)
 rider.root.visible=skating||!!p.board||deckMode
 rider.carrier.root.visible=false
 if(deckMode){
  const a=p.deckAir
  rider.pose({x:p.x,y:p.y,s:p.s,dist:p.s,angle,ground:p.ground,pitch:0,bank:0,
   carve:clamp(lean/6,-1,1),tilt:0,pump:slide+bend,rail:p.grinding,
   airTrick:a&&{t:a.t,name:a.id==='kickflip'?'flip':a.id==='heelflip'?'heel':a.id}},!runner)
 }
 if(p.board){
  const b=p.board,f=b.flight,r=race.stages[p.i]
  const slope=p.ground&&p.s>r.start&&p.s<r.start+8?-Math.atan(r.step/.8):0
  rider.pose({x:p.x,y:p.y,s:p.s,dist:p.s,ground:p.ground,angle,pitch:slope,bank:0,carve:b.bank,
   tilt:0,pump:slide+bend,rail:b.lock,airTrick:f&&{t:f.time,name:f.trick}},!runner)
 }
 player.root.visible=false
 if(runner&&!p.board&&!deckMode)(hybrid?rider.carrier:player)(p.x,p.y,p.s,phase,-angle,true,p.v<.26,{player:true,p,angle,air,duck:Math.max(slide,bend),lean:lean*.038,vault:lift})
 else player.root.visible=false
 cam.updateProjectionMatrix()
 arms(p,phase,air,slide,intro||screening||chapter.open||outside||skating||p.board||deckMode?1:back,jobs.coat)
 if(!race&&!skating){
 shadow(p.x,!outside&&playing&&high?p.y:-60,p.s,phase,-yaw,true,p.v<.25,{air,duck:slide+bend,lean:lean*.025})
 let S=p.s-p.lead
 const idx=frames.findIndex(f=>f.s>S)
 let F=frames[idx]
 if(idx>0){
  const a=frames[idx-1],f=(S-a.s)/(F.s-a.s)
  const blend=k=>mix(a[k],F[k],f)
  F={x:blend('x'),y:blend('y'),air:blend('air'),duck:blend('duck'),lean:blend('lean'),vault:blend('vault')}
 }
 if(!F||idx===0&&F.s-S>.34){
 let r=roofs.find(r=>r.b>=S)||roofs.at(-1)
 F={x:line(S),y:r.y+(S>0&&r.a>S?.55:0)}
 }
 if(shot)pursuer(shot.x,shot.y,shot.s,shot.cycle,0,true,false,shot.pose)
 else if(free)pursuer(0,-60,0,0,0);else if(opening>0)pursuer(.18,0,-1.2-opening*1.84,clock*9,.05)
 else pursuer(F?.x||0,F?.y||0,S,p.t*10,-Math.atan2(p.x-(F?.x||0),p.lead),true,false,F?.air!=null?F:null)
 monuments(p,clock);populate(locals,p,clock,free)
 jobs.draw(p,cam,d,free&&!film,playing,locals)
 flock(p,clock)
 perches(p,clock,d,!free&&playing&&!opening)
 grit.draw(p,d,playing&&!free)
 project(p,clock,film,screening,locals)
 }
 dust.visible=high
 if(high){
 for(let n=0;n<180;n++){
  const wrap=a=>a-Math.floor(a/26)*26
  specks[3*n]=p.x-13+wrap(n*7.618+clock*.46-p.x)
  specks[3*n+1]=p.y-3+wrap(n*2.856+.3*clock-2*p.y)*.5+.28*sin(n+clock)
  specks[3*n+2]=-p.s-13+wrap(n*17.92+p.s+clock*.43)
 }
 dustGeo.attributes.position.needsUpdate=true
 }
 backdrop(cam)
 let center=Math.floor((p.s+(free?0:10))/4)*4,cx=Math.floor(p.x/4)*4
 const cell=center+cx*512
 if(shot||cell!==lastShadow||opening>0||back>.02||playing&&high&&!race&&clock-lastDepth>.048){
  lastDepth=clock;lastShadow=cell
  const height=race?Math.round(p.y):0
  sun.position.set(cx+(lightMix.value?-44:46),height+(lightMix.value?17:38.4),-center-60)
  sun.target.position.set(cx,height,-center);ren.shadowMap.needsUpdate=true
 }
 ren.shadowMap.autoUpdate=false
 if(!skating&&!race)for(const obj of chunks){
  const data=obj.userData,diff=data.at-p.s
  const dist=data.districtX==null?0:Math.abs(p.x-data.districtX)
  const active=free||back>.02||opening||shot
  obj.visible=dist<(free?(high?91:64):43)&&diff<(high?104:75)&&diff>(active?-110:-21)
  obj.castShadow=obj.visible&&!data.noShadow&&diff<42&&diff>-25&&dist<34
 }
 $('alarm').style.opacity=playing?Math.max(p.hit*2,clamp((7-p.lead)*.14,0,.9)):'0'
 if(ac){hiss.gain.setTargetAtTime(mode==='play'?.13+p.v*.016:0,ac.currentTime,.1);wind.frequency.value=200+(p.zip?1100:0)+p.v*55+air*280}
 if(playing&&!p.loss&&!p.win){if(skating)skateHud();else if(race)circuits.hud(p);else hud()}
 if(screening||chapter.open){if(hiss)hiss.gain.setTargetAtTime(.015,ac.currentTime,.045)}
 if(track)track((hybrid||skating||opening>0||!!p.board)&&mode==='play'&&music&&!breakMenu.open,p.v)
 if(high)renderFilm(display,cam,playing&&!screening&&!chapter.open?Math.min(1,p.v/10):0,clock,sun);else ren.render(display,cam)
 if(!race&&!skating)jobs.after()
}
function loop(now){
 requestAnimationFrame(loop)
 if(citymap.open||journal.open||breakMenu.open||$('result').open)return
 if(mode==='intro'){if(!prev){draw(.016);prev=now}return}
 if(mode!=='play'&&mode!=='capture'&&now-prev<50)return
 let d=clamp((now-prev)*.001,0,.1);prev=now;clock+=d
 if(skating&&openingShot>0){
  openingShot=tap||trick?0:Math.max(0,openingShot-d)
  $('fly6').style.setProperty('--cut',(openingShot-2.18)+'s')
  tap=false;trick='';acc=0
  if(!openingShot){$('fly6').hidden=true;$('hud').hidden=false;slate()}
 }else if(mode==='capture'){
  if(grabScene.advance(d))finishRun()
  acc=0
 }else if(screening){
  if(clock-screenAt>7&&!chapter.open){
   if(marathon)panel('Cut!','One take   /   100 m','“The camera caught every step.”','Time  ·  '+p.t.toFixed(2)+' s    /    Best  ·  '+fullBest.toFixed(2)+' s','Race again',()=>launch(0,false,true))
   else panel('The last reel','Nour  /  Marrakesh, 1976','“Idris filmed it. That’s Mum outrunning him, the same way you did tonight. Wait until she sees the whole street cheering.”','Final sprint  ·  '+film.elapsed.toFixed(2)+' s    /    Best  ·  '+recordTime.toFixed(2)+' s','Replay story',()=>launch(0))
  }
 }else if(chapter.open||film&&mobile&&!touch.started){
  acc=0
 }else if(mode==='play'&&opening>0){opening=tap?0:Math.max(0,opening-d);tap=kong=false;style='';acc=0}
 else if(mode==='play'){
 acc+=d
 while(acc>=1/120&&mode==='play'&&!chapter.open&&!screening){physics(1/120);acc-=1/120}
 }
 draw(d)
}
record();$('cross').disabled=$('skate6').disabled=$('downhill').disabled=$('filmStart').disabled=$('jobs').disabled=$('go').disabled=$('free').disabled=false;$('go').textContent='Start escape';requestAnimationFrame(loop)

}
init().catch(e=>{console.error(e.stack);$('go').textContent='Load error'})
