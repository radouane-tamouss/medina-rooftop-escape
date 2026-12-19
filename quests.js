// Each task uses district-local coordinates [east, north] in metres.
// Timed runs start at the pickup or first arch, never while reading the journal.
export const quests=[
 {name:'The missing tiles',client:'Salma · Mosaic artist',district:0,kind:'Search',dye:'Lagoon',color:0x108b91,
 story:'Three pieces slipped out of my basket on the way to the fountain. Look for the blue stars and bring them back to me.',
 end:'Salma sets the last blue star into the fountain border.',
 markers:[[-7,-6,'tile'],[6,-1,'tile'],[-4,9,'tile'],[0,-5,'local']]},
 {name:'Threads of colour',client:'Idris · Dyer',district:1,kind:'Puzzle',dye:'Indigo',color:0x404bb1,
 story:'I need the wool dipped in the right order. Find the three dye jars and repeat my recipe. A wrong colour means starting the pattern again.',
 end:'Idris hangs the dyed wool out to dry.',
 markers:[[-5,-9,'Red'],[0,-9,'Blue'],[5,-9,'Gold']],recipe:[1,2,0,2,1]},
 {name:'The last delivery',client:'Youssef · Spice merchant',district:2,kind:'Delivery',dye:'Paprika',color:0xb12426,limit:16,
 story:'Pick up my parcel beside the south stalls. Get the saffron to my sister at the north end before she leaves. She’ll give you a receipt to bring back.',
 end:'Youssef tucks the receipt inside his ledger.',
 markers:[[0,-9,'parcel'],[11,10,'local'],[-9,-10,'local']]},
 {name:'Postcards from home',client:'Nour · Photographer',district:3,kind:'Photography',dye:'Palm',color:0x39734e,
 story:'Send me two views from the garden. Frame the fountain, then the northern arch. Aim at the gold diamond from a few steps away and take each picture.',
 end:'Nour picks the garden arch for her next postcard.',
 markers:[[0,0,'view',1.4],[0,18,'view',2.7]]},
 {name:'Light the square',client:'Hamza · Coppersmith',district:4,kind:'Restoration',dye:'Saffron',color:0xe2a01d,
 story:'Four copper lamps stand around the fountain. Light each one before the evening gathering. Choose your own path through the square.',
 end:'The square is ready for the evening gathering.',
 markers:[[-6,-6,'lamp'],[6,-6,'lamp'],[6,6,'lamp'],[-6,6,'lamp']]},
 {name:'Four gates',client:'Rachid · Runner',district:5,kind:'Time trial',dye:'Midnight',color:0x253244,limit:25,
 story:'Start under the south arch. Sprint to the east, north and west arches in order, then race back through the south arch. Beat my time of 25 seconds.',
 end:'Rachid gives you his midnight racing colours.',
 markers:[[0,-18,'gate'],[18,0,'gate'],[0,18,'gate'],[-18,0,'gate'],[0,-18,'gate']]},
 {name:'Above the medina',client:'Lina · Freerunner',district:-1,kind:'Parkour',dye:'Ivory',color:0xe9dfc1,
 story:'Sprint over the first alley, vault the terrace divider and land on the third roof. Use Space at the edge and again near the wall. On touch, tap to jump.',
 end:'Lina invites you to join the rooftop runners.',
 markers:[[1,15,'roof',-.45],[1,20.55,'roof',.54],[4.4,31,'roof',-.5]]}
]
export const colors=[{dye:'Tangerine',color:0xea5014},...quests]
const key='medina-quests-v1'
const distance=(p,t)=>Math.hypot(p.x-t.x,p.s-t.s)
export function createJournal(districts,store,message){
 let data={},persistent=true
 try{data=JSON.parse(store.getItem(key)||'{}')||{}}catch{persistent=false}
 const completed=quests.map((_,i)=>!!data.done?.[i])
 const best=quests.map((_,i)=>Number(data.best?.[i])||0)
 const steps=quests.map((q,i)=>!q.limit&&q.district!==-1&&Number.isInteger(data.steps?.[i])&&data.steps[i]>=0&&data.steps[i]<(q.recipe||q.markers).length?data.steps[i]:0)
 const masks=quests.map((q,i)=>Number.isInteger(data.masks?.[i])?data.masks[i]&((1<<q.markers.length)-1):0)
 let active=-1,elapsed=0,ticking=false,failed=false,last=-1,delay=0,coat=0
 const points=quests.map(q=>q.markers.map(([x,s,type,h=1],idx)=>{
   const d=districts[q.district]
   return {x:x+(d?.x||0),s:s+(d?.s||0),y:(d?-9.5:0)+h,type,idx}
 }))
 function save(){
  try{store.setItem(key,JSON.stringify({done:completed,best,steps,masks,coat,last}))}catch{persistent=false}
 }
 function wear(n){if(n===0||completed[n-1]){coat=n;save()}}
 if(Number.isInteger(data.coat)&&completed[data.coat-1])coat=data.coat
 if(quests[data.last])last=data.last
 function reset(i){steps[i]=masks[i]=0;ticking=failed=false;elapsed=delay=0}
 function select(i,restart=false){
  if(active!==-1&&(quests[active].limit||active===6))reset(active)
  active=i
  if(i>=0){last=i;if(restart||quests[i].limit||i===6)reset(i)}
  elapsed=delay=0;failed=ticking=false;save()
 }
 function remaining(){
  const arr=points[active],n=steps[active]
  if(active===0&&n<3)return arr.slice(0,3).filter(t=>!(masks[active]&(1<<t.idx)))
  if(active===4)return arr.filter(t=>!(masks[active]&(1<<t.idx)))
  if(active===1)return [arr[quests[1].recipe[n]]]
  return [arr[n]]
 }
 function target(p){
  if(active<0||failed)return null
  return remaining().reduce((a,b)=>distance(p,a)<distance(p,b)?a:b)
 }
 function nearbyJar(p){
  return points[1].reduce((a,b)=>distance(p,a)<distance(p,b)?a:b)
 }
 function advance(index){
  const i=active,q=quests[i]
  if(q.limit&&!ticking){ticking=true;elapsed=0}
  if(i===0||i===4)masks[i]|=1<<index
  steps[i]++
  if(steps[i]<(q.recipe||q.markers).length){
   message('step',i);save();return
  }
  const first=!completed[i]
  completed[i]=true
  if(first)coat=i+1
  if(q.limit)best[i]=Math.min(best[i]||Infinity,elapsed)
  const result={time:elapsed,first}
  reset(i);active=-1;save();message('complete',i,result)
 }
 function fail(text){failed=true;ticking=false;message('fail',active,text)}
 function update(p,d,used,aim,photo){
  if(active<0||failed)return
  const i=active,q=quests[i],n=steps[i]
  if(ticking&&(elapsed+=d)>q.limit){fail('Time up');return}
  if(i===6){
   if(p.y< -2.4||p.s< -1||p.s>43){fail('Off the route');return}
   if((n===0||n===2)&&p.ground&&p.s>=(n?29.7:14.05)&&p.s<=(n?41.7:27.05)&&Math.abs(p.x-(n?3:1))<3.55&&Math.abs(p.y+(n?.5:.45))<.22)advance(n)
   else if(n===1&&p.trick&&p.trick.touch&&Math.abs(p.trick.handS-20.55)<.65&&Math.abs(p.x-1)<3.6)advance(n)
   else if(n===1&&p.s>22.5)fail('Missed the vault')
   return
  }
  delay=Math.max(0,delay-d)
  const t=target(p)
  if(i===5){
   if(distance(p,t)<1.65&&p.y< -7.6)advance(n)
   return
  }
  if(!used||delay)return
  if(!canUse(p,aim)){message('far',i);return}
  delay=.22
  if(i===1&&q.recipe[n]!==nearbyJar(p).idx){
    steps[i]=0;message('wrong',i);save();return
  }
  if(i===3)photo(n)
  advance(t.idx)
 }
 function canUse(p,aim){
  const t=target(p)
  if(!t||active>4)return false
  const r=distance(p,t)
  if(active===3)return r>3&&r<27&&p.y< -6&&aim
  return (active===1?distance(p,nearbyJar(p)):r)<=2.04&&Math.abs(p.y+9.5)<1.45
 }
 function guide(p,aim){
  if(active<0)return ''
  const i=active,n=steps[i],q=quests[i]
  if(failed)return 'Retry from the journal'
  if(i===0)return n<3?'Find the blue tiles':'Return to Salma'
  if(i===1)return q.recipe.map((j,k)=>k<n?'✓':q.markers[j][2]).join(' › ')
  if(i===2)return ['Pick up the saffron','Deliver to Amina','Return the receipt'][n]
  if(i===3){
   const r=distance(p,target(p))
   return r<=3?'Step back for the photo':r>=27?'Move closer':(aim?'Photograph ':'Frame ')+(n?'the north arch':'the fountain')
  }
  if(i===4)return 'Light the copper lamps'
  if(i===5)return ['Start at the south arch','Run to the east arch','Run to the north arch','Run to the west arch','Finish at the south arch'][n]
  return ['Jump to the second roof','Vault the divider','Land on the third roof'][n]
 }
 return {completed,best,steps,masks,points,select,update,target,guide,canUse,wear,nearbyJar,
  get active(){return active},get last(){return last},get coat(){return coat},get failed(){return failed},get persistent(){return persistent},
  get countdown(){return ticking?Math.max(0,quests[active].limit-elapsed):null}}
}
