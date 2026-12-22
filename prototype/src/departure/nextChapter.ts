import * as T from 'three'
import {gamePace,laptopMotion} from '../three/laptopMotion'
import {group,type models} from '../three/officeModels'

const {smootherstep:ease,lerp}=T.MathUtils

export function createLaptop(m:ReturnType<typeof models>,desk:T.Group){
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
   for(let i=0;i<5;i++)c.fillRect(Math.max(0,i-1),1+i,Math.min(7,9-2*i),1)
 })
 const sticker=m.print(laptop,heart,-.15,.0095,.236,.04,.034)
 sticker.rotation.x=-Math.PI/2
 sticker.material.transparent=true
 const lid=group(laptop)
 box(lid,'#111829',0,.15,0,.461,.298,.012)
 box(lid,'#6ddfd6',0,.293,.006,.004,.002,.001)
 const screen=m.art(1152,720,()=>{})
 const panel=m.print(lid,screen,0,.151,.0065,.436,.2725)
 const edge=group(lid,.157,.298,0)
 const material=panel.material as T.MeshBasicMaterial
 function open(progress:number,brightness=1){
   lid.rotation.x=lerp(Math.PI/2,-.16,progress)
   lid.position.y=.023*(1-progress)
   material.color.setScalar(brightness*ease(progress,.48,1))
 }
 return {screen,panel,keys,edge,open}
}

