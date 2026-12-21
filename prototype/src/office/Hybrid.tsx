import {colleagues,hasDialogue,lightOffice,type Guest} from './officeCast'
import duoLines from './duoLines.json'
import React,{useEffect,useEffectEvent,useRef,useState} from 'react'
import type {studio} from '../simulation/studio'
import {tone} from '../bootcamp/Bootcamp'
import {invitation,floorLabel,type Language} from '../career'
import {officeWalk} from './officeWalk'
import {Word} from '../shared/Word'

export const freeOffice=new URLSearchParams(location.search).get('office')==='roam'
export const exploreOffice=new URLSearchParams(location.search).get('office')==='3d'
export const duoPreview=import.meta.env.DEV&&new URLSearchParams(location.search).get('office')==='duo'
export const wisePreview=duoPreview||import.meta.env.DEV&&new URLSearchParams(location.search).get('office')==='wise'
export const previewSeconds=duoPreview?24:8
const end=164
const scenes=[
 [0,'Kerja hybrid','2022','Mulai 2022, aku bergantian bekerja di kantor dan di rumah.'],
 [5,'Berangkat','2022  /  Hari pertama di kantor','Hari pertama ke kantor. Sebelum berangkat, kuelus dulu kucingku.'],
 [10.5,'Di kantor','Bertemu langsung','Dari ujung lorong, seniorku melambaikan tangan. Akhirnya kami bertemu di luar layar laptop.'],
 [17,'Satu ruangan','2022  /  Bersama tim','Biasanya aku harus menelepon dulu. Sekarang, teman satu timku duduk di sebelahku.'],
 [23,'Berdiskusi','2023  /  Di meja kerja','Kalau ada yang bikin bingung, aku tinggal menoleh. Kami bisa langsung membahasnya sambil melihat layar yang sama.'],
 [29,'Rapat tim','2024  /  Ruang rapat','Di ruang rapat, kami bergantian menunjukkan hasil kerja dan membahas apa yang perlu diperbaiki.'],
 [35,'Rehat sejenak','2025  /  Di sela pekerjaan','Kadang obrolan paling seru justru dimulai waktu kami beranjak dari meja untuk bikin kopi.'],
 [41,'Dua suasana','2025  /  Kerja hybrid','Saat giliran kerja dari rumah, aku kembali ke meja kecil di kamar. Kami lanjut berdiskusi lewat panggilan video.'],
 [49,'Satu tim','Akhir 2025','Dulu aku cuma mengenal mereka lewat layar. Sekarang, rasanya akrab sekali bekerja bersama mereka.'],
 [56,'Pulang','Awal 2026','Setelah hampir lima tahun bekerja, aku terkena PHK.'],
 [61,'Keluar','','Sudah sebulan kudengar desas-desusnya.'],
 [67,'Di depan pintu','','Aku masih kaget, tapi saat itu aku sudah pasrah.'],
 [71,'Membuka pintu','',''],
 [75,'Di kamar','',''],
 [80,'Kardus','',''],
 [85,'Di meja','',''],
 [88,'Kucing','',''],
 [93,'Senja','',''],
 [100,'Pagi','Hari pertama, lagi','Pagi itu, aku terbangun seperti biasa.'],
 [105,'Jam','','Lalu aku teringat sesuatu.'],
 [110,'Hari pertama','','“First day nganggur, nih?”'],
 [115,'Jeda','Beberapa waktu kemudian','Aku beristirahat sejenak sambil mengerjakan proyek lepas.'],
 [120,'Wawancara','','Sesekali aku mengirim lamaran. Beberapa kali aku dipanggil wawancara.'],
 [125,'Tawaran','','Ada tawaran yang kutolak karena gajinya belum sesuai.'],
 [130,'Kontrak','','Lalu kontrak proyek lepasku tidak diperpanjang.'],
 [135,'Lamaran','','Dengan sisa pesangon, aku lebih giat melamar dan menurunkan ekspektasi gaji.'],
 [140,'Belajar','','Aku juga belajar menggunakan AI untuk membantu menulis dan menguji kode.'],
 [145,'Proyek','Proyek pribadi','Untuk portofolioku, aku mulai membuat gim tentang perjalananku sendiri.'],
 [150,'Layar','','Gim yang sedang kamu mainkan sekarang.'],
 [155,'Pesan lama','','Dulu, sebuah pesan mengubah perjalanan hidupku.'],
 [160,'Kembali ke laptop','',''],
 [end,'Bab berikutnya','','']
] as const

