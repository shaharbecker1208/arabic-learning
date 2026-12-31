import {useEffect,useRef,useState} from 'react';
import {warm,play,stop} from './audio.ts';
import {WORDS,type Listen} from './content.ts';
import {shuffle} from './exercises.ts';
import {Icon} from './Icon.tsx';
import {PEOPLE} from './people.ts';
import {Stage,usePlaying} from './Face.tsx';
import * as fx from './fx.ts';
/** Small things the passengers give you. */
const GIFTS:Record<string,[string,React.ReactNode]>={
  ticket:['כרטיס נסיעה',<><path d="M6 4h52a4 4 0 0 1 4 4v8a6 6 0 0 0 0 12v8a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4v-8a6 6 0 0 0 0-12V8a4 4 0 0 1 4-4z" fill="var(--t4)"/><path d="M44 10v4M44 20v4M44 30v4" stroke="#fff" strokeWidth="3" strokeLinecap="round"/><path d="M14 16h20M14 26h12" stroke="var(--dd)" strokeWidth="4" strokeLinecap="round"/></>],
  sticker:['מדבקה לטלפון',<><path d="M22 2h20a5 5 0 0 1 5 5v30a5 5 0 0 1-5 5H22a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z" fill="var(--dd)"/><path d="M32 33c-9-6-11-10-11-14 0-6 8-8 11-2 3-6 11-4 11 2 0 4-2 8-11 14z" fill="var(--t4)"/></>],
  flower:['פרח',<><path d="M32 24v18M32 38c-8 0-10-4-11-8 6-1 10 2 11 8zM32 36c6 0 9-3 10-7-5-1-9 1-10 7z" stroke="#5f7f78" strokeWidth="3" fill="#5f7f78" strokeLinejoin="round"/><g fill="var(--t4)"><circle cx="32" cy="7" r="6"/><circle cx="40" cy="13" r="6"/><circle cx="37" cy="22" r="6"/><circle cx="27" cy="22" r="6"/><circle cx="24" cy="13" r="6"/></g><circle cx="32" cy="15" r="5" fill="var(--dd)"/></>],
  coffee:['כוס קפה',<><path d="M14 14h30v12a14 14 0 0 1-14 14h-2a14 14 0 0 1-14-14z" fill="var(--t4)"/><path d="M44 18h4a6 6 0 0 1 0 13h-5" stroke="var(--t4)" strokeWidth="4" fill="none"/><path d="M17 17h24v4H17z" fill="var(--dd)"/><path d="M24 9c-2-3 2-4 0-7M34 9c-2-3 2-4 0-7" stroke="var(--t4)" strokeWidth="3" fill="none" strokeLinecap="round"/></>],
  pencil:['עיפרון',<><path d="M12 26 44 6l7 11-32 20-12 3z" fill="var(--t4)"/><path d="m44 6 5-3a4 4 0 0 1 5 1l3 5a4 4 0 0 1-1 5l-5 3zM7 40l2-7 4 6z" fill="var(--dd)"/></>],
  photo:['תמונה',<><path d="M14 2h36v40H14z" fill="var(--t4)"/><path d="M18 6h28v25H18z" fill="#fff"/><path d="M20 31c1-7 5-9 8-9s6 2 7 9zM31 31c1-6 4-8 6-8s6 2 7 8z" fill="var(--dd)"/><circle cx="28" cy="16" r="5" fill="var(--dd)"/><circle cx="38" cy="18" r="4" fill="var(--dd)"/></>],
  key:['מפתח',<><circle cx="18" cy="22" r="11" stroke="var(--t4)" strokeWidth="7" fill="none"/><path d="M29 22h27M46 22v10M55 22v8" stroke="var(--dd)" strokeWidth="6" strokeLinecap="round" fill="none"/></>],
  coin:['מטבע',<><circle cx="32" cy="22" r="19" fill="var(--t4)"/><circle cx="32" cy="22" r="13" stroke="var(--dd)" strokeWidth="3" fill="none"/><path d="M29 17l4-2v14" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  watch:['שעון',<><path d="M24 1h16l3 12H21zM24 43h16l3-12H21z" fill="var(--dd)"/><circle cx="32" cy="22" r="15" fill="var(--t4)"/><path d="M32 14v8l6 4" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  page:['דף מלוח שנה',<><rect x="13" y="6" width="38" height="36" rx="5" fill="var(--t4)"/><path d="M13 15v-4a5 5 0 0 1 5-5h28a5 5 0 0 1 5 5v4z" fill="var(--dd)"/><path d="M22 2v7M42 2v7" stroke="var(--dd)" strokeWidth="4" strokeLinecap="round"/><path d="m25 28 5 5 10-11" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  note:['פתק',<><path d="M14 3h36v28L39 42H14z" fill="var(--t4)"/><path d="M50 31H39v11z" fill="var(--dd)"/><path d="M21 13h22M21 21h22M21 29h11" stroke="var(--dd)" strokeWidth="3.500" strokeLinecap="round"/></>],
  car:['מכונית צעצוע',<><path d="M8 32v-9a5 5 0 0 1 5-5h4l6-9a5 5 0 0 1 4-2h12a5 5 0 0 1 4 2l6 9h3a5 5 0 0 1 5 5v9z" fill="var(--t4)"/><path d="m24 18 4-6h4v6zM36 12h4l4 6h-8z" fill="#fff"/><circle cx="20" cy="33" r="7" fill="var(--dd)"/><circle cx="45" cy="33" r="7" fill="var(--dd)"/></>],
  map:['מפת הקו',<><path d="m4 8 18-5 20 5 18-5v33l-18 5-20-5-18 5z" fill="var(--t4)"/><path d="M22 3v33M42 8v33" stroke="#fff" strokeWidth="2.500"/><path d="M11 30c6-12 14 2 21-8s12-2 20-10" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round"/><circle cx="52" cy="12" r="4" fill="var(--dd)"/></>],
};
export const Gift=({n}:{n:string})=><svg className="gift" viewBox="0 0 64 44" role="img" aria-label={GIFTS[n][0]}>{GIFTS[n][1]}</svg>;
const ENOUGH=.6,GAP=900,LATE=1500;   // LATE: a tap still counts this long after the next line began
type Hit={i:number;id:string};
/** The call runs without waiting while the bus drives to the stop. Hear a word from the list, tap what it means. */
export function Catching({c,id,from,next,had,onExit,onEnd}:{c:Listen;id:string;from?:string;next:{href:string;t:string}|null;had:boolean;onExit:()=>void;onEnd:(got:boolean,ids:string[])=>void}){
  const [before]=useState(had),[st,sst]=useState<'ready'|'run'|'ask'|'end'>('ready'),[at,sa]=useState(-1),[hits,sh]=useState<Hit[]>([]),[no,sno]=useState<string|null>(null),[p,sp]=useState<string|null>(null);
  const run=useRef(0),since=useRef(0),pos=useRef(-1),got=useRef<Hit[]>([]),[opts]=useState(()=>shuffle(c.opts)),cur=usePlaying(),timer=useRef(0);
  const said=c.lines.flatMap((l,i)=>c.pick.filter(id=>l.t.some(t=>t.w===id)).map(id=>({i,id}))),line=at>=0?c.lines[at]:null;
  // at a terminal the one who speaks comes to the window
  const face=line?.who??(at<0?c.lines[0]:c.lines.at(-1)!).who??id,who=PEOPLE[face];
  const won=hits.length>=Math.ceil(said.length*ENOUGH);
  useEffect(()=>{warm(c.lines.map(l=>l.a))},[c]);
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
    <Stage p={who} id={face} talk={!!line&&cur===line.a&&line.s==='near'}><div className="slot">{st==='run'&&line&&<div key={at} className={'say'+(line.s==='far'?' phone':'')}><p className="ar sm">{line.t.map((t,j)=><span key={j} className={hits.some(h=>h.i===at&&h.id===t.w)?'got':''}>{t.he}{t.p}{' '}</span>)}</p></div>}</div></Stage>
    <section className="ex">
      {(st==='ready'||st==='run')&&<><h2>{st==='run'?'מה שומעים?':c.scene}</h2>{st==='ready'&&<p>שומעים מילה מהרשימה? נגיעה בפירוש שלה, לפני שמגיעים לתחנה.</p>}
        <div className="opts two">{c.pick.map(id=><button key={id} disabled={st==='ready'} className={no===id?'bad':hits.some(h=>h.id===id&&h.i>=at-1&&st==='run')?'good':''} onPointerDown={()=>tap(id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')tap(id)}}>{WORDS.get(id)!.forms[0].g.replace(/ \((לגבר|לאישה|נקבה|זכר|אישה|גבר)\)/,'')}</button>)}</div>
        {st==='ready'&&<div className="foot"><button className="go" onClick={start}>להקשיב</button></div>}</>}
      {st==='ask'&&<><h2>{c.q}</h2><div className="opts">{opts.map(o=><button key={o} disabled={!!p} className={p?(o===c.opts[0]?'good':o===p?'bad':''):''} onClick={()=>answer(o)}>{o}</button>)}</div>{p&&<div className="foot"><button className="go" onClick={()=>{fx[won?'win':'ding']();sst('end');scrollTo(0,0)}}>המשך</button></div>}</>}
      {st==='end'&&<><div className="kept">{won&&<Gift n={c.gift}/>}<h2>{won?(from??(before?`${who.name} כבר מכיר${who.f?'ה':''} אותך`:`מזכרת מ${who.name}: ${GIFTS[c.gift][0]}`)):'האוטובוס הגיע קצת לפנייך'}</h2>
        <p>{hits.length} מתוך {said.length} מילים נקלטו תוך כדי שיחה.{won?'':` למזכרת צריך ${Math.ceil(said.length*ENOUGH)}.`}</p></div>
        {missed.length>0&&<><p className="kind">אלה חמקו לפעמים</p><ul className="slips">{missed.map(id=>{const f=WORDS.get(id)!.forms[0];return <li key={id} className="also"><button className="mini" aria-label="להשמיע" onClick={()=>play(f.a[0])}><Icon n="sound"/></button><b className="ar sm">{f.he}</b><span>{f.g}</span></li>})}</ul></>}
        <div className="foot">{won&&next?<><button className="link" onClick={start}>עוד סיבוב</button><a className="go" href={next.href}>{next.t}</a></>:<><a className="link" href="#/">חזרה לאוטובוס</a><button className="go" onClick={start}>עוד סיבוב</button></>}</div></>}
    </section></main>;
}
