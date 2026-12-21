import * as T from 'three'
import type {RoomTime} from './timeLapse'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type {Stage} from './FirstDay'

function drawScreen(c:CanvasRenderingContext2D,stage:Stage,en:boolean,paid=false){
 const rect=(x:number,y:number,w:number,h:number,color:string,r=0)=>{
   c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function text(label:string,x:number,y:number,size:number,color='#fff5ea'){
   c.fillStyle=color;c.font='bold '+size+'px "Space Grotesk",sans-serif';c.fillText(label,x,y)
 }
 const blue='#202344',pink='#ff8171',yellow='#ffcf80',mint='#73f6d5'
 rect(0,0,960,560,blue)
 for(let i=0;i<3;i++)rect(29+28*i,31,16,16,[pink,yellow,mint][i],8)
 if(stage==='morning'||stage==='enter'){
   const grad=c.createLinearGradient(0,0,0,560)
   grad.addColorStop(0,'#4e90c6');grad.addColorStop(1,'#f99b71')
   c.fillStyle=grad;c.fillRect(0,0,960,560)
   rect(683,87,158,158,'#ffe6a1',79)
   for(let j=0;j<3;j++)for(let i=0;i<60;i++){
     const y=315+j*60+Math.sin(i*.22+j*4)*42+Math.cos(i*.18)*25
     rect(i*16,y,16,560-y,['#695893','#3c4975','#212947'][j])
   }
   text('08.00',72,213,124)
   text(en?'FIRST DAY':'HARI PERTAMA',80,275,36)
 }else if(stage==='call'){
   text(en?'Team room':'Ruang tim',149,53,35)
   text(en?'LIVE':'AKTIF',785,53,30,mint)
   for(let i=0;i<2;i++){
     const x=248+464*i
     rect(x-213,83,426,384,i?'#605399':'#368c9b',18)
     rect(x-123,350,246,115,i?'#2d3456':'#ed9950',45)
     rect(x-106,130,212,220,'#282035',57)
     rect(x-91,183,182,183,i?'#ffc595':'#d9956e',52)
     rect(x-97,153,134,56,'#282035',16)
     for(const dir of [-1,1]){
       rect(x+dir*40-8,249,16,26,'#261935',6)
       if(!i){c.strokeStyle=blue;c.lineWidth=7;c.strokeRect(x+dir*42-37,233,74,55)}
     }
     rect(x-19,309,38,11,'#873641',6)
     rect(x-200,402,156,53,'#171335dd',12)
     text(i?'Vian':'Senior',x-185,440,31)
   }
   for(let i=0;i<3;i++)rect(344+i*98,484,66,58,i===2?pink:'#575b8c',25)
 }else if(stage==='pay'){
   text(en?'Account activity':'Riwayat transaksi',148,55,36)
   for(const i of [0,1]){
     const y=100+i*214,done=!i||paid
     rect(44,y,872,190,'#32365b',24)
     rect(84,y+54,82,82,done?mint:yellow,41)
     text(i?'−':'+',102,y+114,60,blue)
     text(i?(en?'Tuition':'Biaya kuliah'):(en?'Salary':'Gaji'),205,y+87,50)
     text(i?(paid?(en?'Paid':'Lunas'):(en?'Processing…':'Diproses…')):(en?'Received':'Diterima'),208,y+142,34,done?mint:yellow)
   }
 }else if(stage==='class'){
   rect(30,84,900,446,'#225759',8)
   text(en?'Data Structures':'Struktur Data',91,210,72)
   text('A',130,380,52);text('B',439,380,52);text('C',740,380,52)
   text('→',244,380,72,mint);text('→',558,380,72,mint)
 }else{
   // The same project goes from a single component to a finished landscape.
   const full=stage==='2022'
   text(full?(en?'Mountain sunrise':'Pagi di pegunungan'):'App.jsx',145,56,34)
   text(stage,803,56,33,mint)
   function landscape(x:number,y:number,w:number,h:number){
     c.save()
     c.beginPath();c.roundRect(x,y,w,h,12);c.clip()
     const sky=c.createLinearGradient(0,y,0,y+h)
     sky.addColorStop(0,'#5655a2');sky.addColorStop(.62,'#ffa077');sky.addColorStop(1,'#ffe2a1')
     c.fillStyle=sky;c.fillRect(x,y,w,h)
     const r=Math.min(w,h)*.15
     rect(x+w*.66-r,y+h*.37-r,r*2,r*2,'#fff2b8',r)
     for(let j=0;j<3;j++){
       c.beginPath();c.moveTo(x,y+h)
       const n=full?160:26
       for(let k=0;k<=n;k++){
         const a=k/n
         c.lineTo(x+a*w,y+h*(.48+.165*j+.08*Math.sin(a*7+j*3)+.033*Math.sin(a*31+j)))
       }
       c.lineTo(x+w,y+h);c.fillStyle=['#955486','#564376','#232849'][j];c.fill()
     }
     if(full)for(let k=0;k<51;k++){
       const a=x+k*w/50,b=h*(.05+.28*(k*13%19)/19)*Math.abs(k-25)/25
       c.beginPath();c.moveTo(a-16,y+h);c.lineTo(a,y+h-b);c.lineTo(a+16,y+h);c.fill()
     }
     c.restore()
   }
   if(full)landscape(24,86,912,450)
   else{
     const lines=['<Halaman>','  <Gambar />','  <Judul />','  <Isi />','</Halaman>']
     c.font='bold 40px monospace'
     lines.forEach((line,i)=>{c.fillStyle=[pink,mint,yellow][i%3];c.fillText(line,44,179+68*i)})
     rect(480,96,440,413,'#fff4db',18)
     landscape(508,123,384,214)
     for(let i=0;i<3;i++)rect(508,367+i*42,i===2?206:337,18,i?'#cec7da':blue,6)
   }
 }
}

export function workDesk(scene:T.Scene,hero:T.Group,voxelProps:T.Group,interior:T.Group,lid:T.Group){
 const model=new T.Group()
 scene.add(model)
 const screen=document.createElement('canvas')
 screen.width=960;screen.height=560
 const texture=new T.CanvasTexture(screen)
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 const panel=new T.Mesh(new T.PlaneGeometry(.93,.55),new T.MeshBasicMaterial({map:texture}))
 panel.rotation.y=Math.PI/2;panel.position.set(.054,.33,0);lid.add(panel)
 // The same horizontal cut reveals the upgraded meshes as it retires the voxel ones.
 const above=new T.Plane(new T.Vector3(0,1,0)),below=above.clone().negate()
 const original=new Map<T.Material,T.Material>()
 for(const group of [hero,voxelProps])group.traverse(obj=>{
   if(!(obj instanceof T.Mesh))return
   if(!original.has(obj.material)){
     const copy=obj.material.clone()
     copy.clippingPlanes=[above];copy.clipShadows=true
     original.set(obj.material,copy)
   }
   obj.material=original.get(obj.material)
 })
 const materials=new Map<string,T.MeshStandardMaterial>()
 const geometries=new Set<T.BufferGeometry>()
 function mesh(parent:T.Object3D,g:T.BufferGeometry,col:string,x:number,y:number,z:number){
   geometries.add(g)
   if(!materials.has(col))materials.set(col,new T.MeshStandardMaterial({color:col,roughness:.64,clippingPlanes:[below],clipShadows:true}))
   const m=new T.Mesh(g,materials.get(col))
   m.position.set(x,y,z);m.castShadow=m.receiveShadow=true
   parent.add(m)
   return m
 }
 const soft=new RoundedBoxGeometry(1,1,1,4,.15)
 const furniture=new RoundedBoxGeometry(1,1,1,2,.018)
 const eyes:T.Mesh[]=[]
 const sphere=new T.SphereGeometry(1,20,14)
 function piece(parent:T.Object3D,col:string,x:number,y:number,z:number,w:number,h:number,d:number,round=false){
   const g=round?sphere:(parent===model||parent.userData.rigid?furniture:soft)
   const m=mesh(parent,g,col,x,y,z)
   m.scale.set(w,h,d).multiplyScalar(round?.5:1);return m
 }
 const navy='#242c50',indigo='#425c99',trim='#78b9d7',skin='#ffb484',hair='#271b31',gold='#ffb249'
 const torso=new T.Group(),head=new T.Group(),headset=new T.Group(),hood=new T.Group()
 const legs=new T.Group(),arms=new T.Group()
 torso.add(legs,arms,hood);head.add(headset)
 torso.position.set(-1.64,.64,-.18);model.add(torso)
 head.position.set(-.062,.90,0);head.scale.setScalar(.90);torso.add(head)
 piece(torso,navy,0,.245,0,.45,.715,.61)
 const shirt=piece(torso,indigo,-.04,.422,0,.48,.368,.68)
 const band=piece(torso,trim,-.04,.365,0,.485,.094,.687)
 piece(torso,skin,-.08,.60,0,.24,.24,.25)
 // Folded hood and contrasting lining.
 piece(hood,indigo,.187,.35,0,.312,.43,.68,true).rotation.z=.4
 piece(hood,trim,.14,.49,0,.34,.162,.707,true)
 piece(hood,navy,.118,.53,0,.305,.143,.63,true)
 piece(head,skin,-.06,-.055,0,.536,.566,.574)
 piece(head,hair,.046,.15,0,.72,.574,.74,true)
 piece(head,hair,.206,-.006,0,.363,.505,.635,true)
 // Taper the ends of the locks, bending them away from the scalp.
 const strand=new T.SphereGeometry(1,12,10)
 const v=strand.attributes.position
 for(let i=0;i<v.count;i++){
   const y=v.getY(i),width=.72+.46*y
   v.setXYZ(i,v.getX(i)*width-.28*y*y,y,v.getZ(i)*width)
 }
 strand.computeVertexNormals()
 function lock(x:number,y:number,z:number,w:number,h:number,d:number,angle:number,col=hair){
   const tuft=mesh(head,strand,col,x,y,z)
   tuft.scale.set(w,h,d);tuft.rotation.z=angle
   return tuft
 }
 piece(head,hair,.038,.155,0,.681,.402,.671)
 for(const s of [-1,1]){
   for(let j=0;j<6;j++){
     const x=-.277+j*.12
     lock(x,.17+.023*Math.cos(j*4),s*(.276-1.34*x*x),.131,.159+.021*(j%3),.086,-.37+j*.175,j%2?'#362139':'#302038')
   }
   for(let j=0;j<4;j++){
     const tuft=lock(.283,-.006,s*(.04+.066*j),.122,.203-.023*j,.121,.14,'#2c1d35')
     tuft.rotation.x=-s*.36
   }
   piece(head,hair,-.174,-.009,s*.274,.095,.193,.075,true).rotation.z=.25
   eyes.push(piece(head,'#28162d',-.33,-.079,s*.166,.023,.069,.055,true))
   piece(head,hair,-.33,-.025,s*.158,.016,.021,.097,true).rotation.x=s*.12
   piece(head,'#934642',-.307,-.181,s*.018,.022,.013,.061,true)
   piece(head,'#eb856c',-.22,-.151,s*.201,.067,.028,.045,true)
   piece(legs,'#202740',-.192,-.036,s*.143,.615,.217,.24)
   piece(legs,navy,-.448,-.292,s*.143,.196,.532,.233)
   piece(legs,'#298981',-.51,-.53,s*.143,.333,.159,.226)
   piece(legs,'#ffe3b2',-.51,-.592,s*.143,.343,.045,.232)
   // Ear pads, metallic rim and headband sliders.
   piece(headset,navy,.013,.077,s*.388,.085,.25,.045)
   piece(headset,'#89c9e8',.014,.138,s*.41,.052,.087,.013)
   for(const [r,z,width,color] of [[.166,.348,.134,'#19192b'],[.145,.42,.048,navy],[.134,.446,.012,gold],[.124,.463,.035,'#53638a'],[.092,.482,.014,navy]] as const)
     mesh(headset,new T.CylinderGeometry(r,r,width,32),color,.01,-.045,s*z).rotation.x=Math.PI/2
   for(const [x,h] of [[-.032,.035],[0,.086],[.032,.055]])
     piece(headset,gold,.01+x,-.045,s*.49,.014,h,.01)
 }
 for(let i=0;i<5;i++){
   const z=(i-2)*.094
   lock(-.235,.211-z*z,z,.117,.223,.128,-.76+.075*i,i%2?'#39243b':'#352138')
   lock(.225,.194-z*z,z,.135,.209,.106,.74-.09*i,'#301f36')
 }
 lock(-.153,.363,.087,.066,.186,.076,-1.88,'#472a3f')
 lock(-.148,.35,.007,.085,.162,.082,-2.26,'#3c253b')
 piece(head,skin,-.327,-.117,0,.062,.063,.059,true)
 mesh(headset,new T.TorusGeometry(.41,.041,12,38,Math.PI),navy,.01,.052,0).rotation.y=Math.PI/2
 mesh(headset,new T.TorusGeometry(.452,.006,8,38,Math.PI),gold,.01,.052,0).rotation.y=Math.PI/2
 const sleeves=[-1,1].map(s=>{
   const sleeve=new T.Group()
   sleeve.position.set(-.035,.47,s*.346)
   arms.add(sleeve)
   piece(sleeve,indigo,-.154,0,0,.502,.226,.231)
   piece(sleeve,trim,-.202,0,0,.044,.229,.234)
   return sleeve
 })
 const hands=[-1,1].map(s=>{
   const hand=new T.Group()
   hand.position.set(-.343,.366,s*.337);hand.rotation.y=-s*.38;arms.add(hand)
   piece(hand,indigo,0,-.033,0,.193,.19,.203,true)
   piece(hand,indigo,-.146,.038,0,.456,.183,.197).rotation.z=-.22
   piece(hand,navy,-.344,.082,0,.099,.14,.168).rotation.z=-.18
   piece(hand,trim,-.37,.085,0,.013,.143,.17).rotation.z=-.18
   piece(hand,skin,-.43,.093,0,.137,.08,.133)
   piece(hand,skin,-.453,.091,-s*.066,.09,.045,.05,true)
   for(let j=0;j<4;j++)piece(hand,skin,-.507+j*.007,.082,.05-.035*j,.096,.039,.032).rotation.z=.27
   return hand
 })
 // Upholstered swivel chair.
 piece(model,navy,-1.62,.53,-.18,.695,.14,.706)
 piece(model,'#171932',-1.62,.29,-.18,.105,.55,.105)
 for(const a of [0,Math.PI/2])piece(model,navy,-1.62,.094,-.18,.752,.098,.12).rotation.y=a
 piece(model,navy,-1.28,.914,-.18,.136,.89,.726).rotation.z=-.107
 piece(model,'#5176a0',-1.273,.925,-.18,.141,.842,.687).rotation.z=-.107
 piece(model,'#313856',-1.267,.925,-.18,.143,.82,.658).rotation.z=-.107
 for(let i=0;i<6;i++)piece(model,navy,-1.172,1.158,-.38+i*.08,.025,.203,.022).rotation.z=-.107
 for(const [x,y,z,s] of [[-2.87,.96,.84,.86],[-1.26,0,-2.25,1.76],[-2.73,1.44,2.32,.82]]){
   const pot=new T.Group()
   pot.position.set(x,y,z);pot.scale.setScalar(s);model.add(pot)
   mesh(pot,new T.CylinderGeometry(.215,.159,.34,32),'#cd6040',0,.17,0)
   mesh(pot,new T.CylinderGeometry(.229,.226,.062,32),'#ffc07c',0,.315,0)
   mesh(pot,new T.CylinderGeometry(.204,.204,.014,32),'#492c3b',0,.349,0)
   const leaves=new T.Group()
   leaves.position.y=.349;pot.add(leaves)
   for(let i=0;i<18;i++){
     const a=i*2.4,r=.05+.012*i
     const leaf=mesh(leaves,sphere,['#28796b','#409969','#7cbd5f','#56af80'][i%4],r*Math.cos(a),.237-.009*i,r*Math.sin(a))
     leaf.scale.set(.073,.3225-.007*i,.0345)
     leaf.rotation.set(0,-a,-.16-.069*i,'YXZ')
   }
 }
 // Spiral notebook, pencil, coffee and reading lamp.
 piece(model,'#168485',-2.3,.977,.773,.397,.031,.52)
 piece(model,'#ffe7ad',-2.3,1.01,.773,.381,.048,.502)
 for(let i=0;i<9;i++){
   piece(model,'#65709c',-2.3,1.035,.59+i*.046,.314,.002,.004)
   mesh(model,new T.TorusGeometry(.036,.006,6,12),navy,-2.48,1.01,.59+i*.046)
 }
 piece(model,navy,-2.25,1.057,.798,.039,.042,.395).rotation.y=-.372
 const mug=addition(-2.34,.96,-.98),bottle=addition(-2.34,.96,-.98)
 mesh(mug,new T.CylinderGeometry(.12,.099,.233,32),'#e35c37',0,.118,0)
 mesh(mug,new T.CylinderGeometry(.113,.113,.008,32),'#573135',0,.236,0)
 mesh(mug,new T.TorusGeometry(.065,.017,8,24),'#e35c37',.12,.135,0)
 mesh(bottle,new T.CylinderGeometry(.101,.101,.43,24),'#249794',0,.215,0)
 mesh(bottle,new T.CylinderGeometry(.105,.105,.071,24),navy,0,.46,0)
 mesh(bottle,new T.CylinderGeometry(.103,.103,.036,24),gold,0,.396,0)
 piece(model,navy,-2.94,1.39,-1.21,.039,.93,.039)
 piece(model,navy,-2.81,1.86,-1.21,.32,.047,.047)
 mesh(model,new T.CylinderGeometry(.08,.19,.21,26),'#ed7352',-2.63,1.795,-1.21)
 mesh(model,new T.CylinderGeometry(.177,.177,.014,26),'#ffebaf',-2.63,1.688,-1.21)
 const metal='#9d9bb9'
 piece(model,metal,-2.217,1.035,-.18,.153,.009,.353)
 piece(model,'#676c91',-2.217,1.039,-.18,.145,.009,.344)
 for(let i=0;i<4;i++)for(let j=0;j<10;j++)
   piece(model,metal,-2.665+i*.088,1.049,-.56+j*.087,.007,.003,.019)
 for(const [j,n] of [5,7,5,3,1].entries())for(let k=0;k<n;k++){
   if(!j&&k===2)continue
   piece(model,'#ff634d',-2.258+j*.016,1.036,.175+(k-(n-1)/2)*.016,.017,.005,.017)
 }
 function addition(x:number,y:number,z:number){
   const group=new T.Group()
   group.userData.rigid=true
   group.position.set(x,y,z);model.add(group);return group
 }
 // Small physical details only visible inside the room.
 for(const [z,y,color,tilt] of [[.78,1.73,'#ffca6b',.09],[.505,1.64,'#81dfd2',-.11],[.23,1.725,'#ff8976',.045]] as const){
   const note=new T.Group();note.userData.rigid=true;note.position.set(-3.2,y,z);note.rotation.x=tilt;model.add(note)
   piece(note,color,0,0,0,.012,.24,.24)
   piece(note,'#ffedb7',.009,.109,0,.006,.045,.084)
   for(let k=0;k<3;k++)piece(note,navy,.009,.046-k*.045,k===2?.033:0,.006,.009,k===2?.104:.17)
 }
 const linen=addition(2.12,.7,-.52)
 const duvet=new T.BoxGeometry(2.08,.18,2.5,54,1,48)
 const points=duvet.attributes.position
 for(let i=0;i<points.count;i++){
   const x=points.getX(i),z=points.getZ(i)
   const drape=T.MathUtils.smoothstep(Math.abs(x),.96,1.04)*.28+T.MathUtils.smoothstep(z,1.15,1.25)*.21
   const ripple=.016*Math.sin(19*x+Math.sin(z*6))+.009*Math.cos(15*z-6*x)
   points.setY(i,points.getY(i)-drape+ripple)
 }
 duvet.computeVertexNormals()
 const tucked=points.clone()
 for(let i=0;i<points.count;i++){
   const x=points.getX(i)+.08,z=points.getZ(i)+.74
   const lift=.49*Math.exp(-Math.pow(x/.49,4)-Math.pow(z/1.1,4))*T.MathUtils.smoothstep(points.getZ(i),-1.25,-.93)
   tucked.setY(i,points.getY(i)+lift)
 }
 duvet.morphAttributes.position=[tucked]
 const cover=mesh(linen,duvet,'#35669b',0,.036,0)
 const cuff=piece(linen,'#81b8cd',0,.106,-.93,2.015,.156,.39)
 const pillow=piece(linen,'#fff2d9',0,.08,-1.605,1.42,.266,.712,true)
 const pillows=addition(2.12,.81,-2.125)
 for(const s of [-1,1])piece(pillows,'#fff2d9',s*.466,0,0,.9,.244,.691).rotation.y=.09*s
 const fabric=document.createElement('canvas')
 fabric.width=160;fabric.height=192
 const pattern=new T.CanvasTexture(fabric)
 pattern.colorSpace=T.SRGBColorSpace
 cover.material.map=pattern
 // Keep the print on the fabric as it drapes over the edge or rises during sleep.
 for(let i=0;i<points.count;i++)duvet.attributes.uv.setXY(i,.5+points.getX(i)/2.08,.5-points.getZ(i)/2.5)

 const reading=addition(.73,.775,-2.39)
 for(const [i,color] of ['#388283','#d3674c'].entries()){
   piece(reading,color,0,.045+i*.09,0,.314,.09,.43)
   piece(reading,'#ffeab7',0,.045+i*.09,.012,.289,.052,.414)
 }
 const lamp=addition(.216,.775,-2.41)
 mesh(lamp,new T.CylinderGeometry(.13,.15,.06,20),navy,0,.03,0)
 mesh(lamp,new T.CylinderGeometry(.026,.026,.31,12),gold,0,.195,0)
 const shade=mesh(lamp,new T.CylinderGeometry(.125,.205,.26,20),'#ffc878',0,.39,0)
 shade.material.emissive.set('#ff9937')
 const bedside=new T.PointLight('#ffac55',0,2.3)
 bedside.position.set(0,.31,.09);lamp.add(bedside)

 function changeRoom(year:number){
   const [top,accent,quilt,fold,caseColor]=[
     [indigo,trim,'#35669b','#81b8cd','#fff2d9'],
     ['#237877','#96edcb','#804653','#ed9879','#ffe1b3'],
     ['#277c88','#ffdd8d','#254679','#6ea8c1','#ffedd3']
   ][year]
   shirt.material.color.set(top);band.material.color.set(accent)
   hood.visible=year%2===0;band.visible=!hood.visible
   bottle.visible=year===2;mug.visible=!bottle.visible
   reading.visible=year>=2;lamp.visible=year===2
   pillows.visible=year===2;pillow.visible=!pillows.visible
   pillow.material.color.set(caseColor);cuff.material.color.set(fold)
   cover.material.color.set('#ffffff')
   const c=fabric.getContext('2d')!
   c.fillStyle=quilt;c.fillRect(0,0,160,192)
   c.fillStyle=fold;c.globalAlpha=.54
   if(year===1){
     for(let y=16;y<192;y+=32)for(let x=16;x<160;x+=32){
       c.save();c.translate(x,y);c.rotate(Math.PI/4)
       c.fillRect(-4,-4,8,8);c.restore()
     }
   }else if(year){
     for(let y=14;y<192;y+=32)c.fillRect(0,y,160,3)
   }
   c.globalAlpha=1;pattern.needsUpdate=true
 }
 // A shared wall clock and sky keep the time jumps legible in the wide shot.
 const clock=addition(-1.51,2.34,-2.81)
 for(const [r,z,color] of [[.46,0,navy],[.43,.03,gold],[.398,.052,'#fff3d0']] as const)
   mesh(clock,new T.CylinderGeometry(r,r,.048,48),color,0,0,z).rotation.x=Math.PI/2
 for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   piece(clock,navy,.338*Math.sin(a),.338*Math.cos(a),.081,.026,i%3?.045:.082,.012).rotation.z=-a
 }
 const hourHand=new T.Group(),minuteHand=new T.Group()
 clock.add(hourHand,minuteHand)
 piece(hourHand,navy,0,.101,.096,.048,.216,.018)
 piece(minuteHand,'#c94832',0,.132,.115,.028,.311,.018)
 piece(clock,navy,0,0,.136,.081,.081,.036,true)

 // Keep the same cat and markings as its paws, body and tail grow.
 const kitten=addition(0,0,0),face=new T.Group(),tail=new T.Group()
 kitten.add(face,tail)
 const white='#fff2de',ginger='#ed9b61'
 const catBody=piece(kitten,white,0,.2,0,.68,.355,.43,true)
 piece(face,white,0,0,0,.389,.36,.357,true)
 piece(face,'#ef8681',0,-.034,.181,.047,.034,.028,true)
 const paws=[],catEyes=[]
 for(const s of [-1,1]){
   mesh(face,new T.ConeGeometry(.092,.178,10),s<0?ginger:white,s*.117,.163,0).rotation.z=-s*.19
   catEyes.push(piece(face,navy,s*.076,.007,.165,.047,.055,.024,true))
   paws.push(piece(kitten,white,0,.08,s*.122,.18,.115,.135,true))
   piece(kitten,white,.17,.075,s*.116,.222,.139,.151,true)
 }
 tail.position.set(.251,.185,0)
 mesh(tail,new T.TubeGeometry(new T.CatmullRomCurve3([
   new T.Vector3(),new T.Vector3(.18,.03,.02),new T.Vector3(.279,.18,.02),new T.Vector3(.255,.305,0)
 ]),12,.051,8),ginger,0,0,0)
 piece(tail,white,.255,.305,0,.109,.125,.11,true)
 const yarn=addition(0,0,0)
 piece(yarn,'#f44f5b',0,0,0,.193,.193,.193,true)
 for(const a of [-.65,.19,.93])
   mesh(yarn,new T.TorusGeometry(.094,.007,6,24),'#ffc090',0,0,0).rotation.y=a

 // A handheld console sits between the palms while Vian is on the bed.
 const game=new T.Group()
 torso.add(game)
 game.position.set(-.757,.472,0)
 piece(game,navy,0,0,0,.074,.222,.425)
 piece(game,'#52dff4',.038,0,0,.012,.174,.31)
 for(const s of [-1,1])piece(game,s>0?'#ff535a':'#33cad8',0,0,s*.23,.11,.213,.1)
 for(let i=-1;i<=1;i++)piece(game,'#89c9e8',-.041,0,i*.039,.014,i?.038:.075,.022)
 const consoleLight=new T.PointLight('#74ebff',0,1.3)
 consoleLight.position.set(.18,.07,0);game.add(consoleLight)
 const knees=new T.Group()
 torso.add(knees)
 for(const s of [-1,1]){
   piece(knees,'#202740',-.11,-.136,s*.169,.584,.223,.243)
   piece(knees,navy,.084,-.24,s*.172,.632,.191,.197)
   piece(knees,'#298981',.414,-.217,s*.172,.185,.165,.202)
 }
 const petShade=mesh(model,new T.CircleGeometry(1,24),'#1b1130',0,0,0)
 petShade.rotation.x=-Math.PI/2;petShade.castShadow=false
 Object.assign(petShade.material,{transparent:true,opacity:.31,depthWrite:false})

 let dressed=-1,closing=0,packing=0
 const tip=new T.Vector3(),elbow=new T.Vector3(),armAxis=new T.Vector3(-1,0,0)
 function closeLaptop(){
   const ease=T.MathUtils.smootherstep
   const reach=ease(packing,1.55,2.5),release=ease(packing,4.1,4.88)
   const hold=reach*(1-release)
   panel.material.color.multiplyScalar(1-closing)
   head.rotation.z+=.18*closing
   // Rest the far hand beside the keyboard before the lid starts moving.
   const rest=ease(packing,1.36,2.35)
   hands[0].rotation.y=T.MathUtils.lerp(hands[0].rotation.y,-.62,rest)
   hands[0].rotation.z-=.055*rest
   hands[0].position.x+=.22*rest
   hands[0].position.z-=.103*rest
   const hand=hands[1]
   hand.rotation.y=T.MathUtils.lerp(hand.rotation.y,-.16-.86*closing,reach)
   hand.rotation.z=T.MathUtils.lerp(hand.rotation.z,-.39+.34*closing,reach)
   // Solve the elbow from the fingertip contact on the outer edge of the lid.
   tip.set(0,.67,.27).applyQuaternion(lid.quaternion).add(lid.position)
   tip.x+=.06
   tip.y+=.044+.023*closing
   arms.worldToLocal(tip)
   elbow.set(-.548,.074,0).applyQuaternion(hand.quaternion)
   hand.position.lerp(tip.sub(elbow),hold)
   hand.position.y+=.12*Math.sin(Math.PI*release)+.1*Math.sin(Math.PI*reach)
   hand.position.x+=.162*release
   hand.position.z+=.16*release
   hand.rotation.y+=1.83*release
   hand.rotation.z-=.08*release
 }
 function pose(t:number,time:RoomTime,settle:number){
   if(dressed!==time.year){
     dressed=time.year
     changeRoom(dressed)
   }
   const {activity,age,hour}=time
   const sleep=activity==='sleep',playing=activity==='play',gaming=activity==='game'
   const idle=Math.sin(t*2.7),swing=Math.sin(t*5.2)
   hourHand.rotation.z=-hour*Math.PI/6
   minuteHand.rotation.z=-hour*Math.PI*2
   shade.material.emissiveIntensity=sleep?0:time.lamps*1.35
   bedside.intensity=shade.material.emissiveIntensity*.82
   headset.visible=!sleep&&!playing
   legs.visible=!sleep&&!playing
   arms.visible=!sleep
   knees.visible=playing
   game.visible=gaming
   game.rotation.z=-.35+swing*.048+.16*settle
   game.position.y=.472-.082*settle
   consoleLight.intensity=.24+.077*swing
   panel.material.color.setScalar(activity==='work'?1:sleep?.006:.13)
   cover.morphTargetInfluences![0]=sleep?1+.022*idle-.052*settle:0
   cuff.visible=!sleep
   if(sleep){
     torso.position.set(2.04,1.04+.009*idle,-1.15)
     torso.rotation.set(0,Math.PI/2,-Math.PI/2,'YXZ')
   }else if(playing){
     torso.position.set(-.41,.394,.42)
     torso.rotation.set(0,2.58,.24+.076*swing-.12*settle,'YXZ')
   }else if(gaming){
     torso.position.set(1.28,.927,-.42)
     torso.rotation.set(0,.63,.08+.028*swing+.08*settle,'YXZ')
   }else{
     torso.position.set(-1.64,.64,-.18)
     torso.rotation.set(0,0,.028+.008*idle-.055*settle,'YXZ')
   }
   head.position.x=sleep?-.25:-.062
   head.rotation.z=sleep?.75:playing?.1:gaming?.249+.044*swing:.104+.033*idle
   head.rotation.y=sleep?-.28:playing?-.34+.12*swing:.083*Math.sin(t*1.1)
   if(current==='call')head.rotation.z+=.085*Math.max(0,Math.sin(t*2))**3
   head.rotation.y-=.2*settle
   head.rotation.z+=sleep?-.09*settle:.07*settle
   for(const eye of eyes){
     const shut=sleep||t%4.3>4.17
     eye.scale.y=shut?.009:.0345
     eye.scale.z=shut?.045:.0275
   }
   hands.forEach((hand,i)=>{
     hand.position.set(-.343,activity==='work'?.472:.366,(i?1:-1)*.337)
     hand.rotation.z=playing?(i?.85:.52+.34*swing):gaming?-.08+.046*swing+.17*settle:current==='call'?-.045+.012*idle:.04+.018*Math.sin(t*14+i*3)
     hand.rotation.y=(i?-1:1)*(playing?.19:gaming?.24:.38)
   })
   if(packing>1.36)closeLaptop()
   sleeves.forEach((sleeve,i)=>{
     elbow.subVectors(hands[i].position,sleeve.position)
     sleeve.scale.x=elbow.length()/.308
     sleeve.quaternion.setFromUnitVectors(armAxis,elbow.normalize())
   })
   const scale=.54+age*.69
   const bound=Math.max(0,Math.sin(t*5.2+.35))
   const hop=playing?.164*bound:0
   const x=playing?.84-.149*swing:gaming?2.36:sleep?2.6:2.19+.19*Math.sin(time.year*2)
   const z=playing?.97+.056*idle:gaming?-.79:sleep?-.39:-.27
   const base=playing?.055:.833
   kitten.position.set(x,base+hop,z)
   kitten.scale.setScalar(scale)
   kitten.rotation.y=playing?.19:gaming?.42:.11
   petShade.position.set(x,base+(playing?.002:.019),z)
   petShade.scale.set(.405*scale,.215*scale,1)
   catBody.position.y=(playing?.246:.188)+.009*idle
   face.position.set(-.222,(playing?.325:.218)+.012*idle,.113)
   face.scale.setScalar(1.22-.22*age)
   face.rotation.y=playing?-.97+.19*swing:gaming?-.72:-.23
   face.rotation.z=playing?.14*idle:0
   tail.rotation.set(playing?0:-.36,.34*swing,playing?.52+.24*idle:-.65+.06*idle)
   for(const eye of catEyes)eye.scale.y=sleep||!playing&&!gaming||t%3.1>2.93?.006:.031
   paws.forEach((paw,i)=>{
     paw.position.x=-.22-(playing&&i?.155*bound:0)
     paw.position.y=.065+(playing&&i?.15*bound:0)
   })
   yarn.visible=playing
   yarn.position.set(.378-.197*swing,.151+.082*Math.abs(idle),1.064)
   yarn.rotation.z=2.1*swing
 }
 // Close the cutaway around the camera without blocking the diorama's sunlight.
 const plane=new T.PlaneGeometry()
 function wall(color:string,x:number,y:number,z:number,w:number,h:number,rx:number,ry:number){
   const face=mesh(interior,plane,color,x,y,z)
   face.castShadow=false
   face.scale.set(w,h,1);face.rotation.set(rx,ry,0)
   return face
 }
 const rightWall=wall('#415b76',3.26,1.8,4,14,3.66,0,-Math.PI/2)
 wall('#486585',-3.21,1.8,7,8,3.66,0,Math.PI/2)
 const rightTrim=wall('#713f33',3.235,.107,4,14,.214,0,-Math.PI/2)
 wall('#818caa',0,3.55,4,6.6,14,Math.PI/2,0)

 const light=new T.PointLight('#90dfff',.48,1.8)
 light.position.set(-2.47,1.42,-.06);model.add(light)
 const rim=new T.DirectionalLight('#ffce8a',0)
 rim.position.set(1.35,3,-2.24);rim.target.position.set(-1.45,.5,.36)
 rim.castShadow=true
 Object.assign(rim.shadow.camera,{left:-3.7,right:3.7,top:3.4,bottom:-3.4,near:.05,far:10})
 rim.shadow.mapSize.set(1024,1024);rim.shadow.normalBias=.007;rim.shadow.radius=4
 model.add(rim,rim.target)
 // Project the window panes from the right wall across the desk in the morning.
 const panes=document.createElement('canvas')
 panes.width=panes.height=256
 const ctx=panes.getContext('2d')!
 ctx.fillStyle='#000';ctx.fillRect(0,0,256,256)
 ctx.fillStyle='#fff'
 ctx.filter='blur(4px)'
 for(const x of [20,132])for(const y of [20,132])ctx.fillRect(x,y,104,104)
 const windowLight=new T.SpotLight('#ffdaa2',0,11,.49,.48,1)
 windowLight.map=new T.CanvasTexture(panes)
 windowLight.position.set(1.35,3.58,-2.78)
 windowLight.target.position.set(-3.2,1.29,.75)
 model.add(windowLight,windowLight.target)
 const camera=new T.PerspectiveCamera(40,1,.025,90)
 const focus=new T.Vector3(),eye=new T.Vector3(),point=new T.Vector3(),aim=new T.Vector3()
 const evening=new T.Color('#ff833d'),morning=new T.Color('#fff5ca')
 let skipTime=0,current:Stage='enter',english=false,paid=false,payTime=0,detail=0
 function refresh(stage=current){
   drawScreen(screen.getContext('2d')!,stage,english,paid)
   texture.needsUpdate=true
 }
 // Blend live poses with the same camera, sky and clock on both sides of the cut.
 // Copy the displayed colors so antialiasing and lamp glow stay identical during blends.
 const uniforms={frame:{value:new T.FramebufferTexture(1,1)},opacity:{value:0}}
 const overlay=new T.Mesh(plane,new T.ShaderMaterial({
   uniforms,transparent:true,depthTest:false,depthWrite:false,
   vertexShader:'varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy*2.,0.,1.);}',
   fragmentShader:'varying vec2 coord; uniform sampler2D frame; uniform float opacity; void main(){gl_FragColor=vec4(texture2D(frame,coord).rgb,opacity);}'
 }))
 overlay.frustumCulled=false
 function capture(renderer:T.WebGLRenderer){
   const {width,height}=renderer.domElement
   const frame=uniforms.frame
   if(frame.value.image.width!==width||frame.value.image.height!==height){
     frame.value.dispose()
     frame.value=new T.FramebufferTexture(width,height)
   }
   renderer.copyFramebufferToTexture(frame.value)
 }
 function blend(renderer:T.WebGLRenderer,view:T.Camera,age:number,duration:number){
   uniforms.opacity.value=1-T.MathUtils.smoothstep(age,0,duration)
   renderer.autoClear=false
   renderer.render(overlay,view)
   renderer.autoClear=true
 }
 let lastPose:RoomTime|undefined,previous:RoomTime|undefined,changedAt=0
 return {
   capture,blend,
   wide(){skipTime=2},
   pack(seconds:number,reduced:boolean){
     packing=seconds
     closing=T.MathUtils.smootherstep(seconds,2.5,4.1)
     lid.rotation.z=-closing*Math.PI/2
     lid.position.y=1.02+.086*closing
     const dolly=reduced?0:T.MathUtils.smootherstep(seconds,0,4.8)
     camera.position.lerp(eye.set(.25,2.26,2.6),dolly)
     camera.lookAt(focus.lerp(aim.set(-2.04,1.17,-.15),dolly))
   },
   videoCall(){
     lid.rotation.z=0
     lid.position.y=1.02
     panel.material.color.setScalar(1)
     refresh('call')
   },
   depart(){rightWall.visible=rightTrim.visible=torso.visible=kitten.visible=petShade.visible=false},
   reveal(elapsed:number,reduced:boolean){
     const rise=reduced?1:T.MathUtils.smoothstep(elapsed,1.92,3.16)
     above.constant=.1-rise*2.28;below.constant=rise===1?5:-above.constant
     hero.visible=voxelProps.visible=rise<1
     return rise
   },
   set(next:Stage,en:boolean){
     current=next;english=en;paid=false;payTime=0
     refresh()
   },
   render(renderer:T.WebGLRenderer,view:T.Camera,time:RoomTime,elapsed:number,reduced:boolean){
     const t=reduced?0:elapsed
     if(!reduced&&lastPose&&(time.activity!==lastPose.activity||time.year!==lastPose.year)){
       previous=lastPose
       changedAt=t
     }
     lastPose=time
     const age=t-changedAt
     const duration=time.year===2?.54:.38
     if(age>=duration)previous=undefined
     if(previous){
       pose(t,{...time,activity:previous.activity,year:previous.year},0)
       renderer.render(scene,view)
       capture(renderer)
     }
     pose(t,time,changedAt?1-T.MathUtils.smoothstep(age,0,duration+.25):0)
     renderer.render(scene,view)
     if(previous)blend(renderer,view,age,duration)
   },
   view(elapsed:number,base:T.OrthographicCamera,center:T.Vector3,w:number,h:number,dt:number,reduced:boolean,time:RoomTime){
     const t=reduced?0:elapsed,progress=reduced?1:T.MathUtils.smootherstep(t,.31,4.41)
     if(current==='pay'&&!paid&&(reduced||(payTime+=dt)>=1.35)){
       paid=true;refresh()
     }
     const zoom=current==='pay'?1:current==='call'?.55:0
     detail=T.MathUtils.lerp(detail,zoom,reduced?1:1-Math.exp(-dt*4))
     skipTime=T.MathUtils.clamp(skipTime+(time.year?dt:-dt),0,1.7)
     const pullback=reduced?Number(time.year>0):T.MathUtils.smootherstep(skipTime,0,1.7)
     const sunX=Math.sin(time.hour*Math.PI/12)
     windowLight.position.x=1.35+sunX*1.35
     windowLight.target.position.set(-.85-1.65*sunX,0,.76+sunX)
     windowLight.color.copy(morning).lerp(evening,time.dusk)
     windowLight.intensity=progress*(1-time.night)*(17+time.dawn*30+time.dusk*44)
     rim.position.x=1.35+sunX*1.6
     rim.color.copy(morning).lerp(evening,time.dusk)
     rim.intensity=progress*2.1*(1-.9*time.night)
     light.intensity=T.MathUtils.lerp(light.intensity,time.activity==='work'?progress*(.64+time.night*.55):0,reduced?1:1-Math.exp(-dt*8))
     if(progress===0)return base
     // Start with an orthographic-sized frustum and shorten the lens as we follow Vian.
     const aspect=w/h,portrait=aspect<1
     // Widen the lens on narrow screens so the camera stays below the ceiling.
     const narrow=T.MathUtils.smoothstep(1.7-aspect,0,1.05)
     focus.set(-2.37,portrait?1:1.15,portrait?-.13:-.16)
     focus.lerp(aim.set(-2.65,1.23,-.18),detail)
     focus.lerp(aim.set(-.51-.14*narrow,1.3-1.7*narrow,-.22),pullback)
     const yaw=T.MathUtils.lerp(.636+Math.sin(t*.51)*.024,.215-.095*narrow,pullback)
     const pitch=T.MathUtils.lerp(.38,.28+.05*narrow,pullback)
     const close=(3.35-1.38*detail)*Math.max(1,1.03/aspect)
     const framing=T.MathUtils.lerp(close,Math.max(8.1,(15.05+1.02*narrow)/aspect),pullback)
     const distance=T.MathUtils.lerp(Math.min(close,6.4),7.85,pullback)
     const destination=aim.setFromSphericalCoords(1,Math.PI/2-pitch,yaw)
     const span=base.right-base.left
     const target=point.lerpVectors(center,focus,progress)
     const direction=eye.subVectors(base.position,center).normalize()
       .lerp(destination,progress).normalize()
     const size=(span/aspect)**(1-progress)*(2*framing*Math.tan(.364))**progress
     const d=distance/Math.max(.001,progress)
     camera.position.copy(target).addScaledVector(direction,d)
     interior.visible=progress>.9
     camera.aspect=aspect;camera.near=Math.max(.025,d-10);camera.far=d+40
     camera.fov=2*Math.atan(.5*size/d)*180/Math.PI
     camera.lookAt(target);camera.updateProjectionMatrix()
     return camera
   },
   dispose(){
     uniforms.frame.value.dispose();overlay.material.dispose()
     rim.dispose();windowLight.map?.dispose();windowLight.dispose();pattern.dispose()
     original.forEach(m=>m.dispose());scene.remove(model);texture.dispose();panel.geometry.dispose();panel.material.dispose()
     geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose())
   }
 }
}
