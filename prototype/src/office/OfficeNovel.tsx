import React,{useEffect,useState} from 'react'
import type {Language} from '../career'
import '../bootcamp/battle.css'
import '../simulation/simulation.css'
import './novel.css'

const art=['greeting','desk','meeting','coffee','home']
const image=(id:number)=>'/novel/'+art[id]+'.webp'

// Dialogue is fictional. Both replies return to the same autobiographical timeline.
export function OfficeNovel({language,reduced,back,finish}:{language:Language,reduced:boolean,back:()=>void,finish:()=>void}){
 const en=language==='en'
 const [index,show]=useState(0)
 const [reply,choose]=useState(0)
 const [letters,type]=useState(0)
 const answers=en?['I recognized your voice!','Where should I sit?']:['Aku langsung kenal suara Abang!','Aku duduk di mana, Bang?']
 const lines=[
   [0,2022,'',en?'I knew that voice before I saw him. Until then, we’d only met on video calls.':'Aku langsung kenal suara itu. Selama ini, kami cuma bertemu lewat layar laptop.'],
   [0,2022,'Senior',en?'Vian! We finally get to meet in person.':'Vian! Akhirnya ketemu langsung juga.'],
   [0,2022,'Vian',answers[reply]],
   [0,2022,'Senior',reply===0?(en?'All those calls paid off! Come sit next to me.':'Hahaha, keseringan video call, ya? Sini, duduk di sebelahku.'):(en?'Right here, next to me. Just ask if you get stuck.':'Di sini, sebelahku. Kalau bingung, langsung tanya aja.')],
   [1,2022,'',en?'I set my bag down beside the chair. For once, I could show him my screen just by turning it.':'Kutaruh tas di samping kursi. Sekarang, kalau mau menunjukkan sesuatu, aku tinggal memiringkan layar.'],
   [1,2023,'Vian',en?'Can you take a look? This button works on my laptop, but it disappears on my phone.':'Bang, boleh lihat sebentar? Di laptop tombolnya ada, tapi pas kubuka di HP, kok hilang?'],
   [1,2023,'Senior',en?'Try making the window narrower. See where it goes?':'Coba kecilkan jendelanya pelan-pelan. Kelihatan sekarang tombolnya lari ke mana?'],
   [2,2024,'',en?'At team meetings we’d go over what we’d built. This time it was my turn to walk everyone through it.':'Saat rapat, kami membahas hasil pekerjaan bersama. Kali ini giliranku menjelaskan ke teman-teman.'],
   [3,2025,'Senior',en?'Coffee? Or are you still looking for that button?':'Ngopi dulu, yuk. Atau masih nyari tombol yang hilang?'],
   [3,2025,'Vian',en?'Found it ages ago. This time I’m looking for the sugar.':'Tombolnya udah ketemu dari dulu, Bang. Sekarang aku lagi nyari gulanya.'],
   [4,2025,'',en?'On days I worked from home, we were back on video calls. Sometimes we’d still be laughing about yesterday’s coffee break.':'Di hari kerja dari rumah, kami kembali bertemu lewat layar. Kadang candaan waktu ngopi kemarin masih terbawa.'],
   [4,2025,'',en?'By the end of 2025, working with this team felt as familiar from my little desk at home as it did at the office.':'Akhir 2025, aku sudah terbiasa bekerja bersama tim ini, baik dari meja kecil di kamar maupun di kantor.']
 ] as const
 const [scene,year,speaker,text]=lines[index]
 const typing=!reduced&&letters<text.length
 const options=index===1&&!typing
 const last=index===lines.length-1
 function move(to:number){
   type(0)
   show(to)
 }
 function answer(i:number){choose(i);move(index+1)}
 function next(){
   if(typing)type(text.length)
   else if(last)finish()
   else if(!options)move(index+1)
 }
 useEffect(()=>{
   if(!typing)return
   const timer=setInterval(()=>{
     if(!document.hidden&&!document.querySelector('dialog[open]'))type(n=>n+1)
   },30)
   return ()=>clearInterval(timer)
 },[index,typing])
 useEffect(()=>{
   function key(e:KeyboardEvent){
     if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return
     if(e.key==='Escape'){if(!e.repeat)back();return}
     if(['Enter',' '].includes(e.key)&&e.target instanceof HTMLButtonElement){
       if(e.repeat)e.preventDefault()
       return
     }
     if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){
       if(index&&!e.repeat)move(index-1)
     }else if(options&&['1','2'].includes(e.key)){
       if(!e.repeat)answer(Number(e.key)-1)
     }else if(['Enter',' ','ArrowRight','ArrowDown','PageDown'].includes(e.key)){
       if(!e.repeat)next()
     }else return
     e.preventDefault()
   }
   window.addEventListener('keydown',key)
   return ()=>window.removeEventListener('keydown',key)
 })
 return <div className="sim novel" data-stage="hybrid" data-shot={index} lang={language}>
   <div className="novel-art" key={scene} style={{backgroundImage:'url('+image(scene)+')'}}/>
   {scene+1<art.length&&<img hidden src={image(scene+1)} alt=""/>}
   <div className="novel-copy" aria-live="polite" aria-atomic="true">
     <h1>{speaker||(en?['At the office','Side by side','Team meeting','Coffee break','Back at home']:['Di kantor','Satu ruangan','Rapat tim','Rehat kopi','Kembali di rumah'])[scene]}</h1>
     <div className="novel-tag">{speaker?(speaker==='Senior'?'Senior Developer':'Frontend Developer'):year}</div>
     <p aria-label={text}><span aria-hidden>{typing?text.slice(0,letters):text}</span></p>
   </div>
   {options?<div className="novel-replies">{answers.map((a,i)=><button key={a} onClick={()=>answer(i)}><b>{i+1}</b>{a}</button>)}</div>:
     <button className="novel-next" onClick={next} aria-label={typing?(en?'Show full line':'Tampilkan teks lengkap'):last?(en?'Floor 08':'Lantai 08'):(en?'Continue':'Lanjutkan')}><span>{last&&!typing?(en?'Floor 08 ':'Lantai 08 '):''}◆</span></button>}
   {index>0&&<button className="novel-back" onClick={()=>move(index-1)} aria-label={en?'Previous line':'Baris sebelumnya'}>‹</button>}
 </div>
}
