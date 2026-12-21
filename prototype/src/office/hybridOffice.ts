import {desks,type officeWalk} from './officeWalk'
import {colleagues,type Actor,hasDialogue,lightOffice} from './officeCast'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {departure} from '../departure/departure'
import type {loadWise} from './wisePreview'
import {exploreOffice,wisePreview,duoPreview,previewSeconds} from './Hybrid'
import {gait,loft} from '../three/figure'
import * as T from 'three'
import {roomLight} from '../home/roomLight'
import {models,group} from '../three/officeModels'
import type {workDesk} from '../home/workDesk'

const smooth=T.MathUtils.smootherstep,pi=Math.PI
type XYZ=[number,number,number]
export function hybridOffice(bedroom:T.Scene,work:ReturnType<typeof workDesk>,morning:number,roamStatus?:(status:'ready'|'error',present?:Actor[])=>void){
 const m=models(),lens=roomLight()
 const {box,oval,cyl,mesh,art,print,shadow,mug,metal,tan,dark,cream,gold}=m
 const office=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.035,70)
 const warm='#a9603e',teal='#176c70',ink='#152638',white='#fff9ef'
 office.background=new T.Color('#cbeaff')
 const sun=new T.DirectionalLight('#ffe3bc',2.7)
 sun.position.set(-5,8,-3.8);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:.1,far:30})
 const shadowSize=roamStatus&&lightOffice?1024:2048
 sun.shadow.mapSize.set(shadowSize,shadowSize);sun.shadow.normalBias=.013;sun.shadow.bias=-.00035;sun.shadow.radius=3
 const fill=new T.DirectionalLight('#ffdfc6',1.25);fill.position.set(4,6,5)
 const ambient=new T.HemisphereLight('#fffaf5','#ffc693',1.7)
 office.add(sun,fill,ambient)
 const floor=group(office),room=group(office),home=group(office),entry=group(office)
 const hall=group(bedroom)
 hall.visible=false
 const city=art(1800,540,c=>{
   const sky=c.createLinearGradient(0,0,0,540)
   sky.addColorStop(0,'#58baf2');sky.addColorStop(.62,'#f7f1de');sky.addColorStop(1,'#8aa7ba')
   c.fillStyle=sky;c.fillRect(0,0,1800,540)
   for(let i=0;i<74;i++){
     c.fillStyle='#ffffff30'
     c.beginPath();c.ellipse((i*7867)%1800,80+(i*91)%170,60+i%80,7+i%12,0,0,pi*2);c.fill()
   }
   for(let j=0;j<3;j++)for(let i=0;i<28;i++){
     const x=i*68+j*21,h=(i*i*61+73*j+i*42)%217+171+j*52
     c.fillStyle=['#bbd5de','#92b6c8','#678fa4'][j]
     c.fillRect(x,h,62,540-h);c.fillRect(x+13,h-12,34,13)
     c.fillStyle='#43638650';c.fillRect(x,h,18,540-h)
     for(let y=h+7;y<540;y+=13)for(let a=4;a<60;a+=10){
       c.fillStyle=(i*y+a)%17===0?'#fff1b8':'#d8eefa99'
       c.fillRect(x+a,y,6,7)
     }
   }
 })
 print(floor,city,0,2,-7.41,23,7)
 const side=group(floor,-7.36,2,0,pi/2)
 print(side,city,0,0,0,22,7)
 box(floor,'#e6d7c2',0,-.088,0,16,.16,18)
 for(let i=0;i<32;i++)box(floor,i%3?tan:'#dca772',0,-.042,-6.7+i*.46,14,.08,.456)
 box(floor,'#ffefd6',0,3.89,0,15,.18,17).castShadow=false
 for(const line of [group(floor,0,0,-6.65),group(floor,-6.65,0,0,pi/2)]){
   for(let i=-4;i<=4;i++)box(line,ink,i*1.65,1.9,0,.063,3.85,.1)
   for(const y of [.11,.89,3.31,3.73])box(line,ink,0,y,0,13.4,.059,.102)
   box(line,'#d8d3cc',0,.23,0,13.4,.46,.32)
 }
 const lit=new T.MeshBasicMaterial({color:'#fff8dd'})
 for(const x of [-5,-2,1,4]){
   for(let i=0;i<5;i++)box(floor,warm,x+i*.17,3.69,0,.076,.186,15)
   for(const z of [-4,0,4]){
     for(const s of [-1,1])cyl(floor,ink,x+.37,3.5,z+s*.8,.009,.49)
     box(floor,dark,x+.37,3.245,z,.134,.094,2.14)
     box(floor,lit,x+.37,3.196,z,.112,.012,2.08)
   }
 }
 // A folded blade following an arch from the soil to a tapered tip.
 const blade=loft([[0,.005,.004],[.18,.037,.009],[.36,.071,.015],[.49,.062,.012],[.61,.001,.001]],p=>{
   p.z+=p.y*p.y*.75-Math.abs(p.x)*.36
 },8)
 const potShape=new T.CylinderGeometry(.16,.117,.295,24)
 function plant(parent:T.Object3D,x:number,y:number,z:number,size:number){
   const pot=group(parent,x,y,z);pot.scale.setScalar(size)
   mesh(pot,potShape,'#f1e1c4',0,.148,0)
   cyl(pot,'#b27047',0,.034,0,.125,.065)
   cyl(pot,cream,0,.288,0,.169,.027)
   cyl(pot,'#3a2530',0,.302,0,.154,.012)
   for(let i=0;i<11;i++){
     const leaf=mesh(pot,blade,['#206456','#43966c','#8eb950'][i%3],0,.296,0,1,.98-.032*i,.86)
     leaf.rotation.set(-.28+.092*i,2.4*i,0,'YXZ')
   }
   shadow(pot,0,0,.61,.62)
 }
 const code=art(768,432,c=>{
   c.fillStyle='#13223b';c.fillRect(0,0,768,432)
   c.fillStyle='#273751';c.fillRect(0,0,768,32);c.fillRect(0,0,100,432)
   for(let i=0;i<3;i++){c.fillStyle=['#ff7d72','#ffcf72','#80eccf'][i];c.fillRect(14+19*i,13,10,10)}
   c.font='14px monospace';c.fillStyle='#c1d0e9';c.fillText('index.tsx',127,22)
   for(let i=0;i<21;i++){
     c.fillStyle='#6078a0';c.fillRect(11,53+i*17,44+i*7%31,6)
     let x=122+(i%5)*15
     for(let j=0;j<2+i%3;j++){
       const size=22+(i*j*45+17)%61
       c.fillStyle=['#68e7ea','#e996bd','#ffc784','#abadea'][(i+j)%4]
       c.fillRect(x,52+i*17,size,6);x+=size+9
     }
   }
   c.fillStyle='#f6f1e8';c.fillRect(480,54,265,340)
   c.fillStyle='#11636d';c.fillRect(492,68,240,146)
   c.fillStyle='#ffe7ae';c.beginPath();c.arc(635,143,54,0,pi*2);c.fill()
   for(let i=0;i<3;i++){c.fillStyle=['#5da5a0','#2d8085','#186370'][i];c.beginPath();c.moveTo(492,214);c.lineTo(537+i*70,123+i*22);c.lineTo(733,214);c.fill()}
   for(let i=0;i<4;i++){c.fillStyle=i?'#b6bab9':ink;c.fillRect(496,236+i*25,i?209:146,i?8:14)}
   c.fillStyle='#e88255';c.fillRect(496,348,92,28)
 })
 const chart=art(820,445,c=>{
   c.fillStyle='#163044';c.fillRect(0,0,820,445)
   c.font='bold 33px sans-serif';c.fillStyle=white;c.fillText('Sprint review',42,62)
   for(let i=0;i<3;i++){
     const color=['#57c7b8','#ffb277','#96bafa'][i]
     c.fillStyle=color;c.fillRect(38+255*i,102,230,6)
     for(let j=0;j<3-i%2;j++){
       c.fillStyle='#294661';c.fillRect(38+255*i,127+j*95,230,78)
       c.fillStyle=color;c.fillRect(51+255*i,142+j*95,65,10)
       c.fillStyle='#a4b8c8';c.fillRect(51+255*i,165+j*95,135+j*17,7)
     }
   }
 })
 const lounge=group(room)
 // The reverse angle looks across the lounge toward the elevator lobby.
 box(lounge,'#31565d',0,1.86,6.617,15,3.8,.165)
 for(let i=0;i<18;i++)box(lounge,tan,1.44+i*.097,1.872,6.464,.058,3.744,.112)
 box(lounge,ink,4.51,1.866,6.414,2.68,3.573,.202)
 if(roamStatus){
   const lift=group(lounge,0,0,6.46,pi)
   box(lift,ink,0,1.405,0,2.35,2.81,.16)
   for(const side of [-1,1]){
     box(lift,'#83959d',side*.502,1.22,.096,.99,2.44,.052)
     box(lift,metal,side*1.077,1.28,.122,.108,2.56,.116)
     box(lift,'#c2cfd0',side*.052,1.22,.127,.029,2.44,.01)
   }
   box(lift,metal,0,2.51,.125,2.24,.108,.12)
   box(lift,metal,0,.014,.115,2.27,.028,.23)
   const indicator=art(256,90,c=>{
     c.fillStyle='#112331';c.fillRect(0,0,256,90)
     c.fillStyle='#ffd493';c.font='bold 72px monospace';c.fillText('▲ 07',40,70)
   })
   print(lift,indicator,0,2.68,.09,.55,.19)
   box(lift,ink,1.32,1.19,.06,.14,.34,.07)
   for(const y of [1.125,1.25])oval(lift,y>1.2?lit:metal,1.32,y,.1,.072,.072,.018)
 }
 const view=group(lounge,4.51,1.866,6.296,pi)
 print(view,city,0,0,0,2.56,3.415)
 for(const x of [-.61,.61])box(view,ink,x,0,.02,.044,3.426,.05)
 shadow(lounge,3.48,5.55,4.3,1.64)
 for(const x of [2.2,4.76])for(const z of [5.28,5.88])cyl(lounge,ink,x,.082,z,.047,.164)
 box(lounge,teal,3.48,.235,5.581,2.98,.22,.846,true)
 for(const x of [2.54,3.48,4.42])box(lounge,'#298380',x,.423,5.52,.933,.192,.747,true)
 for(const x of [2.012,4.948])box(lounge,teal,x,.45,5.56,.17,.55,.82,true)
 box(lounge,teal,3.48,.644,5.91,2.98,.736,.286,true)
 for(const x of [2.48,4.48])box(lounge,gold,x,.695,5.618,.482,.443,.176,true).rotation.z=.15
 plant(lounge,1.554,0,5.48,1.73);plant(lounge,5.88,0,5.26,2.38)
 const glass=new T.MeshStandardMaterial({color:'#6ec9dc',transparent:true,opacity:.13,depthWrite:false,roughness:.12,metalness:.32})
 const backrest=loft([[-.25,0,0],[-.245,.14,.02],[-.21,.204,.037],[-.11,.22,.034],[.09,.24,.03],[.244,.225,.035],[.265,.18,.025],[.27,0,0]],p=>{
   p.z+=.11*p.y+.25*p.y*p.y-.86*p.x*p.x
 },24)
 const fabric=new T.MeshStandardMaterial({color:'#34485a',roughness:.92,map:art(256,256,c=>{
   c.fillStyle='#e1e6ed';c.fillRect(0,0,256,256)
   c.fillStyle='#798a9c'
   for(let i=0;i<256;i+=4){c.fillRect(0,i,256,1);c.fillRect(i,0,1,256)}
 })})
 function chair(parent:T.Object3D,x:number,z:number,yaw=0){
   const g=group(parent,x,0,z,yaw)
   shadow(g,0,0,1.29,.91)
   cyl(g,dark,0,.174,0,.054,.234)
   cyl(g,metal,0,.328,0,.033,.146)
   for(let i=0;i<5;i++){
     const leg=group(g,0,0,0,i*2*pi/5)
     box(leg,metal,0,.107,.156,.053,.041,.337,true).rotation.x=.115
     cyl(leg,dark,0,.044,.309,.044,.063).rotation.z=pi/2
   }
   box(g,dark,0,.39,0,.486,.072,.455,true)
   box(g,fabric,0,.453,0,.53,.09,.526,true)
   mesh(g,backrest,fabric,0,.755,.251)
   for(const side of [-1,1]){
     const u=side*.285
     m.line(g,metal,.018,[side*.11,.392,.07],[u,.42,.07],[u,.615,.07])
     box(g,dark,u,.633,0,.064,.044,.272,true)
     m.line(g,dark,.021,[0,.39,.115],[side*.06,.428,.28],[side*.096,.645,.282],[side*.196,.807,.224])
   }
   box(g,dark,0,.657,.275,.342,.091,.052,true)
   return g
 }
 const seats:T.Group[]=[]
 const keyGeometry=new T.BoxGeometry(.028,.009,.026)
 const keyMaterial=new T.MeshStandardMaterial({color:'#c3d2d9'})
 const keyboards:T.InstancedMesh[]=[]
 function keyboard(parent:T.Group){
   box(parent,ink,0,.81,-.599,.492,.024,.173,true)
   const keys=new T.InstancedMesh(keyGeometry,keyMaterial,60)
   const matrix=new T.Matrix4()
   for(let row=0;row<4;row++)for(let col=0;col<15;col++){
     keys.setMatrixAt(row*15+col,matrix.makeTranslation((col-7)*.032,.826,-.658+row*.032))
   }
   parent.add(keys);keyboards.push(keys)
   box(parent,cream,0,.826,-.531,.185,.01,.024)
   for(const sign of [-1,1])box(parent,'#7997a8',sign*.165,.826,-.531,.12,.009,.024)
 }
 function station(parent:T.Object3D,x:number,z:number,accent:string){
   const g=group(parent,x,0,z,roamStatus&&z===desks.mei.z?pi:0)
   seats.push(chair(g,0,0))
   shadow(g,0,-.86,2.22,1.5)
   box(g,tan,0,.759,-.84,1.78,.052,.851)
   box(g,'#925333',0,.725,-.84,1.73,.018,.805)
   box(g,ink,0,.673,-1.115,1.56,.09,.088)
   for(const s of [-1,1]){
     box(g,ink,s*.783,.36,-.85,.094,.72,.112)
     box(g,metal,s*.783,.59,-.85,.108,.25,.125)
     box(g,metal,s*.782,.038,-.85,.101,.055,.76)
   }
   box(g,'#374859',0,.792,-.762,1.02,.012,.58,true)
   box(g,metal,0,.804,-1.02,.33,.031,.21)
   box(g,dark,0,1.036,-1.076,.073,.486,.069)
   box(g,metal,0,1.217,-1.055,.63,.39,.085,true)
   box(g,ink,0,1.217,-1.009,.97,.574,.042)
   box(g,metal,0,.942,-.988,.962,.021,.006)
   box(g,'#83edd6',-.423,.942,-.984,.019,.005,.004)
   m.line(g,dark,.007,[.142,1.191,-1.092],[.134,.88,-1.154],[.028,.793,-1.191],[.015,.675,-1.276])
   const n=seats.length
   const display=!roamStatus||n===3?code:n===2?chart:art(768,432,c=>{
     c.fillStyle=n===6?'#122e3e':'#e6edf4';c.fillRect(0,0,768,432)
     c.fillStyle='#25324e';c.fillRect(0,0,768,62)
     c.fillStyle=white;c.font='bold 28px sans-serif'
     c.fillText(n===1?'Design library':n===4?'Team calendar':'Latency   /   24h',28,42)
     if(n===1){
       for(let i=0;i<3;i++){
         const x=43+i*241
         c.fillStyle=white;c.fillRect(x,90,202,306)
         c.fillStyle=['#eb9770','#208b87','#7666be'][i];c.fillRect(x+10,102,182,148)
         c.fillStyle='#31445d';c.fillRect(x+14,270,112,14);c.fillRect(x+14,302,167,6)
         c.fillStyle='#f3b450';c.fillRect(x+14,340,92,32)
       }
     }else if(n===4){
       for(let i=0;i<35;i++){
         c.fillStyle=i%6===1?'#87d3cd':i%4===1?'#ffc593':white
         c.fillRect(21+i%7*104,81+Math.floor(i/7)*68,98,62)
         c.fillStyle='#304159';c.font='18px sans-serif';c.fillText(String(i%31+1),29+i%7*104,106+Math.floor(i/7)*68)
       }
     }else{
       for(let i=0;i<43;i++){
         const h=120+43*Math.sin(i*.6)+i%7*21
         c.fillStyle=h>219?'#ffb168':'#61d6c7';c.fillRect(24+i*17,385-h,12,h)
       }
     }
   })
   print(g,display,0,1.22,-.986,.934,.526)
   keyboard(g)
   box(g,dark,.362,.853,-.615,.01,.009,.039,true)
   oval(g,metal,.362,.828,-.592,.08,.052,.128)
   mug(g,.612,.788,-.741,accent)
   plant(g,x>2?.655:-.655,.786,-1.014,x>2?.44:.49)
   for(let i=0;i<(x>2?1:2);i++){
     const notebook=group(g,-.668,.807+i*.045,-.596,i?.12:-.045)
     box(notebook,cream,0,0,0,.236,.038,.278)
     box(notebook,i?teal:accent,0,.02,0,.244,.006,.286)
     box(notebook,ink,.084,.024,0,.012,.004,.286)
   }
   for(let i=0;i<2;i++)box(g,i?gold:'#ff937a',.294+i*.101,.956,-.976,.083,.086,.005).rotation.z=i?.1:-.15
 }
 for(const s of [-1,1]){
   box(room,'#526175',s*2.935,.007,1.2,3.87,.014,3.63)
   for(const x of [1.96,3.765])station(room,x*s,1.72,s>0?'#f78155':'#6dc2b3')
   for(const x of [1.98,3.77])box(room,'#60868b',x*s,1.014,.412,1.781,.55,.042)
   plant(room,5.68*s,0,1.6,1.62)
   plant(room,1.34*s,0,-.28,1.3)
 }
 // Glazed meeting nook at the far end of the aisle.
 box(room,teal,-2.58,1.72,-5.6,5.36,3.48,.16)
 for(let i=0;i<17;i++)box(room,tan,-5.16+i*.072,1.71,-5.49,.038,3.42,.091)
 box(room,dark,-2.35,1.86,-5.42,2.74,1.58,.093)
 print(room,chart,-2.35,1.86,-5.37,2.68,1.476)
 box(room,tan,-2.44,.743,-3.25,2.78,.092,1.115,true)
 for(const x of [-3.36,-1.52])cyl(room,dark,x,.348,-3.25,.145,.701)
 for(const x of [-3.15,-1.84])for(const s of [-1,1]){
   chair(room,x,-3.25+s*.896,s===1?0:pi)
   mug(room,x+.29,.793,-3.25+s*.354,s===1?teal:cream)
   const notes=group(room,x,.81,-3.25+s*.321,.12*s)
   box(notes,cream,0,0,0,.345,.024,.248)
   box(notes,ink,.112,.018,0,.012,.012,.195).rotation.y=.17
 }
 for(const x of [-5.34,-3.75,-2.16,-.57])box(room,ink,x,1.82,-1.61,.055,3.64,.064)
 box(room,glass,-2.955,1.82,-1.61,4.77,3.64,.036)
 for(const y of [1.01,1.108,3.09])box(room,y>3?dark:cream,-2.955,y,-1.61,4.77,.028,.043)
 plant(room,-.566,0,-4.86,1.52)
 // Coffee bar, slatted wood and open shelving.
 box(room,'#246167',6.01,1.9,0,.16,3.8,14.04)
 for(let i=0;i<16;i++)box(room,tan,5.88,1.88,1.8+i*.098,.088,3.76,.056)
 box(room,warm,5.616,.45,-3.42,.771,.9,4.77)
 box(room,cream,5.584,.914,-3.42,.877,.078,4.85)
 for(let j=0;j<24;j++)box(room,tan,5.207,.459,-5.63+j*.19,.04,.838,.072)
 for(const y of [1.694,2.19]){
   box(room,tan,5.733,y,-3.443,.46,.06,4.24)
   for(const i of [0,1,2,6,8,9,13,14,15,16]){
     const jar=group(room,5.718,y+.03,-5.21+i*.232)
     const h=.142+.042*(i%3)
     cyl(jar,[cream,teal,'#a65734'][i%3],0,h/2,0,.075,h)
     cyl(jar,tan,0,h+.01,0,.077,.022)
     box(jar,white,-.074,h*.55,0,.004,.054,.065)
   }
 }
 plant(room,5.63,.964,-5.12,.76)
 const brewer=group(room,5.52,.953,-3.26,-pi/2)
 box(brewer,ink,0,.035,0,.76,.07,.52,true)
 box(brewer,teal,0,.26,-.125,.752,.445,.243,true)
 box(brewer,metal,0,.42,.029,.776,.188,.432,true)
 box(brewer,ink,0,.42,.247,.687,.117,.018,true)
 box(brewer,metal,0,.078,.129,.673,.018,.216)
 for(const side of [-1,1]){
   const x=side*.155
   cyl(brewer,metal,x,.303,.135,.061,.066)
   cyl(brewer,dark,x,.265,.135,.019,.035)
   box(brewer,dark,x+side*.077,.292,.206,.04,.032,.19,true).rotation.y=side*.79
   cyl(brewer,cream,x,.423,.261,.038,.013).rotation.x=pi/2
   mug(brewer,x,.087,.132,white).rotation.y=side<0?pi:0
 }
 box(brewer,'#98f7dc',0,.42,.258,.105,.034,.006)
 plant(room,5.609,.953,-1.56,1.04)
 for(const z of [-4.8,-2.1]){
   cyl(room,dark,4.724,2.981,z,.014,1.61)
   mesh(room,new T.CylinderGeometry(.098,.257,.237,24),gold,4.724,2.176,z)
   cyl(room,lit,4.724,2.051,z,.228,.016)
 }
 plant(room,2.25,0,-5.9,1.76)
 const doors=[-1,1].map(s=>{
   box(entry,metal,s*2.53,1.78,5.63,2.56,3.62,.166)
   const door=group(entry,s*.64,0,5.62)
   box(door,'#496472',0,1.7,0,1.278,3.45,.12)
   box(door,tan,-s*.594,1.71,.07,.043,3.42,.014)
   return door
 })
 // Carry the room's original window, prints and blue wall into the matching reverse shot.
 station(home,1.96,1.72,'#f87140')
 if(roamStatus)station(room,desks.mei.x,desks.mei.z,'#9373c6')
 box(home,'#48647f',2.87,1.93,-.48,18,3.9,.125)
 box(home,'#394f6b',5.46,1.93,2.2,.131,3.9,5.6)
 box(home,warm,3.66,1.72,-.376,1.93,1.82,.145)
 print(home,city,3.66,1.72,-.296,1.8,1.66)
 box(home,tan,3.66,1.72,-.27,.048,1.67,.06)
 for(const s of [-1,1])for(let j=0;j<4;j++)box(home,'#cd5940',3.66+s*(.81+j*.061),1.686,-.21,.102,1.99,.115,true)
 const loader=new T.TextureLoader()
 for(const [i,name] of ['portrait','portrait-wink','portrait-witch'].entries()){
   const x=.51+i*.712,h=i?.65:.908
   box(home,dark,x,1.808,-.319,.669,h+.059,.076)
   const tex=loader.load('/time-skip/'+name+'-3.webp')
   tex.colorSpace=T.SRGBColorSpace
   print(home,tex,x,1.808,-.277,.61,h)
 }
 m.line(home,dark,.012,...Array.from({length:17},(_,i):XYZ=>[-.86+i*.337,2.855-.34*Math.sin(i*pi/16),-.19]))
 for(let i=0;i<17;i++){
   const x=-.86+i*.337
   oval(home,lit,x,2.812-.34*Math.sin(i*pi/16),-.19,.064,.093,.064)
 }
 plant(home,.38,0,.39,1.92)
 box(home,tan,3.86,.25,1.35,1.83,.5,2.87)
 box(home,'#536f9d',3.86,.579,1.35,1.865,.227,2.88,true)
 for(let i=0;i<10;i++)box(home,'#7395be',3.86,.695,.817+i*.198,1.846,.008,.02)
 box(home,'#9ec0db',3.86,.711,.671,1.849,.045,.185,true)
 box(home,cream,3.86,.753,.35,1.25,.21,.61,true)
 const door=group(hall,3.125,0,1.77,-pi/2)
 // Leave the doorway open so Vian can cross the threshold.
 for(const [z,w] of [[-1.12,4.5],[6.71,8.6]]){
   box(hall,'#415b76',3.32,1.8,z,.12,3.66,w)
   box(hall,'#713f33',3.26,.107,z,.05,.214,w)
 }
 box(hall,'#415b76',3.32,3.08,1.77,.12,.99,1.31)
 for(const s of [-1,1])box(door,warm,s*.703,1.34,0,.095,2.68,.34)
 box(door,warm,0,2.65,0,1.49,.08,.34)
 box(door,lit,0,1.5,-1.68,6,3.5,.031)
 box(door,tan,0,-.035,-.88,3,.06,1.84)
 const swing=group(door,.655,0,.11)
 swing.scale.x=-1
 box(swing,tan,.655,1.304,0,1.31,2.61,.062)
 for(const y of [.74,1.91])box(swing,'#b77046',.655,y,.033,1.02,.918,.016)
 oval(swing,gold,1.19,1.17,.093,.098,.098,.11)
 const cat=group(hall)
 oval(cat,cream,0,.201,0,.535,.35,.302)
 const head=group(cat,.221,.326,0)
 oval(head,cream,0,0,0,.316,.306,.303)
 oval(head,'#bd7062',.162,-.014,0,.021,.022,.032)
 const paws=[]
 for(const s of [-1,1]){
   mesh(head,new T.ConeGeometry(.078,.152,12),s>0?cream:tan,.029,.144,.093*s)
   mesh(head,new T.ConeGeometry(.041,.098,12),'#e3a28d',.058,.145,.093*s)
   oval(head,dark,.13,.018,.081*s,.04,.046,.033)
   oval(head,white,.147,.026,.082*s,.009,.011,.009)
   oval(head,cream,.135,-.035,.032*s,.062,.06,.078)
   for(const d of [-1,1])m.line(head,cream,.0017,[.15,-.033,.057*s],[.146,-.035+.018*d,.182*s])
   for(const k of [-1,1])paws.push(oval(cat,cream,.154*k,.089,.096*s,.114,.173,.092))
 }
 const tail=group(cat,-.2,.205,0)
 m.line(tail,tan,.042,[0,0,0],[-.19,.083,0],[-.283,.334,0],[-.199,.431,0])
 shadow(cat,0,0,.91,.54)
 const people=[0,1,2,3,4].map(m.person)
 const [vian,ben,lia,adi,sari]=people
 let avatar:Awaited<ReturnType<typeof loadWise>>|undefined,disposed=false,refresh=false
 if(wisePreview||roamStatus)import('./wisePreview').then(m=>m.loadWise(duoPreview||!!roamStatus,!!roamStatus)).then(actor=>{
   if(disposed)return actor.dispose()
   if(actor.alexandrina){
     const tray=group(actor.alexandrina,0,1.112,.355)
     cyl(tray,gold,0,0,0,.237,.025)
     cyl(tray,ink,0,.012,0,.226,.01)
     for(const side of [-1,1]){
       cyl(tray,cream,.091*side,.021,0,.078,.009)
       mug(tray,.091*side,.025,0,side>0?teal:white).rotation.y=side>0?0:pi
     }
   }
   avatar=actor;office.add(actor.scene);refresh=true;roamStatus?.("ready",actor.present)
 }).catch(error=>{console.error(error);if(!disposed)roamStatus?.("error")})
 // Same spot on the rug as the start of the pickup, clear of the chair base.
 const bag=vian.pack.clone()
 bag.position.set(-.79,.329,1);bag.rotation.y=pi/2
 bedroom.add(bag)
 const bagShadow=shadow(bedroom,-.79,1,.61,.79,.051)
 const to=new T.Vector3()
 function shot(aspect:number,from:XYZ,target:XYZ,fov:number){
   camera.aspect=aspect
   camera.fov=2*Math.atan(Math.tan(fov*pi/360)*1.28*Math.max(1,Math.min(vian.root.parent===office?2.12:1.67,1.42/aspect)))*180/pi
   camera.position.set(...from);to.set(...target)
   if(aspect<1)to.y-=.195
   camera.lookAt(to);camera.updateProjectionMatrix()
 }
 function place(person:typeof vian,x:number,z:number,yaw:number){
   person.root.position.set(x,0,z);person.root.rotation.y=yaw
 }
 const orbit=new T.CatmullRomCurve3([
   new T.Vector3(.19,1.649,3.02),new T.Vector3(.098,1.91,1.58),
   new T.Vector3(.756,2.198,.46),new T.Vector3(1.89,2.055,.182),new T.Vector3(2.65,1.537,.326)
 ])
 let reflections:T.WebGLRenderTarget|undefined
 let inside=false,leaving:ReturnType<typeof departure>|undefined
 function render(renderer:T.WebGLRenderer,t:number,aspect:number,speaker?:'vian'|'senior',idle=0,speaking=false,player?:ReturnType<typeof officeWalk>['player']){
   function pulse(start:number,end:number,ramp=(end-start)*.44){
     return smooth(t,start,start+ramp)*(1-smooth(t,end-ramp,end))
   }
   if(t>=56){
     if(!leaving){
       leaving=departure(m,office)
       const studio=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer)
       reflections=pmrem.fromScene(studio,.05)
       studio.dispose();pmrem.dispose()
       office.environment=reflections.texture
       camera.far=28
       office.add(sun.target)
       sun.shadow.normalBias=.003;sun.shadow.bias=-.00008;sun.shadow.radius=4
       entry.visible=lounge.visible=home.visible=false
       for(const p of people)p.root.visible=false
       m.shirt.color.set('#245978')
       fill.color.set('#acbde5');fill.intensity=.69
       ambient.color.set('#bccde9');ambient.groundColor.set('#ffad87')
       sun.color.set('#ffcc99')
     }
     const indoors=t>=67
     room.visible=floor.visible=!indoors
     const day=t>=100,night=day?smooth(t,125,145):smooth(t,93,97.8)
     ambient.groundColor.set(day?'#ffeddb':'#ffad87')
     office.environmentIntensity=indoors?.28-.22*night:.32
     ambient.intensity=day?1.19-.93*night:indoors?.78-.64*night:.96
     fill.intensity=day?.6-.38*night:.37-.29*night
     sun.intensity=indoors?(day?4.4:3.15)*(1-night):2.05*(1-smooth(t,60,62.5))
     sun.color.set(day?'#fff3d6':'#ffcc99')
     const span=indoors?4:9
     Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span})
     sun.shadow.camera.updateProjectionMatrix()
     sun.target.position.set(0,1,indoors?-3:4)
     sun.position.set(indoors?5.6:-9,indoors?4.05:9,indoors?-10:-3).add(sun.target.position)
     leaving.pose(t-56,camera,aspect,night,day)
     // The first-person camera uses native MSAA and physical shadows, without the pixel-era screen filter.
     renderer.render(office,camera)
     return
   }
   const step=t<10.5
   if(!inside){
     work.depart();hall.visible=true;bag.visible=bagShadow.visible=false
     for(const actor of people)office.add(actor.root)
     vian.chibi=false
     hall.add(vian.root)
     inside=true
   }
   if(step){
     // Pause beside the cat before heading for the door.
     const pet=pulse(5.02,6.44,.38)
     const pickup=T.MathUtils.clamp((t-6.1)/1.15,0,1)
     bagShadow.visible=pickup<.45
     const leaving=t>=9
     const walk=leaving?gait((t-9)/1.53,4,.51):gait((t-6.97)/1.85,7,3.38/6)
     const x=leaving?2.56+walk.travel*1.53:-.82+walk.travel*3.38,move=smooth(t,5,10.5)
     place(vian,x,1.532,pi/2)
     vian.act(t,'walk',{walk,pet,pickup,turn:-.39*pulse(5.41,7.46)+.21*pulse(8.38,9.99),reach:pulse(8.12,9.56,.47)})
     swing.rotation.y=-1.5*smooth(t,8.77,9.75)
     const follow=smooth(t,6.7,10.36)
     cat.position.set(-.579+2.44*follow,.037+.032*Math.abs(Math.sin(12*pi*follow)),1.84+.27*follow)
     head.rotation.z=.23*pet
     head.position.y=.326+.024*pet*Math.sin(t*12)
     tail.rotation.x=Math.sin(t*4)*.36
     paws.forEach((leg,i)=>leg.position.x=(i%2?1:-1)*.152+Math.sin(follow*12*pi)*.076*(i===1||i===2?-1:1))
     shot(aspect,[x-1.31+.99*(1-smooth(t,6,8))-1.02*move-.71*smooth(t,9,10.5),1.39-.09*move,3.89-1.66*move],[x+.21,.98-.22*(1-smooth(t,6,8)),1.65],53)
     renderer.render(bedroom,camera)
     return
   }
   if(vian.root.parent!==office)office.add(vian.root)
   const arrival=t<17,meeting=t>=29&&t<35,coffee=t>=35&&t<41
   const remote=t>=43.6&&t<46.2||t>=49&&t<51.6
   if(remote&&cat.parent!==home)home.add(cat)
   if(remote){
     cat.position.set(3.46,.692,1.361)
     cat.rotation.y=-2.17
     tail.rotation.x=.45*Math.sin(t*2)
   }
   room.visible=!remote;entry.visible=arrival;lounge.visible=!arrival;home.visible=remote
   m.shirt.color.set(remote?'#955038':'#245978')
   sun.color.set(remote?'#ffb370':'#ffe6ca')
   ambient.color.set(remote?'#ffdeb5':'#fffaf5')
   for(const p of people){p.chibi=exploreOffice;p.root.visible=!remote||p===vian}
   const pivot=wisePreview?0:smooth(t,21.58,23.88)*(1-smooth(t,29,30))
   for(let i=2;i<=3;i++){
     const seat=seats[i],side=i===2?1:-1
     seat.position.set(side*.294*pivot,0,.119*pivot)
     seat.rotation.y=-side*.61*pivot
   }
   if(!meeting&&!remote){
     place(adi,-3.765,1.72,pi);adi.act(t,'desk')
     if(!arrival){
       place(ben,-1.96,1.72,pi);ben.act(t,'desk')
       const aisle=(t-10.5)%30
       const walk=gait((aisle%15)/14,19,10.4/18)
       const turn=smooth(aisle,14,15)-smooth(aisle,29,30)
       place(sari,-.39,-5.38+(aisle<15?walk.travel:1-walk.travel)*10.4,pi*turn)
       sari.act(t,'walk',{walk})
     }
   }
   function desk(actor:typeof vian,x:number,i:number,speak:number,nod:number){
     const seat=seats[i]
     place(actor,x+seat.position.x,1.72+seat.position.z,pi+seat.rotation.y)
     actor.act(t,'desk',{turn:seat.rotation.y*1.47,listen:pivot,speak,nod})
   }
   if(!meeting&&!coffee){
     if(!arrival)desk(vian,1.96,2,pulse(23.21,25.58)+pulse(28.06,29),pulse(26.72,27.34))
     if(!remote)desk(lia,3.765,3,pulse(25.51,28.12),pulse(24.57,25.24))
   }
   if(arrival){
     sari.root.visible=false
     const open=smooth(t,10.6,12.41),walk=gait((t-11.84)/4.97,9,Math.hypot(.71,4.412)/8)
     doors.forEach((o,i)=>o.position.x=(i?1:-1)*(.64+1.34*open))
     const z=6.451-4.412*walk.travel
     place(vian,.71*walk.travel,z,pi-Math.atan2(.71,4.412))
     if(player){
       const {x,z,yaw,distance,walking}=player
       place(vian,x,z,yaw)
       vian.act(t+idle,'walk',{walk:walking?gait(.5+distance%.96/3.84,8,.48):undefined})
       place(ben,-.668,1.059,.39)
       ben.act(t+idle,'idle',{turn:.2})
       entry.visible=false
       shot(aspect,[x,3.54,z+3.08],[x,.92,z-.83],53)
     }else if(speaker){
       place(ben,-.52,1.22,.22)
       place(vian,.5,2.31,pi+.12)
       vian.act(t+idle,'walk',{turn:1.02,speak:Number(speaking&&speaker==='vian')})
       ben.act(t+idle,'idle',{turn:.17,speak:Number(speaking&&speaker==='senior')})
       const distance=Math.max(2.65,2.09/aspect)
       shot(aspect,[-.73*distance,1.49,1.78+.68*distance],[0,aspect<1?.87:1.13,1.78],39)
     }else{
       vian.act(t,'walk',{walk,turn:.83*pulse(13.6,16.7,1.1)-.48*smooth(t,16.2,17),nod:pulse(14.82,15.51)})
       place(ben,-.668,1.059,.27)
       ben.act(t,'idle',{turn:.69*smooth(t,13,16.87),wave:pulse(13.64,16.65,.69),speak:pulse(14,15.11)})
       const dolly=smooth(t,10.5,17)
       shot(aspect,[-.29-.53*dolly,1.586-.135*dolly,z+2.38+.24*dolly],[.09,1.134,z-1.207],49)
     }
   }else if(t<29){
     const arc=smooth(t,19.35,25.39),push=smooth(t,17,29)
     const eye=orbit.getPoint(arc)
     shot(aspect,[eye.x+.23*push,eye.y,eye.z-.09*push],[2.09+.77*arc,1.039+.092*arc,1.318+.422*arc],48+(aspect<1?10:-4)*arc)
   }else if(meeting){
     const p=smooth(t,29,35)
     place(vian,-3.15,-2.354,pi)
     place(lia,-1.84,-2.354,pi)
     place(ben,-1.84,-4.146,0)
     place(sari,-3.15,-4.146,0)
     place(adi,-.768,-3.483,-pi/2)
     vian.act(t,'meet',{turn:-.58,listen:1,speak:pulse(32.1,34.86),nod:pulse(31.23,31.88)})
     lia.act(t,'meet',{turn:.86*smooth(t,31.64,32.61),listen:1})
     ben.act(t,'meet',{turn:-.56,listen:1,speak:pulse(29,32.09),nod:pulse(33.32,33.94)})
     sari.act(t,'meet',{turn:.85*(1-smooth(t,31.7,32.7)),listen:1})
     adi.act(t,'idle',{turn:.43-.91*smooth(t,31.8,32.8),nod:pulse(30.82,31.5)})
     shot(aspect,[-4.841+.501*p,1.901-.11*p,-1.869],[-2.215,1.14,-3.766],51)
   }else if(coffee){
     const p=smooth(t,35,41)
     place(vian,3.67,-2.88,.91);place(ben,4.796,-2.58,-1.36)
     vian.act(t,'coffee',{turn:.398,speak:pulse(35,37.87),nod:pulse(39.38,40.08)})
     ben.act(t,'coffee',{turn:-.46,speak:pulse(37.87,40.95),nod:pulse(36.88,37.48)})
     shot(aspect,[3.19+.46*p,1.61-.063*p,aspect<1?-.39:-.72],[4.26,1.334,-2.71],42)
   }else{
     const p=smooth(t,41,56)
     shot(aspect,[1.042+.418*p,1.603+.17*p,3.517],[2.231,1.115,1.231],48)
   }
   if(roamStatus&&avatar&&player){
     refresh=false
     for(const actor of people)actor.root.visible=false
     for(const id of avatar.present)if(hasDialogue(id))seats[desks[id].index].position.z=player.npcs[id].chair
     seats[2].position.z=speaker&&!player.guest ? .33:player.npcs.bronya.chair
     seats[2].rotation.y=speaker&&!player.guest?1.77:0
     camera.aspect=aspect
     if(player.guest){
       const {x,z}=colleagues[player.guest]
       camera.position.set(x-.56,1.55,z+2.62)
       to.set(x-(aspect<1?.59:.12),aspect<1?.73:1.07,z)
       camera.fov=aspect<1?2*Math.atan(.46/aspect)*180/pi:54
     }else if(speaker){
       camera.position.set(1.39,1.5,4.78)
       to.set(aspect<1?1.35:1.92,aspect<1?.68:1.03,2)
       camera.fov=aspect<1?2*Math.atan(.412/aspect)*180/pi:53
     }else{
       const {x,z,orbit}=player
       const dx=Math.sin(orbit),dz=Math.cos(orbit)
       const wallX=((dx>0?5.64:-5.64)-x)/(dx||.00001)
       const wallZ=((dz>0?6.23:-5.18)-z)/(dz||.00001)
       const behind=smooth(-dz,0,.7)*smooth(z,0,1)*smooth(Math.abs(x),.4,1.6)
       const radius=Math.min(3.12,dx?wallX:10,dz?wallZ:10,3.12-1.22*behind)
       lounge.visible=z<2.82||dz<.26
       camera.position.set(x+dx*radius,2.45+.52*(1-smooth(radius,1,2.1)),z+dz*radius)
       // Share portrait framing with nearby colleagues without changing the walking direction.
       let offset=0,weight=0
       if(aspect<1){
         for(const id of ['bronya' as const,...avatar.present]){
           if(id!=='bronya'&&!hasDialogue(id))continue
           const npc=player.npcs[id],rx=npc.x-x,rz=npc.z-z
           const w=1-smooth(Math.hypot(rx,rz),1.65,1.99)
           offset+=(rx*dz-rz*dx)*w
           weight+=w
         }
         offset=.47*offset/Math.max(1,weight)
       }
       to.set(x-dx*.38+offset*dz,.86,z-dz*.38-offset*dx)
       camera.fov=(aspect<1?76:60)+10*(1-smooth(radius,1.45,3))
     }
     camera.lookAt(to);camera.updateProjectionMatrix()
     avatar.roam(camera,player,idle,speaker,speaking)
     renderer.render(office,camera)
     return
   }
   if(avatar&&t>=17&&t<25){
     refresh=false
     vian.root.visible=false
     sari.root.visible=false
     const time=(t-17)*previewSeconds/8
     avatar.pose(time)
     seats[2].position.z=.43
     seats[2].rotation.y=duoPreview?-pi/2:pi/2
     seats[2].scale.y=.86
     camera.aspect=aspect
     camera.fov=time<4?51:62-11*smooth(time,4.6,6.3)
     if(duoPreview){
       lia.root.visible=false
       const age=time-4
       seats[3].position.z=.35-.49*smooth(age,1.52,2.4)+.49*smooth(time,10,10.94)
       seats[3].rotation.y=1.24*smooth(time,10.29,11.23)
       if(time<4){
         camera.position.set(-.22,1.33,2.51-time*.89)
         to.set(0,.87,5.145-time*.89)
         camera.fov=55
       }else if(time<7.5){
         camera.position.set(2.98,1.94,.48)
         to.set(3.04,1.03-.12*smooth(age,.2,1.5),1.94)
         camera.fov=79
       }else if(time<10){
         camera.position.set(2.96,1.4,.99)
         to.set(3.76,1.052,1.36)
         camera.fov=51
       }else if(time<11.15||time>23.28){
         camera.position.set(3.0,1.68,.50)
         to.set(3.03,1.04,2)
         camera.fov=74
       }else if(time<13.68||time>=16.68&&time<19.85){
         camera.position.set(2.74,1.24,1.53)
         to.set(3.74,1.064,2.04)
         camera.fov=43
       }else{
         camera.position.set(2.98,1.24,1.56)
         to.set(1.98,1.08,2.15)
         camera.fov=43
       }
       if(aspect<1){
         // Fit both chairs in portrait without moving through the desk screens.
         const span=time<4?1.94:time<7.5?3.85:time<10?1.11:time<11.15||time>23.28?3.15:.66
         camera.fov=Math.max(camera.fov,2*Math.atan(span/(2*aspect*camera.position.distanceTo(to)))*180/pi)
       }
     }else if(time<4){
       const z=5.24-time*.96
       camera.position.set(-.71,1.39,z-2.6)
       to.set(.22,.86,z)
     }else{
       camera.position.set(.16,1.43,3.59)
       to.set(1.83,.86-.16*smooth(time,4.4,6),2.15)
     }
     camera.lookAt(to);camera.updateProjectionMatrix()
     renderer.render(office,camera)
     return
   }
   lens.render(renderer,office,camera,.8,0)
 }
 let captured=0
 const cuts=[5,17,29,35,41,43.6,46.2,49,51.6,120,125,130,135,140,145,150]
 function transition(renderer:T.WebGLRenderer,t:number){
   if(wisePreview&&t>=17&&t<25)return
   for(const cut of cuts){
     const age=t-cut
     if(age>=-.18&&age<0){
       work.capture(renderer)
       captured=cut
     }else if(captured===cut&&age>=0&&age<.45){
       work.blend(renderer,camera,age,cut>41?.26:.45)
     }
   }
 }
 return {morning,render,transition,get dirty(){return refresh||leaving?.dirty},dispose(){
   disposed=true;avatar?.dispose()
   keyboards.forEach(keys=>keys.dispose());keyGeometry.dispose();keyMaterial.dispose()
   reflections?.dispose();leaving?.dispose()
   bedroom.remove(hall,bag,bagShadow)
   sun.shadow.dispose();lens.dispose()
   for(const world of [hall,office])world.traverse(o=>{
     if(o instanceof T.Mesh)o.material.dispose()
   })
   m.dispose()
 }}
}
