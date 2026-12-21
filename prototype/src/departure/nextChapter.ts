import * as T from 'three'
import {laptopMotion} from '../three/laptopMotion'
import {group,type models} from '../three/officeModels'

const {smootherstep:ease,lerp}=T.MathUtils

// The laptop replaces the desktop setup after the cut from the first morning.
export function nextChapter(m:ReturnType<typeof models>,desk:T.Group,mouse:T.Group,invalidate:()=>void){
 const laptop=group(desk,0,.818,.362)
 const {box,dark,metal}=m
 m.shadow(laptop,0,.148,.735,.483,-.003)
 box(laptop,metal,0,0,.148,.461,.014,.291)
 box(laptop,dark,0,.008,.109,.422,.004,.142)
 const keys:T.Mesh[]=[]
 for(let i=0;i<5;i++)for(let j=0;j<14;j++){
   if(i===4&&j>3&&j<10)continue
   const key=box(laptop,i===0&&j===0?'#ed8962':'#485875',i===4&&j===3?0:(j-6.5)*.03,.011,.053+.027*i,i===4&&j===3?.204:.026,.005,.022)
   if(i===2&&j>=2&&j<=5)keys[5-j]=key
   if(i===2&&j>=8&&j<=11)keys[j-4]=key
 }
 box(laptop,'#344761',0,.008,.234,.143,.002,.092)
 const legends=m.art(900,285,c=>{
   c.font='bold 24px monospace';c.fillStyle='#e2e5ff';c.textAlign='center'
   const rows=['~1234567890-+=',' QWERTYUIOP[] ',' ASDFGHJKL;   ',' ZXCVBNM,./   ']
   rows.forEach((row,i)=>[...row].forEach((label,j)=>c.fillText(label,32+j*64,40+i*71)))
 })
 const labels=m.print(laptop,legends,0,.0136,.0935,.42,.108)
 labels.rotation.x=-Math.PI/2
 labels.material.transparent=true
 const heart=m.art(7,6,c=>{
   c.fillStyle='#ff6d69'
   c.fillRect(1,0,2,1);c.fillRect(4,0,2,1)
   const keys:T.Mesh[]=[]
 for(let i=0;i<5;i++)c.fillRect(Math.max(0,i-1),1+i,Math.min(7,9-2*i),1)
 })
 const sticker=m.print(laptop,heart,-.15,.0095,.236,.04,.034)
 sticker.rotation.x=-Math.PI/2
 sticker.material.transparent=true
 const lid=group(laptop)
 lid.rotation.x=-.16
 box(lid,'#111829',0,.15,0,.461,.298,.012)
 box(lid,'#6ddfd6',0,.293,.006,.004,.002,.001)
 const screen=m.art(1152,720,()=>{})
 const panel=m.print(lid,screen,0,.151,.0065,.436,.2725)
 const aim=new T.Vector3(),center=new T.Vector3(),eye=new T.Vector3()
 const c=screen.image.getContext('2d')!
 const pointer=new Path2D('M0 0L4 38L13 28L21 44L29 40L21 25L35 24Z')
 let last=-1
 const title=new Image(),rooftop=new Image()
 title.onload=rooftop.onload=()=>{last=-1;invalidate()}
 title.src='/departure/life-in-levels.png'
 rooftop.src='/departure/rooftop.png'
 const mint='#81ebcb',gold='#ffcf83',pink='#ff907f',white='#fff7ea',muted='#aaaed1'
 function rect(x:number,y:number,w:number,h:number,color:string){
   c.fillStyle=color;c.fillRect(x,y,w,h)
 }
 function text(value:string,x:number,y:number,size:number,color=white){
   c.fillStyle=color;c.font='bold '+size+'px monospace';c.fillText(value,x,y)
 }
 function display({step,local,mouse:reach,count,x,y,click}:ReturnType<typeof laptopMotion>){
   const reveal=step===4?ease(local,0,3.8):count/17
   const fade=ease(local,9.95,10.95)
   const frame=step===7?700+Math.round(fade*30):step*100+Math.floor(local*20)
   if(last===frame)return
   last=frame
   rect(0,0,1152,720,'#151931')
   rect(0,0,1152,78,'#282b4c')
   for(const [i,col] of [pink,gold,mint].entries()){
     c.fillStyle=col;c.beginPath();c.arc(46+32*i,39,9,0,Math.PI*2);c.fill()
   }
   text(['Proyek lepas','Wawancara','Kotak masuk','Proyek lepas','Lamaran kerja','Asisten AI','Life in Levels'][step]??'',170,51,32)
   if(step===7){
     if(title.naturalWidth)c.drawImage(title,0,0)
     if(fade&&rooftop.naturalWidth){
       c.globalAlpha=fade
       c.drawImage(rooftop,0,0)
       c.globalAlpha=1
     }
   }else if(step===1){
     for(const [i,name] of ['Rekruter','Vian'].entries()){
       const x=308+i*536
       rect(x-252,123,504,430,i?'#343261':'#214556')
       c.fillStyle=i?pink:mint;c.beginPath();c.arc(x,328,96,0,Math.PI*2);c.fill()
       text(name[0],x-33,364,110,'#161a32')
       text(name,x-224,519,28)
     }
     rect(500,600,152,62,'#db5266')
     text('Keluar',526,640,28)
     const keys:T.Mesh[]=[]
 for(let i=0;i<5;i++){
       const height=10+24*Math.abs(Math.sin(12*local+i*1.3))
       rect((local<2.2?495:1031)+i*9,506-height/2,5,height,mint)
     }
   }else if(step===2||step===3){
     text(step===2?'Penawaran kerja':'Kontrak proyek',68,212,58)
     text(step===2?'Tim Rekrutmen':'Klien',70,282,32,mint)
     rect(70,330,1002,2,'#40486c')
     if(step===2){
       text('Terima kasih atas tawarannya.',70,425,38)
       const reply='Kali ini saya belum bisa menerimanya.'
       text(reply.slice(0,Math.floor(reveal*reply.length)),70,493,38)
       rect(68,562,343,88,local<4.3?'#28696c':'#25334a')
       text(local<4.3?'Kirim balasan':'Balasan terkirim',91,619,31,local<4.3?white:mint)
     }else{
       text('Masa kontrak telah berakhir.',70,430,38)
       text('Tidak ada perpanjangan.',70,499,38)
       text('Proyek selesai',70,640,31,gold)
     }
   }else if(step===4){
     text('Lamaran saya',65,199,58)
     for(const [i,role] of ['Frontend Developer','React Developer','Frontend Engineer','Web Developer'].entries()){
       if(i>reveal*4)return
       const row=305+i*104
       rect(66,row-56,1020,89,Math.abs(row-15-y)<46?'#384767':'#252d4a')
       text(role,94,row,34)
       text(['Terkirim','Wawancara','Tes teknis','Terkirim'][i],805,row,31,i===1?gold:mint)
     }
   }else{
     text(step===0?'Dashboard.tsx':'Game.tsx',53,157,32,mint)
     const lines=step===0?['const data = useOrders()', '', 'return (','  <Dashboard>','    <Summary />','    <Chart />','  </Dashboard>',')']:['const floors = [','  "Masa kecil",','  "Sekolah",','  "Kuliah",','  "Bootcamp",','  "Kerja",',']','','startGame(floors)']
     const remaining=step===0?2:1
     const lineCount=step===5?lines.length:lines.length-remaining*(1-reveal)
     lines.forEach((line,i)=>{
       if(i>=lineCount)return
       const typed=line.slice(0,Math.floor((lineCount-i)*line.length))
       const row=238+51*i
       text(String(i+1),51,row,25,muted)
       text(typed,110,row,29,[pink,white,gold,white][i%4])
       if(i===Math.ceil(lineCount)-1&&step!==5&&local<3.4)rect(112+typed.length*17.45,row-26,3,30,mint)
     })
     rect(550,111,566,561,'#252d4a')
     if(step===0){
       text('Ringkasan',595,201,40)
       const values=[3,4,2,6,5,8,7,9]
       values.forEach((v,i)=>rect(601+59*i,595-v*37*reveal,38,v*37*reveal,i===7?gold:mint))
     }else if(step===5){
       text('Bagaimana cara menguji',583,220,32)
       text('pergantian lantai?'.slice(0,count+1),583,270,32)
       if(local>3.15)text('Uji lantai pertama,',583,417,32,mint)
       if(local>3.52)text('lantai terakhir, dan',583,467,32,mint)
       if(local>3.93)text('tombol kembali.',583,517,32,mint)
     }else if(title.naturalWidth)c.drawImage(title,550,214,566,354)
   }
   if(reach>.75&&step<7){
     c.save();c.translate(x,y)
     if(click>.05){
       c.strokeStyle=mint;c.lineWidth=4
       c.beginPath();c.arc(0,0,16+12*click,0,Math.PI*2);c.stroke()
     }
     c.fillStyle=white;c.strokeStyle='#141531';c.lineWidth=3
     c.fill(pointer);c.stroke(pointer);c.restore()
   }
   screen.needsUpdate=true
 }
 return (t:number,camera:T.PerspectiveCamera,phone:T.Group)=>{
   const motion=laptopMotion(t)
   display(motion)
   mouse.position.set(.333+(motion.x-580)*.000097,.815,.603+(motion.y-400)*.00010)
   keys.forEach((key,i)=>key.position.y=i===motion.finger ? .011-.002*motion.press : .011)
   const portrait=camera.aspect<=1
   const pan=ease(t,3.23,4.97)-ease(t,9.21,10.79)+ease(t,12.84,14.54)-ease(t,24,25.54)+ease(t,33,34.4)-ease(t,34.4,36.6)
   const close=(portrait?.04:.15)*(ease(t,3,6)-ease(t,8,11))+ease(t,34,37.6)
   const pull=ease(t,37.6,40.6),lift=ease(t,38.6,40.7),settle=ease(t,44.12,46.15)
   const focus=close*(1-pull)
   const side=(.108*Math.cos(t*.18)+.081*pan)*(1-focus)*(1-pull)-.19*pull
   const distance=lerp(.82,.55,focus)
   camera.fov=lerp(portrait?72:54,44,focus)
   const height=2*Math.tan(camera.fov*Math.PI/360)
   // The studio canvas extends 16% beyond either side of the viewport.
   const depth=Math.max(distance,lerp(.876+.147*pan,.64,focus)/(height*camera.aspect))
   camera.position.set(-1.85+depth,1.515-.475*focus-.184*pull,-3.91-side)
   aim.set(-1.85,.89+.09*focus+.09*pull,-3.91-(portrait?.145:.04)*pan)
   const zoom=ease(t,44.12,48.65)
   if(zoom){
     // Cover the visible viewport inside the studio canvas, keeping the moon in portrait.
     const d=.995*Math.min(panel.scale.x*1.32/camera.aspect,panel.scale.y*1.28)/height
     const x=.26*(1-d*height*camera.aspect/(1.32*panel.scale.x))
     panel.localToWorld(center.set(x,0,0))
     panel.localToWorld(eye.set(x,0,d))
     // Interpolate distance geometrically so magnification doesn't rush at the end.
     const ratio=d/camera.position.distanceTo(center)
     const travel=(1-ratio**zoom)/(1-ratio)
     camera.position.lerp(eye,travel)
     aim.lerp(center,travel)
   }
   camera.lookAt(aim)
   phone.visible=lift>0&&settle<1
   if(phone.visible){
     const size=portrait?Math.min(.44-.044*settle,camera.aspect*.83):.60-.065*settle
     const span=.16/size
     const x=portrait?.5:lerp(.575,.65,settle)
     const y=(portrait?.47:.52)+.98*settle
     phone.position.set((x-.5+.105*(1-lift))*span*camera.aspect,(.5-y-.86*(1-lift))*span,-span/height)
     phone.position.applyQuaternion(camera.quaternion).add(camera.position)
     phone.rotation.set(.04-.5*settle,-.09,-.25+.225*lift-.18*settle,'YXZ')
     phone.quaternion.premultiply(camera.quaternion)
   }
   return motion
 }
}
