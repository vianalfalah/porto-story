import type {Stage} from './FirstDay'

export const yearMs=8200
export const introMs={enter:4400,morning:7600,call:7700,class:6000}

function fade(value:number,from:number,to:number){
 const t=Math.max(0,Math.min(1,(value-from)/(to-from)))
 return t*t*(3-2*t)
}

function firstDay(stage:Stage,seconds:number){
 switch(stage){
   case 'enter':return 7+fade(seconds*1000,0,introMs.enter)
   case 'morning':return 8+3*fade(seconds*1000,0,introMs.morning)
   case 'call':return 11+9*fade(seconds*1000,1000,introMs.call)
   case 'class':return 20+2*fade(seconds*1000,0,introMs.class)
   case 'pay':return 9+fade(seconds,0,5)
   default:return 8
 }
}

// Compress the first months at home, then settle into the first hybrid morning.
export function daylight(hour:number){
 const dawn=fade(hour,4,6.5)*(1-fade(hour,6.5,10.5))
 const dusk=fade(hour,13.5,17.5)*(1-fade(hour,17.5,20))
 const night=1-fade(hour,4.5,7.5)+fade(hour,17,20.5)
 const lamps=1-fade(hour,5.5,8)+fade(hour,16.5,19)
 return {hour,night,dawn,dusk,lamps}
}

export function roomTime(stage:Stage,seconds:number,reduced:boolean){
 const year=Number(stage)-2020||0
 const period=year===2?24:yearMs/1000
 const part=reduced?0:Math.min(seconds/period,year===2?Infinity:1)
 const hour=year?(reduced?[0,10,9][year]:(8+part*24)%24)
   :firstDay(stage,reduced?0:seconds)
 const age=year?Math.min(1,year-1+(reduced?1:part)):0
 let activity:'work'|'game'|'sleep'|'play'='work'
 if(year){
   if(hour<8||hour>=23||(year<2&&part===1))activity='sleep'
   else if(hour>=14&&hour<18)activity='play'
   else if(hour>=18)activity='game'
 }
 return {year,...daylight(hour),age,activity}
}
export type RoomTime=ReturnType<typeof roomTime>