const officeEnglish=[
 ['Hybrid work','2022','In 2022, I started splitting my week between the office and home.'],
 ['Heading out','2022 · First day at the office','That morning, I gave my cat a quick pat before heading to the office for the first time.'],
 ['At the office','Meeting in person','My mentor waved from down the aisle. After all those video calls, here we were, face to face.'],
 ['Side by side','2022 · With the team','I used to have to call a teammate. Now one was sitting right beside me.'],
 ['Talking it over','2023 · At my desk','When I got stuck, I could just turn to my teammate. We’d look at the same screen and talk it through.'],
 ['Team meeting','2024 · Meeting room','In meetings, we took turns showing what we’d built and figuring out what to improve.'],
 ['Coffee break','2025 · Between tasks','Some of our best conversations started when we stepped away from our desks to make coffee.'],
 ['Two places','2025 · Hybrid work','On days I worked from home, I was back at my little desk. We kept our conversations going over video calls.'],
 ['One team','Late 2025','I’d first met them on a screen. By now I felt at home working alongside them.']
] as const

export type Chapter='hybrid'|'departure'|'morning'|'ending'
const starts={hybrid:0,departure:56,morning:100,ending:155}
const stills=[0,8,15,20,26,31,38,44,53,58,63,69,71.4,79,83,87,91,96,103,108,112,118.41,123,129.6,133,139,144.5,148.21,152,157.5,end,end]
const portfolio='https://vian-alfalah-portfolio.pages.dev/'

