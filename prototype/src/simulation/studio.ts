import {lightOffice} from '../office/officeCast'
import * as T from 'three'
import type {hybridOffice} from '../office/hybridOffice'
import {workDesk} from '../home/workDesk'
import {daylight,roomTime} from '../home/timeLapse'
import type {Stage} from '../home/FirstDay'

export const places={
 desk:[-1.62,-.18,-Math.PI/2], shelf:[-1.85,1.98,.04],
 phone:[.48,-1.34,.35], bed:[1.14,-.08,Math.PI/2], center:[0,.94,.68]
}
export type Place=keyof typeof places
const targets={desk:[-2.57,1.73,-.18],shelf:[-2.74,1.82,1.98],phone:[.49,1.2,-2.31],bed:[2.18,1.06,-1.21],center:[0,2.02,.94]}
const views={
 center:{yaw:.776,pitch:.49,x:0,z:0},
 desk:{yaw:.43,pitch:.46,x:-.46,z:0},
 shelf:{yaw:.58,pitch:.43,x:-.34,z:.25},
 phone:{yaw:.68,pitch:.39,x:.1,z:-.35},
 bed:{yaw:.68,pitch:.47,x:.23,z:0}
}
const blend=T.MathUtils.lerp
const ease=(p:number)=>T.MathUtils.smootherstep(p,0,1)
export function studio(canvas:HTMLCanvasElement, reduced:boolean, markers:HTMLElement){
 const mobileGame=lightOffice&&new URLSearchParams(location.search).get('office')==='roam'
 const renderer=new T.WebGLRenderer({canvas,antialias:!mobileGame,alpha:true})
 renderer.setPixelRatio(Math.min(mobileGame?1.25:2,devicePixelRatio))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.1,80)
 const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
 const paint=new T.MeshLambertMaterial(),bright=new T.MeshBasicMaterial()
 const materials:T.Material[]=[paint,bright],textures:T.Texture[]=[]
 function group(parent:T.Object3D,x=0,y=0,z=0){
   const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 const floor=group(scene),walls=group(scene),stuff=group(scene)
 const obj=new T.Object3D()
 // Batch every rigid part, including individual moving limbs, into one draw per material.
 const batches=new Map<T.Object3D,Map<T.Material,[T.Matrix4,T.Color][]>>()
 function box(g:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:string,m:T.Material=paint,angle=0){
   if(!batches.has(g))batches.set(g,new Map())
   const bucket=batches.get(g)!
   if(!bucket.has(m))bucket.set(m,[])
   obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.z=angle;obj.updateMatrix()
   bucket.get(m)!.push([obj.matrix.clone(),new T.Color(c)])
 }
 function picture(g:T.Object3D,x:number,y:number,z:number,w:number,h:number,tex:T.Texture,side=false,lit=false){
   tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter;textures.push(tex)
   const mat=lit?new T.MeshBasicMaterial({map:tex}):new T.MeshLambertMaterial({map:tex})
   materials.push(mat)
   const mesh=new T.Mesh(plane,mat)
   mesh.scale.set(w,h,1);mesh.position.set(x,y,z);if(side)mesh.rotation.y=Math.PI/2
   g.add(mesh);return mesh
 }
 function texture(w:number,h:number){
   const art=document.createElement('canvas');art.width=w;art.height=h
   return {tex:new T.CanvasTexture(art),ctx:art.getContext('2d')!}
 }
 const {tex:halo,ctx:hc}=texture(64,64)
 const grad=hc.createRadialGradient(32,32,0,32,32,32)
 grad.addColorStop(0,'#fff');grad.addColorStop(.45,'#ffffff44');grad.addColorStop(1,'#ffffff00')
 hc.fillStyle=grad;hc.fillRect(0,0,64,64)
 textures.push(halo)
 function glow(g:T.Object3D,x:number,y:number,z:number,r:number,color:string,opacity:number){
   const m=new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,depthWrite:false,opacity,color})
   const s=new T.Sprite(m);s.scale.setScalar(r);s.position.set(x,y,z);g.add(s);materials.push(m);return s
 }
 const shade=new T.MeshBasicMaterial({map:halo,color:'#261333',transparent:true,opacity:.66,depthWrite:false})
 materials.push(shade)
 function shadow(g:T.Object3D,x:number,z:number,w:number,d:number,y=.006){
   const mesh=new T.Mesh(plane,shade);mesh.rotation.x=-Math.PI/2;mesh.scale.set(w,d,1);mesh.position.set(x,y,z);g.add(mesh)
 }
 const oak='#be7050',wood='#743d39',cream='#ffe4ae',dark='#30213b',trim='#614357',gold='#ffb456',teal='#52b3ac'
 const colors=['#e05951','#339694','#f5b954','#6a74ba','#b5587c',cream]
 box(floor,0,-.26,0,6.86,.35,6.25,dark)
 box(floor,0,-.26,0,6.88,.09,6.27,oak)
 box(floor,0,-.49,0,6.55,.16,5.98,'#241c37')
 const interior=group(scene)
 interior.visible=false
 box(interior,0,-.08,6,6.8,.1,6,'#743d39')
 for(let i=0;i<32;i++){
   const boards=i<16?floor:interior
   const z=-2.9+i*.38
   for(let x=-3.39,j=0;x<3.38;j++){
     const w=Math.min(3.39-x,j?2.51:1+(i*7%14)/8)
     box(boards,x+w/2,-.055,z,w-.016,.11,.369,['#ca805a','#df9663','#d58a61','#e49b6d','#d78e5f'][(i*3+j*7)%5])
     if(w>1)box(boards,x+.45,.001,z+.085,.56,.003,.014,'#bb704b')
     x+=w
   }
 }
 // Woven rug with stepped diamonds and tassels.
 for(const [i,c] of ['#6c3149','#c34e57','#f9ae6a','#963e56','#b54958'].entries())
   box(floor,.33,.009+i*.006,1.13,3.69-i*.135,.012,2.34-i*.135,c)
 for(let j=0;j<3;j++)for(let i=-3;i<=3;i++){
   box(floor,.33+(j-1)*.96,.041,1.13+i*.126,.133*(7-2*Math.abs(i)),.006,.128,'#f9ae6a')
   if(Math.abs(i)<3)box(floor,.33+(j-1)*.96,.045,1.13+i*.126,.132*(5-2*Math.abs(i)),.006,.128,'#963e56')
 }
 for(let i=0;i<22;i++)for(const z of [-.09,2.35])box(floor,-1.36+.16*i,.013,z,.09,.014,.13,cream)
 box(walls,-3.31,1.79,0,.2,3.62,6.22,'#486585')
 box(walls,0,1.79,-3.01,6.8,3.62,.2,'#537893')
 for(const [y,size,c] of [[.1,.2,trim],[.23,.055,oak],[3.56,.16,dark],[3.66,.07,oak]] as const){
   box(walls,-3.28,y,0,.29,size,6.23,c);box(walls,0,y,-2.98,6.84,size,.29,c)
 }
 for(const [x,z] of [[-3.28,3.03],[3.32,-2.98],[-3.23,-2.92]])box(walls,x,1.79,z,.25,3.58,.25,trim)
 // Pixel skyline seen through the window.
 const {tex:sky,ctx}=texture(144,80)
 function skyline(night:number,hour=night?21:10,dusk=0,dawn=0){
   const grad=ctx.createLinearGradient(0,0,0,80)
   const tint=(am:string,day:string,pm:string,blue:string)=>'#'+new T.Color(day).lerp(new T.Color(am),dawn).lerp(new T.Color(pm),dusk).lerp(new T.Color(blue),night).getHexString()
   grad.addColorStop(0,tint('#867ebf','#448fec','#703a91','#080e36'))
   grad.addColorStop(.38,tint('#ffc1b6','#9addff','#ff6554','#1c2862'))
   grad.addColorStop(.72,tint('#fff0ac','#fff5d6','#ffac37','#55468b'))
   grad.addColorStop(1,tint('#ffac77','#ffbd89','#ff7337','#a06595'))
   ctx.fillStyle=grad;ctx.fillRect(0,0,144,80)
   const arc=((hour+6)%12)/12
   const cx=Math.round(5+134*arc),cy=Math.round(62-47*Math.sin(arc*Math.PI))
   const halo=ctx.createRadialGradient(cx,cy,5,cx,cy,29)
   halo.addColorStop(0,night>.5?'#a0bcff91':'#fff6baba')
   halo.addColorStop(1,'#ffffff00')
   ctx.fillStyle=halo;ctx.fillRect(0,0,144,80)
   ctx.fillStyle=night>.5?'#dbeeff':'#fffad0'
   for(let y=-8;y<=8;y++){const r=Math.round(Math.sqrt(68-y*y));ctx.fillRect(cx-r,cy+y,2*r,1)}
   for(let i=0;i<25;i++){
     ctx.fillStyle='#ffffff99'
     ctx.globalAlpha=night;ctx.fillRect(i*57%144,i*19%44,1,1)
     ctx.globalAlpha=1-night;ctx.fillRect(Math.floor(i*57+hour*7)%168-24,i*19%44,8+i%16,2)
   }
   ctx.globalAlpha=1
   for(let i=0;i<2;i++)for(let j=0;j<18;j++){
     const h=8+((j*j*3+j*7+9*i)%24)+9*(1-i)
     ctx.fillStyle=i?'#373965':'#635380'
     ctx.globalAlpha=.75+.25*night;ctx.fillRect(j*9,80-h,8,h)
     for(let k=0;k<h-3;k+=5){
       ctx.globalAlpha=.15+.85*ease(night*2+dusk*.54-((k*3+j*7)%11)/14)
       ctx.fillStyle=(k+j)%3?'#ffd993':'#9594c7';ctx.fillRect(j*9+2,82-h+k,2,2)
     }
   }
   ctx.globalAlpha=1;sky.needsUpdate=true
 }
 skyline(0)
 box(walls,1.33,2.06,-2.86,3.27,2.22,.14,wood)
 picture(walls,1.33,2.06,-2.779,3,1.97,sky,false,true)
 for(const x of [-.19,1.33,2.85])box(walls,x,2.09,-2.74,.083,2.12,.1,oak)
 for(const y of [1.03,2.62,3.1])box(walls,1.33,y,-2.73,3.18,.081,.11,oak)
 box(walls,1.33,.985,-2.69,3.5,.12,.41,'#ed9863')
 box(walls,1.33,3.27,-2.66,3.79,.075,.08,dark)
 const windowTrim=group(walls)
 for(const x of [-.3,2.97])for(let i=0;i<5;i++){
   box(windowTrim,x+.102*(i-2),2.15,-2.57+.076*(i%2),.13,2.31-i%3*.056,.13,i%2?'#bb4650':'#ea7055')
   box(windowTrim,x+.102*(i-2),1.72,-2.46,.12,.105,.12,gold)
 }
 const loader=new T.TextureLoader()
 const gallery=group(walls)
 const portraits=['portrait','portrait-wink','portrait-witch'].map((name,i)=>{
   const z=2.19-i*1.05,h=i?.91:1.31
   box(gallery,-3.165,2.48,z,.075,h+.14,1.02,dark)
   box(gallery,-3.12,2.48,z,.028,h+.043,.92,cream)
   const original=loader.load('/'+name+'.png')
   const frame=picture(gallery,-3.098,2.48,z,.87,h,original,true,true)
   return frame
 })
 function plant(g:T.Object3D,x:number,y:number,z:number,s:number){
   box(g,x,y+s*.17,z,s*.38,s*.34,s*.38,'#cf6243')
   box(g,x,y+s*.33,z,s*.45,.09*s,s*.45,cream)
   for(let j=-2;j<=2;j++)box(g,x+.11*s*j,y+s*(.615-.055*Math.abs(j)),z+.11*s*(j%2),.15*s,(.56-.08*Math.abs(j))*s,.15*s,['#248473','#6bbc76','#9ac855','#51ac6a','#207e61'][j+2],paint,-j*.53)
 }
 function books(x:number,y:number,z:number,count:number,s=1){
   for(let j=0;j<count;j++){
     const h=(.25+j*13%5*.028)*s
     box(stuff,x,y+h/2,z+j*.093*s,.26*s,h,.081*s,colors[j%6])
     box(stuff,x+.13*s,y+h*.7,z+j*.093*s,.012,.027*s,.081*s,cream)
   }
 }
 // Bookcase and little mecha figures.
 box(stuff,-2.85,.68,2.04,.6,1.35,1.41,wood)
 for(let j=0;j<3;j++){
   box(stuff,-2.53,.28+j*.41,2.04,.08,.35,1.27,dark)
   books(-2.47,.1+j*.41,1.49,12-j*2,.92)
 }
 box(stuff,-2.77,1.39,2.04,.83,.1,1.56,oak)
 const voxelProps=group(stuff)
 plant(voxelProps,-2.73,1.44,2.32,.96)
 for(let i=0;i<3;i++)box(stuff,-2.69,1.49+i*.095,1.77,.42,.09,.39,colors[i+1])
 for(const y of [1.94,2.79]){
   box(walls,-2.97,y,-1.65,.56,.078,1.79,oak)
   for(let i=0;i<3;i++){
     const z=-2.12+i*.48,c=colors[i+Number(y>2)]
     box(walls,-2.91,y+.095,z,.31,.09,.37,dark)
     box(walls,-2.91,y+.23,z,.19,.26,.18,c)
     box(walls,-2.91,y+.43,z,.24,.21,.25,cream)
     box(walls,-2.78,y+.43,z,.02,.063,.2,dark)
     for(const sign of [-1,1]){
       box(walls,-2.91,y+.33,z+sign*.145,.2,.115,.13,c)
       box(walls,-2.82,y+.55,z+sign*.11,.05,.14,.038,gold)
     }
   }
 }
 const bulbs=[]
 for(let i=0;i<=60;i++){
   const x=-3+i*.103,y=3.46-.58*Math.sin(i*Math.PI/60)
   box(windowTrim,x,y,-2.36,.109,.023,.024,dark)
   if(i%5===0){
     box(windowTrim,x,y-.076,-2.36,.042,.145,.04,dark)
     box(windowTrim,x,y-.16,-2.36,.087,.119,.087,'#ffefab',bright)
     bulbs.push(glow(walls,x,y-.16,-2.3,.63,'#ffad46',.82))
   }
 }
 // Desk, notebook, steaming coffee and single laptop.
 shadow(stuff,-2.45,-.18,2.5,4)
 box(stuff,-2.61,.89,-.18,1.15,.14,2.73,oak)
 for(const z of [-1.36,1.01])box(stuff,-2.62,.43,z,.98,.87,.19,wood)
 box(stuff,-2.46,.969,-.18,.78,.018,1.38,'#39304c')
 box(stuff,-2.45,1.003,-.18,.65,.055,1.02,'#797592')
 const lid=group(stuff,-2.76,1.02,-.18)
 box(lid,0,.335,0,.065,.67,1.02,dark)
 box(lid,.04,.33,0,.024,.55,.93,'#333460',bright)
 const editor=group(stuff),cv=group(stuff),interview=group(stuff)
 cv.visible=interview.visible=false
 for(const [i,z] of [.045,-.405].entries()){
   box(interview,-2.697,1.38,z,.01,.41,.41,i?'#8b78ad':'#47acbc',bright)
   box(interview,-2.685,1.42,z,.01,.17,.16,dark,bright)
   box(interview,-2.673,1.39,z,.01,.13,.13,cream,bright)
   box(interview,-2.685,1.25,z,.01,.14,.26,i?gold:'#504979',bright)
 }
 box(interview,-2.697,1.12,-.18,.01,.05,.14,'#ff6868',bright)
 box(cv,-2.697,1.35,-.18,.01,.48,.39,'#ffefd5',bright)
 box(cv,-2.685,1.49,-.08,.01,.108,.094,'#e28363',bright)
 for(let j=0;j<4;j++)box(cv,-2.685,1.39-j*.073,-.17,.01,.028,j===0?.22:.29,'#576187',bright)
 for(let i=0;i<6;i++)box(editor,-2.697,1.55-i*.077,.1-.05*(i%2),.01,.035,.18+(i*7%5)*.054,['#ffb971','#6eeaff','#ff7fa6'][i%3],bright)
 for(let j=0;j<4;j++)for(let k=0;k<10;k++)box(stuff,-2.65+j*.088,1.04,-.57+k*.087,.068,.015,.07,dark)
 const guide=group(editor,-2.68,1.49,.04)
 box(guide,0,0,0,.02,.018,.51,'#6dffe3',bright)
 for(let j=0;j<4;j++)box(guide,.01,.018*j,.28-.01*j,.02,.019,.023+j*.016,cream,bright)
 const laptopGlow=glow(stuff,-2.58,1.32,-.18,1.82,'#75cdff',.28)
 plant(voxelProps,-2.86,.96,.81,.88)
 box(voxelProps,-2.27,1,.77,.34,.061,.47,cream)
 box(voxelProps,-2.19,1.04,.77,.038,.04,.39,'#39559d')
 box(voxelProps,-2.34,1.08,-.98,.21,.235,.21,'#ff7650')
 box(voxelProps,-2.34,1.2,-.98,.22,.02,.22,cream);box(voxelProps,-2.34,1.218,-.98,.18,.017,.18,wood)
 box(voxelProps,-2.34,1.09,-1.108,.051,.113,.088,oak)
 box(voxelProps,-2.94,1.39,-1.21,.058,.93,.058,trim)
 box(voxelProps,-2.81,1.86,-1.21,.32,.066,.071,trim)
 box(voxelProps,-2.63,1.8,-1.21,.31,.2,.31,'#ee7250')
 box(voxelProps,-2.63,1.68,-1.21,.34,.05,.34,cream,bright)
 glow(voxelProps,-2.63,1.64,-1.21,1.16,'#ffb352',.65)
 const chair=group(voxelProps,-1.62,0,-.18)
 box(chair,0,.28,0,.1,.54,.1,dark)
 box(chair,0,.1,0,.66,.075,.11,dark);box(chair,0,.1,0,.11,.075,.66,dark)
 box(chair,0,.53,0,.66,.14,.66,'#47435d');box(chair,.31,.88,0,.119,.78,.65,'#373052')
 // Bed and bedside table.
 shadow(stuff,2.14,-.96,3.59,4.54)
 box(stuff,2.12,.29,-1.02,1.93,.44,3.44,wood)
 box(stuff,2.12,.67,-2.65,2,1.32,.15,oak)
 box(stuff,2.12,.57,-1.01,1.91,.26,3.35,cream)
 box(voxelProps,2.12,.765,-2.11,1.38,.23,.69,'#fff2d9')
 box(voxelProps,2.12,.69,-.52,1.97,.23,2.42,'#35669b')
 box(voxelProps,2.12,.807,-1.46,2,.11,.38,'#81b8cd')
 for(const z of [-.98,.14,.36])box(voxelProps,2.12,.808,z,1.98,.018,.072,'#67a3bf')
 box(stuff,.49,.34,-2.32,.84,.68,.72,wood)
 box(stuff,.49,.724,-2.32,.94,.1,.79,oak)
 for(const y of [.26,.54]){
   box(stuff,.49,y,-1.947,.73,.239,.053,oak)
   box(stuff,.49,y,-1.9,.126,.049,.06,gold)
 }
 const phone=group(stuff)
 box(phone,.46,.798,-2.216,.192,.048,.34,dark)
 box(phone,.46,.83,-2.216,.16,.016,.29,'#76fff4',bright)
 plant(voxelProps,-1.26,0,-2.25,1.78)
 const cat=group(voxelProps,2.4,.83,-.35)
 box(cat,0,.174,0,.67,.34,.44,cream);box(cat,-.2,.21,.17,.37,.34,.35,'#fff6ed')
 for(const s of [-1,1]){
   box(cat,-.2+s*.129,.397,.18,.105,.12,.09,'#fff6ed')
   box(cat,-.2+s*.09,.215,.351,.058,.025,.018,wood)
 }
 box(cat,-.2,.163,.351,.043,.025,.018,'#fb918b')
 const tail=group(cat,.34,.095,.16)
 box(tail,-.13,0,.1,.49,.153,.13,'#fff6ed')
 box(tail,-.37,0,.1,.09,.147,.13,'#faac67')
 for(const x of [-.33,-.07])box(cat,x,.398,.229,.06,.072,.018,'#fb918b')
 // Hooded Vian faces local +Z. Hips and shoulders pivot separately.
 const hero=group(scene),body=group(hero,0,.6),head=group(body,0,.86)
 const navy='#283353',hood='#38476c',hair='#342034',skin='#ffb584'
 box(body,0,.25,0,.55,.62,.36,navy)
 box(body,0,.45,0,.62,.18,.42,hood)
 box(body,0,.15,.186,.36,.17,.046,hood)
 const scarf=group(body,0,.52,0)
 box(scarf,0,-.026,0,.716,.127,.76,'#d84342')
 box(scarf,0,.02,0,.72,.047,.76,'#ff7450')
 box(scarf,.18,-.16,-.331,.14,.34,.065,'#c83244',paint,-.18)
 box(scarf,.15,-.316,-.332,.14,.058,.069,'#ff7845',paint,-.18)
 box(head,0,0,-.064,.794,.73,.706,navy)
 box(head,0,.378,-.07,.655,.082,.58,hood)
 box(head,0,.055,.185,.724,.585,.353,hair)
 box(head,0,-.084,.254,.613,.45,.26,skin)
 box(head,0,.172,.402,.607,.106,.08,hair)
 for(let j=0;j<4;j++)box(head,-.25+.144*j,.135,.411,.155,.1+[.18,.06,.125,0][j],.095,j===0?'#55303a':hair)
 const eyes=group(head,0,-.084,.4)
 box(head,0,-.22,.395,.082,.022,.03,'#9d513f')
 const legs:T.Group[]=[],arms:T.Group[]=[],elbows:T.Group[]=[]
 for(const sign of [-1,1]){
   box(body,sign*.091,.36,.212,.029,.208,.032,cream)
   box(head,sign*.36,-.067,.212,.085,.53,.236,hood)
   box(head,sign*.195,-.16,.389,.104,.043,.021,'#ef8165')
   box(eyes,sign*.14,0,0,.068,.12,.04,'#251936')
   box(eyes,sign*.14,.032,.023,.026,.032,.008,'#fffcec')
   const leg=group(body,sign*.139,0,0),arm=group(body,sign*.341,.492)
   legs.push(leg);arms.push(arm)
   box(leg,0,-.25,0,.239,.528,.28,'#20223b')
   box(leg,0,-.48,.051,.247,.16,.384,teal)
   box(leg,0,-.568,.051,.254,.059,.395,cream)
   const elbow=group(arm,0,-.247)
   elbows.push(elbow)
   box(arm,0,-.123,0,.19,.286,.245,hood)
   box(elbow,0,-.096,0,.186,.236,.224,hood)
   box(elbow,0,-.244,0,.165,.133,.197,skin)
 }
 const held=group(body,0,.52,.53),book=group(body,0,.46,.53)
 box(held,0,0,0,.225,.37,.054,'#14213e')
 box(held,.065,.126,.031,.052,.052,.014,'#62ccee',bright)
 box(held,0,0,-.03,.187,.317,.008,'#83fffa',bright)
 glow(held,0,.1,-.1,.79,'#70d7ff',.44)
 box(book,0,0,0,.62,.33,.079,teal)
 box(book,0,0,-.04,.6,.3,.054,cream)
 box(book,0,0,.042,.058,.33,.016,'#238a81')
 box(book,.14,.05,.042,.16,.055,.016,cream)
 book.rotation.x=-.56;held.rotation.x=-.32
 const smile=group(head,0,-.227,.407)
 box(smile,0,0,0,.118,.046,.018,'#aa4143')
 for(const i of [-1,1])box(smile,i*.067,.022,0,.035,.045,.017,'#aa4143')
 const foot=group(scene)
 shadow(foot,0,0,1.7,1.06,.055)
 // Carry the pixel portal into the room as a ring of rising gold sparks.
 const sparks=group(scene,places.center[0],0,places.center[1])
 glow(sparks,0,.84,0,2.6,'#ffbd50',.56)
 for(let i=0;i<28;i++){
   const a=i*Math.PI/14
   box(sparks,.84*Math.cos(a),(i%5)*.21,.84*Math.sin(a),.055,i%3?.08:.22,.055,i%2?cream:gold,bright)
 }
 const meshes:T.InstancedMesh[]=[]
 batches.forEach((parts,g)=>parts.forEach((arr,m)=>{
   const mesh=new T.InstancedMesh(cube,m,arr.length)
   arr.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
   mesh.castShadow=mesh.receiveShadow=m===paint;g.add(mesh);meshes.push(mesh)
 }))
 batches.clear()
 const ambient=new T.HemisphereLight('#fff6ee','#f6a8b7',1.93)
 const sun=new T.DirectionalLight('#ffdbab',2.16)
 sun.position.set(4,7,3);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.1,far:21})
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.016;sun.shadow.bias=-.0003
 const deskLight=new T.PointLight('#ffad57',2.35,3.5),sunset=new T.PointLight('#ff9b71',5,6)
 deskLight.position.set(-2.56,1.59,-1.19);sunset.position.set(1.42,2.07,-2.26)
 scene.add(sun,ambient,deskLight,sunset)
 let hour=8,targetHour=8,night=0,angle=0,zoom=0,start=performance.now()
 let pose='idle',scratch=0,sleep=0,calling=0,look=0
 const screenLight=new T.PointLight('#78cfff',0,2.3)
 screenLight.position.set(-2.47,1.41,-.18)
 scene.add(screenLight)
 const target=new T.Vector3(),aim=new T.Vector3(),focus=new T.Vector3()
 let from:Place='center',to:Place='center',began=start,done:(()=>void)|null=null
 function move(place:Place,cb:()=>void){
   from=to;to=place;done=cb;began=performance.now()
 }
 let work:ReturnType<typeof workDesk>|undefined,elapsed=0
 let player:Parameters<ReturnType<typeof hybridOffice>['render']>[6]
 let speaker:'vian'|'senior'|undefined,idle=0,speaking=false
 let office:ReturnType<typeof hybridOffice>|undefined,shift=-1,renderedShift=-1
 const finalMorning=(seconds:number)=>1.65*(1-Math.exp(-seconds/4.6))
 let stage:Stage='enter',since=0,skyTick=-1
 let frame=0,last=0
 const size=new T.Vector2()
 function tick(now:number){
   frame=requestAnimationFrame(tick)
   if(document.hidden||now-last<(work?14:30))return
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   // Keep the drawing buffer stable while CSS expands the diorama.
   const rw=work?Math.round(innerWidth*1.32):w,rh=work?Math.round(innerHeight*1.28):h
   const resized=renderer.getSize(size).x!==rw||size.y!==rh
   if(work){
     // Keep the walk and camera on the same visible clock as the story.
     if(document.querySelector('dialog[open]')){last=now;return}
     if(last&&now-last<1000)elapsed+=(now-last)/1000
   }
   if(office&&shift>=5){
     if(resized)renderer.setSize(rw,rh,false)
     if(renderedShift===shift&&!resized&&!office.dirty)return
     renderedShift=shift
     last=now
     office.render(renderer,shift,w/h,speaker,idle,speaking,player)
     if(!reduced)office.transition(renderer,shift)
     return
   }
   if(work&&to!=='desk'&&(reduced||elapsed>=.53)){
     celebrate=0;move('desk',()=>{})
   }
   if(reduced&&!resized&&!done&&last&&last-start>1800&&Math.abs(angle-yaw)<.001&&(work||hour===targetHour)&&Math.abs(zoom-close)<.001)return
   if(resized)renderer.setSize(rw,rh,false)
   const dt=Math.min(.08,(now-last)/1000);last=now
   const t=reduced?0:(now-start)/1000,entry=reduced||work?1:ease(t/1.95)
   floor.scale.setScalar(reduced||work?1:.4+.6*ease(t/.65))
   walls.scale.y=reduced||work?1:.001+.999*ease((t-.33)/.85)
   stuff.scale.y=reduced||work?1:.001+.999*ease((t-.74)/.95)
   voxelProps.position.y=reduced||work?0:1.3*(1-ease((t-1)/.84))
   if(!work)voxelProps.visible=reduced||t>=1
   hero.scale.setScalar(reduced||work?1:ease((t-.73)/.65))
   sparks.visible=!work&&!reduced&&!cv.visible&&t>.65&&t<2
   if(sparks.visible){
     sparks.scale.setScalar(ease((t-.65)/.35)*(1-ease((t-1.25)/.75)))
     sparks.position.y=.08+2.15*ease((t-.87)/1.16)
     sparks.rotation.y=t*1.7
   }
   cat.scale.y=1+Math.sin(t*2.35)*.04
   tail.rotation.y=.15*Math.sin(t*2)
   scarf.visible=!work
   if(work){
     const rise=work.reveal(elapsed,reduced)
     sparks.visible=rise>0&&rise<1
     sparks.position.set(places.desk[0],rise*2,places.desk[1])
     sparks.scale.setScalar(Math.sin(rise*Math.PI)*.78)
     sparks.rotation.y=elapsed*2
   }
   const damp=reduced?1:1-Math.exp(-dt*4)
   angle=blend(angle,yaw,damp);zoom=blend(zoom,close,damp)
   // Let the final morning settle before switching the clock to real time.
   const local=elapsed-since
   const time=work?roomTime(stage,office?office.morning+shift/3600:stage==='2022'?finalMorning(local):local,reduced):null
   const diff=(targetHour-hour+36)%24-12
   hour=reduced||Math.abs(diff)<.02?targetHour:(hour+diff*(1-Math.exp(-dt*2.5))+24)%24
   const light=time??daylight(hour)
   night=light.night
   const {dusk,dawn,lamps}=light
   const skyFrame=Math.floor(light.hour*12)
   if(skyFrame!==skyTick){skyTick=skyFrame;skyline(night,light.hour,dusk,dawn)}
   const sunAngle=light.hour*Math.PI/12
   sun.position.set(5*Math.sin(sunAngle),5-3*Math.cos(sunAngle),3)
   const awake=time?time.activity!=='sleep':to!=='bed'
   deskLight.intensity=blend(deskLight.intensity,awake?.55+lamps*2.6:.04,reduced?1:1-Math.exp(-dt*8))
   for(const bulb of bulbs)bulb.material.opacity=.09+lamps*.9
   screenLight.intensity=work?0:.08+night*.67
   laptopGlow.material.opacity=.13+night*.44
   ambient.intensity=1.93-night*(time?1.26:1.03)-dusk*.36
   ambient.color.set('#fff6ee').lerp(rose,dusk).lerp(moon,night)
   sun.intensity=(2.16-night*1.75)*(1-dusk*.22)
   sun.color.set('#ffdbab').lerp(honey,dawn).lerp(sunrise,dusk).lerp(moon,night)
   sunset.color.set('#ff9b71').lerp(sunrise,dusk).lerp(blue,night)
   sunset.intensity=1.25+night*1.7+dusk*8+dawn*4
   const a=places[from],b=places[to]
   const distance=Math.hypot(b[0]-a[0],b[1]-a[1])
   const p=reduced||!done?1:Math.min(1,work?(elapsed-.53)/1.46:(now-began)/(distance*242+530))
   const step=ease((p-.08)/.73)
   const cheer=work?celebrate*zoom*(1-ease(elapsed/.52)):celebrate*Number(to==='center')*ease((p-.65)/.35)
   smile.visible=cheer>.4
   const walk=distance?Math.sin(step*Math.PI):0,swing=Math.sin(step*Math.PI*distance*1.84)*walk
   const seated=(from==='desk'?1-ease(p/.22):0)+(to==='desk'?ease((p-.78)/.22):0)
   const nap=(from==='bed'?1-ease(p/.26):0)+(to==='bed'?ease((p-.74)/.26):0)
   const reading=to==='phone'||to==='shelf'?ease((p-.72)/.28):0
   held.visible=to==='phone'&&reading>.5;phone.visible=!held.visible
   scratch=blend(scratch,pose==='stuck'&&!work?seated:0,damp)
   sleep=blend(sleep,pose==='sleep'&&!work?seated:0,damp)
   calling=blend(calling,pose==='call'&&held.visible?reading:0,damp)
   held.position.set(.469*calling,.52+.246*calling,.53-.417*calling)
   held.rotation.set(-.32*(1-calling),1.57*calling,0)
   guide.visible=pose==='help'&&!work
   guide.position.y=1.52-.077*Math.floor(t%4)
   book.visible=to==='shelf'&&reading>.5
   hero.position.set(blend(a[0],b[0],step)+nap*.36,.052+.076*Math.abs(swing)+nap*.85,blend(a[1],b[1],step))

   // Walk around the chair back on the way to and from the desk.
   if(from==='desk'||to==='desk')hero.position.z+=Math.sin(Math.PI*step)*.47
   foot.position.copy(hero.position);foot.position.y=0
   const dir=distance?Math.atan2(b[0]-a[0],b[1]-a[1]):a[2]
   const turn=(a:number,b:number,t:number)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t
   hero.rotation.y=turn(turn(a[2],dir,ease(p/.26)),b[2],ease((p-.67)/.26))
   body.position.y=.6+.014*Math.sin(t*2.64)-.018*seated-.22*nap
   head.rotation.x=.05+.15*seated+.3*reading+.17*nap+.036*Math.sin(t*1.68)
   body.rotation.x=1.12*sleep
   body.position.y+=.12*sleep
   head.rotation.x+=.26*sleep
   head.rotation.z=-.13*scratch+.14*calling+.36*sleep
   head.rotation.y=-.27*scratch+.08*Math.sin(t*2)*reading
   eyes.scale.y=t%4.1>3.93||nap>.9||sleep>.7?.13:1
   for(let i=0;i<2;i++){
     arms[i].rotation.z=(i?1:-1)*(cheer*(2.28+.15*Math.sin(t*7))-reading*.35)
     legs[i].rotation.x=-body.rotation.x+swing*(i?1:-1)*.66-1.54*(seated+nap)
     arms[i].rotation.order='ZXY'
     arms[i].rotation.y=(i?-1:1)*reading*.39
     const typing=seated*(1-sleep)*(1-scratch)
     const reach=i?Math.min(1,calling+scratch):0
     arms[i].rotation.x=swing*(i?-1:1)*.6-1.26*seated-1.6*reading*(i?1:1-calling)-nap-.57*sleep
     elbows[i].rotation.x=-.23*seated+.54*sleep+.105*Math.sin(i*3+t*13)*typing
     if(reach){
       // Lift the elbow out past the hood and bend the forearm back toward the ear.
       const onPhone=calling>.5
       arms[i].rotation.z=blend(arms[i].rotation.z,onPhone?-.62:-.39,reach)
       arms[i].rotation.y*=1-reach
       arms[i].rotation.x=blend(arms[i].rotation.x,onPhone?-1.58:-2.48+.18*Math.sin(t*10),reach)
       elbows[i].rotation.x=blend(elbows[i].rotation.x,onPhone?-2.18:-1.09,reach)
     }
   }
   const previous=views[from],view=views[to],pan=work?ease((elapsed-.32)/2.18):ease(p)
   const active=blend(from==='center'?0:1,to==='center'?0:1,pan)
   const studying=!work&&(to==='phone'||to==='desk'||to==='shelf')
   const hold=1-ease(((now-began)/1000-3.1)/1.35)
   look=work?0:blend(look,studying&&!reduced&&!close?hold*pan:0,damp)
   const azimuth=blend(.28,blend(previous.yaw,view.yaw,pan),entry)+angle+(to==='desk'?.31:0)*look
   const altitude=blend(.37,blend(previous.pitch,view.pitch,pan),entry)-.06*zoom
   // Fit the room to the visible frame, excluding the canvas bleed.
   let span=Math.max((9.36-1.16*active)*w/markers.clientWidth,(8-.55*active)*w/markers.clientHeight)
     *blend(.86+.14*entry,.65,zoom)*(1-.22*look)
   if(work)focus.set(blend(a[0],b[0],pan),1.19,blend(a[1],b[1],pan))
   else focus.set(hero.position.x,1.19,hero.position.z)
   target.set(blend(previous.x,view.x,pan),1.56,blend(previous.z,view.z,pan)).lerp(focus,zoom)
   if(look>.001){
     const [x,y,z]=targets[to]
     aim.set(x,y,z).lerp(focus,.56)
     target.lerp(aim,look)
   }
   // Keep the outermost selectable objects inside the camera during close-ups.
   if(!work&&!close){
     const right=Math.cos(azimuth),back=Math.sin(azimuth)
     const edge=(id:Place)=>targets[id][0]*right-targets[id][2]*back
     const left=edge('shelf'),end=Math.max(edge('bed'),edge('phone'))
     const visible=markers.clientWidth/w
     const margin=Math.max(24,Math.min(48,innerWidth*.03))+4
     span=Math.max(span,(end-left)*w/Math.max(1,markers.clientWidth-2*margin))
     const half=span*(visible/2-margin/w)
     const center=target.x*right-target.z*back
     const offset=T.MathUtils.clamp(center,end-half,left+half)-center
     target.x+=offset*right;target.z-=offset*back
   }
   camera.left=-span/2;camera.right=span/2;camera.top=span*h/w/2;camera.bottom=-camera.top
   camera.updateProjectionMatrix()
   camera.position.set(Math.sin(azimuth)*Math.cos(altitude),Math.sin(altitude),Math.cos(azimuth)*Math.cos(altitude)).multiplyScalar(16).add(target)
   camera.lookAt(target)
   const workView=work&&time?work.view(elapsed,camera,target,w,h,dt,reduced,time):camera
   if(work){
     gallery.position.z=-.38*(reduced?1:ease((elapsed-1.4)/2.7))
     for(const frame of portraits)frame.material.color.setScalar(.94-.58*night)
   }
   if(office&&work&&time){
     work.pack(shift,reduced)
   }
   if(work&&time)work.render(renderer,workView,time,elapsed,reduced)
   else renderer.render(scene,workView)
   if(office&&!reduced)office.transition(renderer,shift)
   markers.querySelectorAll<HTMLElement>('[data-place]').forEach(btn=>{
     const [x,y,z]=targets[btn.dataset.place as Place]
     if(btn.classList.contains('mail-notice')&&held.visible){
       head.getWorldPosition(aim)
       aim.y+=.53
     }
     else aim.set(x,y,z)
     aim.project(camera)
     btn.style.left=Math.round((aim.x+1)*.5*w+canvas.offsetLeft)+'px'
     btn.style.top=Math.round((1-aim.y)*.5*h+canvas.offsetTop)+'px'
   })
   if(done&&p>=1){const cb=done;done=null;cb()}
 }
 const sunrise=new T.Color('#ff642d'),moon=new T.Color('#81a9ff'),blue=new T.Color('#719cff')
 const rose=new T.Color('#ffacbc'),honey=new T.Color('#ffbd71')
 let yaw=0,close=0,celebrate=0
 frame=requestAnimationFrame(tick)
 return {
   move,
   work(next:Stage,en=false){
     if(!work){
       renderer.localClippingEnabled=true
       work=workDesk(scene,hero,voxelProps,interior,lid)
       if(next==='2022'){elapsed=46;work.wide()}
       shadow(scene,-2.87,.84,.75,.78,.966)
       shadow(scene,-2.35,-.98,.53,.55,.967)
       shadow(scene,-1.65,-.18,1.65,1.4,.011)
       shadow(scene,-2.8,2.06,1.84,2.7,.009)
       shadow(scene,.5,-2.26,1.86,1.5,.009)
       shadow(scene,-1.26,-2.25,1.5,1.25,.009)
       if(!last)zoom=1
       editor.visible=cv.visible=interview.visible=laptopGlow.visible=false
       from=to;close=1;celebrate=1;yaw=0
     }
     if(reduced)last=0
     stage=next;since=elapsed;skyTick=-1
     work.set(stage,en)
   },
   hybrid(create:typeof hybridOffice){
     if(!work)this.work('2022')
     office=create(scene,work!,finalMorning(elapsed-since))
     shift=0;last=0
     return (seconds:number,who?:typeof speaker,time=0,typing=false,avatar?:typeof player)=>{
       if(avatar||player||who!==speaker||time!==idle||typing!==speaking)renderedShift=-1
       player=avatar;speaker=who;idle=time;speaking=typing
       shift=seconds
     }
   },
   update(turn:number,nextHour:number,detail:boolean,screen:'cv'|'editor'|'interview',action:string){
     cv.visible=screen==='cv';editor.visible=screen==='editor';interview.visible=screen==='interview'
     last=0; yaw=turn*.27
     if((pose!==action||targetHour!==nextHour)&&!done)began=performance.now()
     pose=action;targetHour=nextHour
     close=detail?1:0;celebrate=Number(action==='cheer')
   },
   dispose(){
     cancelAnimationFrame(frame);office?.dispose();work?.dispose()
     meshes.forEach(m=>m.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose())
     plane.dispose();cube.dispose();renderer.dispose()
   }
 }
}
