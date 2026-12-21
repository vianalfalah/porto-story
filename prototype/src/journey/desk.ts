// Coordinates are relative to the bottom of the laptop, with +Z towards the player.
export type Box=(x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>void

const ink=0x191632,metal=0x44436b,paper=0xffdda2

export function buildDesk(box:Box){
 // Planks and the stitched border of the desk mat.
 for(let i=0;i<11;i++){
   const z=-2+i*.55
   box(0,-.35,z,21,.7,.55,i%2?0x90694d:0x855f49)
   for(let j=0;j<25;j++){
     const x=(j*73+i*43)%129/10-7
     box(x-.95,.002,z+((j*13+i*8)%9-4)*.053,.1+(i*j%7)*.086,.004,.022,j%3?0x6f493a:0xb5835d)
   }
 }
 box(0,.018,1.16,5.64,.03,3.18,0x1e2a3a)
 for(let i=-25;i<=25;i++)box(.108*i,.035,2.69,.065,.006,.018,0x637089)
 // The supports enter frame when the camera drops to the desk edge.
 box(0,-.12,3.78,21,.14,.04,0xb58865)
 box(-5.3,-3,.5,5.1,4.6,4.8,0x694839)
 box(3,-3,.3,3.7,4.6,4.2,0x49312d)
 box(0,-5.35,3,44,.2,44,0x604535)
 box(0,7,-2.35,66,30,.2,0x34536a)
 box(10,7,6,.2,30,22,0x2c4559)
}

export function buildAccessories(box:Box){
 // The pot sits on three books. Leaves grow outwards in voxel steps.
 box(-3.34,.025,-.26,1.72,.052,1.36,0x482338)
 for(let i=0;i<3;i++){
   const x=-3.44+i*.12,y=.16+i*.21
   box(x,y,-.32,1.55,.212,1.22,[0x40407a,0x267d7a,0xd24d43][i])
   box(x+.05,y,.29,1.39,.133,.02,paper)
   box(x+.05,y+.016,.304,1.37,.012,.01,0xc17e60)
   box(x+.44,y+.08,.33,.13,.065,.12,i%2?0xf56650:0xffbd52)
 }
 const pot=-3.15
 for(let i=0;i<5;i++){
   const w=.52+i*.07
   box(pot,.745+i*.115,-.32,w,.12,w,[0xb2523d,0xe3773a,0xef8d44,0xf69a4a,0xffc35d][i])
 }
 box(pot,1.28,-.32,.66,.032,.66,0x42213a)
 for(const s of [-1,1]){
   box(pot+s*.14,1,.038,.064,.088,.022,ink)
   box(pot+s*.23,.94,.042,.088,.04,.024,0xff6548)
 }
 box(pot,.925,.04,.105,.03,.022,ink)
 for(let i=0;i<9;i++){
   const angle=i*2.4
   for(let j=0;j<6;j++){
     const rise=j-Math.floor(j*j*(i%3)*.085)
     const r=j*(i%3+1)*.05
     const x=pot+Math.round(Math.cos(angle)*r*8)/8,z=-.32+Math.round(Math.sin(angle)*r*8)/8
     const w=j===5?.125:.25
     box(x,1.34+rise*.125,z,w,.128,w,[0x126050,0x177960,0x249061,0x50ad53,0x78c550,0xc4df68][j])
   }
 }
 // A mug with stepped sides and a cream rim.
 const mug=2.53
 box(mug,.042,.38,1,.02,.98,0x16132d)
 for(let i=0;i<6;i++){
   const w=i===0?.66:i===5?.87:.8
   const color=[0x9d3542,0xd6473a,0xe85d37,0xf56d3b,0xf97742,0xffd797][i]
   box(mug,.13+i*.145,.38,w,.146,w-.22,color)
   box(mug,.13+i*.145,.38,w-.22,.146,w,color)
 }
 box(mug,.93,.38,.71,.015,.55,0x462339)
 box(mug,.93,.38,.55,.015,.71,0x462339)
 for(const y of [.3,.7])box(mug+.54,y,.47,.4,.11,.126,0xff944b)
 box(mug+.74,.5,.47,.1,.48,.126,0xed683a)
 // Spiral notebook and pencil.
 box(-2.97,.07,1.66,1.52,.08,1.65,0x147779)
 box(-2.97,.135,1.66,1.42,.065,1.57,paper)
 for(let i=0;i<9;i++){
   box(-2.94,.172,1.1+i*.138,1.16,.008,.013,0xb2766d)
   box(-3.66,.167,1.1+i*.138,.16,.08,.044,ink)
   if(i<5)box(-3.45+(i%3)*.08,.177,1.06+i*.138,.19+(i%3)*.16,.009,.031,0x5d4960)
 }
 box(-2.48,.215,1.72,.08,.08,.94,0x343968)
 box(-2.48,.215,2.22,.08,.08,.09,0xff6659)
 box(-2.48,.215,1.2,.05,.05,.1,0x503347)
}

export function buildLaptop(box:Box){
 // Stepped chassis, hinges and keycaps.
 box(0,.04,1.14,3.96,.012,2.57,0x130e2a)
 box(0,.102,1.09,3.76,.12,2.42,ink)
 box(0,.163,1.09,3.68,.084,2.34,metal)
 box(0,.145,2.296,.92,.025,.015,0x605880)
 for(const s of [-1,1]){
   box(s*1.46,.22,.09,.5,.085,.18,0x24203d)
   box(s*1.836,.212,1.25,.015,.015,1.88,0x8278a2)
 }
 box(0,.21,1.84,1.12,.012,.63,0x8b86b6)
 box(0,.218,1.84,1.08,.012,.59,0x373758)
 for(let j=0;j<5;j++)for(let i=-7;i<=7;i++){
   const space=j===4&&Math.abs(i)<=2
   if(space&&i!==0)continue
   const x=i*.226,z=.33+j*.21,w=space?1.11:.206
   const accent=i===7&&j===2||j===0&&i===-7
   box(x,.235,z,w,.062,.184,ink)
   box(x,.273,z,w-.025,.024,.157,accent?0xff795b:j===0?0x655786:0x373252)
   box(x,.288,z,space?.56:.048,.006,.022,accent?paper:0xb4bbee)
 }
 box(0,1.25,-.089,3.76,2.16,.16,ink)
 box(0,1.25,-.089,3.64,2.28,.16,ink)
 box(0,2.389,-.08,3.58,.014,.13,0x79729e)
 for(const s of [-1,1])box(s*1.88,1.25,-.08,.018,2.12,.15,metal)
 // A pixel heart sticker.
 const heart=[0b0110110,0b1111111,0b1111111,0b0111110,0b0011100,0b0001000]
 heart.forEach((row,j)=>{
   for(let i=0;i<7;i++)if(row&(1<<i))box(-1.45+i*.052,.21,1.71+j*.052,.053,.008,.053,j===1&&i===1?paper:0xff5666)
 })
}
