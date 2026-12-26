"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { projects, observations, levels, experiences, collaborations, evidence } from "../content/world-data";
import "./world.css";
import "./story.css";
import { ProjectVisual } from "./project-visual";
import { Welcome } from "./welcome";
import { CinematicJourney } from "./cinematic-journey";
import { Landmark } from "./landmark";
import "./cinema.css";

const districts = [
  {name:"Ce qui m'anime",verb:"Ma vision",tag:"01 / MA FAÇON DE VOIR",color:"#edc77c",shape:"⌖",action:"Découvrir ma vision",line:"Je crois que la technologie doit d'abord servir les personnes."},
  {name:"Mon chemin",verb:"Apprendre",tag:"02 / MON ÉVOLUTION",color:"#74f3bd",shape:">_",action:"Ouvrir mon journal",line:"Je reste curieux. Chaque projet m'apprend quelque chose de nouveau."},
  {name:"Mes réalisations",verb:"Mes projets",tag:"03 / DES IDÉES AUX RÉSULTATS",color:"#b2a7ff",shape:"◇",action:"Découvrir mes projets",line:"Une idée prend de la valeur quand elle simplifie la vie de quelqu'un."},
  {name:"Les rencontres",verb:"Mon parcours",tag:"04 / TRAVAILLER ENSEMBLE",color:"#ffa764",shape:"▣",action:"Revoir mon parcours",line:"Ce que j'ai construit prend tout son sens avec les autres."},
  {name:"Notre prochaine histoire",verb:"Collaborer",tag:"05 / À VOUS DE JOUER",color:"#c6ebff",shape:"✳",action:"Imaginer la suite ensemble",line:"Et si la prochaine idée était la vôtre ?"},
];
type Phase = "idle" | "walking" | "acting";
const spawn=0.23, station=0.52;
const landscapes=["vision","atelier","creation","scene","horizon"];
export default function Wrapped(){
  const [entered,setEntered]=useState(false);
  const [storyMode,setStoryMode]=useState(true);
  const [room,setRoom]=useState(0);
  const [position,setPosition]=useState(spawn);
  const [phase,setPhase]=useState<Phase>("idle");
  const [facing,setFacing]=useState(1);
  const [opened,setOpened]=useState(false);
  const [visited,setVisited]=useState<number[]>([]);
  const [detail,setDetail]=useState(0);
  const [after,setAfter]=useState(true);
  const [real,setReal]=useState(false);
  const [travel,setTravel]=useState(false);
  const [seen,setSeen]=useState<number[]>([]);
  const [run,setRun]=useState(false);
  const [duration,setDuration]=useState(0);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const actionTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const phaseRef=useRef<Phase>("idle");
  const location=useRef({room:0,pos:spawn});
  const reveal=useRef<HTMLElement>(null);
  const touch=useRef<{x:number,y:number}|null>(null);
  const swipeAt=useRef(0);
  const mapRef=useRef<HTMLElement>(null);
  const dialogStart=useRef<HTMLButtonElement>(null);
  const reduce=()=>typeof window!=="undefined"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clear=()=>{if(timer.current)clearTimeout(timer.current);if(actionTimer.current)clearTimeout(actionTimer.current);timer.current=null;actionTimer.current=null;};
  useEffect(()=>()=>clear(),[]);
  const move=useCallback((destination:number, interact=false, point?:number)=>{
    if(destination<0||destination>=districts.length||phaseRef.current==="walking") return;
    clear();
    const old=location.current;
    const end=interact?station:point??spawn;
    const distance=(destination-old.room)+(end-old.pos);
    const ms=window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:(Math.abs(distance)<.01?0:Math.min(2500,Math.max(500,Math.abs(distance)*1150)));
    setFacing(distance<0?-1:1);setDuration(ms);setTravel(destination!==old.room);
    setOpened(false);setDetail(0);setAfter(true);setReal(false);setSeen([]);setRun(false);
    phaseRef.current="walking";setPhase("walking");
    setRoom(destination);setPosition(end);location.current={room:destination,pos:end};
    timer.current=setTimeout(()=>{
      setTravel(false);
      if(interact){phaseRef.current="acting";setPhase("acting");setFacing(1);setOpened(true);setVisited(v=>v.includes(destination)?v:[...v,destination]);}
      else{phaseRef.current="idle";setPhase("idle");}
    },ms+30);
  },[]);
  const activate=()=>{if(opened){reveal.current?.scrollIntoView({behavior:reduce()?"auto":"smooth",block:"start"});return;}if(phaseRef.current!=="walking")move(room,true);};
  const close=()=>{clear();setOpened(false);setRun(false);setTravel(false);phaseRef.current="idle";setPhase("idle");};
  const home=()=>{clear();setStoryMode(true);window.scrollTo({top:0,behavior:"auto"});setEntered(false);setRoom(0);setPosition(spawn);setPhase("idle");setOpened(false);setDetail(0);setAfter(true);setReal(false);setSeen([]);setRun(false);setVisited([]);setDuration(0);setTravel(false);phaseRef.current="idle";location.current={room:0,pos:spawn};};
  function start(){setEntered(true);setDuration(0);setTravel(false);window.scrollTo({top:0,behavior:"auto"});}
  function jump(destination:number){
    if(phaseRef.current==="walking")return;
    window.scrollTo({top:0,behavior:"auto"});
    if(!entered){
      clear();
      setDuration(0);setTravel(false);setRoom(destination);setPosition(station);
      location.current={room:destination,pos:station};
      setFacing(1);phaseRef.current="acting";setPhase("acting");
      setDetail(0);setAfter(true);setReal(false);setSeen([]);setRun(false);
      setVisited(v=>v.includes(destination)?v:[...v,destination]);
      setOpened(true);setEntered(true);
      return;
    }
    if(destination===room&&opened){reveal.current?.scrollIntoView({behavior:reduce()?"auto":"smooth",block:"start"});return;}
    move(destination,true);
  }
  function backToMap(){
    close();
    window.scrollTo({top:0,behavior:"auto"});
  }
  function select(i:number){
    if(actionTimer.current)clearTimeout(actionTimer.current);
    setDetail(i);setAfter(true);setReal(false);setSeen(v=>v.includes(i)?v:[...v,i]);setRun(true);
    const ms=reduce()?0:room===1?700:360;
    actionTimer.current=setTimeout(()=>{setRun(false);actionTimer.current=null;},ms);
  }
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if(!entered)return;
      if(phaseRef.current==="acting"){if(e.key==="Escape"){e.preventDefault();close();}return;}
      if(e.target instanceof HTMLElement&&e.target.closest("button,a,input,textarea"))return;
      if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();move(location.current.room+(e.key==="ArrowRight"?1:-1));}
      if(e.key==="Enter"||e.key===" "){e.preventDefault();move(location.current.room,true);}
    };
    window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);
  },[entered,move]);
  // No global swipe interception: the map is a horizontal travel gesture, content scrolls normally.
  function swipeEnd(e:React.TouchEvent){
    if(!touch.current)return;
    const dx=e.changedTouches[0].clientX-touch.current.x,dy=e.changedTouches[0].clientY-touch.current.y;touch.current=null;
    if(Math.abs(dx)<80||Math.abs(dx)<Math.abs(dy)*1.5)return;
    swipeAt.current=Date.now();move(room+(dx<0?1:-1));
  }
  useEffect(()=>{
    if(!opened)return;
    const before=document.body.style.overflow;
    document.body.style.overflow="hidden";
    const t=requestAnimationFrame(()=>dialogStart.current?.focus({preventScroll:true}));
    return()=>{cancelAnimationFrame(t);document.body.style.overflow=before;mapRef.current?.focus({preventScroll:true});}
  },[opened]);
  const d=districts[room],busy=phase==="walking";
  if(storyMode)return <CinematicJourney onMap={()=>{clear();setStoryMode(false);setEntered(true);setOpened(false);setTravel(false);setPhase("idle");phaseRef.current="idle";window.scrollTo({top:0,behavior:"auto"});}}/>;
  return <main className="mw2 mw4" style={{"--accent":d.color} as React.CSSProperties}>
    {entered&&<header className="world-hud" inert={opened}><button onClick={home} className="world-logo" aria-label="Revenir à l’accueil">MAËL<span>.</span><small>26</small></button><span className="hud-label">MÉMOIRES / MON UNIVERS</span><div className="hud-right"><button className="hud-contact" disabled={busy} onClick={home}>Récit animé</button><button className="hud-contact" disabled={busy} onClick={()=>jump(4)}>Collaborons</button><span className="private-badge">V4 · PRIVÉ</span></div></header>}
    {!entered?<Welcome onEnter={start} onProject={()=>jump(2)} onContact={()=>jump(4)}/>:<>
      <section className="map-section" ref={mapRef} tabIndex={-1} inert={opened}>
        <div className="map-top"><div><p className="world-label">LE MONDE / {d.tag}</p><h1 key={room}>{d.name}<span>.</span></h1></div><div className="map-progress"><div className="map-dots">{districts.map((x,i)=><i key={i} style={{background:visited.includes(i)?x.color:undefined}}/>)}</div><span>{visited.length}/5 lieux explorés</span></div></div>
        <div className={`world-window ${travel?"zone-travel":""}`} style={{"--travel":`${duration}ms`} as React.CSSProperties} aria-label="Monde interactif, toucher le sol pour marcher ou glisser pour changer de quartier" onClick={e=>{if(phaseRef.current==="walking"||Date.now()-swipeAt.current<350||e.target instanceof Element&&e.target.closest("button"))return; const r=e.currentTarget.getBoundingClientRect();if(e.clientY<r.top+r.height*.67)return;move(room,false,Math.max(.1,Math.min(.9,(e.clientX-r.left)/r.width)));}} onTouchStart={e=>{touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY};}} onTouchEnd={swipeEnd}>
          <div className="world-track" style={{transform:`translateX(-${room*20}%)`,transitionDuration:`${duration}ms`}}>
            {districts.map((x,i)=><div className={`world-room room-${i} ${room===i&&opened?"room-active":""} ${room===i&&run?"room-working":""}`} key={x.name} style={{"--room":x.color} as React.CSSProperties}>
              <div className="room-art" style={{backgroundImage:`url(/world/${landscapes[i]}.webp)`}}/><div className="room-haze"/><div className="weather-layer"/><div className="sky-grain"/><div className="sky-trails"><i/><i/><i/></div><div className="ground-lines"/><div className="wind-particles"><i/><i/><i/><i/></div><div className="ground-reflection" aria-hidden="true"/><div className="district-sign"><span>0{i+1}</span><strong>{x.verb}</strong></div>
              <Landmark index={i} active={room===i&&opened}/>{i===1&&room===i&&opened&&<div className="work-chair" aria-hidden="true"><i/><b/><span/></div>}
              <button tabIndex={room===i?0:-1} className={`hotspot ${room===i&&opened?"engaged":""}`} disabled={room!==i||busy} onClick={activate} aria-label={room===i&&opened?"Voir le contenu découvert":x.action}><b>{room===i&&opened?"✓":x.shape}</b><span>{room===i&&opened?"VOIR LE CONTENU":x.action}</span></button>
            </div>)}
            <div className={`actor actor-${phase} ${phase==="acting"&&room===1?"actor-typing":""} ${phase==="acting"&&(room===0||room===2||room===3)?"actor-presenting":""}`} style={{left:`${(room+position)*20}%`,transitionDuration:`${duration}ms`}}>
              <div className="actor-ground"/><div className="actor-face" style={{transform:`scaleX(${facing})`}}><img className="actor-idle" src="/art/idle.webp" alt="Avatar de Maël"/><div className="actor-walk"/><img className="actor-type" src="/art/typing.webp" alt="Maël utilise son ordinateur"/><img className="actor-present" src="/art/presenting.webp" alt="Maël présente"/></div>
              {phase==="acting"&&room===1&&<div className="actor-desk" aria-hidden="true"><i/><b/><span/></div>}<div className="actor-marker"><i/>{busy?"EN ROUTE":phase==="acting"?"INTERACTION":"MAËL"}</div>
            </div>
          </div>
          {travel&&<div className="travel-cut" aria-hidden="true"><div/><span>{d.verb.toUpperCase()}</span></div>}
          <div className="world-instructions"><span>{busy?"Déplacement en cours…":opened?"Objet activé · Ouverture du chapitre": "Touche le sol pour marcher · l’objet pour interagir"}</span><span>GLISSE / DÉPLACE-TOI</span></div>
        </div>
        <nav className="district-nav" aria-label="Lieux à explorer">{districts.map((x,i)=><button key={x.name} disabled={busy} className={i===room?"chosen":""} aria-current={i===room?"location":undefined} onClick={()=>i!==room&&move(i)} style={{"--nav-color":x.color} as React.CSSProperties}><span>{x.shape}</span><b>{x.verb}</b><i>{visited.includes(i)?"✓":""}</i></button>)}</nav>
        <div className="world-action"><p key={room}>{d.line}</p><button className="primary-world" disabled={busy} onClick={opened?backToMap:activate}>{opened?"Fermer le carnet":busy?"En déplacement…":d.action}</button></div>
      </section>
      {opened&&<section ref={reveal} className={`discovery cinema-discovery discovery-${room}`} role="dialog" aria-modal="true" aria-label={d.name}>
        <div className="chapter-toolbar"><button ref={dialogStart} onClick={backToMap}>Retour à la carte</button><span><i/> {d.tag}</span>{room<4?<button onClick={()=>move(room+1,true)}>Chapitre suivant</button>:<button onClick={home}>Rejouer</button>}</div>
        <div className="cinema-inner">
        <div className="chapter-title-mark" aria-hidden="true">0{room+1}</div>
        {room===0&&<><div className="discovery-head"><p className="world-label">MON REGARD SUR LE MONDE</p><h2>Comprendre.<br/>Puis agir.</h2><p className="story-intro">Je ne veux pas créer pour créer. Je veux comprendre ce que vivent les gens, et leur donner des solutions dont ils ont réellement besoin.</p></div><div className="radar-layout"><div className="radar-display"><div className="radar-ring"/><div className="radar-ring r2"/><div className="radar-ring r3"/><div className="radar-beam"/>{observations.map((o,i)=><button key={o.num} onClick={()=>select(i)} className={`radar-point point-${i} ${detail===i?"locked":""}`} aria-label={o.label}><span>{o.num}</span></button>)}<div className="radar-coordinates">MES PRINCIPES / MA VISION</div></div><article key={detail} className="radar-result"><span className="world-label">{observations[detail].label.toUpperCase()}</span><h3>{observations[detail].title}</h3><p>{observations[detail].copy}</p><blockquote>{observations[detail].benefit}</blockquote><div className="signal-switch">{observations.map((o,i)=><button key={o.num} onClick={()=>select(i)} aria-pressed={i===detail}>{o.label}</button>)}</div></article></div></>}
        {room===1&&<><div className="lab-content"><div className="lab-cinema"><img src="/art/code.jpeg" alt="Décor illustratif : un atelier numérique"/><span className="film-count">MON JOURNAL / 2026</span><div className="lab-streaks"/><div className="journal-photo-caption"><b>Maël Kahilu.</b><span>Étudiant · développeur · formateur</span></div></div><div className="lab-console"><p className="world-label">DE LA CURIOSITÉ À L'EXPÉRIENCE</p><h2>Je n'ai jamais<br/>fini d'apprendre.</h2><div className="command-list">{levels.map((l,i)=><button key={l.label} className={i===detail?"command-active":""} onClick={()=>select(i)}><span>{l.label}</span><b>{seen.includes(i)?"✓":"+"}</b></button>)}</div><div className="console-output journal-output" key={detail}><span className="journal-key">{levels[detail].visual==="credential"?"ATTESTATION · DÉC. 2026":"CARNET DE BORD"}</span><h3>{levels[detail].title}</h3><p>{levels[detail].copy}</p><blockquote>{levels[detail].note}</blockquote></div></div></div></>}
        {room===2&&<><div className="discovery-head story-case-head"><p className="world-label">DES PROJETS QUI RÉPONDENT À DE VRAIS BESOINS</p><h2>Ce que<br/>j'ai construit.</h2><p className="story-intro">Des patients, des écoles, des entreprises, des rencontres : derrière chaque projet, il y a des personnes et un problème à résoudre. Découvre les idées, les réalisations et les projets encore en construction.</p></div><div className="case-selector">{projects.map((p,i)=><button key={p.name} onClick={()=>select(i)} aria-pressed={detail===i} style={{"--case":p.color} as React.CSSProperties}><span>{p.symbol}</span><b>{p.name}</b></button>)}</div>
          <div key={detail} className="case-study" style={{"--case":projects[detail].color} as React.CSSProperties}><div className="case-copy"><p className="world-label">{projects[detail].category}</p><h3>{projects[detail].title}</h3><div className="case-text"><span>LE PROBLÈME</span><p>{projects[detail].problem}</p></div><div className="case-text"><span>MA RÉPONSE</span><p>{projects[detail].solution}</p></div><div className="case-benefit"><span>CE QUE ÇA PEUT CHANGER</span><p>{projects[detail].benefit}</p></div><span className="case-status">{projects[detail].state}</span></div><div className="case-demo">{real&&evidence[projects[detail].kind]?<div className={`case-visual real-evidence evidence-${evidence[projects[detail].kind].kind}`}><div className="evidence-top"><span>ARCHIVE DU PORTFOLIO</span><i/></div><img src={evidence[projects[detail].kind].src} alt={evidence[projects[detail].kind].label}/><span className="evidence-caption">{evidence[projects[detail].kind].label}</span></div>:<ProjectVisual project={projects[detail]} after={after} key={String(after)}/>}<div className="case-toggle"><button onClick={()=>{setReal(false);setAfter(false)}} aria-pressed={!real&&!after}>Avant</button><button onClick={()=>{setReal(false);setAfter(true)}} aria-pressed={!real&&after}>Avec la solution</button>{evidence[projects[detail].kind]&&<button onClick={()=>setReal(true)} aria-pressed={real}>Visuel réel</button>}</div><p>{real?"Visuel issu du portfolio public de Maël.":"Une illustration du principe, pas une capture du produit."}</p></div></div>
          <button className="case-contact" onClick={()=>jump(4)}>Vous avez un besoin similaire ? Explorons votre idée.</button></>}
        {room===3&&<><div className={`projector portrait-frame portrait-${detail}`}><img key={detail} src={`/art/${experiences[detail].art}`} alt={experiences[detail].subtitle}/><div className="projector-light"/><div className="film-overlay"><p className="world-label">MON PARCOURS / {experiences[detail].date}</p><h2 key={`title${detail}`}>{experiences[detail].name}<span>.</span></h2><p>{experiences[detail].subtitle}</p></div><div className="reel"><i/><i/><i/></div></div><div className="experience-narrative" key={detail}><p>{experiences[detail].copy}</p><blockquote>{experiences[detail].lesson}</blockquote></div><div className="reel-controls">{experiences.map((x,i)=><button key={x.name} aria-pressed={i===detail} onClick={()=>select(i)}><img src={`/art/${x.art}`} alt=""/><b>{x.name}</b></button>)}</div></>}
        {room===4&&<><div className="horizon-content"><div className="horizon-picture"><img src="/art/outro.jpeg" alt="Portrait pixel art de Maël"/><div className="horizon-glow"/><div className="horizon-date">2027 <span>→</span></div></div><div className="horizon-copy"><p className="world-label">ET MAINTENANT ?</p><h2>Construisons<br/>quelque chose.</h2><p>Mon année ne se résume pas à mes projets. Elle m'a appris qu'une idée devient plus forte lorsqu'on la construit avec les bonnes personnes.</p><p>Je suis ouvert aux collaborations, aux projets numériques et aux occasions de partager mes connaissances.</p><span className="invitation-label">QU'EST-CE QUI VOUS AMÈNE ICI ?</span></div></div><div className="collab-panel"><div className="collab-options">{collaborations.map((c,i)=><button key={c.label} onClick={()=>select(i)} aria-pressed={i===detail}><span>{["01","02","03","04"][i]}</span><b>{c.label}</b></button>)}</div><div className="collab-answer" key={detail}><span className="world-label">JE PEUX VOUS ACCOMPAGNER</span><h3>{collaborations[detail].title}</h3><p>{collaborations[detail].copy}</p><p className="collab-example">{collaborations[detail].example}</p><div className="contact-links"><a className="primary-world" href="https://www.linkedin.com/in/ma%C3%ABl-kahilu-4b9986372/" target="_blank" rel="noreferrer">Échangeons sur LinkedIn</a><a className="quiet-world" href="https://maeldev.qzz.io/" target="_blank" rel="noreferrer">Mon portfolio</a></div><small>Une première conversation, sans engagement.</small></div></div><button className="quiet-world replay-story" onClick={home}>Rejouer le parcours</button></>}
        <div className="discovery-end"><button className="quiet-world" onClick={backToMap}>Retour au monde</button>{room<4&&<button className="primary-world" onClick={()=>move(room+1,true)}>Continuer l'exploration</button>}</div>
        </div>
      </section>}
      <footer className="world-footer" inert={opened}><span>MAËL KAHILU / 2026</span><span>← → / GLISSER POUR EXPLORER · ENTRÉE POUR INTERAGIR</span><button disabled={busy} onClick={()=>jump(4)}>Parlons de votre projet</button></footer>
    </>}
  </main>
}
