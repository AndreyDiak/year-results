import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, RotateCcw } from 'lucide-react';
import { Button } from './components/ui/button';
import months from './months.json';
import photos from './photos.json';
import galleries from './galleries.json';
import '@fontsource/cormorant-garamond/cyrillic-500.css';
import '@fontsource/cormorant-garamond/cyrillic-600.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/cyrillic-500-italic.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/manrope/cyrillic-800.css';
import '@fontsource/manrope/latin-800.css';
import './year-review.css';
import './motion.css';
import './finale-actions.css';
import './button-type.css';
import { Soundtrack, type SoundtrackHandle } from './components/Soundtrack';
import { introTrack, monthTracks, answersTrack } from './music';
import { assetUrl } from './lib/assets';
import { QuizIntro, QuizScreen, QuizComplete, QuizAnswers } from './components/Quiz';
import { FinalPoem } from './components/FinalPoem';
import { FlightWish } from './components/FlightWish';
import { questions, type QuizAnswer } from './quiz';
const layouts=['pair-right','portrait-left','small-right','portrait-left','portrait-left','collage','collage','pair-left','collage','project','pair-right','pair-left'];
function HolidayDecor(){return <div className="holiday-decor" aria-hidden="true"><svg className="holiday-lights" viewBox="0 0 1000 90" preserveAspectRatio="none"><path d="M-20 8Q500 80 1020 8" fill="none" stroke="#6e765a" strokeWidth="1.5"/>{Array.from({length:14},(_,i)=>{const x=20+i*74;const y=8+36*(1-Math.pow(x/500-1,2));return <g key={i} transform={`translate(${x} ${y})`}><path d="M0 0v9" stroke="#8f947c" strokeWidth="2"/><ellipse cy="13" rx="3.5" ry="6" fill={i%4===0?'#dca09c':i%4===1?'#e4d5a5':'#e8c98b'} className="light-bulb"/></g>})}</svg><svg className="holiday-bauble" viewBox="0 0 48 110"><path d="M25 0v53" stroke="#bca779" fill="none"/><path d="M19 54h12v8H19z" fill="#bca779"/><circle cx="25" cy="80" r="20" fill="#773a3d"/><path d="M12 69q13-12 25 0M6 80h38M12 92q13 10 25 0" fill="none" stroke="#c69a79" strokeWidth=".8"/><ellipse cx="17" cy="71" rx="3" ry="5" fill="#ffebcc" opacity=".25"/></svg><div className="snowfield">{Array.from({length:28},(_,i)=><i key={i} style={{left:((i*37)%100)+'%',top:'-16px',animationDelay:-((i*1.73)%19)+'s',animationDuration:(9+i%9)+'s',width:(i%3+2)+'px',height:(i%3+2)+'px'}}/>)}</div></div>}
function PhotoFrame({index,active}:{index:number;active:boolean}){
  const [flipping,setFlipping]=useState<number|null>(null);
  useEffect(()=>{
    if(!active||matchMedia('(prefers-reduced-motion: reduce)').matches){setFlipping(null);return;}
    let spinTimer=0,holdTimer=0;
    const schedule=()=>{spinTimer=window.setTimeout(()=>{
      const count=galleries[index].length;
      if(!count)return;
      const pick=Math.floor(Math.random()*count);
      setFlipping(pick);
      holdTimer=window.setTimeout(()=>{setFlipping(null);schedule();},1450);
    },2200+Math.random()*2600);};
    schedule();
    return ()=>{window.clearTimeout(spinTimer);window.clearTimeout(holdTimer);setFlipping(null);};
  },[active,index]);
  return <div className="photo-stage">{galleries[index].map((photo,j)=><figure key={photo.src} className={`photo-frame gallery-photo gallery-${j} ${j===0?'primary-photo':j===1?'secondary-photo':'extra-photo'} ${index===9?'group-photo':''} ${flipping===j?'is-flipping':''}`}><span className="photo-tape" aria-hidden="true"/><div className="photo-mat"><img src={assetUrl(photo.src)} alt={photo.alt} loading={index<2?'eager':'lazy'} style={{objectPosition:photo.position}}/></div>{index!==5&&index!==10&&<figcaption>{photo.sourceId===0?photo.caption:index===8&&j>0?(j===3?'Зоопарк':'Нижний Новгород'):photo.sharedAt.slice(8,10)+'.'+photo.sharedAt.slice(5,7)+'.2026'}</figcaption>}</figure>)}</div>;
}
function Confetti(){return <div className="confetti" aria-hidden="true">{Array.from({length:28},(_,i)=><i key={i} style={{left:((i*37)%100)+'%',animationDelay:(i%7)*.15+'s',animationDuration:(2.7+(i%5)*.24)+'s',background:['#e5d3aa','#dfa9ad','#a8cdd5','#d4c2ed'][i%4],rotate:(i*53)+'deg'}}/>)}</div>}
const LAST_SLIDE = months.length - 1;
const clampSlide = (index: number) => Math.max(0, Math.min(LAST_SLIDE, index));
const slideTop = (container: HTMLDivElement, index: number) => {
  const slide = container.children[index] as HTMLElement | undefined;
  return slide ? container.scrollTop + slide.getBoundingClientRect().top - container.getBoundingClientRect().top : 0;
};
const nearestSlide = (container: HTMLDivElement) => {
  const containerTop = container.getBoundingClientRect().top;
  let nearest = 0;
  let nearestDistance = Infinity;
  Array.from(container.children).forEach((child, index) => {
    const distance = Math.abs((child as HTMLElement).getBoundingClientRect().top - containerTop);
    if (distance < nearestDistance) { nearest = index; nearestDistance = distance; }
  });
  return clampSlide(nearest);
};
export default function App(){
 const [mode,setMode]=useState<'cover'|'quiz-intro'|'quiz'|'quiz-complete'|'story'|'answers'|'poem'|'flight-wish'>('cover');
 const [active,setActive]=useState(0);
 const activeRef=useRef(0);
 const scroll=useRef<HTMLDivElement>(null);
 const soundtrack=useRef<SoundtrackHandle>(null);
 const navLock=useRef(false);
 const navTimer=useRef<number|undefined>(undefined);
 useEffect(()=>{
   if(mode!=='story')return;
   const container=scroll.current;
   if(!container)return;
   const syncFromScroll=()=>{
     const nearest=nearestSlide(container);
     if(nearest!==activeRef.current){activeRef.current=nearest;setActive(nearest)}
   };
   const finishNavigation=()=>{
     if(!navLock.current)return;
     navLock.current=false;
     window.clearTimeout(navTimer.current);
     syncFromScroll();
   };
   const takeOver=()=>{navLock.current=false;window.clearTimeout(navTimer.current)};
   const onScroll=()=>{if(!navLock.current)syncFromScroll()};
   navLock.current=false;
   window.clearTimeout(navTimer.current);
   container.scrollTop=slideTop(container,clampSlide(activeRef.current));
   container.addEventListener('scroll',onScroll,{passive:true});
   container.addEventListener('scrollend',finishNavigation);
   container.addEventListener('wheel',takeOver,{passive:true});
   container.addEventListener('touchstart',takeOver,{passive:true});
   return ()=>{container.removeEventListener('scroll',onScroll);container.removeEventListener('scrollend',finishNavigation);container.removeEventListener('wheel',takeOver);container.removeEventListener('touchstart',takeOver);window.clearTimeout(navTimer.current)};
 },[mode]);
 const go=(index:number)=>{
   const target=clampSlide(index);
   activeRef.current=target;
   setActive(target);
   const container=scroll.current;
   if(!container)return;
   window.clearTimeout(navTimer.current);
   if(matchMedia('(prefers-reduced-motion: reduce)').matches){
     navLock.current=false;
     container.scrollTo({top:slideTop(container,target),behavior:'auto'});
     return;
   }
   navLock.current=true;
   navTimer.current=window.setTimeout(()=>{
     navLock.current=false;
     const nearest=nearestSlide(container);
     if(nearest!==activeRef.current){activeRef.current=nearest;setActive(nearest)}
   },900);
   container.scrollTo({top:slideTop(container,target),behavior:'smooth'});
 };
 const [questionIndex,setQuestionIndex]=useState(0);
 const [answers,setAnswers]=useState<(QuizAnswer|undefined)[]>([]);
 const [poemRead,setPoemRead]=useState(false);
 const begin=()=>{activeRef.current=0;setActive(0);setAnswers([]);setQuestionIndex(0);setMode('quiz-intro')};
 const choose=(choice:QuizAnswer|undefined)=>setAnswers(previous=>{const next=[...previous];next[questionIndex]=choice;return next});
 const nextQuestion=()=>{const question=questions[questionIndex];const answer=answers[questionIndex];const ready=question.kind==='order'?Array.isArray(answer)&&answer.length===question.options.length:typeof answer==='number';if(!ready)return;if(questionIndex<questions.length-1)setQuestionIndex(i=>i+1);else setMode('quiz-complete')};
 const showStory=()=>{soundtrack.current?.stop();activeRef.current=0;setActive(0);setMode('story')};
 const showPoem=()=>{setPoemRead(false);setMode('poem')};
 const reset=()=>{activeRef.current=0;setMode('cover');setActive(0);setPoemRead(false)};
 return <main className="app">
 {mode!=='poem'&&<Soundtrack controller={soundtrack} src={mode==='answers'?answersTrack:mode==='story'?monthTracks[active]:introTrack} label={mode==='answers'?'Ответы на вопросы':mode==='story'?months[active].month:'Вступление'}/>}
 {mode==='cover'&&<div className="cover"><HolidayDecor/><div className="cover-title"><span>Наш</span><h1>2026<span className="title-dot">.</span></h1></div><div className="cover-portraits" aria-label="Наши фотографии"><figure className="cover-portrait portrait-andrey"><span className="photo-tape" aria-hidden="true"/><img src={assetUrl('/photos/june.webp')} alt="Андрей у реки в горах"/><span className="portrait-date">лето, 2026</span></figure><figure className="cover-portrait portrait-varya"><span className="photo-tape" aria-hidden="true"/><img src={assetUrl(photos[10].src)} alt="Варя у рояля"/><span className="portrait-date">осень, 2026</span></figure><span className="cover-ampersand" aria-hidden="true">&</span></div><Button onClick={begin} className="start">Начать</Button></div>}
 {mode==='quiz-intro'&&<section className="quiz-page"><HolidayDecor/><QuizIntro onNext={()=>setMode('quiz')}/></section>}
 {mode==='quiz'&&<section className="quiz-page"><HolidayDecor/><QuizScreen index={questionIndex} selected={answers[questionIndex]} onSelect={choose} onNext={nextQuestion}/></section>}
 {mode==='quiz-complete'&&<section className="quiz-page"><HolidayDecor/><QuizComplete onNext={showStory}/></section>}
 {mode==='story'&&<div className="story-shell" onKeyDown={e=>{if(e.key==='ArrowDown'){e.preventDefault();go(activeRef.current+1)}if(e.key==='ArrowUp'){e.preventDefault();go(activeRef.current-1)}}}>
   <div className="slides" ref={scroll} tabIndex={0} aria-label="Итоги года">
     {months.map((m,i)=><section key={m.month} data-index={i} className={`slide story-${m.kind} month-${i+1} layout-${layouts[i]} ${active===i?'is-active':''}`}>
       <HolidayDecor/>
       <div className="month-heading"><h2 className="chapter-name">{m.month}</h2></div>
       {(m.title||m.description)&&<div className="month-story">
         {i===5&&<time className="message-date" dateTime="2026-06-03">03.06.2026</time>}
         {m.title&&<h3>{m.title}</h3>}
         {m.description&&<p>{m.description}</p>}
       </div>}
       {i===2?<>
         <div className="march-letter"><span className="photo-tape" aria-hidden="true"/><span className="letter-label">ИЗ НАШЕЙ ПЕРЕПИСКИ</span><p>«моя поддержка и моя помощь всегда в твоем расположении»</p><time dateTime="2026-03-24">24.03.2026</time></div>
         <div className="spring-note"><span className="photo-tape" aria-hidden="true"/><span className="letter-label">ИЗ НАШЕЙ ПЕРЕПИСКИ</span><p>«Да, ты создана для весны»</p><time dateTime="2026-03-18">18.03.2026</time></div>
       </>:<PhotoFrame index={i} active={active===i}/>}
       {i===4&&active===4&&<Confetti/>}
       {m.quote&&<blockquote className={i===1?'poem-quote':''}>{i===1||i===11?m.quote:<>«{m.quote}»</>}{i!==11&&<cite>{m.quoteLabel||`${m.date}.2026 · из нашей переписки`}</cite>}</blockquote>}
     </section>)}
   </div>
   <nav className="story-progress" aria-label="Выбрать месяц">{months.map((m,i)=><button key={m.month} className={active===i?'current':active>i?'completed':''} aria-label={m.month} aria-current={active===i?'step':undefined} onClick={()=>go(i)}><span>{m.month}</span></button>)}</nav>
   <div className={`month-foot story-footer ${active===LAST_SLIDE?'story-footer-finale':''}`}>
     <span className="page-number">{String(active+1).padStart(2,'0')}<span> / {months.length}</span></span>
     {active<LAST_SLIDE
       ? <Button className="next-month" size="icon" aria-label="Следующий месяц" onClick={()=>go(activeRef.current+1)}><ArrowDown size={23}/></Button>
       : <div className="final-actions">
           <Button className="replay-button" aria-label="Просмотреть заново" title="Просмотреть заново" onClick={reset}><RotateCcw size={22}/></Button>
           <Button className="answers-button" onClick={()=>setMode('answers')}>Далее</Button>
         </div>}
   </div>
 </div>}

 {mode==='answers'&&<section className="quiz-review"><HolidayDecor/><QuizAnswers answers={answers} onPoem={showPoem}/></section>}

 {mode==='poem'&&<section className="final-poem-page" aria-label="Финальный стих"><HolidayDecor/><div className={`final-poem-finale ${poemRead ? 'is-revisited' : ''}`}><FinalPoem/><Button className="flight-wish-entry" onClick={()=>{setPoemRead(true);setMode('flight-wish')}}>Тебе в дорогу <ArrowRight size={20}/></Button></div></section>}

 {mode==='flight-wish'&&<section className="flight-wish-page"><HolidayDecor/><FlightWish onBack={()=>setMode('poem')}/></section>}

 </main>
}
