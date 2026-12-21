// Room pixels measured from the center of the laptop display.
export const deskFrame={left:26,top:10,width:50,height:22,density:6.5}
export const acrylicShelf={x:162,y:160,width:108,height:39}
export const wallSize={width:432,height:224}

// One room coordinate system from the laptop to the pillow.
export function bedroom(stage:HTMLCanvasElement){
 const canvas=document.createElement('canvas')
 canvas.className='reflection'
 canvas.hidden=true
 canvas.setAttribute('aria-hidden','true')
 stage.after(canvas)
 const windowLayer=document.createElement('canvas')
 windowLayer.width=0
 const screen=canvas.getContext('2d')!
 const art=document.createElement('canvas')
 const gallery=document.createElement('canvas')
 // Preserve the smaller pixels in the portrait during the laptop close-up.
 gallery.width=wallSize.width*2;gallery.height=wallSize.height*2
 let c=gallery.getContext('2d')!
 c.scale(2,2)
 const ink='#10121d'
 function rect(color:string,x:number,y:number,w:number,h:number){
   c.fillStyle=color;c.fillRect(x,y,w,h)
 }
 function shape(color:string,d:string,stroke='',width=1.5){
   const path=new Path2D(d)
   c.fillStyle=color;c.fill(path)
   if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path)}
 }
 function line(color:string,d:string,width=1){
   c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d))
 }
 function oval(color:string,x:number,y:number,w:number,h:number){
   c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 function glow(color:string,x:number,y:number,size:number){
   const g=c.createRadialGradient(x,y,0,x,y,size)
   g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
   c.fillStyle=g;c.fillRect(x-size,y-size,size*2,size*2)
 }
 function smooth(x:number){
   const v=Math.min(1,Math.max(0,x))
   return v*v*(3-2*v)
 }
 // Each symbol is one pixel.
 function pixels(x:number,y:number,rows:string,palette:Record<string,string>){
   rows.trim().split('\n').forEach((row,j)=>{
     for(let i=0;i<row.length;i++)if(row[i]!=='.')rect(palette[row[i]],x+i,y+j,1,1)
   })
 }
 const unit=1200/256
 // Eight samples per room pixel keep the keys sharp during the camera move.
 const chassis=document.createElement('canvas')
 const lit=document.createElement('canvas')
 chassis.width=lit.width=deskFrame.width*8;chassis.height=lit.height=deskFrame.height*8
 const display={x:70.5*unit,y:(96-1.25*deskFrame.density)*unit}
 const bedX=227*unit,bedY=68*unit
 const wood='#765446',edge='#ab805e',dark='#3e2c2e'
 // Keep the original acrylic shelf as the origin for both cameras.
 c.translate(acrylicShelf.x,acrylicShelf.y)
 function shelf(x:number,y:number,w:number){
   rect('#10182780',x+3,y+3,w-6,5)
   for(const left of [x+9,x+w-14]){
     rect(ink,left,y+4,5,6)
     rect(dark,left+1,y+4,3,4)
   }
   rect(ink,x,y,w,6);rect(wood,x+1,y+1,w-2,4)
   rect(edge,x+1,y+1,w-2,1);rect(dark,x+1,y+4,w-2,1)
   rect('#c69772',x+9,y+1,w/4,1);rect('#c69772',x+w/2,y+1,w/3,1)
 }
 shelf(0,29,acrylicShelf.width)
 const palette={k:ink,s:'#ffc69b',w:'#e2e5e9',b:'#8395b1',d:'#33334c',r:'#db525e',
   o:'#f39a5d',y:'#ffda84',a:'#95cadd',g:'#87cae843',h:'#e1faff',
   v:'#a586e5',p:'#614c98',l:'#e1c1ff',t:'#57d2c8',m:'#2a7998'}
 pixels(6,8,`
.......k.....k...
...k..kwkk..kwk..
...kwkwwwwkkwwk..
.kkwwwwwwwwwwwkk.
..kwwwwwwwwwwwwk.
.kwwwwwbwwwbwwbk.
kkbwwbwsbwwsbwbkk
.kbwbksssbskssbk.
..kbsksssssksbk..
...ksssssssssk...
.kkkkrsssssrkk...
koorrkrrrrrrk....
.krkkkddydddkk...
kk..kdbdydkbdk...
...kskdbyddksk...
....kkdddddk.k...
.....kbkkkbk.....
.....kdk.kdk.....
....kkdk.kdkk....
..kkkkkkkkkkkkk..
..kbbbbbbbbbbbk..
..kkkkkkkkkkkkk..`,palette)
 pixels(28,0,`
............aaaaaa.......
...........agdvvvgha.....
..........agdvvpppgga....
.........agdpvvdpgaaa....
........agdppllpvga......
.......agdpppppplgaa.....
.....aaavvlyyvvvvvgaa....
...aaddpppylyppppddgga...
..ahdddddddydddddddddga..
.ahggdvvvvlvvvvvvgggga...
.aaagdvlvvlpvvvpvggaa....
...agpvpsvssvpvspga..aaa.
...agpvskssssksvpga.agya.
...agpvskssssksvpga.ayhya
..agpvvsssssssvvpga.agya.
..agpvpvpssspvpppgaaagda.
.agpvppddlylddpppgagadoa.
.agppgdlpvyvplddvvssggda.
agpvgsdppdddppdgggaagda..
agpggpppllyllppga..agda..
agggdpvvlvpvlvvpggaagda..
.aadplvvppppvvvpldgagda..
..agddddlllldddddgaagda..
...aaggssgggssggaa.agda..
.....agdpggaadpga..aga...
.....agdpggaagdpgaaaa....
....agddpggaagdddga......
..aahhhhhhaaaaahhhhaa....
..aggggggaaggggggggga....
...aaaaaaaaaaaaaaaaa.....`,palette)
 pixels(55,1,`
..........aaaaaaa.........
........agdddddddga.......
......agddtttttttddga.....
.....agdttthhttttttdga....
....agdthhtttttthhttdga...
....agtttttttttttttttga...
...agmtmttmtttmttmtttmga..
...agmtstmssmtssmtsttmga..
...agdttskkssmsskksttdga..
...ayodtskssssssksttdoya..
...ayodtssssrsssssttdoya..
...agdmmttssssssttmmdga...
...agmmggywwoowwyggmmga...
...agagsswwmoymwwssggga...
....agsagdwtootwdgassga...
....aggaddwtootwddgagga...
.....agssgddddddgssga.....
......aggdmttttmdgga......
......agdmmtmmtmmdga......
.....agddtmtddtmtddga.....
.....agttttttttttttga.....
......aggssggggssgga......
.......agddgaagddga.......
.......agdmgaagmdga.......
......agddmgaagmddga.....
......agdddgaagdddga......
...ahhhhhaaaaaaahhhhha....
...aggggggggaaggggggga....
....aaaaaaaaaaaaaaaaa.....`,palette)
 pixels(85,8,`
..kk..........kk..
..kok........kok..
..kyokkkkkkkkoyk..
..kyooyyyyyyooyk..
.kooyyyyyyyyyyook.
.koyyoyyyyyyoyyok.
kroyoyyoyyoyoyyork
kyookossoyssokooyk
.kooskssssssksook.
.kooskssssssksook.
.koyssssrsssssyok.
.kookksssssskkook.
kookwwrrwwrrwwkook
kokwwwkrwwrkwwwkok
kkwwrskyyyyksrwwkk
.kkrkkrrrrrrkkrkk.
....krrorrorrk....
....kkkkkkkkkk....
.....kwk..kwk.....
...kkkkkkkkkkkk...
...kooooooooook...
...kkkkkkkkkkkk...`,palette)
 function mecha(x:number,y:number,armor:string,trim:string,winged:boolean,scale=1){
   c.save()
   c.translate(x,y);c.scale(scale,scale)
   for(const side of [-1,1]){
     c.save()
     c.scale(side,1)
     const helmet=winged?`
..kk............kk
..kwk..........kwk
..kwk.........kwak
kkkwk........kwaak
wwwwk.......kwaabk
aaawkk.....kwaabk.
kkkaak....kwaabk..
tkkawk...kwaabkk..
ddkaak..kwaabkwk..
wwkdk..kwaabkwak..
kkdkkkkkkkkkaaak..`:`
....kk............
...kyk............
kkkyk.......kk....
wwkyk......kak....
aaykk.....kwak....
aaabkk...kwabk....
kkkkak..kwabbk....
tttkak.kwaabbk....
ddkbkkkwwaaabk....
wwkdkkkaaabbkk....
kkdkkkkkkkkk......`
     pixels(0,-34,helmet+`
ddwwwwwwwwwkbak...
yaaaabaaaaawkak...
ydbbkbbaaabbkk....
bdkkkddkkbbbk.....
ttddkbbk.kkk......
dddbkkawwwbk......
kkkkkdwaabbk......
yydddkabbddk......
bbaaaakddddk......
kkbaabkkklkk......
.kdbbbkk.klk......
.kwwwwk..klk......
.kaaabk..klk......
.kbdbbk..klk......
.kdddbk..klk......
.kwwwwk..klk......
.kawwbk..klk......
.kaabbk..klk......
.kaabbkk.klk......
.kdddddk.kk.......
.kttttttk.........
kkkkkkkkkk........
dddddddddk........`,{...palette,a:armor,t:trim,l:side===1?'#90f0ed':'#607199'})
     if(!winged){
       rect(ink,8,-22,7,13);rect(armor,9,-21,5,10)
       rect(trim,9,-19,5,2);rect('#8997ba',10,-14,3,2)
     }
     c.restore()
   }
   c.restore()
 }
 shelf(118,38,75)
 mecha(138,38,'#c1d4e6','#e45649',true)
 mecha(175,38,'#5963a8','#fbc769',false)
 shelf(-12,-55,138)
 mecha(57,-55,'#ba4059','#ffce63',true,2)
 mecha(9,-55,'#4e9eaf','#e2f5ff',false)
 mecha(105,-55,'#e5b452','#ab4056',false)
 const wall=c
 function frame(src:string,x:number,y:number,w:number,h:number,crop?:[number,number,number,number]){
   rect('#11192780',x-1,y-1,w+8,h+9)
   rect(ink,x-4,y-4,w+8,h+8)
   rect('#484557',x-3,y-3,w+6,h+5)
   rect('#ba9979',x-1,y-1,w+2,h+2)
   const image=new Image()
   image.src=src
   return image.decode().then(()=>{
     if(crop)wall.drawImage(image,...crop,x,y,w,h)
     else wall.drawImage(image,x,y,w,h)
     lastFrame=-1
     return true
   },()=>false)
 }
 const painted=Promise.all([
   frame('./portrait.png',-55,-8,40,60,[20,19,443,664]),
   // The wall narrows in the side view. Keep both upper portraits square there.
   frame('./portrait-wink.png',-149,-133,118,89),
   frame('./portrait-witch.png',142,-133,118,89)
 ]).then(results=>results.every(Boolean))
 c=windowLayer.getContext('2d')!
 function interior(){
   rect('#293e51',0,0,1200,675)
   shape('#20293a','M185 0H1200V35H556Z','#101b25',4)
   shape('#203043','M540 36H667L613 71L598 113Z')
   rect('#192939',595,36,4,560)
   rect('#182532',0,594,1200,31);rect('#405160',0,600,1200,19)
   shape('#19233266','M87 334H251L498 458H540V573L31 601Z')
   rect('#604535',0,608,1200,67)
   for(let i=0;i<4;i++){
     const y=610+i*21
     rect('#382728',0,y,1200,4);rect('#805b40',0,y+4,1200,3)
     for(let j=0;j<13;j++){
       const x=(i*197+j*83)%1200
       rect(j%2?'#78573c':'#4c322b',x,y+9+j%3*4,17+j%5*9,4)
     }
   }
   // Wood trim, two sliding panes and a low skyline.
   rect('#182637',688,114,468,283)
   rect(ink,689,108,460,283);rect(wood,694,113,449,269)
   rect(edge,699,121,437,5);rect(dark,705,128,425,247)
   rect('#987461',710,132,413,238);rect(ink,717,137,401,231)
   const sky=c.createLinearGradient(0,145,0,352)
   sky.addColorStop(0,'#181d3d');sky.addColorStop(.6,'#292e5a');sky.addColorStop(1,'#393969')
   c.fillStyle=sky;c.fillRect(729,147,388,215)
   for(const [x,y,w] of [[730,208,80],[785,214,140],[944,210,173],[874,264,143],[947,271,141]]){
     rect('#1d224657',x,y,w,6);rect('#46467843',x+16,y+6,w-24,5)
   }
   const tower='#101627'
   rect(tower,730,340,387,22)
   for(const [x,y,w] of [[730,277,36],[766,318,29],[793,268,42],[834,337,25],[853,314,37],[888,329,60],[947,295,42],[988,328,43],[1022,239,47],[1067,304,26],[1083,286,34]]){
     rect(tower,x,y,w,362-y)
     for(let j=0;j<14;j++){
       const a=x+6+j%4*10,b=y+10+Math.floor(j/4)*10
       if((x+j*5)%9<3&&a<x+w-6&&b<354)rect(j%3?'#537992':'#d7a37c',a,b,5,5)
     }
   }
   for(const [x,y] of [[1036,258],[1046,258],[1055,258],[1036,268],[1046,277],[797,286],[807,286],[817,286],[964,316],[948,306],[1099,295],[768,342],[944,344],[1008,339]])rect('#608899',x,y,5,5)
   line(tower,'M1037 240V220M874 314V304M804 270V258',5)
   rect('#b1817c',1035,219,5,5);rect('#e3b875',872,301,5,5)
   rect('#6b7287',721,141,393,5);rect('#646979',721,142,5,219)
   rect(ink,905,130,23,244);rect('#5c4136',910,135,9,234)
   rect('#848389',923,141,4,220);rect(ink,901,246,6,23)
   rect(ink,680,371,474,23);rect(wood,685,376,463,13);rect('#956e55',685,376,454,4)
   // Wooden desk and charging cable.
   oval('#231d22a1',301,619,272,12)
   rect(ink,66,467,187,162);rect('#5b3e30',71,479,177,144)
   rect(dark,72,477,168,11);rect(edge,239,480,8,142)
   line('#442d27','M80 617V491M100 581V614M89 495V506M107 612V617',5)
   rect(ink,369,465,171,141);rect('#3b2828',374,469,160,131)
   line(ink,'M292 449V502Q292 545 250 545',4)
   rect(ink,52,450,495,28);rect(wood,57,455,485,18);rect(edge,57,455,485,5)
   rect('#614134',57,456,182,17);rect(ink,288,455,5,24)
   // The headboard is at the right wall, away from the desk.
   c.save();c.translate(1764,0);c.scale(-1,1)
   oval('#0b102282',892,601,299,17)
   for(const x of [608,746,990,1130]){
     rect(ink,x,528,31,78);rect(wood,x+5,533,20,68)
     rect('#503835',x+5,533,9,68)
   }
   rect(ink,605,419,169,119);rect(ink,746,413,26,23);rect('#946e54',751,418,15,14);rect(wood,610,424,158,109)
   rect(ink,605,518,554,61);rect(wood,610,523,544,50)
   rect(dark,610,532,544,14);rect(edge,610,548,544,4)
   rect(ink,605,470,525,74);rect('#7b99ac',610,475,515,64)
   rect('#56748b',610,505,511,31)
   shape('#6988a1','M648 469L673 451H788L808 485L708 501L666 493Z',ink,5)
   shape('#3f5974','M659 469L700 485L782 475L735 493H686Z')
   shape('#6c899e','M731 451L743 441H796L822 467L757 474Z',ink,5)
   line('#3e536d','M738 456L758 468H814',5)
   shape('#37526d','M717 500L792 470L867 468L960 478L1139 488L1161 510L1167 546L1129 536H1009L1000 568L968 565L956 557L877 564L831 556H716Z',ink,5)
   shape('#263d58','M763 513L830 493L917 508L1018 505L1153 498L1161 536L1127 530H999L994 563H971L960 552L880 559L836 551H761Z')
   shape('#5c7894','M718 501L792 473H855L790 488L766 509L762 553H718Z',ink,4)
   line('#192943','M768 551V511L784 498M801 543L808 516M969 563L981 519M999 558V529',5)
   line('#547591','M811 490L853 480M779 505L796 495M1014 499L1106 493',5)
   line('#43617c','M800 499L861 484L928 512L996 501M1044 504L1115 496',6)
   line('#182c43','M830 492L824 505M1015 518L1002 530M805 537L808 521',5)
   c.restore()
 }
 function cat(t:number){
   c.save();c.scale(unit,unit);c.translate(171,95);c.scale(-1,1)
   oval('#162535',13,12,13,1.5)
   const fur={'#':ink,w:'#edf0f1',g:'#b3b6bd',p:'#ce929c'}
   pixels(0,0,`
.........#...............
........#w#...######.....
.#....##wp#..#wwwwww##...
#p####wwww###wwwwwwwww#..
#pwwwwwwwwww#wwwwwwwwww#.
.#wwwwwwwwww#www##wwwww#.
.#wwwww##ww#ww##wwwwwww#.
.#w##wwwww#ww#wwwwwwwwg#.
.#wwwwpww#www#wgggggg#ww#
..#gggww#www#ww######ww#.
.#wwww##www#wwwwwwwwwg#..
..#####gww############...
.......###...............`,fur)
   if(t%4.3<1.65){
     rect(ink,15,0,5,1);rect(fur.w,14,1,6,1)
   }
   c.restore()
 }
 const seatX=106
 function chair(tucked:boolean){
   c.save()
   c.translate(tucked?-100:(seatX-112)*unit,0)
   // Tuck the chair under the desk once the light goes out.
   oval('#080c218c',577,622,77,10)
   line(ink,'M577 535V625M516 617V605H634V617M633 529L642 455',17)
   line('#44495b','M577 543V618M516 604H634',7)
   rect(ink,565,574,23,27);rect('#242737',570,578,14,19)
   for(const u of [517,577,633]){
     rect(ink,u-10,610,20,19);rect('#3d4152',u-6,615,11,6)
   }
   shape('#303a50','M487 519H641L628 541H487ZM615 495L630 401L638 387H657L664 397L649 497Z',ink,6)
   line('#555a6f','M499 524H627M620 488L635 405L640 391H655',6)
   c.restore()
 }
 function rain(t:number){
   c.save();c.scale(unit,unit)
   for(let i=0;i<23;i++){
     const v=(i*27+Math.floor(t*(6+i%3*2)))%58
     const x=156+(i*47+100-v)%82
     for(let j=0;j<3+i%9;j++){
       const u=x-j,y=24+v+j
       if(u>=156&&u<238&&(u<193||u>198)&&y>=32&&y<77)rect(i%4?'#899bd852':'#a0d4ee8a',u,y,1,1)
     }
   }
   c.restore()
 }
 // A hand-pixelled hood, with the eyes on a separate row for the notification.
 const colors:Record<string,string>={
   '#':ink,H:'#51747e',b:'#364e5c',m:'#2b3243',D:'#1b202e',
   h:'#846053',r:'#3a2930',w:'#8c5847',R:'#67463a',s:'#bf7d6a',a:'#eead89',A:'#ffc89d'
 }
 const hood=`
.........#####........
......###Hmmm##.......
....##HHmmmmmmm##.....
...#bbmmmmmmmmmmm#....
..#HH##mmmmmmmmmmm#...
.##rrrb##mmmmmmmmmm#..
#hRRrrrrH#mmmmmmmDm##.
.#rRrRrrrH#mmmmmmDD##.
#Rrr#rrar#b#mmmmmDDD#.
#rr#a#aaa##bmmmmmDD#..
.#r#aaa###aa#bmmmDD#..
..##AAAAAAAa#bmmmDDD#.
..##AAAAAAAA#bmmmDDD#.
..##AAAAAAAAa#bmmDDD#.
..##AAAAAAAAa#bmmDD##.
..##AsAAAAAAa#bmDDD#..
..##AAAAAAAAa#bDDD#...
...#AAwwAAAAa#bDD##...
....#AAAAAAAa#bD#.....
.....#AAAAas##b#......
......######s##.......
.........##a##........
..........#s#.........
...........#..........`
 // Sample at pixel centres so the clothes and face share the same coarse grid.
 type Pose='desk'|number
 function pose(state:Pose){
   const seated=state==='desk',lift=seated?0:state/6,reading=lift>=.5
   const layer=document.createElement('canvas'),sprite=document.createElement('canvas')
   sprite.width=72;sprite.height=seated?84:68
   layer.width=sprite.width*5;layer.height=sprite.height*5
   const previous=c
   c=layer.getContext('2d')!
   c.scale(5,5);c.translate(51,15)
   c.lineJoin='round'
   const {D,m,b,A,s}=colors
   if(seated){
     // The far foot sits behind the planted heel.
     shape(D,'M-12 36H-5L1 55L-5 59H-7L-14 42Z',ink,1.2)
     shape('#202839','M-3 55H1L0 59H-9L-8 58Z',ink)
     shape(m,'M-4 30L18 31L16 38L-3 39L-11 57L-17 56L-13 36Q-12 32 -4 30Z',ink,1.3)
     shape(D,'M-9 34L0 30L17 32L16 38H-4L-12 56H-14L-7 36H3L8 34Z')
     line('#344151','M-11 36L-8 33L-1 32M-16 54L-14 47')
     shape('#212a39','M-17 56L-11 57L-12 60H-24V58L-19 57Z',ink,1)
     // Shoulder dropped, left elbow on the desk, chin resting in the palm.
     shape(m,'M-3 10L8 6L14 11L18 21L19 32L14 33L3 30L1 22L-7 16Z',ink,1.3)
     shape(D,'M12 10L15 13L19 31L7 30L13 28L12 21Z')
     line('#181e2b','M6 25L10 26L11 29L16 30M6 9L10 12')
     shape('#1b1f2e','M-5 11L1 9L-3 21H-13L-7 9Z',ink,1)
     line(b,'M-12 20L-8 11',1.5)
     line('#414450','M-1 10L-1 15M-4 11L-5 15')
   }else{
     shape(m,'M-6 9L5 5L10 10L12 17L13 29L11 34L-6 32L-11 17Z',ink,1.2)
     shape(D,'M7 11L11 16V24L12 28L7 25L9 29L-6 29L-8 18Z')
     line(b,'M5 9L8 11L10 15M10 24L11 26')
     line('#6d8097','M-5 13L-6 18M-2 13L-3 17')
     // A loose leg across the quilt, one knee pulled up.
     shape('#48546c','M-32 39L-38 41L-44 40L-47 42L-45 44L-33 45L-29 42Z',ink,1.1)
     line('#8499b1','M-45 42L-39 42L-35 41')
     shape(D,'M-4 29L11 32Q13 40 3 41L-30 46L-36 40L-21 36Z',ink,1.3)
     shape('#283650','M9 35L3 39L-29 44L-32 41L-21 39L-25 41L-6 37L-12 37Z')
     line('#455774','M-31 39L-21 37L-13 37M-32 40L-29 43')
     shape('#637996','M-31 28L-35 32L-42 33L-43 35L-41 37H-31L-26 32Z',ink,1.2)
     line('#afcbe1','M-41 34L-35 33L-31 30')
     line(D,'M-33 32L-30 35')
     shape('#1a2942','M7 31L-4 28L-15 17Q-19 12 -23 17L-33 30L-27 34L-18 25L-8 36Q1 39 7 34Z',ink,1.3)
     shape('#334966','M-32 30L-22 17H-17L-13 21L-20 19L-24 24L-24 22Z')
     line(b,'M-31 29L-23 18M-30 30L-27 32')
     line('#0d182d','M-26 31L-19 22L-16 24M-9 32L-6 35L1 35')
     // Far elbow on the raised knee.
     shape(D,'M-5 11L-9 21L-21 15L-14 7Z',ink,1.2)
     shape('#2d394e','M-19 15L-14 9L-9 12L-11 17Z')
     line('#5f829d','M-20 14L-14 8',1.5)
     line('#141a2b','M-15 10L-10 13M-14 16L-11 14')
   }
   c.save()
   if(reading)c.translate(-1,1)
   pixels(-11,-12,hood,colors)
   rect(ink,-7,0,1,1);rect(ink,-4,0,3,1)
   if(!seated){
     rect('#83acc7',-5,-10,2,1);rect('#688ba7',-8,-9,2,1)
     rect('#4d6988',-2,-11,4,1);rect('#7393ae',-9,-8,2,1)
   }
   if(reading){rect(ink,-4,1,2,1);rect('#b5efff',-2,1,1,1)}
   c.restore()
   shape(A,'M-10 4H-8V6L-5 9H-3L-5 11H-7L-10 7Z',ink,1)
   rect(A,-9,4,1,3)
   line(s,'M-8 9L-6 10')
   if(seated){
     pixels(-23,19,`
..####....
.#AAAA####
.#AsAAAAAA
#A#..#AAAA
......##aa`,colors)
     shape(m,'M6 9Q10 9 10 15L1 25H-13V20H-4L4 11Z',ink,1.2)
     line('#465f68','M4 10L-4 20H-12')
     rect('#426372',-11,20,7,1)
     shape(D,'M10 13L9 17L1 25H-12V24H0Z')
     rect(ink,-14,20,2,4);rect('#35485c',-13,21,1,2)
   }else{
     // Near sleeve and wrist. Only the forearm lifts to read the message.
     shape(m,'M4 11Q8 11 8 16L5 22L0 28L-6 23L0 14Z',ink,1.1)
     shape('#354967','M5 12L1 15L-4 22L-2 22L4 15L7 15Z')
     line(b,'M3 12L0 15L-3 20')
     line(D,'M6 19L1 23L3 20M1 17L-3 22')
     c.save();c.translate(-3,25)
     c.rotate(.66*lift)
     shape(m,'M3 -1L1 3L-12 4L-13 -2L-2 -3Z',ink,1.2)
     shape(D,'M1 1L-12 1V3H0Z')
     rect(b,-11,-2,9,1);rect(ink,-14,-2,3,6);rect('#394765',-13,-1,1,4)
     shape(A,'M-14 -1L-16 -2L-19 0L-17 3H-14Z',ink,1)
     c.translate(-18,0);c.rotate(.26+.28*lift)
     rect(ink,-7,-5,11,7);rect('#495b7a',-6,-4,9,5);rect(ink,-5,-3,2,2)
     rect(reading?'#aefaff':'#8393ab',-6,-5,9,1)
     rect(s,-3,0,5,2);rect(A,-3,0,4,1)
     c.restore()
   }
   c=previous
   const spriteContext=sprite.getContext('2d')!
   spriteContext.imageSmoothingEnabled=false
   spriteContext.drawImage(layer,0,0,sprite.width,sprite.height)
   return sprite
 }
 const sprites:Partial<Record<Pose,HTMLCanvasElement>>={}
 function vian(state:Pose,age:number,t:number,yawn=false){
   const open=state!=='desk'&&state>=3
   const sprite=sprites[state]??=pose(state)
   c.imageSmoothingEnabled=false
   c.drawImage(sprite,-255,-75,360,sprite.height*5)
   if(!open&&!yawn&&t%4.6>.12){
     rect(ink,-35,5,5,5);rect(ink,-20,5,10,5);rect('#fff0d2',-10,5,5,5)
   }
   if(yawn){
     rect('#75463c',-25,25,15,10);rect('#b8745e',-20,30,10,5)
   }
   if(age<0||state==='desk')return
   const lift=state/6
   const x=-108+24*lift,y=116-57*lift
   glow('#61dafa56',x,y-4,45)
   if(open)glow('#70cfff55',-33,27,47)
   // Keep the DOM message anchored to the phone as the hand rises.
   const anchor=c.getTransform().transformPoint({x,y:y-22})
   phoneX=anchor.x;phoneY=anchor.y
 }
 const grid=document.createElement('canvas')
 grid.width=256;grid.height=144
 const scene=grid.getContext('2d')!
 scene.imageSmoothingEnabled=false
 let phoneX=0,phoneY=0
 let lastFrame=-1,lastFocus=-1
 return {
   chassis,lit,gallery,painted,
   draw(focus:number,time:number,reduced:boolean,age:number,opacity:number,laptop?:{x:number,y:number,scale:number}){
     const show=opacity>0
     if(canvas.hidden===show)canvas.hidden=!show
     const p=focus-4,inBed=p>=.535
     if(!show)return
     const frame=reduced?0:Math.floor(time*.016)
     if(canvas.width!==innerWidth||canvas.height!==innerHeight){
       canvas.width=innerWidth;canvas.height=innerHeight
       screen.imageSmoothingEnabled=false
     }else if(frame===lastFrame&&focus===lastFocus)return
     if(!windowLayer.width){
       windowLayer.width=art.width=1200;windowLayer.height=art.height=675
       interior()
       c=art.getContext('2d')!
     }
     lastFrame=frame;lastFocus=focus
     const t=frame/16
     canvas.style.opacity=String(opacity)
     canvas.toggleAttribute('data-seated',!inBed)
     c.drawImage(windowLayer,0,0)
     if(inBed){
       glow('#c6e7ff9e',851,250,53)
       oval('#d8efff',851,250,14,14)
     }
     rain(t)
     cat(t)
     chair(inBed)
     c.save()
     if(!inBed){
       c.globalAlpha=1-smooth((p-.465)/.055)
       glow('#ff94723b',300,385,135)
       // Curl the steam in discrete steps like the other pixel sprites.
       for(let j=0;j<11;j++){
         const x=85+Math.round(Math.sin(j*.7-t*3)*(.6+j*.07))
         rect(j>7?'#bad5df70':'#c1dce5a6',x*unit,(88-j)*unit,unit,unit)
       }
       c.globalAlpha=1
     }else{
       // Prop the pillow against the same headboard after lights out.
       shape('#516e8a','M1084 469L1092 395L1140 378L1149 404L1143 462L1129 480Z',ink,5)
       line('#809eb6','M1092 438L1097 400L1139 385M1134 439L1124 466',5)
       rect('#050c224d',0,0,1200,675)
       glow('#7fb9fa36',854,250,360)
       oval('#0e1b349c',982,503,130,20)
       oval('#0d152a87',931,528,99,8)
       c.translate(bedX,bedY);c.scale(unit/5,unit/5)
       const raise=Math.round(6*smooth((focus-5.08)/.4))
       vian(raise,age,reduced?3:t)
     }
     c.restore()
     if(inBed){
       rect('#07163126',0,0,1200,675)
       glow('#b4ddff50',851,250,39)
     }
     scene.drawImage(art,0,0,256,144)
     const w=canvas.width,h=canvas.height,portrait=w<=h
     const wide=Math.min(w/1200,h/675)
     const size=portrait?Math.min(w/355,h/575):Math.min(h/423,w/510)
     const zoom=smooth((p-.61)/.29)
     let z=wide+(size-wide)*zoom
     const closeX=Math.max(w-1200*size,w*(portrait?.735:.76)-bedX*size)
     let dx=(w/2-600*wide)*(1-zoom)+closeX*zoom
     let dy=(h/2-337.5*wide)*(1-zoom)+(h*(portrait?.51:.305)-bedY*size)*zoom
     // Align the projected laptop image with the pixel laptop as the camera retreats.
     if(p<.34){
       const out=smooth((p-.2)/.14)
       const close=laptop?laptop.scale*h/(deskFrame.density*unit):wide
       z=close+(wide-close)*out
       dx=((laptop?.x??.506)*w-display.x*close)*(1-out)+dx*out
       dy=((laptop?.y??.506)*h-display.y*close)*(1-out)+dy*out
     }
     if(inBed&&age>=0){
       const style=stage.parentElement!.style
       style.setProperty('--phone-x',Math.round(dx+phoneX*z)+'px')
       style.setProperty('--phone-y',Math.round(dy+phoneY*z)+'px')
     }
     screen.fillStyle='#070d1c'
     screen.fillRect(0,0,w,h)
     // Hide the pose swap between lights out and the push towards the bed.
     screen.globalAlpha=1-smooth((p-.475)/.05)*(1-smooth((p-.545)/.08))
     // Continue the left wall beyond the wide frame during the pan.
     const edge=(w-1200*wide)/2
     if(p<.34&&dx>edge)screen.drawImage(grid,0,0,4,144,edge,dy,dx-edge+1,675*z)
     screen.drawImage(grid,dx,dy,1200*z,675*z)
     screen.save()
     if(inBed)screen.filter='brightness(65%)'
     const gx=unit*z*24/acrylicShelf.width,gy=unit*z*11.5/acrylicShelf.height
     screen.drawImage(gallery,dx+50*unit*z-acrylicShelf.x*gx,dy+64.5*unit*z-acrylicShelf.y*gy,wallSize.width*gx,wallSize.height*gy)
     screen.imageSmoothingEnabled=true
     const {left,top,width,height}=deskFrame
     const x=dx+(display.x-left*unit)*z,y=dy+(display.y-top*unit)*z
     const light=laptop&&!inBed?1-smooth((p-.465)/.055):0
     if(light<1)screen.drawImage(chassis,x,y,width*unit*z,height*unit*z)
     if(light>0){
       screen.globalAlpha*=light
       screen.drawImage(lit,x,y,width*unit*z,height*unit*z)
     }
     screen.restore()
     // Draw the seated sprite last so his fingers rest on top of the keys.
     if(!inBed){
       screen.save()
       screen.translate(dx+seatX*unit*z,dy+73*unit*z)
       screen.scale(unit*z/5,unit*z/5)
       c=screen
       // Follow the camera so the mouth closes before the laptop fades at .465.
       vian('desk',age,reduced?3:t,p>=.42&&p<.456)
       c=art.getContext('2d')!
       screen.restore()
     }
     screen.globalAlpha=1
   },
   destroy(){canvas.remove()}
 }
}
