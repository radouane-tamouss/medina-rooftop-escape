// South to north along the western roof line. Elevations in metres.
export const routeX=-98
export const terraces=[[-5,14,.45],[17,33,.45],[33,43,3.10],[46,69,.20],[72,89,.20],[92,110,.20]]
export const chapters=[
 {title:'The lost canister',start:0,end:24,y:.45,
  voice:'Nour  /  Photographer',line:'“I found a can of film in Mum’s old studio. The label says Marrakesh, 1976. Can you get it off the terrace before they lock up?”',
  goal:'Vault the tiled wall and jump the alley to collect the film.'},
 {title:'Over the dye house',start:24,end:54,y:.45,
  voice:'Idris  /  Dyer',line:'“That’s your mother on the lid, Nour. She used to race us home over these roofs. The stairs are gone, but I left her route open.”',
  goal:'Sprint and jump at the tall wall. Pull up, then jump down and roll.'},
 {title:'Before the lights go out',start:54,end:100,y:.20,
  voice:'Lina  /  Projectionist',line:'“I borrowed a projector. The whole street is waiting. Once you set off I can hold the opening credits for twelve seconds.”',
  goal:'Slide under the rugs, jump the alley, vault the wall and reach the projector in 12 seconds.'}
]
export function take(i){
 const q=chapters[i]
 const state={i,q,elapsed:0,started:false,done:false,fail:'',crossed:false,cleared:false,rolled:false,slid:false}
 state.update=(p,d)=>{
  if(state.done||state.fail)return
  if(p.s>q.start+.05||p.v>1)state.started=true
  if(state.started)state.elapsed+=d
  const miss=t=>state.fail=t
  if(p.y< -1.66||Math.abs(p.x-routeX)>4.55||p.s<q.start-3)return miss('Off the rooftops')
  if(i===2&&state.elapsed>12)return miss('The credits ended')
  if(i===1){
   if(!state.crossed&&p.s>32.55&&p.ground&&p.y<1)return miss('Jump before the wall')
   if(p.drive||p.hang||p.climb?.edge)state.crossed=true
   if(p.ground&&p.s>33&&p.y>3)state.cleared=true
   if(p.roll&&p.s>45)state.rolled=true
   if(p.ground&&p.s>46&&!state.rolled)return miss('Brace before landing')
  }else{
   if(p.trick?.touch&&Math.abs(p.trick.handS-(i?82:7))<.8)state.cleared=true
   if(i&&p.duck&&p.s>=61.8&&p.s<=62.2)state.slid=true
   if(i&&p.s>61.7&&p.s<62&&!p.duck&&p.v<1)return miss('Slide before the rugs')
   if(i&&p.s>62.4&&!state.slid)return miss('Slide under the rugs')
   if(!state.cleared&&p.ground&&Math.abs(p.s-(i?82:7))<.5&&p.v<1)return miss('Jump before the divider')
   if(p.s>(i?83:8)&&!state.cleared)return miss('Vault the terrace wall')
  }
  if(p.s>=q.end&&p.ground){
   if(i===1&&!(state.crossed&&state.cleared&&state.rolled))return miss('Follow the dye house route')
   if(Math.abs(p.x-routeX)>2.2)return miss('Stay near the centre')
   state.done=true
  }
 }
 return state
}
export function cue(run,p,mobile){
 let {i,q}=run,s=p.s
 const jump=mobile?'TAP':'SPACE',slide=mobile?'SLIDE':'CTRL'
 const gap=n=>n-s>3.3?'SPRINT TO THE GREEN TILES':jump+'  /  JUMP NOW'
 if(p.s>43&&p.s<46&&i===1&&p.roll)return 'ROLL'
 if(p.hang)return jump+'  /  PULL UP'
 if(p.drive||p.climb)return 'WALL STEP'
 if(p.trick)return ''
 if(!run.started)return mobile?'TAP TO RUN':'HOLD SHIFT + W TO SPRINT'
 if(i===1){
  if(s<33)return !p.ground?'KEEP SPRINTING':s<28.7?'SPRINT AT THE WALL':jump+'  /  WALL STEP'
  if(s<43)return p.ground?gap(43):mobile?'SWIPE DOWN TO ROLL':'HOLD '+slide+' TO ROLL'
  if(!p.ground)return mobile?'SWIPE DOWN TO ROLL':'HOLD '+slide+' TO ROLL'
 }else{
  if(i&&s<62.6)return s<58?'SPRINT TO THE RUGS':mobile?'SWIPE DOWN TO SLIDE':'HOLD '+slide+'  /  SLIDE'
  if(i&&s<69)return p.ground?gap(69):''
  const wall=i?82:7
  if(s<wall)return wall-s>Math.max(2.55,p.v*.39)?'RUN TO THE TILED WALL':jump+'  /  VAULT'
  if(s<wall+7)return p.ground?gap(wall+7):''
 }
 return q.end-s<8?(i===0?'COLLECT THE REEL':i===1?'REACH IDRIS':'REACH THE PROJECTOR'):''
}
