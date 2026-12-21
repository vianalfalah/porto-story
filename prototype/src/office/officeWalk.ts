import type {Guest,Actor} from './officeCast'
export const desks={
 yanagi:{x:-1.96,z:1.72,index:0},
 welt:{x:-3.765,z:1.72,index:1},
 bronya:{x:1.96,z:1.72,index:2},
 wise:{x:3.765,z:1.72,index:3},
 mei:{x:3.765,z:-.90,index:4}
}
export type Member=Actor|'bronya'
function smooth(t:number){
 t=Math.min(1,Math.max(0,t))
 return t*t*(3-2*t)
}
type Point=[number,number]
const plans:Record<Member,{wait:number,work:number,speed:number,path:Point[],face:number}>={
 yanagi:{wait:3,work:19,speed:.88,path:[[-1.46,2.98],[-2.43,3.25],[-1.21,2.86]],face:.69},
 welt:{wait:6,work:22,speed:.79,path:[[-3.54,3.23],[-4.61,3.12]],face:.84},
 wise:{wait:8,work:17,speed:.93,path:[[2.98,2.98],[4.48,3.65],[4.56,2.98]],face:-.86},
 mei:{wait:4,work:21,speed:.86,path:[[2.95,-2.54],[4.41,-3.17],[2.98,-2.21]],face:-.62},
 bronya:{wait:5,work:16,speed:.84,path:[[-.62,-2.36],[.06,-2.06],[.48,-1.11],[.44,1.66],[1.2,1.8]],face:-2.52},
 alexandrina:{wait:2.4,work:1.8,speed:.78,path:[[4.14,-4.16],[1.22,-3.55],[-.28,-1.12],[-.34,1.82],[-.43,3.2],[1.83,3.29]],face:1.47},
 moonlit:{wait:6,work:2,speed:.62,path:[[-4.55,-2.18],[-4.65,-3.47],[-4.37,-4.67]],face:2.05},
 kafka:{wait:4,work:0,speed:.81,path:[[-2.71,1.86],[-2.84,3.02],[-2.86,3.94],[-1.24,4.16]],face:2.61}
}
function route(id:Member){
 const {wait,work,speed,face}=plans[id]
 const path=plans[id].path.slice()
 const desk=id in desks?desks[id as keyof typeof desks]:null
 const sign=id==='mei'?-1:1
 if(desk){
   const side=desk.x+(id==='wise'||id==='welt'||id==='mei'?-.77:.77)
   if(id!=='bronya')path.push([side,desk.z+sign*.08])
   path.push([desk.x,desk.z+sign*.08])
 }
 const legs=path.slice(1).map(([x,z],i)=>{
   const [a,b]=path[i],dx=x-a,dz=z-b,length=Math.hypot(dx,dz)
   return {a,b,dx,dz,length,duration:length/speed+.24}
 })
 const travel=legs.reduce((n,l)=>n+l.duration,0)
 const duration=travel+2.9
 const period=2*duration+wait+work
 return (time:number)=>{
   // Bronya begins at her desk and leaves it after six seconds.
   const clock=(time+(id==='bronya'?wait+duration+work-6:0))%period-wait
   const reverse=clock>duration+work
   let t=reverse?2*duration+work-clock:clock
   const at=(x:number,z:number,yaw:number,clip:number,chair=-.14,strength=1)=>({x,z,yaw,clip,chair,time,strength})
   if(t<=0)return at(...path[0],face,id==='kafka'?15.6+3*smooth((t+wait)/wait):time%4)
   let distance=0
   for(const [i,leg] of legs.entries()){
     const {a,b,dx,dz,length,duration:d}=leg
     if(t<d){
       const ramp=.24
       const span=t<ramp?t*t/(2*ramp):t>d-ramp?d-ramp-(d-t)**2/(2*ramp):t-ramp/2
       const u=span/(d-ramp)
       const yaw=Math.atan2(dx,dz)+(reverse?Math.PI:0)
       const pull=desk&&i>=legs.length-2?(i===legs.length-1?1:smooth(t/Math.min(d,.86))):0
       const strength=smooth(Math.min(t,d-t)/.29)
       const stride=(distance+u*length)/.82
       return at(a+dx*u,b+dz*u,yaw,8+(reverse?100-stride:stride)%1,-.14+.65*pull,strength)
     }
     t-=d;distance+=length
   }
   if(!desk)return at(...path[path.length-1],id==='alexandrina'?3.03:id==='moonlit'?1.2:-1.73,time%4)
   const phase=Math.max(0,t-.4)
   const sit=smooth((phase-.18)/1.23)
   const chair=.51-.65*smooth((phase-1.31)/1.16)
   const clip=phase<2.5?9.05+phase:11.55+(clock-duration)%4
   return at(desk.x,desk.z+sign*(chair-.43*(1-sit)),sign>0?Math.PI:0,clip,chair)
 }
}
const routes={alexandrina:route('alexandrina'),moonlit:route('moonlit'),yanagi:route('yanagi'),welt:route('welt'),wise:route('wise'),mei:route('mei'),bronya:route('bronya'),kafka:route('kafka')}
export function officeWalk(free=false){
 const keys=new Set<string>()
 const present=new Set<Guest>()
 const actors=new Set<Member>(['bronya'])
 const npcs={alexandrina:routes.alexandrina(0),moonlit:routes.moonlit(0),welt:routes.welt(0),yanagi:routes.yanagi(0),wise:routes.wise(0),mei:routes.mei(0),bronya:routes.bronya(0),kafka:routes.kafka(0)}
 const player={npcs,orbit:0,x:free ? .53 : .42,z:free?4.1:2.52,yaw:Math.PI,distance:0,walking:false,guest:undefined as Guest|undefined}
 function clear(x:number,z:number){
   if(Math.abs(x)>4.72||z>4.28||z< -4.35)return false
   if(z>-.88&&z<2.56&&Math.abs(x)>.73)return false
   if(x<-.18&&z< -1.18)return false
   if(free&&x>2.62&&z<=-.88&&z> -1.85)return false
   if(free&&Math.hypot(x-1.34,z+.28)<.5)return false
   if(free)for(const id of actors){
     if(id in desks){
       const desk=desks[id as keyof typeof desks]
       if(Math.hypot(x-desk.x,z-desk.z-(id==='mei'?-1:1)*npcs[id].chair)<.55)return false
     }
     const npc=npcs[id]
     if(Math.hypot(x-npc.x,z-npc.z)<.56)return false
   }
   return free||Math.hypot(x+.668,z-1.059)>.64
 }
 function step(dt:number,reduced=false){
   if(free&&!reduced)for(const id of actors){
     const current=npcs[id],next=routes[id](current.time+Math.min(dt,.08))
     if(Math.hypot(next.x-player.x,next.z-player.z)<.56||
        [...actors].some(other=>other!==id&&Math.hypot(next.x-npcs[other].x,next.z-npcs[other].z)<.52)){
       current.strength=Math.max(0,current.strength-dt*4)
       continue
     }
     next.strength=Math.min(next.strength,current.strength+dt*5)
     const turn=next.yaw-current.yaw
     next.yaw=current.yaw+Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*9))
     npcs[id]=next
   }
   player.orbit+=(Number(keys.has('e'))-Number(keys.has('q')))*dt*2.1
   const c=Math.cos(player.orbit),s=Math.sin(player.orbit)
   const horizontal=Number(keys.has('d'))-Number(keys.has('a'))
   const vertical=Number(keys.has('s'))-Number(keys.has('w'))
   const dx=horizontal*c+vertical*s,dz=vertical*c-horizontal*s
   const stride=Math.min(dt,.08)*(free?1.47:2.05)/(Math.hypot(dx,dz)||1)
   const {x,z}=player
   if(clear(x+dx*stride,z))player.x+=dx*stride
   if(clear(player.x,z+dz*stride))player.z+=dz*stride
   const moved=Math.hypot(player.x-x,player.z-z)
   player.walking=moved>0
   if(moved)player.yaw=Math.atan2(player.x-x,player.z-z)
   player.distance+=moved
   if(free){
     let nearest:Guest|'bronya'|undefined
     let distance=Math.hypot(player.x-npcs.bronya.x,player.z-npcs.bronya.z)
     if(distance<1.65)nearest='bronya'
     for(const id of present){
       const npc=npcs[id],d=Math.hypot(player.x-npc.x,player.z-npc.z)
       if(d<(npc.clip>=9.05?1.65:1.38)&&(!nearest||d<distance)){
         nearest=id;distance=d
       }
     }
     if(nearest)return nearest
   }else{
     if(Math.hypot(player.x-1.96,player.z-1.72)<1.57)return 'desk'
     if(Math.hypot(player.x+.668,player.z-1.059)<1.85)return 'senior'
   }
   if(player.x>3.45&&player.z< -1.5)return 'coffee'
   if(player.x<1.35&&player.z< -1.5)return 'meeting'
   return 'aisle'
 }
 return {keys,player,step,present,actors}
}
