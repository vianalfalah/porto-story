// Low-resolution stage with a perspective floor and articulated pixel sprites.
export type Shot='strike'|'counter'|'finish'|'impact'|'shatter'|'block'
export type View={second:boolean,coding:boolean,win:boolean,down:boolean,revive:boolean,attempt:number,cleared:number,shot?:Shot,started:number,duration:number}

export function arena(canvas:HTMLCanvasElement,getView:()=>View,reduced:boolean){
 const c=canvas.getContext('2d')!
 const ink='#0c0923',ice='#75fff5',gold='#ffd889',coral='#ff625e'
 const {sin,cos,PI,round}=Math
 const tau=2*PI
 const clamp=(n:number)=>Math.max(0,Math.min(1,n))
 function ease(n:number){
   const p=clamp(n)
   return p*p*(3-2*p)
 }
 let W=0,H=0,frame=0,last=-100,prev:View|undefined
 function box(color:string,x:number,y:number,w:number,h:number){
   c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))
 }
 function path(color:string,d:string,stroke='',width=1.6){
   const p=new Path2D(d)
   if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
   c.fillStyle=color;c.fill(p)
 }
 function oval(color:string,x:number,y:number,w:number,h:number){
   c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill()
 }
 function glow(color:string,x:number,y:number,size:number){
   const g=c.createRadialGradient(x,y,0,x,y,size)
   g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
   c.fillStyle=g;c.fillRect(x-size,y-size,2*size,2*size)
 }
 function band(y:number,height:number,colors:string[]){
   const g=c.createLinearGradient(0,y,0,y+height)
   colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
   c.fillStyle=g;c.fillRect(0,y,W,height)
 }
 function line(color:string,x:number,y:number,X:number,Y:number,width=1){
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function mirror(draw:()=>void){
   c.save();draw();c.scale(-1,1);draw();c.restore()
 }
 function spark(x:number,y:number,r:number,color:string){
   box(color,x-r,y,r*2+1,1);box(color,x,y-r,1,r*2+1)
 }
 function skyline(second:boolean,win:boolean){
   let seed=39
   const random=(n:number)=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
   band(0,168,win?['#17123a','#5e4a9f','#fc9974','#fff5b5']:second?
     ['#100924','#3b174a','#962456','#ff765c']:['#0b0920','#211651','#6552bc','#ff8dba'])
   for(let i=0;i<W*.55;i++){
     const x=random(W),y=random(132)
     spark(x,y,i%21?0:1,i%3?'#e8cafa99':'#ffffff')
   }
   for(let i=0;i<34;i++){
     const x=random(W),y=78+random(71)
     for(let j=0;j<6;j++)box(second?'#ffa18222':'#ebadff22',x+random(43)-21,y+random(5),random(31)+6,1)
   }
   for(let layer=0;layer<3;layer++){
     for(let x=-10;x<W;){
       const w=random(11)+5+layer*4,h=random(44)+12-layer*5,y=175-h
       const shade=['#513789','#322460','#19153b'][layer]
       box(shade,x,y,w,h);box(shade,x+2,y-4,w-5,6)
       box(shade,x+4,y-14,1,14);box(coral,x+4,y-14,1,1)
       box('#10093255',x,y,3,h)
       if(layer===1)box('#ffa5d0',x+3,y-4,w-7,1)
       for(let j=0;j<14;j++)box(j%3?'#ea99d4a8':'#7bedff98',x+2+random(w-3),y+random(h),1+random(2),1)
       x+=w+random(4)
     }
   }
   for(const dir of [1,-1]){
     c.save();c.translate(dir>0?0:W,0);c.scale(dir,1)
     // Broken pylons along the bridge.
     for(const [x,y,s] of [[W*.165,163,.49],[W*.054,177,1]]){
       c.save();c.translate(round(x),y);c.scale(s,s)
       path('#1a1638','M-14 0V-12L-9 -20V-90L-12 -99L-3 -130L0 -143L5 -110L11 -96L8 -84V-20L14 -12V0Z',ink,3)
       path('#433671','M0 -135L10 -96L6 -90L4 -21H0Z')
       path('#241d50','M0 -106L6 -92L0 -68L-6 -92Z',ink,2)
       path(second?coral:ice,'M0 -100L3 -91L0 -80L-3 -91Z')
       box('#8361bd',6,-77,1,54);box(ink,-7,-72,4,50)
       for(let i=0;i<4;i++)box('#9f7ace',-9,-28+i*3,18,1)
       glow(second?'#ff3c6c88':'#5adfff77',0,-91,19)
       c.restore()
     }
     c.restore()
   }
   band(167,63,['#744990','#363061','#1c1a3e','#100e28'])
   for(let i=-24;i<=24;i++)line('#110b32',W/2+i*16,167,W/2+i*85,230,1.3)
   for(const y of [167,170,175,183,197,221]){
     box('#15102c',0,y,W,2);box('#ab80e186',0,y+2,W,1)
     for(let i=0;i<18;i++)box('#ffb1f860',random(W),y+2,random(13),1)
   }
   for(let i=0;i<120;i++)box('#c09aff40',random(W),169+random(55),random(9),1)
   box('#16112a',0,164,W,4);box('#e995cc',0,167,W,1)
   for(let x=0;x<W;x+=14)box('#fbaee7',x,165,7,1)
   band(200,30,['#0f0c2600','#0f0c26e0'])
 }
 function portal(x:number,y:number,s:number,t:number,second:boolean,win:boolean){
   c.save();c.translate(x,y);c.scale(s,s)
   const color=win?gold:second?'#ff8465':'#ceafff'
   glow(win?'#ffd47cbc':second?'#ff4558ac':'#a980ffc9',0,0,118)
   oval('#1a104564',0,0,64,64)
   for(const r of [52,55,63,66]){
     c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=color;c.lineWidth=r===63?1.1:.48;c.stroke()
   }
   c.rotate(t*.10)
   for(let i=0;i<48;i++){
     c.rotate(tau/48)
     if(i%6===0)path(color,'M0 -73L3 -64L0 -57L-3 -64Z')
     else box(color,0,-61,1,i%2?2:4)
   }
   c.rotate(-t*.22)
   for(let i=0;i<8;i++){line(color,0,-52,52,0,.7);c.rotate(PI/4)}
   if(win){
     glow('#fff2b9',0,0,61)
     path('#fffbd8','M0 -35L5 -6L24 0L5 6L0 35L-5 6L-24 0L-5 -6Z')
   }
   c.restore()
 }
 function knight(t:number,second:boolean,attack:number,impact:number){
   const steel=second?'#823359':'#47447c',silver=second?'#ed6b6c':'#9186cf'
   const trim=second?'#ffbb55':'#f5ac71',core=second?'#ff3a37':'#ff5070'
   c.save()
   c.translate(impact*5,sin(t*2.2)*2-attack*5)
   c.rotate(-attack*.11)
   // Streamers, cloak and leg armour behind the breastplate.
   mirror(()=>{
     c.save();c.rotate(-.04*sin(t*3))
     path('#421538','M10 -99L33 -82L42 -48L63 -23L40 -30L49 -15L13 -36Z',ink,3)
     path('#a52b51','M12 -98L33 -78L41 -49L58 -27L40 -35L28 -60Z')
     path('#ff5961','M31 -79L43 -48L60 -26L43 -42Z')
     c.restore()
     if(second){
       path('#551b46','M15 -84L48 -111L65 -125L55 -95L36 -76L68 -91L57 -69L32 -53Z',ink,3)
       path(trim,'M28 -86L62 -120L51 -96ZM42 -72L65 -88L54 -70Z')
     }
     path('#151431','M3 -46L21 -48L24 -26L20 -13L26 -3L24 0H8L6 -23Z',ink,3)
     path(steel,'M8 -30L18 -37L23 -28L17 -11L10 -16Z')
     path(silver,'M8 -29L18 -36L22 -29L17 -30L11 -25Z')
     path('#39355c','M10 -12L19 -17L23 -7L15 -6Z')
     line(trim,11,-4,22,-4,1.3)
     path(steel,'M8 -66L25 -65L36 -31L19 -38L9 -51Z',ink,3)
     path('#211d48','M12 -59L24 -59L30 -39L19 -45Z')
     path(trim,'M19 -62L24 -62L32 -37L23 -46L28 -43Z')
   })
   path('#1a1436','M-21 -80H21L12 -47L0 -36L-12 -47Z',ink,3)
   for(const y of [-59,-53,-47])path(steel,'M-12 '+y+'l12 5 12 -5 -12 9Z',ink,2)
   // Heavy gauntlets.
   for(const dir of [1,-1]){
     c.save();c.scale(dir,1);c.translate(0,dir<0?-attack*19:0)
     path('#242046','M22 -87H42L47 -63L41 -48L31 -49L32 -67Z',ink,4)
     path(steel,'M29 -70L48 -78L54 -62L46 -46L32 -54Z',ink,3)
     path(silver,'M31 -70L47 -76L51 -68L46 -70L34 -65Z')
     path('#191638','M36 -64L47 -69L50 -58L43 -51L38 -56Z')
     path(trim,'M47 -68L50 -57L44 -51Z')
     if(dir<0){
       c.save();c.translate(41,-48);c.rotate(.51+attack*.78)
       glow('#ff664abd',0,32,31)
       path('#ac344d','M-6 1L5 1L7 47L0 64L-7 47Z',ink,3)
       path('#ff7158','M-4 6L4 6L5 46L0 62L-5 46Z')
       path('#fff7be','M-1 5L1 5L3 45L0 62L-2 44Z')
       path(trim,'M-17 0L-6 -4V-18H-3V-5H4V-18H7V-4L17 0L9 5H-10Z',ink,2)
       c.restore()
     }
     path('#191633','M31 -57L44 -60L49 -53L47 -44L37 -42L31 -49Z',ink,3)
     for(let i=0;i<3;i++)box(steel,35+i*4,-55+i,3,6)
     c.restore()
   }
   mirror(()=>{
     path(steel,'M7 -94L29 -104L52 -92L58 -75L37 -79L23 -69L10 -81Z',ink,4)
     path(silver,'M11 -93L29 -103L52 -92L32 -95L20 -86Z')
     path('#211b44','M29 -96L49 -89L55 -78L36 -83L24 -77Z')
     path(trim,'M26 -87L31 -94L51 -88L33 -90L25 -79Z')
     path(steel,'M0 -91L23 -96L25 -76L15 -63L0 -54Z',ink,3)
     path(silver,'M1 -85L20 -93L21 -85L12 -84L4 -76Z')
     path('#171530','M8 -74L23 -82L17 -68L3 -60Z')
     path(trim,'M6 -66L19 -77L15 -69Z')
   })
   path('#6d203d','M-10 -74L0 -86L10 -74L0 -58Z',trim,2)
   glow(core+'d0',0,-73,20)
   path('#ffefb6','M-4 -74L0 -81L4 -74L0 -65Z')
   c.translate(-4,-4+sin(t*2))
   path(steel,'M-17 -99L-15 -114L-4 -121L12 -116L17 -104L10 -91L-4 -83Z',ink,4)
   path(silver,'M-15 -111L-4 -121L10 -116L-4 -114L-13 -107Z')
   path('#100c24','M-15 -105L-4 -99L14 -106L9 -94L-4 -85L-12 -93Z')
   path(core,'M-15 -102L-4 -99L11 -104L3 -97L-6 -95Z')
   glow('#ff573ecc',-6,-99,12);box('#fff5af',-11,-100,10,2)
   path(trim,'M-17 -106L-28 -128L-25 -109L-14 -99ZM7 -107L24 -130L20 -110L6 -98Z',ink,2)
   path('#fee2a0','M-5 -125L0 -113L-5 -102L-9 -113Z')
   if(second)path(gold,'M-7 -133L-4 -144L-1 -133L-4 -127Z')
   c.restore()
 }
 function hero(t:number,attack:number,boost:boolean,down:boolean,sweep=0){
   c.save()
   if(down){
     path('#232441','M-20 0V-6L-9 -7L-6 -12L11 -15L16 -5L21 -3V0H9L6 -7L-2 0Z',ink,3)
     path('#52648a','M-12 -5L-7 -7L8 -12L11 -9L2 -9Z')
     c.translate(-6,11);c.rotate(.42)
   }else if(attack>.48){
     path('#232441','M-10 -21L5 -21L13 -14L10 -6L14 -3H3L1 -12L-8 -8L-21 -5L-24 -14L-19 -11L-12 -14Z',ink,3)
     path('#52648a','M-10 -19L-1 -18L-10 -12L-20 -10L-12 -15ZM3 -18L11 -14L8 -11Z')
     c.rotate(attack*.26)
   }else{
     path('#232441','M-10 -21L6 -21L7 -7L13 -4V0H0L-3 -12L-8 -4L-6 0H-19L-14 -7Z',ink,3)
     path('#52648a','M-12 -9L-8 -18L-3 -16L-10 -6ZM3 -13L7 -7L4 -6Z')
     box('#8886ac',-18,-2,10,2);box('#a4a9c9',3,-2,10,2)
     c.rotate(attack*.26)
   }
   path('#383c64','M-10 -33L-4 -38L6 -32L7 -16L-6 -15L-15 -18Z',ink,3)
   path('#21223e','M-10 -31L-5 -30L0 -18L-13 -20Z')
   box('#727ba7',-11,-18,15,2)
   c.save();c.translate(-6,-32);c.rotate(down?-1.2:sin(t*4)*.12-attack*.22)
   path('#d73c54','M0 -3L-12 -4L-18 -1L-32 -3L-24 2L-27 5L-17 5L-9 1L1 2Z',ink,2)
   path('#ff985c','M0 -3L-12 -4L-18 -1L-28 -2L-17 1L-10 -2Z')
   c.restore()
   c.save();c.translate(0,round(sin(t*3)*.7))
   if(down){c.translate(0,-32);c.rotate(.3);c.translate(0,32)}
   path('#373c5c','M-15 -36V-45L-7 -54H5L13 -47L12 -34L5 -30L-8 -31Z',ink,3)
   path('#576689','M-14 -44L-7 -53H5L11 -47L2 -50H-6Z')
   path('#202039','M-14 -43L-7 -37L-1 -40L-2 -34L-10 -32Z')
   path('#ffc292','M4 -42L12 -45V-39L14 -38L11 -37V-34H5Z',ink,1)
   path('#291d32','M1 -41L5 -48L14 -45L12 -42L9 -44L7 -41L6 -43L4 -38Z')
   box(ink,10,-41,2,3);box('#ffc977',7,-37,2,1)
   line(ice,5,-53,12,-48,1.5)
   path('#ff654f','M-9 -34L5 -35L9 -32L-2 -28L-12 -31Z',ink,2)
   box('#ffb95f',2,-34,6,2)
   c.restore()
   c.translate(6,-25)
   path('#34385e','M-8 -5H0L4 2L10 3V9L-1 9L-9 2Z',ink,2)
   box('#66779d',-6,-4,6,2);box('#ffbb84',8,3,5,5)
   c.translate(12,5);c.rotate(down?1.15:.76+attack*.6+sweep)
   glow(boost?'#ffb846bb':'#25efff8c',0,-18,19)
   path(boost?gold:ice,'M-2 -2V-29L0 -37L2 -28V-2Z',ink,2)
   box('#fff',-1,-29,1,26);box(ink,-6,-3,13,4);box(gold,-5,-3,11,2)
   c.restore()
 }
 // Five sentries, one for each question. The next one moves forward after a hit.
 const colors=[coral,'#c49aff','#ff9c56','#ff80bc','#ffda65']
 function sentry(i:number,t:number,active:boolean){
   const color=colors[i]
   c.translate(0,-6+sin(t*3+i)*2)
   glow(color+'70',0,-19,32)
   mirror(()=>{
     path('#321e54','M5 -24L21 -28L17 -18L12 -14L16 -4L4 -10Z',ink,3)
     path(color,'M8 -21L19 -26L15 -20L7 -17Z')
     path('#6655a0','M4 -13L14 -16L16 -9L11 -6L6 -9Z',ink,2)
     path('#ac95dd','M7 -13L13 -15L15 -12L11 -13Z')
     path(color,'M2 -11L6 -8L3 -1Z')
   })
   path('#241737','M-9 -14H9L6 -5L0 0L-6 -5Z',ink,2)
   path(color,'M-4 -11L0 -14L4 -11L0 -6Z')
   path('#7264a6','M-14 -19V-30L-4 -36H7L14 -30V-19L3 -12H-6Z',ink,3)
   path('#c4b7fd','M-13 -27V-30L-4 -35H6L10 -32H-4Z')
   path('#463570','M4 -32L13 -29V-20L6 -15Z')
   path(ink,'M-14 -25L-4 -22L10 -26L7 -17L-4 -13L-13 -18Z')
   path(color,'M-13 -23L-5 -20V-18L-12 -20ZM-3 -20L7 -23L4 -19L-3 -18Z')
   glow(color+'aa',-4,-20,9)
   box('#fff9c9',-11,-21,3,1);box('#fff9c9',0,-21,4,1)
   mirror(()=>{
     path(color,i%2?'M7 -29L15 -40L14 -29L11 -26Z':'M8 -30L18 -34L14 -26L10 -25Z',ink,2)
   })
   if(i===4)path(gold,'M-7 -32L-9 -42L-3 -37L0 -45L3 -37L9 -42L7 -32Z',ink,2)
   if(active)path(gold,'M-6 -50L0 -47L6 -50L0 -42Z',ink,2)
 }
 function aura(t:number,power:number){
   glow('#ffc353bc',0,-31,64*power)
   c.save();c.scale(power,power)
   for(let j=0;j<11;j++){
     const x=(j-5)*5,h=50+22*cos(j*1.7+t*6)+10*sin(t*8+j)
     path(j%2?'#ffc24498':'#ffea8760','M'+x+' -2l-8 -31 4 4 -2 -'+(h*.56)+' 14 '+(h*.66)+'Z')
   }
   for(let j=0;j<26;j++){
     const k=(j*31+t*38)%90
     spark((sin(j*3.7)*36)+sin(t*5+j)*3,-k,j%4===0?1:0,j%3?gold:'#fffde4')
   }
   c.restore()
 }
 function ring(x:number,y:number,r:number,color:string,width:number){
   c.beginPath();c.arc(x,y,r,0,tau)
   c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function awaken(t:number,seconds:number,scale:number){
   const charge=clamp(seconds/1.12),burst=seconds-1.12
   if(burst<0){
     for(let j=0;j<42;j++){
       const r=(1-(charge+j/42)%1)*104*(1-charge*.8)
       spark(cos(j*32+t)*r,-25+sin(j*32+t)*r,j%4?0:1,j%2?ice:gold)
     }
     glow('#80ffffce',0,-25,8+charge*30)
     ring(0,-25,100*(1-charge),ice,1)
     return
   }
   const spread=ease(burst/.5),pulse=clamp(burst/.92)
   c.save()
   c.translate(0,-32)
   c.globalAlpha=1-pulse
   ring(0,0,128*pulse,'#fffce0',3)
   ring(0,0,102*pulse,gold,1)
   c.globalAlpha=1
   c.scale(spread*Math.min(1,W/(scale*235)),spread)
   mirror(()=>{
     c.save();c.rotate(.06*sin(t*4))
     for(let j=0;j<6;j++){
       c.rotate(.17)
       const length=105-j*8+4*sin(t*3+j)
       c.save();c.scale(length/100,1)
       path('#ff8736','M3 3L48 -42L100 -78L82 -49L29 -7Z')
       path('#ffdb63','M3 2L37 -34L100 -78L72 -47Z')
       path('#fffbd4','M3 2L48 -42L100 -78L59 -41Z')
       c.restore()
     }
     c.restore()
   })
   c.restore()
 }
 function slash(x:number,y:number,size:number,color:string,alpha:number){
   c.save();c.translate(x,y);c.scale(size,size);c.globalAlpha=alpha
   glow(color+'cf',0,0,42)
   path(color,'M-63 39Q18 14 52 -58Q31 11 -63 39Z')
   path('#fffce5','M-63 39Q15 18 52 -58Q20 17 -63 39Z')
   c.restore()
 }
 const sky=document.createElement('canvas')
 let t=0
 function draw(time:number){
   frame=requestAnimationFrame(draw)
   const state=getView()
   const w=Math.max(1,round(canvas.clientWidth*230/Math.max(1,canvas.clientHeight)))
   const resize=W!==w
   if(!resize&&state===prev&&(reduced||time-last<30))return
   const {win,second,coding,revive,attempt,cleared,down,shot}=state
   const boost=attempt===5
   const charge=shot==='finish',impact=shot==='impact',shatter=shot==='shatter'
   const finale=charge||impact||shatter
   const elapsed=Math.max(0,time-state.started)
   const p=reduced?1:clamp(elapsed/(state.duration||1))
   // Slow the portal, cloth and airborne sparks along with the final swing.
   if(!reduced)t+=Math.min(70,time-last)*.001*(impact?.08:1)
   last=time
   if(resize||prev?.second!==second||prev?.win!==win){
     canvas.width=sky.width=W=w;canvas.height=sky.height=H=230
     skyline(second,win)
     sky.getContext('2d')!.drawImage(canvas,0,0)
   }
   const strikeMs=Math.min(state.duration,610-attempt*36)
   // Wind up, hold contact briefly, then follow through in slow motion.
   let a=1
   if(shot&&!reduced){
     if(charge)a=.4*p**4
     else if(impact)a=.4+.18*clamp((p-.09)/.91)
     else if(shatter)a=.58+.42*ease(p*1.45)
     else a=clamp(elapsed/strikeMs)
   }
   const rise=revive&&!reduced?ease((elapsed-900)/360):1
   const swing=sin(a*PI),hit=clamp(1-Math.abs(a-.5)*4)
   const counter=shot==='counter',striking=shot==='strike'||finale||shot==='block'
   const small=W<300
   const x=round(W*.5+Math.min(W*((second||win) ? .18 : .055),102)),y=small?183:193
   const clearance=Math.max(small?124:74,canvas.clientHeight*.24)*H/canvas.clientHeight
   const scale=Math.max(.4,Math.min(.94,W/218,(y-7-clearance)/144))
   const u=revive?W/2:round(W*.5-Math.min(W*.26,119)),v=202
   const heroScale=revive?Math.min(W/99,1.79):scale*1.23
   const power=reduced?0:charge?ease(p):impact?1:shatter?1-ease(p):0
   if(win&&(resize||!prev?.win)){
     canvas.parentElement!.style.setProperty('--portal-x',100*x/W+'%')
     canvas.parentElement!.style.setProperty('--portal-y',100*(y-71*scale)/H+'%')
   }
   prev=state
   const coreY=y-74*scale
   c.save()
   if(power){
     const zoom=1+power*(small?.24:.44)
     c.translate(W*.5,H*.5)
     c.scale(zoom,zoom)
     c.translate(-W*.5-power*(x-W*.5-26*scale),-H*.5-power*(coreY-H*.5-13*scale))
   }else if(hit&&(counter||striking)){
     c.translate(W/2,H/2);c.scale(1+hit*.036,1+hit*.036);c.translate(-W/2+hit*sin(a*70)*2,-H/2+hit*cos(a*60))
   }
   c.drawImage(sky,0,0)
   if(second||win)portal(x,y-71*scale,scale,t,coding,win)
   if(revive){
     box('#0b0825'+round(215-rise*95).toString(16),0,0,W,H)
     if(rise)portal(u,v-47*heroScale,heroScale*.76*rise,t,false,true)
   }
   if(power)box('rgba(10,5,34,'+power*.68+')',0,0,W,H)
   for(let i=0;i<58;i++){
     const px=(i*117+t*6)%W,py=202-(i*67+t*(8+i%5))%150
     spark(px,py,i%9===0?1:0,i%3?'#ffffff92':gold)
   }
   function shadow(X:number,Y:number,size:number,hue:string){
     oval('#0c0825a8',X,Y,size,7);oval(hue,X,Y,size*.73,4);oval('#151028',X,Y,size*.67,3)
   }
   const bossX=x-(counter?swing*Math.max(0,x-u-(second?76:35)*scale):0)
   const dash=striking?swing*Math.max(0,x-u-(second?62:42)*scale):0
   const heroX=u+dash-(counter?hit*9:charge?10*sin(p*PI):0)
   const jump=second?v-coreY-(finale?13:25)*scale:(5+attempt*1.6)*scale
   const lift=striking?swing*jump:revive?rise*(10+sin(t*3)*3):0
   if(second){
     shadow(bossX,y,49*scale,'#fa537e')
     c.save();c.translate(round(bossX),y-4);c.scale(scale,scale)
     if(shatter)c.globalAlpha=1-ease(p*2)
     knight(t,coding,counter?swing:0,striking?hit:0)
     c.restore()
   }else if(!win&&!revive){
     const spacing=Math.min(79,W*.158),size=Math.max(.4,Math.min(1.12,spacing/47,(185-clearance)/85))
     const rows=[[0,0],[1,-44],[1,9],[2,-64],[2,-11]]
     const struck=shot==='strike',first=struck?cleared-1:cleared
     const slide=struck?Math.max(0,2*a-1):0
     for(let i=4;i>=first;i--){
       const j=i-first,active=j===0,defeated=active&&struck
       if(defeated&&slide===1)continue
       const [dx,dy]=rows[j],[nextX,nextY]=rows[Math.max(0,j-1)]
       const X=(active?bossX:x)+spacing*(dx+(nextX-dx)*slide)
       const Y=y+(dy+(nextY-dy)*slide)*Math.min(1,size)
       const s=size*(active?1.14:j===1?.92+.22*slide:.92)
       c.save()
       if(defeated)c.globalAlpha=1-slide
       shadow(X,Y,22*s,colors[i])
       c.translate(round(X),round(Y));c.scale(s,s)
       sentry(i,t,active&&!defeated||j===1&&slide>.8)
       c.restore()
     }
   }
   shadow(heroX,v,27*heroScale,boost?gold:ice)
   const attack=striking?swing:0
   const sweep=finale?swing*(ease((a-.36)/.28)-.72):0
   if(dash>2&&attempt>1&&a<.59){
     for(let j=1;j<attempt;j++){
       c.save()
       c.globalAlpha=(1-j/attempt)*.38*clamp((.59-a)*6)
       c.translate(round(heroX-dash*j*.18),round(v-lift*(1-j*.18)))
       c.scale(heroScale,heroScale)
       hero(t,attack,boost,false)
       c.restore()
     }
   }
   c.save();c.translate(round(heroX),round(v-lift));c.scale(heroScale,heroScale)
   if(revive)awaken(t,reduced?3:elapsed/1000,heroScale)
   if(boost&&!win&&rise)aura(t,rise*(revive?1.14:.9))
   hero(t,attack,boost&&rise>.4,down&&(!counter||a>.46)||rise<.34,sweep)
   c.restore()
   if((counter||striking)&&a<1){
     const X=counter?u:x,Y=counter?v-28*heroScale:second?coreY:y-28*scale
     const color=counter?coral:boost?gold:ice
     if(hit&&!charge){
       slash(X,Y,scale*(finale?1.5:second?1:.75),color,hit)
       if(finale){
         const r=hit*scale*57
         line(gold,X-r,Y-r*.87,X+r,Y+r*.87,hit*5)
         line('#fff',X-r,Y-r*.87,X+r,Y+r*.87,hit*2)
         ring(X,Y,scale*(a-.4)*258,gold,hit*1.6)
       }
     }
     if(a>.38&&!charge){
       const radius=(a-.38)*107
       for(let j=0;j<24;j++)box(j%3?color:'#fff',X+cos(j*48)*radius,Y+sin(j*48)*radius*.84,2,2)
     }
   }
   if(shatter&&!reduced){
     c.save();c.globalAlpha=1-ease((p-.42)/.58)
     glow('#ffda80',x,coreY,115*(1-p))
     for(let j=0;j<64;j++){
       const r=scale*(10+Math.sqrt(p)*(65+j*19%92))
       c.save();c.translate(x+r*cos(j*17),coreY+r*sin(j*17)+p*p*83)
       c.rotate(j+p*7)
       path([gold,'#ff795e','#fff8ce','#a24b80'][j%4],'M0 -8L3 3L-2 6Z')
       c.restore()
     }
     c.restore()
   }
   if(win)for(let j=0;j<75;j++)box(j%2?gold:ice,(j*37+sin(t+j)*14+W)%W,(j*71+t*30)%H,2,3)
   c.restore()
 }
 frame=requestAnimationFrame(draw)
 return ()=>cancelAnimationFrame(frame)
}
