import React,{useEffect,useEffectEvent,useRef,useState} from 'react'
import {useSceneDelay} from '../shared/useSceneDelay'
import {tone} from '../bootcamp/Bootcamp'
import type {Language} from '../career'
import {Word} from '../shared/Word'
import type {Place,studio} from './studio'
import './simulation.css'
import {Hybrid,type Chapter} from '../office/Hybrid'
import {FirstDay} from '../home/FirstDay'

type Room=ReturnType<typeof studio>
type Choice=[Place,string,string]
const study:Choice[]=[['desk','Belajar di laptop','Practice coding'],['shelf','Baca buku','Read a book'],['phone','Tanya teman','Call a friend'],['bed','Istirahat','Rest']]
const search:Choice[]=[['desk','Kirim CV','Send my résumé'],['shelf','Baca catatan','Review my notes'],['phone','Latihan bersama teman','Practice with a friend'],study[3]]
const story=[
 {step:'bootcamp',place:'desk',hour:8,screen:'editor',id:'Aku ikut bootcamp dari rumah.',en:'I joined the bootcamp from home.'},
 {step:'bootcamp',place:'shelf',hour:11,screen:'editor',id:'Kukira kami akan mulai dari dasar. Ternyata kelas langsung masuk ke materi lanjutan.',en:'I thought we’d start with the basics. The class went straight into advanced topics.'},
 {step:'bootcamp',place:'desk',hour:17,screen:'editor',pose:'stuck',id:'Di minggu-minggu awal, aku sering sakit kepala dan mual saat berusaha mengikuti pelajaran.',en:'In those first few weeks, trying to keep up left me with headaches and nausea.'},
 {step:'bootcamp',place:'desk',hour:23,screen:'editor',pose:'sleep',id:'Aku sempat ingin berhenti. Tapi kalau mengundurkan diri, aku harus membayar denda.',en:'I wanted to quit, but I’d have to pay a penalty if I dropped out.'},
 {step:'bootcamp',place:'phone',hour:19,screen:'editor',id:'Aku meminta bantuan seorang teman. Dia mau membimbingku saat aku kesulitan.',en:'I asked a friend for help. Whenever I got stuck, they took the time to walk me through it.'},
 {step:'bootcamp',place:'desk',hour:20,screen:'editor',pose:'help',id:'Sedikit demi sedikit, aku mulai paham dan bisa mengikuti kelas lagi.',en:'Little by little, the code started to make sense. I could finally keep up with the class.'},
 {step:'bootcamp',place:'center',hour:9,screen:'editor',pose:'cheer',id:'Akhirnya, aku lulus bootcamp!',en:'I made it through the bootcamp!'},
 {step:'search',place:'desk',hour:10,screen:'cv',id:'Setelah lulus, pekerjaan yang kutunggu belum juga datang. Aku mulai mencari lowongan dan mengirim CV sendiri.',en:'The job I’d hoped for after bootcamp hadn’t come through. I started looking for openings and sending out my résumé.'},
 {step:'search',place:'desk',hour:15,screen:'editor',id:'Beberapa perusahaan memintaku mengerjakan tes coding.',en:'Several companies asked me to take a coding test.'},
 {step:'search',place:'desk',hour:17,screen:'interview',id:'Lalu datang panggilan wawancara kerja. Kali ini aku sudah terbiasa menjelaskan kode yang kutulis.',en:'Then came the job interviews. By now I was used to explaining my code.'},
 {step:'search',place:'phone',hour:21,screen:'cv',id:'Sambil menunggu kabar, aku dan teman-teman yang juga mencari kerja saling menyemangati.',en:'While we waited to hear back, my friends and I encouraged each other. They were looking for work too.'},
 {step:'notice',place:'phone',hour:9,screen:'cv',id:'Awal 2021, sebuah email masuk. Aku sudah lama menunggu kabar ini.',en:'In early 2021, the email I’d been waiting for finally arrived.'},
 {step:'letter',place:'phone',hour:9,screen:'cv',id:'Kamu diterima sebagai Frontend Developer di tim kami. Selamat bergabung!',en:'We’re pleased to offer you the Frontend Developer position. Welcome to the team!'},
 {step:'hired',place:'center',hour:10,screen:'cv',pose:'cheer',id:'Aku langsung mengabari orang tuaku. Mereka ikut senang. Besok aku mulai bekerja dari rumah.',en:'I told my parents right away. They were happy for me. Tomorrow I’d start working from home.'}
] as const
const firstJob=story.findIndex(s=>s.step==='search')
const last=story.length-1

