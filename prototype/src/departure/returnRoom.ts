import * as T from 'three'
import {invitation} from '../career'
import {group,models} from '../three/officeModels'

const wakeTime='07:12'
const [hours,minutes]=wakeTime.split(':').map(Number)

export function returnRoom(m:ReturnType<typeof models>,parent:T.Group){
 const {box,mesh,oval,cyl,print,art,line,shadow,dark,cream,metal}=m
 const pi=Math.PI,wall='#50627b',trim='#643b32',oak='#ab6342'
 const brass=new T.MeshStandardMaterial({color:'#ffc97c',metalness:.54,roughness:.27})
 const glow=new T.MeshBasicMaterial({color:'#ffdf9d'})
 let seed=83
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const grain=art(512,1024,c=>{
   c.fillStyle='#d69369';c.fillRect(0,0,512,1024)
   for(let i=0;i<7800;i++){
     const x=rnd()*512,y=rnd()*1200-176
     c.strokeStyle=i%3?'#63211b0d':'#ffce9018'
     c.lineWidth=.5+rnd()*2;c.beginPath();c.moveTo(x,y)
     c.bezierCurveTo(x+6,y+50,x-4,y+92,x,y+rnd()*220);c.stroke()
   }
 })
 const walnut=new T.MeshStandardMaterial({map:grain,color:'#ac826f',roughness:.46,bumpMap:grain,bumpScale:.001})
 const bulbs:T.PointLight[]=[]
 function light(x:number,y:number,z:number,w:number,range:number){
   const point=new T.PointLight('#ffbb78',w,range)
   point.position.set(x,y,z);parent.add(point);bulbs.push(point)
 }
 // Hinge and lever are the actual pivots used by the hand animation.
 const leaf=group(parent,-.61,0,0)
 box(leaf,walnut,.61,1.19,0,1.215,2.37,.055)
 for(const [y,h] of [[.56,.79],[1.7,1.06]]){
   box(leaf,trim,.61,y,.027,.938,h,.014)
   box(leaf,walnut,.61,y,.032,.89,h-.056,.026)
   for(const s of [-1,1]){
     box(leaf,oak,.61+s*.47,y,.034,.022,h+.02,.019)
     box(leaf,oak,.61,y+s*h/2,.034,.952,.022,.019)
   }
 }
 for(const y of [.25,1.21,2.12])cyl(leaf,brass,0,y,-.027,.011,.12)
 for(const y of [1.12,1.017]){
   cyl(leaf,brass,1.062,y,.036,.036,.016).rotation.x=pi/2
 }
 box(leaf,dark,1.062,1.017,.045,.006,.02,.002)
 const lever=group(leaf,1.062,1.12,.04)
 cyl(lever,brass,0,0,.031,.014,.065).rotation.x=pi/2
 box(lever,brass,-.073,0,.07,.182,.026,.031,true)
 const handle=group(lever,-.088,0,.07)
 for(const s of [-1,1]){
   box(parent,'#c2a78b',s*1.42,1.48,0,1.61,2.96,.14)
   box(parent,trim,s*.652,1.213,0,.081,2.426,.198)
   box(parent,oak,s*.687,1.213,.103,.011,2.426,.014)
   box(parent,wall,2.245*s,1.48,-1.9,.09,2.96,7.6)
   box(parent,trim,2.172*s,.066,-2.825,.055,.132,5.65)
 }
 box(parent,'#c2a78b',0,2.68,0,1.24,.59,.14)
 box(parent,trim,0,2.425,0,1.383,.08,.198)
 box(parent,brass,0,.002,0,1.226,.006,.12)
 light(-.56,2.01,1.32,2.55,3.6)
 box(parent,'#d9d1ca',0,3,-1.9,4.52,.08,8).castShadow=false
 cyl(parent,trim,0,2.924,-2.825,.318,.069)
 cyl(parent,cream,0,2.882,-2.825,.293,.021)
 box(parent,trim,0,-.06,-1.9,4.52,.09,8)
 for(let i=0;i<22;i++){
   const x=(i-10.5)*.2
   for(let j=0;j<3;j++)box(parent,walnut,x,-.018,-5.08+j*3+.39*(i%3),.199,.035,2.996)
 }
 // Keep the buildings and windows aligned across fades.
 function skyline(time:'dusk'|'night'|'morning'){
  const day=time==='morning',night=time==='night'
  seed=927
  return art(1536,960,c=>{
   const sky=c.createLinearGradient(0,0,0,860)
   for(const [i,col] of (night?['#060e25','#111936','#253663','#573b63','#9c5369']:day?['#57a6d6','#85caed','#c8e5ec','#fff2cc','#fff5ce']:['#22366b','#686cad','#ca829a','#ffa371','#ffe59d']).entries())sky.addColorStop(i/4,col)
   c.fillStyle=sky;c.fillRect(0,0,1536,960)
   if(night){
     c.fillStyle='#c9dfff'
     for(let i=0;i<130;i++)c.fillRect(rnd()*1536,rnd()*548,2,2)
   }else{
     for(let i=0;i<110;i++){
       c.fillStyle='#ffbca522';c.beginPath();c.ellipse(rnd()*1536,290+rnd()*280,20+rnd()*158,1+rnd()*8,-.03,0,pi*2);c.fill()
     }
     const sun=c.createRadialGradient(997,536,36,997,536,340)
     sun.addColorStop(0,'#ffffd8');sun.addColorStop(.07,'#ffde8dbb');sun.addColorStop(1,'#ffbd6300')
     c.fillStyle=sun;c.fillRect(0,0,1536,960)
   }
   seed=721
   for(const [j,col] of (night?['#242643','#161a33','#080e21']:day?['#bdc3cc','#889bb3','#5a768e']:['#a4758a','#5e5576','#30334e']).entries()){
     for(let x=-10;x<1536;){
       const w=25+Math.floor(rnd()*87),y=585+j*93+rnd()*173-(rnd()>.78?120:0)
       c.fillStyle=col;c.fillRect(x,y,w,960-y);c.fillRect(x+8,y-9,w*.43,10)
       if(rnd()>.6){c.fillRect(x+17,y-43,2,42);c.fillStyle='#ff8777';c.fillRect(x+16,y-45,4,4)}
       c.fillStyle='#120d352f';c.fillRect(x,y,w*.25,960-y)
       for(let k=x+4;k<x+w-7;k+=10)for(let a=y+10;a<960;a+=12){
         c.fillStyle=rnd()>.82?'#ffce89':'#a7b5d02b';c.fillRect(k,a,6,5)
       }
       x+=w+2
     }
   }
 })
 }
 const back=group(parent,0,0,-5.65)
 // Keep a real opening for the sun, including the mullions and curtains.
 const slab=new T.BoxGeometry()
 for(const [x,y,w,h] of [[-1.5,1.48,1.52,2.96],[2.02,1.48,.46,2.96],[.53,.504,2.54,1.008],[.53,2.762,2.54,.404]]){
   mesh(back,slab,wall,x,y,-.06,w,h,.11)
 }
 box(back,trim,0,.065,.023,4.4,.13,.06)
 box(back,trim,.53,1.786,.018,2.65,1.68,.062).castShadow=false
 const dusk=skyline('dusk'),morning=skyline('morning')
 const stars=print(back,skyline('night'),.53,1.786,.053,2.53,1.56).material
 stars.transparent=true;stars.depthWrite=false
 const sky=print(back,dusk,.53,1.786,.052,2.53,1.56).material as T.MeshBasicMaterial
 box(back,oak,.53,1.802,.067,.047,1.57,.046)
 box(back,oak,.53,2.22,.067,2.53,.044,.046)
 box(back,oak,.53,.95,.092,2.8,.062,.201)
 cyl(back,brass,.53,2.707,.136,.014,3.16).rotation.z=pi/2
 for(const s of [-1,1]){
   const curtain=new T.PlaneGeometry(.64,1.92,68,32)
   const p=curtain.attributes.position
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),tie=Math.exp(-((y+.21)**2)*9)
     p.setXYZ(i,x*(1-.52*tie)+s*.099*tie,y,.063*Math.sin(47*x+y*.48)*(1-.54*tie))
   }
   curtain.computeVertexNormals()
   mesh(back,curtain,'#a74842',.53+s*1.31,1.74,.17)
   box(back,oak,.53+s*1.409,1.53,.179,.33,.069,.125,true)
 }
 const falloff=art(128,128,c=>{
   const halo=c.createRadialGradient(64,64,0,64,64,64)
   halo.addColorStop(0,'#ffe496e0');halo.addColorStop(.19,'#ffa54e64')
   halo.addColorStop(.48,'#ff813923');halo.addColorStop(1,'#ff732900')
   c.fillStyle=halo;c.fillRect(0,0,128,128)
 })
 const haze=new T.MeshBasicMaterial({map:falloff,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const glowPlane=new T.PlaneGeometry()
 const cord=Array.from({length:25},(_,i):[number,number,number]=>[-2.13+i*.177,2.895-.273*Math.sin(i*pi/24),.352])
 line(back,dark,.007,...cord)
 for(const [x,y,z] of cord){
   cyl(back,trim,x,y-.026,z,.014,.053)
   oval(back,glow,x,y-.063,z,.042,.06,.042)
   mesh(back,glowPlane,haze,x,y-.063,z+.032,.267,.267)
 }
 const clock=group(back,-1.41,2.12,.058)
 for(const [r,z,c] of [[.257,0,trim],[.232,.017,cream]] as const)cyl(clock,c,0,0,z,r,.046).rotation.x=pi/2
 for(let i=0;i<12;i++)box(clock,trim,.194*Math.sin(i*pi/6),.194*Math.cos(i*pi/6),.041,.012,.028,.006).rotation.z=-i*pi/6
 const minute=group(clock),hour=group(clock)
 box(minute,trim,0,.071,.05,.014,.159,.008)
 box(hour,trim,0,.051,.06,.021,.116,.008)
 const rug=group(parent,0,0,-3.23)
 // Bake the weave and pattern together so the borders cannot flicker at grazing angles.
 const carpet=art(1024,1024,c=>{
   c.fillStyle='#813947';c.fillRect(0,0,1024,1024)
   c.strokeStyle='#d9a16f';c.lineWidth=9;c.strokeRect(35,35,954,954)
   c.lineWidth=3;c.strokeRect(52,52,920,920);c.strokeRect(17,17,990,990)
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
     c.save();c.translate(512+i*174,512+j*174);c.rotate(pi/4)
     c.fillStyle='#a5574d';c.fillRect(-48,-48,96,96)
     c.strokeRect(-45,-45,90,90);c.strokeRect(-35,-35,70,70)
     c.fillStyle='#773341';c.fillRect(-29,-29,58,58)
     c.strokeRect(-9,-9,18,18);c.restore()
   }
   for(let i=0;i<108000;i++){
     c.fillStyle=rnd()>.5?'#40122435':'#f5d1a526';c.fillRect(rnd()*1024,rnd()*1024,1,3)
   }
 })
 box(rug,'#612b37',0,.008,0,2.67,.016,2.46)
 mesh(rug,new T.PlaneGeometry(2.67,2.46),new T.MeshStandardMaterial({map:carpet,roughness:1}),0,.018,0).rotation.x=-pi/2
 const bed=group(parent,1.387,0,-4.297)
 shadow(bed,0,0,2.6,3.3,.023)
 box(bed,walnut,0,.231,0,1.54,.33,2.31)
 box(bed,walnut,0,.57,-1.154,1.55,.65,.094)
 box(bed,cream,0,.485,0,1.489,.226,2.257,true)
 const cushion=new T.SphereGeometry(1,48,32)
 const vertices=cushion.attributes.position
 const puff=(x:number)=>Math.sign(x)*Math.abs(x)**.55
 for(let i=0;i<vertices.count;i++){
   const x=puff(vertices.getX(i)),z=puff(vertices.getZ(i))
   const y=vertices.getY(i)*(1+.08*Math.cos(22*x)*z*z)-.11*x*x
   vertices.setXYZ(i,x,y,z)
 }
 cushion.computeVertexNormals()
 for(const s of [-1,1]){
   mesh(bed,cushion,'#edccc0',s*.345,.681,-.785,.341,.106,.231).rotation.set(.26,.07*s,.024*s)
   shadow(bed,s*.345,-.785,.91,.63,.601)
 }
 const duvet=new T.PlaneGeometry(1.978,2.025,85,90)
 const p=duvet.attributes.position
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=.53-p.getY(i),u=Math.max(0,Math.abs(x)-.759),v=Math.max(0,z-1.172)
   const fold=.014*Math.sin(z*12+x*4)+.01*Math.cos(x*14+z*8)
   const h=.652+fold-.94*Math.hypot(u,v)+.04*Math.exp(-((z+.408)**2)*520)
   p.setXYZ(i,x-Math.sign(x)*Math.max(0,u-.047)+u*.089*Math.sin(z*27),h,z-Math.max(0,v-.07)+v*.06*Math.cos(x*22))
 }
 duvet.computeVertexNormals()
 const weave=art(512,512,c=>{
   c.fillStyle='#415881';c.fillRect(0,0,512,512)
   for(let i=0;i<512;i+=57){
     c.fillStyle='#9cb1c8';c.fillRect(0,i,512,3)
     c.fillStyle='#8295b6';c.fillRect(0,i+6,512,1)
   }
   for(let i=0;i<36000;i++){c.fillStyle=rnd()>.5?'#1b31511e':'#f5f3fa18';c.fillRect(rnd()*512,rnd()*512,1,2)}
 })
 mesh(bed,duvet,new T.MeshStandardMaterial({map:weave,side:T.DoubleSide}),0,0,0)
 box(parent,walnut,.168,.328,-5.158,.681,.639,.616)
 for(const y of [.199,.491]){
   box(parent,oak,.168,y,-4.842,.62,.263,.033)
   box(parent,brass,.168,y,-4.81,.117,.021,.043)
 }
 const linen=art(64,128,c=>{
   const light=c.createLinearGradient(0,0,0,128)
   light.addColorStop(0,'#93604c');light.addColorStop(.08,'#edb977');light.addColorStop(.64,'#fff8e2')
   light.addColorStop(.965,'#ffd49f');light.addColorStop(1,'#a66b4a')
   c.fillStyle=light;c.fillRect(0,0,64,128)
 })
 const shade=new T.MeshBasicMaterial({map:linen,side:T.DoubleSide})
 function lamp(x:number,y:number,z:number){
   cyl(parent,metal,x,y+.019,z,.124,.036)
   cyl(parent,brass,x,y+.193,z,.014,.346)
   mesh(parent,new T.CylinderGeometry(.094,.164,.206,48,1,true),shade,x,y+.367,z)
   shadow(parent,x,z,.46,.46,y+.001)
   mesh(parent,glowPlane,haze,x,y+.359,z+.162,.97,.97)
   light(x,y+.305,z+.089,2,3.17)
 }
 lamp(.028,.648,-5.192)
 for(let j=0;j<3;j++)box(parent,j%2?'#33716c':trim,.316,.679+j*.054,-5.116,.217,.052,.275).rotation.y=.071*j
 const desk=group(parent,-2.19,0,-3.91,pi/2)
 box(desk,walnut,0,.767,.41,2.28,.072,.806)
 for(const s of [-1,1])box(desk,trim,s*1.01,.369,.412,.094,.74,.705)
 box(desk,dark,0,.808,.491,1.149,.012,.556)
 const desktop=group(desk)
 box(desktop,metal,0,.84,.247,.334,.043,.264)
 box(desktop,metal,0,1.05,.246,.063,.442,.061)
 box(desktop,'#151922',0,1.219,.301,.96,.56,.059)
 const screen=new T.MeshStandardMaterial({color:'#101621',metalness:.29,roughness:.19})
 box(desktop,screen,0,1.221,.333,.928,.514,.006)
 box(desktop,metal,.012,.829,.628,.464,.031,.161)
 for(let i=0;i<5;i++)for(let j=-7;j<=7;j++){
   if(i===4&&j!==0&&Math.abs(j)<4)continue
   box(desktop,dark,.012+j*.029,.85,.568+.03*i,i===4&&j===0?.2:.026,.013,.024)
 }
 shadow(desktop,.012,.628,.66,.26,.816)
 shadow(desktop,0,.247,.58,.36,.816)
 const mouse=group(desk,.3553,.815,.5897)
 oval(mouse,metal,0,.019,0,.078,.042,.121)
 oval(mouse,dark,0,.01,0,.078,.022,.116)
 box(mouse,dark,0,.038,-.017,.003,.002,.034)
 oval(mouse,'#adc4d8',0,.04,-.023,.009,.01,.023)
 shadow(mouse,0,0,.14,.17,.001)
 const mug=m.mug(desk,.822,.805,.601,cream)
 shadow(mug,0,0,.21,.185,.001)
 shadow(desk,0,.41,3.05,1.65,.024)
 lamp(-1.862,.804,-4.741)
 const seat=group(desk,0,0,1.2,-.316)
 shadow(seat,0,0,1.26,1.06,.023)
 box(seat,dark,0,.48,0,.56,.128,.51,true)
 box(seat,dark,0,.863,.223,.533,.796,.117,true).rotation.x=.19
 cyl(seat,metal,0,.25,0,.056,.44)
 for(let i=0;i<5;i++){
   const spoke=group(seat,0,0,0,i*2*pi/5)
   box(spoke,metal,0,.11,.165,.052,.045,.351)
   oval(spoke,dark,0,.067,.314,.085,.09,.094)
 }
 const loader=new T.TextureLoader()
 for(const [i,name] of ['portrait-witch','portrait-wink','portrait'].entries()){
   const x=(i-1)*.689,h=i===2?.87:.59
   box(desk,trim,x,2.013,.035,.65,h+.061,.041)
   const tex=loader.load('/time-skip/'+name+'-3.webp')
   tex.colorSpace=T.SRGBColorSpace
   const picture=print(desk,tex,x,2.013,.057,.591,h)
   if(picture.material instanceof T.MeshBasicMaterial)picture.material.color.setScalar(.655)
 }
 const books=group(desk,-.916)
 for(let j=0;j<3;j++){
   const book=group(books,0,.832+j*.061,.161,.19*Math.sin(j*3.43))
   box(book,['#1d4a56','#c3783b','#8a4136'][j],0,0,0,.207,.058,.281)
   box(book,'#eadabb',0,0,.004,.193,.045,.28)
   box(book,brass,.061,-.004,.147,.026,.004,.042)
 }
 shadow(books,0,.161,.4,.51,.805)
 const plant=group(parent,-.735,0,-5.105)
 shadow(plant,0,0,.77,.7)
 shadow(parent,.168,-5.11,1.32,1.16)
 mesh(plant,new T.CylinderGeometry(.201,.148,.37,28),oak,0,.185,0)
 cyl(plant,trim,0,.355,0,.211,.054)
 for(let i=0;i<22;i++){
   const leaf=group(plant,0,.36,0,i*2.4)
   leaf.rotation.order="YXZ"
   leaf.rotation.x=.26+.86*rnd()
   const h=.59+rnd()*.571
   oval(leaf,['#305335','#46814a','#668954'][i%3],0,h*.464,0,.143,h,.049)
 }
 const lit=new T.Color('#ffdf9d'),off=new T.Color('#65585a')
 function setupLaptop(){
   desktop.visible=false
   books.position.set(-.38,0,.105)
   mug.position.set(.414,.815,.369)
   const pot=plant.clone()
   books.add(pot)
   pot.scale.setScalar(.235)
   pot.position.set(0,.983,.161)
 }
 return {handle,seat,desk,mouse,setupLaptop,lighting(night:number,day:boolean,lights:number,elapsed=0){
   sky.map=day&&night<.45?morning:dusk
   stars.opacity=night;stars.visible=night>0
   glow.color.lerpColors(off,lit,lights)
   shade.color.lerpColors(off,lit,lights)
   haze.opacity=lights
   bulbs.forEach((bulb,i)=>bulb.intensity=lights*(i===0?2.55:2))
   const time=day?hours*60+minutes+elapsed*21:17*60+32+night*101
   minute.rotation.z=-time*pi/30
   hour.rotation.z=-time*pi/360
 },open(angle:number,press:number){
   leaf.rotation.y=angle
   lever.rotation.z=.4*press
 }}
}

