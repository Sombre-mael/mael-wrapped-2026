export function Landmark({index,active}:{index:number;active:boolean}){
 return <div className={`landmark landmark-${index} ${active?"landmark-active":""}`} aria-hidden="true">
  <div className="landmark-floor"/>
  {index===0&&<div className="sensor-prop"><div className="sensor-dome"><i/><i/><i/><b/></div><div className="sensor-glow"/><div className="prop-base"/></div>}
  {index===1&&<div className="terminal-prop"><div className="terminal-prop-screen"><i/><i/><i/><b>_</b></div><div className="terminal-prop-keyboard"/><div className="prop-base"/></div>}
  {index===2&&<div className="plan-prop"><div className="plan-grid"/><i/><i/><i/><b/><div className="plan-sweep"/></div>}
  {index===3&&<div className="reel-prop"><div className="reel-wheel"><i/><i/><i/></div><div className="reel-wheel second"><i/><i/><i/></div><div className="reel-camera"/><div className="reel-beam"/></div>}
  {index===4&&<div className="compass-prop"><div className="compass-disc"/><div className="compass-needle"/><div className="compass-orbit"/><div className="prop-base"/></div>}
 </div>
}