export function Simulation({language,audio,reduced,back,working,returning,hired,startWork,hybrid,startHybrid,chapter,onChapter}:{language:Language,chapter:Chapter,onChapter:(next:Chapter)=>void,hybrid:boolean,startHybrid:()=>void,working:boolean,returning:boolean,hired:boolean,startWork:()=>void,audio:AudioContext|null,reduced:boolean,back:()=>void}){
 const day=useRef<((dir:number)=>void)|null>(null)
 const en=language==='en'
 const [index,setIndex]=useState(()=>hired?last:location.hash==='#kerja'?firstJob:0)
 const beat=story[index],step=working?'work':beat.step
 const [place,arrived]=useState<Place>('center')
 const [manual,select]=useState<Place|null>(null)
 const [busy,walk]=useState(false),[turn,rotate]=useState(0)
 const [state,ready]=useState<'loading'|'3d'|'pixel'>('loading')
 const canvas=useRef<HTMLCanvasElement>(null),room=useRef<Room|null>(null)
 const markers=useRef<HTMLDivElement>(null)
 const training=step==='bootcamp',searching=step==='search',notice=step==='notice',offer=step==='letter',won=step==='hired'
 const actions=training?study:search
 const title=training?(en?'Learn coding':'Belajar coding'):won?(en?'First job':'Kerja pertama'):(en?'Job hunt':'Cari kerja')
 const destination=manual??beat.place
 const phoneCall=destination==='phone'&&(training||searching)
 const pose=phoneCall?'call':!manual&&'pose' in beat?beat.pose:'idle'
 const hour=manual==='bed'?22:beat.hour
 const night=hour>=19
 const disabled=busy||state==='loading'
 useEffect(()=>{
   let closed=false,cleanup=()=>{}
   const el=canvas.current!
   import('./studio').then(({studio})=>{
     if(closed)return
     const sim=studio(el,reduced,markers.current!);room.current=sim
     cleanup=()=>{sim.dispose();room.current=null}
     ready('3d')
   }).catch(async()=>{
     // Retain the playable story in the original pixel bedroom without WebGL.
     const {bedroom}=await import('../journey/vian')
     if(closed)return
     const art=bedroom(el);cleanup=art.destroy
     await art.painted
     if(!closed){art.draw(4.4,0,true,0,1);ready('pixel')}
   })
   return ()=>{closed=true;cleanup()}
 },[reduced])
 useEffect(()=>{
   const sim=room.current
   if(!sim||working)return
   sim.update(turn,hour,offer||won,manual==='desk'?(training?'editor':'cv'):beat.screen,pose)
 },[turn,hour,state,step,beat,pose,manual])
 const chime=useEffectEvent(()=>{
   if(!audio)return
   const notes=won?[330,440,554,660,880,1108]:notice?[784,1175]:[440,554]
   notes.forEach((f,i)=>tone(audio,f,.45,.042,i*.135))
 })
 useEffect(()=>{if(!working)chime()},[step])
 const entering=index===0&&!reduced&&place==='center'
 const moving=state==='3d'&&destination!==place
 useSceneDelay(!working&&moving&&!busy?(entering&&!manual?1900:0):null,()=>{
   walk(true)
   room.current!.move(destination,()=>{arrived(destination);walk(false)})
 },destination)
 function advance(dir=1){
   if(state==='loading'||document.querySelector('.office-talk,.office-roam,dialog[open]'))return
   if(hybrid){if(dir<0&&chapter==='hybrid')back();return}
   if(working){day.current?.(dir);return}
   if(index===0&&dir<0){back();return}
   if(index===last&&dir>0){if(!busy&&!moving)startWork();return}
   select(null)
   setIndex(index+dir)
 }
 const duration=offer?6800:won?6000:beat[language].length>80?5900:4200
 useSceneDelay(working||disabled||moving?null:manual?4000:duration,()=>{
   if(manual)select(null)
   else advance()
 },manual??index)
 const wheel=useRef({time:-Infinity,total:0,used:false}),touch=useRef(0)
 useEffect(()=>{
   const dialog=()=>document.querySelector('dialog[open]')
   function key(e:KeyboardEvent){
     if(dialog()||e.altKey||e.ctrlKey||e.metaKey)return
     if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageUp','PageDown','Escape'].includes(e.key))e.preventDefault()
     if(e.repeat)return
     if(e.key==='Escape'||hybrid&&e.key==='ArrowLeft')back()
     else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key))advance(-1)
     else if(['ArrowRight','ArrowDown','PageDown'].includes(e.key))advance()
     else if((training||searching)&&state==='3d'&&['1','2','3','4'].includes(e.key))select(actions[Number(e.key)-1][0])
   }
   function scroll(e:WheelEvent){
     if(dialog()||e.ctrlKey||!e.deltaY)return
     e.preventDefault()
     const now=performance.now(),g=wheel.current
     if(now-g.time>220||g.total*e.deltaY<0){g.total=0;g.used=false}
     g.time=now
     g.total+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
     if(!g.used&&Math.abs(g.total)>=24){g.used=true;advance(Math.sign(g.total))}
   }
   window.addEventListener('wheel',scroll,{passive:false});window.addEventListener('keydown',key)
   return ()=>{window.removeEventListener('wheel',scroll);window.removeEventListener('keydown',key)}
 })
 const nextLabel=notice?(en?'Open email':'Buka email'):(en?'Continue':'Lanjutkan cerita')
 const recruiter=en?'Recruiting team':'Tim Rekrutmen'
 return <div className={'sim'+(night?' evening':'')} data-step={step} data-beat={index} data-place-now={place} data-detail={!working&&offer||undefined} data-finished={!working&&won||undefined} data-render={state}
   onTouchStart={e=>touch.current=e.touches[0].clientY}
   onTouchEnd={e=>{const dy=touch.current-e.changedTouches[0].clientY;if(Math.abs(dy)>50)advance(Math.sign(dy))}}>
   <div className="stars" aria-hidden>{Array.from({length:76},(_,i)=><i key={i} style={{left:(i*53.3%100)+'%',top:(i*i*7.32%100)+'%',animationDelay:-i*.13+'s'}}/>)}</div>
   <div className="room3d">
     <canvas ref={canvas} aria-label={chapter==='ending'?(en?'Vian rereads a message from 2020, puts his phone down and strokes his white cat beside the laptop.':'Vian membaca kembali pesan tahun 2020, meletakkan ponsel, lalu mengelus kucing putihnya di samping laptop.'):chapter==='morning'?(en?'Vian silences his alarm in bed, sits up and later works and plays games on his laptop.':'Vian mematikan alarm sambil berbaring, duduk, lalu bekerja dan bermain gim di laptop.'):chapter==='departure'?(en?'Vian packs his belongings, clocks out one last time and takes the elevator. Back home, he opens his laptop as his white cat approaches.':'Vian mengemas buku, tanaman, dan gelas berisi pulpen, berjalan membawa kardus ke pintu, absen pulang untuk terakhir kali, menuju lift, lalu membuka laptop di kamar saat kucing putihnya menghampiri'):hybrid?(en?'Vian works from home and at the office':'Vian bekerja dari rumah dan kantor'):en?"Vian’s room":"Kamar Vian"} />
     {state==='loading'&&<b>{en?'Preparing the room…':'Menyiapkan kamar…'}</b>}
     <div className="objects" ref={markers}>
       {(training||searching)&&state==='3d'&&actions.map(([place,id,english])=>
         <button className="hotspot" key={place} data-place={place} disabled={disabled} onClick={()=>select(place)} aria-label={en?english:'Pilih objek untuk '+id} title={en?english:id}/>)}
       {notice&&<button className="mail-notice" data-place="phone" onClick={()=>advance()} disabled={disabled} aria-label={en?'Open recruitment email':'Buka email penerimaan kerja'}>
         <svg aria-hidden viewBox="0 0 28 24" shapeRendering="crispEdges">
           <path fill="#382451" d="M0 4h26v19H0z"/>
           <path fill="#ffca6e" d="M2 6h22v15H2z"/>
           <path fill="none" stroke="#a35145" strokeWidth="2" d="M2 7l11 8 11-8"/>
           <path fill="#eb554e" d="M18 0h10v10H18z"/>
           <path fill="#fff7d9" d="M22 2h2v6h-2z"/>
         </svg>
         <span><b>{recruiter}</b>{en?'Application update':'Hasil seleksi kerja'}</span>
       </button>}
     </div>
   </div>
   {hybrid?<Hybrid language={language} chapter={chapter} onChapter={onChapter} room={room.current} ready={state!=='loading'} audio={audio} reduced={reduced}/>:working?<FirstDay ref={day} returning={returning} language={language} back={back} startHybrid={startHybrid} ready={state!=='loading'} room={room.current} audio={audio} reduced={reduced}/>:<>
   <div className="mission" key={step} aria-live="polite">
     <strong><i/>{training?'2020 · Bootcamp':searching?(en?'After bootcamp':'Setelah lulus bootcamp'):(en?'Early 2021':'Awal 2021')+(offer?(en?' · Inbox':' · Kotak masuk'):'')}</strong>
     {offer?<div className="inbox">
       <b>{recruiter}</b>　→　Vian
       <h2>{en?'Congratulations, Vian!':'Selamat, Vian!'}</h2>
       <p>{beat[language]}</p>
       <h3>React.js · {en?'Remote':'Kerja jarak jauh'}</h3>
     </div>:<>
       <h1 aria-label={title}>{title.toUpperCase().split(' ').map(word=><Word key={word} word={word}/>)}</h1>
       <div className="hint-lines"><p key={index} aria-hidden="false">{beat[language]}</p></div>
     </>}
     {(training||searching)&&state==='3d'&&<div className="room-tip">{manual?actions.find(a=>a[0]===manual)?.[en?2:1]:en?'Select an object to guide Vian.':'Pilih benda di kamar untuk mengarahkan Vian.'}</div>}
   </div>
   {!won&&!offer&&<div className="sim-bottom">
       <button className="hint" onClick={()=>advance()} aria-label={nextLabel} disabled={state==='loading'}><b/>
         {notice?nextLabel:<><span className="desktop">{en?'Scroll to continue':'Scroll untuk lanjut'}</span><span className="mobile">{en?'Swipe to continue':'Usap untuk lanjut'}</span></>}
       </button>
     {state==='3d'&&<div className="angles">
       <button aria-label={en?'Rotate camera left':'Putar kamera ke kiri'} disabled={turn===-1} onClick={()=>rotate(turn-1)}>↶</button>
       <span>{en?'Camera angle':'Sudut kamera'}</span>
       <button aria-label={en?'Rotate camera right':'Putar kamera ke kanan'} disabled={turn===1} onClick={()=>rotate(turn+1)}>↷</button>
     </div>}
   </div>}
  </>}
 </div>
}
