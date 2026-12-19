import {run,roofs,line,move,finish} from './course.js'
let p=run()
while(!p.win&&!p.loss&&p.t<80){
 let r=roofs[p.i],x=line(p.s+1.4),k={fast:true,dir:Math.abs(x-p.x)>.27?Math.sign(x-p.x):0,jump:p.ground&&(r.b-p.s<1.82||r.kind==='vault'&&r.c-p.s>0&&r.c-p.s<2.1),duck:r.kind==='low'&&r.c-p.s<2.7&&r.c-p.s>-.48}
 move(p,k,1/120,a=>{if(!['step','jump','clear'].includes(a))console.log(p.i,a,p.s.toFixed(1),p.x.toFixed(1),p.lead.toFixed(2))})
}
console.log(p,finish)

if(!p.win||p.i!==22)throw Error('Runner failed to reach the last roof')
