import {createContext,useContext,useEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {play,noise,stop,url} from './audio.ts';
import {text,FIRST,SPOKEN,UNIT_OF,VOICE,type Item} from './content.ts';
import {PEOPLE} from './people.ts';
import {Stage,usePlaying} from './Face.tsx';
import * as fx from './fx.ts';
import {answerXp} from './state.ts';
import {slide,type Slide} from './Slides.tsx';
import {q,shuffle,type Ex} from './exercises.ts';
import {Icon} from './Icon.tsx';
export type Result={id:string;ok:boolean};
type P={ex:Ex;onDone:(ok:boolean,r:Result[],answer?:string)=>void;locked:boolean};
const Slot=createContext<HTMLElement|null>(null),Female=createContext(false);
/** Mostly the passenger's own voice; now and then the other side of the call, so the ear learns both. */
const useVoice=(ex:Ex)=>{const f=useContext(Female);return useMemo(()=>(Math.random()<.7?f:!f)?1:0,[ex,f])};
function Bubble({k,children}:{k:string;children:React.ReactNode}){
  const slot=useContext(Slot),f=useContext(Female),phone=VOICE.get(k)!==(f?'f':'m');
  return slot&&createPortal(<div className={'say'+(phone?' phone':'')}>{phone&&<small><Icon n="phone"/>מהצד השני של הטלפון</small>}{children}</div>,slot);
}
const Murmur=()=><span className="murmur" aria-hidden="true">{[5,9,14,8,16,11,6,13,9,5].map((h,i)=><i key={i} style={{height:h*1.7,animationDelay:i*.07+'s'}}/>)}</span>;
export function Sound({k,big,auto}:{k:string;big?:boolean;auto?:boolean}){
  useEffect(()=>{if(auto)play(k)},[k,auto]);
  return <div className={'sound'+(big?' big':'')}><button type="button" className="play" aria-label="להשמיע" onClick={()=>play(k)}><Icon n="sound"/></button>
    <button type="button" className="slow" onClick={()=>play(k,.85)}>לאט</button></div>;
}
const Opts=({o,pick,right,on,locked,two}:{two?:boolean;o:{k:string;t:string}[];pick:string|null;right:string;on:(k:string)=>void;locked:boolean})=>
  <div className={"opts"+(two?" two":"")}>{o.map(x=><button type="button" key={x.k} disabled={locked} aria-pressed={pick===x.k} className={locked?(x.k===right?'good':x.k===pick?'bad':''):''} onClick={()=>on(x.k)}>{x.t}</button>)}</div>;

function Intro({ex,onDone}:P&{ex:Extract<Ex,{k:'intro'}>}){
  const {w}=ex,f=useContext(Female),[x,y]=w.forms,k=x.a[f?1:0];
  return <><Bubble k={k}><p className="ar">{x.he}</p><Sound k={k} auto/></Bubble><h2>מילה חדשה</h2><p className="gloss">{x.g}</p>
    {y&&<div className="also"><button type="button" className="mini" aria-label="להשמיע" onClick={()=>play(y.a[f?0:1])}><Icon n="sound"/></button><b className="ar sm">{y.he}</b><span>{y.g}</span></div>}
    {w.q&&<div className="also"><button type="button" className="mini" aria-label="להשמיע במבטא של הכפר" onClick={()=>play(w.q!.a[f?1:0])}><Icon n="sound"/></button><b className="ar sm">{w.q.he}</b><span>כך בחלק מהכפרים</span></div>}
    {w.note&&<p className="note">{w.note}</p>}<div className="foot"><button className="go" onClick={()=>onDone(true,[])}>המשך</button></div></>;
}
/** One word, three accents. The qaf is the first thing that changes from place to place. */
function Accent({ex,onDone}:P&{ex:Extract<Ex,{k:'accent'}>}){
  const {w}=ex,f=useContext(Female)?1:0,city=w.forms.at(-1)!,rows=[['בעיר','נעלמת',FIRST.he,FIRST.a],['בחלק מהכפרים, ואצל דרוזים','נשארת ק\'',FIRST.q,FIRST.qa],['אצל בדואים','הופכת לג\' קשה, כמו ב"גמל"',FIRST.b,FIRST.ba]];
  return <><Bubble k={city.a[f]}><p className="ar">{city.he}</p><Sound k={city.a[f]} auto/></Bubble><h2>לאן נעלמה הק'?</h2><p>אותה מילה נשמעת אחרת ממקום למקום. ככה שואלים "מה הוא אמר?":</p>
    <ul className="accents">{rows.map(([where,how,he,a])=><li key={where}>{a?<button type="button" className="mini" aria-label={`להשמיע: ${where}`} onClick={()=>play(a)}><Icon n="sound"/></button>:<i/>}<div><b className="ar sm">{he}</b><span>{where}: {how}</span></div></li>)}</ul>
    <p className="note">כאן לומדים את הניב של העיר. מי שאומר ק' או ג' אומר בדיוק את אותו הדבר.</p><div className="foot"><button className="go" onClick={()=>onDone(true,[])}>הבנתי</button></div></>;
}
function Choice({ex,onDone,locked}:P&{ex:Extract<Ex,{k:'hear'|'pick'}>}){
  const [p,sp]=useState<string|null>(null),f=ex.alt&&ex.w.q?{...ex.w.forms[0],...ex.w.q}:ex.w.forms[0],v=useVoice(ex),hear=ex.k==='hear';
  const on=(k:string)=>{sp(k);if(!hear)play(ex.opts.find(o=>o.id===k)!.forms[0].a[v]);onDone(k===ex.w.id,[{id:ex.w.id,ok:k===ex.w.id}],`${f.he} = ${f.g}${ex.alt?`. בעיר: ${ex.w.forms[0].he}`:''}`)};
  return <>{hear&&<Bubble k={f.a[v]}>{locked?<p className="ar">{f.he}</p>:<Murmur/>}<Sound k={f.a[v]} auto/></Bubble>}<h2>{ex.alt?'והפעם במבטא של הכפר. מה שמעת?':hear?'מה שמעת?':`איך אומרים "${f.g}"?`}</h2>
    <Opts two locked={locked} right={ex.w.id} pick={p} o={ex.opts.map(o=>({k:o.id,t:hear?o.forms[0].g:o.forms[0].he}))} on={on}/></>;
}
/** Pairs can start from either side. Every tap answers back: chosen, a pair, or not a pair. */
function Match({ex,onDone,locked}:P&{ex:Extract<Ex,{k:'match'}>}){
  const [sel,ss]=useState<{side:0|1;w:Item}|null>(null),[done,sd]=useState<string[]>([]),[bad,sb]=useState<[string,string]|null>(null),miss=useRef(new Set<string>());
  const right=useMemo(()=>shuffle(ex.ws),[ex]),last=ex.ws.find(w=>w.id===done.at(-1));
  const tap=(side:0|1,w:Item)=>{
    if(bad)return;if(side===0)play(w.forms[0].a[0]);
    if(!sel||sel.side===side){ss(sel?.w.id===w.id&&side===1?null:{side,w});return}
    const [snd,mean]=side===0?[w,sel.w]:[sel.w,w];ss(null);
    if(snd.id===mean.id){const d=[...done,w.id];sd(d);if(d.length<ex.ws.length)fx.good(d.length-1);else onDone(true,ex.ws.map(x=>({id:x.id,ok:!miss.current.has(x.id)})))}
    else{miss.current.add(snd.id);fx.bad();sb([snd.id,mean.id]);setTimeout(()=>sb(null),650)}
  };
  const cls=(side:0|1,w:Item)=>done.includes(w.id)?'paired':bad?.[side]===w.id?'bad':'';
  const say=bad?'זה לא זוג. אפשר לנסות שוב.':sel?(sel.side===0?'נבחר צליל. מה הפירוש שלו?':`נבחר: ${sel.w.forms[0].g}. איזה צליל זה?`):last?`נכון: ${last.forms[0].he} = ${last.forms[0].g}`:'בוחרים צליל, ואז את הפירוש שלו.';
  const btn=(side:0|1,w:Item,label:string|undefined,body:React.ReactNode)=><button key={w.id} disabled={locked||done.includes(w.id)} aria-pressed={sel?.side===side&&sel.w.id===w.id} className={cls(side,w)} aria-label={label} onClick={()=>tap(side,w)}>{body}</button>;
  return <><h2>להתאים כל צליל לפירוש</h2><p className={'told'+(bad?' no':!sel&&last?' yes':'')} role="status">{!bad&&!sel&&last&&<Icon n="check"/>}<span>{say}</span></p><div className="match"><div>{ex.ws.map((w,i)=>btn(0,w,done.includes(w.id)?`${w.forms[0].he}, הותאם`:`צליל ${i+1}`,done.includes(w.id)?<><Icon n="check"/><span className="ar">{w.forms[0].he}</span></>:<Icon n="sound"/>))}</div>
    <div>{right.map(w=>btn(1,w,undefined,<>{done.includes(w.id)&&<Icon n="check"/>}{w.forms[0].g}</>))}</div></div></>;
}
function Means({ex,onDone,locked}:P&{ex:Extract<Ex,{k:'means'}>}){
  const [p,sp]=useState<string|null>(null),[show,ss]=useState(false);
  const ids=ex.s.t.flatMap(t=>t.w?[t.w]:[]);
  const on=(g:string)=>{sp(g);onDone(g===ex.s.g,g===ex.s.g?ids.map(id=>({id,ok:true})):[],`${text(ex.s.t)} = ${ex.s.g}`)};
  return <><Bubble k={ex.s.a}>{show||locked?<p className="ar sm">{text(ex.s.t)}</p>:<button className="link" onClick={()=>ss(true)}><Murmur/>להציג את המילים</button>}<Sound k={ex.s.a} auto/></Bubble><h2>מה אמרו כאן?</h2>
    <Opts locked={locked} right={ex.s.g} pick={p} o={ex.opts.map(o=>({k:o,t:o}))} on={on}/></>;
}
function Build({ex,onDone,locked}:P&{ex:Extract<Ex,{k:'build'}>}){
  const [o,so]=useState<number[]>([]);
  const ok=o.map(i=>ex.tiles[i].he).join('|')===ex.s.t.map(t=>t.he).join('|');
  return <><Bubble k={ex.s.a}><Murmur/><Sound k={ex.s.a}/></Bubble><h2>להרכיב: "{ex.s.g}"</h2><div className={'line'+(locked?(ok?' good':' bad'):'')}>{o.map(i=><button key={i} disabled={locked} onClick={()=>so(o.filter(x=>x!==i))}>{ex.tiles[i].he}</button>)}</div>
    <div className="tiles">{ex.tiles.map(t=><button key={t.id} disabled={locked||o.includes(t.id)} className={o.includes(t.id)?'used':''} onClick={()=>{so([...o,t.id]);const a=SPOKEN.get(t.he);if(a)play(a[ex.s.v==='f'?1:0])}}>{t.he}</button>)}</div>
    {!locked&&<div className="foot"><button className="go" disabled={!o.length} onClick={()=>onDone(ok,ex.s.t.flatMap(t=>t.w&&ok?[{id:t.w,ok}]:[]),`${text(ex.s.t)} = ${ex.s.g}`)}>בדיקה</button></div>}</>;
}
function Catch({ex,onDone,locked}:P&{ex:Extract<Ex,{k:'catch'}>}){
  const [p,sp]=useState<string[]>([]);
  useEffect(()=>{noise(true);const t=setTimeout(()=>play(ex.s.a),900);return()=>{clearTimeout(t);noise(false)}},[ex]);
  useEffect(()=>{if(locked)noise(false)},[locked]);
  const ok=p.length===ex.ans.length&&p.every(x=>ex.ans.includes(x));
  return <><h2>מהרעש של האוטובוס: אילו מילים נשמעו?</h2><p className="hint">{ex.ans.length===1?'מילה אחת':`${ex.ans.length} מילים`}. לא צריך להבין הכול.</p><Bubble k={ex.s.a}>{locked?<p className="ar sm">{text(ex.s.t)}</p>:<Murmur/>}<Sound k={ex.s.a}/></Bubble>
    <div className="opts chips">{ex.opts.map(x=><button key={x.id} disabled={locked} aria-pressed={p.includes(x.id)} className={locked?(ex.ans.includes(x.id)?'good':p.includes(x.id)?'bad':''):''} onClick={()=>sp(p.includes(x.id)?p.filter(y=>y!==x.id):[...p,x.id])}>{x.g}</button>)}</div>
    {!locked&&<div className="foot"><button className="go" disabled={!p.length} onClick={()=>onDone(ok,ex.ans.map(id=>({id,ok:p.includes(id)})),`${text(ex.s.t)} = ${ex.s.g}`)}>בדיקה</button></div>}</>;
}
function Speak({ex,onDone}:P&{ex:Extract<Ex,{k:'speak'}>}){
  const [rec,sr]=useState<MediaRecorder|null>(null),[mine,sm]=useState(''),[err,se]=useState('');
  const live=useRef<MediaStream|null>(null),me=useRef<HTMLAudioElement|null>(null),gone=useRef(false);
  useEffect(()=>{gone.current=false;return()=>{gone.current=true;live.current?.getTracks().forEach(t=>t.stop());me.current?.pause()}},[]);
  useEffect(()=>()=>{if(mine)URL.revokeObjectURL(mine)},[mine]);
  const start=async()=>{
    se('');stop();
    try{
      const s=await navigator.mediaDevices.getUserMedia({audio:true});if(gone.current){s.getTracks().forEach(t=>t.stop());return}
      live.current=s;const r=new MediaRecorder(s),b:Blob[]=[];r.ondataavailable=e=>b.push(e.data);
      r.onstop=()=>{s.getTracks().forEach(t=>t.stop());if(gone.current)return;sr(null);sm(URL.createObjectURL(new Blob(b,{type:r.mimeType})))};
      r.start();sr(r);setTimeout(()=>{if(r.state==='recording')r.stop()},7000);
    }catch{se('אין גישה למיקרופון. אפשר לאשר אותו בהגדרות הדפדפן, או פשוט לומר בקול ולהמשיך.')}
  };
  const both=async()=>{await play(ex.a);if(gone.current)return;me.current=new Audio(mine);me.current.play().catch(()=>{})};
  return <><Bubble k={ex.a}><p className="ar sm">{ex.he}</p><Sound k={ex.a} auto/></Bubble><h2>עכשיו בקול שלך</h2><p className="gloss">{ex.g}</p>
    <div className="rec">{rec?<button className="mic on" onClick={()=>rec.stop()}><Icon n="stop"/>סיום הקלטה</button>:<button className="mic" onClick={start}><Icon n="mic"/>{mine?'להקליט שוב':'להקליט אותי'}</button>}
      {mine&&!rec&&<button className="mic" onClick={both}><Icon n="sound"/>להשוות</button>}</div>
    <p className="hint" role="status">{err||(mine?'קודם המקור, ואז ההקלטה שלך. ההקלטה נשארת במכשיר ונמחקת מיד.':'')}</p>
    <div className="foot two"><button className="ghost" onClick={()=>onDone(true,[])}>אי אפשר לדבר עכשיו</button><button className="go" onClick={()=>onDone(true,ex.ids.map(id=>({id,ok:true})))}>אמרתי</button></div></>;
}
const View=(p:P)=>{const {ex}=p;switch(ex.k){case'intro':return <Intro {...p} ex={ex}/>;case'accent':return <Accent {...p} ex={ex}/>;case'hear':case'pick':return <Choice {...p} ex={ex}/>;case'match':return <Match {...p} ex={ex}/>;case'means':return <Means {...p} ex={ex}/>;case'build':return <Build {...p} ex={ex}/>;case'catch':return <Catch {...p} ex={ex}/>;case'speak':return <Speak {...p} ex={ex}/>}};

const name=(e:Ex)=>e.k+('alt' in e&&e.alt?'q':'')+('w' in e?e.w.id:'s' in e?e.s.a:'');
export function Lesson({plan,title,onExit,onFinish,once,unit,near=()=>0}:{unit?:string;near?:(part:number)=>number;plan:Ex[];title:string;onExit:()=>void;onFinish:(r:Result[],right:number,total:number,first:boolean[],xp:number)=>void;once?:boolean}){
  const [queue,sq]=useState(plan),[i,si]=useState(0),[fb,sf]=useState<null|{ok:boolean;a?:string;back?:boolean}>(null);
  const log=useRef<Result[]>([]),first=useRef<boolean[]>([]),over=useRef(false),busy=useRef(false),won=useRef(0),[got,setGot]=useState({t:0,g:0}),beat=useRef({at:0}),tries=useRef(new Map<string,number>()),ex=queue[i];
  const [slot,setSlot]=useState<HTMLElement|null>(null),[run,setRun]=useState(0),[move,setMove]=useState(''),playing=usePlaying();
  // in a review or a level check, each word is said by the passenger it was learned from
  const uid=unit??UNIT_OF.get('w' in ex?ex.w.id:'ws' in ex?ex.ws[0].id:'')??'basics',who=PEOPLE[uid];
  const part=(i+(fb?.ok?1:0))/queue.length;
  const flip=(k:string)=>setMove(m=>k+(m.endsWith('2')?'1':'2'));
  useEffect(()=>()=>{stop();noise(false)},[]);
  const next=(rq=queue)=>{if(over.current)return;if(i+1>=rq.length){over.current=true;const f=first.current;onFinish(log.current,f.filter(Boolean).length,f.length,f,won.current)}else{
    if(busy.current)return;
    const step=()=>{busy.current=false;sf(null);si(i+1);window.scrollTo(0,0)},s=once?null:between(rq);
    if(s){busy.current=true;slide(s,step)}else step();
  }};
  // every few exercises a slide breaks the rhythm, never the same kind twice in a row
  const between=(rq:Ex[]):Slide|null=>{
    if(!fb?.ok)return null; // never interrupt right after a mistake
    const b=beat.current,since=i+1-b.at,left=rq.length-i-1,streaky=!!fb?.ok&&(run===5||run===10);if(left<2||since<4&&!streaky)return null;
    b.at=i+1;const c=near(part);
    if(streaky)return {k:'run',n:run};
    return {k:'who',unit:uid,line:c>=.8?`עוד רגע מכירים את ${who.name}`:left<=5?'עוד קצת, כמעט הגענו':`כבר קצת מכירים את ${who.name}`};
  };
  const done=(ok:boolean,r:Result[],a?:string)=>{
    log.current.push(...r);
    const scored=ex.k!=='intro'&&ex.k!=='accent'&&ex.k!=='speak';
    if(scored&&i<plan.length)first.current.push(ok);
    if(scored&&!once){if(ok){const g=answerXp(run+1);won.current+=g;setGot({t:won.current,g});fx.good(run);setRun(run+1);flip('hop')}else{fx.bad();setRun(0);flip('bump')}}else if(ex.k==='speak'&&r.length)fx.good(2);
    let rq=queue;
    // a miss comes back at the end, with fresh options; no hearts to lose
    if(!ok&&!once&&(tries.current.get(name(ex))??0)<2){tries.current.set(name(ex),(tries.current.get(name(ex))??0)+1);rq=[...queue,ex.k==='hear'||ex.k==='pick'?q(ex.k,ex.w,ex.opts,ex.alt):ex];sq(rq)}
    if(scored&&!once)sf({ok,a,back:rq!==queue});else if(once&&i%2&&first.current.slice(-2).includes(false))next(queue.slice(0,i+1));else next(rq);
  };
  return <Slot value={slot}><Female value={who.f}><main className={'lesson '+move+' x-'+ex.k}><header><button className="x" aria-label="יציאה מהשיעור" onClick={onExit}><Icon n="x"/></button><div className="bar" role="progressbar" aria-label={title} aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={i}><i style={{width:`${part*100}%`}}/></div>{!once&&<b className="run"><span key={got.t}>{got.t}</span> XP{got.g>0&&<i key={'g'+got.t} dir="ltr" aria-hidden="true">+{got.g}</i>}</b>}</header>
    <Stage p={who} id={uid} talk={!!playing&&VOICE.get(playing)===(who.f?'f':'m')}><div className="slot" ref={setSlot} key={i}/></Stage>
    <section key={i} className="ex"><View ex={ex} onDone={done} locked={!!fb}/></section>
    {fb&&<div className={'fb '+(fb.ok?'good':'bad')} role="status"><div><b>{fb.ok?(run>=5?'איזו אוזן':run>=3?'רצף יפה':'נכון'):'התשובה הנכונה:'}</b>{fb.a&&<p>{fb.a}</p>}</div><button className="go" autoFocus onClick={()=>next()}>המשך</button></div>}</main></Female></Slot>;
}
