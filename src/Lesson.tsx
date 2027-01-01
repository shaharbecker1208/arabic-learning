import {createContext,useContext,useEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {play,stop} from './audio.ts';
import {text,WORDS,FIRST,FRESH,READ,SPOKEN,UNIT_OF,VOICE,type Item} from './content.ts';
import {PEOPLE} from './people.ts';
import {Stage,usePlaying} from './Face.tsx';
import * as fx from './fx.ts';
import {answerXp} from './state.ts';
import {between as LINES,right} from './ride.ts';
import {slide,type Slide} from './Slides.tsx';
import {built,plain,q,said,shuffle,type Ex,type Pair} from './exercises.ts';
import {letter,shapes} from './letters.ts';
import {Badge,Icon} from './Icon.tsx';
export type Result={id:string;ok:boolean};
type P={/** Level check: there is a way to say this one is new, so nobody has to guess. */check?:boolean;ex:Ex;onDone:(ok:boolean,r:Result[],answer?:string,/** What was different about the learner's answer. */why?:string)=>void;locked:boolean};
const Slot=createContext<HTMLElement|null>(null),Female=createContext(false);
/** Mostly the passenger's own voice; now and then the other side of the call, so the ear learns both. */
const useVoice=(ex:Ex)=>{const f=useContext(Female);return useMemo(()=>(Math.random()<.7?f:!f)?1:0,[ex,f])};
function Bubble({k,children}:{k:string;children:React.ReactNode}){
  const slot=useContext(Slot),f=useContext(Female),phone=VOICE.get(k)!==(f?'f':'m');
  return slot&&createPortal(<div className={'say'+(phone?' phone':'')}>{children}</div>,slot);
}
export function Sound({k,big,auto}:{k:string;big?:boolean;auto?:boolean}){
  useEffect(()=>{if(auto)play(k)},[k,auto]);
  return <div className={'sound'+(big?' big':'')}><button type="button" className="play" aria-label="להשמיע" onClick={()=>play(k)}><Icon n="sound"/></button>
    <button type="button" className="slow" onClick={()=>play(k,.85)}>לאט</button></div>;
}
const Opts=({o,pick,right,on,locked,two,ar}:{two?:boolean;ar?:boolean;o:{k:string;t:string}[];pick:string|null;right:string;on:(k:string)=>void;locked:boolean})=>
  <div className={"opts"+(two?" two":"")+(ar?" arb":"")}>{o.map(x=><button type="button" key={x.k} lang={ar?"ar":undefined} disabled={locked} aria-pressed={pick===x.k} className={locked?(x.k===right?'good':x.k===pick?'bad':''):''} onClick={()=>on(x.k)}>{x.t}</button>)}</div>;

/** What was said, in letters. From the second time on it waits: first the ear, then the eye. */
function Said({he,k,open,sm}:{he:string;k:string;open:boolean;sm?:boolean}){
  const [o,so]=useState(false),on=open||o;
  return <Bubble k={k}>{on&&<p className={'ar'+(sm?' sm':'')}>{he}</p>}<Sound k={k} auto/>{!on&&<button type="button" className="link" onClick={()=>so(true)}>להציג</button>}</Bubble>;
}
/** A word's note. The Arabic in it is a button: tap to hear. */
export const Note=({w,f}:{w:Item;f?:boolean})=>w.note.length?<p className="note">{w.note.map((x,i)=>typeof x==='string'?x:<button type="button" key={i} onClick={()=>play(x.a[f?1:0])}><Icon n="sound"/>{x.he}</button>)}</p>:null;
function Intro({ex,onDone,go='המשך'}:{go?:string}&P&{ex:Extract<Ex,{k:'intro'}>}){
  const {w}=ex,f=useContext(Female),x=w.forms[0],more=w.forms.slice(1,1+(w.mf?.[1]??1)),k=x.a[f?1:0];
  return <><Bubble k={k}><p className="ar">{x.he}</p>{ex.s&&<p className="arb" lang="ar">{x.ar}</p>}<Sound k={k} auto/></Bubble><h2 className="kind">מילה חדשה</h2><p className="gloss">{x.g}</p>
    {more.map(y=><div className="also" key={y.he}><button type="button" className="mini" aria-label="להשמיע" onClick={()=>play(y.a[f?0:1])}><Icon n="sound"/></button><b className="ar sm">{y.he}</b><span>{y.g}</span></div>)}
    {w.q&&<div className="also"><button type="button" className="mini" aria-label="להשמיע במבטא של הכפר" onClick={()=>play(w.q!.a[f?1:0])}><Icon n="sound"/></button><b className="ar sm">{w.q.he}</b><span>כך בחלק מהכפרים</span></div>}
    <Note w={w} f={f}/>{READ.has(w.id)&&<p className="note">{READ.get(w.id)}</p>}<div className="foot"><button className="go" onClick={()=>onDone(true,[])}>{go}</button></div></>;
}
/** One word, three accents. The qaf is the first thing that changes from place to place. */
function Accent({ex,onDone}:P&{ex:Extract<Ex,{k:'accent'}>}){
  const {w}=ex,f=useContext(Female)?1:0,city=w.forms.at(-1)!,rows=[['בעיר','נעלמת',FIRST.he,FIRST.a],['בחלק מהכפרים, ואצל דרוזים','נשארת ק\'',FIRST.q,FIRST.qa],['אצל בדואים','הופכת לג\' קשה, כמו ב"גמל"',FIRST.b,FIRST.ba]];
  return <><Bubble k={city.a[f]}><p className="ar">{city.he}</p><Sound k={city.a[f]} auto/></Bubble><h2>לאן נעלמה הק'?</h2><p>אותה מילה נשמעת אחרת ממקום למקום. ככה שואלים "מה הוא אמר?":</p>
    <ul className="accents">{rows.map(([where,how,he,a])=><li key={where}>{a?<button type="button" className="mini" aria-label={`להשמיע: ${where}`} onClick={()=>play(a)}><Icon n="sound"/></button>:<i/>}<div><b className="ar sm">{he}</b><span>{where}: {how}</span></div></li>)}</ul>
    <p className="note">כאן לומדים את הניב של העיר. מי שאומר ק' או ג' אומר בדיוק את אותו הדבר.</p><div className="foot"><button className="go" onClick={()=>onDone(true,[])}>הבנתי</button></div></>;
}
function Choice({ex,onDone,locked,check}:P&{ex:Extract<Ex,{k:'hear'|'pick'}>}){
  const [p,sp]=useState<string|null>(null),f=ex.alt&&ex.w.q?{...ex.w.forms[0],...ex.w.q}:ex.w.forms[0],v=useVoice(ex),hear=ex.k==='hear';
  const on=(k:string)=>{const c=ex.opts.find(o=>o.id===k)!.forms[0];sp(k);if(!hear)play(c.a[v]);onDone(k===ex.w.id,[{id:ex.w.id,ok:k===ex.w.id}],`${f.he} = ${f.g}${ex.alt?`. בעיר: ${ex.w.forms[0].he}`:''}`,`בחרת: ${ex.s?c.ar+' = ':''}${c.he} = ${c.g}`)};
  return <>{hear&&<Said he={f.he} k={f.a[v]} open={locked}/>}<h2>{ex.alt?'והפעם במבטא של הכפר. מה זה אומר?':hear?'מה זה אומר?':`איך אומרים "${f.g}"?`}</h2>
    <Opts two ar={ex.s} locked={locked} right={ex.w.id} pick={p} o={ex.opts.map(o=>({k:o.id,t:hear?o.forms[0].g:ex.s?o.forms[0].ar:o.forms[0].he}))} on={on}/>{check&&<div className="foot"><button type="button" className="link" onClick={()=>onDone(false,[{id:ex.w.id,ok:false}])}>לא מוכר לי</button></div>}</>;
}
/** Pairs can start from either side. Every tap answers back: chosen, a pair, or not a pair. */
function Match({ex,onDone,locked}:P&{ex:Extract<Ex,{k:'match'}>}){
  const [sel,ss]=useState<{side:0|1;p:Pair}|null>(null),[done,sd]=useState<string[]>([]),[bad,sb]=useState<[string,string]|null>(null),miss=useRef(new Set<string>());
  const right=useMemo(()=>shuffle(ex.ps),[ex]),id=(p:Pair)=>p.w.id+p.f,form=(p:Pair)=>p.w.forms[p.f],last=ex.ps.find(p=>id(p)===done.at(-1));
  const tap=(side:0|1,p:Pair)=>{
    if(bad)return;if(side===0)play(form(p).a[0]);
    if(!sel||sel.side===side){ss(sel&&id(sel.p)===id(p)&&side===1?null:{side,p});return}
    const [snd,mean]=side===0?[p,sel.p]:[sel.p,p];ss(null);
    if(id(snd)===id(mean)){const d=[...done,id(p)];sd(d);if(d.length<ex.ps.length)fx.good(d.length-1);else onDone(true,[...new Set(ex.ps.map(x=>x.w.id))].map(id=>({id,ok:!miss.current.has(id)})))}
    else{miss.current.add(snd.w.id);fx.bad();sb([id(snd),id(mean)]);setTimeout(()=>sb(null),650)}
  };
  const cls=(side:0|1,p:Pair)=>done.includes(id(p))?'paired':bad?.[side]===id(p)?'bad':'';
  const say=bad?'זה לא זוג. אפשר לנסות שוב.':sel?(sel.side===0?`${form(sel.p).he}. מה זה אומר?`:`${form(sel.p).g}. איך אומרים את זה?`):last?`נכון: ${form(last).he} = ${form(last).g}`:'';
  const btn=(side:0|1,p:Pair,body:React.ReactNode)=><button key={id(p)} disabled={locked||done.includes(id(p))} aria-pressed={sel?.side===side&&id(sel.p)===id(p)} className={cls(side,p)} onClick={()=>tap(side,p)}>{body}</button>;
  return <><h2>להתאים מילה לפירוש</h2><p className={'told'+(bad?' no':!sel&&last?' yes':'')} role="status">{!bad&&!sel&&last&&<Icon n="check"/>}<span>{say}</span></p><div className="match"><div>{ex.ps.map(p=>btn(0,p,<><Icon n={done.includes(id(p))?'check':'sound'}/><span className="ar">{form(p).he}</span></>))}</div>
    <div>{right.map(p=>btn(1,p,<>{done.includes(id(p))&&<Icon n="check"/>}{form(p).g}</>))}</div></div></>;
}
function Means({ex,onDone,locked}:P&{ex:Extract<Ex,{k:'means'}>}){
  const [p,sp]=useState<string|null>(null);
  const ids=ex.s.t.flatMap(t=>t.w?[t.w]:[]);
  const good=plain(ex.s.g),on=(g:string)=>{sp(g);if(ex.ar)play(ex.s.a);onDone(g===good,g===good?ids.map(id=>({id,ok:true})):[],`${text(ex.s.t)} = ${ex.s.g}`,`בחרת: ${said(g)}`)};
  return <>{ex.ar?<Bubble k={ex.s.a}><p className="arb sm" lang="ar">{ex.ar}</p>{locked&&<Sound k={ex.s.a}/>}</Bubble>:<Said sm he={text(ex.s.t)} k={ex.s.a} open={locked||FRESH.has(ex.s.a)}/>}<h2>{ex.ar?'מה כתוב כאן?':'מה אמרו כאן?'}</h2>
    <Opts locked={locked} right={good} pick={p} o={ex.opts.map(o=>({k:o,t:o}))} on={on}/></>;
}
function Build({ex,onDone,locked}:P&{ex:Extract<Ex,{k:'build'}>}){
  const [o,so]=useState<number[]>([]);
  const {ok,why}=built(ex.s,o.map(i=>ex.tiles[i].he));
  return <><Bubble k={ex.s.a}>{locked&&<p className="ar sm">{text(ex.s.t)}</p>}<Sound k={ex.s.a} auto/></Bubble><h2>להרכיב את מה ששומעים</h2><p>{ex.s.g}</p><div className={'line'+(locked?(ok?' good':' bad'):'')}>{o.map(i=><button key={i} disabled={locked} onClick={()=>so(o.filter(x=>x!==i))}>{ex.tiles[i].he}</button>)}</div>
    <div className="tiles">{ex.tiles.map(t=><button key={t.id} disabled={locked||o.includes(t.id)} className={o.includes(t.id)?'used':''} onClick={()=>{so([...o,t.id]);const a=SPOKEN.get(t.he);if(a)play(a[ex.s.v==='f'?1:0])}}>{t.he}</button>)}</div>
    {!locked&&<div className="foot"><button className="go" disabled={!o.length} onClick={()=>onDone(ok,ex.s.t.flatMap(t=>t.w&&ok?[{id:t.w,ok}]:[]),`${text(ex.s.t)} = ${ex.s.g}`,why)}>בדיקה</button></div>}</>;
}
function Catch({ex,onDone,locked}:P&{ex:Extract<Ex,{k:'catch'}>}){
  const [p,sp]=useState<string[]>([]);
  const ok=p.length===ex.ans.length&&p.every(x=>ex.ans.includes(x)),no=p.filter(x=>!ex.ans.includes(x)).map(x=>`${WORDS.get(x)!.forms[0].he} = ${WORDS.get(x)!.forms[0].g}`),not=ex.ans.filter(x=>!p.includes(x)).map(x=>{const t=ex.s.t.find(t=>t.w===x)!;return `${t.he} = ${t.g}`});
  const why=not.length+no.length>2?undefined:[...not.length?['חסר: '+not.join(', ')]:[],...no.length?['לא נשמע: '+no.join(', ')]:[]].join(' · ');
  return <><h2>אילו מילים נשמעו?</h2><p className="hint">{ex.ans.length===1?'מילה אחת':`${ex.ans.length} מילים`}</p><Said sm he={text(ex.s.t)} k={ex.s.a} open={locked||FRESH.has(ex.s.a)}/>
    <div className="opts chips">{ex.opts.map(x=><button key={x.id} disabled={locked} aria-pressed={p.includes(x.id)} className={locked?(ex.ans.includes(x.id)?'good':p.includes(x.id)?'bad':''):''} onClick={()=>sp(p.includes(x.id)?p.filter(y=>y!==x.id):[...p,x.id])}>{x.g}</button>)}</div>
    {!locked&&<div className="foot"><button className="go" disabled={!p.length} onClick={()=>onDone(ok,ex.ans.map(id=>({id,ok:p.includes(id)})),`${text(ex.s.t)} = ${ex.s.g}`,why)}>בדיקה</button></div>}</>;
}
/** Not now means not in this lesson: the other speaking tasks leave with it. */
const SKIP='skip';
function Speak({ex,onDone}:P&{ex:Extract<Ex,{k:'speak'}>}){
  const [rec,sr]=useState<MediaRecorder|null>(null),[mine,sm]=useState(''),[err,se]=useState('');
  const live=useRef<MediaStream|null>(null),me=useRef<HTMLAudioElement|null>(null),gone=useRef(false);
  useEffect(()=>{gone.current=false;return()=>{gone.current=true;live.current?.getTracks().forEach(t=>t.stop());me.current?.pause()}},[]);
  useEffect(()=>{if(!mine)return;both();return()=>URL.revokeObjectURL(mine)},[mine]); // the original, then the learner, without another tap
  const start=async()=>{
    se('');stop();
    try{
      const s=await navigator.mediaDevices.getUserMedia({audio:true});if(gone.current){s.getTracks().forEach(t=>t.stop());return}
      live.current=s;const r=new MediaRecorder(s),b:Blob[]=[];r.ondataavailable=e=>b.push(e.data);
      r.onstop=()=>{s.getTracks().forEach(t=>t.stop());if(gone.current)return;sr(null);sm(URL.createObjectURL(new Blob(b,{type:r.mimeType})))};
      r.start();sr(r);setTimeout(()=>{if(r.state==='recording')r.stop()},7000);
    }catch{se('אין גישה למיקרופון. אפשר לאשר אותו בהגדרות הדפדפן, או פשוט לומר בקול ולהמשיך.')}
  };
  async function both(){await play(ex.a);if(gone.current)return;me.current=new Audio(mine);me.current.play().catch(()=>{})}
  return <><Said sm he={ex.he} k={ex.a} open={FRESH.has(ex.a)}/><h2>עכשיו בקול שלך</h2><p>{ex.g}</p>
    <div className="rec">{rec?<button className="mic on" onClick={()=>rec.stop()}><Icon n="stop"/>סיום הקלטה</button>:<button className="mic" onClick={start}><Icon n="mic"/>{mine?'להקליט שוב':'להקליט אותי'}</button>}
      {mine&&!rec&&<button className="mic" onClick={both}><Icon n="sound"/>להשוות</button>}</div>
    <p className="hint" role="status">{err||(mine?'קודם המקור, ואז ההקלטה שלך. ההקלטה נשארת במכשיר ונמחקת מיד.':'')}</p>
    <div className="foot two"><button className="link" onClick={()=>onDone(true,[],SKIP)}>לא עכשיו</button><button className="go" onClick={()=>onDone(true,ex.ids.map(id=>({id,ok:true})))}>אמרתי</button></div></>;
}
/** A new letter: how it looks alone, how it joins, and one word that is already known by ear. */
function NewLetter({ex,onDone}:P&{ex:Extract<Ex,{k:'letter'}>}){
  const l=letter(ex.c),v=useContext(Female)?1:0,x=ex.w?.forms[0],row=shapes(l);
  return <><Bubble k={x?.a[v]??''}><p className="arb big" lang="ar">{l.c}</p></Bubble><h2 className="kind">אות חדשה</h2><p className="gloss">{l.he}</p><p>{l.tip}</p>
    {row.length>1&&<div className="shapes">{row.map(([t,c])=><div key={t}><b className="arb" lang="ar">{c}</b><span>{t}</span></div>)}</div>}
    {x&&<div className="also"><button type="button" className="mini" aria-label="להשמיע" onClick={()=>play(x.a[v])}><Icon n="sound"/></button><b className="arb" lang="ar">{x.ar}</b><span>{x.he}, {x.g}</span></div>}
    <div className="foot"><button className="go" onClick={()=>onDone(true,[])}>המשך</button></div></>;
}
function Glyph({ex,onDone,locked}:P&{ex:Extract<Ex,{k:'glyph'}>}){
  const [p,sp]=useState<string|null>(null),l=letter(ex.c);
  return <><Bubble k=""><p className="arb big" lang="ar">{l.c}</p></Bubble><h2>איזו אות זו?</h2>
    <Opts two locked={locked} right={ex.c} pick={p} o={ex.opts.map(c=>({k:c,t:letter(c).he}))} on={c=>{sp(c);onDone(c===ex.c,[{id:'abc:'+ex.c,ok:c===ex.c}],`${l.c} = ${l.he}`,`בחרת: ${c} = ${letter(c).he}`)}}/></>;
}
/** A known word in script. Read: what does it say. Spell: which of them was heard. */
function Script({ex,onDone,locked}:P&{ex:Extract<Ex,{k:'read'|'spell'}>}){
  const [p,sp]=useState<string|null>(null),f=ex.w.forms[0],v=useVoice(ex),read=ex.k==='read';
  const on=(k:string)=>{const ok=k===ex.w.id,c=ex.opts.find(o=>o.id===k)!.forms[0];sp(k);if(read)play(f.a[v]);onDone(ok,[...ex.cs.map(c=>({id:'abc:'+c,ok})),...(ok?[{id:ex.w.id,ok}]:[])],`${f.ar} = ${f.he}, ${f.g}`,`בחרת: ${c.ar} = ${c.he}, ${c.g}`)};
  return <><Bubble k={f.a[v]}>{(read||locked)&&<p className="arb" lang="ar">{f.ar}</p>}{(!read||locked)&&<Sound k={f.a[v]} auto={!read}/>}</Bubble><h2>{read?'מה כתוב כאן?':'איך כותבים את זה?'}</h2>
    <Opts two ar={!read} locked={locked} right={ex.w.id} pick={p} o={ex.opts.map(o=>({k:o.id,t:read?o.forms[0].g:o.forms[0].ar}))} on={on}/></>;
}
const View=(p:P)=>{const {ex}=p;switch(ex.k){case'intro':return <Intro {...p} ex={ex}/>;case'accent':return <Accent {...p} ex={ex}/>;case'hear':case'pick':return <Choice {...p} ex={ex}/>;case'match':return <Match {...p} ex={ex}/>;case'means':return <Means {...p} ex={ex}/>;case'build':return <Build {...p} ex={ex}/>;case'catch':return <Catch {...p} ex={ex}/>;case'speak':return <Speak {...p} ex={ex}/>;case'letter':return <NewLetter {...p} ex={ex}/>;case'glyph':return <Glyph {...p} ex={ex}/>;case'read':case'spell':return <Script {...p} ex={ex}/>}};

const name=(e:Ex)=>e.k+('alt' in e&&e.alt?'q':'')+('c' in e?e.c:'w' in e?e.w.id:e.k==='means'||e.k==='build'||e.k==='catch'?e.s.a:'');
/** A lesson left in the middle waits where it stopped. */
const MID='elkhat-mid',V=WORDS.size+2e3;   // changes when the shape of an exercise does
type Mid={v:number;base:number;id:string;at:number;queue:Ex[];i:number;run:number;won:number;log:Result[];first:boolean[];tries:[string,number][]};
const half=(id?:string):Mid|null=>{try{const m=JSON.parse(localStorage.getItem(MID)||'null') as Mid|null;return id&&m&&m.v===V&&m.id===id&&Date.now()-m.at<864e5?m:null}catch{return null}};
const drop=()=>{try{localStorage.removeItem(MID)}catch{/* private mode */}};
export function Lesson({id,plan:fresh,title,onExit,onFinish,once,unit}:{id?:string;unit?:string;plan:Ex[];title:string;onExit:()=>void;onFinish:(r:Result[],right:number,total:number,first:boolean[],xp:number)=>void;once?:boolean}){
  const [mid]=useState(()=>half(id)),base=useRef(mid?.base??fresh.length),[queue,sq]=useState(mid?.queue??fresh),[i,si]=useState(mid?.i??0),[fb,sf]=useState<null|{ok:boolean;a?:string;why?:string;back?:boolean}>(null);
  const log=useRef<Result[]>(mid?.log??[]),first=useRef<boolean[]>(mid?.first??[]),over=useRef(false),busy=useRef(false),won=useRef(mid?.won??0),[got,setGot]=useState({t:mid?.won??0,g:0}),beat=useRef({at:mid?.i??0,n:Math.floor(Math.random()*3)}),tries=useRef(new Map<string,number>(mid?.tries)),ex=queue[i];
  const [slot,setSlot]=useState<HTMLElement|null>(null),[run,setRun]=useState(mid?.run??0),[move,setMove]=useState(''),playing=usePlaying();
  // looking back at the words already shown; the exercise waits underneath, exactly as it was left
  const [ago,setAgo]=useState(0),[slot2,setSlot2]=useState<HTMLElement|null>(null),seen=queue.slice(0,i).flatMap(x=>x.k==='intro'?[x]:[]),old=ago?seen.at(-ago):undefined;
  // in a review or a level check, each word is said by the passenger it was learned from
  const uid=unit??UNIT_OF.get('w' in ex&&ex.w?ex.w.id:'ps' in ex?ex.ps[0].w.id:'')??'basics',who=PEOPLE[uid];
  const part=(i+(fb?.ok?1:0))/queue.length;
  const flip=(k:string)=>setMove(m=>k+(m.endsWith('2')?'1':'2'));
  useEffect(()=>()=>stop(),[]);
  useEffect(()=>{if(id&&i)try{localStorage.setItem(MID,JSON.stringify({v:V,base:base.current,id,at:Date.now(),queue,i,run,won:won.current,log:log.current,first:first.current,tries:[...tries.current]} satisfies Mid))}catch{/* private mode */}},[i]);
  // one word, answered right: nothing to read, so the lesson moves on by itself
  const auto=!!fb?.ok&&(ex.k==='hear'&&!ex.alt||ex.k==='pick'||ex.k==='glyph'||ex.k==='match')&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
  useEffect(()=>{if(!auto||ago)return;const t=setTimeout(()=>next(),1500);return()=>clearTimeout(t)},[auto,i,ago]);
  // on a computer: 1, 2, 3 choose an answer
  useEffect(()=>{const f=(e:KeyboardEvent)=>{if(e.key>='1'&&e.key<='9'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!document.querySelector('.ex.old'))document.querySelectorAll<HTMLButtonElement>('.ex .opts button,.ex .tiles button')[+e.key-1]?.click()};addEventListener('keydown',f);return()=>removeEventListener('keydown',f)},[]);
  const next=(rq=queue)=>{if(over.current)return;if(i+1>=rq.length){over.current=true;drop();const f=first.current;onFinish(log.current,f.filter(Boolean).length,f.length,f,won.current)}else{
    if(busy.current)return;
    const step=()=>{busy.current=false;sf(null);si(i+1);window.scrollTo(0,0)},s=once?null:between(rq);
    if(s){busy.current=true;slide(s,step)}else step();
  }};
  // every few exercises a slide breaks the rhythm, never the same kind twice in a row
  const between=(rq:Ex[]):Slide|null=>{
    if(!fb?.ok)return null; // never interrupt right after a mistake
    const b=beat.current,since=i+1-b.at,left=rq.length-i-1,streaky=!!fb?.ok&&(run===5||run===10);if(left<2||since<4&&!streaky)return null;
    b.at=i+1;
    if(streaky)return {k:'run',n:run};
    return {k:'who',unit:uid,line:left<=5?LINES[3]:LINES[b.n++%3]};
  };
  const done=(ok:boolean,r:Result[],a?:string,why?:string)=>{
    log.current.push(...r);
    const scored=ex.k!=='intro'&&ex.k!=='letter'&&ex.k!=='accent'&&ex.k!=='speak';
    if(scored&&i<base.current)first.current.push(ok);
    if(scored&&!once){if(ok){const g=answerXp(run+1);won.current+=g;setGot({t:won.current,g});fx.good(run);setRun(run+1);flip('hop')}else{fx.bad();setRun(0);flip('bump')}}else if(ex.k==='speak'&&r.length)fx.good(2);
    let rq=queue;
    if(a===SKIP){rq=queue.filter((x,j)=>j<=i||x.k!=='speak');base.current-=queue.slice(i+1,base.current).filter(x=>x.k==='speak').length;sq(rq)}
    // a miss comes back at the end, with fresh options; no hearts to lose
    if(!ok&&!once&&(tries.current.get(name(ex))??0)<2){tries.current.set(name(ex),(tries.current.get(name(ex))??0)+1);rq=[...queue,ex.k==='hear'||ex.k==='pick'?{...q(ex.k,ex.w,ex.opts,ex.alt),s:ex.s} as Ex:ex];sq(rq)}
    if(scored&&!once)sf({ok,a,why:ok&&ex.k!=='build'?undefined:why,back:rq!==queue});else if(once&&i%2&&first.current.slice(-2).includes(false))next(queue.slice(0,i+1));else next(rq);
  };
  return <Slot value={slot}><Female value={who.f}><main className={'lesson '+move+' x-'+(old?'intro':ex.k)}><header><button className="x" aria-label="יציאה מהשיעור" onClick={onExit}><Icon n="x"/></button>{seen.length>0&&<button className="x prev" aria-label="למילה הקודמת" disabled={ago>=seen.length} onClick={()=>{stop();setAgo(ago+1);window.scrollTo(0,0)}}><Icon n="back"/></button>}<div className="bar" role="progressbar" aria-label={title} aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={i}><i style={{width:`${part*100}%`}}/></div>{!once&&<b className="run" aria-label={`${got.t} נקודות`}><Badge n="bolt"/><span key={got.t}>{got.t}</span>{got.g>0&&<i key={'g'+got.t} dir="ltr" aria-hidden="true">+{got.g}</i>}</b>}</header>
    <Stage p={who} id={uid} talk={!!playing&&VOICE.get(playing)===(who.f?'f':'m')}><div className="slot" ref={setSlot} key={i} hidden={!!old}/>{old&&<div className="slot" ref={setSlot2} key="old"/>}</Stage>
    {old&&<Slot value={slot2}><section key={'old'+ago} className="ex old"><Intro ex={old} locked={false} go={ex.k==='intro'?'חזרה למילה החדשה':'חזרה לתרגיל'} onDone={()=>{stop();setAgo(0)}}/></section></Slot>}
    <section key={i} className="ex" hidden={!!old}><View ex={ex} onDone={done} locked={!!fb} check={once}/></section>
    {fb&&!old&&<div className={'fb '+(fb.ok?'good':'bad')} role="status"><div><b>{fb.ok?right(run,i):'התשובה הנכונה:'}</b>{fb.ok&&fb.why&&<p className="why">{fb.why}</p>}{fb.a&&<p>{fb.a}</p>}{!fb.ok&&fb.why&&<p className="why">{fb.why}</p>}</div><button className={'go'+(auto?' auto':'')} autoFocus onClick={()=>next()}>המשך</button></div>}</main></Female></Slot>;
}
