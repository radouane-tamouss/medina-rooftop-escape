// Screen coordinates, normalized to a stick radius. Pull down to load the
// tail, then cross the centre in one stroke. Neutral rearms the next pop.
export function flick(state,x,y,time){
 const radius=Math.hypot(x,y)
 if(state.spent){
  if(radius<.24)state.spent=false
  return ''
 }
 if(y>.52){
  state.loaded=true
  state.at=time
  state.scoop=Math.abs(x)>.45
 }
 if(!state.loaded)return ''
 if(time-state.at>.26){state.loaded=false;return ''}
 if((y>-.42&&Math.abs(x)<.82)||y>.24)return ''
 state.loaded=false
 state.spent=true
 if(Math.abs(x)>.8&&y>-.47)return 'shove'
 if(state.scoop&&Math.abs(x)>.32)return 'tre'
 return Math.abs(x)<.31?'ollie':x<0?'heel':'flip'
}
