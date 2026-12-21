import {gait,hinge,limb,loft} from './figure'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

type Color=string|T.Material
type Point=[number,number,number]
export function group(parent:T.Object3D,x=0,y=0,z=0,yaw=0){
 const node=new T.Group()
 node.position.set(x,y,z);node.rotation.y=yaw;parent.add(node)
 return node
}
export function models(){
 const block=new RoundedBoxGeometry(1,1,1,1,.055),soft=new RoundedBoxGeometry(1,1,1,2,.24)
 const sphere=new T.SphereGeometry(.5,20,14),cylinder=new T.CylinderGeometry(.5,.5,1,24)
 const stock=new Map<string,T.Material>(),geometry=new Set<T.BufferGeometry>(),textures=new Set<T.Texture>()
 function material(c:Color){
   if(typeof c!=='string')return c
   if(!stock.has(c))stock.set(c,new T.MeshStandardMaterial({color:c,roughness:.69}))
   return stock.get(c)!
 }
 function mesh(parent:T.Object3D,g:T.BufferGeometry,c:Color,x:number,y:number,z:number,w=1,h=1,d=1){
   const item=new T.Mesh(g,material(c))
   item.position.set(x,y,z);item.scale.set(w,h,d)
   item.castShadow=item.receiveShadow=!item.material.transparent&&!(item.material instanceof T.MeshBasicMaterial)
   parent.add(item);geometry.add(g)
   return item
 }
 function box(parent:T.Object3D,c:Color,x:number,y:number,z:number,w:number,h:number,d:number,rounded=false){
   return mesh(parent,rounded?soft:block,c,x,y,z,w,h,d)
 }
 function oval(parent:T.Object3D,c:Color,x:number,y:number,z:number,w:number,h:number,d:number){
   return mesh(parent,sphere,c,x,y,z,w,h,d)
 }
 function cyl(parent:T.Object3D,c:Color,x:number,y:number,z:number,r:number,h:number){
   return mesh(parent,cylinder,c,x,y,z,r*2,h,r*2)
 }
 function line(parent:T.Object3D,c:Color,r:number,...pts:Point[]){
   return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),pts.length*3,r,7),c,0,0,0)
 }
 function art(w:number,h:number,paint:(ctx:CanvasRenderingContext2D)=>void){
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
   paint(canvas.getContext('2d')!)
   const map=new T.CanvasTexture(canvas)
   map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;textures.add(map)
   return map
 }
 const flat=new T.PlaneGeometry()
 function print(parent:T.Object3D,map:T.Texture,x:number,y:number,z:number,w:number,h:number){
   textures.add(map)
   return mesh(parent,flat,new T.MeshBasicMaterial({map}),x,y,z,w,h,1)
 }
 const fade=art(64,64,c=>{
   const g=c.createRadialGradient(32,32,1,32,32,32)
   g.addColorStop(0,'#fff');g.addColorStop(1,'#ffffff00')
   c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 function shadow(parent:T.Object3D,x:number,z:number,w:number,d:number,y=.004){
   const m=new T.MeshBasicMaterial({map:fade,color:'#30182b',transparent:true,opacity:.54,depthWrite:false})
   const s=mesh(parent,flat,m,x,y,z,w,d);s.rotation.x=-Math.PI/2;return s
 }
 function finish(color:string,name:'wood'|'cloth'){
   const map=art(256,256,c=>{
     c.fillStyle='#eee5db';c.fillRect(0,0,256,256)
     let seed=57
     const random=()=>((seed=seed*16807%2147483647)/2147483647)
     for(let i=0;i<2200;i++){
       c.fillStyle=random()>.45?'#57281822':'#ffffff57'
       c.fillRect(256*random(),256*random(),name==='wood'?random()*85:2,1)
     }
   })
   map.wrapS=map.wrapT=T.RepeatWrapping
   if(name==='cloth')map.repeat.set(4,4)
   const m=new T.MeshStandardMaterial({color,map,roughness:name==='wood'?.46:.88,bumpMap:map,bumpScale:.001})
   stock.set(color,m);return m
 }
 const metal=new T.MeshStandardMaterial({color:'#51647a',roughness:.34,metalness:.5})
 const dark='#1e2a41',tan='#d89c61',cream='#fff2db',gold='#ffb34c'
 finish(tan,'wood')
 const shirt=finish('#245978','cloth')
 const ceramic=new T.LatheGeometry([[.001,0],[.036,0],[.041,.005],[.047,.025],[.052,.113],[.051,.117],[.046,.117],[.045,.107],[.04,.022],[.001,.019]].map(([x,y])=>new T.Vector2(x,y)),28)
 const handle=new T.TorusGeometry(.031,.007,8,24)
 function mug(parent:T.Object3D,x:number,y:number,z:number,c:Color){
   const cup=group(parent,x,y,z)
   mesh(cup,ceramic,c,0,0,0)
   cyl(cup,'#502920',0,.105,0,.045,.002)
   mesh(cup,handle,c,.053,.063,0,1,1.1,1)
   return cup
 }
 const V=T.Vector3,axis=new V(0,1,0)
 const detail=new T.SphereGeometry(.5,10,7)
 const trim=new T.BoxGeometry()
 const sole=loft([[-.075,0,0,.05],[-.073,.069,.132,.05],[-.047,.071,.134,.05],[-.043,.065,.128,.05]],undefined,18)
 const sneaker=loft([[-.047,.068,.13,.05],[-.013,.068,.128,.05],[.017,.063,.107,.03],[.044,.059,.075,0],[.056,.049,.05,0]],undefined,18)
 function person(index:number){
   function oval(parent:T.Object3D,c:Color,x:number,y:number,z:number,w:number,h:number,d:number){
     return mesh(parent,detail,c,x,y,z,w,h,d)
   }
   function box(parent:T.Object3D,c:Color,x:number,y:number,z:number,w:number,h:number,d:number,rounded=false){
     return mesh(parent,rounded?block:trim,c,x,y,z,w,h,d)
   }
   let chibi=false
   const root=new T.Group(),body=group(root),chest=group(body),head=group(chest,0,.685,.012)
   const skin=['#e9a276','#bb724e','#ffb88b','#d58b64','#af6746'][index]
   const hair=['#221b2c','#211a20','#66352d','#232737','#362431'][index]
   const color=['#245978','#cb673a','#387d74','#6666ab','#d2953e'][index]
   const long=index===2||index===4,glasses=index===1||index===3
   const shoulder=long?.168:index===1?.203:.189
   mesh(chest,loft([
     [-.064,0,0],[-.058,.194,.141],[-.028,.196,.145],[.002,.192,.14],
     [.045,.183,.139],[.17,long?.151:.17,.127],[.312,shoulder,.143,.006],
     [.389,shoulder+.01,.145,.006],[.447,shoulder+.005,.127],
     [.482,shoulder-.018,.109],[.514,.102,.087],[.525,.06,.066]
   ],undefined,16),color,0,0,0)
   oval(body,dark,0,-.03,-.011,.384,.223,.275)
   cyl(chest,skin,0,.562,0,long?.052:.057,.165)
   mesh(chest,loft([[.486,.121,.099],[.515,.105,.095],[.534,.08,.081],[.53,.062,.066]],undefined,16),color,0,0,0)
   const edging=index===0?'#173852':index===1?'#9b452b':color
   mesh(chest,loft([[-.059,.19,.14],[-.055,.202,.151],[-.018,.203,.151],[-.013,.192,.139]],undefined,16),edging,0,0,0)
   for(const s of [-1,1]){
     if(index===1){
       const lapel=box(chest,edging,s*.06,.483,.107,.058,.092,.014,true)
       lapel.rotation.set(.34,s*.38,s*.46)
     }
     if(index===0)line(chest,edging,.006,[s*.091,.077,.122],[s*.116,.125,.098],[s*.144,.178,.073])
   }
   if(!long){
     line(chest,dark,.004,[0,.518,.098],[0,.446,.134],[0,.35,.151],[0,.17,.13],[0,.014,.143])
     box(chest,metal,0,.476,.133,.014,.035,.011,true)
   }
   for(const s of [-1,1]){
     line(chest,'#132d49',.008,[s*.082,.539,.061],[s*.068,.471,.122],[s*.046,.36,.155],[0,.25,.153])
     line(chest,color,.005,[s*.141,.446,-.09],[s*.15,.325,-.1],[s*.124,.144,-.09],[s*.157,.046,-.077])
   }
   const id=group(chest,0,.189,.149)
   box(id,cream,0,0,0,.094,.125,.012)
   box(id,'#1c969e',0,.042,.009,.094,.027,.006)
   box(id,hair,-.018,-.009,.01,.035,.043,.005)
   box(id,'#567690',.021,-.004,.01,.031,.009,.005)

   const face=loft([
     [-.215,0,0,.104],[-.197,.066,.075,.079],[-.158,.118,.126,.045],
     [-.104,.15,.157,.024],[-.055,.169,.173,.012],[-.014,.175,.181,.002],
     [.033,.177,.184],[.123,.158,.158],[.2,.087,.096],[.224,0,0]
   ],p=>{
     if(p.z>0){
       const bridge=Math.exp(-((p.x/.029)**2))
       p.z+=bridge*(.027*Math.exp(-(((p.y+.061)/.026)**2))+.014*Math.exp(-(((p.y+.025)/.066)**2)))
     }
   },28)
   mesh(head,face,skin,0,0,0)
   const eyes=[]
   for(const s of [-1,1]){
     oval(head,skin,s*.17,-.027,0,.055,.095,.054)
     oval(head,'#b66550',s*.181,-.024,.019,.025,.049,.013)
     const eye=group(head,s*.073,-.012,.169,s*.43)
     eyes.push(eye)
     oval(eye,'#fff4e8',0,0,0,.071,.036,.016)
     oval(eye,'#553430',-s*.004,0,.006,.034,.034,.013)
     oval(eye,hair,-s*.004,.001,.011,.022,.026,.008)
     oval(eye,'#fff',-.009,.008,.016,.009,.009,.005)
     line(eye,hair,.003,[-.035,0,.003],[0,.018,.007],[.035,.002,.003])
     line(head,hair,.006,[s*.037,.028,.184],[s*.079,.04,.169],[s*.115,.03,.143])
     if(glasses){
       const rim=mesh(head,new T.TorusGeometry(.049,.004,5,20),dark,s*.078,-.012,.192,1,.84,1)
       rim.rotation.y=s*.22
       line(head,dark,.004,[s*.125,-.007,.181],[s*.168,.001,.109],[s*.178,.013,.007])
     }
   }
   if(glasses)line(head,dark,.004,[-.031,0,.204],[0,.006,.213],[.031,0,.204])
   const mouth=group(head,0,-.11,.18)
   line(mouth,'#793837',.004,[-.04,.008,-.005],[0,-.004,.002],[.04,.008,-.005])
   const lips=oval(mouth,'#632e31',0,-.004,.002,.056,.026,.008)
   const cap=loft([
     [-.13,.126,.086,-.076],[-.092,.167,.126,-.062],[.02,.194,.185,-.027],
     [.125,.182,.19,-.017],[.204,.139,.155,-.015],[.252,.069,.078],[.262,0,0]
   ],(p,a)=>{
     const front=T.MathUtils.smoothstep(Math.cos(a),.14,.91)
     const lift=front*(1-T.MathUtils.smoothstep(p.y,-.13,.19))
     // Compress the fringe into the hairline without folding it over the brow.
     p.y+=front*.205*Math.max(0,(.21-p.y)/.34)
     p.z+=lift*.1
     p.x+=.037*T.MathUtils.smoothstep(p.y,.125,.264)
   },24)
   mesh(head,cap,hair,0,0,0)
   if(long)mesh(head,loft([[-.326,0,0],[-.29,.144,.087],[-.148,.194,.124],[.018,.2,.127],[.146,.156,.09],[.197,0,0]],p=>{
     p.z+=.045*Math.sin(p.y*9)
   }),hair,0,0,-.104)
   if(index===4)oval(head,hair,0,.191,-.18,.222,.21,.2)
   const strand=loft([[-.11,0,0],[-.053,.042,.026],[.005,.057,.035],[.074,.042,.035],[.109,0,0]],p=>{
     p.x+=.026*(p.y/.11)**2
   },8)
   for(let j=-4;j<=4;j++){
     const a=j*.33+(index===0?.07:0)
     const lock=mesh(head,strand,hair,.161*Math.sin(a),.101+.051*Math.cos(a*1.6)+.015*Math.sin(j*2+index),.167*Math.cos(a),1,(index===1?.79:1)+.18*Math.sin(j*1.75),index===0?1.08:.9)
     lock.rotation.set(-.33,a,(index===0&&j>1?-.53:.61)+.22*Math.sin(index+j*.39),'YXZ')
   }
   const pack=group(chest,0,.25,-.261)
   box(pack,'#202a3d',0,0,0,.446,.56,.206,true)
   box(pack,'#354964',0,-.067,-.102,.381,.267,.085,true)
   box(pack,tan,0,-.041,-.148,.096,.047,.008)
   line(pack,'#151e32',.006,[-.176,.007,-.142],[0,.012,-.147],[.176,.007,-.142])
   box(pack,metal,.137,-.008,-.15,.012,.04,.007)
   line(pack,dark,.022,[-.062,.235,0],[0,.374,0],[.062,.235,0])
   const straps=group(chest)
   for(const s of [-1,1]){
     line(straps,dark,.023,[s*.128,.418,-.19],[s*.133,.507,-.064],[s*.132,.505,.074],
       [s*.127,.404,.144],[s*.126,.253,.14],[s*.184,.136,.061],[s*.19,.113,-.11],[s*.144,.11,-.185])
   }
   const floorRotation=new T.Quaternion(),grip=new V()
   const limbs=[-1,1].map(s=>{
     const arm=limb(false),leg=limb(true)
     mesh(chest,arm.geometry,color,0,0,0)
     mesh(body,leg.geometry,dark,0,0,0)
     const hand=group(chest)
     oval(hand,skin,0,0,.033,.084,.051,.114)
     oval(hand,skin,-s*.036,.004,.043,.032,.032,.072).rotation.y=-s*.29
     const fingers=Array.from({length:4},(_,i)=>oval(hand,skin,s*(i-1.5)*.018,-.006,.084,.022,.03,[.066,.073,.067,.054][i]))

     const cuff=cyl(chest,s===1?dark:color,0,0,0,.046,.031)
     const shoe=group(body)
     mesh(shoe,sole,'#abb4bd',0,0,0)
     mesh(shoe,sneaker,'#f4f1e3',0,0,0)
     box(shoe,color,0,.03,.086,.067,.009,.033,true).rotation.x=.49
     return {s,arm,leg,hand,cuff,shoe,fingers}
   })
   const coffee=mug(limbs[1].hand,-.031,-.061,.14,index===0?cream:'#23898b')
   coffee.rotation.y=1.16
   const base=shadow(root,0,.04,.78,.54)
   function act(t:number,pose:'desk'|'meet'|'walk'|'coffee'|'idle',motion:{
     walk?:ReturnType<typeof gait>,turn?:number,speak?:number,nod?:number,wave?:number,reach?:number,listen?:number,pet?:number,pickup?:number
   }={}){
     const {walk,turn=0,speak=0,nod=0,wave=0,reach=0,listen=0,pet=0,pickup=1}=motion
     const seated=pose==='desk'||pose==='meet'
     const beat=t*2.65+index*5,breath=Math.sin(beat),gesture=.5+.5*Math.sin(beat*1.6)
     const stride=walk?.swing??0,sway=walk?.sway??0
     head.scale.setScalar(chibi?1.77:index===1?.705:.69)
     head.position.y=chibi?.85:long?.702:.708
     const height=seated?.565:(chibi?.587:.957)-.049*stride**2-.31*pet
     body.position.set(-.024*sway,height,0)
     chest.position.y=.004*breath+.005*speak*gesture
     chest.rotation.set((seated?.082-.095*listen:.018)+.009*breath+.034*(walk?.weight??0),turn*.26+.091*stride,.031*sway)
     chest.rotation.x+=.58*pet
     head.rotation.set((seated?.048*(1-listen):0)+.018*breath+.29*pet+.157*nod+.026*speak*gesture,turn*.74-.068*stride+.036*Math.sin(beat*.41),-.026*sway+.043*listen*breath)
     for(const eye of eyes)eye.scale.y=(chibi?1.55:1)*(.07+.93*T.MathUtils.smoothstep(Math.abs((t+index*.61)%3.63-1.56),.012,.103))
     lips.scale.y=.002+speak*(.006+.017*Math.abs(Math.sin(t*11+index)))
     id.rotation.z=stride*.105
     coffee.visible=pose==='coffee'
     pack.visible=pose==='walk'&&index===0
     straps.visible=pack.visible&&pickup>=.94
     if(pack.visible){
       // Lift clear of the knees, swing behind the arm, then settle against the back.
       const ease=T.MathUtils.smootherstep
       const up=ease(pickup,0,.63),around=ease(pickup,.3,.8),on=ease(pickup,.6,1)
       pack.position.set(.532,.329-height,.03).sub(chest.position)
       floorRotation.copy(chest.quaternion).invert()
       pack.position.applyQuaternion(floorRotation)
       pack.position.x=T.MathUtils.lerp(pack.position.x,.545,up)*(1-on)
       pack.position.y=T.MathUtils.lerp(pack.position.y,.31,up)-.06*on
       pack.position.z=T.MathUtils.lerp(pack.position.z,-.36,around)+.099*on
       pack.quaternion.identity().slerp(floorRotation,1-up)
       grip.set(0,.39,-.024).applyQuaternion(pack.quaternion).add(pack.position)
     }
     for(const {s,arm,leg,hand,cuff,shoe,fingers} of limbs){
       const foot=walk?.foot(s)
       const hip=new V(s*.092,.01*s*sway,.023*s*stride)
       const ankle=new V(s*.102-body.position.x,.075-height+(foot?.y??0),seated?.438:foot?.z??0)
       const knee=seated?new V(s*.112,-.02,.43):hinge(hip,ankle,new V(0,0,1),chibi?.27:.454,chibi?.26:.445)
       leg.update(hip,knee,ankle)
       shoe.position.copy(ankle)
       shoe.rotation.set(foot?.pitch??0,s*.07,0)

       const swing=stride*s
       const start=new V(s*shoulder,.42+.034*wave*Math.max(0,s),0)
       const wrist=new V(s*(shoulder+.064),-.112+.059*swing*swing,.045-.219*swing)
       const pole=new V(s*.17,0,-1)
       if(pack.visible&&swing>0){
         wrist.z+=.105*swing
         pole.x+=s*.46*swing
       }
       let pitch=1.41+.43*swing,roll=-s*1.23
       if(seated){
         const typing=pose==='desk'?1-listen:0
         wrist.set(s*.16,.277+.009*typing*Math.sin(t*14+s),.492)
         wrist.lerp(new V(s*.184,.134,.299),listen)
         wrist.y+=.116*Math.sin(Math.PI*listen)
         pole.set(s*.33,-1,-.56)
         pitch=-.06+.105*typing*Math.cos(t*14+s)
         roll=-s*(.21+.78*listen)
       }
       if(coffee.visible&&s===1){
         wrist.set(.128,.326+.016*breath,.34)
         pole.set(.35,-1,-.58);pitch=-chest.rotation.x;roll=0
       }
       const explain=s===(index===0||coffee.visible?-1:1)?speak:0
       if(explain){
         wrist.lerp(new V(s*(.168+.068*gesture),.342+.117*gesture,.39+.05*gesture),explain)
         pole.lerp(new V(s*.37,-1,-.4),explain)
         pitch=T.MathUtils.lerp(pitch,-.34-.33*gesture,explain)
         roll=T.MathUtils.lerp(roll,-s*2.22,explain)
       }
       if(s===-1&&pet)wrist.lerp(new V(-.32+.05*Math.sin(t*12),.127,.45),pet)
       if(s===1){
         if(pack.visible&&pickup<1){
           const release=T.MathUtils.smootherstep(pickup,.81,.95)
           const grasp=Math.max(pet,T.MathUtils.smootherstep(pickup,0,.12))
           wrist.lerp(grip,grasp)
           wrist.y+=.061*Math.sin(Math.PI*grasp)
           wrist.lerp(new V(.335,.574,.098),release)
           wrist.x+=.12*Math.sin(Math.PI*release)
           const lower=T.MathUtils.smootherstep(pickup,.9,1)
           wrist.lerp(new V(.265,-.112,.045),lower)
           pole.lerp(new V(.34,1,.88),grasp*(1-lower))
           pitch=T.MathUtils.lerp(pitch,.28-chest.rotation.x,grasp*(1-release))
         }
         wrist.lerp(new V(.455+.047*Math.sin(t*7),.62,.207),wave)
         pole.lerp(new V(.58,-1,.1),wave)
         pitch=T.MathUtils.lerp(pitch,-1.35,wave)
         roll=T.MathUtils.lerp(roll,-2.86,wave)
         wrist.lerp(new V(.284,.231,.333),reach)
         pole.lerp(new V(.36,-1,-.34),reach)
         pitch=T.MathUtils.lerp(pitch,0,reach)
       }
       const elbow=hinge(start,wrist,pole,.3,.3)
       arm.update(start,elbow,wrist)
       const curl=coffee.visible&&s===1?1:pose==='walk'?.35:0
       fingers.forEach(finger=>{
         finger.position.y=-.006-.013*curl
         finger.position.z=.084-.014*curl
         finger.rotation.x=.96*curl
       })
       hand.position.copy(wrist)
       hand.rotation.set(pitch,-s*.15,roll,'YXZ')
       cuff.position.copy(wrist).lerp(elbow,.087)
       cuff.quaternion.setFromUnitVectors(axis,wrist.sub(elbow).normalize())
     }
     base.scale.x=.7+.15*Math.abs(stride)
   }
   return {root,act,pack,id,set chibi(value:boolean){chibi=value}}
 }
 function dispose(){
   geometry.forEach(g=>g.dispose());textures.forEach(t=>t.dispose())
   stock.forEach(m=>m.dispose());metal.dispose()
 }
 return {shirt,box,oval,cyl,mesh,line,art,print,shadow,mug,person,metal,tan,dark,cream,gold,dispose}
}
