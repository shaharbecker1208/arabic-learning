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
  bag:['שקית קניות',<><path d="M16 14h32l4 28H12z" fill="var(--t4)"/><path d="M24 20v-8a8 8 0 0 1 16 0v8" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  umbrella:['מטרייה',<><path d="M8 24a24 21 0 0 1 48 0z" fill="var(--t4)"/><path d="M32 24v12a5 5 0 0 1-10 0M32 3V1" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  shoe:['שרוך נעל',<><path d="M20 38C4 22 14 6 30 20s28 4 20-10M44 38c14-18 2-32-14-18S4 26 12 8" stroke="var(--t4)" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  wheel:['הגה',<><circle cx="32" cy="22" r="17" stroke="var(--t4)" strokeWidth="6" fill="none"/><circle cx="32" cy="22" r="5" fill="var(--dd)"/><path d="M15 22h12M37 22h12M32 27v12" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  purse:['כסף קטן',<><path d="M8 26v8c0 9 32 9 32 0v-8z" fill="var(--dd)"/><ellipse cx="24" cy="26" rx="16" ry="7" fill="var(--t4)"/><path d="M26 11v7c0 9 30 9 30 0v-7z" fill="var(--dd)"/><ellipse cx="41" cy="11" rx="15" ry="7" fill="var(--t4)"/></>],
  cross:['פלסטר',<><rect x="6" y="14" width="52" height="17" rx="8.500" fill="var(--t4)" transform="rotate(-20 32 22)"/><rect x="24" y="14" width="16" height="17" fill="var(--dd)" transform="rotate(-20 32 22)"/></>],
  horn:['צופר',<><path d="M12 16h12L48 5v34L24 28H12z" fill="var(--t4)"/><path d="M16 28h9l3 12h-9z" fill="var(--dd)"/><path d="M54 16q5 6 0 12" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  headset:['אוזניות',<><path d="M14 30V22a18 18 0 0 1 36 0v8" fill="none" stroke="var(--dd)" strokeWidth="5" strokeLinecap="round"/><rect x="8" y="24" width="12" height="18" rx="5" fill="var(--t4)"/><rect x="44" y="24" width="12" height="18" rx="5" fill="var(--t4)"/></>],
  lamp:['מנורה',<><path d="M22 3h20l9 20H13z" fill="var(--t4)"/><path d="M32 23v16M22 40h20" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  scarf:['צעיף',<><path d="M22 18h12v24H22zM34 18h11l5 20H39z" fill="var(--t4)"/><rect x="14" y="4" width="36" height="16" rx="8" fill="var(--t4)"/><path d="M22 34h12M37 31h12M28 5v14" stroke="var(--dd)" strokeWidth="4"/></>],
  basket:['סל מהשוק',<><path d="M8 18h48l-6 24H14z" fill="var(--t4)"/><path d="M18 18q14-28 28 0M22 26l2 9M32 26v9M42 26l-2 9" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  bubble:['בועת דיבור',<><path d="M12 4h40a7 7 0 0 1 7 7v14a7 7 0 0 1-7 7H30L18 42V32h-6a7 7 0 0 1-7-7V11a7 7 0 0 1 7-7z" fill="var(--t4)"/><circle cx="20" cy="18" r="3" fill="var(--dd)"/><circle cx="32" cy="18" r="3" fill="var(--dd)"/><circle cx="44" cy="18" r="3" fill="var(--dd)"/></>],
  cup:['ספל מהמשרד',<><path d="M14 8h30v28a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5z" fill="var(--t4)"/><path d="M44 15h4a6 6 0 0 1 6 6v3a6 6 0 0 1-6 6h-4" stroke="var(--t4)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/><path d="M21 18h16M21 26h10" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  wallet:['ארנק',<><rect x="8" y="8" width="48" height="32" rx="6" fill="var(--t4)"/><path d="M38 18h18v12H38a6 6 0 0 1 0-12z" fill="var(--dd)"/></>],
  glasses:['משקפיים',<><circle cx="18" cy="24" r="11" stroke="var(--t4)" strokeWidth="5" fill="none"/><circle cx="46" cy="24" r="11" stroke="var(--t4)" strokeWidth="5" fill="none"/><path d="M29 22q3-3 6 0M7 21 3 13M57 21l4-8" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  plate:['צלחת',<><circle cx="32" cy="22" r="19" fill="var(--t4)"/><circle cx="32" cy="22" r="11" fill="var(--dd)"/></>],
  shirt:['חולצה',<><path d="M22 4h20l16 9-6 11-7-3v21H19V21l-7 3-6-11z" fill="var(--t4)"/><path d="M24 4h16q-8 13-16 0z" fill="var(--dd)"/></>],
  pot:['קומקום קפה',<><path d="M20 12h22l6 28H14z" fill="var(--t4)"/><path d="M44 18l14-6M22 7h18" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/><path d="m19 16-9-6 8-1z" fill="var(--dd)"/></>],
  plug:['מטען',<><rect x="20" y="13" width="24" height="17" rx="5" fill="var(--t4)"/><path d="M27 12V4M37 12V4M32 30v6q0 6 8 6h12" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  plan:['רשימה',<><rect x="14" y="3" width="36" height="39" rx="5" fill="var(--t4)"/><path d="m20 13 3 3 5-6M34 13h9M20 27l3 3 5-6M34 27h9" stroke="var(--dd)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  clock:['שעון מעורר',<><circle cx="32" cy="24" r="16" fill="var(--t4)"/><path d="M32 15v9l6 4M14 10l7-6M50 10l-7-6M22 38l-3 4M42 38l3 4" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  scale:['מאזניים',<><path d="M4 24h20a10 10 0 0 1-20 0zM40 24h20a10 10 0 0 1-20 0z" fill="var(--t4)"/><path d="M32 4v36M22 41h20M14 22 14 10h36v12" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  book:['ספר',<><path d="M4 8q16-6 28 2 12-8 28-2v30q-16-6-28 2-12-8-28-2z" fill="var(--t4)"/><path d="M32 10v30M11 17q7-2 14 1M11 26q7-2 14 1" stroke="var(--dd)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  sun:['שמש',<><circle cx="32" cy="22" r="10" fill="var(--t4)"/><path d="M32 5V2M32 42v-3M15 22h-3M52 22h-3M20 10l-2-2M46 36l-2-2M44 10l2-2M18 36l2-2" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  present:['מתנה',<><path d="M10 14h44v9H10zM14 25h36v17H14z" fill="var(--t4)"/><path d="M32 14v28M32 13q-14 0-10-8 6-4 10 8 4-12 10-8 4 8-10 8" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  sneaker:['נעל ספורט',<><path d="M6 12h14l12 12 20 4q7 2 7 8H6z" fill="var(--t4)"/><path d="M6 36h53v5H6z" fill="var(--dd)"/><path d="m24 21 5-5M30 26l5-5" stroke="var(--dd)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  phone:['טלפון',<><rect x="19" y="1" width="26" height="42" rx="6" fill="var(--t4)"/><path d="M23 8h18v24H23z" fill="var(--dd)"/><circle cx="32" cy="37" r="2.500" fill="#fff"/></>],
  lock:['מנעול',<><rect x="15" y="19" width="34" height="23" rx="5" fill="var(--t4)"/><path d="M22 19v-6a10 10 0 0 1 20 0v6" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/><circle cx="32" cy="30" r="4" fill="var(--dd)"/></>],
  tag:['תווית מחיר',<><path d="M6 22 24 5h29a5 5 0 0 1 5 5v24a5 5 0 0 1-5 5H24z" fill="var(--t4)"/><circle cx="21" cy="22" r="4" fill="var(--dd)"/><path d="M33 17h15M33 27h10" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  tissue:['חבילת טישו',<><path d="M20 22Q18 6 28 9q6-10 14 0 6 2 2 13z" fill="var(--t4)"/><rect x="8" y="20" width="48" height="22" rx="5" fill="var(--dd)"/></>],
  badge:['תג עובד',<><rect x="14" y="12" width="36" height="30" rx="5" fill="var(--t4)"/><path d="M26 12 22 1M38 12l4-11" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/><circle cx="25" cy="25" r="5" fill="var(--dd)"/><path d="M36 23h8M19 35h25" stroke="var(--dd)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  balloon:['בלון',<><ellipse cx="32" cy="16" rx="13" ry="15" fill="var(--t4)"/><path d="m28 34 4-4 4 4z" fill="var(--dd)"/><path d="M32 34q-6 4 0 9" stroke="var(--dd)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  stamp:['בול',<><path d="M12 4h40v36H12z" fill="var(--t4)" stroke="var(--t4)" strokeWidth="5" strokeDasharray="1 7" strokeLinecap="round"/><path d="M18 33q8-16 14-6 6-12 14 6z" fill="var(--dd)"/><circle cx="40" cy="14" r="4" fill="var(--dd)"/></>],
  sunglasses:['משקפי שמש',<><path d="M5 14h23v7a11 11 0 0 1-23 0zM36 14h23v7a11 11 0 0 1-23 0z" fill="var(--t4)"/><path d="M5 14h54" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
  jasmine:['פרח יסמין',<><ellipse cx="32" cy="11" rx="6" ry="10" fill="var(--t4)" transform="rotate(0 32 22)"/><ellipse cx="32" cy="11" rx="6" ry="10" fill="var(--t4)" transform="rotate(72 32 22)"/><ellipse cx="32" cy="11" rx="6" ry="10" fill="var(--t4)" transform="rotate(144 32 22)"/><ellipse cx="32" cy="11" rx="6" ry="10" fill="var(--t4)" transform="rotate(216 32 22)"/><ellipse cx="32" cy="11" rx="6" ry="10" fill="var(--t4)" transform="rotate(288 32 22)"/><circle cx="32" cy="22" r="4" fill="var(--dd)"/></>],
  film:['סרט',<><rect x="6" y="8" width="52" height="28" rx="4" fill="var(--t4)"/><path d="m27 15 13 7-13 7z" fill="var(--dd)"/><path d="M12 14v.1M12 22v.1M12 30v.1M52 14v.1M52 22v.1M52 30v.1" stroke="var(--dd)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>],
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
    <Stage p={who} id={face} talk={!!line&&cur===line.a&&line.s==='near'}><div className="slot">{st==='run'&&line&&<div key={at} className={'say'+(line.s==='far'?' phone':'')}><p className="ar sm">{line.t.map((t,j)=>hits.some(h=>h.i===at&&h.id===t.w)?<span key={j} className="got">{t.he}{t.p}{' '}</span>:<i className="dots" key={j}/>)}</p></div>}</div></Stage>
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
