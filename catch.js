import * as T from 'three'
import {catchPose} from './pursuit.js'
import {ease} from './motion.js'
import {roofs} from './course.js'
// First-person landing and grab, with a shorter camera arc in Steady Cam.
export function capture(p,cam,steady,sound){
 const base=roofs[p.i].y,start=cam.rotation.clone(),pos=cam.position.clone(),lens=cam.fov
 const target=new T.Vector3()
 let time=0,contact=false,fall=false
 return {
  advance(d){
   time=Math.min(2.48,time+d)
   if(time>=.78&&!contact){
    contact=true
    sound(230,.23,.41,true);sound(129,.21,.36);sound(1200,.15,.18,true,.06)
   }
   if(time>=1.27&&!fall){
    fall=true;sound(83,.48,.48);sound(328,.39,.38,true);sound(91,.26,.27,false,.11)
   }
   return time>=2.48
  },
  pose(){
   const a=p.capture=catchPose(time)
   const {turn,lock,pull,rise,strain,recoil}=a
   const damp=steady?.14:1
   const h=base+1.57-.73*pull+.065*rise-.127*recoil+.037*strain
   cam.position.copy(pos).lerp(target.set(p.x-.05*lock+.027*strain,h,-p.s+.033*recoil),turn)
   const theta=start.y+Math.atan2(Math.sin(Math.PI-start.y),Math.cos(Math.PI-start.y))*turn
   cam.rotation.set(start.x*(1-turn)+.013*turn+.67*pull-(cam.aspect<.78?.31:.07)*rise-.072*recoil,theta-.056*strain*damp+rise*(cam.aspect>1.25?.34:.081),
    start.z*(1-turn)+damp*(.16*Math.sin(Math.PI*turn)+.125*pull+.11*recoil+.059*strain),'YXZ')
   cam.fov=lens+(cam.aspect<1?93-lens:65-lens)*turn+4*recoil
   cam.updateMatrixWorld()
   target.set(-.168,-.176-.071*pull,-.27).applyMatrix4(cam.matrixWorld)
   return {x:p.x+.13*(1-turn)-.041*lock,y:base,s:p.s-a.gap,
    cycle:p.t*10+Math.min(.84,time)*8.6,pose:{caught:a,target,lean:0}}
  }
 }
}
