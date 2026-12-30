import {useEffect,useMemo,useRef,useState} from 'react';
import {play,noise,stop,url} from './audio.ts';
import {text,type Item} from './content.ts';
import {q,shuffle,type Ex} from './exercises.ts';
import {Icon} from './Icon.tsx';
export type Result={id:string;ok:boolean};
type P={ex:Ex;onDone:(ok:boolean,r:Result[],answer?:string)=>void;locked:boolean};
const vo=()=>Math.random()<.5?0:1;
export function Sound({k,big,auto}:{k:string;big?:boolean;auto?:boolean}){
  useEffect(()=>{if(auto)play(k)},[k,auto]);
  return <div className={'sound'+(big?' big':'')}><button type="button" className="play" aria-label="להשמיע" onClick={()=>play(k)}><Icon n="sound"/></button>
    <button type="button" className="slow" onClick={()=>play(k,.7)}>לאט</button></div>;
}
const Opts=({o,pick,right,on,locked}:{o:{k:string;t:string}[];pick:string|null;right:string;on:(k:string)=>void;locked:boolean})=>
  <div className="opts">{o.map(x=><button type="button" key={x.k} disabled={locked} aria-pressed={pick===x.k} className={locked?(x.k===right?'good':x.k===pick?'bad':''):''} onClick={()=>on(x.k)}>{x.t}</button>)}</div>;

function Intro({ex,onDone}:P&{ex:Extract<Ex,{k:'intro'}>}){
  const {w}=ex;
  return <><h2>מילה חדשה</h2><div className="intro">{w.forms.slice(0,2).map((f,i)=><div key={f.he}><p className="ar">{f.he}</p><p className="mean">{f.g}</p><Sound k={f.a[(i+1)%2]} auto={i===0} big={i===0}/></div>)}</div>
    {w.note&&<p className="note">{w.note}</p>}<div className="foot"><button className="go" onClick={()=>onDone(true,[])}>המשך</button></div></>;
}
function Choice({ex,onDone,locked}:P&{ex:Extract<Ex,{k:'hear'|'pick'}>}){
  const [p,sp]=useState<string|null>(null),f=ex.w.forms[0],v=useMemo(vo,[ex]);
  const hear=ex.k==='hear';
  return <><h2>{hear?'מה שמעת?':`איך אומרים "${f.g}"?`}</h2>{hear&&<Sound k={f.a[v]} big auto/>}
    <Opts locked={locked} right={ex.w.id} pick={p} o={ex.opts.map(o=>({k:o.id,t:hear?o.forms[0].g:o.forms[0].he}))} on={k=>{sp(k);if(!hear)play(ex.opts.find(o=>o.id===k)!.forms[0].a[v])}}/>
    {!locked&&<div className="foot"><button className="go" disabled={!p} onClick={()=>onDone(p===ex.w.id,[{id:ex.w.id,ok:p===ex.w.id}],`${f.he} = ${f.g}`)}>בדיקה</button></div>}</>;
}
function Match({ex,onDone,locked}:P&{ex:Extract<Ex,{k:'match'}>}){
  const [a,sa]=useState<Item|null>(null),[done,sd]=useState<string[]>([]),[bad,sb]=useState<string|null>(null),miss=useRef(new Set<string>());
  const right=useMemo(()=>shuffle(ex.ws),[ex]);
  const hit=(w:Item)=>{if(!a)return;if(w.id===a.id){const d=[...done,w.id];sd(d);sa(null);if(d.length===ex.ws.length)onDone(true,ex.ws.map(x=>({id:x.id,ok:!miss.current.has(x.id)})))}else{miss.current.add(a.id);sb(w.id);setTimeout(()=>sb(null),450)}};
  return <><h2>להתאים כל צליל לפירוש</h2><p className="hint">קודם לוחצים על רמקול, ואז על הפירוש.</p><div className="match"><div>{ex.ws.map((w,i)=><button key={w.id} disabled={locked||done.includes(w.id)} aria-pressed={a?.id===w.id} aria-label={`צליל ${i+1}`} onClick={()=>{sa(w);play(w.forms[0].a[0])}}><Icon n="sound"/>{done.includes(w.id)&&<span className="ar">{w.forms[0].he}</span>}</button>)}</div>
    <div>{right.map(w=><button key={w.id} disabled={locked||done.includes(w.id)||!a} className={bad===w.id?'bad':''} onClick={()=>hit(w)}>{w.forms[0].g}</button>)}</div></div></>;
}
function Means({ex,onDone,locked}:P&{ex:Extract<Ex,{k:'means'}>}){
  const [p,sp]=useState<string|null>(null),[show,ss]=useState(false);
  const ids=ex.s.t.flatMap(t=>t.w?[t.w]:[]);
  return <><h2>מה אמרו כאן?</h2><Sound k={ex.s.a} big auto/>{show||locked?<p className="ar sm">{text(ex.s.t)}</p>:<button className="link" onClick={()=>ss(true)}>להציג את המילים</button>}
    <Opts locked={locked} right={ex.s.g} pick={p} o={ex.opts.map(o=>({k:o,t:o}))} on={sp}/>
    {!locked&&<div className="foot"><button className="go" disabled={!p} onClick={()=>onDone(p===ex.s.g,p===ex.s.g?ids.map(id=>({id,ok:true})):[],`${text(ex.s.t)} = ${ex.s.g}`)}>בדיקה</button></div>}</>;
}
function Build({ex,onDone,locked}:P&{ex:Extract<Ex,{k:'build'}>}){
  const [o,so]=useState<number[]>([]);
  const ok=o.map(i=>ex.tiles[i].he).join('|')===ex.s.t.map(t=>t.he).join('|');
  return <><h2>להרכיב: "{ex.s.g}"</h2><Sound k={ex.s.a}/><div className={'line'+(locked?(ok?' good':' bad'):'')}>{o.map(i=><button key={i} disabled={locked} onClick={()=>so(o.filter(x=>x!==i))}>{ex.tiles[i].he}</button>)}</div>
    <div className="tiles">{ex.tiles.map(t=><button key={t.id} disabled={locked||o.includes(t.id)} className={o.includes(t.id)?'used':''} onClick={()=>so([...o,t.id])}>{t.he}</button>)}</div>
    {!locked&&<div className="foot"><button className="go" disabled={!o.length} onClick={()=>onDone(ok,ex.s.t.flatMap(t=>t.w&&ok?[{id:t.w,ok}]:[]),`${text(ex.s.t)} = ${ex.s.g}`)}>בדיקה</button></div>}</>;
}
function Catch({ex,onDone,locked}:P&{ex:Extract<Ex,{k:'catch'}>}){
  const [p,sp]=useState<string[]>([]);
  useEffect(()=>{noise(true);const t=setTimeout(()=>play(ex.s.a),900);return()=>{clearTimeout(t);noise(false)}},[ex]);
  useEffect(()=>{if(locked)noise(false)},[locked]);
  const ok=p.length===ex.ans.length&&p.every(x=>ex.ans.includes(x));
  return <><h2>מהרעש של האוטובוס: אילו מילים נשמעו?</h2><p className="hint">{ex.ans.length===1?'מילה אחת':`${ex.ans.length} מילים`}. לא צריך להבין הכול.</p><Sound k={ex.s.a} big/>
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
  return <><h2>עכשיו בקול שלך</h2><p className="ar">{ex.he}</p><p className="mean">{ex.g}</p><Sound k={ex.a} big auto/>
    <div className="rec">{rec?<button className="mic on" onClick={()=>rec.stop()}><Icon n="stop"/>סיום הקלטה</button>:<button className="mic" onClick={start}><Icon n="mic"/>{mine?'להקליט שוב':'להקליט אותי'}</button>}
      {mine&&!rec&&<button className="mic" onClick={both}><Icon n="sound"/>להשוות</button>}</div>
    <p className="hint" role="status">{err||(mine?'קודם המקור, ואז ההקלטה שלך. ההקלטה נשארת במכשיר ונמחקת מיד.':'')}</p>
    <div className="foot two"><button className="ghost" onClick={()=>onDone(true,[])}>אי אפשר לדבר עכשיו</button><button className="go" onClick={()=>onDone(true,ex.ids.map(id=>({id,ok:true})))}>אמרתי</button></div></>;
}
const View=(p:P)=>{const {ex}=p;switch(ex.k){case'intro':return <Intro {...p} ex={ex}/>;case'hear':case'pick':return <Choice {...p} ex={ex}/>;case'match':return <Match {...p} ex={ex}/>;case'means':return <Means {...p} ex={ex}/>;case'build':return <Build {...p} ex={ex}/>;case'catch':return <Catch {...p} ex={ex}/>;case'speak':return <Speak {...p} ex={ex}/>}};

