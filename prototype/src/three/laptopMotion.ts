import {MathUtils} from 'three'

const ease=MathUtils.smootherstep
const strokes=[0,5,1,4,2,6,0,4,1,5,3,4,6,0,2,5,7]
const taps=[.24,.36,.49,.65,.77,.94,1.09,1.43,1.56,1.72,1.88,2.07,2.39,2.54,2.73,2.91,3.1]
export const gamePace=3.8 // Five timeline seconds cover the full 19-second clip.

// Each fingertip approaches, presses and releases its key on the same clock as the text.
export function laptopMotion(t:number){
 const step=Math.min(7,Math.floor(t/5)),local=t-step*5
 const mouse=ease(t,3.55,4.27)-ease(t,24.55,25.16)+ease(t,33.22,33.97)
 const typing=step===0||step===5||step===6,playing=step===2
 const held=playing?ease(local,0,.16)-ease(local,4.8,5):0
 const count=typing?taps.filter(at=>local>=at).length:0
 const presses=Array(8).fill(0) as number[]
 if(typing||playing){
   const now=playing?local*.7:local
   for(const [i,at] of taps.entries()){
     const delta=now-at
     if(delta<-.075||delta>.11)continue
     const key=playing?strokes[i]%3:strokes[i]
     presses[key]=delta<0?ease(delta,-.075,0):1-ease(delta,.012,.11)
   }
 }
 const press=Math.max(...presses),finger=press?presses.indexOf(press):-1
 const move=ease(t,5.45,7.02),exit=ease(t,7.64,9.14),send=ease(t,13.89,14.29)
 const read=ease(t,15.45,17.02),scan=ease(t,17.64,19.14)
 const list=ease(t,20,20.8),row=ease(t,21,22.1),last=ease(t,22.64,24.14)
 const play=ease(t,34.13,34.64)
 const x=810-210*move-29*exit-343*send+391*read+108*scan+10*list+114*row-84*last+137*play
 const y=267+136*move+213*exit-send-205*read+54*scan-198*list+158*row+161*last-182*play
 const click=playing?held*(1-ease(Math.abs(Math.sin(8*local+.6*Math.sin(4*local))),0,.55)):
   (step===1||step===4||step===6?mouse:0)*(1-ease(Math.abs(local-(step===6?4.7:4.35)),0,.15))
 return {step,local,mouse,finger,press,presses,count,click,x,y,held,retire:ease(t,35,36.5)}
}
