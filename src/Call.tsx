import {useEffect,useRef,useState} from 'react';
import {play,stop,warm} from './audio.ts';
import {type Unit} from './content.ts';
import {known,type State} from './state.ts';
import {shuffle} from './exercises.ts';
import {Icon} from './Icon.tsx';
import {PEOPLE} from './people.ts';
import {Stage,usePlaying} from './Face.tsx';
import * as fx from './fx.ts';
export const share=(u:Unit,s:State)=>{const t=u.call.lines.flatMap(l=>l.t);return Math.round(t.filter(x=>known(s,x.w)).length/t.length*100)};
export function Call({u,s,onExit,onFinish}:{u:Unit;s:State;onExit:()=>void;onFinish:(ok:boolean)=>void}){
  const c=u.call,[at,sa]=useState(-1),[on,so]=useState(false),[one,s1]=useState(false),[heard,sh]=useState(false),[p,sp]=useState<string|null>(null),[tip,st]=useState<string|null>(null);
  const run=useRef(0),[opts]=useState(()=>shuffle(c.opts)),[before]=useState(s),ask=useRef<HTMLHeadingElement>(null);
  const halt=()=>{run.current++;stop();so(false)};
  useEffect(()=>{warm(c.lines.map(l=>l.a))},[c]);
  // the call starts by itself; if the browser refuses, the play button is there
  useEffect(()=>{const t=setTimeout(()=>go(),900);return()=>{clearTimeout(t);run.current++;stop()}},[]);
  useEffect(()=>{if(heard)ask.current?.scrollIntoView({block:'center',behavior:'smooth'})},[heard]);
  const go=async(solo=false)=>{
    if(on)return halt();
    const r=++run.current;so(true);s1(solo);
    const wait=(ms:number)=>new Promise(f=>setTimeout(f,ms));
    for(let i=0;i<c.lines.length;i++){
      if(run.current!==r)return;sa(i);const l=c.lines[i];
      if(solo&&l.s==='far')await wait(1500);else{const ok=await play(l.a);if(run.current!==r)return;if(!ok){halt();return}}
      await wait(350);
    }
    if(run.current===r){so(false);sa(-1);sh(true)}
  };
  // words already met wait to be heard: a tap shows one, and the answer shows them all
  const [open,sop]=useState<string[]>([]),shut=(i:number,j:number)=>!p&&known(before,c.lines[i].t[j].w)&&!open.includes(`${i}-${j}`);
  const ok=p===c.opts[0],who=PEOPLE[u.id],cur=usePlaying(),line=c.lines.find(l=>l.a===cur),shown=at>=0?c.lines[at]:null;
  return <main className="lesson call"><header><button className="x" aria-label="יציאה מהשיחה" onClick={onExit}><Icon n="x"/></button><b>{c.title}</b></header>
    <Stage p={who} id={u.id} talk={line?.s==='near'}><div className="slot">{shown&&!(one&&shown.s==='far')&&<div key={at} className={'say'+(shown.s==='far'?' phone':'')}><p className="ar sm">{shown.t.map((t,j)=>shut(at,j)?<i className="dots" key={j}/>:<span key={j}>{t.he}{t.p} </span>)}</p></div>}</div></Stage>
    <section className="ex"><p className="scene">{c.scene}</p>
      <div className="deck"><button className="big-play" onClick={()=>go()} aria-label={on?'לעצור':'להשמיע את השיחה'}><Icon n={on?'pause':'play'}/></button><p className="hint">מילים מוכרות מחכות מאחורי הנקודות. נגיעה מראה כל מילה.</p></div>
      <ol className="talk">{c.lines.map((l,i)=><li key={i} className={l.s+(at===i?' now':'')}><button className="mini" aria-label="להשמיע את השורה" onClick={()=>{halt();play(l.a)}}><Icon n="sound"/></button><div><p className="ar sm">{l.t.map((t,j)=><button key={j} className={shut(i,j)?'k shut':known(before,t.w)?'k':''} aria-label={shut(i,j)?'להציג מילה':undefined} aria-expanded={tip===`${i}-${j}`} onClick={()=>{sop([...open,`${i}-${j}`]);st(tip===`${i}-${j}`?null:`${i}-${j}`)}}>{shut(i,j)?<i className="dots"/>:<>{t.he}{t.p}</>}</button>)}</p>{tip?.startsWith(i+'-')&&<p className="tip">{l.t[+tip.split('-')[1]].he} = {l.t[+tip.split('-')[1]].g}</p>}{p&&<p className="tr">{l.g}</p>}</div></li>)}</ol>
      {(heard||p)&&<><h2 ref={ask}>{c.q}</h2><div className="opts">{opts.map(o=><button key={o} disabled={!!p} className={p?(o===c.opts[0]?'good':o===p?'bad':''):''} onClick={()=>{halt();sp(o);if(o===c.opts[0])fx.good(3);else fx.bad()}}>{o}</button>)}</div></>}
      <div className="foot">{p?<><button className="link" onClick={()=>{scrollTo({top:0,behavior:'smooth'});go(true)}}>שוב, רק צד אחד</button><button className="go" onClick={()=>onFinish(ok)}>סיום</button></>:!heard&&<button className="link" onClick={()=>sh(true)}>לדלג לשאלה</button>}</div>
    </section></main>;
}
