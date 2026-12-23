import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource/space-grotesk/latin-500.css'
import '@fontsource/space-grotesk/latin-700.css'
import './style.css'
import {Word} from './shared/Word'
import {landscape,palette} from './journey/world'
import {school,college,stops,position,invitation,floorLabel} from './career'

const Bootcamp=React.lazy(()=>import('./bootcamp/Bootcamp').then(m=>({default:m.Bootcamp})))
const OfficeNovel=React.lazy(()=>import('./office/OfficeNovel').then(m=>({default:m.OfficeNovel})))
const Simulation=React.lazy(()=>import('./simulation/Simulation').then(m=>({default:m.Simulation})))
const labels={
 id:{start:'Mulai Berpetualang',home:'layar awal',sound:'Suara',audio:'Musik dan notifikasi',walk:'Scroll untuk berjalan',jump:'Spasi untuk lompat',swipe:'Usap ke atas',previous:'Lantai sebelumnya',next:'Lantai berikutnya',school:'Masa sekolah',kick:'Tendang lagi',ring:'Bel lagi',kite:'Motif layang',session:'sesi ini',close:'Tutup',paint:'Gambar motif untuk layang-layangmu.',colors:['Penghapus','Putih','Jingga','Kuning','Hijau'],pixel:'Piksel',apply:'Pasang motif'},
 en:{start:'Start Adventure',home:'Home',sound:'Sound',audio:'Music and notifications',walk:'Scroll to walk',jump:'Space to jump',swipe:'Swipe up',previous:'Previous floor',next:'Next floor',school:'School days',kick:'Kick again',ring:'Ring again',kite:'Kite design',session:'this session',close:'Close',paint:'Draw a design for your kite.',colors:['Eraser','White','Orange','Yellow','Green'],pixel:'Pixel',apply:'Apply design'}
}
const languageKey='life-in-levels-language'
function loadLanguage():keyof typeof labels{
 try{return localStorage.getItem(languageKey)==='en'?'en':'id'}catch{return 'id'}
}
const childhood={
 id:{tag:floorLabel('id',1)+' · Masa kecil',action:'Ke sekolah',copy:'Aku dan keluargaku tinggal di lantai atas rumah susun. Di lantai bawah, orang tuaku membuka toko kelontong.'},
 en:{tag:floorLabel('en',1)+' · Childhood',action:'Head to school',copy:'My family and I lived upstairs in an apartment building. My parents ran a grocery store on the ground floor.'}
}
const makeStory=(lang:keyof typeof labels)=>[
  {title:'Layar awal',tag:"A developer’s journey",words:['LIFE IN','LEVELS'],action:'',copy:'',item:'',id:0},
  {title:'Masa kecil',words:['HOME','SWEET HOME'],...childhood[lang],item:'',id:0},
  ...school.map(({title,years,id,words,idText,enText})=>({title,id,words,tag:floorLabel(lang,2)+' · '+title+' · '+years,...(lang==='id'?idText:enText)})),
  {title:'Pasar kaget',tag:floorLabel(lang,2)+(lang==='id'?' · Pasar Kaget':' · Weekend Market'),words:['SIDE','EVENT'],item:'',id:0,
   copy:lang==='id'?'Setiap akhir pekan, aku membantu ibuku berjualan di pasar kaget.':'Every weekend, I helped my mom run her stall at a local market.',
   action:lang==='id'?'Ke kampus':'Go to college'},
  {title:'Servis HP',tag:(lang==='id'?'Menuju ':'Next stop · ')+floorLabel(lang,3)+(lang==='id'?' · Kuliah':' · College'),words:[],action:'',copy:lang==='en'?'During school breaks, I learned to repair phones. I saved the money I earned for college.':'Saat libur sekolah, aku belajar memperbaiki HP. Uang dari jasa servis itu kutabung untuk biaya kuliah.',item:'',id:0},
  {title:'Kampus',tag:floorLabel(lang,3)+(lang==='id'?' · Masa kuliah':' · College'),...college[0][lang],item:lang==='id'?'HP Android':'Android phone',id:6}
]
const stories={id:makeStory('id'),en:makeStory('en')}
const last=stories.id.length-1
const length=stops[stops.length-1]
document.body.style.height=(100+120*length)+'dvh'
const distance=()=>document.body.scrollHeight-innerHeight
function here(){
 const p=scrollY*length/distance()
 return Math.round(position(p))
}
const saveKey='life-in-levels-v1'
function load(){
 try{
   const data=JSON.parse(localStorage.getItem(saveKey) || '{}')
   // Ignore the retired key and headlight without renumbering saved school items.
   if(typeof data.art==="string"&&!(data.items&1)&&Number.isInteger(data.items)&&data.items>=0&&data.items<2**14&&/^[0-4]{64}$/.test(data.art))return {items:data.items&~((1<<1)|(1<<5)),art:data.art as string}
 }catch{}
 return {items:0,art:'0'.repeat(64)}
}

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function go(i:number){
 if(i<0||i>=stops.length)return
 window.scrollTo({top:stops[i]*distance()/length,behavior:reduced.matches||Math.abs(i-here())>1?'instant':'smooth'})
}
function Item({level}:{level:number}){
 if(level>3)return <span className="badge" aria-hidden>★</span>
 return <img width="32" height="32" alt="" src={level===2?'/ball.svg':'/disk.svg'}/>
}
function App(){
 const canvas=useRef<HTMLCanvasElement>(null)
 const [active,setActive]=useState(0), [sound,setSound]=useState(false)
 const [language,setLanguage]=useState(loadLanguage)
 const paint=useRef<HTMLDialogElement>(null)
 const [messageReady,setMessageReady]=useState(false)
 const [save,setSave]=useState(load)
 const [draft,draw]=useState(save.art)
 const [color,select]=useState(3)
 const [sessionOnly,setSessionOnly]=useState(false)
 const effects=useRef({items:save.items,started:0,level:0,art:save.art,skip:false})
 const scene=Math.min(active,last)
 const en=language==='en'
 const ui=labels[language],story=stories[language]
 const [mode,choose]=useState<'boss'|'won'|'sim'|'day'|'out'|'returnDay'|'hired'|'hybrid'|'departure'|'morning'|'ending'>(()=>location.hash==='#ending'?'ending':location.hash==='#pagi'?'morning':location.hash==='#phk'?'departure':location.hash==='#hybrid'?'hybrid':location.hash==='#hari-pertama'?'day':['#simulasi','#kerja'].includes(location.hash)?'sim':location.hash==='#lolos'?'won':'boss')
 const fighting=active===stops.length-1
 const [session,newSession]=useState(0)
 function openLevel(level:'sim'|'day'|'out'|'returnDay'|'hired'|'hybrid'|'departure'|'morning'|'ending'){
   newSession(n=>n+1)
   choose(level)
 }
 const ending=fighting&&mode==='ending'
 const morning=fighting&&(mode==='morning'||ending)
 const departure=fighting&&(mode==='departure'||morning)
 const hybrid=fighting&&(mode==='hybrid'||departure)
 const officeMode=new URLSearchParams(location.search).get('office')
 const miniGame=officeMode==='roam'
 const novel=fighting&&mode==='hybrid'&&new URLSearchParams(location.search).get('office')==='2d'
 const working=fighting&&(mode==='day'||mode==='returnDay'||mode==='out'||hybrid)
 const sim=fighting&&(working||mode==='sim'||mode==='hired')
 const goBack=()=>ending?openLevel('morning'):morning?openLevel('departure'):departure?openLevel('hybrid'):hybrid||mode==='out'?openLevel('returnDay'):working?openLevel('hired'):sim?choose('won'):go(active-1)
 useEffect(()=>{if(active>0&&!fighting)choose('boss')},[active,fighting])
 const beat=Math.min(active-scene,college.length-1)
 function navigate(dir:number){
   if(scene===6&&dir===1){effects.current.skip=true;return}
   if(scene!==last){go(scene+dir);return}
   const progress=scrollY*length/distance()
   const next=dir===1?Math.floor(progress+.07)+1:Math.ceil(progress-.18)-1
   go(next<4?5:next+3)
 }
 const inSchool=scene>=2&&scene<=4
 const chapter=scene===last?3:Math.min(scene,2)
 const audio=useRef<AudioContext|null>(null)
 useEffect(()=>{
   return landscape(canvas.current!,setActive,reduced,effects,length,ready=>{
     setMessageReady(ready)
     const ctx=audio.current
     if(!ready||ctx?.state!=='running')return
     for(const [i,freq] of [784,1175].entries()){
       const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+i*.14
       osc.frequency.value=freq
       gain.gain.setValueAtTime(.0001,t)
       gain.gain.exponentialRampToValueAtTime(.10,t+.013)
       gain.gain.exponentialRampToValueAtTime(.0001,t+.56)
       osc.connect(gain).connect(ctx.destination)
       osc.start(t);osc.stop(t+.6)
     }
   })
 },[])
 useEffect(()=>{
   function key(e:KeyboardEvent){
     if(fighting||paint.current?.open||e.altKey || e.metaKey || e.ctrlKey)return
     if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key)){
       e.preventDefault()
       if(e.repeat)return
       const forward=['ArrowRight','ArrowDown'].includes(e.key)
       navigate(forward?1:-1)
     }
   }
   window.addEventListener('keydown',key)
   return ()=>window.removeEventListener('keydown',key)
 },[scene,fighting])
 useEffect(()=>{
   if(!sound||beat>=5)return
   const ctx=audio.current!
   let step=0
   function play(){
     const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime
     osc.type='triangle'
     osc.frequency.value=[220,330,440,494,659,494,440,330][step++%8]*[1,1.25,1.5,1.125][scene%4]
     gain.gain.setValueAtTime(.0001,t)
     gain.gain.exponentialRampToValueAtTime(.055,t+.025)
     gain.gain.exponentialRampToValueAtTime(.0001,t+.7)
     osc.connect(gain).connect(ctx.destination)
     osc.start(t);osc.stop(t+.75)
   }
   play()
   const timer=setInterval(play,beat===4?850:480)
   return ()=>clearInterval(timer)
 },[sound,scene,beat])
 const {id,item,tag}=story[scene]
 const {words,action,copy}=scene===last?college[beat][language]:story[scene]
 const earned=(level:number)=>Boolean(save.items & (1<<level))
 function collect(level:number,art=save.art){
   const next={items:save.items | (1<<level),art}
   effects.current={...next,started:performance.now(),level,skip:false}
   setSave(next)
   try{localStorage.setItem(saveKey,JSON.stringify(next))}
   catch{setSessionOnly(true)}
 }
 useEffect(()=>{
   if(scene===last&&!fighting&&!earned(id))collect(id)
 },[scene,fighting])
 function openPaint(){draw(save.art);paint.current!.showModal()}
 function interact(){
   if(!id)go(scene+1)
   else {
     collect(id)
     if(id===4 && sound && audio.current){
       const ctx=audio.current
       const bell=ctx.createOscillator(),gain=ctx.createGain()
       bell.frequency.value=988
       gain.gain.setValueAtTime(.13,ctx.currentTime)
       gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+1.6)
       bell.connect(gain).connect(ctx.destination)
       bell.start();bell.stop(ctx.currentTime+1.6)
     }
   }
 }
 return <main lang={language} className={fighting?'duel':inSchool?'school':scene===last?'college':scene===6?'room':''}>
   <canvas ref={canvas} lang={language} aria-hidden/>
   <header>
    {fighting?<button className="return-chat" onClick={goBack} aria-label={ending?(en?"Back to Day One, Again":"Kembali ke pagi"):morning?(en?"Back to Last Day":"Kembali ke Last Day"):departure?(en?"Back to hybrid work":"Kembali ke kerja hybrid"):hybrid||mode==='out'?(en?"Back to my first job":"Kembali ke kerja pertama"):working?(en?"Back to the diorama":"Kembali ke diorama"):sim?(en?"Back to selection results":"Kembali ke hasil seleksi"):en?"Back to message":"Kembali ke pesan"}>← <span>{floorLabel(language,ending?10:morning?9:departure?8:hybrid?7:working?6:sim?5:4).toUpperCase()}</span> {ending?(en?"THE NEXT CHAPTER":"BAB BERIKUTNYA"):morning?(en?"DAY ONE, AGAIN":"HARI PERTAMA, LAGI"):departure?'LAST DAY':hybrid?"HYBRID":working?(language==='en'?'WORK':'KERJA'):sim?(language==='en'?'SIMULATION':'SIMULASI'):"BOOTCAMP"}</button>:<button className="logo" aria-label={'Vian Alfalah, '+ui.home} onClick={()=>go(0)}><svg viewBox="0 0 13 10" fill="currentColor"><path d="M1 2h2V1h7v1h2v2h1v5h-1v1h-2V9H9V8H4v1H3v1H1V9H0V4h1z"/><path fill="#1a1337" d="M3 3h1v1h1v1H4v1H3V5H2V4h1zm5 2h1v1H8zm2-2h1v1h-1z"/></svg>VIAN<span>ALFALAH</span></button>}
    {hybrid&&!departure&&(!officeMode||miniGame)&&<nav className="office-modes" aria-label={en?'Office mode':'Mode kantor'}>
      <a href="./#hybrid" aria-current={!miniGame?'page':undefined}>{en?'Story':'Cerita'}</a>
      <a href="./?office=roam#hybrid" aria-current={miniGame?'page':undefined}>Mini Game</a>
    </nav>}
    <div className="buttons">
    {scene===0&&<div className="languages" role="group" aria-label="Bahasa / Language">
      {(['id','en'] as const).map(lang=><button key={lang} lang={lang} aria-label={lang==='id'?'Bahasa Indonesia':'English'} aria-pressed={language===lang} onClick={()=>{
        setLanguage(lang)
        try{localStorage.setItem(languageKey,lang)}catch{/* Keep the selection for this session. */}
      }}>{lang.toUpperCase()}</button>)}
    </div>}
    <button aria-label={ui.sound} title={ui.audio} aria-pressed={sound} onClick={()=>{
      audio.current??=new AudioContext()
      sound?audio.current.suspend():audio.current.resume()
      setSound(!sound)
    }}><svg viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3Z"/><path d={sound?'M16 8Q20 12 16 16M19 5Q26 12 19 19':'M16 10L21 15M21 10L16 15'}/></svg></button>
    </div>
   </header>
   {fighting?<React.Suspense fallback={<div role="status">{en?'Loading…':'Memuat…'}</div>}>
     {novel?
       <OfficeNovel language={language} reduced={reduced.matches} back={goBack} finish={()=>openLevel('departure')}/>:sim?
       <Simulation language={language} key={session} hired={mode==='hired'} working={working} returning={mode==='returnDay'}
         hybrid={hybrid||mode==='out'} chapter={ending?'ending':morning?'morning':departure?'departure':'hybrid'} onChapter={choose}
         startHybrid={()=>choose('out')} startWork={()=>choose('day')} audio={sound?audio.current:null} reduced={reduced.matches} back={goBack}/>:
       <Bootcamp language={language} accepted={mode==='won'} enter={()=>choose('sim')} audio={sound?audio.current:null} reduced={reduced.matches} back={()=>go(active-1)}/>}
   </React.Suspense>:<>
   <section>
    <article lang={scene===0?'en':undefined} key={active}>
     <strong lang={scene===0?'en':language}><i/>{tag}{scene===last&&' · '+college[beat].year}</strong>
     {words.length>0&&<h1 lang={scene<2||scene===5?'en':undefined} aria-label={words.join(' ')}>{words.map(w=><Word key={w} word={w}/>)}</h1>}
    </article>
    {inSchool&&<nav aria-label={ui.school}>{school.map(({title},i)=>
      <button key={title} aria-current={scene===i+2?'step':undefined} onClick={()=>go(i+2)}>
       <svg viewBox="0 0 16 16" aria-hidden><path fill="#fff6db" d="M1 3h3V2h2l2 3 2-3h2v1h3v6h-3v5H4V9H1z"/><path fill="currentColor" d="M7 5h2v5H7zM4 11h8v4H4zM1 8h3v1H1zm11 0h3v1h-3z"/></svg>{title}
      </button>)}</nav>}
    <div aria-live="polite">
     {copy&&<p key={scene}>{copy}</p>}</div>
    {scene===last&&<button className="action" onClick={()=>go(last+beat+1)}><span aria-hidden>▶</span>{beat===5&&messageReady?(en?'Open message':'Buka pesan'):action}</button>}
    {scene<6&&<div className="play">
     <button className="action" onClick={interact}><span aria-hidden>▶</span>{scene===0?ui.start:earned(id)?id===2?ui.kick:ui.ring:action}</button>
     {inSchool&&<button className="kite" onClick={openPaint}><svg viewBox="0 0 20 24" aria-hidden><path fill="#ffcb73" d="M1 7 12 1l7 10-12 7z"/><path fill="#fb735d" d="M1 7 12 1 7 18l12-7z"/><path d="M7 18q-5 0-4 5" fill="none" stroke="white" strokeWidth="2"/></svg>{ui.kite}</button>}
    </div>}
    {inSchool&&earned(id)&&<div className="reward" role="status"><Item level={id}/> {item} {sessionOnly?'· '+ui.session:''}</div>}
   </section>
   {(beat===6||beat===5&&messageReady)&&<div aria-live="polite" className="invitation">
     <b>{en?'Message from a friend':'Pesan dari teman'}</b>
     {invitation[language].join(' ')}
     <button aria-label={beat===5?(en?'Read invitation':'Baca ajakan teman'):(en?'Apply from message':'Daftar dari pesan')} onClick={()=>go(last+beat+1)}/>
   </div>}
   <footer lang={language}>
    <div className="chapter">
     <span>{scene?floorLabel(language,chapter).toUpperCase():'START'}</span>
     {[story[0],story[1],story[2],story[last]].map((entry,i)=><em key={entry.title} className={i===chapter?'active':i===1&&chapter>1||earned(i)?'earned':''}/>)}
    </div>
    {scene===6?<button className="hint skip" onClick={()=>{effects.current.skip=true}}>{language==='en'?'Skip »':'Lewati »'}</button>:<button className="hint" onClick={()=>navigate(1)}><b/><span className="desktop">{beat===1?(en?'Scroll to join them':'Scroll untuk bergabung'):beat===2?(en?'Scroll to year two':'Scroll ke tahun kedua'):beat>=3?(en?'Scroll to continue':'Scroll untuk lanjut'):<>{ui.walk}<span className="jumpTip"> · {ui.jump}</span></>}</span><span className="mobile">{ui.swipe}</span></button>}
    <div className="buttons">{[-1,1].map(dir=><button key={dir} aria-label={dir<0?ui.previous:ui.next} disabled={active+dir<0||active+dir>=stops.length} onClick={()=>navigate(dir)}><svg viewBox="0 0 24 24" style={{transform:dir<0?'rotate(180deg)':''}}><path d="M3 12H21M14 5L21 12L14 19"/></svg></button>)}</div>
   </footer></>}
   <dialog className="paint" ref={paint} aria-label="Pixel Paint">
    <button className="close" aria-label={ui.close} onClick={()=>paint.current!.close()}>×</button>
    <h2>Pixel Paint</h2><p>{ui.paint}</p>
    <div className="palette">{palette.map((col,i)=><button key={col} aria-pressed={color===i} aria-label={ui.colors[i]} style={{background:col}} onClick={()=>select(i)}>{i===0?'×':''}</button>)}</div>
    <div className="grid">{[...draft].map((v,i)=><button key={i} aria-label={ui.pixel+' '+(i+1)} style={{background:palette[Number(v)]}} onClick={()=>draw(draft.slice(0,i)+color+draft.slice(i+1))}/>)}</div>
    <button className="action" disabled={!/[1-4]/.test(draft)} onClick={()=>{collect(3,draft);paint.current!.close()}}>{ui.apply}</button>
   </dialog>
 </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
