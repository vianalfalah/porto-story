import React,{useEffect,useImperativeHandle,useRef,useState} from 'react'
import {Word} from '../shared/Word'
import {tone} from '../bootcamp/Bootcamp'
import {useSceneDelay} from '../shared/useSceneDelay'
import type {studio} from '../simulation/studio'
import type {Language} from '../career'
import {introMs,yearMs} from './timeLapse'
import './first-day.css'

const story=[
 {stage:'enter',ms:introMs.enter,id:['','',''],en:['','','']},
 {stage:'morning',ms:introMs.morning,
  id:['Awal 2021 · React.js','Hari pertama','Dari meja kecil di kamarku, aku mulai bekerja sebagai Frontend Developer. Akhirnya aku bisa membantu perekonomian keluargaku.'],
  en:['Early 2021 · React.js','First day','I started working as a frontend developer at the little desk in my room. I could finally help support my family.']},
 {stage:'call',ms:introMs.call,
  id:['2021 · Panggilan video','Mentorku','Di tempat kerja, aku bertemu seorang senior yang banyak membimbingku. Sampai sekarang, aku menganggapnya seperti saudaraku sendiri.'],
  en:['2021 · Video call','My mentor','A senior developer at work took me under his wing. To this day, I think of him as my big brother.']},
 {stage:'class',ms:introMs.class,
  id:['2021 · Kelas malam','Dua peran','Seusai bekerja, aku tetap duduk di meja yang sama. Kututup editor kode, lalu aku mengikuti kuliah daring.'],
  en:['2021 · Evening class','Two roles','After work, I stayed at the same desk. I closed my code editor and joined my online class.']},
 {stage:'pay',ms:5500,
  id:['2021 · Gaji pertama','Hasil kerja','Selain membantu keluarga, aku juga bisa membayar biaya kuliah dengan gajiku sendiri.'],
  en:['2021 · First paycheck','Payday','I could help my family and pay my own tuition with the money I earned.']},
 {stage:'2021',ms:yearMs,
  id:['2021 · Bekerja dari rumah','Hari demi hari','Hari demi hari, di bawah bimbingan dan pengawasan seniorku, aku mulai beradaptasi, belajar banyak hal baru, dan menambah pengalaman.'],
  en:['2021 · Working from home','Day by day','Day by day, with my mentor guiding me and checking my work, I found my footing, learned new skills, and gained experience.']},
 {stage:'2022',ms:5100,
  id:['2022 · Kerja hybrid','Jadwal baru','Memasuki tahun kedua, aku mulai bekerja secara hybrid. Hari itu, aku bersiap ke kantor untuk bertemu langsung dengan timku.'],
  en:['2022 · Hybrid work','A new routine','In my second year, I switched to a hybrid schedule. That morning, I got ready to meet my team in person.']}
] as const
export type Stage=typeof story[number]['stage']

export function FirstDay({ref,returning,language,room,ready,audio,reduced,startHybrid,back}:{
 returning:boolean,ref:React.Ref<(dir:number)=>void>,language:Language,startHybrid:()=>void,back:()=>void,
 room:ReturnType<typeof studio>|null,ready:boolean,audio:AudioContext|null,reduced:boolean
}){
 const [index,show]=useState(returning?story.length-1:0)
 const beat=story[index],{stage,ms}=beat
 const [tag,title,text]=beat[language]
 // Keep only one pending gesture while the camera or time lapse finishes.
 const pending=useRef(0),locked=useRef(true)
 function move(dir:number){
   if(dir<0&&index<=1)back()
   else if(index+dir===story.length)startHybrid()
   else show(index+dir)
 }
 useImperativeHandle(ref,()=>dir=>{
   if(stage==='enter'&&dir>0)return
   if(stage==='2021'&&!reduced&&dir>0){pending.current=0;return}
   if(locked.current)pending.current=dir
   else move(dir)
 })
 useEffect(()=>{
   locked.current=true
   pending.current=0
   room?.work(stage,language==='en')
 },[room,stage,language])
 const hold=reduced?200:stage==='enter'?ms:stage==='pay'||stage==='2021'?1800:900
 useSceneDelay(ready?hold:null,()=>{
   locked.current=false
   if(pending.current)move(pending.current)
   else if(stage==='enter')move(1)
 },stage)
 useSceneDelay(!ready||stage==='enter'?null:ms,()=>move(1),stage)
 useEffect(()=>{
   if(audio&&ready&&stage==='2022')
     [330,494,659,831,988].forEach((f,i)=>tone(audio,f,.45,.022,.16*i))
 },[stage,ready,audio])
 if(!ready)return null
 return <div className="work-day" data-stage={stage} aria-live="polite" aria-atomic="true">
   {title&&<div className="work-copy" key={stage}>
     <strong><i/>{tag}</strong>
     <h1 aria-label={title}>{title.split(' ').map((word,i)=><Word key={i} word={word.toUpperCase()}/>)}</h1>
     <p>{text}</p>
   </div>}
 </div>
}
