import {useEffect,useRef,useState} from 'react';
import {play,noise,stop} from './audio.ts';
import {type Unit,type Line} from './content.ts';
import {known,type State} from './state.ts';
import {shuffle} from './exercises.ts';
import {Icon} from './Icon.tsx';
import {PEOPLE} from './people.ts';
import {Stage,usePlaying} from './Face.tsx';
import * as fx from './fx.ts';
export const share=(u:Unit,s:State)=>{const t=u.call.lines.flatMap(l=>l.t);return Math.round(t.filter(x=>known(s,x.w)).length/t.length*100)};
/** A line as the learner hears it: familiar words show their meaning, the rest stay a murmur. */
export const Heard=({l,s}:{l:Line;s:State})=><span className="heard">{l.t.map((t,i)=>known(s,t.w)?<b key={i}>{t.g.split(/[,(]/)[0].trim()}</b>:<i key={i} style={{width:`${Math.min(1+t.he.length*.16,3.2)}em`}} aria-label="מילה שעוד לא הכרנו"/>)}</span>;
export function Call({u,s,colour,onExit,onFinish}:{colour:number;u:Unit;s:State;onExit:()=>void;onFinish:(ok:boolean)=>void}){
  const c=u.call,[at,sa]=useState(-1),[on,so]=useState(false),[bus,sb]=useState(false),[one,s1]=useState(false),[heard,sh]=useState(false),[p,sp]=useState<string|null>(null),[tip,st]=useState<string|null>(null);
  const run=useRef(0),[opts]=useState(()=>shuffle(c.opts)),[before]=useState(s);
  const halt=()=>{run.current++;stop();noise(false);so(false)};
  useEffect(()=>()=>{run.current++;stop();noise(false)},[]);
  const go=async()=>{
    if(on)return halt();
    const r=++run.current;so(true);if(bus)noise(true);
    const wait=(ms:number)=>new Promise(f=>setTimeout(f,ms));
    if(bus)await wait(900);
    for(let i=0;i<c.lines.length;i++){
      if(run.current!==r)return;sa(i);const l=c.lines[i];
      if(one&&l.s==='far')await wait(1500);else{const ok=await play(l.a);if(run.current!==r)return;if(!ok){halt();return}}
      await wait(350);
    }
    if(run.current===r){noise(false);so(false);sa(-1);sh(true)}
  };
  const ok=p===c.opts[0],who=PEOPLE[u.id],cur=usePlaying(),line=c.lines.find(l=>l.a===cur),shown=at>=0?c.lines[at]:null;
  return <main className="lesson call"><header><button className="x" aria-label="יציאה מהשיחה" onClick={onExit}><Icon n="x"/></button><b>{c.title}</b></header>
    <Stage p={who} id={u.id} colour={colour} talk={line?.s==='near'}><div className="slot">{shown&&<div key={at} className={'say'+(shown.s==='far'?' phone':'')}>{shown.s==='far'&&<small><Icon n="phone"/>{one?'הצד השני לא נשמע':'מהצד השני של הטלפון'}</small>}{shown.s==='far'&&one?null:<Heard l={shown} s={before}/>}</div>}</div></Stage>
    <section className="ex"><p className="scene">{c.scene}</p>
      <div className="deck"><button className="big-play" onClick={go} aria-label={on?'לעצור':'להשמיע את השיחה'}><Icon n={on?'pause':'play'}/></button>
        <div><label><input id="bus" type="checkbox" checked={bus} onChange={e=>{sb(e.target.checked);if(on)noise(e.target.checked)}}/>עם רעש של אוטובוס</label><label><input id="one" type="checkbox" checked={one} onChange={e=>s1(e.target.checked)}/>רק הצד שיושב לידי</label></div></div>
      <ol className="talk">{c.lines.map((l,i)=><li key={i} className={l.s+(at===i?' now':'')}>{p?<><button className="mini" aria-label="להשמיע את השורה" onClick={()=>{halt();play(l.a)}}><Icon n="sound"/></button><div><p className="ar sm">{l.t.map((t,j)=><button key={j} className={known(before,t.w)?'k':''} aria-expanded={tip===`${i}-${j}`} onClick={()=>st(tip===`${i}-${j}`?null:`${i}-${j}`)}>{t.he}{t.p}</button>)}</p>{tip?.startsWith(i+'-')&&<p className="tip">{l.t[+tip.split('-')[1]].he} = {l.t[+tip.split('-')[1]].g}</p>}<p className="tr">{l.g}</p></div></>:<Heard l={l} s={before}/>}</li>)}</ol>
      {!p&&<p className="hint">מילים שכבר למדנו מופיעות בעברית. השאר הן רעש, וזה בסדר.</p>}
      {(heard||p)&&<><h2>{c.q}</h2><div className="opts">{opts.map(o=><button key={o} disabled={!!p} className={p?(o===c.opts[0]?'good':o===p?'bad':''):''} onClick={()=>{halt();sp(o);if(o===c.opts[0])fx.good(3);else fx.bad()}}>{o}</button>)}</div></>}
      <div className="foot">{p?<button className="go" onClick={()=>onFinish(ok)}>{ok?'הבנתי את השיחה':'סיום'}</button>:!heard&&<button className="ghost" onClick={()=>sh(true)}>שמעתי, לשאלה</button>}</div>
    </section></main>;
}