export function Hybrid({language,room,ready,reduced,audio,chapter,onChapter}:{language:Language,chapter:Chapter,onChapter:(next:Chapter)=>void,room:ReturnType<typeof studio>|null,ready:boolean,reduced:boolean,audio:AudioContext|null}){
 const first=useRef(scenes.findIndex(s=>s[0]===starts[chapter]))
 const [index,show]=useState(first.current)
 const advance=useEffectEvent(onChapter)
 const free=freeOffice&&chapter==='hybrid'
 const [loaded,setLoaded]=useState<'loading'|'ready'|'error'>('loading')
 const [walk]=useState(()=>officeWalk(free))
 const [met,mark]=useState<string[]>([])
 const [near,setNear]=useState<ReturnType<typeof walk.step>>(free?'aisle':'senior')
 // The story clock stops during exploration and the three dialogue lines.
 const arriving=-1,roaming=-2,resume=4
 const [subtitle,setSubtitle]=useState(-1)
 const [line,setLine]=useState(free?roaming:arriving)
 const [reply,choose]=useState(0)
 const [letters,type]=useState(0)
 const en=language==='en'
 const talking=line>=0&&line<3
 // Fictional exchange for the first office visit.
 const guest=walk.player.guest
 const npc=guest&&colleagues[guest]
 const dialog=npc?.[language]
 const topics=dialog?[dialog[1],dialog[2],dialog[3]]:en?[
   ['Can we review my code?', 'Sure. Show me what happens when you press Save twice.'],
   ['Want to grab coffee?', 'Give me a minute to finish this. Meet you by the coffee machine?'],
   ["Just saying hi.", "Hey! Nice to see you without a mute button for once."]
 ]:[
   ['Boleh cek kodeku sebentar?', 'Boleh. Coba tunjukin apa yang terjadi kalau tombol Simpan ditekan dua kali.'],
   ['Ngopi dulu, yuk?', 'Bentar, aku selesaikan ini dulu. Nanti ketemu di mesin kopi, ya?'],
   ['Cuma mau nyapa, kok.', 'Hai juga! Akhirnya bisa ngobrol tanpa lupa nyalain mikrofon.']
 ]
 const replies=free?topics.map(t=>t[0]):en?['I recognized your voice!','Where should I sit?']:['Aku hafal suara Abang!','Aku duduk di mana, Bang?']
 const speech=free?[dialog?.[0]??(en?'Hey, Vian! What’s up?':'Hai, Vian! Ada apa?'),...topics[reply]][line]??'':[
   en?'Vian! We finally meet in person.':'Vian! Akhirnya ketemu langsung juga.',
   replies[reply],
   reply===0?(en?'All those video calls paid off! Come sit next to me.':'Hahaha, kebanyakan video call, ya? Sini, duduk di sebelahku.'):
     (en?'Right here, next to me. Just ask if you get stuck.':'Di sini, sebelahku. Kalau bingung, langsung tanya aja.')
 ][line]??''
 const typing=!reduced&&letters<speech.length
 const options=line===0&&!typing
 const speaker=line===1?'Vian':free?npc?.name??'Bronya':'Senior'
 const exploring=line===roaming
 const target=[...walk.present].find(id=>!met.includes(id))
 const goal=!met.includes('bronya')?(en?'Find Bronya by the right desk or meeting room':'Cari Bronya di meja kanan atau ruang rapat'):target?
   (en?'Find ':'Temui ')+colleagues[target].name+' '+colleagues[target].place[en?1:0]:
   (en?'You’ve met everyone!':'Semua rekan sudah disapa!')
 const nearby=near==='bronya'||near==='senior'||near==='desk'||walk.present.has(near as Guest)
 const hints={
   welt:en?'Talk to Welt':'Sapa Welt',
   wise:en?'Talk to Wise':'Sapa Wise',
   yanagi:en?'Talk to Yanagi':'Sapa Yanagi',
   mei:en?'Talk to Dr. MEI':'Sapa Dr. MEI',
   bronya:en?'Talk to Bronya':'Ngobrol dengan Bronya',
   aisle:free?goal:en?'Senior on the left · Desk on the right':'Senior di kiri · Meja kerja di kanan',
   coffee:en?'Coffee bar · A place to catch up between tasks.':'Sudut kopi · Tempat kami ngobrol di sela pekerjaan.',
   meeting:en?'Meeting room · We plan our next steps here.':'Ruang rapat · Di sini kami menyusun rencana kerja.',
   senior:en?'Talk to senior':'Sapa senior',
   desk:en?'Sit down and work':'Duduk dan mulai kerja'
 }
 function interact(){
   if(free&&nearby){
     walk.player.guest=near==='bronya'?undefined:near as Guest
     move(0)
   }else if(near==='senior')move(0)
   if(near==='desk')move(resume)
 }
 useEffect(()=>{
   if(!exploring||free&&loaded!=='ready')return
   const keys=walk.keys
   const directions:Record<string,string>={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'}
   const clear=()=>keys.clear()
   function key(e:KeyboardEvent){
     const k=directions[e.key]??e.key.toLowerCase()
     if(e.type==='keyup'){keys.delete(k);return}
     if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return
     if(['w','a','s','d'].includes(k)||free&&['q','e'].includes(k))keys.add(k)
     else if(k==='f'){if(!e.repeat)interact()}
     else return
     e.preventDefault()
     e.stopImmediatePropagation()
   }
   window.addEventListener('keydown',key,true)
   window.addEventListener('keyup',key)
   window.addEventListener('blur',clear)
   return ()=>{
     window.removeEventListener('keydown',key,true)
     window.removeEventListener('keyup',key)
     window.removeEventListener('blur',clear)
   }
 },[exploring,near,walk,loaded])
 const conversation=useEffectEvent(()=>({line,typing,speech}))
 function move(next:number){
   if(free&&next===1){
     const id=guest??'bronya'
     mark(previous=>previous.includes(id)?previous:[...previous,id])
   }
   if(next===3)next=roaming
   if(next===roaming)walk.player.guest=undefined
   walk.keys.clear()
   type(0)
   setLine(next)
 }
 function proceed(){
   if(typing)type(speech.length)
   else if(!options)move(line+1)
 }
 useEffect(()=>{
   if(!talking)return
   function key(e:KeyboardEvent){
     if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return
     if(free&&e.key==='Escape'){
       move(roaming)
     }else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){
       if(!e.repeat&&line>0)move(line-1)
     }else if(/^[123]$/.test(e.key)&&Number(e.key)<=replies.length&&options){
       if(!e.repeat){choose(Number(e.key)-1);move(1)}
     }else if((['Enter',' '].includes(e.key)||free&&e.key.toLowerCase()==='f')){
       if(!e.repeat&&e.target instanceof HTMLButtonElement&&!e.target.closest('.office-next'))return
       if(!e.repeat){
         if(options){choose(0);move(1)}
         else proceed()
       }
     }else if(['ArrowRight','ArrowDown','PageDown'].includes(e.key)){
       if(!e.repeat)proceed()
     }else return
     e.preventDefault()
     e.stopImmediatePropagation()
   }
   window.addEventListener('keydown',key,true)
   return ()=>window.removeEventListener('keydown',key,true)
 },[talking,line,typing,options,speech])
 const veil=useRef<HTMLDivElement>(null)
 const [at,...original]=scenes[index]
 const [title,tag,text]=language==='en'&&at<56?officeEnglish[index]:original
 useEffect(()=>{
   if(!ready)return
   let stopped=false,frame=0,seconds:number=scenes[first.current][0],last=performance.now(),current=first.current
   let idle=0,ms=0,wasWalking=false
   async function start(){
     const office=room?await import('./hybridOffice').catch(()=>null):null
     if(stopped)return
     const cue=office?room?.hybrid((a,b,c)=>office.hybridOffice(a,b,c,free?(status,ids)=>{
       if(stopped)return
       walk.present.clear()
       walk.actors.clear()
       walk.actors.add('bronya')
       for(const id of ids??[]){
         walk.actors.add(id)
         if(hasDialogue(id))walk.present.add(id)
       }
       setLoaded(status)
     }:undefined)):undefined
     last=performance.now()
     function tick(now:number){
       frame=requestAnimationFrame(tick)
       if(free&&lightOffice&&now-last<31)return
       const dt=now-last;last=now
       if(document.hidden||document.querySelector('dialog[open]')||dt>=1000){walk.keys.clear();return}
       if(wisePreview&&chapter==='hybrid'&&cue){
         seconds=(seconds+dt/1000)%previewSeconds
         if(duoPreview&&!reduced)setSubtitle(duoLines.findIndex(([a,b])=>seconds>=Number(a)&&seconds<Number(b)))
         cue(17+(reduced?7:seconds*8/previewSeconds))
         return
       }
       const chat=conversation()
       if(chat.line===roaming){
         setNear(walk.step(dt/1000,reduced))
         if(!reduced)idle+=dt/1000
         if(free||!reduced||walk.player.walking||wasWalking||!idle){
           cue?.(free?18:15.9,undefined,idle,false,walk.player)
           wasWalking=walk.player.walking
           if(reduced)idle=1
         }
         return
       }
       if(chat.line===resume&&seconds<17)seconds=17
       if(chat.line>=0&&chat.line<3){
         if(reduced)idle=0
         if(chat.typing){
           ms+=dt
           const n=Math.floor(ms/34)
           if(n){ms-=n*34;type(count=>Math.min(chat.speech.length,count+n))}
         }
         if(!reduced)idle+=dt/1000
         cue?.(free?18:15.9,chat.line===1?'vian':'senior',idle,chat.typing,free?walk.player:undefined)
         return
       }
       seconds=Math.min(end,seconds+dt/1000)
       if(exploreOffice&&chat.line===arriving&&seconds>=15.9&&seconds<17){
         seconds=15.9
         setLine(cue?roaming:resume)
       }
       if(current+1<scenes.length&&seconds>=scenes[current+1][0]){
         show(++current)
         if(scenes[current][0]===10.5)advance('hybrid')
         if(scenes[current][0]===starts.departure)advance('departure')
         if(scenes[current][0]===starts.morning)advance('morning')
         if(scenes[current][0]===starts.ending)advance('ending')
       }
       const t=reduced?stills[current]:seconds
       cue?.(t)
       if(!reduced&&veil.current){
         const light=t<50?Math.max(0,1-Math.abs(t-10.5)/.81):Math.max(0,1-Math.abs(t-56)/1.05,1-Math.abs(t-67)/.78,1-Math.abs(t-115)/1.1,Math.min(1,1.35-Math.abs(t-starts.morning)/1.65))
         veil.current.style.background=t<50?'#fff5d8':'#090f1a'
         veil.current.style.opacity=String(light*light*(3-2*light))
       }
       if(seconds>=end)cancelAnimationFrame(frame)
     }
     frame=requestAnimationFrame(tick)
   }
   start()
   return ()=>{stopped=true;cancelAnimationFrame(frame)}
 },[ready,room,reduced])
 const notify=useEffectEvent(()=>{
   if(audio)[784,1175].forEach((f,i)=>tone(audio,f,.6,.10,i*.14,'sine'))
 })
 useEffect(()=>{if(at===155&&ready)notify()},[at,ready])
 useEffect(()=>{
   if(audio&&at===10.5)[659,988].forEach((f,i)=>tone(audio,f,.65,.035,.18*i))
 },[at,audio])
 if(free&&(!ready||!room||loaded!=='ready'))return <div className="office-loading" role="status">
   {loaded==='error'||ready&&!room?(en?'Unable to load the 3D office.':'Kantor 3D gagal dimuat.'):(en?'Entering the office…':'Masuk ke kantor…')}
 </div>
 if(wisePreview&&chapter==='hybrid'&&room){
   const dialog=duoLines[subtitle]
   return dialog&&!reduced?<div className="office-talk duo-talk" lang={language}>
     <div className="office-caption" aria-live="polite">
       <strong>{dialog[2]}</strong>
       <p>{dialog[en?4:3]}</p>
     </div>
   </div>:null
 }
 return <>
   <div ref={veil} style={{position:'absolute',inset:0,opacity:0,background:'#fff5d8',pointerEvents:'none'}}/>
   {at===155&&<div className={room?"echo":"invitation echo"} role="status">
     <b>Pesan dari teman · 2020</b>{invitation.join(' ')}
   </div>}
   {at===end?<div className="finale" data-stage="ending" data-shot={at}>
     <div>
       <strong lang={language}><i/>{floorLabel(language,10)} · {language==='en'?'The next chapter':'Bab berikutnya'}</strong>
       <h1 aria-label="Help Me Level Up"><Word word="HELP ME"/><Word word="LEVEL UP"/></h1>
       <p>Mungkin pesan berikutnya datang darimu.</p>
       <p>Terima kasih sudah menemani perjalananku. Aku Vian Alfalah, frontend developer yang sedang mencari tim baru.</p>
       <div className="final-actions">
         <a className="action" href={portfolio} target="_blank" rel="noopener noreferrer"><span aria-hidden>▶</span> Hire Me</a>
         <a href="./"><span aria-hidden>↺</span> Ulangi cerita</a>
       </div>
       <small>To be continued<span>...</span></small>
     </div>
   </div>:at>=56?<div className="departure" data-stage={at>=starts.ending?"ending":at>=starts.morning?"morning":"departure"} data-shot={at} aria-live="polite" aria-atomic="true">
     {text&&<div key={title}>{tag&&<strong>{tag}</strong>}<p>{text}</p></div>}
     {!room&&!text&&at<starts.morning&&<p>{at<80?'Aku membuka pintu kamar dan melangkah masuk.':at<88?'Kutaruh kardus itu di meja, lalu aku duduk.':at<93?'Kucingku datang menghampiri.':'Hari mulai gelap.'}</p>}
   </div>:exploring?<div lang={language} className={free?"office-roam roaming-vian":"office-roam"} data-stage="hybrid" data-shot={at} data-near={near}>
     {free&&<div className="office-orbit" aria-hidden="true"
       onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.dataset.x=String(e.clientX)}}
       onPointerMove={e=>{
         const area=e.currentTarget
         if(!area.hasPointerCapture(e.pointerId))return
         walk.player.orbit-=(e.clientX-Number(area.dataset.x))*Math.PI/Math.min(540,area.clientWidth)
         area.dataset.x=String(e.clientX)
       }}/>}
     <div className="office-pad">
       {['w','a','s','d'].map((k,i)=><button key={k} aria-label={(en?['Forward','Left','Back','Right']:['Maju','Kiri','Mundur','Kanan'])[i]}
         onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);walk.keys.add(k)}}
         onLostPointerCapture={()=>walk.keys.delete(k)}
         onClick={e=>{if(!e.detail){walk.keys.add(k);setTimeout(()=>walk.keys.delete(k),180)}}}>{'↑←↓→'[i]}</button>)}
     </div>
     <div className="office-action" aria-live="polite">
       {free&&<div className="team-count">{en?'Meet the team':'Sapa rekan'} · {met.length}/{walk.present.size+1} <a href={import.meta.env.BASE_URL+'office/credits.txt'} target="_blank" rel="noopener">{en?'Credits':'Kredit'}</a></div>}
       {nearby?<button onClick={interact}><b>F</b>{hints[near]}</button>:free?goal:hints[near]}
       <small>{free?(en?'WASD · Drag or Q/E to rotate':'WASD · Geser atau Q/E untuk putar'):(en?'WASD · Arrows':'WASD · Panah')}</small>
     </div>
   </div>:talking?<div className={free?"office-talk bronya-chat":"office-talk"} data-stage="hybrid" data-shot={at} lang={language}>
     <div className="office-caption">
       <div aria-live="polite" aria-atomic="true">
         <strong>{speaker}</strong>
         <small>{line===1?'Frontend Developer':free?(en?'Teammate':'Rekan satu tim'):'Senior Developer'}</small>
         <p aria-label={speech}><span aria-hidden>{speech.slice(0,typing?letters:undefined)}</span></p>
       </div>
       {!options&&<button className="office-next" aria-label={typing?(en?'Show full line':'Tampilkan teks lengkap'):(en?'Continue':'Lanjutkan')} onClick={proceed}>◆</button>}
     </div>
     {free&&<button className="leave-chat" onClick={()=>move(roaming)}>{en?'Leave':'Selesai'} ×</button>}
     {options&&<div className="office-replies">{replies.map((label,i)=>
       <button key={label} onClick={()=>{choose(i);move(1)}}><b>{i+1}</b>{label}</button>)}</div>}
   </div>:<div className="work-day" data-stage="hybrid" data-shot={at} aria-live="polite" aria-atomic="true">
     <div className="work-copy" key={title}>
       <strong><i/>{tag}</strong>
       <h1 aria-label={title}>{title.toUpperCase().split(' ').map(word=><Word word={word} key={word}/>)}</h1>
       <p>{text}</p>
     </div>
   </div>}
 </>
}
