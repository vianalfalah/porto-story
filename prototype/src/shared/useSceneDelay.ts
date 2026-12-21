import {useEffect,useEffectEvent} from 'react'

// Count only visible time with the menu closed.
export function useSceneDelay(ms:number|null,run:()=>void,step:string|number=0){
 const finish=useEffectEvent(run)
 useEffect(()=>{
   if(ms===null)return
   let elapsed=0,previous=performance.now(),frame=0
   function tick(now:number){
     const dt=now-previous
     previous=now
     if(!document.hidden&&!document.querySelector('dialog[open]')&&dt<1000)elapsed+=dt
     if(elapsed>=ms!){finish();return}
     frame=requestAnimationFrame(tick)
   }
   frame=requestAnimationFrame(tick)
   return ()=>cancelAnimationFrame(frame)
 },[ms,step])
}
