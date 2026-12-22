import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {group,type models} from '../three/officeModels'

// The top rim is the shared anchor for the carton and both hands.
export function keepsakes(m:ReturnType<typeof models>,parent:T.Group){
 const {mesh,art,box,cyl,line,shadow,metal,cream}=m
 const kraft=art(512,256,c=>{
   c.fillStyle='#c89159';c.fillRect(0,0,512,256)
   let seed=53
   const next=()=>((seed=seed*16807%2147483647)/2147483647)
   for(let i=0;i<23000;i++){
     c.fillStyle=i%2?'#ffefd628':'#754c3429'
     c.fillRect(512*next(),256*next(),2.2*next(),1)
   }
   for(let x=0;x<512;x+=8){
     c.fillStyle='#60371611';c.fillRect(x,0,2,256)
   }
 })
 const card=new T.MeshStandardMaterial({map:kraft,bumpMap:kraft,bumpScale:.0006,roughness:.96})
 const edge=art(768,12,c=>{
   c.fillStyle='#996035';c.fillRect(0,0,768,12)
   c.strokeStyle='#e7b47a';c.lineWidth=2.2;c.beginPath()
   for(let x=0;x<768;x++)c.lineTo(x,6+4*Math.sin(x*Math.PI/6))
   c.stroke()
   c.fillStyle='#f0c38a'
   for(const y of [0,10])c.fillRect(0,y,768,2)
 })
 const flute=new T.MeshStandardMaterial({map:edge,roughness:1})
 box(parent,card,0,-.212,0,.46,.006,.31)
 for(const s of [-1,1]){
   for(const side of [false,true]){
     const wall=group(parent,side?s*.227:0,-.1045,side?0:s*.152,side?s*Math.PI/2:s>0?0:Math.PI)
     const w=side?.298:.46
     mesh(wall,new RoundedBoxGeometry(w,.208,.006,1,.0007),card,0,0,0)
     mesh(wall,new T.PlaneGeometry(w,.006),flute,0,.1045,0).rotation.x=-Math.PI/2
     box(wall,'#b67d45',0,.091,-.003,w,.001,.0003)
   }
 }

 // Stacked books support the contents, with exposed pages and cloth bindings.
 const books=group(parent,0,-.209,0)
 function book(x:number,y:number,z:number,w:number,h:number,d:number,color:string,yaw=0){
   const b=group(books,x,y+.209,z,yaw)
   box(b,'#edddc2',0,h/2,0,w-.005,h-.004,d-.006)
   for(const side of [.001,h-.001])box(b,color,0,side,0,w,.002,d)
   box(b,color,-w/2+.002,h/2,0,.004,h,d,true)
   return b
 }
 book(0,-.209,.036,.37,.057,.211,'#273947')
 book(0,-.152,.036,.37,.069,.211,'#a45439')
 book(-.085,-.083,.01,.206,.026,.226,'#29526a',.043)
 book(.116,-.083,.038,.145,.03,.184,'#355b57',-.045)
 book(-.073,-.057,.053,.23,.024,.162,'#b64629',.033)
 const journal=book(-.074,-.033,.043,.228,.025,.158,'#283347',-.068)
 box(journal,'#c69e59',.09,.026,0,.009,.001,.157)
 box(journal,'#c69e59',.09,.012,.079,.009,.025,.002)

 const sticker=art(96,96,c=>{
   c.fillStyle='#fff2dc';c.fillRect(0,0,96,96)
   const heart=['0110110','1111111','1111111','0111110','0011100','0001000']
   for(const [y,row] of heart.entries())for(let x=0;x<7;x++)if(row[x]==='1'){
     c.fillStyle=y===1&&x===1?'#ffb28e':'#d83e42';c.fillRect(13+x*10,18+y*10,10,10)
   }
 })
 mesh(journal,new T.PlaneGeometry(.033,.033),new T.MeshStandardMaterial({map:sticker}),-.079,.0253,-.039).rotation.set(-Math.PI/2,0,-.19)
 const planter=group(parent,-.145,-.057,-.081)
 function lathe(points:number[][]){
   return new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),48)
 }
 shadow(planter,0,0,.108,.107,.0003)
 mesh(planter,lathe([[0,0],[.032,0],[.036,.004],[.045,.072],[.046,.076],[.045,.079],[.041,.079],[.04,.071]]),cream,0,0,0)
 cyl(planter,'#463325',0,.071,0,.041,.005)
 for(let i=0;i<21;i++){
   const t=i/21
   const leaf=group(planter,0,.073+.025*t,0,i*2.4)
   const blade=mesh(leaf,lathe([[0,0],[.014,.021],[.016,.037],[.011,.05],[0,.067]]),
     ['#34694c','#52835a','#86ae6c'][i%3],0,0,0,1,1-.22*t,.45)
   blade.rotation.x=1.32-1.22*t
 }

 const mug=group(parent,.122,-.053,.048,-.64)
 shadow(mug,0,0,.116,.115,.0004)
 const glaze=new T.MeshStandardMaterial({color:'#df5825',roughness:.23})
 mesh(mug,lathe([[0,0],[.032,0],[.039,.003],[.043,.01],[.046,.099],[.045,.101]]),glaze,0,0,0)
 mesh(mug,lathe([[.045,.101],[.042,.101],[.041,.098],[.038,.016],[.034,.009],[0,.009]]),cream,0,0,0)
 line(mug,glaze,.006,[.042,.079,0],[.065,.081,0],[.077,.06,0],[.065,.033,0],[.04,.02,0])
 for(const [i,color] of ['#132331','#ffc060','#325873'].entries()){
   const pen=group(mug,(i-1)*.011,.012,.006-i*.008)
   pen.rotation.z=(1-i)*.24;pen.rotation.x=.18-i*.12
   cyl(pen,color,0,.071,0,.0048,.142)
   cyl(pen,metal,0,.138,0,.0052,.009)
   cyl(pen,i===1?'#f3907d':color,0,.145,0,.0046,.006)
 }

 // Files rest on the bottom, behind the notebook and the badge.
 for(let i=0;i<3;i++){
   const folder=group(parent,.056,-.209,-.132+i*.023)
   const h=[.315,.3,.276][i],cover=['#95502d','#357572','#202c44'][i]
   mesh(folder,new T.BoxGeometry(.237,h-.004,.015),'#ebdeca',0,h/2,0)
   const sheet=new RoundedBoxGeometry(.246,h,.002,1,.0007)
   for(const s of [-1,1])mesh(folder,sheet,cover,0,h/2,.008*s)
   box(folder,cover,-.122,h/2,0,.003,h,.017)
   box(folder,i===1?'#e09a46':cream,.063-i*.06,h-.002,.009,.033,.015,.0008)
 }
 const badge=group(parent,.003,.029,-.049,.025)
 badge.rotation.x=-.43
 box(badge,'#1f4049',0,0,0,.105,.082,.005)
 const id=art(600,450,c=>{
   c.fillStyle='#fffaeb';c.fillRect(0,0,600,450)
   c.fillStyle='#16897f';c.fillRect(0,0,600,72)
   c.fillStyle='#dce5e3';c.fillRect(33,115,180,211)
   c.fillStyle='#245978';c.beginPath();c.arc(123,373,94,Math.PI,Math.PI*2);c.fill()
   c.fillStyle='#e8a071';c.fillRect(76,169,94,106);c.fillRect(103,266,40,22)
   c.fillStyle='#201e33';c.fillRect(63,151,119,40);c.fillRect(64,168,21,54);c.fillRect(168,170,14,48)
   for(const x of [96,141])c.fillRect(x,213,10,14)
   c.font='bold 112px sans-serif';c.fillText('VIAN',245,225)
   c.font='bold 30px sans-serif';c.fillText('FRONTEND DEVELOPER',245,280)
   c.fillStyle='#fffaeb';c.fillRect(0,326,600,124)
   c.fillStyle='#2c4858'
   for(let x=40;x<559;x+=9)c.fillRect(x,357,2+x%6,48)
 })
 mesh(badge,new T.PlaneGeometry(.099,.075),new T.MeshStandardMaterial({map:id}),0,0,.0026)
 box(badge,metal,0,.044,0,.014,.015,.009)
 line(badge,'#158886',.004,[0,.047,0],[-.036,.053,.006],[-.057,.031,.014],[-.063,-.021,.028],[-.074,-.06,.058],[-.098,-.069,.074],[-.093,-.049,.04],[-.079,.015,.011],[-.055,.055,.004],[0,.048,.001])
 const items=[books,planter,mug]
 const packed=items.map(item=>item.position.clone())
 const desk=[new T.Vector3(-.47,-.215,.012),new T.Vector3(-.325,-.215,-.185),new T.Vector3(.36,-.215,.033)]
 function pack(seconds:number){
   // Each item clears the rim before crossing it. Sample all three for reduced-motion stills.
   const {smootherstep:ease,lerp,clamp}=T.MathUtils
   const index=clamp(Math.floor(seconds/4),0,2)
   items.forEach((item,i)=>{
     const time=seconds-4*i
     item.position.lerpVectors(desk[i],packed[i],ease(time,1.35,2.53))
     const top=i===0?.05:.085
     item.position.y=lerp(desk[i].y,top,ease(time,.85,1.59))+
       (packed[i].y-top)*ease(time,2.3,3.13)
   })
   return {item:items[index],side:index===1?-1:index===2?1:0,time:seconds-index*4}
 }
 return {badge,pack}
}
