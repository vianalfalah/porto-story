import {MathUtils} from 'three'
import {pixelWord} from '../shared/Word'
const ease=MathUtils.smoothstep

const ink='#241e39',cream='#fff2bf',round=Math.round
type Facing='up'|'down'|'left'|'right'

// The board fills the same fraction of the frame on either side of the transition.
export function boardView(aspect:number){
 const fov=aspect<1?70:52
 const height=Math.max(2.6,6.3/aspect)
 return {height,fov,distance:height/(2*Math.tan(fov*Math.PI/360))}
}

export function campusMap(canvas:HTMLCanvasElement,en:boolean){
 const screen=canvas.getContext('2d')!
 let c=screen,seed=117
 const rand=(n:number)=>Math.floor((seed=seed*16807%2147483647)*n/2147483647)
 function box(x:number,y:number,w:number,h:number,color:string){
   c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))
 }
 function oval(x:number,y:number,w:number,h:number,color:string){
   for(let j=-h;j<=h;j++){
     const a=round(w*Math.sqrt(1-(j/(h+.15))**2))
     box(x-a,y+j,2*a+1,1,color)
   }
 }
 function label(text:string,x:number,y:number,scale=1,color=cream){
   const {width,d}=pixelWord(text)
   c.save()
   c.translate(x-round(width/2)*scale,y)
   c.scale(scale,scale)
   c.fillStyle=color
   c.fill(new Path2D(d))
   c.restore()
 }
 function sheet(w:number,h:number,paint:()=>void){
   const layer=document.createElement('canvas')
   layer.width=w;layer.height=h
   c=layer.getContext('2d')!
   paint()
   c=screen
   return layer
 }
 // A single chalk drawing fills both the classroom board and the laptop slide.
 const board=sheet(396,150,()=>{
   box(0,0,396,150,'#164542')
   label(en?'ALGORITHM BASICS':'ALGORITMA DASAR',198,27,3)
   const chalk='#a6ead7'
   label('INPUT',54,84,3,chalk)
   label(en?'PROCESS':'PROSES',192,84,3,chalk)
   label('OUTPUT',336,84,3,chalk)
   for(const x of [105,258]){
     box(x,93,18,3,cream)
     for(let i=1;i<=2;i++)for(const side of [-1,1])box(x+15-i*3,93+side*i*3,3,3,cream)
   }
 })
 function bush(x:number,y:number,r:number,flowers=false){
   const colors=['#153649','#20524e','#2a7057','#449451','#7cb950','#bad861']
   oval(x,y,r,round(r*.68),colors[0])
   for(let j=0;j<4;j++){
     for(let i=0;i<18;i++){
       const u=rand(2*r)-r
       const v=round((r-Math.abs(u))*.44)
       const a=x+u-j,b=y+rand(4)+v*(1-j*.86)-j*3
       oval(a,b,3+rand(4),2+rand(3),colors[1+j])
       box(a-2,b-3,3,2,colors[2+j]);box(a+2,b-1,2,1,colors[2+j])
       if(flowers&&j>=2&&!rand(4)){
         box(a-1,b-2,3,3,'#f56555');box(a,b-2,2,2,cream)
       }
     }
   }
 }
 function tree(x:number,y:number){
   oval(x+14,y+4,46,15,'#15234655')
   box(x-7,y-46,15,46,ink);box(x-5,y-44,10,43,'#76404a')
   box(x-5,y-37,3,32,'#c67a4b')
   for(let i=0;i<10;i++){
     box(x-6-i,y-27-i,4,9,'#5a3446');box(x+2+i,y-24-i,4,8,ink)
     box(x-4-i,y-6+i/2,10+i*2,3,i%4?'#603648':'#91514b')
   }
   for(const [a,b,r] of [[0,-34,24],[23,-40,17],[-24,-43,18],[11,-51,22],[-10,-56,19],[0,-65,15]])bush(x+a,y+b,r)
 }
 function pot(x:number,y:number){
   oval(x+4,y,13,4,'#331c444f')
   box(x-8,y-15,16,15,ink);box(x-7,y-13,14,11,'#b65846');box(x-6,y-13,8,11,'#eb9252')
   box(x-10,y-15,20,4,'#853e45');box(x-9,y-15,16,2,cream)
   for(let i=0;i<9;i++)for(let j=0;j<10;j++){
     const a=x+(i-4)*j*.33,b=y-16-j*(1.7-Math.abs(i-4)*.22)
     box(a-2,b,4,4,'#19485a');box(a-1,b,2,2,i%2?'#87be57':'#40a369')
   }
 }
 function bench(x:number,y:number){
   box(x-23,y-6,52,12,'#41203f55')
   for(const dx of [-20,18])box(x+dx,y-23,4,25,ink)
   for(let i=0;i<5;i++){
     const top=y-25+i*4+(i>1?3:0)
     box(x-25,top,50,5,ink);box(x-24,top,48,3,'#b2563c')
     box(x-24,top,47,1,'#ffb665');box(x-20,top+1,1,1,cream)
   }
 }
 function lamp(x:number,y:number){
   oval(x+4,y,10,3,'#251e4155')
   box(x-5,y-5,10,5,ink);box(x-2,y-41,4,36,ink);box(x-1,y-35,1,27,'#957067')
   box(x-6,y-53,12,15,ink);box(x-4,y-51,8,11,'#ffab50');box(x-3,y-50,5,8,cream)
   box(x-8,y-54,16,3,ink);box(x-5,y-56,10,2,'#484164');box(x-2,y-59,4,4,ink)
 }
 function glow(x:number,y:number,r:number,color:string){
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 const garden=sheet(1100,840,()=>{
   c.translate(550,300)
   box(-550,-300,1100,840,'#76ac54')
   for(let i=0;i<6500;i++){
     const x=rand(1100)-550,y=rand(540)
     box(x,y,1+rand(5),2,['#a6c858','#529654','#5fa04b','#b4ce61'][rand(4)])
     if(!rand(8))box(x-1,y-2,2,3,rand(2)?'#e5df69':'#317554')
   }
   for(let y=-4;y<540;y+=12){
     const span=y>=80&&y<140?550:60
     box(-span,y,2*span,12,'#ad715b')
     for(let x=-span;x<span;x+=20){
       box(x,y,20,11,['#efb979','#f3c98b','#edb579','#f6c689'][rand(4)])
       box(x,y,1,12,'#cd9166');box(x+1,y,19,1,'#ffe09a')
       box(x+3+rand(10),y+2+rand(7),rand(4),1,'#d29769')
     }
     if(span===60)for(const side of [-1,1]){
       box(side*60-4,y,8,12,'#a06557');box(side*60-3,y,6,11,'#ffde95')
     }
   }
   for(let i=0;i<230;i++){
     const x=rand(340)-170,y=rand(290)
     box(x,y,3,1,rand(2)?'#fdd870':'#bd7947');box(x+2,y-1,2,1,'#eb9644')
   }
   // Brick faculty building. The steps meet the top of the path at y = 0.
   box(-550,-300,1100,300,'#68394a')
   for(let i=0;i<16;i++)for(let x=-550+i%2*8;x<550;x+=16)box(x,-5-i*6,15,5,['#cb694d','#c15d48','#ae5047'][rand(3)])
   for(let x=-495;x<530;x+=66){
     box(x-22,-84,45,71,ink);box(x-20,-82,41,66,'#24506a')
     for(let j=0;j<3;j++){
       const u=x-18+j*13
       box(u,-78,11,58,'#52a6b6');box(u,-55,11,34,'#7acdd0')
       for(let k=0;k<11;k++)box(u+k,-38-k,1,k+4,'#d0ecd8')
     }
     box(x-22,-56,45,3,ink);box(x-24,-17,49,6,'#863f40');box(x-24,-17,48,3,'#ffde95')
     box(x+30,-93,9,91,'#ffcd86');box(x+35,-93,4,91,'#b2654d')
   }
   box(-550,-300,1100,208,'#263855')
   for(let y=-298;y<-94;y+=6){
     box(-550,y,1100,4,'#376683')
     for(let x=-550;x<550;x+=12)box(x,y,2,4,'#55889a')
   }
   box(-550,-96,1100,5,ink);box(-550,-91,1100,3,'#ffa865')
   box(-550,-5,1100,6,'#613343')
   for(let i=0;i<4;i++){
     box(-48+i*2,16-i*5,96-i*4,5,'#97564b')
     box(-48+i*2,16-i*5,96-i*4,3,'#ffe3ab')
   }
   box(-51,-77,102,77,ink);box(-48,-75,96,75,'#ae6046')
   box(-36,-60,72,61,ink)
   for(const dx of [-46,37]){
     box(dx,-62,9,61,cream);box(dx+6,-62,3,61,'#de9061')
     box(dx-2,-7,13,7,'#8c4e45');box(dx-2,-7,13,3,cream)
   }
   for(let i=0;i<28;i++){
     box(-66+i,-79-i,132-i*2,1,i%5===0?'#8a3945':i%5===1?'#ff9e55':'#df5f40')
   }
   box(-68,-81,136,6,ink);box(-67,-81,134,2,'#ffb568')
   box(-58,-76,116,21,ink);box(-56,-75,112,18,'#e6924f');box(-55,-74,110,16,'#283659')
   label(en?'COMPUTER SCIENCE':'INFORMATIKA',0,-70)
   for(const s of [-1,1]){
     pot(46*s,5)
     for(let x=65;x<530;x+=20)bush(s*x,4,11,true)
     for(const y of [66,182,280]){
       bench(95*s,y)
       lamp(65*s,y+7)
       for(let i=0;i<6;i++)bush(s*(136+i*17),y+1,11,true)
       tree(154*s,y-10);tree(218*s,y-2)
       for(let x=272;x<530;x+=57)tree(s*x,y+rand(17))
     }
     for(const y of [216,321])tree(92*s,y)
   }
   // Dappled shadows reach from the tree canopy across the pavement.
   for(let i=0;i<370;i++){
     const x=rand(450)-225,y=rand(350)+20
     if(Math.abs(x)>25+rand(85))oval(x,y,5+rand(12),2+rand(4),'#2b284c19')
   }
 })
 const room=sheet(1100,840,()=>{
   c.translate(550,295)
   box(-550,-295,1100,840,'#29203b')
   // The cutaway room has a central aisle and a free strip behind the last row.
   c.save();c.beginPath();c.rect(-211,30,422,275);c.clip()
   for(let j=0;j<25;j++)for(let i=-4;i<4;i++){
     const x=i*54+j%2*27,y=30+j*11
     box(x,y,54,11,'#974d47')
     box(x+1,y,53,10,['#d88a55','#db945b','#e6a268','#e1995b'][rand(4)])
     box(x+1,y,53,1,'#f8bf75');box(x+rand(27),y+rand(6)+2,rand(23),1,'#c57953')
   }
   c.restore()
   box(-220,-55,440,87,ink);box(-214,-49,428,76,'#ffda91')
   box(-214,10,428,17,'#b96449');box(-214,10,428,2,'#8e4044')
   box(-214,23,428,3,'#803d46')
   for(const s of [-1,1]){
     const x=s*181
     box(x-24,-29,48,64,ink);box(x-22,-27,44,59,'#80404a')
     for(let j=0;j<4;j++){
       box(x-20,-24+j*14,40,12,'#442944')
       for(let a=-19;a<18;a+=4){
         const h=5+rand(7)
         box(x+a,-12+j*14-h,3,h,['#f7b952','#70c6b3','#ec7855','#7091bc'][rand(4)])
         box(x+a,-14+j*14,3,1,cream)
       }
     }
     pot(s*146,41)
     const u=s*207-15
     box(u-4,30,38,278,ink);box(u,29,30,275,'#a94c49')
     for(let y=37;y<290;y+=64){
       box(u+3,y,24,55,ink);box(u+5,y+2,20,51,'#63bed0')
       box(u+5,y+2,12,50,'#a2f1df');box(u+5,y+2,4,50,cream)
       box(u+3,y+25,24,3,'#4f5363');box(u+13,y,2,54,'#50697b')
       if(s>0)for(let j=0;j<112;j++)box(192-j,y+j*.42,1,23,'rgba(255,242,163,'+(.44*(1-j/112))+')')
     }

   }
   box(-72,-29,144,65,'#622f3a');box(-70,-28,140,57,'#edae61')
   box(-68,-27,136,54,'#442539')
   box(-70,28,140,3,cream);box(-54,25,10,2,'#fff9dc');box(47,23,14,5,'#e5594c')
   box(-133,-21,47,34,'#733b3f');box(-131,-19,43,30,'#da8751')
   for(let i=0;i<4;i++){
     const x=-127+i*9,y=-14+rand(9)
     box(x,y,8,12,i%2?cream:'#98e4cd');box(x+3,y,2,2,'#da4546')
     for(let k=0;k<3;k++)box(x+1,y+4+k*2,6,1,'#816367')
   }
   oval(104,-6,13,13,ink);oval(104,-6,11,11,cream);box(104,-15,1,10,ink);box(103,-6,7,2,ink)
   box(-550,308,1100,250,'#27233c')
   for(const u of [-216,22]){
     box(u,295,194,22,ink);box(u,298,194,7,'#91434a');box(u,298,194,2,'#e8a05b')
   }
   box(-23,304,46,4,'#97534c')
   for(let x=-220;x<230;x+=440)box(x-4,16,8,291,ink)
   for(let j=0;j<4;j++){
     box(-220,-54+j*4,440,2,'#543348')
     box(-220,-52+j*4,440,2,'#7f4c54')
   }
   const light=c.createLinearGradient(-200,50,210,180)
   light.addColorStop(0,'#24224277');light.addColorStop(.7,'#b1535300');light.addColorStop(1,'#ffce6338')
   c.fillStyle=light;c.fillRect(-216,-36,432,329)
   for(let y=47;y<290;y+=64)glow(188,y,65,'#ffdf8633')
 })
 function desk(x:number,y:number,i:number){
   box(x-21,y-18,46,27,'#552e4d51')
   for(const j of [-19,15])box(x+j,y-23,4,23,ink)
   box(x-23,y-27,46,22,ink);box(x-21,y-25,42,18,'#99504b')
   box(x-21,y-25,42,13,'#f1aa58');box(x-21,y-25,42,2,'#ffe49e')
   box(x-20,y-13,40,1,'#ffcf7d');box(x+8,y-17,9,1,'#d8824c')
   if(i%3===0){
     box(x-10,y-25,20,11,'#a06457');box(x-9,y-26,18,10,cream)
     box(x,y-26,1,10,'#d48a62')
     for(const j of [-7,2])for(let k=0;k<3;k++)box(x+j,y-24+k*2,5,1,'#afa391')
     box(x+13,y-23,2,9,'#335275')
   }else if(i%3===1){
     box(x-12,y-26,24,11,'#354561');box(x-10,y-25,20,9,'#687388')
     box(x-11,y-35,22,13,ink);box(x-10,y-34,20,11,'#293955')
     box(x-2,y-30,4,3,'#a5deda')
   }
 }
 function chair(x:number,y:number){
   box(x-10,y-9,20,11,ink);box(x-8,y-8,16,8,'#368388')
   box(x-11,y-13,22,9,ink);box(x-9,y-12,18,6,'#389697');box(x-9,y-12,18,1,'#77d8b6')
 }
 function actor(x:number,y:number,dir:Facing,id:number,t:number,step=0,sit=0,jump=0){
   const hero=id===0,side=dir==='left'||dir==='right',back=dir==='up'
   const coat=['#477cc9','#ffac3c','#1aada2','#d96b7c','#9863aa'][id]
   const hair=['#332f52','#45314b','#572f43','#923e3c','#312434'][id]
   const shine=['#565780','#755369','#995066','#c66b4a','#654864'][id]
   const skin=id===2?'#e49463':'#ffc18d'
   const bob=round(Math.abs(step)*2)+round(Math.sin(t*2.7+id)*.6)
   if(!sit){
     c.save()
     c.translate(x,y);c.transform(1,0,-.52,.36,0,0)
     c.globalAlpha=.26
     box(-6,-29,13,29,'#251f43');oval(0,-33,10,10,'#251f43')
     c.restore()
   }
   oval(x+2,y,12,3,'#23193867')
   c.save();c.translate(round(x),round(y-jump));c.scale(dir==='left'?-1:1,1)
   for(const s of [-1,1]){
     const dx=side?round(s*(1+step*4)):s*4,dy=-round(Math.max(0,step*s)*4)
     box(dx-3,dy-10,6,10,ink);box(dx-2,dy-10,4,6,'#43436b')
     box(dx-2,dy-3,5,2,cream)
   }
   c.translate(0,round(sit*5)-bob)
   if(hero)for(let j=0;j<12;j++){
     const sy=-20+round(j*.4+Math.sin(t*5+j*.48)*1.5)
     box(-6-j,sy,2,4,'#8d2941');box(-6-j,sy,2,2,'#ff6145')
   }
   box(-8,-21,16,15,ink);box(-7,-20,14,12,coat)
   box(-7,-20,14,5,'#2e204551');box(-7,-11,14,3,'#29224462')
   box(4,-16,2,6,'#fff9cb45');box(-6,-14,2,6,'#24183455')
   if(!back){box(0,-19,1,11,ink);box(-3,-16,6,4,cream)}
   for(const s of [-1,1]){
     const dx=side?round(-step*4):s*8
     box(dx-2,-18,5,10,ink);box(dx-1,-17,3,6,coat);box(dx-1,-11,3,2,skin)
     box(dx-1,-13,3,2,'#27203a88');box(dx+1,-17,1,4,'#ffd99077')
   }
   if(hero){
     box(-8,-22,16,6,'#98283f');box(-7,-21,14,3,'#ff5739')
     if(back||side){
       const dx=side?-11:-6,w=side?6:13
       box(dx,-17,w,11,ink);box(dx+1,-16,w-2,9,'#ca5a39')
       box(dx+1,-16,w-2,4,'#ffa533');box(dx+2,-11,w-4,3,'#f68031')
       box(dx+round(w/2)-1,-13,2,2,cream)
       box(dx+1,-16,w-2,1,'#ffcc66');box(dx+1,-9,w-2,1,'#9f3934')
       box(dx+w-2,-16,1,8,'#89343f')
     }
   }
   // A round dark silhouette and asymmetric fringe keep the face readable at 1x.
   c.translate(0,-30-round(Math.abs(step)))
   oval(0,0,12,10,ink);oval(0,-1,11,9,hair)
   if(id===2||id===3){
     oval(0,5,11,7,ink);oval(0,5,10,6,hair)
     for(const dx of [-10,7]){box(dx,0,3,11,ink);box(dx+1,0,2,10,shine)}
   }
   if(!back){
     const dx=side?3:0
     oval(dx,4,side?8:10,6,ink);oval(dx,4,side?7:9,5,skin)
     box(dx-4,7,9,2,'#ffdda4')
     for(const eye of side?[6]:[-5,4]){
       const blink=(t+id*.71)%4>3.84
       box(eye,blink?5:2,3,blink?1:5,ink)
       if(!blink){box(eye,2,1,1,'#fff');box(eye+1,5,1,1,'#7189cc')}
       box(eye-1,7,4,1,'#ec806a')
     }
     if(side){
       box(-10,-3,10,11,hair);box(-1,1,3,6,hair);box(-4,3,4,4,'#d16e59');box(-4,3,3,3,skin)
       box(9,7,2,1,'#b45956')
     }else box(-1,8,2,1,'#b45956')
   }
   const fringe=side?[11,12,12,10,10,9,8,7,8,10,10,9,7,4,3,5,6,4,5,6,4]:[10,11,7,6,4,3,4,6,7,5,4,3,3,5,6,5,4,6,7,10,11]
   for(let j=-10;j<=10;j++){
     const length=back?12-Math.floor(Math.abs(j)/3)+(j%3):fringe[j+10]
     box(j,-5,1,length,hair)
     if(back||length>=5)box(j,length-7,1,2,'#19132e88')
   }
   if(back){
     for(const dx of [-9,-3,3,8]){
       box(dx,3,2,4,ink);box(dx+2,5,1,3,ink)
     }
     box(-11,3,2,3,'#e89670');box(10,3,2,3,skin)
   }
   if(hero){
     const tuft=round(Math.abs(step))
     box(-7,-11+tuft,11,4,hair);box(-9,-12+tuft,7,2,ink)
     box(-6,-11+tuft,5,1,shine);box(-4,-10+tuft,4,1,shine)
     box(2,-11,4,2,ink);box(5,-12,3,2,ink)
     box(9,-6,4,3,ink);box(11,-7,3,2,ink)
     box(-13,-3,3,4,ink);box(-14,0,3,1,ink)
   }
   for(const [u,v,w] of [[-10,-6,6],[-6,-9,9],[1,-8,7],[7,-5,4]]){
     box(u,v,w,3,hair);box(u,v,w-2,1,shine)
   }
   for(const [u,v,w] of [[-10,-3,3],[-8,-5,4],[-4,-6,5],[-3,-5,2],[4,-5,4],[8,-4,2],[10,-2,1]]){
     box(u,v,w,2,shine)
   }
   box(6,-7,2,1,'#ffbf8877');box(8,-6,2,1,'#ffbf8899');box(10,-5,1,2,'#ffce8eaa')
   box(-7,-5,2,1,'#b3c8ff77');box(-4,-6,2,1,'#b3c8ff44')
   if(id===2)box(6,-2,5,2,'#ffc648')
   c.restore()
 }
 function marker(x:number,y:number,t:number){
   const v=y-54+round(Math.sin(t*4)*2)
   for(let i=0;i<6;i++){
     box(x-6+i,v+i,13-2*i,2,ink)
     if(i<5)box(x-4+i,v+i,9-2*i,1,i?'#ffb22e':cream)
   }
 }
 // Keep the nearest foliage on a separate plane as the camera enters the quad.
 const canopy=sheet(146,125,()=>{
   tree(72,98)
   bush(49,105,19,true);bush(88,103,15)
 })
 function outside(progress:number,f:number,t:number,lift:number,reverse:boolean){
   c.drawImage(garden,-550,-300)
   const open=round(31*ease(f,.34,.46))
   c.save();c.beginPath();c.rect(-33,-55,66,56);c.clip()
   for(const s of [-1,1]){
     const x=s*(17+open)-16
     box(x,-54,32,54,'#7c4343');box(x+2,-52,28,50,'#e69558')
     box(x+4,-50,24,37,ink);box(x+6,-48,20,33,'#37718a')
     for(let i=0;i<20;i++)box(x+6+i,-27-i,1,7,'#72bec5')
     box(x+14-s*12,-27,3,12,ink);box(x+14-s*12,-27,2,10,cream)
   }
   c.restore()
   for(const i of [-1,1]){
     const u=Math.sin(t*.71+i)
     actor(i*39,62+u*19,Math.cos(t*.71+i)>0?'down':'up',i+2,t,Math.sin(t*7)*Math.abs(Math.cos(t*.71+i)))
     actor(i*94+17*Math.sin(t*.63+i),108,Math.cos(t*.63+i)>0?'right':'left',i+3,t,Math.sin(t*6))
   }
   glow(31,91,139,'#ffdb811c')
   for(const x of [-65,65])glow(x,27,21,'#ffab423c')
   const approach=ease(f,.06,.35),walk=ease(f,.45,.56)
   const y=118+108*(1-progress)-103*approach-32*walk
   const move=progress<1||approach>0&&approach<1||walk>0&&walk<1
   actor(0,y,reverse&&move?'down':'up',0,t,move?Math.sin(y*.29):0,0,lift*.6)
   if(f<.24)marker(0,y-lift*.6,t)
   const depth=1-ease(progress,0,1)
   const edge=Math.min(196,canvas.width*.44)
   for(const side of [-1,1]){
     const shift=round((edge-24*depth+38*approach)*side)
     c.drawImage(canopy,shift-73,round(128+65*depth+32*approach))
   }
   for(let i=0;i<32;i++){
     const a=i*37+t*1.5,x=i*139%453-226+Math.sin(a)*11,v=(i*61+t*13)%315
     box(x,v,3,1,'#ffe283');box(x+1,v+Math.sin(a),2,1,'#ffa94f')
   }
 }
 function classroom(f:number,t:number,reverse:boolean){
   c.drawImage(room,-550,-295)
   c.imageSmoothingEnabled=true
   c.imageSmoothingQuality='high'
   c.drawImage(board,-66,-25,132,50)
   c.imageSmoothingEnabled=false
   const enter=ease(f,.54,.65),turn=ease(f,.65,.86),sit=ease(f,.86,.96)-ease(f,1.12,1.22)
   const exit=ease(f,1.22,1.55),meet=ease(f,1.55,1.94)
   const x=round(138*(turn-exit)),y=round(310-42*enter-24*sit-162*meet)
   const horizontal=turn>0&&turn<1||exit>0&&exit<1
   const dir:Facing=meet===1?'right':horizontal?(exit===0)!==reverse?'right':'left':reverse&&!sit?'down':'up'
   const step=meet===1||sit?0:Math.sin(horizontal?x*.24:y*.28)
   for(const [dx,id] of [[-23,1],[26,2]]){
     const join=ease(f,1.22,1.86)
     const px=round(dx*(3-2*join)),py=round(66+join*(id===1?8:23))
     actor(px,py,join===1&&id===2?'left':'down',id,t,Math.sin(join*22)*Math.sin(join*Math.PI))
     if(join===1&&f<2.1&&id===1+Math.floor(t/1.6)%2){
       const by=py-60+round(Math.sin(t*3+id))
       box(px-11,by,22,13,ink);box(px-9,by+2,18,9,cream);box(px-3,by+12,4,3,ink)
       for(let i=0;i<3;i++)box(px-6+5*i,by+6+Math.sin(t*6-i),2,2,ink)
     }
   }
   for(let row=0;row<3;row++)for(const [col,dx] of [-138,-78,78,138].entries()){
     const dy=109+row*55,k=row*4+col
     desk(dx,dy,k+1)
     if([0,2,3,5,6].includes(k))actor(dx,dy+24,'up',k%4+1,t,0,1)
     if(k!==11)chair(dx,dy+24)
   }
   if(sit>.8){
     // The phone sits beside the notebook while Vian sells prepaid credit.
     box(119,195,7,11,ink)
     box(120,196,5,8,'#276473')
     for(let i=0;i<3;i++)box(121+i,201-i,1,i+1,'#89ffe4')
     glow(122,199,10,'#79fada55')
   }
   actor(x,y,dir,0,t,step,sit)
   chair(138,249+7*(1-sit))
   if(meet<.85&&sit<.5)marker(x,y,t)
   for(let i=0;i<22;i++)box(78+i*23%112+Math.cos(i+t)*3,40+(i*33+t*4)%240,1,1,'#fff4bf99')
 }
 return {
   board,
   draw(progress:number,f:number,lift:number,t:number,backward:boolean){
     const aspect=innerWidth/innerHeight,portrait=aspect<=1
     const h=round(portrait?Math.min(540,Math.max(innerHeight<680?495:448,218/aspect)):Math.max(270,Math.min(345,457/aspect))),w=round(h*aspect)
     if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
     screen.imageSmoothingEnabled=false
     box(0,0,w,h,'#25223b')
     c.save()
     const inside=f>=.535
     const push=ease(f,2.1,2.52)
     const pan=ease(f,.63,.95)-ease(f,1.16,1.57)
     const group=ease(f,1.54,1.94)
     const tx=portrait?w*.5:w*.63
     const ty=h*(portrait?.765:.72)
     if(!inside){
       const cameraY=Math.max(104,ty-118)-92*(1-progress)+65*ease(f,.1,.43)
       const zoom=1+.14*(1-ease(progress,0,1))+.09*ease(f,.18,.45)
       c.translate(round(tx),round(cameraY-118*(zoom-1)))
       c.scale(zoom,zoom)
       outside(progress,f,t,lift,backward)
     }else{
       // Keep the same projection on the board at the switch to the laptop camera.
       const zoom=h*5.84/(132*boardView(aspect).height)
       const scale=zoom**push
       const x=tx-(portrait?118:105)*pan
       const y=ty-285+52*ease(f,.56,.9)+(portrait?76:114)*group
       c.translate(round(x+(w/2-x)*push),round(y+(h/2-y)*push))
       c.scale(scale,scale)
       classroom(f,t,backward)
     }
     c.restore()
     const iris=1-ease(Math.abs(f-.535),0,.065)
     if(iris>0){
       c.beginPath();c.rect(0,0,w,h)
       c.arc(tx,ty-(inside?0:95),Math.hypot(w,h)*(1-iris),0,Math.PI*2)
       c.fillStyle='#151325';c.fill('evenodd')
     }
   }
 }
}