// The phone and wrist move together in the viewer's frame.
export function wakePhone(m:ReturnType<typeof models>,parent:T.Group){
 const phone=group(parent)
 const wallpaper=(time:string)=>m.art(468,984,c=>{
   const sky=c.createLinearGradient(0,0,0,984)
   sky.addColorStop(0,'#163253');sky.addColorStop(.54,'#e38b78');sky.addColorStop(1,'#ffe8af')
   c.fillStyle=sky;c.fillRect(0,0,468,984)
   c.fillStyle='#ffe6a4';c.beginPath();c.arc(292,543,64,0,Math.PI*2);c.fill()
   for(const [i,col] of ['#995c70','#634669','#393457','#1d2646','#101b31'].entries()){
     c.fillStyle=col;c.beginPath();c.moveTo(0,984)
     for(let x=0;x<=470;x+=3)c.lineTo(x,587+i*71+49*Math.sin(x*.014+i*3)+13*Math.cos(x*.034+i)+4*Math.sin(x*.086))
     c.lineTo(470,984);c.fill()
   }
   c.fillStyle='#fffaf0';c.textAlign='center';c.font='500 142px sans-serif';c.fillText(time,234,281)
   c.fillRect(158,949,152,7)
   for(let i=0;i<4;i++)c.fillRect(46+i*8,52-i*4,5,6+i*4)
   c.strokeStyle='#fffaf0';c.lineWidth=3;c.strokeRect(383,41,36,16);c.fillRect(387,45,23,8);c.fillRect(421,45,4,8)
   c.fillStyle='#0a1020';c.beginPath();c.arc(234,47,11,0,Math.PI*2);c.fill()
 })
 m.box(phone,m.metal,0,0,0,.078,.16,.009)
 m.box(phone,'#0e1118',0,0,.003,.077,.159,.004)
 m.box(phone,m.metal,.039,.025,0,.002,.02,.004)
 const screen=m.print(phone,wallpaper(wakeTime),0,0,.0052,.072,.151)
 const material=screen.material as T.MeshBasicMaterial
 let lock:T.CanvasTexture,chat:T.CanvasTexture,last=-1
 function messages(t:number){
   if(!lock){
     lock=wallpaper('21:12')
     chat=m.art(468,984,()=>{})
     material.map=lock
   }
   if(t<40)return
   if(t>=44.04){
     screen.visible=false
     return
   }
   material.color.setScalar(1-T.MathUtils.smootherstep(t,43.77,44.04))
   const frame=Math.floor(Math.min(2.1,t-40)*24)
   if(frame===last)return
   last=frame
   material.map=chat
   const c=chat.image.getContext('2d')!
   const {smootherstep:ease}=T.MathUtils
   const open=ease(t,40.95,41.55)
   const panel=(x:number,y:number,w:number,h:number,r:number,fill:string)=>{
     c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
   }
   const label=(value:string,x:number,y:number,size:number,color='#fff7e5')=>{
     c.font='bold '+size+'px sans-serif';c.fillStyle=color;c.fillText(value,x,y)
   }
   c.drawImage(lock.image,0,0)
   if(open<1){
     c.save()
     c.translate(0,365*ease(t,40,40.52)-120)
     panel(20,0,428,117,26,'#14223af5')
     label('Teman  ·  Pesan',44,43,27,'#97ecdc')
     label(invitation[0].split(' coding')[0]+'…',44,86,26)
     c.restore()
   }
   if(open>0){
     c.save()
     c.translate(0,(1-open)*984)
     panel(0,0,468,984,0,'#10172c')
     panel(0,0,468,171,0,'#202e48')
     label('21:12',29,54,24)
     panel(220,32,28,28,14,'#090e1d')
     for(let i=0;i<4;i++)panel(389+i*10,49-i*6,6,7+i*6,2,'#fff7e5')
     label('‹',25,136,52)
     panel(72,82,70,70,35,'#84e1d4')
     panel(89,102,36,25,7,'#183349')
     panel(93,122,8,9,2,'#183349')
     for(let i=0;i<3;i++)panel(96+9*i,112,5,5,2,'#84e1d4')
     label('Pesan',164,130,38)
     c.textAlign='center'
     label('Teman  ·  2020',234,237,26,'#bfc9e3')
     c.textAlign='left'
     panel(20,276,368,126,26,'#314361')
     const split=invitation[0].indexOf('bootcamp')
     label(invitation[0].slice(0,split),42,325,32)
     label(invitation[0].slice(split),42,368,32)
     c.globalAlpha=ease(t,41.66,42.03)
     panel(20,417,319,81,26,'#314361')
     label(invitation[1],42,468,32)
     c.globalAlpha=1
     panel(24,853,420,80,40,'#24324b')
     label('Tulis pesan…',55,903,28,'#bfc9e3')
     panel(370,862,62,62,31,'#83e4ce')
     label('↑',386,905,37,'#122a42')
     panel(159,956,150,7,4,'#fff7e5')
     c.restore()
   }
   chat.needsUpdate=true
 }
 return {phone,messages}
}
