import {position,stops,campusFill} from '../career'
const ink='#100f29'
export const palette=["#292449","#fff5d9","#ff8566","#ffd269","#61d8c2"]
export function landscape(canvas:HTMLCanvasElement,chapter:(n:number)=>void,reduced:MediaQueryList,effects:{current:{items:number,started:number,level:number,art:string,skip:boolean}},lastLevel:number,onMessage:(ready:boolean)=>void){
 const screen=canvas.getContext('2d')!
 let c=screen,W=0,H=0,Y=0,seed=1
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const r=(max:number)=>Math.floor(rand()*max)
 const pick=(items:string[])=>items[r(items.length)]
 function box(x:number,y:number,w:number,h:number,color:string){
   c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
 }
 function oval(x:number,y:number,w:number,h:number,color:string){
   for(let i=-h;i<=h;i++){
     const a=Math.round(w*Math.sqrt(1-(i/(h+.2))**2))
     box(x-a,y+i,2*a+1,1,color)
   }
 }
 function glow(x:number,y:number,size:number,color:string){
   const g=c.createRadialGradient(x,y,0,x,y,size)
   g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
   c.fillStyle=g;c.fillRect(x-size,y-size,size*2,size*2)
 }
 function layer(paint:()=>void){
   const sheet=document.createElement('canvas')
   sheet.width=W+160;sheet.height=H;c=sheet.getContext('2d')!;c.translate(80,0)
   paint();c=screen;return sheet
 }
 function sky(n:number,onRoute=false,overcast=false){
   const childhood=n===1&&!onRoute
   const morning=n===3
   const colors=[
    ['#10102e','#242160','#624399','#de679b','#ffab73'],
    childhood?['#282552','#724077','#c4576b','#ff9260','#ffcf86']:['#24204d','#814975','#e97978','#ffbc77','#ffe1a3'],
    ['#102044','#23558c','#449ec1','#95d9d1','#ffe7ae'],
    ['#257fc6','#51b9ef','#85ddf5','#b6eff4','#fff7d9']
   ][n]
   const g=c.createLinearGradient(0,0,0,Y)
   colors.forEach((color,i)=>g.addColorStop([0,.34,.61,.77,1][i],color))
   c.fillStyle=g;c.fillRect(-80,0,W+160,H)
   if(!morning)for(let i=0;i<W*.75;i++){
     const x=r(W+120)-60,y=r(Y*.8)
     c.globalAlpha=.2+rand()*.7
     box(x,y,1,1,'#fff2cb')
     if(i%17===0){box(x-1,y,3,1,'#ffe2bc');box(x,y-2,1,5,'#fff3dc');glow(x,y,6,'#ffb49355')}
   }
   c.globalAlpha=1
   const narrow=W<H
   const x=Math.round(W*(onRoute?(narrow?.92:.84):narrow?.84:.51))
   const y=Math.round(H*(onRoute&&narrow?.414:narrow?.19:.29))
   const radius=Math.round(Math.min(W*(onRoute&&narrow?.05:.081),26))
   if(overcast)c.globalAlpha=0
   if(childhood){
     for(let j=4;j>=1;j--)oval(x,y,radius+4*j,radius+4*j,'#ffa77715')
   }else glow(x,y,radius*3.3,morning?'#ffffceaa':'#ff997864')
   if(!childhood)glow(x,y,radius*1.5,'#ffcb9077')
   oval(x,y,radius,radius,'#ffc889')
   oval(x,y-1,radius-1,radius-1,'#fff3c5')
   if(!n)for(let i=0;i<29;i++){
     const angle=rand()*6.28,dist=radius*(.46+rand()*.38)
     oval(x+Math.cos(angle)*dist,y+Math.sin(angle)*dist,1+r(3),1+r(2),'#ffdf9f99')
   }
   c.globalAlpha=1
   if(!morning)for(let i=0;i<3;i++){
     const sx=[.51,.91,.17][i]*W,sy=H*[.19,.14,.13][i]
     for(let j=0;j<29;j++){
       c.globalAlpha=(1-j/29)**2;box(sx+j,sy-j*.5,2,1,'#ffdaa5')
     }
     c.globalAlpha=1
   }
   const clouds=morning?['#ffffff','#f5fdff','#d1efff']:n===2?['#c2e1d8','#96c8d3','#7cbacd']:['#ff999b','#ba639c','#824d91']
   function cloud(cx:number,cy:number,size:number){
     if(childhood){
       for(let row=0;row<5;row++){
         const w=Math.round(size*(1-row*.19))
         box(cx-w-row,cy-row*2,w*2,2,row===4?'#ffd692':'#cc6779')
       }
       for(let j=0;j<6;j++)box(cx-size+r(size*2),cy+3+r(4),5+r(8),1,'#ee8b7a')
       return
     }
     for(let k=-size;k<size;k++){
       const v=1-Math.abs(k)/size
       const h=Math.floor(v*(.6+.25*Math.cos(k*.19)+.15*Math.cos(k*.45))*size*.4)+r(2)
       box(cx+k,cy-h,1,h,clouds[0])
       box(cx+k,cy-h+2,1,Math.max(h-2,0),clouds[1])
       box(cx+k,cy-h+5,1,Math.max(h-5,0),clouds[2])
     }
     for(let i=0;i<14;i++)box(cx-size+r(size*2),cy+r(6),3+r(18),1,clouds[r(3)])
   }
   c.globalAlpha=morning?.96:.62
   cloud(x+radius*1.6,y+radius*.8,Math.round(radius*1.7))
   cloud(x-radius*1.35,y+radius*.98,radius)
   cloud(W*.98,Y*.49,47)
   for(let i=0;i<W/30;i++)cloud(r(W+90)-45,Y*.63+r(49),15+r(39))
   c.globalAlpha=1
   const shade=c.createLinearGradient(0,0,narrow?0:W*.61,narrow?Y*(morning?.67:1):0)
   shade.addColorStop(0,morning?'#112950af':'#110f3466');shade.addColorStop(.55,morning?'#18345b88':'#1a123b55');shade.addColorStop(1,'#21133b00')
   c.fillStyle=shade;c.fillRect(-80,0,W+160,Y)
 }
 function city(n:number){
   const palette=[['#94538b','#613e80','#392d62','#201d43'],['#be6572','#8d4c69','#503451','#352543'],['#5897ac','#406c91','#304b70','#223353']][n]
   palette.forEach((col,i)=>{
     for(let x=-80;x<W+80;){
       const w=6+r(10+i*6),h=14+r(40)+((x>W*.5&&x<W*.93)?r(33):0)
       const y=Y-h-29+i*10
       box(x,y,w,Y-y,col)
       box(x+2,y-3,w/2,3,col)
       box(x,y,1,Y-y,'#ffbc9433')
       if(r(2))box(x+4,y-r(14),1,14,col)
       const step=i+3
       for(let a=x+2;a<x+w-2;a+=step)for(let b=y+3;b<Y;b+=step){
         if(r(3))box(a,b,step-2,1+r(3),pick(['#ffb074','#ffe998','#ff8a70','#bc94ca88','#251f4844','#35205188']))
       }
       x+=w+r(4)
     }
   })
   if(!n){
     const x=W*.605,y=Y-104
     for(let j=0;j<80;j++){
       const a=Math.floor(j/14)
       box(x-a,y+j,a*2+1,1,j%7<3?'#ff7469':'#452758')
     }
     for(const j of [25,48]){box(x-5,y+j,11,5,ink);box(x-5,y+j+1,11,1,'#ffcb83')}
     glow(x,y,6,'#ff4545');box(x,y,1,2,'#ffd498')
   }
 }
 function plant(x:number,y:number,n:number){
   for(let i=0;i<n;i++){
     const dx=r(23)-11,dy=4+r(19)
     for(let t=0;t<dy;t++)box(x+dx*t/dy,y-t,1,1,ink)
     oval(x+dx,y-dy,2+r(3),2+r(3),pick([ink,'#252448','#393464','#534076']))
     box(x+dx-1,y-dy-2,2,1,'#866195')
   }
   box(x-7,y,14,10,ink);box(x-8,y,16,3,'#81475c');box(x-6,y+3,9,7,'#492c4a')
 }
 function roof(){
   for(let x=-80;x<W+80;x+=28){
     box(x,Y-24,2,24,ink);box(x,Y-24,1,24,'#5d486c')
   }
   for(const y of [Y-24,Y-12]){
     box(-80,y,W+160,3,ink);box(-80,y,W+160,1,'#906083')
   }
   // The final pole enters the frame as the rooftop scrolls away.
   const poles=[[Math.round(W*.52),Y-83],[Math.round(W*.91),Y-142],[W+51,Y-112]]
   for(const [i,[x,y]] of poles.entries()){
     if(i){
       const [left,top]=poles[i-1]
       for(let j=0;j<3;j++){
         let last=top+j*9
         for(let px=left;px<=x;px++){
           const u=(px-left)/(x-left)
           const py=Math.round(top+(y-top)*u+j*9+4*u*(1-u)*Math.min(33+j*3,(x-left)*.18))
           box(px,Math.min(last,py),1,Math.max(1,Math.abs(py-last)),ink)
           last=py
         }
       }
     }
     box(x-2,y-10,5,Y-y+10,ink);box(x-2,y-10,1,Y-y+10,'#905676')
     for(let j=0;j<3;j++){
       box(x-13,y+j*9,27,2,ink)
       for(const dx of [-10,-5,5,10])box(x+dx,y+j*9-3,2,3,ink)
     }
   }
   for(let i=0;i<2;i++){
     const x=i?W-36:-28
     box(x,Y-38,65,38,ink);box(x+1,Y-37,63,33,'#423762');box(x,Y-38,65,2,'#bc7185')
     for(let j=0;j<10;j++)box(x+5,Y-32+j*3,55,2,'#201b40')
     oval(x+38,Y-20,15,15,ink)
     for(let j=12;j>0;j-=3)oval(x+38,Y-20,j,j,j%2?ink:'#44375d')
     plant(x+12,Y-48,14)
   }
   plant(W-47,Y-10,22);plant(42,Y-10,12)
 }
 function school(){
   const x=anchor(),wide=92
   const roof='#16475f'
   box(x-wide,Y-81,wide*2,81,ink)
   box(x-wide+3,Y-80,wide*2-6,80,'#ecd291')
   for(let j=0;j<31;j++){
     box(x-wide-9+j,Y-80-j,2*(wide+9-j),2,j%5===0?'#321f40':roof)
   }
   for(let a=-wide+10;a<wide-15;a+=25){
     for(let row=0;row<2;row++){
       const y=Y-70+row*36
       box(x+a,y,19,26,ink);box(x+a+2,y+2,15,21,'#78c2d2')
       box(x+a+2,y+2,15,5,'#5393af')
       for(let j=0;j<6;j++)box(x+a+2+j,y+18-j,1,3,'#a8e2df')
       box(x+a+9,y,2,26,ink);box(x+a,y+9,18,2,ink)
     }
   }
   box(x-wide,Y-41,wide*2,3,'#935650')
   for(let j=-88;j<90;j+=25){
     box(x+j,Y-79,3,78,'#b0765a')
     box(x+j,Y-79,1,78,'#ffecb6')
   }
   box(x-wide-3,Y-81,wide*2+6,3,'#e59158')
   box(x-16,Y-40,32,40,roof);box(x-11,Y-36,22,36,ink)
   box(x-8,Y-33,16,33,'#543449');box(x+4,Y-17,2,2,'#ffe690')
     oval(x,Y-95,13,13,ink);oval(x,Y-95,11,11,'#fff4c3')
     box(x,Y-102,1,8,ink);box(x,Y-95,6,1,ink)
     box(x-wide-16,Y-126,2,126,ink);oval(x-wide-15,Y-126,2,2,'#ffdf94')
   plant(x-wide+3,Y-10,15)
   plant(x+wide-3,Y-10,15)
 }
 function shopX(){return Math.min(W-58,Math.round(W*.745))}
 function shopScale(){return W<H?.75:1}
 let language=canvas.lang
 function shop(){
   const x=shopX()
   c.save()
   c.translate(x,Y);c.scale(shopScale(),shopScale());c.translate(-x,-Y)
   // The family home shares its facade with the grocery store below.
   box(x-64,Y-173,128,88,ink)
   box(x-61,Y-169,122,81,'#ffa36a')
   box(x-56,Y-164,112,54,'#ffdb91')
   box(x-56,Y-164,112,5,'#e47952')
   for(let j=0;j<18;j++){
     const a=71-j
     box(x-a,Y-170-j,a*2,2,j%5?'#b94d46':'#713049')
     for(let k=-a+2;k<a;k+=10)box(x+k,Y-170-j,2,1,'#e47952')
   }
   box(x-55,Y-189,110,3,'#713049')
   box(x-70,Y-170,140,3,'#ffa36a');box(x-70,Y-167,140,4,'#34203c')
   box(x-13,Y-155,26,45,ink);box(x-11,Y-153,22,43,'#954345')
   box(x-8,Y-150,16,18,'#ffbd55');box(x-1,Y-150,2,18,'#713049')
   box(x-8,Y-143,16,2,'#713049');box(x+6,Y-128,3,3,'#ffdb91')
   for(const side of [-1,1]){
     const a=x+side*35
     box(a-16,Y-155,32,33,'#954345')
     box(a-14,Y-153,28,29,ink)
     box(a-12,Y-151,24,25,'#ffbd55')
     box(a-12,Y-143,24,17,'#ffdb91')
     for(let i=0;i<25;i++){
       const w=3+Math.floor(Math.abs(i-16)/3)
       box(a-12,Y-151+i,w,1,'#368b8b');box(a+12-w,Y-151+i,w,1,'#19516a')
     }
     box(a-1,Y-151,2,25,'#713049');box(a-12,Y-144,24,2,'#713049')
     box(a-17,Y-124,34,3,'#fff2bb')
   }
   for(let j=-60;j<=60;j+=6)box(x+j,Y-127,2,17,'#34203c')
   box(x-62,Y-129,124,3,'#34203c');box(x-62,Y-130,124,1,'#65c591')
   for(const a of [x-48,x+42]){
     for(let k=-2;k<=2;k++){
       const y=Y-122-Math.round(Math.cos(k*2)*3)
       oval(a+k*4,y,4,4,'#19516a');oval(a+k*4-1,y-2,3,3,'#65c591')
       box(a+k*4-2,y-4,2,2,'#ffdb91')
     }
     box(a-9,Y-119,18,8,'#b94d46');box(a-10,Y-120,20,3,'#ffa36a')
   }
   box(x-69,Y-112,138,6,'#34203c');box(x-69,Y-113,138,3,'#fff2bb')
   for(let j=0;j<4;j++)box(x-61,Y-104+j*5,122,2,'#b94d46')
   box(x-64,Y-86,128,86,ink)
   box(x-61,Y-84,122,84,'#ffa36a')
   box(x-54,Y-68,108,68,'#34203c')
   for(let j=0;j<3;j++){
     const y=Y-58+18*j
     for(let k=-49;k<49;k+=6){
       const col=pick(['#ff6a4f','#ffbd55','#65c591','#f68da0'])
       box(x+k,y,5,11,col);box(x+k,y+3,5,3,'#ffdb91')
     }
     box(x-52,y+11,104,3,'#b94d46')
   }
   for(let a=-52;a<=45;a+=9){
     for(let j=0;j<3;j++){
       const y=Y-65+j*8
       box(x+a,y,7,7,pick(['#ff6a4f','#368b8b','#ffbd55']))
       box(x+a+1,y+2,5,2,'#fff2bb')
       box(x+a+2,y+5,4,1,'#713049')
     }
   }
   box(x-50,Y-22,100,22,'#b94d46')
   box(x-51,Y-24,102,4,'#ffbd55')
   for(let j=-4;j<=4;j++)box(x+j*11,Y-20,2,20,'#954345')
   for(let j=-7;j<7;j++){
     const col=j%2?'#ff6a4f':'#ffdb91'
     box(x+j*10,Y-86,10,16,col)
     oval(x+j*10+5,Y-70,5,4,col)
   }
   box(x-60,Y-109,120,23,ink)
   box(x-58,Y-107,116,19,'#954345')
   c.fillStyle='#fff2bb';c.textAlign='center';c.font='bold 12px monospace'
   c.fillText(language==='en'?'FAMILY SHOP':'TOKO KELONTONG',x,Y-93,110)
   for(const side of [-1,1]){
     const lamp=x+side*54
     box(lamp-3,Y-66,6,7,'#ffbd55')
     box(lamp-2,Y-65,4,4,'#fff2bb')
   }
   for(let j=0;j<3;j++){
     const a=x-68+j*10
     box(a,Y-15,9,15,'#4976ac');box(a+2,Y-19,5,4,'#92d5ec')
     box(a+1,Y-12,7,5,'#92d5ec')
   }
   c.restore()
 }
 function anchor(){
   return Math.round(W*(W<H?.63:.738))
 }
 function dorm(){
   const x=anchor()

   tree(x-76,Y,68)
   tree(x+91,Y,57)
   box(x-87,Y-72,174,72,'#eca36c')
   for(let j=0;j<20;j++)box(x-94+j,Y-72-j,188-2*j,1,j%4?'#265765':'#418383')
   for(const a of [-76,-51,31,56]){
     for(const y of [Y-62,Y-28]){
       box(x+a,y,19,24,ink)
       box(x+a+2,y+2,15,20,'#ffcf79')
       box(x+a+9,y,2,23,'#60354a')
       box(x+a,y+7,19,2,'#60354a')
       box(x+a-1,y+23,21,2,'#ffe5ac')
     }
   }
   box(x-88,Y-37,176,4,'#a65948')
   box(x-87,Y-33,174,5,'#5f33513d')
   box(x-87,Y-71,174,7,'#472f5044')
   for(let i=0;i<12;i++)box(x-87,Y-12+i,174,1,'rgba(48,29,73,'+i*.035+')')
   box(x-26,Y-85,52,85,'#fee2a1')
   for(let j=0;j<26;j++)box(x-34+j,Y-83-j,69-2*j,1,j%4?'#214055':'#376374')
   box(x-1,Y-118,3,10,'#fbba51');oval(x,Y-119,3,3,'#ffe48b')
   oval(x,Y-68,12,12,ink);oval(x,Y-68,10,10,'#fff9d1')
   box(x,Y-76,1,9,ink);box(x,Y-68,5,1,ink)
   oval(x,Y-30,16,16,'#72374a');box(x-16,Y-30,33,30,'#72374a')
   box(x-13,Y-32,27,32,ink);box(x,Y-32,1,32,'#e9905a')
   for(const side of [-1,1]){
     const a=x+21*side
     box(a-2,Y-36,5,8,'#ffdf7a');glow(a,Y-32,14,'#ffaa4b99')
     plant(a+side*14,Y-10,18)
   }
 }
 function residents(mid:number,t:number,bell:number){
   // The bell draws students to the door and lights up the stairwell.
   const rush=Math.sin(bell*Math.PI)**2
   const open=Math.round(10*rush)
   if(open>0){
     box(mid-open,Y-31,open*2,31,'#ffc373')
     for(let i=0;i<4;i++)box(mid-open,Y-4*i-3,open*2,2,'#a35444')
     glow(mid,Y-16,27,'#ffb4557a')
   }
   for(const side of [-1,1]){
     const windowX=mid+(side>0?65:-67)
     glow(windowX,Y-51,28,'#ffbb4638')
     const head=windowX+Math.round(Math.sin(t*.48+side)*4)
     oval(head,Y-48,3,3,'#885047')
     box(head-4,Y-45,9,4,'#885047')
     box(windowX,Y-61,2,22,'#60354a')
     const f=t*.35+side*1.8
     const dx=8+(54+Math.sin(f)*39)*(1-rush)
     const gait=Math.sin(t*3+side)*Math.min(1,Math.abs(Math.cos(f))*2+2*rush)
     c.save()
     c.translate(Math.round(mid+side*dx),Y-1)
     c.scale((Math.cos(f)<0||rush>0?-side:side),1)
     oval(1,0,9,2,'#2a1d3990')
     for(const sign of [-1,1]){
       const foot=sign*gait*4
       for(let i=0;i<9;i++)box(foot*i/9-2,-10+i,4,2,'#26395b')
       box(foot-2,-2,6,2,ink);box(foot-2,-1,6,1,'#eedfc7')
     }
     c.translate(0,Math.round(Math.abs(gait)))
     box(-6,-20,12,12,ink);box(-5,-20,10,10,'#fff0c8')
     box(-8,-19,5,10,side>0?'#91494c':'#487891')
     box(-1-gait*2,-16,4,6,'#e4ab7b')
     box(1,-15,7,5,side>0?'#448081':'#bd5846');box(3,-14,5,1,'#ffe9b2')
     oval(0,-25,7,7,ink);box(-3,-28,10,8,'#ffc28b')
     box(4,-26,2,3,ink)
     box(-6,-32,12,5,side>0?ink:'#553753')
     box(-6,-30,12,1,'#5a456e')
     c.restore()
   }
 }
 function portalX(){return W-29}
 function portal(size:number,t:number){
   const x=portalX(),y=Y-39
   c.save()
   c.translate(x,y)
   c.scale(size,size)
   glow(0,0,63,'#50efffc9')
   oval(0,0,23,44,'#7556dc')
   oval(0,0,21,42,'#62f9ff')
   oval(0,0,19,40,'#edffff')
   oval(0,0,18,38,'#4143ae')
   oval(0,0,15,34,ink)
   for(let i=0;i<90;i++){
     const a=i*.15+t*1.4,r=i/90
     box(Math.cos(a)*16*r,Math.sin(a)*35*r,2,2,i%6?'#886ffd':'#a1faff')
   }
   for(let i=0;i<16;i++){
     const a=i*2.4-t,r=1+.19*Math.sin(i+t)
     const dx=Math.cos(a)*26*r,dy=Math.sin(a)*47*r
     box(dx-1,dy,3,1,'#fff4b5');box(dx,dy-2,1,5,'#fff4b5')
   }
   c.restore()
 }
 function wipe(progress:number){
   const x=portalX(),y=Y-39
   const tile=Math.ceil(Math.max(W,H)/38)
   const radius=Math.hypot(x,y)
   for(let i=0;i<W;i+=tile)for(let j=0;j<H;j+=tile){
     const delay=Math.min(1,Math.hypot(i-x,j-y)/radius)
     const age=progress*2.7-delay*.85
     if(age<=0||age>=1.85)continue
     const edge=Math.min(age,1.85-age)
     box(i,j,tile,tile,edge<.06?'#edffff':edge<.14?'#62f9ff':edge<.24?'#7556dc':ink)
   }
 }
 // The far wall moves more slowly than the near edge of the repair bench.
 function repairWall(){
   const frame='#12142d',wood='#63384e'
   box(-420,-230,840,350,'#282040')
   for(let x=-420;x<420;x+=26)box(x,-210,2,300,'#221d39')
   box(-304,-105,223,164,frame)
   const night=c.createLinearGradient(0,-105,0,50)
   night.addColorStop(0,'#1a204e');night.addColorStop(.7,'#5f5590');night.addColorStop(1,'#de8195')
   c.fillStyle=night;c.fillRect(-299,-100,213,152)
   oval(-152,-61,18,18,'#ffedb3')
   oval(-159,-67,16,16,'#37356d')
   for(let j=0;j<46;j++)box(-296+j*73%207,-97+j*37%71,1,1,'#ffe9cb')
   for(let row=0;row<2;row++)for(let j=0;j<14;j++){
     const x=-299+j*15,y=-32+(j*29+row*13)%46+row*22
     box(x,y,16,52-y,row?'#242444':'#3e3b67')
     for(let k=0;k<6&&y+k*8<45;k++){
       box(x+3,y+4+k*8,3,3,(j+k)%3?'#675385':'#ffc481')
       box(x+9,y+4+k*8,3,3,(j+k)%4?'#583d68':'#ff9567')
     }
   }
   for(const x of [-232,-162])box(x,-101,6,157,frame)
   box(-302,-42,216,5,frame)
   box(-310,49,235,8,wood);box(-310,49,235,2,'#ac6372')
   // Parts drawers and stacked manuals.
   for(const y of [-46,23]){
     box(79,y,223,10,frame);box(79,y,223,3,'#925362')
     for(let j=0;j<9;j++){
       const h=26+j*17%29
       box(90+j*10,y-h,9,h,['#49608a','#b0525c','#ae754d','#336469'][j%4])
       box(91+j*10,y-h+4,7,2,'#ffc08d')
       box(91+j*10,y-6,7,1,'#deb188')
     }
     for(let i=0;i<3;i++)for(let j=0;j<3;j++){
       const x=188+j*34,v=y-51+i*17
       box(x,v,32,16,'#464166');box(x+9,v+5,14,5,'#c59c89');box(x+12,v+6,8,2,wood)
     }
   }
   glow(-112,46,146,'#ff8a4859')
 }
 function repairTools(){
   // Anglepoise lamp, with the light falling on the left half of the bench.
   oval(-189,114,46,8,'#231530aa')
   oval(-188,107,27,8,ink);oval(-188,104,24,6,'#37657a')
   for(let i=0;i<72;i++){
     box(-190-i*.42,102-i,8,2,ink);box(-189-i*.42,102-i,3,2,'#489399')
     box(-219+i,29-i*.64,2,8,ink);box(-219+i,29-i*.64,2,3,'#74b9ac')
   }
   for(const [x,y] of [[-218,33],[-149,-13]]){
     oval(x,y,7,7,ink);oval(x,y,3,3,'#d38b65')
   }
   for(let j=0;j<28;j++){
     box(-156-j*.42,-11+j,19+j,1,ink)
     box(-154-j*.42,-11+j,15+j,1,'#397b86')
     box(-153-j*.42,-11+j,4,1,'#79bcad')
   }
   oval(-144,17,23,5,ink);oval(-144,18,20,3,'#ffed9f')
   for(let j=0;j<99;j++)box(-163-j*.52,18+j,38+j*1.35,1,'#ffbf551a')
   glow(-142,24,80,'#ffbd5580')
   oval(-131,116,75,16,'#ffba5538')
   // Screw tray, a spare circuit board and two precision drivers.
   c.save();c.translate(-166,131);c.rotate(-.14)
   box(-39,0,84,44,ink);box(-37,2,80,38,'#414764')
   box(-34,5,46,32,'#217171')
   for(let j=0;j<6;j++){
     box(-31,8+j*5,35-j*3,1,'#83bf87')
     box(-29+j*6,4,3,3,'#ffd176')
   }
   box(-22,12,18,14,ink);box(-19,14,12,7,'#453f62')
   for(let j=0;j<6;j++){
     const x=20+j*17%18,y=7+j*11%27
     oval(x,y,3,2,ink);box(x-1,y-1,3,1,'#bed3e1')
   }
   c.restore()
   for(let i=0;i<2;i++){
     c.save();c.translate(-143+i*18,185+i*9);c.rotate(-.41)
     box(0,2,55,2,'#cdd0df');box(0,-1,27,8,ink)
     box(2,0,23,5,i?'#ef8255':'#4ab8ae');box(4,1,18,1,'#fff2ac')
     c.restore()
   }
   // Service notebook and a mug of pens.
   oval(187,110,32,9,'#241530aa')
   for(let i=0;i<5;i++){
     c.save();c.translate(182,90);c.rotate((i-2)*.18)
     box(-2,-49+i*3,5,48,['#d6694c','#eeba63','#749bb8'][i%3])
     c.restore()
   }
   box(160,70,44,39,ink);box(162,73,40,33,'#336576')
   box(164,73,9,33,'#478897');box(160,71,44,3,'#94c8ac')
   oval(182,106,20,4,'#28495f')
   c.save();c.translate(154,153);c.rotate(.15)
   box(-25,-25,98,69,ink);box(-22,-23,91,62,'#c78869')
   box(-20,-23,88,58,'#ffe1ad')
   for(let i=0;i<7;i++)box(-10,-13+6*i,34+i*13%28,2,'#ae7867')
   for(let i=0;i<8;i++)box(-25,-20+i*7,9,2,'#34243d')
   box(51,-31,5,58,'#214458');box(52,-30,1,57,'#6995a3')
   c.restore()
 }
 function room(progress:number,elapsed:number){
   const fixed=progress===16
   const light=fixed?'#79fada':'#ffbd74'
   const push=reduced.matches?1:Math.min(1,Math.max(0,elapsed/5000))
   const approach=push*push*(3-2*push)
   const transition=Math.min(1,journey/campusFill)
   const zoom=transition*transition*(3-2*transition)
   const base=Math.min(W/257,H*.51/205)
   const fill=Math.max(W/164,H/84)
   const benchScale=base*(.78+.22*approach)
   const scale=benchScale*(fill/benchScale)**zoom
   const top=H*.39-100*scale+zoom*(H*.11+51*scale)
   box(0,0,W,H,'#191530')
   c.save()
   const depth=base*(.88+.12*approach)
   c.translate(W/2, H*.39-100*base);c.scale(depth,depth)
   repairWall()
   c.restore()
   glow(W/2,top+57*scale,211*scale,fixed?'#237d9dbb':'#89406b88')
   c.save()
   c.translate(W/2,top);c.scale(scale,scale)
   const edge=Math.ceil(W/scale)
   box(-edge,76,2*edge,H/scale,'#693c47')
   box(-edge,76,2*edge,3,'#da825e')
   for(const y of [96,125,163,216,283]){
     box(-edge,y,2*edge,2,'#41273e')
     box(-edge,y+2,2*edge,1,'#965052')
     for(let j=-edge;j<edge;j+=67)box(j,y-8+Math.sin(j)*5,37,1,'#77424a')
   }
   glow(0,127,170,fixed?'#44d2e978':'#ffa47473')
   repairTools()
   oval(0,147,110,13,'#1d183788')

   // Perspective of the keyboard deck viewed from the chair.
   function plane(x:number,y:number,w:number,h:number,flare:number,color:string){
     c.fillStyle=color;c.beginPath()
     c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w+flare,y+h);c.lineTo(x-flare,y+h)
     c.closePath();c.fill()
   }
   box(-88,0,176,101,ink);box(-86,1,172,2,'#66628b')
   box(-1,3,2,2,'#819ab3')
   box(-82,7,164,84,'#10142f')
   box(-82,7,164,13,'#353456')
   for(let i=0;i<3;i++)box(-76+i*7,12,4,4,palette[i+2])
   c.textAlign='left';c.font='bold 10px monospace'
   c.fillStyle='#b4aee8';c.fillText('USB / ANDROID',-70,34)
   c.fillStyle='#fff3d2';c.font='bold 14px monospace'
   const en=language==='en'
   c.fillText(en?(fixed?'Restored':'Phone repair'):(fixed?'Sistem pulih':'Servis HP'),-70,52)
   c.fillStyle=light;c.font='bold 10px monospace'
   const status=en?['Check boot','Reinstall','Restart','Ready']:['Cek bootloop','Instal ulang','Mulai ulang','Siap digunakan']
   c.fillText(status[fixed?3:progress<3?0:progress<14?1:2],-70,68)
   c.textAlign='right';c.fillText(Math.round(progress*100/16)+'%',70,68)
   for(let j=0;j<16;j++)box(-70+j*9,77,7,5,j<progress?light:'#403957')
   // Keep the actual courtyard framed inside the laptop until it fills the viewport.
   if(university&&transition>0){
     const map=university.canvas
     const ratio=Math.max(164/map.width,84/map.height)
     c.save()
     c.beginPath();c.rect(-82,7,164,84);c.clip()
     c.globalAlpha=Math.min(1,transition*6)
     c.imageSmoothingEnabled=false
     c.drawImage(map,-map.width*ratio/2,49-map.height*ratio/2,map.width*ratio,map.height*ratio)
     c.restore()
   }
   box(68,95,5,2,light)
   plane(-89,100,178,51,12,ink);plane(-87,101,174,45,11,'#374775')
   plane(-81,103,162,25,6,'#10152c')
   for(let row=0;row<5;row++){
     const key=(156+row*4)/15
     for(let i=0;i<15;i++){
       const space=row===4&&i===4
       box((i-7.5)*key,104+row*5,key*(space?5:1)-1.5,3,'#2d3a63')
       if(space)i+=4
     }
   }
   plane(-25,130,50,14,2,'#233056')
   box(-88,133,9,7,'#61d8c2');box(-77,133,9,7,'#5980e1')
   box(-98,145,196,2,'#6792c7')

   // The phone lies screen-up, with the USB socket on the right.
   c.strokeStyle=ink;c.lineWidth=3;c.beginPath()
   c.moveTo(94,126);c.bezierCurveTo(135,130,126,181,58,181);c.stroke()
   c.translate(0,181)
   plane(-49,-12,98,35,6,'#29193688')
   plane(-49,-16,98,36,5,ink)
   plane(-48,-16,96,32,5,'#827ba0')
   plane(-47,-15,94,30,5,'#17122d')
   plane(-39,-13,78,26,4,fixed?'#206679':'#341b39')
   box(-47,-4,2,8,'#9389a3');box(45,-3,3,6,'#9389a3');box(51,-3,10,7,ink)
   glow(0,0,34,fixed?'#40ffcf88':'#ff633e77')
   c.scale(1,.6)
   oval(0,0,14,14,light);oval(0,0,11,11,'#252145')
   if(fixed){
     for(let i=0;i<6;i++)box(-9+i,i,3,3,light)
     for(let i=0;i<10;i++)box(-4+i,5-i,3,3,light)
   }else{
     box(-1,-8,3,11,light);box(-1,6,3,3,light)
   }
   c.restore()
 }
 function workshopScale(){return Math.min(1,W*(W<H?.96:.62)/336)}
 function workshopView(dx=0){
   const scale=workshopScale()
   c.translate(Math.round(W*.98-84*scale+dx),Y)
   c.scale(scale,scale)
   c.translate(0,-Y)
 }
 function marketGate(x:number){
   c.save()
   c.translate(Math.round(x),Y)
   const teal='#24727b',gold='#ffce73'
   for(const post of [-52,38]){
     box(post,-102,14,102,ink)
     box(post+2,-101,10,100,teal)
     box(post+3,-95,3,87,'#5dc5b3')
     for(const y of [-90,-15])box(post-1,y,16,4,gold)
     box(post-3,-9,20,9,ink)
     box(post-2,-8,18,5,'#794561')
   }
   // Tiled roof and a row of pennants above the walkway.
   for(let j=0;j<18;j++){
     const w=43+j
     box(-w,-131+j,2*w,1,j%5===0?'#843851':'#cd5451')
   }
   box(-62,-114,124,5,ink);box(-61,-114,122,2,gold)
   box(-55,-109,110,13,ink);box(-53,-107,106,9,teal)
   for(let i=-3;i<=3;i++){
     const px=i*11
     for(let j=0;j<5;j++)box(px-4+j,-95+j*2,9-j*2,2,i%2?gold:'#ff8063')
   }
   for(const px of [-45,0,45]){
     box(px-3,-105,7,5,gold)
     box(px-1,-107,3,9,gold)
   }
   for(const px of [-32,32]){
     box(px,-96,1,13,ink)
     oval(px,-79,5,7,'#ca4954');box(px-2,-84,5,11,gold)
     glow(px,-79,13,'#ffc06777')
   }
   c.restore()
 }
 function marketRow(){
   const narrow=W<H
   const width=Math.round(W*(narrow?.34:.22))
   for(const [x,top,color,trim] of [
     [0,narrow?114:86,'#cf5362','#ff9771'],[width,76,'#d77d33','#ffd16a'],
     [W-width,narrow?111:103,'#69518e','#b693d9']
   ] as const){
     if(narrow&&x===width)continue
     c.save()
     c.translate(x,Y)
     const roof=-Math.min(top,H*.26)
     box(4,roof+26,width-8,-roof-26,'#41324e')
     for(let j=0;j<24;j++){
       const edge=Math.floor((23-j)*width/60)
       box(edge,roof+j,width-edge*2,1,color)
       box(edge,roof+j,(width-edge*2)*.35,1,trim)
     }
     for(let j=0;j<12;j++){
       const left=Math.floor(j*width/12)
       box(left,roof+24,Math.floor((j+1)*width/12)-left,9,j%2?trim:'#ffe3ac')
     }
     for(const post of [3,width-6])box(post,roof+33,3,-roof-33,'#ddb18c')
     if(x===W-width){
       for(let j=14;j<width-9;j+=19){
         const y=roof+39+j%7
         box(j,roof+33,1,y-roof-33,'#fff1bd')
         box(j-6,y,13,13,j%2?'#e78889':'#71b7c7')
         box(j-4,y+3,9,3,'#fff1bd')
       }
     }
     // A vendor and rows of goods behind the shoppers.
     const mid=Math.floor(width*(narrow?.29:.52))
     oval(mid,-43,9,10,ink)
     box(mid-6,-46,12,11,'#ffba87')
     for(const eye of [-4,2])box(mid+eye,-43,2,3,ink)
     box(mid-10,-35,20,13,trim)
     box(7,-24,width-14,24,color)
     box(6,-25,width-12,4,'#ffcc89')
     for(let j=11;j<width-12;j+=9){
       const fill=['#fdb552','#81ce9e','#fa8568'][Math.floor(j/9)%3]
       if(x===width){
         box(j,-34,6,9,fill);box(j+1,-37,4,3,'#f8ddab')
       }else{
         oval(j,-29,4,4,fill);box(j,-34,3,2,'#6ea972')
       }
     }
     c.restore()
   }
 }
 function shopper(x:number,y:number,scale:number,facing:number,shirt:string,bag:string,t:number,browsing=false){
   c.save()
   c.translate(Math.round(x),Math.round(y))
   c.scale(scale*facing,scale)
   const swing=browsing?0:Math.sin(t*2.7)
   const reach=browsing?Math.max(0,Math.sin(t*1.2)):0
   oval(0,0,11,2,'#1a143855')
   for(const side of [-1,1]){
     const step=side*swing
     const foot=Math.round(step*6),up=step>0?2:0
     for(let j=0;j<13-up;j++)box(-2+foot*j/12,-14+j,5,1,side<0?'#28213c':'#434165')
     box(foot-2,-3-up,8,3,ink);box(foot-2,-1-up,8,1,'#ffebc2')
   }
   c.translate(0,Math.round(Math.abs(swing)))
   box(-7,-29,14,16,ink);box(-6,-29,12,14,shirt)
   box(-6,-17,12,2,'#00002e44')
   const hand=6+reach*7-swing*4
   box(4,-25-reach*4,hand,4,shirt)
   box(hand+1,-24-reach*4,4,4,'#ffb783')
   oval(0,-36,9,9,ink)
   box(-4,-39,12,10,'#ffbd8a');box(4,-37,2,3,ink)
   if(browsing){
     oval(-4,-38,6,8,bag);box(-10,-38,7,12,bag);box(-8,-29,13,3,bag)
   }else{
     box(-8,-42,16,4,ink);box(-6,-43,11,2,'#554267')
   }
   const arm=-6+swing*4
   box(arm,-24,4,8,shirt);box(arm,-17,4,4,'#ffbd8a')
   box(arm-1,-14,1,4,ink);box(arm+4,-14,1,4,ink)
   box(arm-4,-11,11,9,bag);box(arm-4,-11,11,2,'#fff0c7')
   c.restore()
 }
 function marketCrowd(dx:number,t:number){
   c.save()
   c.translate(Math.round(dx),Y)
   const narrow=W<H
   const scale=Math.min(1,W/420)
   shopper(W*.045,-2,scale,1,'#52b8af','#ffc05c',t,true)
   shopper(W*(narrow?.64:.29),-1,scale,-1,'#fe9787','#765494',t+2,true)
   if(!narrow)shopper(W*.80,-2,scale,-1,'#8984cf','#f69a6e',t+4,true)
   const shirts=['#d95261','#62a8df','#f0a844','#60c3ac']
   const count=narrow?3:4
   for(let i=0;i<count;i++){
     const facing=i%2?1:-1
     const progress=(i/count+.08+t*(10+i)/(W+48))%1
     const x=(facing>0?progress:1-progress)*(W+48)-24
     shopper(x,i%2?0:-3,scale*(i===2?.72:.93),facing,shirts[i],shirts[(i+1)%4],t+i)
   }
   c.restore()
 }
 function weekendStall(){
   marketRow()
   const scale=Math.min(1,W*(W<H?.81:.54)/350)
   c.translate(Math.round(W*(W<H?.41:.60)),Y)
   c.scale(scale,scale)
   const cream='#fff1bd',teal='#24898b',coral='#fa7056'
   // Folding canopy with a peaked roof and scalloped valance.
   for(const x of [-91,87]){
     box(x-1,-96,7,96,ink)
     box(x,-96,4,96,'#afb1c7')
     box(x,-96,1,96,cream)
   }
   for(let i=0;i<44;i++){
     const w=6+Math.round(i*2.28)
     box(-w,-147+i,w*2,1,'#21657a')
     box(-w+2,-147+i,w*1.34,1,teal)
     box(-w+2,-147+i,w*.54,1,'#5fdac2')
   }
   box(-104,-104,208,14,ink)
   for(let i=0;i<13;i++){
     const x=-104+i*16,col=i%2?cream:coral
     box(x,-103,16,14,col)
     box(x+2,-89,12,3,col)
     box(x+4,-86,8,2,col)
   }
   box(-88,-83,176,78,'#283850')
   box(-87,-80,174,3,'#dfb277')
   c.save()
   c.translate(17,0)
   // Vendor behind the counter.
   oval(-15,-62,16,16,ink)
   box(-31,-62,32,25,ink)
   oval(-15,-62,13,14,'#713b60')
   box(-28,-62,26,22,'#713b60')
   box(-24,-68,17,15,'#ffbb80')
   box(-26,-66,20,10,'#ffcb92')
   for(const x of [-23,-14])box(x,-63,2,4,ink)
   box(-20,-56,5,1,'#a54450')
   box(-30,-50,29,13,coral)
   box(-23,-48,14,12,cream)
   box(-38,-44,11,7,'#ffbb80')
   c.restore()
   // Long dresses on hangers.
   for(const [x,color,shadow] of [[-70,'#ffab82','#c35760'],[-39,'#95e6cf','#348b97'],[68,'#deb9ff','#9468aa']] as const){
     box(x,-80,2,8,cream)
     for(let j=0;j<5;j++)box(x-2*j,-74+j,4*j+2,1,cream)
     for(let j=0;j<22;j++){
       const w=9+Math.floor(j/4)
       box(x-w,-70+j,2*w,1,color)
       if(j>7)box(x-w+4,-70+j,2*w-8,1,'#283850')
     }
     for(let j=0;j<53;j++){
       const w=6+Math.floor(Math.abs(j-14)/6)
       box(x-w,-70+j,w*2,1,color)
       box(x+w-3,-70+j,3,1,shadow)
       if(j>16)box(x-4,-70+j,2,1,shadow)
     }
     box(x-3,-70,6,3,shadow)
     box(x-7,-55,14,2,cream)
     box(x-12,-21,24,2,cream)
   }
   // Hijabs draped over display heads, above a two-tier shoe rack.
   for(const [x,color] of [[-14,'#e88aab'],[20,'#ffc15f'],[39,'#85b5ed']] as const){
     oval(x,-47,8,9,color)
     for(let j=0;j<12;j++)box(x-8-j/3,-46+j,16+j*.66,1,color)
     oval(x,-47,5,6,cream)
     box(x-5,-40,10,2,'#602e593d')
   }
   box(-26,-34,78,34,'#663647')
   for(const y of [-34,-18,-3]){
     box(-28,y,82,4,'#ce7451')
     box(-28,y,82,1,cream)
   }
   for(let i=0;i<4;i++){
     const x=-23+i*19,color=[coral,'#94d3ed','#ef9bce','#ffbc5a'][i]
     box(x,-26,8,7,color);box(x+6,-23,9,4,color)
     box(x,-20,16,2,cream);box(x+6,-25,3,2,cream)
     box(x,-6,16,3,cream);box(x+3,-10,3,5,color);box(x+9,-9,4,4,color)
   }
   // Hatchback, facing right with the rear hatch raised over the stock.
   c.translate(105,0)
   const paint='#fff2d2',shade='#afaec0',glass='#326181'
   oval(67,-3,77,4,'#18204177')
   for(let j=0;j<26;j++){
     const w=80+j*1.1
     box(3,-70+j,w+3,1,ink)
     if(j>2)box(5,-70+j,w-2,1,paint)
     if(j>6)box(9,-70+j,w-11,1,glass)
   }
   box(0,-45,142,32,ink);box(3,-44,136,27,paint)
   box(115,-46,18,3,paint);box(132,-40,8,6,'#ffd965')
   box(0,-21,142,6,shade);box(2,-39,6,11,coral)
   box(36,-66,4,22,paint);box(73,-65,5,22,paint)
   box(75,-44,1,22,shade)
   for(const x of [44,81]){
     box(x,-39,9,3,shade)
     for(let j=0;j<12;j++)box(x+14-j,-62+j,4,1,'#81bad1')
   }
   box(1,-65,30,41,ink)
   box(4,-39,24,15,'#dc915c');box(14,-39,5,15,cream)
   for(let i=0;i<3;i++)box(7,-44-i*5,18,4,[teal,coral,cream][i])
   for(let j=0;j<47;j++){
     box(5-j,-70-j*.38,1,6,ink)
     box(5-j,-71-j*.38,1,3,paint)
     if(j<24)box(3-j,-49-j*1.14,2,2,shade)
   }
   box(-43,-89,5,7,coral)
   for(const x of [30,112]){
     oval(x,-14,15,15,ink);oval(x,-14,9,9,shade)
     oval(x,-14,6,6,'#515271');oval(x,-14,3,3,paint)
   }
 }
 function vocationalSchool(){
   workshopView()
   // Covered passage between the classrooms and the workshop.
   box(-120,Y-68,48,68,'#473555')
   box(-120,Y-72,48,6,'#ef965d')
   box(-97,Y-66,4,66,'#f5d494')
   const left=-246
   box(left,Y-126,136,126,ink)
   box(left+3,Y-123,130,123,'#ffe1a2')
   for(let row=0;row<2;row++){
     const y=Y-119+row*60
     box(left+3,y,130,8,'#c87c59')
     for(let col=0;col<5;col++){
       const a=left+9+col*25
       box(a,y+10,19,38,ink)
       if(col!==2){
         box(a+2,y+12,15,32,'#34738b')
         box(a+2,y+12,15,10,'#90cfcb')
         box(a+2,y+13,3,29,'#63a7ae')
         box(a+9,y+11,2,34,ink);box(a,y+21,18,2,ink)
       }else{
         box(a+2,y+12,15,35,'#934247');box(a+13,y+30,2,3,'#ffde77')
       }
     }
     for(const a of [left+2,left+53,left+79,left+130]){
       box(a,y,5,59,'#b66b54');box(a,y,3,59,'#fff0bd')
     }
     box(left-2,y+52,140,7,'#20516a')
     box(left-2,y+52,140,2,'#57c1bd')
   }
   for(let a=left;a<left+136;a+=6)box(a,Y-86,2,19,ink)
   box(left,Y-87,136,3,ink)
   for(let j=0;j<28;j++)box(left-6+j,Y-125-j,148-j*2,2,j%5?'#aa4142':'#e76c46')
   box(left-6,Y-125,148,6,ink)
   box(left+36,Y-146,64,33,ink)
   box(left+39,Y-143,58,27,'#18616a')
   c.textAlign='center';c.fillStyle='#fff4bf';c.font='bold 22px monospace'
   c.fillText('SMK',left+68,Y-122)
   box(left+67,Y-185,2,39,ink)
   box(left+69,Y-185,30,10,'#ef423f');box(left+69,Y-175,30,10,'#fff6db')
   for(const a of [left+12,left+120])plant(a,Y-8,13)
   const x=0,red='#ec5541',metal='#b5b7cf'
   tree(x+88,Y,48)
   box(x-80,Y-96,160,96,ink)
   box(x-75,Y-87,150,87,'#34304e')
   for(let j=-74;j<75;j+=8)box(x+j,Y-87,1,87,'#443b59')
   box(x-70,Y-85,140,4,'#ffdf99')
   glow(x,Y-80,76,'#ffb75655')
   for(let j=0;j<4;j++)box(x-84,Y-96+j*3,168,2,red)
   box(x-42,Y-114,84,24,ink)
   box(x-40,Y-112,80,20,'#943743')
   c.textAlign='center';c.fillStyle='#fff2b0';c.font='bold 14px monospace'
   c.fillText(language==='en'?'WORKSHOP':'BENGKEL',x,Y-97,76)
   for(let j=-60;j<65;j+=12){
     box(x+j-3,Y-72,7,6,metal);box(x+j-1,Y-73,3,4,'#34304e')
     box(x+j-1,Y-66,3,10,metal);box(x+j-1,Y-59,3,6,j%8?red:'#69c7c1')
   }
   for(let j=0;j<8;j++){
     const a=x-69+j*6
     box(a,Y-61,4,10,pick(['#c3383d','#509e98','#edbb58']))
     box(a+1,Y-63,2,2,metal);box(a,Y-58,4,3,'#fff3c1')
   }
   box(x-70,Y-51,140,3,'#ba7253')
   box(x-70,Y-48,140,4,'#1f1737aa')
   box(x-70,Y-51,140,1,'#ffcf85')
   box(x-45,Y-2,90,2,'#100f29')
   for(const a of [-55,46]){
     box(a-4,Y-87,8,4,ink);box(a-7,Y-84,14,2,'#fff2b0')
     for(let i=0;i<42;i++)box(a-6-i*.45,Y-82+i,12+i*.9,1,'#ffbf4918')
   }
   for(let j=0;j<4;j++){
     box(x-69,Y-36+j*9,26,8,'#af4143');box(x-64,Y-35+j*9,15,2,metal)
     oval(x+60,Y-4-j*9,14,5,ink);box(x+49,Y-6-j*9,22,1,'#55546a')
   }
   for(const side of [-1,1]){
     const a=x+side*27
     for(const [radius,color] of [[14,ink],[10,metal],[8,'#433c55'],[4,metal],[2,ink]] as const)oval(a,Y-13,radius,radius,color)
     for(let j=0;j<8;j++)for(let d=4;d<9;d++){
       const angle=j*Math.PI/4
       box(a+Math.cos(angle)*d,Y-13+Math.sin(angle)*d,1,1,'#958fb7')
     }
     for(let j=0;j<21;j++)box(a-side*j*.44-1,Y-13-j,3,2,metal)
   }
   box(x-24,Y-28,41,8,red);box(x-29,Y-32,27,5,ink)
   oval(x+7,Y-31,12,6,red);box(x+2,Y-36,10,2,'#ffb16c')
   box(x-25,Y-23,42,2,'#9b343b')
   box(x-28,Y-31,22,1,'#747396')
   box(x-29,Y-27,5,3,'#ffbe61')
   box(x-9,Y-23,19,17,ink)
   for(let j=0;j<4;j++)box(x-6,Y-21+j*3,12,1,metal)
   box(x-30,Y-10,25,5,metal);box(x-30,Y-10,24,1,'#fff8df')
   box(x+17,Y-43,3,16,metal);box(x+11,Y-44,10,3,ink)
   box(x+20,Y-37,8,9,ink);box(x+24,Y-36,5,7,metal)
 }
 function shutter(center:number,heroX:number){
   // Portrait screens leave less space between Vian and the shop.
   const scale=shopScale(),left=center-54*scale
   const gap=Math.min(1,Math.max(0,(left-heroX-12)/Math.min(110,W*.15)))
   const h=Math.round(64*gap*gap*(3-2*gap))
   if(!h)return
   c.save()
   c.translate(center,Y);c.scale(scale,scale)
   box(-54,-65,108,h,'#6b5c7a')
   for(let j=0;j<h;j+=4)box(-54,-65+j,108,1,'#a4939c')
   if(h>8)box(-9,-72+h,18,3,ink)
   c.restore()
 }
 function hills(){
   for(let x=-80;x<W+80;x++){
     const ridge=Math.sin(x*.021)*12+Math.sin(x*.057)*3
     const h=58+Math.round(ridge+32*Math.max(0,1-Math.abs(x-W*.53)/84))
     box(x,Y-h,1,h,'#555484')
     const near=Math.round(33+9*Math.sin(x*.034)+4*Math.sin(x*.107))
     box(x,Y-near,1,near,'#234664')
   }
   for(let i=-80;i<W+80;i+=7)oval(i,Y-18,8,4+r(9),'#183951')
   for(let i=-80;i<W+80;i+=18){
     box(i,Y-16,2,16,'#191d3b')
     box(i,Y-15,18,2,'#191d3b')
     box(i,Y-13,18,1,'#ae7c70')
   }
 }
 let releasedAt=-1
 function kite(x:number,y:number,t:number,route:number,flight:number){
   const art=effects.current.art
   const progress=Math.min(1,Math.max(0,route-1))
   const start=W<H?.84:.635, end=W<H?.76:.69
   const drift=(W<H?-.06:.10)*Math.sin(flight*3)
   const follow=(x-W*(W<H?.25:.37))*(W<H?.32:.50)*progress
   const xKite=W*(start+(end-start)*progress+drift)+follow+Math.sin(t*.43)*7
   y-=flight*(y+82)

   const hand=x+Math.round(6*size)*dir, hy=Y-(12+growth)*size+3-lift
   const side=W<H?14:22
   c.save()
   c.globalAlpha=.72
   const loose=Math.min(1,flight*5)
   const bottom=hy+(y+43-hy)*loose
   const tip=hand+(xKite-6-hand)*loose
   const steps=Math.ceil(Math.max(bottom-y,Math.abs(xKite-tip)))
   for(let j=0;j<steps;j++){
     const f=j/steps
     box(tip+(xKite-tip)*f+Math.sin(f*Math.PI)*8,bottom-(bottom-y)*f,1,1,'#fff6d9')
   }
   c.restore()
   for(let j=0;j<47;j++){
     const u=xKite-j*.76+Math.sin(t+j*.23)*3
     const v=y+side+(W<H?j*.15+Math.sin(t*2+j*.2)*1.5:j*.7)
     box(u,v,2,2,'#ffd981')
     if(j%11===6){box(u-3,v-1,7,3,'#ff7959');box(u,v-1,1,3,ink)}
   }
   for(let j=-side;j<=side;j++){
     const width=side-Math.abs(j)
     box(xKite-width-1,y+j,2*width+3,2,ink)
     box(xKite-width,y+j,2*width+1,1,j<0?'#ffdf84':'#ff9564')
     box(xKite-width,y+j,width,1,j<0?'#ff7054':'#d43d57')
   }
   const cells=effects.current.items&8?art:'0000000002200220222222222222222202222220002222000002200000000000'
   for(let j=0;j<64;j++)box(xKite-8+j%8*2,y-8+Math.floor(j/8)*2,2,2,palette[Number(cells[j])])
 }
 function campus(progress:number,travel:number,x:number,time:number,t:number,crossing:number){
   const route=reduced.matches?Math.round(progress):progress
   const stage=Math.round(route)
   const offset=travel-2*span
   const {level,started,items}=effects.current
   const bell=level===4&&!reduced.matches?Math.min(1,(time-started)/1600):1
   if(stage===0){
     const pole=anchor()-106-offset
     for(let j=0;j<24;j++){
       const wave=Math.sin(j*.24-t*1.8)*j*.1
       box(pole+j,Y-126+wave,1,8,'#ec4242')
       box(pole+j,Y-118+wave,1,8,'#fff6dc')
     }
     const goal=W*.91-offset
     for(let j=0;j<7;j++){
       box(goal-30,Y-33+5*j,30,1,'#fff2bd99')
       box(goal-j*5,Y-33,1,33,'#fff2bd99')
     }
     box(goal-31,Y-34,33,3,'#fff5d9');box(goal,Y-34,3,34,'#fff5d9')
     const kick=items&4?Math.min(1,(level===2&&!reduced.matches?(time-started)/900:1)):0
     const bx=x+18+(goal-x-28)*kick,by=Y-6-150*kick*(1-kick)
     oval(bx,by,7,7,ink);oval(bx,by,6,6,'#fff4dc');oval(bx,by,2,2,ink)
     for(let j=0;j<5;j++)oval(bx+5*Math.cos(j*1.26+kick*10),by+5*Math.sin(j*1.26+kick*10),1,1,ink)
     if(kick>0&&kick<.22)walk=4
   }
   if(Math.abs(route-1)<.82)residents(anchor()+span-offset,t,items&16?bell:1)
   if(stage===1&&items&16&&bell<1){
     c.save();c.globalAlpha=Math.min(1,(1-bell)*6)
     const mid=anchor()+span-offset
     glow(mid,Y-68,22,'#ffc34d77')
     for(let k=0;k<7;k++){
       const bx=mid-30+k*12-bell*82,by=Y-115-k%3*8-bell*46
       const flap=Math.round(2*Math.sin(t*5+k))
       box(bx,by,3,1,ink);box(bx-2,by+flap,2,1,ink);box(bx+3,by+flap,2,1,ink)
     }
     c.restore()
   }
   if(route>=1.5&&route<3){
     const scale=workshopScale()
     const distance=(W*.98+2*span-offset-x)/scale-56
     const light=Math.min(1,Math.max(0,(135-distance)/42))
     c.save()
     workshopView(2*span-offset)
     // A mechanic leans over the engine, turning a spanner.
     const turn=Math.sin(t*1.65)
     c.save()
     c.translate(-31,Y-31)
     c.rotate(.24+.08*turn)
     box(-6,-14,14,15,ink);box(-5,-13,12,12,'#33759a')
     box(-4,-13,10,2,'#8bceca');box(-4,-6,9,1,'#f4a459')
     oval(0,-21,8,8,ink);box(-3,-24,11,10,'#ffb584')
     box(5,-21,2,3,ink);box(-1,-16,9,3,'#91494c')
     box(-8,-28,16,5,'#264b76');box(-8,-25,20,2,'#56b2bf')
     box(-5,-11,6,7,'#27618b')
     box(-2,-8,13,5,'#f69e6a')
     box(9,-9,5,6,'#ffe0a8')
     c.translate(12,-6);c.rotate(.3*turn)
     box(-1,-7,3,16,'#b5b9cd');box(-2,-9,5,3,'#eff7ff')
     c.restore()
     c.globalAlpha=light
     const lamp=28
     box(lamp-4,Y-36,5,7,'#fffcac')
     const flash=1-Math.abs(2*light-1)
     glow(lamp,Y-33,24+flash*23,'#ffdd72db')
     for(let j=0;j<45+flash*32;j++)box(lamp+j,Y-35-j*.22,1,5+j*.45,'#ffed9844')
     c.restore()
   }
   const marketX=3*span+marketGap-offset
   const gateX=marketX-(marketGap+82)*.4
   if(route>2){
     // Short morning shadows across the pavement, moving with the stalls.
     for(let i=0;i<4;i++){
       const a=marketX+W*[.05,.27,.58,.89][i]
       oval(a,Y+2,Math.round(W*.11),3,'#22163257')
     }
     marketGate(gateX)
     marketCrowd(marketX,t)
   }
   if(x>=marketX&&releasedAt<0)releasedAt=time
   if(x<gateX)releasedAt=-1
   if(stage===3){
     const scale=workshopScale()
     const distanceToPortal=portalX()-x
     if(!reduced.matches&&distanceToPortal<92*scale)portal(Math.min(1,(92-distanceToPortal/scale)/58),t)
   }
   if(crossing>0){
     if(crossing>=1)return
     c.save()
     c.translate(portalX(),Y-39)
     c.scale(1-crossing**2,1-crossing**2)
     c.translate(-portalX(),39-Y)
   }
   const launch=age<2?0:ageFrom.stage>=2?1:(change-.5)*2
   const flight=releasedAt<0?0:reduced.matches?1:(time-releasedAt)/1750
   if(launch>0&&flight<1){
     c.globalAlpha=launch
     // Keep the ribbon above the workshop sign on portrait screens.
     const height=W<H?Y-Math.max(139-22*Math.min(1,Math.max(0,route)),114*workshopScale()+29):H*.25
     kite(x,height+Math.sin(t*.6)*4-10*Math.sin(Math.PI*route)-H*(1-launch),t,route,flight)
     c.globalAlpha=1
   }
   cat(x-39,t)
   if(Math.abs(x-gateX)<34){
     // Reveal the new outfit only on the far side of the gate.
     for(const side of [-1,1]){
       c.save()
       c.beginPath();c.rect(Math.round(gateX),0,side*W,H);c.clip()
       hero(x,t,walk,dir,side<0?3:0)
       c.restore()
     }
     glow(gateX,Y-32-lift,34,'#fff7ba99')
     for(let i=0;i<9;i++){
       const sy=Y-(i*9+t*14)%78-lift
       box(gateX+Math.sin(i*4+t)*8,sy,2,3,'#ffe794')
     }
   }else hero(x,t,walk,dir,x>=gateX?0:undefined)
   if(crossing>0)c.restore()
 }
 function floor(){
   box(-80,Y,W+160,H-Y,ink)
   for(let i=0;i<3;i++)for(let j=-110;j<W+80;j+=36){
     const x=j+(i%2)*18,y=Y+i*5
     box(x,y,35,4,['#875475','#554269','#33294e'][i]);box(x,y,35,1,['#ffaf83','#ac6881','#6a4871'][i])
     box(x+r(20),y+2,3+r(9),1,'#281a4255')
   }
   for(let j=0;j<W;j++)box(r(W+150)-75,Y+15+r(18),1+r(8),1,'#221b3966')
 }
 const colors:Record<string,string>={k:'#100d24',h:'#28203e',l:'#524064',s:'#ffbc85',f:'#ffe1ac',r:'#d2384a',o:'#ff6744',w:'#fff4d2',b:'#314374',a:'#6782af',g:'#ac5035',y:'#ffb344'}
 function sprite(rows:string[],x:number,y:number){
   rows.forEach((line,i)=>[...line].forEach((color,j)=>{if(color!=='.')box(x+j,y+i,1,1,colors[color])}))
 }
 // Paint at native sprite resolution so smaller childhood sprites have no seams.
 const figure=document.createElement('canvas')
 figure.width=36;figure.height=38
 const pixels=figure.getContext('2d')!
 pixels.translate(18,38)
 // Opening, childhood, primary, middle and vocational school.
 const legs=[5,-1,0,2,5], scales=[2.1,1.55,1.78,2,2]
 let age=0,ageTarget=0,change=1,growth=legs[0],size=scales[0]
 let ageFrom={stage:age,growth,size}
 function updateAge(dt:number,instant:boolean,previous:number){
   // Only the opening rewind has no pennants.
   let next=instant?Math.round(Math.min(camera,1)):Number(camera>=(ageTarget===0?.72:.28))
   for(const {stage,start,end} of flags){
     if(camera<start)break
     if(camera<=end){
       // Enter at either pole and keep that direction until leaving the bunting.
       next=previous<start?stage:previous>end?stage-1:ageTarget
       break
     }
     next=stage
   }
   if(next!==ageTarget){
     // A direct tab jump or a reversal starts from the visible pose.
     ageFrom={stage:age,growth,size}
     ageTarget=next
     change=0
   }
   change=instant?1:Math.min(1,change+dt/620)
   const mix=change*change*(3-2*change)
   growth=Math.round(ageFrom.growth+(legs[ageTarget]-ageFrom.growth)*mix)
   size=ageFrom.size+(scales[ageTarget]-ageFrom.size)*mix
   if(change>=.5)age=ageTarget
 }
 function hero(x:number,t:number,step:number,dir:number,uniform=Math.max(0,age-1)){
   const accent=['#4968a7','#d73b3d','#346fc1','#747896'][uniform]
   const shirt=uniform?'#fff3d9':'#4168a7'
   const bob=step?Math.round(Math.abs(step)*.37):Math.round(Math.sin(t)*.59)
   const teen=growth>=4
   step*=teen?1.25:uniform===1?.87:1
   oval(x,Y+3,Math.round(9.5*size-lift/5),2,'#130f2d99')
   c=pixels
   c.clearRect(-18,-38,36,38)
   for(const side of [-1,1]){
     const stride=side*step
     const foot=Math.round(stride)+side
     const up=lift?side+2:step?Math.max(0,Math.round(side*2*Math.cos(phase))):0
     for(let j=0;j<7+growth-up;j++){
       const knee=Math.round(foot*j/(6+growth-up)+up*.55*Math.sin(Math.PI*j/(6+growth-up)))
       box(knee-2,-8-growth+j,4,2,ink)
       box(knee-1,-8-growth+j,2,1,side===1?accent:'#393353')
     }
     box(foot-2,-3-up,5,3,ink)
     box(foot,-2-up,2,1,'#df6d52');box(foot-1,-1-up,4,1,'#ffedc4')
   }
   const y=-28-growth+bob
   for(let j=0;j<12;j++){
     const sy=y+13+Math.round(Math.sin(j*.46+t)*1.55+j*.12)
     box(-5-j,sy,1,4,'#992339');box(-5-j,sy,1,2,'#ff6542')
   }
   box(-5,y+13,11,10,ink);box(-4,y+14,9,7,shirt)
   box(-4,y+19,9,2,accent)
   box(-8,y+13,6,9,ink);box(-7,y+14,4,7,'#ae4d38')
   box(-7,y+14,4,2,'#ffb44e');box(-7,y+18,3,2,'#ef8646')
   if(uniform)box(2,y+15,1,4,accent)
   if(teen){
     box(-4,y+14,2,6,'#764342')
     box(-4,y+14,1,5,'#ffb964')
     box(3,y+17,2,2,uniform?'#acb9d0':'#85c4ed')
     box(-3,y+20,8,1,ink)
     box(1,y+20,2,1,'#ffd176')
   }
   const arm=lift?-2:Math.round(-step*.75)
   box(-3,y+15,4,5,ink);box(-2,y+15,2,4,shirt)
   box(-2+arm,y+18,4,4,ink);box(-1+arm,y+19,2,2,'#ffbd86')
   box(4,y+15,3,4,ink);box(5,y+16,2,2,'#ffb274')
   sprite([
    '.....kk..kk.......',
    '...kkhhkkhhkkk....',
    '..khllhhllhhhlkk..',
    '.khlhhhhhhllhhhk..',
    'kkhhhlhhhhhhhhhkk.',
    '.khhhhhkhhhkhhhhk.',
    'khhhhhkhhhkshkkk..',
    '.khhhhkhkkssffffk.',
    '.khhsshhksffffkfk.',
    '..khsshsffffffkfk.',
    '..kkhhhssfffffsfk.',
    '...kkhkkssfffffk..',
    '....kkrrrsssskk...',
    '...kroooooooook...',
    '...kkrrrrrrrrk....'
   ],-9,y)
   if(t%10>9.62){box(5,y+8,1,2,'#ffe1ac');box(5,y+9,2,1,ink)}
   box(3,y+10,2,1,'#f59972')
   if(uniform===1){
     box(-6,y+1,12,4,accent);box(-4,y,8,1,'#ff6d4a')
     box(-7,y+4,17,1,'#ff744e');box(3,y+2,2,2,'#ffdd8a')
   }
   if(uniform===2){box(-6,y,12,5,ink);box(-6,y+3,12,1,'#514975')}
   if(teen){
     box(-7,y-1,6,2,ink);box(-5,y,6,2,'#312448')
     box(-4,y+1,4,1,'#65466b')
     box(4,y-1,5,2,ink);box(6,y-2,2,2,ink)
     box(7,y+1,2,3,'#241e37');box(8,y+1,1,2,'#ae725c')
     box(-7,y+9,3,3,'#241e37')
   }
   if(uniform===3){box(-7,y+3,14,3,ink);box(0,y+3,7,2,'#6cc8ec');box(2,y+3,2,2,'#cfffff')}
   c=screen
   c.save()
   c.imageSmoothingEnabled=false
   c.translate(Math.round(x),Y+3-lift)
   if(change<1&&!reduced.matches){
     const strength=Math.sin(Math.PI*change)
     const trail=scales[ageTarget]*(28+legs[ageTarget])<ageFrom.size*(28+ageFrom.growth)?1:-1
     for(let i=3;i>0;i--){
       const scale=size+trail*i*.12*strength
       c.save()
       c.globalAlpha=strength*(4-i)*.095
       c.translate(Math.round(trail*i*14*strength),0)
       c.scale(dir*scale,scale)
       c.drawImage(figure,-18,-38)
       c.restore()
     }
     c.save()
     c.globalAlpha=strength
     for(let i=0;i<12;i++){
       const dx=trail*(60-((change*150+i*37)%99))
       box(dx,-5-i*5,5+i%4*3,1,i%2?'#ffe09c':'#97eeef')
     }
     for(const dx of [16,24])for(let j=-4;j<=4;j++)box(dx+trail*Math.abs(j),-Math.round((28+growth)*size)-10+j,3,1,'#ffde8b')
     c.restore()
   }
   c.scale(dir*size,size)
   c.drawImage(figure,-18,-38)
   c.restore()
   for(let j=0;j<4;j++)box(x-5+j,Y-(28+growth)*size-11-lift+j*2+Math.sin(t)*2,11-3*j,2,'#ffce61')
   if(step&&!lift&&!reduced.matches)for(let j=0;j<4;j++){
     const a=(phase+j*1.5)%6
     box(x-dir*(9+a*3),Y+2-a,3,1,'#ffd79c88')
   }
 }
 function cat(x:number,t:number){
   const run=Math.abs(walk)>.01
   c.save();c.translate(Math.round(x),Y+3);c.scale(dir*1.5,1.5)
   for(let j=0;j<10;j++)box(-4-j,-4-Math.round((1+Math.sin(t))*j/3),2,2,j>7?'#fff3c9':'#ffa34f')
   if(run){
     for(let i=0;i<4;i++)box(-6+2*i+Math.round(2*Math.sin(phase*2+i)), -3,2,3,'#ffcd82')
     box(-7,-8,12,5,'#ef8d44');box(-6,-4,10,1,'#ffe6ac')
     c.translate(4,-2)
   }
   sprite(['..k....k.','..kykkkyk','.kyyyyyyk','.kyyykykk','.kgyywwwk','.kyyywwk.','kygyyywk.','kygyyywk.','kyyykywk.','kwwkkwwk.'],-5,-10)
   c.restore()
 }
 function tree(x:number,y:number,size:number){
   const trunk='#33223c'
   box(x-4,y-size,9,size,trunk);box(x-2,y-size,2,size,'#794053')
   for(let j=-1;j<=1;j++)for(let h=0;h<size*.45;h++)box(x+j*h*.78-2,y-size*.53-h,5,2,trunk)
   for(let i=0;i<68;i++){
     const dx=r(size)-size/2,dy=r(size*.48)
     const a=x+dx,b=y-size-dy+dx*dx/size
     const radius=5+r(10)
     oval(a,b,radius,radius,'#152c42')
     oval(a-1,b-3,radius-1,radius-2,pick(['#22505a','#246160','#183e50']))
   }
   for(let i=0;i<240;i++){
     const dx=r(size)-size/2
     box(x+dx,y-size*1.49+r(23)+dx*dx/size,1+r(5),1+r(3),pick(['#488264','#46845e','#285855','#78a768']))
   }
 }
 function village(){
   for(let i=-80;i<W+80;i+=38+r(16)){
     const y=Y-26-r(17)
     box(i,y,48,42,'#88525c')
     for(let k=0;k<13;k++)box(i+k-4,y-k,54-k*2,2,k%3?'#9c5152':'#673448')
     for(let k=0;k<3;k++){
       box(i+3+k*14,y+4,9,13,'#422946')
       box(i+4+k*14,y+5,6,8,pick(['#efa368','#6c6578','#fab673']))
     }
     if(r(2))tree(i+6,Y,27+r(12))
   }
   for(let i=-80;i<W+80;i+=4)oval(i,Y-10,8,6+r(7),pick(['#215456','#193c4b','#356a55']))
   box(-80,Y-8,W+160,8,'#24223c')
 }
 function street(){
   const x=flagX
   const height=Y-93
   tree(x-23,Y,51)
   box(x-2,height-10,5,103,ink)
   box(x,height-10,1,103,'#98596a')
   for(const j of [0,9]){
     box(x-9,height+j,20,3,ink)
     for(let k=-7;k<=8;k+=7)box(x+k,height+j-3,2,4,ink)
   }
   const width=flagWidth
   for(let i=0;i<width;i++){
     const f=i/width
     const y=height+f*28+Math.sin(f*Math.PI)*11
     box(x+i,y,1,1,ink)
     box(x+i,y+4,1,1,'#261e3d')
     if(i%10<8)box(x+i,y+5,1,Math.floor(8-1.7*Math.abs(i%10-4)),['#ff7751','#ffda87','#ffede4','#66c5a4'][Math.floor(i/10)%4])
   }
   box(x+width,height+26,2,67,ink)
   box(x-2,Y-65,18,2,ink);box(x+10,Y-63,7,8,'#ffa652')
   box(x+12,Y-62,3,6,'#fff4ba');glow(x+13,Y-60,22,'#ffb44fa0')
   for(let j=0;j<3;j++){
     box(x-2,Y-31+j*6,5,3,j===1?'#fff5cd':'#e04f43')
   }
 }
 function verge(){
   for(let i=-80;i<W+80;i++){
     const height=2+r(7)+Math.floor(6*(1+Math.sin(i*.055)))
     for(let j=0;j<height;j++)box(i,Y+26-j,1,1,j<height-3?'#12132e':'#202343')
     if(r(7)===0)box(i,Y+26-height,2,2,pick(['#595071','#68517c','#b37576']))
   }
 }
 function atmosphere(t:number,travel:number){
   if(travel<4.5*span)for(let i=0;i<18;i++){
     const x=(W*(i*.618%1)+W-(travel*.16)%W+Math.sin(i+t*.21)*7)%W
     const y=Y-12-51*(i*.41%1)+Math.sin(i+t*.5)*5
     c.globalAlpha=.53+.34*Math.sin(i+t)
     glow(x,y,5,'#ff8e3caa');box(x,y,1,1,'#fff7af')
   }
   c.globalAlpha=1
   for(let j=0;j<6;j++){
     const x=((t*6+j*10+W*.44)%(W+96))-16
     const y=H*(W<H?.46:.19)+Math.sin(t*.27)*4+Math.abs(j-2)*4
     const flap=Math.round(2*Math.sin(t*3+j))
     box(x,y,3,1,'#291c3e')
     for(let i=1;i<4;i++){
       box(x-i,y+flap*i/3,1,1,'#291c3e')
       box(x+2+i,y+flap*i/3,1,1,'#291c3e')
     }
   }
 }
 let skies:HTMLCanvasElement[],dawn:HTMLCanvasElement,places:HTMLCanvasElement[],streets:HTMLCanvasElement[]
 let ground:HTMLCanvasElement,ridge:HTMLCanvasElement,houses:HTMLCanvasElement,skyline:HTMLCanvasElement,grass:HTMLCanvasElement
 let span=0,marketGap=0,flagX=0,flagWidth=0
 let flags:{stage:number,start:number,end:number}[]=[]
 function playerX(at:number){
   return W*((W<H?.33:.26)+Math.min(at,1)*.06+Math.max(0,Math.min(1,at-1))*(W<H?-.14:.05))
 }
 let gpu:Awaited<ReturnType<typeof import('./scenery').scenery>>|undefined
 let closed=false
 function resize(){
   seed=83
   const ratio=innerWidth/innerHeight
   H=canvas.height=Math.round(Math.max(300,Math.min(490,348/Math.sqrt(ratio/1.6))))
   W=canvas.width=Math.round(H*ratio);Y=Math.round(H*.81)
   span=Math.max(276,W+82)
   marketGap=Math.max(160,W*.46)
   flagX=anchor()-Math.round(span*.6)
   flagWidth=Math.min(88,Math.round(span*.22))
   // Convert both painted poles to camera positions, including the player's lateral movement.
   flags=[2,3,4].map(stage=>{
     const distance=span+playerX(stage)-playerX(stage-1)
     const start=stage+(flagX-playerX(stage))/distance
     return {stage,start,end:start+flagWidth/distance}
   })
   skies=[0,1,2,0,1,3].map((n,i)=>{
     if(i===2){
       const start=seed
       dawn=layer(()=>sky(n,true,true))
       seed=start
     }
     return layer(()=>sky(n,i>=2))
   })
   skyline=layer(()=>city(0))
   ridge=layer(hills)
   houses=layer(village)
   places=[roof,shop,school,dorm,vocationalSchool,weekendStall].map(layer)
   streets=places.slice(2,5).map(()=>layer(street))
   ground=layer(floor)
   grass=layer(verge)
   gpu?.reset()
 }
 function draw(sheet:HTMLCanvasElement,x=0,alpha=1){
   if(alpha<=0||x>W+80||x<-W-80)return
   const left=Math.round(x)-80
   if(gpu)gpu.draw(sheet,left,alpha)
   else{
     screen.globalAlpha=alpha
     screen.drawImage(sheet,left,0)
     screen.globalAlpha=1
   }
 }
 function backdrop(route:number,offset:number){
   const streetMix=Math.min(1,route)
   screen.clearRect(0,0,W,H)
   gpu?.begin()
   const a=Math.floor(route),b=Math.ceil(route)
   // Pan both skies together so the moon turns into a single rising sun.
   const skyX=(2-route)*9+(W<H?0:(1-streetMix)*Math.min(W*.22,60))
   // The sun changes position between home and school. Fade through cloud cover.
   if(a===1&&b===2){
     draw(skies[1],skyX)
     draw(dawn,skyX,Math.min(1,(route-1)*2))
     draw(skies[2],skyX,(route-1.5)*2)
   }else{
     draw(skies[a],skyX)
     if(b!==a)draw(skies[b],skyX,route-a)
   }
   draw(ridge,(2.5-route)*28,streetMix)
   draw(skyline,-streetMix*64,1-streetMix)
   draw(houses,(2.5-route)*32,streetMix)
   for(let i=0;i<places.length;i++){
     const dx=i*span-offset+(i===5?marketGap:0)
     if(i>=2&&i<5)draw(streets[i-2],dx)
     draw(places[i],dx)
   }
   draw(ground,-Math.round(offset)%36)
   draw(grass,-Math.round(offset*1.22)%72,streetMix)
   gpu?.render()
 }
 let walk=0,seen=effects.current,frame=0,last=0,prev=-1,dir=1,current=-1,resting=false
 let university:ReturnType<typeof import('./campus').university>|undefined
 let loading=false,unavailable=false,journey=0,repairStart=-1,repairStep=-1,shownBeat=-1
 const start=['#bootcamp','#lolos','#simulasi','#kerja','#hari-pertama','#hybrid','#phk','#pagi','#ending'].includes(location.hash)?lastLevel:location.hash==='#pesan'?9:location.hash==='#vian'?8:location.hash==='#kampus'?4:0
 let preview=start>0
 if(preview)window.scrollTo({top:start*(document.body.scrollHeight-innerHeight)/lastLevel,behavior:'instant'})
 let camera=-1,phase=0,lift=0,jump=-1000
 let lastScroll=0,settleAt=0,forward=true,touching=false
 function trackTouch(event:TouchEvent){
   touching=event.touches.length>0
 }
 const touchEvents=['touchstart','touchend','touchcancel'] as const
 for(const event of touchEvents)window.addEventListener(event,trackTouch,{passive:true})
 function hop(){
   const now=performance.now()
   if(!reduced.matches&&now-jump>620)jump=now
 }
 function tap(e:MouseEvent){
   if(e.target instanceof Element&&!e.target.closest('button,dialog,a'))hop()
 }
 function space(e:KeyboardEvent){
   if(e.code==='Space'&&e.target===document.body){e.preventDefault();if(!e.repeat)hop()}
 }
 window.addEventListener('click',tap)
 window.addEventListener('keydown',space)
 function render(time:number){
   frame=requestAnimationFrame(render)
   if(language!==canvas.lang){
     language=canvas.lang
     // The campus signs and laptop textures are painted once per language.
     if(university){
       university.destroy()
       university=undefined
       loading=false
     }
     places[1]=layer(shop)
     places[4]=layer(vocationalSchool)
     prev=-1
   }
   const stride=(document.body.scrollHeight-innerHeight)/lastLevel
   const p=Math.min(lastLevel,Math.max(0,scrollY/stride))
   // Campus hides the story between stops. Finish the gesture even if it ends
   // in a doorway or during the camera pullback. The camera animates the rest.
   if(p!==lastScroll){
     forward=p>lastScroll
     lastScroll=p
     settleAt=p>=3.75&&p<lastLevel-.5?time+160:0
   }else if(!touching&&settleAt&&time>=settleAt){
     settleAt=0
     const nearest=Math.round(p)
     const close=Math.abs(p-nearest)*stride<=Math.min(56,stride*.1)
     let stop=nearest
     // Let a short scroll open the battle only once the invitation is on screen.
     if(!close&&(p<lastLevel-1||current===stops.length-2))stop=forward?Math.ceil(p):Math.max(3.5,Math.floor(p))
     const top=Math.round(stop*stride)
     if(Math.abs(scrollY-top)>=1)window.scrollTo({top,behavior:'instant'})
   }
   // Freeze the room on the phone while the battle owns the screen.
   if(p>=lastLevel-.5&&(preview||current>=7)){
     if(current!==stops.length-1){
       current=stops.length-1;chapter(current);preview=true
       canvas.parentElement!.classList.remove('traveling')
       canvas.parentElement!.removeAttribute('data-wipe')
     }
     return
   }
   const target=Math.min(5.5,position(p))
   const campusStep=Math.min(6,Math.max(0,p-4))
   if(p>=3.4&&!loading){
     loading=true
     import('./campus').then(module=>{
       if(!closed){university=module.university(canvas,onMessage);prev=-1}
     }).catch(()=>{unavailable=true;canvas.parentElement?.classList.add('no3d')})
   }
   const dt=Math.min(80,time-last)
   // The interlude and campus share a scroll stop. Going back returns to the market.
   const entering=p>=3.75
   if(!entering){repairStart=-1;preview=false}
   if(entering&&repairStart<0){
     repairStart=time+(!preview&&current<6&&!reduced.matches?900:0)
     effects.current.skip=false
   }
   const elapsed=time-repairStart
   const wiping=entering&&!reduced.matches&&elapsed<420&&!effects.current.skip&&current<7
   const ready=(university||unavailable)&&(preview||current>=7||effects.current.skip||elapsed>=5400)
   // Discard excess momentum at the repair scene so campus starts at its first frame.
   if(p>4&&!preview&&current<7&&!ready){
     const limit=Math.round(stops[6]*(document.body.scrollHeight-innerHeight)/lastLevel)
     if(scrollY>limit)window.scrollTo({top:limit,behavior:'instant'})
   }
   const destination=entering&&ready?1:0
   const step=ready?16:Math.min(16,Math.floor(elapsed/285))
   const oldJourney=journey
   if(reduced.matches||preview)journey=destination
   else if(university)journey+=Math.sign(destination-journey)*Math.min(Math.abs(destination-journey),(time-last)/2200)
   const campusScene=unavailable?7+Math.round(campusStep):Math.min(13,Math.max(7,current))
   const stopIndex=target>=4.75?5:Math.min(4,Math.round(target))
   const instant=camera<0||reduced.matches
   const previous=camera
   if(instant||Math.abs(target-camera)>1.25)camera=reduced.matches&&target<5?stopIndex:target
   else{
     const delta=(target-camera)*(1-Math.exp(-dt/55))
     // Keep each approach visible even on a fast button scroll.
     if(camera<=4&&target<=4.01){
       camera+=Math.max(-dt/720,Math.min(delta,dt/720))
       for(const {start,end} of flags){
         if(previous<start&&camera>=start)camera=start
         else if(previous>end&&camera<=end)camera=end
         else if(previous>=start&&previous<=end){
           const step=(end-start)*dt/480
           camera=previous+Math.max(-step,Math.min(camera-previous,step))
         }
       }
     }
     else camera+=camera>=4&&camera<5&&target<=5.01?Math.min(delta,dt/1650):delta
   }
   if(Math.abs(target-camera)<.0004)camera=target
   const oldChange=change
   updateAge(dt,instant||camera>=4.75,previous)
   let n=age
   if(entering)n=ready?campusScene:elapsed<0?5:6
   else if(stopIndex===5&&camera>=4.75)n=5
   if(current!==n){current=n;chapter(n);prev=-1}
   if(oldChange===change&&!wiping&&shownBeat===campusStep&&(n!==6||reduced.matches&&repairStep===step)&&oldJourney===journey&&seen===effects.current&&prev===camera&&((dt<32&&!university?.pullingBack)||(reduced.matches&&resting)))return
   canvas.parentElement!.toggleAttribute('data-wipe',wiping)
   const changed=seen!==effects.current||shownBeat!==campusStep
   shownBeat=campusStep
   seen=effects.current
   resting=prev===camera
   last=time
   const t=reduced.matches?0:time/340
   if(prev>=0&&!resting)dir=camera>prev?1:-1
   // Ease into the pan as soon as the player leaves school.
   const route=camera<=4?camera:4+Math.min(1,camera-4)**2
   const travel=route*span+marketGap*Math.max(0,route-4)
   if(!resting&&prev>=0)phase+=Math.min(.84,Math.abs(camera-prev)*span*(route<2.5?.16:route<3.5?.137:.116))
   walk=resting||reduced.matches||prev<0?0:Math.sin(phase)*3.6
   const air=Math.max(0,Math.min(1,(time-jump)/620))
   lift=Math.round(4*air*(1-air)*40)
   const anchorX=playerX(camera)
   const startX=anchorX-(W<H?Math.max(0,route-4)*W*.06:0)
   const x=startX+(portalX()-startX)*(camera-route)*2
   if(university&&(journey||oldJourney)){
     const stop=university.draw(journey,lift,shownBeat,time,reduced.matches||preview)
     preview=false
     if(stop>=0&&current!==7+stop){current=7+stop;chapter(current)}
     canvas.parentElement?.classList.toggle('traveling',journey>0&&stop<0)
   }
   if(university&&journey>=campusFill){prev=camera;return}
   if(n>=6){
     if(wiping||prev<0||changed||repairStep!==step||!reduced.matches){
       room(step,elapsed)
       repairStep=wiping?-1:step
     }
     if(wiping)wipe(.5+elapsed/840)
     prev=camera;return
   }
   if(!gpu||!resting||prev<0)backdrop(route,travel)
   else screen.clearRect(0,0,W,H)
   shutter(shopX()+Math.round(span-travel),x)
   if(camera<1.5)releasedAt=-1
   if(camera>=1.5)campus(route-2,travel,x,time,t,wiping?(elapsed+900)/480:0)
   else{cat(x-39,t);hero(x,t,walk,dir)}
   atmosphere(t,travel)
   if(route>4){
     // A closer row of planters passes faster than the market.
     const dx=(5-route)*(span+marketGap)*1.32
     for(const a of [W*.03,W*.73,W*.97]){
       const px=Math.round(dx+a)
       if(px>W+20)continue
       box(px-13,Y+17,26,10,'#542c4d')
       box(px-15,Y+15,30,4,'#c46350')
       box(px-15,Y+15,30,1,'#ffbb76')
       for(let j=-4;j<=4;j++){
         const py=Y+9+j*j*.42
         oval(px+j*3,py,5,4,'#154755')
         oval(px+j*3,py-2,4,3,'#3e936d')
         box(px+j*3,py-4,3,2,j%2?'#ffbd52':'#a1ca60')
       }
     }
   }
   if(wiping&&elapsed>=-420)wipe(.5+elapsed/840)
   prev=camera
 }
 resize()
 // Phone screens can draw the same pixel layers directly without a second WebGL canvas.
 if(Math.min(innerWidth,innerHeight)>600)import('./scenery').then(module=>module.scenery(canvas)).then(stage=>{
   if(closed){stage.destroy();return}
   gpu=stage;gpu.reset();prev=-1
 }).catch(()=>{/* Canvas 2D continues drawing the same layers without WebGL. */})
 frame=requestAnimationFrame(render)
 function refresh(){
   if(current===stops.length-1)window.scrollTo({top:document.body.scrollHeight,behavior:'instant'})
   resize();prev=-1;camera=-1
 }
 window.addEventListener('resize',refresh)
 return ()=>{
   closed=true
   for(const event of touchEvents)window.removeEventListener(event,trackTouch)
   window.removeEventListener("click",tap);window.removeEventListener("keydown",space)
   university?.destroy();gpu?.destroy();cancelAnimationFrame(frame);window.removeEventListener('resize',refresh)
 }
}
