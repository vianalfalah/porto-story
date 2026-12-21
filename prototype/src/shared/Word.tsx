import React from 'react'
const letters:Record<string,number[]> = {
 '?':[14,27,3,6,4,0,4],D:[30,27,27,27,27,27,30],Y:[27,27,14,4,4,4,4],
 J:[15,3,3,3,3,27,14],S:[15,24,24,14,3,3,30],W:[99,99,99,107,127,119,99],G:[15,24,24,27,27,27,15],
 A:[14,27,27,31,27,27,27],B:[30,27,27,30,27,27,30],C:[15,24,24,24,24,24,15],
 E:[31,24,24,30,24,24,31],F:[31,24,24,30,24,24,24],H:[27,27,27,31,27,27,27],
 I:[15,6,6,6,6,6,15],K:[27,27,30,28,30,27,27],L:[24,24,24,24,24,24,31],
 M:[99,119,127,107,99,99,99],N:[51,59,63,55,51,51,51],O:[14,27,27,27,27,27,14],
 P:[30,27,27,30,24,24,24],R:[30,27,27,30,30,27,27],T:[63,12,12,12,12,12,12],
 U:[27,27,27,27,27,27,14],V:[27,27,27,27,27,14,4],X:[27,27,14,4,14,27,27]
}
export function pixelWord(word:string){
 let x=0,d=''
 for(const ch of word){
   if(ch===" "){x+=3;continue}
   const rows=letters[ch], w=Math.max(...rows).toString(2).length
   rows.forEach((n,y)=>{for(let i=0;i<w;i++)if(n & (1<<(w-i-1)))d+='M'+(x+i)+' '+y+'h1v1h-1z'})
   x+=w+1
 }
 return {width:x-1,d}
}
export function Word({word}:{word:string}){
 const {width,d}=pixelWord(word)
 return <svg aria-hidden viewBox={'0 0 '+width+' 7'} shapeRendering="crispEdges"><path d={d}/></svg>
}
