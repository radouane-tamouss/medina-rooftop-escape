import {routes,medals,objectives} from './descent.js'
const $=id=>document.getElementById(id)
const time=t=>t.toFixed(2)+' s'
const count=bits=>objectives.filter((o,i)=>bits&(1<<i)).length
const write=(node,text)=>{if(node.textContent!==text)node.textContent=text}
export function tour(mobile,start,home){
 const menu=$('tour'),result=$('result'),list=$('races')
 let skate=false,index=0,strict=false,tracks=routes(),saved={},last,training=0
 try{saved=JSON.parse(localStorage.getItem('medina-descent-1'))||{}}catch{}
 const key=q=>q.key+'-'+(skate?'skate':Number(strict))
 const record=q=>saved[key(q)]||{}
 function select(i){
  index=i
  for(const b of list.children)b.setAttribute('aria-pressed',String(+b.value===i))
  const q=tracks[i]
  $('challenge5').textContent=(strict?'Narrow edges. Miss a seal and the run ends. ':'Earn four marks. ')+
   'Finish, collect all '+q.stages.length+' seals, land every gap centrally and beat '+time(q.gold)+'.'
  $('control5').textContent=mobile?'Drag to steer. Swipe down to brake and slide. Tap at green edges to jump or vault. Hold still to pause.':'Auto sprint. A / D steer. S brakes and slides. Space jumps or vaults. R retries.'
  if(skate)$('control5').textContent=mobile?'Drag to carve. Swipe down to slide. Tap to ollie or grind on brass. Swipe up or diagonally up for tricks. Hold to pause.':'A / D carve. S slides. Space ollies or grinds on brass. X / Z flip, F shoves. Y changes view.'
  const bits=record(q).bits||0
  if(bits)$('challenge5').textContent+=(bits===15?'  All marks earned.':'  Remaining goals — '+objectives.filter((o,i)=>!(bits&1<<i)).join(', ')+'.')
  $('runRace').textContent=(skate?'Skate ':'Run ')+q.name+'  →'
 }
 function refresh(){
  list.replaceChildren()
  tracks.forEach((q,i)=>{
   const b=document.createElement('button'),r=record(q)
   b.value=i
   const n=count(r.bits)
   b.innerHTML='<i>0'+(i+1)+'</i><b>'+q.name+'<span>'+Math.round(q.finish)+' m  ·  '+(i===3?q.key:['Hard','Severe','Extreme'][i])+'  ·  '+(r.best?time(r.best):'No time')+'</span></b><strong aria-label="'+n+' of 4 marks">'+'◆'.repeat(n)+'◇'.repeat(4-n)+'</strong>'
   b.onclick=()=>select(i);list.append(b)
  })
  $('classic5').setAttribute('aria-pressed',String(!strict&&!skate))
  $('strict5').setAttribute('aria-pressed',String(strict))
  $('skate5').setAttribute('aria-pressed',String(skate))
  select(index)
 }
 function open(){
  tracks=routes()
  refresh();menu.showModal()
 }
 $('downhill').onclick=open
 $('xRace').onclick=()=>menu.close()
 $('classic5').onclick=()=>{skate=strict=false;refresh()}
 $('strict5').onclick=()=>{skate=false;strict=true;refresh()}
 $('skate5').onclick=()=>{skate=true;strict=false;refresh()}
 function launch(stage=0){
  menu.close();result.close();training=stage
  start({...tracks[index],skate},strict,stage)
 }
 $('runRace').onclick=()=>launch()
 $('again5').onclick=()=>launch(training)
 $('sector5').onclick=()=>launch(last.i)
 $('pick5').onclick=()=>{result.close();home();open()}
 result.oncancel=e=>{e.preventDefault();$('pick5').click()}
 function finish(p){
  last=p
  const q=p.route,r=record(q),best=p.win&&!training&&(!r.best||p.t<r.best)
  if(p.win&&!training){
   const rec={bits:(r.bits||0)|medals(p),best:best?p.t:r.best,splits:best?p.splits:r.splits,trace:best?p.trace:r.trace}
   saved[key(q)]=rec
   for(const k of Object.keys(saved))if(/^\d{4}-/.test(k)&&!k.startsWith(tracks[3].key))delete saved[k]
   try{localStorage.setItem('medina-descent-1',JSON.stringify(saved))}catch{}
  }
  $('stage5').textContent=q.name+'  /  '+(training?'Practice':skate?'Skate':strict?'Expert':'Race')+'  /  '+(p.i+1)+' of '+q.stages.length
  $('title5').textContent=p.loss||(training?'Practice complete':best?'Personal best':'Finish')
  const tips={'Off the edge':'Brake before the bend, then steer into it.','Short jump':'Build up speed and jump closer to the green edge.','Wide landing':'Line up before takeoff. You have less steering in the air.','Missed the vault':'Jump just before the tiled wall.','Caught the rug':'Slide under the hanging rugs.','Hit the gate':'Aim for the seal in the arch.','Missed the gold seal':'Line up with the gold star. Expert requires every seal.'}
  $('detail5').textContent=time(p.t)+'   ·   '+p.seals+' / '+(q.stages.length-training)+' seals\n'+
   (p.loss?(tips[p.loss]||'Stay low for the finish.'):training?'Practice times are unranked.':objectives.map((o,i)=>(medals(p)&1<<i?'◆  ':'◇  ')+o).join('\n')+'\nBest   '+time(record(q).best))
  if(p.board)$('detail5').textContent+='\n'+p.board.points+' style points'
  $('again5').textContent=p.win?'Run again':'Retry'
  $('sector5').hidden=p.win||!p.i
  result.showModal()
 }
 function hud(p){
  const q=p.route,r=q.stages[p.i],gap=r.b-p.s,z=r.c-p.s
  write($('timer'),p.t.toFixed(2));write($('speed'),String(Math.round(p.v*3.6)))
  write($('sector'),(training?'Practice  ·  ':'')+Math.ceil(Math.max(0,q.finish-p.s))+' M')
  $('bar').style.width=Math.min(100,p.s/q.finish*100)+'%'
  const split=record(q).splits?.[p.i-1],delta=!training&&split?p.splits.at(-1)-split:null
  write($('split5'),'◆ '+p.seals+' / '+(q.stages.length-training)+(p.wide>0?'   Wide':delta==null?'':'   '+(delta>0?'+':'')+delta.toFixed(2)+' s'))
  $('split5').style.color=p.flash?'#96ffcc':''
  const jump=mobile?'TAP':'SPACE',brake=mobile?'SWIPE DOWN':'S'
  let cue=''
  if(p.ground&&!p.trick){
   if(gap<Math.max(2.42,p.v*.32)&&p.i<q.stages.length-1)cue=jump+'  ·  JUMP'
   else if(z>0&&z<4.8&&r.kind==='s'&&!p.duck)cue=brake+'  ·  SLIDE'
   else if(z>0&&z<Math.max(2.7,.36*p.v)&&r.kind==='v')cue=jump+'  ·  VAULT'
   else if(z>0&&z<7&&r.kind==='g'&&Math.abs(p.x-r.target)>r.half-.24)cue=p.x>r.target?'←  LEFT':'RIGHT  →'
   else if(p.s<r.start+2&&Math.abs(r.x-r.end)>4&&p.v>9.9)cue=brake+'  ·  BRAKE'
  }
  if(p.board){
   const b=p.board
   if(b.lock)cue=jump+'  ·  POP OUT'
   else if(p.ground&&z<-.6&&gap>2&&Math.abs(p.x-r.end)<.52)cue=jump+'  ·  GRIND'
   else cue=cue.replace('VAULT','OLLIE').replace('JUMP','OLLIE')
   write($('split5'),b.points+' pts  ·  '+(p.t-b.at<2.25?b.name+' ×'+b.chain:'◆ '+p.seals))
  }
  if($('hint').hidden!==!cue)$('hint').hidden=!cue
  write($('hint').firstChild,cue)
 }
 return {finish,hud,ghost:p=>training?null:record(p.route).trace,retry:()=>launch(training)}
}
