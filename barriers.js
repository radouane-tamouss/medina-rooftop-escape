// Passage limits are shared by the chase solver, the HUD and the 3D mesh.
// Leave the open side of a gate facing the next landing.
export const hazards={
 4:{lane:-.72,radius:1.16},
 8:{lane:.85,radius:.94},
 16:{lane:0,radius:.93}
}
export function passage(r){
 const h=hazards[r.i]
 if(!h)return
 return {x:r.x+h.lane,s:r.c+.91,half:h.radius}
}
export function contact(p,r,oldS,bump,emit){
 const gate=passage(r)
 if(!gate||Math.abs(gate.s-p.s)>.65||p.y>r.y+2.28)return
 const dx=p.x-gate.x,safe=gate.half-.195
 if(Math.abs(dx)>safe){
  if(oldS<gate.s-.65){
   p.s=gate.s-.651;p.v=0
   if(!p.hit){bump();p.v=0}
  }else{
   p.x=gate.x+Math.sign(dx)*safe;p.dx=0
  }
 }else if(r.i&&oldS<gate.s&&p.s>=gate.s)emit('gap')
}
