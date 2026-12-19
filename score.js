// Original 96 BPM pattern. Schedule on the audio clock so the groove
// stays in time when the renderer drops a frame.
export function soundtrack(ac,out,noise){
 const mix=ac.createGain()
 mix.gain.value=0;mix.connect(out)
 let next=0,step=0,active=false
 function note(t,hz,end,len,level,type='sine'){
  const v=type==='noise'?ac.createBufferSource():ac.createOscillator(),env=ac.createGain()
  if(type==='noise'){
   v.buffer=noise
   const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=hz
   v.connect(f);f.connect(env)
  }else{
   v.type=type;v.frequency.setValueAtTime(hz,t);v.frequency.exponentialRampToValueAtTime(end,t+len)
   v.connect(env)
  }
  env.connect(mix);env.gain.setValueAtTime(.001,t);env.gain.linearRampToValueAtTime(level,t+.009)
  env.gain.exponentialRampToValueAtTime(.0001,t+len);v.start(t);v.stop(t+len+.01)
 }
 return (on,speed)=>{
  const t=ac.currentTime
  if(active!==on){
   active=on;mix.gain.setTargetAtTime(on?.61:0,t,.045)
   if(on){step=0;next=t+.03}
  }
  if(!on)return
  next=Math.max(next,t)
  while(next<t+.23){
   const i=step%16,bar=Math.floor(step/16)%4,bass=[73.42,65.41,55,58.27][bar]
   if([0,6,10,13].includes(i))note(next,171,39,.27,.51)
   if(i%8===4){note(next,1620,200,.19,.24,'noise');note(next,234,131,.15,.13)}
   if(!(i%2)||speed>9)note(next,7400,120,.055,i%2?.043:.081,'noise')
   if([0,3,6,11,14].includes(i)){
    const h=bass*(i===11?1.5:i===14?2:1)
    note(next,h,h*.99,.42,.29,'triangle')
   }
   const melody=[4,0,5,0,0,6,0,8,0,0,7.5,0,6,0,0,5][(i+bar*2)%16]
   if(melody){
    const h=73.42*melody
    note(next,h,h*.995,.34,.071,'triangle');note(next+.31,h,h,.28,.028)
   }
   next+=.15625;step++
  }
 }
}
