"use client";
import {useEffect,useState,useRef} from "react";

const shots=[
  {tag:"LUBUMBASHI · 2026",image:"outro.jpeg",title:"Bienvenue.",sub:"Je m'appelle Maël.",caption:"Étudiant, développeur et formateur. Une année pour apprendre et construire.",tone:"#f0c582"},
  {tag:"APPRENDRE EN FAISANT",image:"code.jpeg",title:"Une question.",sub:"Et si on essayait autrement ?",caption:"Je transforme les problèmes du quotidien en idées et en solutions.",tone:"#8ce6ca"},
  {tag:"CONSTRUIRE ENSEMBLE",image:"workshop.jpeg",title:"Une rencontre.",sub:"Une idée qui prend vie.",caption:"Je partage ce que j'apprends, je crée, je collabore. Maintenant, découvre ce que mon année raconte.",tone:"#c2a7ff"}
];

export function Welcome({onEnter,onProject,onContact}: {onEnter:()=>void;onProject:()=>void;onContact:()=>void}){
  const [mode,setMode]=useState<"gate"|"opening"|"film">("gate");
  const [shot,setShot]=useState(0);
  const [playing,setPlaying]=useState(true);
  const openingTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const action=useRef<HTMLButtonElement>(null);
  const swipe=useRef<{x:number;y:number}|null>(null);
  const reduced=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(()=>()=>{if(openingTimer.current)clearTimeout(openingTimer.current)},[]);
  useEffect(()=>{
    if(mode!=="film"||!playing||shot===shots.length-1||reduced())return;
    const tick=setTimeout(()=>setShot(s=>Math.min(shots.length-1,s+1)),4800);
    return()=>clearTimeout(tick);
  },[mode,playing,shot]);
  function ignite(){
    if(mode!=="gate")return;
    setPlaying(!reduced());setMode("opening");
    openingTimer.current=setTimeout(()=>{setMode("film");setShot(0)},reduced()?0:800);
  }
  function advance(){if(shot===shots.length-1)onEnter();else setShot(s=>s+1);}
  function previous(){setPlaying(false);if(shot>0)setShot(s=>s-1);else setMode("gate")}
  useEffect(()=>{if(mode!=="film")return;const key=(e:KeyboardEvent)=>{if(e.target instanceof HTMLElement&&e.target.closest("button"))return;if(e.key==="ArrowRight"){e.preventDefault();advance()}if(e.key==="ArrowLeft"){e.preventDefault();previous()}if(e.key==="Escape"){e.preventDefault();onEnter()}};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key)},[mode,shot,onEnter]);
  useEffect(()=>{if(mode==="film")action.current?.focus({preventScroll:true})},[mode]);
  const current=shots[shot];
  return <section className={`welcome-experience welcome-${mode}`} aria-label="Bienvenue dans Maël Wrapped 2026" onTouchStart={e=>{if(mode==="film"&&!(e.target instanceof Element&&e.target.closest("button")))swipe.current={x:e.touches[0].clientX,y:e.touches[0].clientY};else swipe.current=null;}} onTouchEnd={e=>{const start=swipe.current;swipe.current=null;if(!start||mode!=="film")return;const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.2){setPlaying(false);if(dx<0)advance();else previous()}}} style={{"--welcome-tone":mode==="film"?current.tone:"#a6c9ff"} as React.CSSProperties}>
    {mode!=="film"?<>
      <div className="gate-city" aria-hidden="true"/>
      <div className="gate-night" aria-hidden="true"/>
      <div className="gate-stars" aria-hidden="true">{Array.from({length:22},(_,i)=><i key={i} style={{left:`${(i*19+13)%100}%`,top:`${(i*29+9)%100}%`,animationDelay:`${-(i%7)*.6}s`}}/>)}</div>
      <div className="welcome-topline"><span>MAËL WRAPPED</span><span>LUBUMBASHI / RDC</span></div>
      <div className="welcome-center">
        <div className="welcome-kicker"><i/> UNE ANNÉE À EXPLORER <i/></div>
        <h1 className="welcome-title"><span>BIENVENUE</span><small>DANS MON UNIVERS</small></h1>
        <div className="welcome-year" aria-hidden="true">2026</div>
        <button className="gateway" aria-label="Ouvrir l’expérience" onClick={ignite} disabled={mode==="opening"}><div className="portal-inner"/><div className="portal-ring portal-outer"/><div className="portal-ring portal-mid"/><div className="portal-ring portal-core"/><div className="portal-glow"/><div className="portal-actor"><img src="/art/idle.webp" alt="Avatar pixel de Maël en hoodie bleu"/></div><div className="portal-label"><span>{mode==="opening"?"OUVERTURE":"TOUCHE POUR ENTRER"}</span></div></button>
        <p className="welcome-line">Je t'invite à découvrir ce que 2026 m'a appris, ce que j'ai construit et ce que nous pourrions créer ensemble.</p>
        <div className="welcome-ctas"><button className="welcome-enter" onClick={ignite} disabled={mode==="opening"}>{mode==="opening"?"Ouverture du journal…":"Ouvrir mon journal"}</button><button className="welcome-skip" onClick={onEnter}>Aller directement à la carte</button></div>
        <div className="welcome-alternate"><button onClick={onProject}>Mes réalisations</button><i/><button onClick={onContact}>Collaborons</button></div>
      </div>
      <div className="welcome-foot"><span>RÉTROSPECTIVE PERSONNELLE</span><span>EXPÉRIENCE INTERACTIVE</span></div>
      {mode==="opening"&&<div className="opening-light" aria-hidden="true"/>}
    </>:<>
      <div key={shot} className="film-shot">
        <img src={`/art/${current.image}`} alt="" className="shot-photo"/>
        <div className="shot-mask"/><div className="shot-grain"/><div className="shot-bars"/>
        <div className="shot-index" aria-hidden="true">0{shot+1}</div>
        <div className="shot-copy"><p className="shot-tag">{current.tag}</p><h1>{current.title}<br/><em>{current.sub}</em></h1><p>{current.caption}</p></div>
      </div>
      <div className="film-ui">
        <div className="film-progress" aria-label="Scènes d’introduction">{shots.map((_,i)=><button key={i} onClick={()=>{setShot(i);setPlaying(false)}} aria-label={`Voir la scène ${i+1}`} aria-current={shot===i?"step":undefined} className={i<shot?"finished":i===shot?"current":""}><i key={`${i}-${shot}-${playing}`} className={playing&&i===shot&&shot<shots.length-1?"timed":""}/></button>)}</div>
        <div className="film-top"><span>INTRODUCTION　0{shot+1} / 03</span><button onClick={onEnter}>Passer l’introduction</button></div>
        <div className="film-bottom"><button className="film-back" onClick={previous}>{shot===0?"Retour":"Précédent"}</button>{shot<shots.length-1&&<button onClick={()=>setPlaying(p=>!p)}>{playing?"Pause":"Reprendre"}</button>}<button ref={action} className="film-next" onClick={advance}>{shot===shots.length-1?"Explorer mon univers":"Scène suivante"}</button></div>
      </div>
    </>}
  </section>
}
