import {useEffect,useRef,useState} from 'react';
import {flushSync} from 'react-dom';
import {Face} from './Face.tsx';
import {PEOPLE} from './people.ts';
import {play,stop} from './audio.ts';
import * as fx from './fx.ts';
import {Icon} from './Icon.tsx';
/** A full-screen slide between two screens. It covers the old one, holds for a beat, and opens onto the next. */
export type Slide=
 |{k:'stop';over:string;title:string;open?:{over:string;title:string}}               // bus doors close on one screen and open on the next; open: what the sign says while they open
 |{k:'word';he:string;g:string;a:string}            // a word just learned, as large as the screen
 |{k:'run';n:number}                                // right answers in a row
 |{k:'who';unit:string;colour:number;line:string}   // the passenger leans in
 |{k:'bus';title:string};                           // the bus drives across, end of a lesson
type Job={s:Slide;then:()=>void;id:number};
let show:((j:Job)=>void)|null=null,seq=0;
/** False when nothing was shown, because the learner prefers less motion: the change then happens at once. */
export function slide(s:Slide,then:()=>void){
  if(!show||matchMedia('(prefers-reduced-motion:reduce)').matches||document.hidden){then();return}
  stop();show({s,then,id:++seq});
}
const HOLD={stop:900,word:1500,run:1000,who:1500,bus:900};
export function Slides(){
  const [j,sj]=useState<Job|null>(null),[out,so]=useState(false),done=useRef<()=>void>(()=>{}),cur=useRef<Job|null>(null);
  useEffect(()=>{show=x=>{cur.current?.then();cur.current=x;so(false);sj(x)};return()=>{show=null}},[]);
  useEffect(()=>{
    if(!j)return;
    const slow=j.s.k==='stop'&&!!j.s.open,IN=slow?1000:520,OUT=slow?1520:560;let t2=0,left=false;const ts:number[]=[];
    if(j.s.k==='run')fx.good(j.s.n);else if(j.s.k==='bus')fx.win();else if(j.s.k==='stop')ts.push(window.setTimeout(fx.ding,380));
    if(j.s.k==='word'){const a=j.s.a;ts.push(window.setTimeout(()=>play(a),IN))}
    const leave=()=>{if(left)return;left=true;ts.forEach(clearTimeout);cur.current=null;flushSync(j.then);so(true);t2=window.setTimeout(()=>{sj(x=>x===j?null:x)},OUT)};
    // a tap moves on, but never before the old screen is fully covered
    const from=Date.now();done.current=()=>{const w=IN-(Date.now()-from);if(w>0)ts.push(window.setTimeout(leave,w));else leave()};
    ts.push(window.setTimeout(leave,IN+HOLD[j.s.k]));
    return()=>{ts.forEach(clearTimeout);clearTimeout(t2)};
  },[j]);
  if(!j)return null;
  return <div key={j.id} className={`slide s-${j.s.k}${j.s.k==='stop'&&j.s.open?' board':''}${out?' out':''}`} onClick={()=>done.current()} role="status"><View s={j.s} out={out}/></div>;
}
const Letters=({t}:{t:string})=>{const l=t.match(/\P{M}\p{M}*/gu)??[];return <span className="huge" aria-label={t} style={{fontSize:`min(${(118/Math.max(l.length*.62,2)).toFixed(1)}vw,38dvh)`}}>{l.map((c,i)=><i key={i} aria-hidden="true" style={{animationDelay:.2+i*.07+'s'}}>{c===' '?'\u00a0':c}</i>)}</span>};
function View({s,out}:{s:Slide;out:boolean}){
  if(s.k==='stop'){const t=out&&s.open||s;return <><div className="door a"><i/></div><div className="door b"><i/></div><div className="sign"><small>{t.over}</small><b>{t.title}</b></div></>}
  if(s.k==='word')return <div className="fill"><Letters t={s.he}/><b className="under">{s.g}</b></div>;
  if(s.k==='run')return <>{[0,1,2,3,4].map(i=><div key={i} className="band" style={{animationDelay:i*.05+'s'}}/>)}<div className="count"><b>{s.n}</b><span>ברצף!</span></div></>;
  if(s.k==='who')return <div className="fill"><p>{s.line}</p><div className="lean"><Face p={PEOPLE[s.unit]} colour={s.colour}/></div></div>;
  return <div className="coach"><div className="glass">{['hello','where','loud','smalltalk'].map(k=><span key={k}><Face p={PEOPLE[k]}/></span>)}</div><b>{s.title}</b><div className="wheels"><i/><i/></div><em><Icon n="bus"/></em></div>;
}
