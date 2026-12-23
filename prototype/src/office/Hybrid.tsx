import {gamePace} from '../three/laptopMotion'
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
const end=239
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
 [56,'Last Day','Awal 2026','Hari itu, suasana di kantor terasa lebih tegang dari biasanya.','The office felt more tense than usual that day.'],
 [64,'Kabar','','Beredar kabar bahwa perusahaan berencana mengurangi jumlah karyawan untuk menekan biaya.','Word spread that the company was planning layoffs to cut costs.'],
 [76,'Pengumuman','','Beberapa waktu kemudian, perusahaan secara resmi mengumumkan PHK terhadap puluhan karyawan.','A while later, the company made it official. Dozens of employees would lose their jobs.'],
 [86,'Daftar','','Namaku pun ada dalam daftar itu.','My name was on the list, too.'],
 [97,'Lima tahun','','Hari itu genap lima tahun aku bekerja di sini.','It was my fifth anniversary at the company.'],
 [107,'Di dalam lift','','Tak kusangka, hari itu juga menjadi hari terakhirku.','I never thought it would also be my last day.'],
 [116,'Di depan pintu','',''],
 [120,'Membuka pintu','',''],
 [124,'Di kamar','',''],
 [129,'Di meja','',''],
 [134,'Duduk','',''],
 [136.2,'Laptop','',''],
 [140,'Kucing','',''],
 [145,'Senja','',''],
 [152,'Pagi','Pagi berikutnya','Alarm kerjaku berbunyi seperti biasa.','My work alarm went off as usual.'],
 [157,'Jam','','Pukul 07.12. Biasanya aku sudah bersiap berangkat.','7:12 a.m. By now, I’d usually be getting ready to leave.'],
 [162,'Hari pertama','','Baru saat itu aku ingat. Kemarin hari terakhirku di kantor.','Then I remembered. Yesterday was my last day at the office.'],
 [164,'Bangun','',''],
 [167,'Jeda','Beberapa waktu kemudian','Dari meja kecil di kamar, aku mulai mengerjakan proyek lepas.','I started freelancing from the little desk in my room.'],
 [172,'Wawancara','','Di sela-sela pekerjaan, aku terus melamar. Beberapa perusahaan mengundangku untuk wawancara.','Between projects, I kept applying for jobs. A few companies invited me for interviews.'],
 [177,'Rehat','','Kalau mulai penat, aku main gim sebentar.','When I needed a break, I’d play a game.'],
 [179.5,'Sekali lagi','','“Satu ronde lagi,” pikirku. Tahu-tahu sudah malam.','“Just one more round,” I thought. Before I knew it, it was dark.'],
 [182,'Email','','',''],
 [182.55,'Kontrak','','Ada email dari klien. Kontrakku tidak diperpanjang.','An email came in from my client. They weren’t renewing my contract.'],
 [184.5,'Cicilan','','Masih ada cicilan yang harus dibayar.','I still had loan payments to make.'],
 [187,'Lamaran','','Sisa pesangonku makin menipis. Aku kembali mencari lowongan dan mengirim lamaran.','My severance pay was running low. I went back to the job listings and sent out more applications.'],
 [192,'Belajar','','Sambil menunggu balasan, aku belajar memakai AI untuk menulis dan menguji kode.','While I waited to hear back, I learned to use AI to write and test code.'],
 [197,'Proyek','Proyek pribadi','Aku ingin membuat sesuatu untuk portofolioku. Bagaimana kalau kisah hidupku kujadikan gim?','I wanted to build something for my portfolio. What if I turned my own story into a game?'],
 [202,'Layar','','Gim itu yang sedang kamu mainkan sekarang.','You’re playing it right now.'],
 [207,'Hujan','',''],
 [214,'Pesan lama','','Semuanya berawal dari satu pesan sederhana.','It all started with a simple message.'],
 [222,'Di meja','','Banyak yang sudah kulewati. Masih ada yang kuperjuangkan.','I’ve been through a lot. There’s still so much I’m working toward.'],
 [229,'Kembali ke laptop','','Sekarang kamu sudah sampai di bagian cerita yang masih kujalani.','Now you’ve reached the part of the story I’m still living.'],
 [235,'Pesan berikutnya','','Mungkin pesan berikutnya datang darimu.','Maybe the next message will come from you.'],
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
const starts={hybrid:0,departure:56,morning:152,ending:207}
const stills=[
 0,8,15,20,26,31,38,44,53,
 59,69.6,81,90.35,99.5,112,118,120.4,128,132,135.8,138.5,143.5,148,
 155,160,163.6,165.8,170.41,175,178.5,181.6,182.35,184,186,191,196.5,200.21,204,211,219,226,233,237,end
]
// Preserve the five-second animation tracks while giving each scene time to breathe.
function pace(t:number){
 if(t>=177&&t<182)return gamePace
 return t<162||t>=207?1:t>=202?2:3
}
const actions=[
 [156.6,'Matikan alarm','Stop alarm'],
 [182.35,'Buka email','Open email'],
 [191.2,'Kirim lamaran','Send application'],
 [201.45,'Jalankan gim','Run game']
] as const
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
 const [prompt,ask]=useState(-1)
 const credits=useRef<HTMLDialogElement>(null)
 const pressed=useRef(false)
 const veil=useRef<HTMLDivElement>(null)
 const [at,...original]=scenes[index]
 // Keep the original shot IDs used by morning and ending styles.
 const shot=at>=starts.morning?at-52:at
 const ending=at>=starts.ending
 const atOffice=at>=starts.departure&&at<116
 useEffect(()=>{
   if((!atOffice&&!ending)||!ready||!audio)return
   const noiseSource=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
   noiseSource.buffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
   const noise=noiseSource.buffer.getChannelData(0)
   for(let i=0;i<noise.length;i++)noise[i]=Math.random()*2-1
   noiseSource.loop=true
   filter.frequency.value=ending?3400:480
   gain.gain.value=ending?0:.041
   if(ending){
     // Scatter short raindrops over the quieter sound of steady rain.
     for(let drop=0;drop<52;drop++){
       const start=Math.floor(Math.random()*(noise.length-600))
       for(let j=0;j<600;j++)noise[start+j]+=(Math.random()-.5)*5*Math.exp(-j/125)
     }
     gain.gain.linearRampToValueAtTime(.038,audio.currentTime+2)
     filter.type='bandpass'
   }
   noiseSource.connect(filter).connect(gain).connect(audio.destination)
   noiseSource.start()
   return ()=>{noiseSource.stop();gain.disconnect()}
 },[atOffice,ending,ready,audio])
 const sounds=useEffectEvent((from:number,to:number)=>{
   if(!audio||audio.state!=='running')return
   const crossed=(s:number)=>from<s&&to>=s
   for(const beat of [10.83,14.83,18.83]){
     if(crossed(beat))tone(audio,158,.13,.05,0,'sine',65)
   }
   if(crossed(34.23))tone(audio,1520,.19,.053,0,'sine')
   if(crossed(47)){
     tone(audio,988,1.24,.074,0,'sine')
     tone(audio,784,1.42,.06,.32,'sine')
   }
   for(const [start,duration,count] of [[21.5,8.25,9],[41,5,9],[48.68,4.79,7],[60.16,2.16,3],[64.62,5.73,6],[71.5,3.8,5]]){
     if(to<start||from>=start+duration)continue
     if(Math.floor((from-start)*count/duration)!==Math.floor((to-start)*count/duration)){
       tone(audio,112,.165,.072,0,'sine',46)
       tone(audio,318,.064,.015,.024,'triangle',92)
     }
   }
 })
 useEffect(()=>{
   if(prompt!==0||!audio)return
   const repeat=window.setInterval(()=>{
     if(document.hidden||document.querySelector('dialog[open]'))return
     tone(audio,880,.135,.036,0,'sine')
     tone(audio,1175,.135,.036,.18,'sine')
   },1100)
   return ()=>window.clearInterval(repeat)
 },[audio,prompt])
 const morningSound=useEffectEvent((from:number,to:number)=>{
   if(!audio)return
   const cue=(at:number,hz:number)=>{
     if(from<at&&to>=at)tone(audio,hz,.135,.036,0,'sine')
   }
   for(const beat of [153,154.1,155.2,156.3]){
     cue(beat,880);cue(beat+.18,1175)
   }
   cue(156.92,540)
   for(const step of [165.64,165.895,166.15,166.41]){
     if(from<step&&to>=step)tone(audio,104,.15,.035,0,'sine',48)
   }
   cue(182.27,784);cue(191.38,880);cue(201.7,523)
   if(from<224.25&&to>=224.25)tone(audio,155,.105,.035,0,'sine',65)
 })
 const [title,label,copy,translation]=en&&at<starts.departure?officeEnglish[index]:original
 const tag=!en?label:at===56?'Early 2026':at===152?'The next morning':at===167?'Some time later':at===197?'Personal project':label
 const text=en?translation??copy:copy
 const captionDuration=at>=starts.departure&&at<end?(scenes[index+1][0]-at)*pace(at)+'s':undefined
 useEffect(()=>{
   if(!ready)return
   let stopped=false,frame=0,seconds:number=scenes[first.current][0],last=performance.now(),current=first.current
   let idle=0,ms=0,wasWalking=false
   let action=actions.findIndex(([time])=>time>=seconds),waiting=0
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
     }:undefined,en)):undefined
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
       const previous=seconds
       if(!reduced&&action>=0&&action<actions.length&&seconds>=actions[action][0]){
         if(!waiting)ask(action)
         waiting+=dt
         if(!pressed.current&&waiting<3000)return
         ask(-1)
         pressed.current=false
         waiting=0
         action++
       }
       const nextAction=!reduced&&action>=0?actions[action]?.[0]:undefined
       seconds=Math.min(nextAction??end,seconds+dt/1000/pace(seconds))
       if(!reduced&&seconds>=152&&seconds<225)morningSound(previous,seconds)
       if(!reduced&&seconds>=56&&previous<starts.morning)sounds(previous-56,seconds-56)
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
       if(seconds>=end&&!reduced){
         idle=previous<end?0:idle+dt/1000
         // Only the sleeping cat is still moving behind the links.
         cue?.(end+Math.floor(idle*15)/15)
       }else cue?.(t)
       if(!reduced&&veil.current){
         const light=t<50?Math.max(0,1-Math.abs(t-10.5)/.81):Math.max(0,1-Math.abs(t-56)/1.05,Math.min(1,1.32-Math.abs(t-116)/.86),Math.min(1,1.35-Math.abs(t-starts.morning)/1.65))
         veil.current.style.background=t<50?'#fff5d8':'#090f1a'
         veil.current.style.opacity=String(light*light*(3-2*light))
       }
       if(seconds>=end&&(reduced||!cue))cancelAnimationFrame(frame)
     }
     frame=requestAnimationFrame(tick)
   }
   start()
   return ()=>{stopped=true;cancelAnimationFrame(frame)}
 },[ready,room,reduced])
 const notify=useEffectEvent(()=>{
   if(audio)[784,1175].forEach((f,i)=>tone(audio,f,.6,.10,i*.14,'sine'))
 })
 useEffect(()=>{if(at===214&&ready)notify()},[at,ready])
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
   {prompt>=0&&<button className="morning-action" onClick={()=>{pressed.current=true}}>{actions[prompt][en?2:1]}</button>}
   {at===214&&<div className={room?"echo":"invitation echo"} role="status">
     <b>{en?'Message from a friend':'Pesan dari teman'} · 2020</b>{invitation[language].join(' ')}
   </div>}
   {at===end?<><div className="finale" data-stage="ending" data-shot={shot}>
     <div>
       <strong><i/>{floorLabel(language,10)} · {en?'In progress':'Masih berjalan'}</strong>
       <h1 lang="en" aria-label="Help Me Level Up"><Word word="HELP ME"/><Word word="LEVEL UP"/></h1>
       <p>Vian Alfalah · Frontend Developer</p>
       <p className="availability">{en?'Open to work':'Terbuka untuk peluang kerja'}</p>
       <div className="final-actions">
         <a className="action" href="mailto:vianalfalah248@gmail.com"><span aria-hidden>▶</span> {en?'Hire Me':'Hubungi saya'}</a>
         <a href={portfolio} target="_blank" rel="noopener noreferrer">{en?'View portfolio':'Lihat portofolio'} <span aria-hidden>↗</span></a>
       </div>
       <a className="replay" href="./"><span aria-hidden>↺</span> {en?'Replay story':'Ulangi cerita'}</a>
       <button className="replay" aria-haspopup="dialog" onClick={()=>credits.current?.showModal()}>{en?'Credits':'Kredit'}</button>
     </div>
   </div>
   <dialog className="credits" aria-labelledby="credits-title" ref={credits}>
     <div><button className="close" aria-label={en?'Close':'Tutup'} onClick={()=>credits.current?.close()}>×</button>
       <h2 id="credits-title">{en?'Credits':'Kredit'}</h2>
     </div>
     <h3>{en?'Models & assets':'Model & aset'}</h3>
     <a href="/office/credits.txt" target="_blank" rel="noopener noreferrer">HoYoverse · {en?'Characters & artists':'Karakter & kreator'}</a>
     <a href="https://sketchfab.com/3d-models/bronya-2-honkai-impact-b73105772ecd468d9b260c39e13ebad0" target="_blank" rel="noopener noreferrer">Bronya · ilyakardailskiy</a>
     <a href="https://sketchfab.com/3d-models/dr-mei-515a690139f84159aef1db6cce1b068b" target="_blank" rel="noopener noreferrer">Dr. MEI · That one larry</a>
     <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">Bronya &amp; Dr. MEI · CC BY 4.0</a>
     <a href="https://humanoit.dev/editor.html" target="_blank" rel="noopener noreferrer">Vian · Humanoit</a>
     <a href="https://3d.freegameui.net/models" target="_blank" rel="noopener noreferrer">{en?'Plants & locker':'Tanaman & loker'} · Free Game 3D</a>
     <a href="/departure/SOURCES.txt" target="_blank" rel="noopener noreferrer">{en?'Cat':'Kucing'} · sumpitueslag · {en?'Asset notes':'Catatan aset'}</a>
     <h3>{en?'Web reference':'Referensi web'}</h3>
     <a href="https://ranit.in/" target="_blank" rel="noopener noreferrer">ranit.in</a>
     <a href="https://youtu.be/7mQ0HvrY4Fo?si=oOSCrnooRk59Ou6l" target="_blank" rel="noopener noreferrer">YouTube · {en?'Reference video':'Video referensi'}</a>
   </dialog></>:at>=56?<div className="departure" data-stage={at>=starts.ending?"ending":at>=starts.morning?"morning":"departure"} data-shot={shot} aria-live="polite" aria-atomic="true">
     {text&&<div key={title} style={{animationDuration:captionDuration,animationPlayState:prompt>=0?'paused':undefined}}>{tag&&<strong>{tag}</strong>}<p>{text}</p></div>}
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
