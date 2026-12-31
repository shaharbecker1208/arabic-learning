import {useEffect,useRef,useState} from 'react';
import {play,stop} from './audio.ts';
import {WORDS,type Unit} from './content.ts';
import {shuffle} from './exercises.ts';
import {Icon} from './Icon.tsx';
import {PEOPLE} from './people.ts';
import {Stage,usePlaying} from './Face.tsx';
import * as fx from './fx.ts';
/** Small things the passengers give you. */
export const Gift=({n}:{n:string})=>n==='ticket'?<svg className="gift" viewBox="0 0 64 44" role="img" aria-label="כרטיס נסיעה"><path d="M6 4h52a4 4 0 0 1 4 4v8a6 6 0 0 0 0 12v8a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4v-8a6 6 0 0 0 0-12V8a4 4 0 0 1 4-4z" fill="var(--t4)"/><path d="M44 10v4M44 20v4M44 30v4" stroke="#fff" strokeWidth="3" strokeLinecap="round"/><path d="M14 16h20M14 26h12" stroke="var(--dd)" strokeWidth="4" strokeLinecap="round"/></svg>:null;
const ENOUGH=.6,GAP=900,LATE=1500;   // LATE: a tap still counts this long after the next line began
type Hit={i:number;id:string};
/** The call runs without waiting while the bus drives to the stop. Hear a word from the list, tap what it means. */
export function Catching({u,next,had,onExit,onEnd}:{u:Unit;next:{href:string;t:string}|null;had:boolean;onExit:()=>void;onEnd:(got:boolean,ids:string[])=>void}){
  const [before]=useState(had),c=u.listen!,who=PEOPLE[u.id],[st,sst]=useState<'ready'|'run'|'ask'|'end'>('ready'),[at,sa]=useState(-1),[hits,sh]=useState<Hit[]>([]),[no,sno]=useState<string|null>(null),[p,sp]=useState<string|null>(null);
  const run=useRef(0),since=useRef(0),pos=useRef(-1),got=useRef<Hit[]>([]),[opts]=useState(()=>shuffle(c.opts)),cur=usePlaying(),timer=useRef(0);
  const said=c.lines.flatMap((l,i)=>c.pick.filter(id=>l.t.some(t=>t.w===id)).map(id=>({i,id}))),line=at>=0?c.lines[at]:null;
  const won=hits.length>=Math.ceil(said.length*ENOUGH);
  useEffect(()=>()=>{run.current++;stop();clearTimeout(timer.current)},[]);
  const start=async()=>{
    const r=++run.current,rest=(ms:number)=>new Promise(f=>setTimeout(f,ms));got.current=[];pos.current=-1;sh([]);sp(null);sno(null);sst('run');scrollTo(0,0);
    for(let i=0;i<c.lines.length;i++){
      sa(i);pos.current=i;since.current=Date.now();
      const ok=await play(c.lines[i].a);if(run.current!==r)return;
      if(!ok){run.current++;sst('ready');sa(-1);return}   // a phone call, or another tab: start over
      await rest(GAP);if(run.current!==r)return;
    }
    await rest(700);if(run.current!==r)return;
    sa(c.lines.length);fx.ding();sst('ask');
  };
  const tap=(id:string)=>{
    if(st!=='run'||no)return;
    const i=pos.current,open=(i:number)=>i>=0&&c.lines[i].t.some(t=>t.w===id)&&!got.current.some(h=>h.i===i&&h.id===id);
    // an earlier line first, while it is still in the air
    const hit=Date.now()-since.current<LATE&&open(i-1)?i-1:open(i)?i:-1;
    if(hit<0){if(got.current.some(h=>h.id===id&&h.i>=i-1))return;fx.bad();sno(id);timer.current=window.setTimeout(()=>sno(null),700);return}
    got.current=[...got.current,{i:hit,id}];sh(got.current);fx.good(got.current.length%6);
  };
  const answer=(o:string)=>{sp(o);if(o===c.opts[0])fx.good(3);else fx.bad();onEnd(won,[...new Set(hits.map(h=>h.id))])};
  const missed=c.pick.filter(id=>said.some(x=>x.id===id&&!hits.some(h=>h.i===x.i&&h.id===id)));
  return <main className="lesson call catching"><header><button className="x" aria-label="יציאה" onClick={onExit}><Icon n="x"/></button>
      <div className="road" role="progressbar" aria-label="הדרך לתחנה" aria-valuemin={0} aria-valuemax={c.lines.length} aria-valuenow={Math.max(at,0)}><i style={{insetInlineStart:`${Math.max(at,0)/c.lines.length*100}%`}}><Icon n="bus"/></i></div>
      {st!=='ready'&&<b className="run"><span key={hits.length}>{hits.length}</span></b>}</header>
    <Stage p={who} id={u.id} talk={!!line&&cur===line.a&&line.s==='near'}><div className="slot">{st==='run'&&line&&<div key={at} className={'say'+(line.s==='far'?' phone':'')}><p className="ar sm">{line.t.map((t,j)=><span key={j} className={hits.some(h=>h.i===at&&h.id===t.w)?'got':''}>{t.he}{t.p}{' '}</span>)}</p></div>}</div></Stage>
    <section className="ex">
      {(st==='ready'||st==='run')&&<><h2>{st==='run'?'מה שומעים?':c.scene}</h2>{st==='ready'&&<p>שומעים מילה מהרשימה? נגיעה בפירוש שלה, לפני שמגיעים לתחנה.</p>}
        <div className="opts two">{c.pick.map(id=><button key={id} disabled={st==='ready'} className={no===id?'bad':hits.some(h=>h.id===id&&h.i>=at-1&&st==='run')?'good':''} onPointerDown={()=>tap(id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')tap(id)}}>{WORDS.get(id)!.forms[0].g}</button>)}</div>
        {st==='ready'&&<div className="foot"><button className="go" onClick={start}>להקשיב</button></div>}</>}
      {st==='ask'&&<><h2>{c.q}</h2><div className="opts">{opts.map(o=><button key={o} disabled={!!p} className={p?(o===c.opts[0]?'good':o===p?'bad':''):''} onClick={()=>answer(o)}>{o}</button>)}</div>{p&&<div className="foot"><button className="go" onClick={()=>{fx[won?'win':'ding']();sst('end');scrollTo(0,0)}}>המשך</button></div>}</>}
      {st==='end'&&<><div className="kept">{won&&<Gift n={c.gift}/>}<h2>{won?(before?`${who.name} כבר מכיר${who.f?'ה':''} אותך`:`מזכרת מ${who.name}: כרטיס נסיעה`):'האוטובוס הגיע קצת לפנייך'}</h2>
        <p>{hits.length} מתוך {said.length} מילים נקלטו תוך כדי שיחה.{won?'':` למזכרת צריך ${Math.ceil(said.length*ENOUGH)}.`}</p></div>
        {missed.length>0&&<><p className="kind">אלה חמקו לפעמים</p><ul className="slips">{missed.map(id=>{const f=WORDS.get(id)!.forms[0];return <li key={id} className="also"><button className="mini" aria-label="להשמיע" onClick={()=>play(f.a[0])}><Icon n="sound"/></button><b className="ar sm">{f.he}</b><span>{f.g}</span></li>})}</ul></>}
        <div className="foot">{won&&next?<><button className="link" onClick={start}>עוד סיבוב</button><a className="go" href={next.href}>{next.t}</a></>:<><a className="link" href="#/">חזרה לאוטובוס</a><button className="go" onClick={start}>עוד סיבוב</button></>}</div></>}
    </section></main>;
}
