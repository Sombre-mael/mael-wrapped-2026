"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {projects,observations,levels,experiences,collaborations,evidence} from "../content/world-data";
import {ProjectVisual} from "./project-visual";
import "./journey.css";

const scenes=[
 {label:"Bienvenue",tone:"#ffb764",bg:"#091323"},
 {label:"2026",tone:"#ffb764",bg:"#172f46"},
 {label:"Qui je suis",tone:"#ffb764",bg:"#142c48"},
 {label:"Ma vision",tone:"#ffb764",bg:"#102a3e"},
 {label:"Apprendre",tone:"#8ad6c3",bg:"#142e3b"},
 {label:"Mes réalisations",tone:"#a8a4ff",bg:"#172b46"},
 {label:"Les rencontres",tone:"#f0a45f",bg:"#3b293c"},
 {label:"Collaborons",tone:"#ffd18e",bg:"#24354c"},
 {label:"2027",tone:"#ffe2a8",bg:"#183944"}
];
type Project=(typeof projects)[number];
const miniTags=["Santé","Éducation","QR personnalisés","Carte de visite","Livraison","École","Révisions"];
function Ink({text,as="h2",className=""}:{text:string;as?:"h1"|"h2"|"h3";className?:string}){
 const Tag=as;
 return <Tag className={`kinetic ${className}`} aria-label={text.replaceAll("|"," ")}>{text.split("|").map((line,i)=><span className="kinetic-line" key={i}><span style={{"--i":i} as React.CSSProperties}>{line}</span></span>)}</Tag>
}
function Traces({variant=0}:{variant?:number}){
 return <svg className={`traces traces-${variant%3}`} viewBox="0 0 560 900" preserveAspectRatio="none" aria-hidden="true">
   <defs><pattern id="gridTrace" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M0 0H16V16" fill="none" stroke="currentColor" strokeWidth=".5"/></pattern></defs>
   <rect className="trace-grid" width="560" height="900" fill="url(#gridTrace)"/>
   {Array.from({length:8},(_,i)=><path className="trace-ribbon" style={{"--line":i} as React.CSSProperties} key={i} d={`M -80 ${96+i*15} H 92 L 145 ${145+i*15} H 265 L 344 ${68+i*15} H 615 M -65 ${770+i*15} H 105 L 180 ${705+i*15} H 330 L 420 ${790+i*15} H 620`} fill="none" stroke="currentColor" strokeWidth="2"/>)}
   <path className="trace-packet" d="M-55 130H92L145 179H265L344 102H615" fill="none" stroke="#fff1c8" strokeWidth="4" strokeDasharray="30 600"/>
   <path className="trace-packet packet-two" d="M-55 808H105L180 743H330L420 828H620" fill="none" stroke="#b1d1f0" strokeWidth="4" strokeDasharray="24 600"/>
   {[15,42,111,220,345,418,512].map((x,i)=><rect key={x} className="trace-pixel" x={x} y={(i*103+53)%900} width="4" height="4" style={{"--line":i} as React.CSSProperties} fill="currentColor"/>)}
 </svg>
}
function FrameImage({src,alt,className=""}:{src:string;alt:string;className?:string}){
 return <div className={`split-frame ${className}`} role="img" aria-label={alt}>
   <img src={src} alt="" className="frame-base"/>
   {Array.from({length:6},(_,i)=><div className="frame-slice" key={i} style={{"--slice":i,backgroundImage:`url("${src}")`,clipPath:`inset(${i*100/6}% 0 ${(5-i)*100/6}% 0)`} as React.CSSProperties}/>)}
   <div className="frame-flare"/>
 </div>
}
function Stamp({children}:{children:React.ReactNode}){return <span className="journey-stamp">{children}</span>}
function ProjectPoster({project,index}:{project:Project;index:number}){
 const proof=evidence[project.kind];
 return <div className={`project-poster poster-${project.kind}`} style={{"--project":project.color} as React.CSSProperties}>
   <div className="poster-index">0{index+1}</div>
   <div className="poster-art">
    {proof?<div className={`poster-proof proof-${proof.kind}`}><img src={proof.src} alt={proof.label}/></div>:<ProjectVisual project={project} after/>}
   </div>
   <span className="poster-evidence">{proof?"ARCHIVE DU PORTFOLIO":"ILLUSTRATION DU PRINCIPE"}</span>
   <Ink text={project.name.toUpperCase()} className="poster-name"/>
   <div className="poster-bottom"><span>{miniTags[index]}</span><span>{project.state}</span></div>
 </div>
}
export function CinematicJourney({onMap,onHomeMap,initial=0}:{onMap:()=>void;onHomeMap?:(index:number)=>void;initial?:number}){
 const [scene,setScene]=useState(initial);
 const [project,setProject]=useState(0);
 const [projectView,setProjectView]=useState<"poster"|"detail"|"index">("poster");
 const [proof,setProof]=useState<"after"|"before"|"real">("after");
 const [vision,setVision]=useState(0);
 const [learn,setLearn]=useState(0);
 const [experience,setExperience]=useState(0);
 const [collab,setCollab]=useState(0);
 const [spin,setSpin]=useState(0);
 const [paused,setPaused]=useState(false);
 const [film,setFilm]=useState(false);
 const [entering,setEntering]=useState(false);
 const gesture=useRef<{x:number;y:number;zone:string}|null>(null);
 const drag=useRef<{x:number;angle:number}|null>(null);
 const enterTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const stage=useRef<HTMLElement>(null); const modal=useRef<HTMLDivElement>(null);
 const nextControl=useRef<HTMLButtonElement>(null);
 const [reduce,setReduce]=useState(false);
 useEffect(()=>{const m=window.matchMedia("(prefers-reduced-motion: reduce)");setReduce(m.matches);const cb=()=>setReduce(m.matches);m.addEventListener("change",cb);return()=>{m.removeEventListener("change",cb);if(enterTimer.current)clearTimeout(enterTimer.current)}},[]);
 const go=useCallback((i:number)=>{if(i<0||i>=scenes.length)return;setScene(i);setProjectView("poster");setProof("after");setEntering(false);if(i===0)setPaused(false);window.scrollTo({top:0,behavior:"auto"})},[]);
 const next=useCallback(()=>go(Math.min(scenes.length-1,scene+1)),[scene,go]);
 const prev=useCallback(()=>go(Math.max(0,scene-1)),[scene,go]);
 const chooseProject=(i:number)=>{setProject((i+projects.length)%projects.length);setProof("after");setProjectView("poster")};
 const launch=()=>{if(entering)return;setEntering(true);enterTimer.current=setTimeout(()=>go(1),reduce?0:650)};
 useEffect(()=>{if(scene!==6||!film||paused||reduce)return;const t=setInterval(()=>setExperience(i=>(i+1)%experiences.length),4200);return()=>clearInterval(t)},[scene,film,paused,reduce]);
 useEffect(()=>{if(projectView==="poster")return;const old=document.body.style.overflow;document.body.style.overflow="hidden";const t=requestAnimationFrame(()=>modal.current?.querySelector("button")?.focus({preventScroll:true}));return()=>{cancelAnimationFrame(t);document.body.style.overflow=old}},[projectView]);
 useEffect(()=>{const handler=(e:KeyboardEvent)=>{if(e.key==="Escape"&&projectView!=="poster"){e.preventDefault();setProjectView("poster");return}if(e.target instanceof HTMLElement&&e.target.closest("button,a,input"))return;if(e.key==="ArrowRight"||e.key==="ArrowDown"){e.preventDefault();next()}if(e.key==="ArrowLeft"||e.key==="ArrowUp"){e.preventDefault();prev()}};window.addEventListener("keydown",handler);return()=>window.removeEventListener("keydown",handler)},[next,prev,projectView]);
 function swStart(e:React.TouchEvent){if(!(e.target instanceof Element)||e.target.closest("button,a,.project-sheet,.story-year-disc")){gesture.current=null;return}gesture.current={x:e.touches[0].clientX,y:e.touches[0].clientY,zone:e.target.closest(".project-carousel")?"project":e.target.closest(".moments-strip")?"moments":"story"}}
 function swEnd(e:React.TouchEvent){const s=gesture.current;gesture.current=null;if(!s||projectView!=="poster"||scene===0)return;const dx=e.changedTouches[0].clientX-s.x,dy=e.changedTouches[0].clientY-s.y;if(Math.abs(dx)<65||Math.abs(dx)<Math.abs(dy)*1.2)return;const dir=dx<0?1:-1;if(s.zone==="project"){chooseProject(project+dir);return}if(s.zone==="moments"){setExperience((experience+dir+experiences.length)%experiences.length);setFilm(false);return}if(dir===1)next();else prev()}
 const s=scenes[scene],p=projects[project],proofImage=evidence[p.kind];
 return <div className={`story-shell ${paused?"story-paused":""}`} style={{"--story-tone":s.tone,"--story-bg":s.bg} as React.CSSProperties}>
  <div className="story-beyond" aria-hidden="true"/><main ref={stage} className={`story-screen story-scene-${scene} ${entering?"story-entering":""}`} onTouchStart={swStart} onTouchEnd={swEnd}>
  <Traces variant={scene}/>
  <header className="story-top" inert={projectView!=="poster"}>
   <button onClick={()=>go(0)} className="story-logo" aria-label="Accueil Maël Wrapped"><b>MAËL</b><span>WRAPPED<br/>2026</span></button>
   <div className="story-top-right"><button onClick={onMap}>Carte interactive</button><button className="motion-control" onClick={()=>setPaused(v=>!v)} aria-pressed={paused} aria-label={paused?"Reprendre les animations":"Mettre les animations en pause"}>{paused?"▶":"Ⅱ"}</button></div>
  </header>
  {scene>0&&<nav className="story-progress-nav" aria-label="Choisir un chapitre" inert={projectView!=="poster"}>{scenes.slice(1).map((x,i)=><button key={x.label} aria-label={x.label} aria-current={scene===i+1?"step":undefined} onClick={()=>go(i+1)} className={scene>=i+1?"past":""}><i/></button>)}</nav>}
  <section className="story-stage" key={scene} aria-label={s.label} inert={projectView!=="poster"}>
 
   {scene===0&&<div className="story-gate">
    <div className="gate-welcome-visual">
     <div className="gate-arch"/><div className="gate-arch-light"/>
     <div className="gate-brand-label"><Stamp>RÉTROSPECTIVE · LUBUMBASHI</Stamp></div>
     <div className="story-year-disc" onPointerDown={e=>{drag.current={x:e.clientX,angle:spin};e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(drag.current)setSpin(drag.current.angle+(e.clientX-drag.current.x)*.7)}} onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}} aria-hidden="true">
       <div className="disc-axis" style={{transform:`rotateY(${spin}deg)`}}><div className="disc-orbit"/><div className="disc-orbit orbit-secondary"/><div className="disc-token"><span>2</span><span>0</span><span>2</span><span>6</span></div><div className="disc-avatar"><img src="/art/idle.webp" alt=""/></div><div className="disc-tab">MK / 26</div></div>
     </div>
     <span className="disc-tip">FAIS TOURNER LE DISQUE</span>
    </div>
    <div className="gate-welcome-copy"><Ink text="BIENVENUE|DANS MON UNIVERS." as="h1"/><p>2026. Une année d'idées, de personnes et de projets.</p><button className="story-primary gate-start" onClick={launch} disabled={entering}>{entering?"Ouverture…":"Commencer l'histoire"}</button><div className="gate-quick"><button onClick={()=>go(5)}>Mes réalisations</button><button onClick={()=>go(7)}>Collaborons</button><span className="story-private">V4 · PRIVÉ</span></div></div>
    {entering&&<div className="gate-cut" aria-hidden="true"/>}
   </div>}
 
   {scene===1&&<div className="year-reveal">
     <div className="year-city"/>
     <div className="year-badge">UNE ANNÉE<br/>À CONSTRUIRE</div>
     <div className="year-huge" aria-label="2026">{["2","0","2","6"].map((c,i)=><span style={{"--i":i} as React.CSSProperties} key={i}>{c}</span>)}</div>
     <div className="year-route"><i/><i/><i/><i/><i/><div className="year-walker"><div className="year-sprite"/><img src="/art/idle.webp" alt="Avatar Maël"/></div></div>
     <div className="year-headline"><Ink text="L’ANNÉE OÙ|LES IDÉES|PRENNENT VIE." as="h1"/><p>Lubumbashi, RDC. Pas une liste de technologies. Une histoire de curiosité, de travail et de rencontres.</p></div>
     <div className="ticker story-ticker"><span>APPRENDRE　 ·　 CRÉER　 ·　 TRANSMETTRE　 ·　 COLLABORER　 ·　 APPRENDRE　 ·　 CRÉER　 ·　 TRANSMETTRE　 ·　 COLLABORER　 ·　 </span></div>
   </div>}
 
   {scene===2&&<div className="identity-stage">
     <div className="identity-bg-word" aria-hidden="true">MAËL</div>
     <div className="identity-portrait"><FrameImage src="/art/outro.jpeg" alt="Maël, portrait pixel art"/><span className="identity-side">KAHILU</span><div className="identity-tag"><Stamp>ÉTUDIANT</Stamp><Stamp>DÉVELOPPEUR</Stamp><Stamp>FORMATEUR</Stamp></div></div>
     <div className="identity-text"><p className="scene-sub">ENCHANTÉ.</p><Ink text="MOI,|C’EST MAËL." as="h1"/><p>J'aime comprendre les choses, créer des outils qui servent les gens et partager ce que j'apprends. C'est ma façon de construire la suite.</p></div>
     <div className="identity-mini"><img src="/art/presenting.webp" alt="Avatar de Maël qui se présente"/><span>JE T'EMMÈNE DANS MON ANNÉE.</span></div>
   </div>}
 
   {scene===3&&<div className="principles-stage">
     <div className="principles-heading"><p className="scene-sub">MA FAÇON DE REGARDER LE MONDE</p><Ink text="AVANT DE CRÉER,|JE COMPRENDS." as="h1"/></div>
     <div className="principle-tabs" aria-label="Choisir un principe">{observations.map((o,i)=><button key={o.num} onClick={()=>setVision(i)} aria-pressed={vision===i}><span>0{i+1}</span><b>{o.label.toUpperCase()}</b></button>)}</div>
     <div key={vision} className={`principle-panel principle-panel-${vision}`}>
       <div className="principle-illustration">{vision===0?<FrameImage src="/art/studio.jpeg" alt="Décor illustratif : un environnement professionnel"/>:vision===1?<div className="principle-device"><ProjectVisual project={projects[0]} after/></div>:<FrameImage src="/art/code.jpeg" alt="Décor illustratif : un atelier numérique"/>}<div className="principle-label"><span>0{vision+1}</span><b>{observations[vision].label}</b></div></div>
       <div className="principle-copy"><Ink text={observations[vision].title}/><p>{observations[vision].copy}</p><b>{observations[vision].benefit}</b></div>
     </div>
     <span className="gesture-note">Touche un principe pour changer de perspective.</span>
   </div>}
 
   {scene===4&&<div className="learning-stage">
     <div className="learning-top"><FrameImage src="/art/code.jpeg" alt="Décor illustratif : un atelier numérique"/><div className="learning-photo-lines"/><div className="learn-scene-tag"><Stamp>MON ATELIER</Stamp></div><div className="learn-method-strip"><span>EXPLORER</span><i/><span>TESTER</span><i/><span>VÉRIFIER</span></div></div>
     <div className="learning-head"><Ink text="APPRENDRE.|EN FAISANT." as="h1"/><span className="learning-floating-note">2026<br/>CARNET DE BORD</span></div>
     <div className="learning-tabs">{levels.map((l,i)=><button key={i} onClick={()=>setLearn(i)} aria-pressed={learn===i}>{["CURIOSITÉ","PRATIQUE","SAVOIR"][i]}</button>)}</div>
     <div className="learning-note" key={learn}><div className="note-index">0{learn+1}</div><div><Ink text={levels[learn].title}/><p>{levels[learn].copy}</p><b>{levels[learn].note}</b></div></div>
   </div>}
 
   {scene===5&&<div className="projects-stage">
     <div className="projects-stage-head"><div><p className="scene-sub">MES RÉALISATIONS · 2026</p><Ink text="DES IDÉES.|DU CONCRET." as="h1"/></div><div className="project-counter"><strong>07</strong><small>PROJETS<br/>PRÉSENTÉS</small></div></div>
     <div className="project-carousel">
       <div className="project-backdrop"><span>{p.name.toUpperCase()}</span></div>
       <ProjectPoster key={project} project={p} index={project}/>
       <div className="poster-controls"><button aria-label="Projet précédent" onClick={()=>chooseProject(project-1)}>‹</button><span>0{project+1} / 07</span><button onClick={()=>chooseProject(project+1)} aria-label="Projet suivant">›</button></div>
     </div>
     <div className="project-summary" key={project}><Ink text={p.title}/><p>{p.benefit}</p><div className="project-cta"><button className="story-primary" onClick={()=>{setProof("after");setProjectView("detail")}}>Découvrir le projet</button><button className="story-secondary" onClick={()=>setProjectView("index")}>Voir les 7 projets</button></div></div>
   </div>}
 
   {scene===6&&<div className="moments-stage">
     <div className="moments-heading"><p className="scene-sub">DES EXPÉRIENCES · PARCOURS ILLUSTRÉ</p><Ink text="ON NE CONSTRUIT|JAMAIS SEUL." as="h1"/></div>
     <div className="moments-strip">
       <div className="moment-background" key={experience} style={{backgroundImage:`url(/art/${experiences[experience].art})`}}/>
       <FrameImage key={experience} src={`/art/${experiences[experience].art}`} alt={experiences[experience].subtitle} className="moment-main"/>
       <div className="moment-side-text" aria-hidden="true">RENCONTRES / 26</div><div className="moment-title"><Stamp>{experiences[experience].date}</Stamp><Ink text={experiences[experience].name}/></div>
     </div>
     <div className="moment-select">{experiences.map((e,i)=><button key={i} onClick={()=>{setExperience(i);setFilm(false)}} aria-pressed={experience===i}><img src={`/art/${e.art}`} alt=""/><span>{e.name}</span></button>)}</div>
     <div key={experience} className="moment-copy"><p>{experiences[experience].copy}</p><b>{experiences[experience].lesson}</b></div><button className="moment-play" onClick={()=>setFilm(v=>!v)}>{film?"Ⅱ Pause du montage":"▶ Lancer le montage"}</button>
   </div>}
 
   {scene===7&&<div className="contact-stage-story">
     <div className="contact-title"><p className="scene-sub">LA SUITE, ON L’ÉCRIT ENSEMBLE</p><Ink text="ET TOI,|TON PROJET ?" as="h1"/><p>Une idée à construire ? Une activité à développer ? Choisis le besoin qui te ressemble.</p></div>
     <div className="contact-choice">{collaborations.map((c,i)=><button key={i} aria-pressed={collab===i} onClick={()=>setCollab(i)}><span className="choice-index">0{i+1}</span><b>{c.label}</b><span className="choice-arrow">↗</span></button>)}</div>
     <div className="contact-reveal" key={collab}><div className="contact-avatar"><img src="/art/presenting.webp" alt="Avatar de Maël s’adressant au visiteur"/></div><div><Ink text={collaborations[collab].title}/><p>{collaborations[collab].copy}</p></div></div>
     <div className="contact-journey-actions"><a className="story-primary" href="https://www.linkedin.com/in/ma%C3%ABl-kahilu-4b9986372/" target="_blank" rel="noreferrer">Échanger avec moi</a><a className="story-secondary" href="https://maeldev.qzz.io/" target="_blank" rel="noreferrer">Mon portfolio</a></div>
   </div>}
 
   {scene===8&&<div className="final-story">
     <div className="final-landscape"/>
     <div className="final-year" aria-label="2027">{["2","0","2","7"].map((c,i)=><span key={i} style={{"--i":i} as React.CSSProperties}>{c}</span>)}</div>
     <div className="final-road"><div className="final-walker"><div className="year-sprite"/><img src="/art/idle.webp" alt="L’avatar de Maël tourne son regard vers la suite"/></div></div><div className="final-copy"><Ink text="LA SUITE|RESTE À ÉCRIRE." as="h1"/><p>Merci d'avoir exploré mon année. Les meilleures idées sont parfois celles qu'on n'a pas encore imaginées.</p><button className="story-primary" onClick={()=>go(7)}>Construisons ensemble</button><div className="final-actions"><button className="story-secondary" onClick={()=>go(0)}>Rejouer</button><button onClick={onMap} className="story-secondary">Explorer la carte</button></div></div>
   </div>}
 
  </section>
  {scene>0&&<footer className="story-footer" inert={projectView!=="poster"}><button onClick={prev} className="story-prev" aria-label="Scène précédente">‹</button><span>0{scene} / 08 <b>{s.label}</b></span>{scene<scenes.length-1?<button ref={nextControl} onClick={next} className="story-next">Suivant <span>›</span></button>:<button className="story-next" onClick={()=>go(0)}>Rejouer</button>}</footer>}
  {scene===5&&projectView!=="poster"&&<div className="project-sheet" role="dialog" aria-modal="true" aria-label={projectView==="index"?"Toutes les réalisations":p.name} ref={modal}><div className="sheet-top"><span>{projectView==="index"?"INDEX DES RÉALISATIONS":p.name}</span><button onClick={()=>setProjectView("poster")}>Fermer</button></div>
   {projectView==="index"?<div className="project-index-grid">{projects.map((x,i)=><button key={x.name} onClick={()=>chooseProject(i)} style={{"--project":x.color} as React.CSSProperties}><b>0{i+1}</b>{evidence[x.kind]?<img src={evidence[x.kind].src} alt=""/>:<span className="index-symbol">{x.symbol}</span>}<span>{x.name}</span></button>)}</div>:<div className="project-sheet-content" style={{"--project":p.color} as React.CSSProperties}><p className="scene-sub">{p.category}</p><Ink text={p.title}/><div className="project-sheet-visual">{proof==="real"&&proofImage?<img className="sheet-real" src={proofImage.src} alt={proofImage.label}/>:<ProjectVisual project={p} after={proof==="after"}/>}</div><div className="sheet-switch"><button aria-pressed={proof==="before"} onClick={()=>setProof("before")}>Avant</button><button aria-pressed={proof==="after"} onClick={()=>setProof("after")}>Avec la solution</button>{proofImage&&<button aria-pressed={proof==="real"} onClick={()=>setProof("real")}>Visuel réel</button>}</div><p className="sheet-caption">{proof==="real"?"Archive du portfolio public de Maël.":"Illustration du principe, données fictives."}</p><h3>Le besoin</h3><p>{p.problem}</p><h3>Ma réponse</h3><p>{p.solution}</p><h3>Ce que cela peut changer</h3><p>{p.benefit}</p><Stamp>{p.state}</Stamp><button className="story-primary" onClick={()=>go(7)}>Parlons de votre projet</button></div>}
  </div>}
 </main></div>
}
