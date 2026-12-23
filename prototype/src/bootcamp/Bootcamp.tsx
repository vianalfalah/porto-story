import React,{useEffect,useRef,useState} from 'react'
import {floorLabel,type Language} from '../career'
import {Word} from '../shared/Word'
import {arena,type Shot,type View} from './arena'
import {useSceneDelay} from '../shared/useSceneDelay'
import './battle.css'
import '../simulation/simulation.css' // Level Up starts before Simulation mounts.

type Scene='intro'|'recap'|'test'|'passed'|'interview'|'coding'|'retry'|'revive'|'won'
type Beat={
 scene:Scene,attempt:number,ms:number|null,shot?:Shot,hp?:number,boss?:number,
 cleared?:number,cursor?:'yes'|'no'|'confirm',amount?:string
}
function failedTest(attempt:1|2|3):Beat[]{
 const beats:Beat[]=[{scene:'recap',attempt,ms:540}]
 for(let cleared=1;cleared<=attempt;cleared++){
   beats.push({scene:'recap',attempt,ms:800-attempt*80,shot:'strike',cleared})
 }
 beats.push({scene:'recap',attempt,ms:560,shot:'block',cleared:attempt},
   {scene:'recap',attempt,ms:1120,shot:'counter',hp:0,amount:'−100',cleared:attempt})
 return beats
}
function test(attempt:4|5):Beat[]{
 const beats:Beat[]=[{scene:'test',attempt,ms:960}]
 for(let i=0;i<5;i++){
   beats.push({scene:'test',attempt,ms:attempt===4?690:610-i*45,shot:'strike',cleared:i+1,hp:attempt===4?100-i*10:100})
   if(attempt===4&&i<4)beats.push({scene:'test',attempt,ms:530,shot:'counter',cleared:i+1,hp:90-i*10,amount:'−10'})
 }
 beats.push({scene:'passed',attempt,ms:3200,cleared:5,hp:attempt===4?60:100})
 return beats
}
const timeline:Beat[]=[
 {scene:'intro',attempt:1,ms:4800},
 ...failedTest(1),...failedTest(2),...failedTest(3),
 ...test(4),
 {scene:'interview',attempt:4,ms:2400,hp:60},
 {scene:'interview',attempt:4,ms:820,hp:60,shot:'strike',boss:50,amount:'−50'},
 {scene:'coding',attempt:4,ms:1350,hp:60,boss:50},
 {scene:'coding',attempt:4,ms:700,hp:60,boss:50,shot:'block'},
 {scene:'coding',attempt:4,ms:1150,hp:0,boss:50,shot:'counter',amount:'−60'},
 ...(['yes','no','yes','confirm'] as const).map((cursor,i):Beat=>({
   scene:'retry',attempt:4,hp:0,boss:50,cursor,ms:[920,1750,940,540][i]
 })),
 {scene:'revive',attempt:5,ms:5000},
 ...test(5),
 {scene:'interview',attempt:5,ms:1350},
 {scene:'interview',attempt:5,ms:680,shot:'strike',boss:75,amount:'−25'},
 {scene:'interview',attempt:5,ms:680,shot:'counter',boss:75,hp:80,amount:'−20'},
 {scene:'interview',attempt:5,ms:790,shot:'strike',boss:50,hp:80,amount:'−25'},
 {scene:'coding',attempt:5,ms:1350,boss:50,hp:80},
 {scene:'coding',attempt:5,ms:710,shot:'counter',boss:50,hp:60,amount:'−20'},
 {scene:'coding',attempt:5,ms:900,shot:'finish',hp:60,boss:50},
 {scene:'coding',attempt:5,ms:1450,shot:'impact',hp:60,boss:0,amount:'−50'},
 {scene:'coding',attempt:5,ms:1020,shot:'shatter',hp:60,boss:0},
 {scene:'won',attempt:5,ms:4000}
]
const last=timeline.length-1
const memories={
 id:['Banyak materi tes yang belum pernah kupelajari di kampus.',
     'Aku mulai mengenali pola soalnya. Kali ini aku bisa menjawab dua soal.',
     'Tiga soal berhasil kujawab, tapi aku masih belum lolos.'],
 en:['We hadn’t covered most of this in college.',
     'I started to spot patterns. This time I solved two problems.',
     'I solved three problems, but I still didn’t make the cut.']
}
const icons={
 trophy:'M3 0H13V2H16V6H15V8H13V9H11V10H9V13H12V14H13V16H3V14H4V13H7V10H5V9H3V8H1V6H0V2H3ZM2 4V6H4V4ZM12 4V6H14V4ZM5 2V5H6V2Z',
 check:'M0 8L3 5L6 8L13 1L16 4L6 14Z',
 star:'M7 0H9V4H11V6H15V9H11V11H9V16H7V11H5V9H1V6H5V4H7Z',
 heart:'M2 2H6V4H10V2H14V4H16V9H14V11H12V13H10V15H6V13H4V11H2V9H0V4H2Z',
 helm:'M0 1L5 5V3L8 0 11 3V5L16 1 14 8V12L9 16V10L13 7 8 9 3 7 7 10V16L2 12V8Z'
}
function Icon({name}:{name:keyof typeof icons}){
 return <svg aria-hidden viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges"><path fillRule="evenodd" d={icons[name]}/></svg>
}
function Life({hp,enemy}:{hp:number,enemy?:string}){
 const name=enemy||'VIAN'
 return <div className={'life'+(enemy?' enemy':'')}>
   <div><Icon name={enemy?'helm':'heart'}/><span aria-label={name}><Word word={name}/></span><b>{hp} HP</b></div>
   <div role="meter" aria-label={name} aria-valuenow={hp} aria-valuemin={0} aria-valuemax={100}><div style={{width:hp+'%'}}/></div>
 </div>
}
export function tone(ctx:AudioContext,f:number,duration:number,gain:number,delay=0,type:OscillatorType='triangle',end=f){
 const osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime+delay
 osc.type=type;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration)
 amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(gain,t+.012)
 amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
 osc.connect(amp).connect(ctx.destination);osc.start(t);osc.stop(t+duration+.01)
}
type Props={language:Language,accepted:boolean,enter:()=>void,audio:AudioContext|null,reduced:boolean,back:()=>void}
export function Bootcamp({language,accepted,enter,audio,reduced,back}:Props){
 const en=language==='en'
 const [exiting,exit]=useState(false)
 useSceneDelay(exiting?(reduced?1100:2800):null,enter)
 const [{index,started,skipped},setBeat]=useState(()=>({index:accepted?last:0,started:performance.now(),skipped:false}))
 const {attempt,scene,ms,shot,boss=100,hp=100,cleared=0,cursor,amount}=timeline[index]
 const intro=scene==='intro',won=scene==='won',revive=scene==='revive'
 const coding=scene==='coding'||scene==='retry'
 const second=scene==='interview'||coding
 const screen=useRef<HTMLCanvasElement>(null)
 const view=useRef<View>(null!)
 view.current={second,coding,revive,attempt,down:hp===0,win:won,cleared,shot,started,duration:ms??0}
 useEffect(()=>arena(screen.current!,()=>view.current,reduced),[reduced])
 function go(i:number,skipped=false){setBeat({index:i,started:performance.now(),skipped})}
 useSceneDelay(ms,()=>won?advance():go(index+1),index)
 const gatekeeper=en?'The Gatekeeper':'Sang Penjaga'
 const phase=(en?'Stage 02':'Tahap 02')+'  /  '+gatekeeper
 const fourth=attempt===4
 const story:Record<Scene,string[]>=en?{
   intro:['Stage 01  /  Coding','TECHNICAL TEST','After I applied, I got five coding problems. Each enemy here represents one of them.'],
   recap:['Technical test','Attempt '+attempt,memories.en[attempt-1]],
   test:['Stage 01  /  Technical test','Five problems',fourth?'On my fourth try, I finally solved all five problems.':'I was back at the first problem. This time I knew what to expect.'],
   passed:['Test results','Technical test passed',fourth?'Next came an interview and a live coding exercise.':'I had another shot at the interview.'],
   interview:[phase,'Interview',fourth?'I had to explain how I’d solved the problems.':'This time I’d practiced explaining my answers out loud.'],
   coding:[phase,'Live coding',fourth?'I wasn’t ready to write code on the spot.':'I talked through each step as I wrote the code.'],
   retry:['Attempt 04  /  Unsuccessful','One more try?','I didn’t pass the interview. I almost gave up.'],
   revive:['Attempt 05  /  Preparation','Back on my feet','I tried to remember the questions they’d asked and practiced my answers before applying again.'],
   won:['2020  /  Results','Accepted into the bootcamp','On my fifth try, I finally got into the bootcamp.']
 }:{
   intro:['Tahap 01  /  Pemrograman','TES TEKNIS','Setelah mendaftar, aku mendapat lima soal pemrograman. Tiap lawan di sini mewakili satu soal.'],
   recap:['Tes teknis','Percobaan ke-'+attempt,memories.id[attempt-1]],
   test:['Tahap 01  /  Tes teknis','Lima soal',fourth?'Baru di percobaan keempat aku bisa menyelesaikan kelima soal itu.':'Aku mengulang tes dari awal. Kali ini aku sudah tahu apa yang akan kuhadapi.'],
   passed:['Hasil tes','Lulus tes teknis',fourth?'Masih ada wawancara dan tes menulis kode secara langsung.':'Aku punya satu kesempatan lagi untuk menghadapi wawancara.'],
   interview:[phase,'Wawancara',fourth?'Aku diminta menjelaskan caraku menyelesaikan soal tadi.':'Kali ini aku sudah berlatih menjelaskan jawabanku.'],
   coding:[phase,'Live coding',fourth?'Aku belum siap saat diminta menulis kode di depan pewawancara.':'Sambil menulis kode, aku menjelaskan setiap langkahku.'],
   retry:['Percobaan 04  /  Gagal','Hampir menyerah','Aku gagal di tahap wawancara. Rasanya ingin berhenti sampai di sini.'],
   revive:['Percobaan 05  /  Persiapan','Mencoba lagi','Aku mengingat kembali pertanyaan saat wawancara, lalu berlatih menjawabnya sebelum mendaftar lagi.'],
   won:['2020  /  Hasil seleksi','Lolos seleksi bootcamp','Di percobaan kelima, akhirnya aku diterima di bootcamp.']
 }
 const [tag,heading,description]=story[scene]
 const result=en?(won?'YOU PASSED':'TEST PASSED'):(won?'KAU LULUS':'LULUS TES')
 const impact=shot==='block'?(en?'BLOCKED':'DITANGKIS'):amount
 const silent=won||revive||scene==='retry'||shot==='finish'||shot==='impact'||shot==='shatter'
 useEffect(()=>{
   if(!audio||silent)return
   let beat=0
   const timer=setInterval(()=>{
     if(document.hidden||document.querySelector('dialog[open]'))return
     const base=[110,87.31,130.81,98][Math.floor(beat/8)%4]
     if(beat%2===0)tone(audio,base,.32,.05)
     if(beat%4===0)tone(audio,104,.18,.09,0,'sine',34)
     tone(audio,base*[2,3,4,3,4,3,6,4][beat%8],.18,.014,0,'square')
     beat++
   },second?130:165)
   return ()=>clearInterval(timer)
 },[audio,second,silent])
 useEffect(()=>{
   if(!audio)return
   if(revive){
     tone(audio,65,1.15,.08,0,'sine',220)
     tone(audio,180,.85,.12,1.12,'sine',38)
     const chord=[220,330,440,660,880,1320]
     chord.forEach((f,i)=>tone(audio,f,1,.055,1.12+i*.1))
   }else if(shot==='finish')tone(audio,98,.88,.08,0,'triangle',784)
   else if(shot==='impact'){
     tone(audio,180,1.25,.14,0,'sine',36)
     tone(audio,1760,1.35,.04,0,'sine',880)
   }else if(shot==='shatter')tone(audio,560,.72,.1,0,'triangle',40)
   else if(won||scene==='passed'){
     const notes=won?[330,440,554,660,880,1108]:[440,554,660]
     notes.forEach((f,i)=>tone(audio,f,.54,.06,i*.115))
   }else if(cursor)tone(audio,cursor==='confirm'?880:cursor==='yes'?440:330,.13,.045)
   else if(intro)tone(audio,110,1,.06,0,'triangle',880)
   else if(shot)tone(audio,shot==='counter'?153:720+cleared*105,.25,.07,.12,'triangle',54)
 },[audio,index])
 useEffect(()=>{
   if(!won)return
   // Use the results screen to load the next floor before the portal opens.
   import('../simulation/Simulation').catch(()=>{})
   import('../simulation/studio').catch(()=>{})
 },[won])
 function advance(){
   if(exiting)return
   if(intro)go(1)
   if(won){
     exit(true)
     if(audio){
       tone(audio,165,.52,.05,0,'sine',660)
       const notes=[330,494,659,831,988,1319]
       notes.forEach((f,i)=>tone(audio,f,.55,.05,.38+i*.14))
     }
   }
 }
 useEffect(()=>{
   function key(e:KeyboardEvent){
     if(e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return
     if(e.key==='ArrowLeft'||e.key==='Escape'){e.preventDefault();if(!e.repeat)back();return}
     if((e.key==='Enter'||e.key===' ')&&e.target instanceof HTMLButtonElement)return
     if(['ArrowRight','ArrowDown',' ','Enter'].includes(e.key)){
       e.preventDefault();if(!e.repeat)advance()
     }
   }
   window.addEventListener('keydown',key)
   return ()=>window.removeEventListener('keydown',key)
 })
 const touch=useRef(0)
 return <div className={exiting?'battle exiting':'battle'} data-scene={scene} data-phase={second?2:1} data-attempt={attempt} data-shot={shot}
    onWheel={e=>{if(e.deltaY>4)advance()}}
    onTouchStart={e=>{touch.current=e.touches[0].clientY}}
    onTouchEnd={e=>{if(touch.current-e.changedTouches[0].clientY>45)advance()}}>
   <div className="stage">
    <canvas ref={screen} aria-hidden/>
    {!intro&&!won&&!revive&&<div className="duel-hud">
      <Life hp={hp}/>
      <div className="attempt"><span>{en?'Attempt':'Percobaan'}</span> 0{attempt} <span>/ 05</span></div>
      {second?<Life hp={boss} enemy={gatekeeper.toUpperCase()}/>:<div className="life questions">
        <div><Icon name="helm"/><span><Word word={en?'PROBLEMS':'SOAL'}/></span><b>{cleared} / 5</b></div>
        <div role="progressbar" aria-label={en?'Problems solved':'Soal selesai'} aria-valuenow={cleared} aria-valuemin={0} aria-valuemax={5}>
          {[1,2,3,4,5].map(n=><span key={n} className={n<=cleared?'solved':''}/>)}
        </div>
      </div>}
    </div>}
    {impact&&<div key={index} className={'impact'+(shot==='counter'?' on-vian':'')}>{impact}</div>}
    {intro&&<div className="reveal">
      <strong><i/>{floorLabel(language,4)} · {en?'Bootcamp selection':'Seleksi bootcamp'}</strong>
      <h1 aria-label={heading}>{heading.split(' ').map(w=><Word key={w} word={w}/>)}</h1>
      <div>2020　 /　 5 {en?'PROBLEMS':'SOAL'}</div>
    </div>}
    {cursor&&<div className="reveal" data-cursor={cursor}>
      <div className="victory retry">
        <div className="medal"><Icon name="star"/><Icon name="heart"/><Icon name="star"/></div>
        <h1 aria-label={en?'Try again?':'Coba lagi?'}><Word word={en?'TRY':'COBA'}/><Word word={en?'AGAIN?':'LAGI?'}/></h1>
        <div className="choices" aria-hidden>
          <span>{en?'YES':'YA'}</span><span>{en?'NO':'TIDAK'}</span>
          <svg viewBox="0 0 20 16" shapeRendering="crispEdges">
            <path fill="#100c29" d="M0 4H4V2H6V0H12V2H19V4H20V8H15V13H13V15H4V13H0Z"/>
            <path fill="#fff6d6" d="M1 6H3V12H1ZM5 5H7V3H11V4H18V6H11V7H13V9H11V10H13V12H11V13H6V11H5Z"/>
          </svg>
        </div>
      </div>
    </div>}
    {revive&&<div className="revive"><h1 aria-label={en?'Revive':'Bangkit'}><Word word={en?'REVIVE':'BANGKIT'}/></h1><b>+100 HP</b></div>}
    {(scene==='passed'||won)&&<div className="reveal" key={scene}>
      <div className="victory">
        <div className="medal"><Icon name="star"/><Icon name={won?'trophy':'check'}/><Icon name="star"/></div>
        <h1 aria-label={result}>{result.split(' ').map(w=><Word key={w} word={w}/>)}</h1>
        {won?(skipped?(en?'Selection complete':'Seleksi selesai'):'+500 EXP　✦　'+(en?'Persistence':'Ketekunan')):(en?'Stage':'Tahap')+' 01 / 02'}
      </div>
    </div>}
   </div>
   <div className="command" inert={exiting}>
    <div className="battle-copy" aria-live="polite">
     <strong><i/>{tag}</strong>
     {!intro&&<h2>{heading}</h2>}
     <p>{description}</p>
    </div>
    {intro&&<div className="advance">
      <button className="action" onClick={advance}><span aria-hidden>▶</span>{en?'Start':'Mulai'}</button>
    </div>}
    <div className="duel-bottom">
      <button onClick={back}>← {en?'Back':'Kembali'}</button>
      {!won&&<button onClick={()=>go(last,true)}>{en?'Skip battle':'Lewati pertarungan'} »</button>}
    </div>
   </div>
   {exiting&&<div className="level-up" role="status" lang={language} aria-label={floorLabel(language,5)+' · Bootcamp'}>
     <div className="promotion">
       <svg className="wings" viewBox="0 0 96 24" aria-hidden shapeRendering="crispEdges">
         <path fill="#f99557" d="M0 3H24L39 18H25L22 15H32L29 12H16L13 9H26L23 6H3ZM96 3H72L57 18H71L74 15H64L67 12H80L83 9H70L73 6H93Z"/>
         <path fill="#ffe190" d="M0 2H25L39 16H33L23 6H4ZM96 2H71L57 16H63L73 6H92Z"/>
         <path fill="#ffb460" d="M36 16L48 4L60 16V23L48 11L36 23Z"/>
         <path fill="#fff6c9" d="M36 12L48 0L60 12V16L48 4L36 16Z"/>
       </svg>
       <div className="level-title"><Word word={language==='id'?'LANTAI':'NEXT'}/><Word word={language==='id'?'BARU':'FLOOR'}/></div>
       <div className="level-track"><span>{floorLabel(language,4).toUpperCase()}</span><div/><b>{floorLabel(language,5).toUpperCase()}</b></div>
     </div>
   </div>}
 </div>
}
