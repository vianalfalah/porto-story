import {MathUtils} from 'three'

const ease=MathUtils.smootherstep
const strokes=[0,5,1,4,2,6,0,4,1,5,3,4,6,0,2,5,7]

// One clock drives the fingers, key travel, text and pointer in each five-second shot.
export function laptopMotion(t:number){
 const step=Math.min(7,Math.floor(t/5)),local=t-step*5
 const mouse=ease(t,3.55,4.27)-ease(t,9.44,10.19)+ease(t,13.29,13.89)-ease(t,24.55,25.16)+ease(t,33.22,33.97)
 const typing=step===0||step===2||step===5||step===6
 const time=Math.max(0,local-.29)
 const beat=6.43*time-1.32*ease(time,1.03,1.55)-.85*ease(time,2,2.33)
 const count=typing?Math.min(strokes.length,Math.floor(beat)):0
 const finger=typing&&count<strokes.length?strokes[count]:-1
 const press=finger<0?0:Math.sin(Math.PI*(beat%1))**2
 // Leave the mouse where the last click ended until the hand returns.
 const move=ease(t,5.45,7.02),exit=ease(t,7.64,9.14),send=ease(t,13.89,14.29)
 const read=ease(t,15.45,17.02),scan=ease(t,17.64,19.14)
 const list=ease(t,20,20.8),row=ease(t,21,22.1),last=ease(t,22.64,24.14)
 const play=ease(t,34.13,34.64)
 const x=810-210*move-29*exit-343*send+391*read+108*scan+10*list+114*row-84*last+137*play
 const y=267+136*move+213*exit-send-205*read+54*scan-198*list+158*row+161*last-182*play
 const click=(step===1||step===2||step===4||step===6?mouse:0)*(1-ease(Math.abs(local-(step===6?4.7:4.35)),0,.15))
 return {step,local,mouse,finger,press,count,click,x,y,retire:ease(t,35,36.5)}
}
