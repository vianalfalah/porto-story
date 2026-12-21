import * as T from 'three'

function texture(canvas:HTMLCanvasElement,pixel=false){
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 if(pixel)map.magFilter=T.NearestFilter
 return map
}

// Video tiles repeat the jackets and hair colours of the three classmates.
export function callScreen(en:boolean){
 const canvas=document.createElement('canvas')
 canvas.width=1280;canvas.height=720
 const ctx=canvas.getContext('2d')!
 function rect(x:number,y:number,w:number,h:number,color:string){
   ctx.fillStyle=color
   ctx.fillRect(x,y,w,h)
 }
 rect(0,0,1280,720,'#171731')
 rect(30,85,944,536,'#0b1020')
 ctx.font='bold 32px monospace'
 ctx.fillStyle='#fff1cb'
 ctx.fillText(en?'COMPUTER SCIENCE   /   2020':'INFORMATIKA   /   2020',34,54)
 ctx.fillStyle='#69dfb7'
 ctx.fillText(en?'● ONLINE':'● DARING',1075,54)
 for(const [i,coat] of ['#ffac3c','#1aada2','#477cc9'].entries()){
   const hair=i===1?'#482439':'#19172f',skin=i===1?'#cb8055':'#ffb37d'
   ctx.save()
   ctx.translate(1000,85+i*183)
   rect(0,0,250,170,['#52598c','#95586c','#455b88'][i])
   rect(74,42,102,i===1?119:53,hair)
   rect(58,136,134,34,coat)
   rect(73,125,104,27,i===2?'#f85035':coat)
   rect(83,57,84,68,skin)
   rect(74,33,102,38,hair)
   rect(88,23,75,12,hair)
   rect(83,68,24,12,hair)
   rect(102,91,9,14,hair)
   rect(140,91,9,14,hair)
   if(i===1)rect(147,64,25,8,'#ffaf40')
   ctx.restore()
 }
 ctx.lineWidth=7
 ctx.lineJoin='round'
 for(const [i,path] of ['M-8 -15h16v18h-16z M-16 0v9l8 6h16l8 -6v-9 M0 15v6','M-18 -12h24v24h-24z M8 0l12 -10v20z','M-21 6v-8q21 -14 42 0v8h-9v-5h-24v5z'].entries()){
   ctx.save()
   ctx.translate(542+i*98,670)
   ctx.fillStyle=i===2?'#f05557':'#424665'
   ctx.beginPath();ctx.arc(0,0,37,0,Math.PI*2);ctx.fill()
   ctx.strokeStyle='white'
   ctx.stroke(new Path2D(path))
   ctx.restore()
 }
 return texture(canvas)
}

export function market(en:boolean){
 const canvas=document.createElement('canvas')
 canvas.width=320;canvas.height=180
 const ctx=canvas.getContext('2d')!
 function rect(x:number,y:number,w:number,h:number,color:string){
   ctx.fillStyle=color
   ctx.fillRect(x,y,w,h)
 }
 const sky=ctx.createLinearGradient(0,0,0,110)
 sky.addColorStop(0,'#574d91');sky.addColorStop(1,'#ffac79')
 ctx.fillStyle=sky;ctx.fillRect(0,0,320,180)
 for(let i=0;i<22;i++){
   rect(i*61%320,11+i*41%46,20+i%4*6,3,'#ffc58866')
   rect(i*15,64+i*17%26,16,61,'#604575')
 }
 rect(0,123,320,57,'#312946')
 for(let i=0;i<50;i++)rect(i*43%320,137+i*11%43,3+i%18,1,'#695077')
 for(const x of [-2,106,214]){
   rect(x,63,106,79,'#221d3b')
   for(let y=84;y<134;y+=5)rect(x+5,y,96,4,'#514870')
   for(let j=0;j<10;j++){
     const red=j%2===0
     rect(x-2+j*11,61,11,18,red?'#da5656':'#ffcb95')
     rect(x-2+j*11,79,11,5,red?'#943650':'#d58571')
   }
   rect(x+45,127,16,3,'#24203e')
   rect(x+1,139,104,4,'#aa6b73')
 }
 rect(100,30,120,31,'#261e3e')
 rect(102,32,116,27,'#9e3e54')
 ctx.textAlign='center';ctx.font='bold 14px monospace';ctx.fillStyle='#ffe2a2'
 ctx.fillText(en?'WEEKEND MARKET':'PASAR KAGET',160,51,106)
 rect(137,93,46,17,'#251e39')
 ctx.font='bold 11px monospace';ctx.fillStyle='#ffcc8f';ctx.fillText(en?'CLOSED':'TUTUP',160,105)
 return texture(canvas,true)
}