const name=(e:Ex)=>e.k+('w' in e?e.w.id:'s' in e?e.s.a:'');
export function Lesson({plan,title,onExit,onFinish,once}:{plan:Ex[];title:string;onExit:()=>void;onFinish:(r:Result[],right:number,total:number,first:boolean[])=>void;once?:boolean}){
  const [queue,sq]=useState(plan),[i,si]=useState(0),[fb,sf]=useState<null|{ok:boolean;a?:string;back?:boolean}>(null);
  const log=useRef<Result[]>([]),first=useRef<boolean[]>([]),over=useRef(false),tries=useRef(new Map<string,number>()),ex=queue[i];
  useEffect(()=>()=>{stop();noise(false)},[]);
  const next=(rq=queue)=>{if(over.current)return;if(i+1>=rq.length){over.current=true;const f=first.current;onFinish(log.current,f.filter(Boolean).length,f.length,f)}else{sf(null);si(i+1);window.scrollTo(0,0)}};
  const done=(ok:boolean,r:Result[],a?:string)=>{
    log.current.push(...r);
    const scored=ex.k!=='intro'&&ex.k!=='speak';
    if(scored&&i<plan.length)first.current.push(ok);
    let rq=queue;
    // a miss comes back at the end, with fresh options; no hearts to lose
    if(!ok&&!once&&(tries.current.get(name(ex))??0)<2){tries.current.set(name(ex),(tries.current.get(name(ex))??0)+1);rq=[...queue,ex.k==='hear'||ex.k==='pick'?q(ex.k,ex.w,ex.opts):ex];sq(rq)}
    if(scored&&!once)sf({ok,a,back:rq!==queue});else if(once&&i%2&&first.current.slice(-2).includes(false))next(queue.slice(0,i+1));else next(rq);
  };
  return <main className="lesson"><header><button className="x" aria-label="יציאה מהשיעור" onClick={onExit}><Icon n="x"/></button><div className="bar" role="progressbar" aria-label={title} aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={i}><i style={{width:`${(i+(fb?.ok?1:0))/queue.length*100}%`}}/></div></header>
    <section key={i} className="ex"><View ex={ex} onDone={done} locked={!!fb}/></section>
    {fb&&<div className={'fb '+(fb.ok?'good':'bad')} role="status"><div><b>{fb.ok?'נכון':fb.back?'עוד לא. זה יחזור בסוף':'עוד לא. נפגוש את זה שוב בחזרות'}</b>{fb.a&&<p>{fb.a}</p>}</div><button className="go" autoFocus onClick={()=>next()}>המשך</button></div>}</main>;
}
export {url};