export function nextChapter(laptop:ReturnType<typeof createLaptop>,desk:T.Group,mouse:T.Group,invalidate:()=>void,en=false){
 const {screen,keys}=laptop
 laptop.open(1)
 const aim=new T.Vector3(),eye=new T.Vector3(),view=new T.Quaternion()
 const c=screen.image.getContext('2d')!
 c.textAlign='left'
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
 // Preload during the interview. Keep the original aspect ratio and discard the
 // decoder at the inbox, even when the user leaves the floor early.
 let clip:HTMLVideoElement|undefined,started=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 function dispose(){
   if(!clip)return
   clip.pause()
   clip.onloadeddata=clip.onseeked=null
   clip.removeAttribute('src')
   clip.load()
   clip=undefined
 }
 function gameplay(local:number){
   if(!clip){
     clip=document.createElement('video')
     clip.muted=true
     clip.playsInline=true
     clip.preload='auto'
     clip.onloadeddata=clip.onseeked=()=>{last=-1;invalidate()}
     clip.src='/departure/gameplay.mp4'
   }
   if(local<0||clip.readyState<2)return
   const time=Math.min(clip.duration-.04,local*gamePace)
   if(!started&&!reduced){
     started=true
     // If inline playback is blocked, the clock above still advances by seeking.
     clip.play().catch(()=>{})
   }
   drawClip(clip,1)
   screen.needsUpdate=true
   if(!clip.seeking&&Math.abs(clip.currentTime-time)>.28)clip.currentTime=time
 }
 function drawClip(video:HTMLVideoElement,opacity:number){
   const height=1152*video.videoHeight/video.videoWidth
   const top=(720-height)/2
   c.globalAlpha=opacity
   rect(0,0,1152,top,'#060813')
   rect(0,720-top,1152,top,'#060813')
   c.drawImage(video,0,top,1152,height)
   c.globalAlpha=1
 }
 function display({step,local,mouse:reach,count,x,y,click}:ReturnType<typeof laptopMotion>){
   if(step===1&&local>=3.1)gameplay(-1)
   if(step===2){gameplay(local);return}
   const reveal=step===4?ease(local,0,3.8):count/17
   const fade=ease(local,5.25,7.5)
   const frame=step===7?2100+Math.round(fade*30):step*300+Math.floor(local*60)
   if(last===frame)return
   last=frame
   rect(0,0,1152,720,'#151931')
   rect(0,0,1152,78,'#282b4c')
   for(const [i,col] of [pink,gold,mint].entries()){
     c.fillStyle=col;c.beginPath();c.arc(46+32*i,39,9,0,Math.PI*2);c.fill()
   }
   text((en?['Freelance','Interview','','Inbox','Applications','AI assistant','Life in Levels']:['Proyek lepas','Wawancara','','Kotak masuk','Lamaran kerja','Asisten AI','Life in Levels'])[step]??'',170,51,32)
   if(step===7){
     if(title.naturalWidth)c.drawImage(title,0,0)
     if(fade&&rooftop.naturalWidth){
       c.globalAlpha=fade
       c.drawImage(rooftop,0,0)
       c.globalAlpha=1
     }
   }else if(step===1){
     for(const [i,name] of [en?'Recruiter':'Perekrut','Vian'].entries()){
       const x=308+i*536
       rect(x-252,123,504,430,i?'#343261':'#214556')
       c.fillStyle=i?pink:mint;c.beginPath();c.arc(x,328,96,0,Math.PI*2);c.fill()
       text(name[0],x-33,364,110,'#161a32')
       text(name,x-224,519,28)
     }
     rect(500,600,152,62,'#db5266')
     text(en?'Leave':'Keluar',526,640,28)
     for(let i=0;i<5;i++){
       const height=10+24*Math.abs(Math.sin(12*local+i*1.3))
       rect((local<2.2?495:1031)+i*9,506-height/2,5,height,mint)
     }
   }else if(step===3){
     const bill=local>=2.5
     if(local<.52){
       text(en?'One new email':'Satu email baru',64,204,52)
       text(en?'Client  ·  Contract update':'Klien  ·  Kontrak proyek',68,335,38,mint)
     }else{
       text(bill?(en?'Payment reminder':'Pengingat cicilan'):(en?'Contract update':'Kontrak proyek'),68,212,58)
       text(bill?(en?'Monthly payment':'Tagihan bulanan'):(en?'Client':'Klien'),70,282,32,mint)
       rect(70,330,1002,2,'#40486c')
       text(bill?(en?'Payment due soon.':'Cicilan segera jatuh tempo.'):(en?'Your contract ends this month.':'Kontrak berakhir bulan ini.'),70,430,38)
       text(bill?(en?'Unpaid':'Belum dibayar'):(en?'It will not be renewed.':'Kontrak tidak diperpanjang.'),70,499,38,bill?gold:white)
     }
   }else if(step===4){
     text(en?'My applications':'Lamaran saya',65,199,58)
     const status=en?['Sent','Interview','Skills test','Sent']:['Terkirim','Wawancara','Tes teknis','Terkirim']
     for(const [i,role] of ['Frontend Developer','React Developer','Frontend Engineer','Web Developer'].entries()){
       if(i>reveal*4)break
       const row=305+i*104
       rect(66,row-56,1020,89,Math.abs(row-15-y)<46?'#384767':'#252d4a')
       text(role,94,row,34)
       text(i===3&&local<4.35?(en?'Send':'Kirim'):status[i],805,row,31,i===1?gold:mint)
     }
   }else{
     text(step===0?'Dashboard.tsx':'Game.tsx',53,157,32,mint)
     const lines=step===0?['const data = useOrders()', '', 'return (','  <Dashboard>','    <Summary />','    <Chart />','  </Dashboard>',')']:['const floors = [',...(en?['Childhood','School','College','Bootcamp','Work']:['Masa kecil','Sekolah','Kuliah','Bootcamp','Kerja']).map(f=>'  "'+f+'",'),']','','startGame(floors)']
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
       text(en?'Summary':'Ringkasan',595,201,40)
       const values=[3,4,2,6,5,8,7,9]
       values.forEach((v,i)=>rect(601+59*i,595-v*37*reveal,38,v*37*reveal,i===7?gold:mint))
     }else if(step===5){
       text(en?'How do I test':'Bagaimana cara menguji',583,220,32)
       text((en?'floor transitions?':'pergantian lantai?').slice(0,count+1),583,270,32)
       if(local>3.15)text(en?'Test the first floor,':'Uji lantai pertama,',583,417,32,mint)
       if(local>3.52)text(en?'the last floor and':'lantai terakhir, dan',583,467,32,mint)
       if(local>3.93)text(en?'the back button.':'tombol kembali.',583,517,32,mint)
     }else if(title.naturalWidth){
       c.drawImage(title,550,156,566,354)
       text(en?'▶ Run game':'▶ Jalankan gim',680,603,32,mint)
     }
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
   // Blend the last video frame into the inbox before pausing for user input.
   if(clip&&step>=3){
     if(step===3&&local<.24&&clip.readyState>=2)drawClip(clip,1-ease(local,0,.24))
     else dispose()
   }
   screen.needsUpdate=true
 }
 function pose(t:number,camera:T.PerspectiveCamera,phone:T.Group){
   const motion=laptopMotion(t)
   display(motion)
   const {held,local}=motion
   mouse.position.set(.333+(motion.x-580)*.000097+held*(.023*Math.sin(local*7)+.01*Math.sin(local*13)),
     .815,.603+(motion.y-400)*.00010+.019*held*Math.cos(local*5))
   keys.forEach((key,i)=>key.position.y=.011-.002*motion.presses[i])
   const portrait=camera.aspect<=1
   const pan=ease(t,3.23,4.97)-ease(t,9.21,10.79)+ease(t,33,34.4)-ease(t,34.4,36.6)
   const close=(portrait?.04:.15)*(ease(t,3,6)-ease(t,8,11))+ease(t,34,37.6)
   // The final chapter starts at laptop time 40, in the same chair.
   const ending=t-40
   const pull=ease(t,40,43),lift=ease(ending,7,9),settle=ease(ending,15,17.25)
   const gameView=ease(t,9.5,10.4)-ease(t,14.47,15.27)
   const inspect=ease(t,9.4,10.65)-ease(t,24,25)-gameView*(.88+.105*Math.cos((t-10)*1.3))
   const focus=Math.max(close,inspect*.96)*(1-pull)
   const side=(portrait?.195:.153)*gameView+(.108*Math.cos(t*.18)+.081*pan)*(1-focus)*(1-pull)-.19*pull
   const revealGame=ease(t,35,37.6)-ease(t,40,43)
   const distance=lerp(portrait?.64:.76,.61,focus)-.108*revealGame+.083*gameView
   camera.fov=lerp(portrait?88:54,portrait?76:44,focus)
   const height=2*Math.tan(camera.fov*Math.PI/360)
   // The studio canvas extends 16% beyond either side of the viewport.
   const depth=Math.max(distance,(lerp(portrait?.655:.78,.678,focus)+(portrait?.225:.129)*gameView-.082*revealGame)/(height*camera.aspect))
   camera.position.set(-1.85+depth,1.385-.325*focus-.184*pull-.053*revealGame,desk.position.z-side)
   aim.set(-1.85,.94+.066*focus+.09*pull-.032*gameView,desk.position.z-(portrait?.012:.04)*pan-.098*gameView)
   // Keep the wrists near the lower edge on tall screens without cropping the laptop.
   if(portrait)aim.y+=.105*(1-focus)*(1-pull)
   camera.lookAt(aim)
   const glance=ease(ending,.45,3.95)-ease(ending,4.55,7.95)
   if(glance){
     view.copy(camera.quaternion)
     camera.lookAt(.85,1.68,-5.65)
     camera.quaternion.slerp(view,1-glance)
   }
   const stroke=ease(ending,15.5,18.8)
   if(stroke){
     const focusDesk=ease(ending,22,28)
     const push=ease(ending,26,31.9)
     eye.set(lerp(-.954,portrait?-.24:-.46,focusDesk)-.2*push,1.48-.03*focusDesk-.057*push,-3.94+.175*focusDesk)
     aim.set(-1.627-.128*focusDesk,.946-(portrait?.268:0)*focusDesk,lerp(-3.89,portrait?-3.60:-3.39,focusDesk))
     view.copy(camera.quaternion)
     camera.position.lerp(eye,stroke)
     camera.lookAt(aim)
     camera.quaternion.slerp(view,1-stroke)
     camera.fov=lerp(camera.fov,portrait?lerp(74,88,focusDesk):lerp(45,49,focusDesk),stroke)
   }
   phone.visible=lift>0
   if(settle===1){
     // The hand has left the frame. Leave the phone face up beside the keyboard.
     desk.localToWorld(phone.position.set(-.312,.82,.586))
     phone.rotation.set(-Math.PI/2,desk.rotation.y,-.16,'YXZ')
   }else if(phone.visible){
     const size=portrait?Math.min(.47-.044*settle,camera.aspect*.79):.62-.065*settle
     const span=.16/size
     const x=lerp(portrait?.46:.59,.2,settle)
     const y=(portrait?.47:.52)+.98*settle
     phone.position.set((x-.5+.105*(1-lift))*span*camera.aspect,(.5-y-.86*(1-lift))*span,-span/height)
     phone.position.applyQuaternion(camera.quaternion).add(camera.position)
     phone.rotation.set(.04-.5*settle,-.19,-.25+.225*lift-.18*settle,'YXZ')
     phone.quaternion.premultiply(camera.quaternion)
   }
   return motion
 }
 return {pose,dispose}
}
