import * as T from 'three'
import {loft} from '../three/figure'
import {group,type models} from '../three/officeModels'

// Local +Z points from the shoulders towards the nose.
export function houseCat(m:ReturnType<typeof models>,room:T.Group){
 const {mesh,oval,line,shadow}=m
 const cat=group(room),head=group(cat,0,.336,.195)
 const {smootherstep:ease}=T.MathUtils
 const cream=new T.Color('#fff3df'),ginger=new T.Color('#d58a47'),stripe=new T.Color('#90451e')
 const coat=new T.MeshStandardMaterial({vertexColors:true,roughness:1})
 const hairs=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1})
 let seed=51
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 // Short tapered tufts follow the surface away from the muzzle.
 function fur(parent:T.Group,g:T.BufferGeometry,face=false){
   const p=g.attributes.position,n=g.attributes.normal
   const colors:number[]=[],fibers:number[]=[],tints:number[]=[]
   const pos=new T.Vector3(),normal=new T.Vector3(),dir=new T.Vector3(),across=new T.Vector3()
   const color=new T.Color()
   for(let i=0;i<p.count;i++){
     pos.fromBufferAttribute(p,i);normal.fromBufferAttribute(n,i)
     const {x,y,z}=pos
     const patch=face?y+.59*Math.abs(x)-.036-.014*Math.sin(40*x):y-.015+.023*Math.sin(z*23)
     const band=face?Math.abs(x)*185+3*Math.sin(y*24):z*75+y*22
     color.copy(ginger).lerp(stripe,.68*ease(Math.cos(band),.35,1)).lerp(cream,1-ease(patch,-.008,.008))
     color.multiplyScalar(.9+.17*rand()).toArray(colors,i*3)
     for(let j=0;j<3;j++){
       const length=(face?.003:.007)*(.45+rand())
       dir.set(x*9+rand()-.5,face?y*7-.19:-.65,-1.1).normalize()
       dir.addScaledVector(normal,.44-dir.dot(normal)).normalize()
       across.crossVectors(normal,dir).normalize().multiplyScalar(.0009)
       const root=pos.clone().addScaledVector(across,rand()*4-2).addScaledVector(normal,-.0005)
       for(const s of [-1,1])fibers.push(...root.clone().addScaledVector(across,s).toArray())
       fibers.push(...root.addScaledVector(dir,length).toArray())
       const tint=color.clone().multiplyScalar(.73+.47*rand()).toArray()
       tints.push(...tint,...tint,...tint)
     }
   }
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   mesh(parent,g,coat,0,0,0)
   const tufts=new T.BufferGeometry()
   tufts.setAttribute('position',new T.Float32BufferAttribute(fibers,3))
   tufts.setAttribute('color',new T.Float32BufferAttribute(tints,3))
   tufts.computeVertexNormals()
   mesh(parent,tufts,hairs,0,0,0).castShadow=false
 }
 const torso=new T.SphereGeometry(1,64,36)
 torso.scale(.095,.115,.236)
 const spine=group(cat,0,.218,0)
 fur(spine,torso)
 oval(cat,'#ffeed8',0,.262,.14,.165,.219,.162).rotation.x=.46
 fur(head,loft([
   [-.082,0,0,.041],[-.072,.047,.05,.032],[-.046,.085,.078,.014],
   [-.022,.103,.089,.004],[.003,.098,.091],[.029,.092,.09,-.002],
   [.063,.078,.073,-.009],[.083,.051,.05,-.011],[.092,0,0,-.012]
 ],p=>{
   const eye=Math.hypot(Math.abs(p.x)-.043,p.y-.007)
   if(p.z>0)p.z-=.009*Math.exp(-1600*eye*eye)
 },96),true)
 const eyes:T.Group[]=[],ears:T.Group[]=[],legs:T.Group[]=[]
 const iris=new T.MeshStandardMaterial({color:'#a6ad56',roughness:.24})
 const pupil=new T.MeshStandardMaterial({color:'#100e0d',roughness:.19})
 const glint=new T.MeshBasicMaterial({color:'#fffdeb'})
 const white='#fff2df',lip='#734436'
 for(const side of [-1,1]){
   const ear=group(head,side*.067,.05,-.008,side*.28)
   ears.push(ear)
   const shell=loft([[-.02,.05,.031],[.019,.043,.024],[.053,.029,.016],[.089,.012,.009],[.097,0,0]],p=>{
     p.x+=side*p.y*.39
     if(p.z>0)p.z-=.022*(1-ease(p.y,.04,.085))*Math.exp(-((p.x-side*p.y*.39)**2)/.00058)
   })
   const a=shell.attributes.position,colors=[]
   for(let i=0;i<a.count;i++){
     const x=a.getX(i),y=a.getY(i)
     const inner=a.getZ(i)>0&&Math.abs(x-side*y*.39)<.035-.36*y&&y>.002
     const c=inner?new T.Color('#e59985').multiplyScalar(.62+4*y):ginger
     c.toArray(colors,i*3)
   }
   shell.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   mesh(ear,shell,coat,0,0,0)
   const eye=group(head,side*.042,.008,.073,side*.37)
   eyes.push(eye)
   eye.rotation.z=side*.23
   oval(eye,'#46281e',0,0,0,.049,.041,.029)
   oval(eye,iris,0,0,.003,.045,.036,.029)
   oval(eye,pupil,-side*.002,0,.009,.026,.034,.022)
   oval(eye,glint,-.006,.007,.019,.006,.006,.003)
   oval(eye,glint,.006,.004,.019,.0025,.0025,.002)
   oval(head,white,side*.023,-.038,.085,.065,.052,.055)
   line(head,lip,.0012,[0,-.047,.11],[side*.012,-.056,.107],[side*.028,-.054,.103])
   for(let j=0;j<6;j++){
     const y=-.029-j*.004
     line(head,'#f9e6cc',.00055,[side*(.028+.012*(j%2)),y,.106],[side*.087,y+.01-j*.003,.11],[side*(.154+rand()*.026),y+.025-j*.012,.074])
   }
   for(const end of [-1,1]){
     const leg=group(cat,side*.061,.22,end*.145)
     legs.push(leg)
     shadow(cat,side*.061,end*.145,.129,.16,.001).material.opacity=.81
     oval(leg,end===1?white:'#ce8447',0,-.023,0,.079,.156,end===1?.077:.12)
     oval(leg,white,0,-.127,-.012,.053,.175,.056)
     oval(leg,white,0,-.196,.007,.06,.048,.078)
   }
 }
 oval(head,white,0,-.059,.072,.069,.043,.055)
 mesh(head,loft([[-.035,0,0],[-.03,.008,.006],[-.02,.017,.008],[-.016,.013,.006],[-.015,0,0]]),'#c4766b',0,0,.108)
 line(head,lip,.0012,[0,-.033,.111],[0,-.047,.11])
 const tail=group(cat,0,.247,-.19)
 line(tail,'#ca7c3c',.023,[0,0,0],[0,.079,-.106],[.014,.228,-.15],[.026,.329,-.131],[.032,.374,-.05])
 oval(tail,white,.032,.372,-.05,.048,.047,.05)
 shadow(cat,0,0,.56,.97,.002).material.opacity=.77
 return (t:number)=>{
   cat.visible=t>=30&&t<44
   if(!cat.visible)return
   const walk=ease(t,31.6,35),phase=walk*4*Math.PI,look=ease(t,33.4,35.4)
   cat.position.set(.297-.719*walk,.019,-4.55+.069*walk)
   cat.rotation.y=-1.475+.86*ease(t,34,35.4)
   head.rotation.set(-1.06*look+.036*Math.sin(t*3),.075*Math.sin(t*2),.13*Math.sin(t*2.6),'YXZ')
   tail.rotation.z=.58+.28*Math.sin(t*2.7)
   spine.scale.y=1+.019*Math.sin(t*4)
   eyes.forEach(eye=>eye.scale.y=.83-.79*Math.exp(-((t-35.89)**2)*87))
   ears.forEach((ear,i)=>ear.rotation.x=-.18-.24*Math.exp(-((t-34.8-i*.4)**2)*42))
   legs.forEach((leg,i)=>{
     const swing=phase+[0,Math.PI*.56,Math.PI,Math.PI*1.56][i]
     leg.rotation.x=.3*Math.sin(swing)*Math.sin(walk*Math.PI)
     leg.position.y=.22+.029*Math.max(0,Math.cos(swing))*Math.sin(walk*Math.PI)
   })
 }
}
