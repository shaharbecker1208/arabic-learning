import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {play} from './audio.ts';
import {FIRST,STOPS,UNITS,WORDS,half,type Unit} from './content.ts';
import {lesson,placement,review,type Ex} from './exercises.ts';
import {dayKey,dueWords,empty,GOAL,LESSON_XP,PERFECT_XP,grade,known,load,merge,save,streak,xp,type State} from './state.ts';
import {outside,ride,summed} from './ride.ts';
import {client,enabled,explain,push,type Session} from './sync.ts';
import {Lesson,type Result} from './Lesson.tsx';
import {Call,Heard,share} from './Call.tsx';
import {PEOPLE} from './people.ts';
import {Face,usePlaying,Outside} from './Face.tsx';
import {go,useHash} from './route.ts';
import * as fx from './fx.ts';
import {Slides,slide} from './Slides.tsx';
import {search} from './search.ts';
import {Icon} from './Icon.tsx';
/** Slides that open a lesson and close it. Everything else glides. */
const cover=(from:string,to:string,then:()=>void)=>{
  const [,a,b,c]=to.split('/'),u=UNITS.find(u=>u.id===b);
  if(a==='l'&&u&&+c<5){slide({k:'stop',over:`התחנה הבאה: ${STOPS[+c]}`,title:u.title},then);return true}
  if(a==='review-run'){slide({k:'stop',over:'התחנה הבאה',title:'חזרה'},then);return true}
  if(a==='done'&&/^\/(l|review-run)/.test(from)){slide({k:'bus',title:'הגענו!'},then);return true}
  return false;
};
const doneIn=(s:State,id:string)=>[0,1,2,3,4].filter(i=>s.done[`${id}-${i}`]).length;
const met=(s:State)=>UNITS.filter(u=>doneIn(s,u.id)===5).length;
const Mark=()=><span className="mark">שו קאל?</span>;

export const App=()=><><Main/><Slides/></>;
function Main(){
  const [s,set]=useState<State>(load),h=useHash(cover),[ses,ss]=useState<Session|null>(null),[sync,sy]=useState<'idle'|'busy'|'ok'|'err'>('idle'),[recover,srec]=useState(false);
  const [end,se]=useState<null|{xp:number;won:number;flawless:boolean;right:number;total:number;title:string;first:boolean;unit?:string;before:number}>(null),ref=useRef(s);
  ref.current=s;
  // the light outside follows the clock, also when the app was left open
  const [out,so]=useState(ride);
  useEffect(()=>{const f=()=>so(x=>{const n=ride();return n.part===x.part&&n.rain===x.rain?x:n}),t=setInterval(f,6e4);addEventListener('visibilitychange',f);return()=>{clearInterval(t);removeEventListener('visibilitychange',f)}},[]);
  useEffect(()=>{const d=document.documentElement.dataset;d.part=out.part;d.rain=out.rain?'1':'0'},[out]);
  useEffect(()=>save(s),[s]);
  useEffect(()=>{if(!enabled)return;let off=()=>{};let dead=false;
    client().then(c=>{if(dead)return;const {data}=c.auth.onAuthStateChange((e,x)=>{ss(x);if(e==='PASSWORD_RECOVERY'){srec(true);go('/me')}});off=()=>data.subscription.unsubscribe()}).catch(()=>{});
    return()=>{dead=true;off()}},[]);
  const uid=ses?.user.id;
  const pushNow=useCallback(async()=>{if(!uid)return;sy('busy');try{const m=await push(ref.current,uid);set(x=>merge(x,m));sy('ok')}catch{sy('err')}},[uid]);
  useEffect(()=>{pushNow()},[pushNow]);
  useEffect(()=>{const f=()=>{pushNow()};addEventListener('online',f);return()=>removeEventListener('online',f)},[pushNow]);
  const stamp=useRef(0);
  const update=(f:(x:State)=>State)=>{set(f);clearTimeout(stamp.current);stamp.current=window.setTimeout(pushNow,1200)};
  const finish=(id:string|null,title:string,r:Result[],right:number,total:number,won=right)=>{
    const flawless=total>0&&right===total,gain=LESSON_XP+won+(flawless?PERFECT_XP:0),d=dayKey(),was=!!s.days[d],unit=id?.slice(0,id.lastIndexOf('-')),before=unit?doneIn(s,unit):0;
    update(x=>{const words={...x.words};for(const y of r)words[y.id]=grade(words[y.id],y.ok); // in order: a miss that is then fixed ends as known, due soon

      return {...x,words,done:id?{...x.done,[id]:x.done[id]??Date.now()}:x.done,days:{...x.days,[d]:(x.days[d]||0)+gain}}});
    se({xp:gain,won,flawless,right,total,title,first:!was,unit,before});go('/done');
  };
  const [,a,b,c]=h.split('/');
  const plan=useMemo<Ex[]>(()=>{if(a==='l'){const u=UNITS.find(u=>u.id===b);return u&&+c<4?lesson(u,+c):[]}if(a==='review-run')return review([...new Set([...dueWords(ref.current),...Object.keys(ref.current.words).sort((x,y)=>ref.current.words[x].b-ref.current.words[y].b)])]);return[]},[h]);
  if(s.start===null)return <Start onDone={(n,ok)=>{update(x=>{const words={...x.words};UNITS.slice(0,n).forEach(u=>u.words.forEach(w=>{words[w.id]??={b:2,due:Date.now()+2*864e5,s:Date.now()}}));ok.forEach(id=>{words[id]=grade(words[id],true)});return {...x,start:n,words}});go('/')}} login={()=>{update(x=>({...x,start:0}));go('/me')}}/>;
  if(a==='l'){
    const u=UNITS.find(u=>u.id===b);
    const base=u?doneIn(s,u.id):0,near=(part:number)=>Math.min(1,(base+(s.done[`${b}-${c}`]?0:part))/5);
    if(u&&+c===4)return <Call key={h} u={u} s={s} onExit={()=>go('/')} onFinish={ok=>finish(`${b}-4`,u.call.title,ok?[...new Set(u.call.lines.flatMap(l=>l.t.flatMap(t=>t.w&&known(s,t.w)?[t.w]:[])))].map(id=>({id,ok:true})):[],ok?5:0,5)}/>;
    if(u&&plan.length)return <Lesson key={h} plan={plan} unit={u.id} near={near} title={u.title} onExit={()=>go('/')} onFinish={(r,x,t,_,w)=>finish(`${b}-${c}`,u.title,r,x,t,w)}/>;
  }
  if(a==='review-run'&&plan.length)return <Lesson key={h} plan={plan} title="חזרה" onExit={()=>go('/review')} onFinish={(r,x,t,_,w)=>finish(null,'חזרה',r,x,t,w)}/>;
  if(a==='done'&&end)return <Done e={end} n={streak(s.days)} s={s}/>;
  const rider=a==='p'&&UNITS.find(u=>u.id===b);
  if(rider)return <Rider u={rider} s={s}/>;
  const tab=a||'';
  return <div className="shell">{tab==='calls'?<Calls s={s}/>:tab==='heard'?<Lookup s={s} up={update}/>:tab==='review'?<Review s={s}/>:tab==='me'?<Me ses={ses} sync={sync} s={s} recover={recover} onRecovered={()=>srec(false)} out={()=>set(empty())}/>:<Home s={s} now={outside(out)}/>}
    <nav aria-label="ניווט ראשי">{([['','bus','האוטובוס'],['calls','phone','שיחות'],['heard','ear','מה שמעתי?'],['review','again','חזרה']] as const).map(([k,i,t])=><a key={k} href={'#/'+k} aria-current={tab===k?'page':undefined}><Icon n={i}/>{t}{k==='review'&&dueWords(s).length>0&&<em>{dueWords(s).length}</em>}</a>)}</nav></div>;
}

const LEVELS=[['מתחילים מאפס','יאללה, אהלן, ואולי וואלה.',0],['יש כמה מילים','ברכות, "איפה", "רוצה".',5],['אפשר לעקוב אחרי שיחה פשוטה','חסר ביטחון ואוצר מילים.',10]] as const;
function Start({onDone,login}:{onDone:(n:number,ok:string[])=>void;login:()=>void}){
  const [max,sm]=useState<number|null>(null),t=useMemo(()=>placement(max??0),[max]);
  const [r,sr]=useState<null|{n:number;ok:string[]}>(null);
  const [hi,shi]=useState(true),[woke,sw]=useState(false),talk=!!usePlaying(),um=PEOPLE.smalltalk;
  if(hi)return <main className="start hi"><h1>הנה המילה הראשונה שלך</h1><button className={'first'+(woke?' on':'')} onClick={()=>{sw(true);play(FIRST.qa)}}><span className="ar">{FIRST.q}</span><span>{woke?`משמעותה: ${FIRST.g}`:'נגיעה, ושומעים'}</span>{woke&&<small>בעיר הק' נעלמת: {FIRST.he}</small>}</button>
    <div className={'peek'+(woke?' on':'')}><Face p={um} talk={talk}/></div><div className="up"><button className={'go'+(woke?' on':'')} onClick={()=>slide({k:'stop',over:'עלינו',title:'הדלתות נסגרות',open:{over:'יאללה',title:'הדלתות נפתחות'}},()=>shi(false))}>{woke?'לעלות לאוטובוס':'לדלג'}</button></div></main>;
  if(r)return <main className="start"><Crowd/><section><h1>{r.n?`מתחילים מתחנה ${r.n+1}: ${UNITS[r.n].title}`:'מתחילים מהתחנה הראשונה'}</h1><p>{PEOPLE[UNITS[r.n].id].name} כבר באוטובוס. {r.n?'הנוסעים מהתחנות הקודמות מחכים גם הם, ומילים שלהם יחזרו בחזרות.':'בכל שיעור כמה דקות, ועם כל שיעור מכירים אותו קצת יותר.'}</p><button className="go" onClick={()=>onDone(r.n,r.ok)}>לדרך</button></section></main>;
  if(max)return <Lesson once plan={t.map(x=>x.ex)} title="בדיקת רמה" onExit={()=>sm(null)} onFinish={(_,__,___,first)=>{let n=0;while(n<max&&t.every((x,i)=>x.unit!==n||first[i]))n++;sr({n:Math.min(n,UNITS.length-1),ok:t.flatMap((x,i)=>first[i]&&x.ex.k==='hear'?[x.ex.w.id]:[])})}}/>;
  return <main className="start"><Crowd/><section><Mark/><h1>להבין את השיחה שליד המושב</h1><p>ערבית מדוברת, בתעתיק עברי. קודם מקשיבים, אחר כך מדברים. כמה ערבית יש כבר?</p>
    <div className="opts">{LEVELS.map(([t,d,n])=><button key={n} onClick={()=>n?sm(n):sr({n:0,ok:[]})}><b>{t}</b><small>{d}{n?' בדיקת שמיעה קצרה תמצא את התחנה המתאימה.':''}</small></button>)}</div>
    {enabled&&<button className="link" onClick={login}>יש לי כבר חשבון</button>}</section></main>;
}
const Crowd=()=><div className="crowd" aria-hidden="true">{['hello','loud','where','time'].map((k,i)=><Face key={k} p={PEOPLE[k]}/>)}</div>;
function nextStop(s:State){
  const order=[...UNITS.slice(s.start??0),...UNITS.slice(0,s.start??0)];
  for(const u of order)for(let i=0;i<5;i++)if(!s.done[`${u.id}-${i}`])return {u,i};
  return null;
}
const NUM=['','כבר הכרת נוסע אחד','כבר הכרת שני נוסעים'];
function Home({s,now}:{s:State;now:string}){
  const n=nextStop(s),today=s.days[dayKey()]||0,sk=streak(s.days),all=Math.round(UNITS.reduce((a,u)=>a+share(u,s),0)/UNITS.length),m=met(s),w=n&&PEOPLE[n.u.id];
  const legs=n?doneIn(s,n.u.id):0;
  return <div className="home"><section className="hero"><Outside/><div className="top"><Mark/><span className="stat"><Icon n="flame"/><b>{sk}</b> {sk===1?'יום':'ימים'}</span><span className="stat"><b>{xp(s)}</b> XP</span><a className="me" href="#/me" aria-label="החשבון שלי"><Icon n="user"/></a></div>
      {n?<><a className="meet" href={'#/p/'+n.u.id}><h1 className={w!.name.length>6?'long':''}>{w!.name}</h1><p>{w!.tease}</p><p className="now">{now}</p></a><div className="who" style={{viewTransitionName:'p-'+n.u.id}}><Face p={w!}/></div>
        <div className="act"><small>{STOPS[n.i]}, {n.i+1} מתוך 5</small><div className="legs" role="img" aria-label={`${legs} מתוך 5 הושלמו`}>{[0,1,2,3,4].map(i=><i key={i} className={i<legs?'f':''}/>)}</div><a className="go ride" href={`#/l/${n.u.id}/${n.i}`}>{w!.f?'לשבת לידה':'לשבת לידו'}</a></div></>
       :<><div className="meet"><h1 className="long">כולם מוכרים</h1><p>אפשר לחזור לשיחות, הפעם עם רעש של אוטובוס.</p></div><div className="who"><Face p={PEOPLE.smalltalk}/></div><div className="act"><a className="go ride" href="#/calls">לחזור על השיחות</a></div></>}</section>
    <main className="rest"><h2>{m===10?'הכרת את כל האוטובוס':m?NUM[m]??`כבר הכרת ${m} נוסעים`:'מי עוד באוטובוס'}</h2>
      <div className="gauges"><div><span>{all}% מהמילים בשיחות מוכרות</span><div className="bar"><i style={{width:all+'%'}}/></div></div><div><span>{today>=GOAL?'היעד היומי הושלם. אפשר לרדת.':`${today} מתוך ${GOAL} XP היום`}</span><div className="bar"><i style={{width:Math.min(today/GOAL*100,100)+'%'}}/></div></div></div>
      <div className="seats">{UNITS.filter(u=>u!==n?.u).map(u=>{const d=doneIn(s,u.id),p=PEOPLE[u.id],open=d>0;return <a key={u.id} href={'#/p/'+u.id} className={'seat'+(d===5?' met':open?' open':'')}><span className="pane" style={{['--c' as string]:d/5*100+'%',viewTransitionName:'p-'+u.id}}><Face p={p}/></span><b>{p.name}</b><small>{u.title}</small></a>})}</div></main></div>;
}
function Rider({u,s}:{u:Unit;s:State}){
  const p=PEOPLE[u.id],d=doneIn(s,u.id),next=[0,1,2,3,4].find(i=>!s.done[`${u.id}-${i}`]);
  return <main className={'rider'+(d===5?' met':'')}><header><a className="x" href="#/" aria-label="חזרה לאוטובוס"><Icon n="x"/></a><h1>{p.name}</h1><p>{d===5?p.story:p.tease}</p></header><div className="who" style={{viewTransitionName:'p-'+u.id}}><Face p={p}/></div>
    <section><h2>{u.title}</h2><p className="hint">{u.sub}</p><div className="stops">{STOPS.map((t,i)=>{const ok=!!s.done[`${u.id}-${i}`];return <a key={i} href={`#/l/${u.id}/${i}`} className={ok?'ok':next===i?'next':''}><Icon n={ok?'check':i===4?'phone':i===3?'mic':'ear'}/>{i<2?`${i?u.words.length-half(u):half(u)} ${t}`:t}</a>})}</div></section></main>;
}
const Calls=({s}:{s:State})=><main className="page"><h1>שיחות מהאוטובוס</h1><p className="lead">אפשר לחזור לכל שיחה, עם רעש ברקע או רק עם הצד שיושב ליד.</p><ul className="calls">{UNITS.map(u=>{const p=share(u,s);return <li key={u.id}><a href={`#/l/${u.id}/4`}><span className="pic"><Face p={PEOPLE[u.id]}/></span><div><b>{u.call.title}</b><small>{u.call.scene}</small><div className="bar"><i style={{width:p+'%'}}/></div></div><strong>{p}%<small>מוכר</small></strong></a></li>})}</ul></main>;
function Lookup({s,up}:{s:State;up:(f:(x:State)=>State)=>void}){
  const [t,st]=useState(''),r=useMemo(()=>search(t),[t]),n=Object.keys(s.heard).length;
  return <main className="page"><h1>מה שמעתי?</h1><p className="lead">כותבים בעברית איך שזה נשמע. לא צריך לדייק.</p>
    <input id="heard" type="search" autoComplete="off" placeholder="למשל: וינכ" value={t} onChange={e=>st(e.target.value)} aria-label="המילה ששמעתי"/>
    {t.trim().length<2?<><div className="try">{['וינכ','חלס','אינשאללה','בידי'].map(x=><button key={x} onClick={()=>st(x)}>{x}</button>)}</div>{n>0&&<section><h2>נשמעו בחוץ: {n}</h2><p className="tags">{Object.keys(s.heard).sort((a,b)=>s.heard[b]-s.heard[a]).map(k=>WORDS.get(k)&&<span key={k}><b className="ar">{WORDS.get(k)!.forms[0].he}</b> {WORDS.get(k)!.forms[0].g}</span>)}</p></section>}</>
     :r.length?<ul className="hits">{r.map(({w,f})=><li key={w.id}><button className="mini" aria-label="להשמיע" onClick={()=>play(w.forms[f].a[0])}><Icon n="sound"/></button><div><p className="ar">{w.forms[f].he}</p><p className="mean">{w.forms[f].g}</p>{w.note&&<p className="note">{w.note}</p>}</div>
       <button className={'tick'+(s.heard[w.id]?' on':'')} aria-pressed={!!s.heard[w.id]} onClick={()=>up(x=>({...x,heard:{...x.heard,[w.id]:Date.now()}}))}>{s.heard[w.id]?'שמעתי בחוץ':'זה מה ששמעתי'}</button></li>)}</ul>
     :<p className="none">לא מצאתי מילה דומה. יש כאן {WORDS.size} מילים בינתיים, אז ייתכן שזו מילה שעוד לא נכנסה.</p>}</main>;
}
function Review({s}:{s:State}){
  const d=dueWords(s).length,ks=Object.keys(s.words).filter(k=>WORDS.has(k)).sort((a,b)=>s.words[a].b-s.words[b].b);
  return <main className="page"><h1>{d?`${d} מילים מחכות לחזרה`:'אין מילים שמחכות'}</h1><p className="lead">{ks.length?'מילה שזוכרים חוזרת אחרי יום, יומיים, ארבעה, ועד חודש. מילה שמתפספסת חוזרת מיד.':'אחרי השיעור הראשון המילים יופיעו כאן.'}</p>
    {ks.length>0?<><a className="go" href="#/review-run">{d?'להתחיל חזרה':'לתרגל בכל זאת'}</a><ul className="words">{ks.map(k=>{const w=WORDS.get(k)!;return <li key={k}><button className="mini" aria-label="להשמיע" onClick={()=>play(w.forms[0].a[0])}><Icon n="sound"/></button><span className="ar sm">{w.forms[0].he}</span><span>{w.forms[0].g}</span><i className="str" role="img" aria-label={`חוזק ${s.words[k].b} מתוך 6`}><u style={{width:s.words[k].b/6*100+'%'}}/></i></li>})}</ul></>:<a className="go" href="#/">לשיעור הראשון</a>}</main>;
}
const CONF=['#ffffff','var(--t2)','var(--t4)'];
function Done({e,n,s}:{e:{xp:number;won:number;flawless:boolean;right:number;total:number;title:string;first:boolean;unit?:string;before:number};n:number;s:State}){
  const d=e.unit?doneIn(s,e.unit):0,p=e.unit?PEOPLE[e.unit]:null,full=d===5&&e.before<5,[c,sc]=useState(e.before/5);
  useEffect(()=>{const t=setTimeout(()=>sc(d/5),900);return()=>clearTimeout(t)},[d]);
  const u=UNITS.find(u=>u.id===e.unit);
  return <main className={'done'+(full?' full':'')}>{full&&<div className="confetti" aria-hidden="true">{Array.from({length:26},(_,i)=><i key={i} style={{insetInlineStart:`${i*37%100}%`,background:CONF[i%3],width:10+i%3*5,height:18+i%2*8,animationDelay:`${i%7*.09}s`,animationDuration:`${1.8+i%5*.4}s`}}/>)}</div>}
    <header>{full?<><p>נעים להכיר</p><h1 className="name">{p!.name}</h1></>:<h1>{p?`כבר קצת מכירים את ${p.name}`:'החזרה הושלמה'}</h1>}</header>
    {p&&<div className="who" style={{viewTransitionName:'p-'+e.unit}}><Face p={p}/></div>}
    <section>{p&&<div className="legs" role="img" aria-label={`${d} מתוך 5`}>{[0,1,2,3,4].map(i=><i key={i} className={i<c*5-.01?'f':''}/>)}</div>}{full?<><p className="story">{p!.story}</p><p className="tags">{u!.words.slice(0,4).map(w=><b key={w.id}>{w.forms[0].he}</b>)}</p></>:<div className="big"><div><b dir="ltr">+{e.xp}</b><span>XP</span></div>{e.total>0&&<div><b>{Math.round(e.right/e.total*100)}%</b><span>בניסיון ראשון</span></div>}<div><b>{n}</b><span>{n===1?'יום ברצף':'ימים ברצף'}</span></div></div>}
      <p className="sum"><span>סיום: <b>{LESSON_XP}</b></span><span>תשובות ורצף: <b>{e.won}</b></span>{e.flawless&&<span>בלי טעויות: <b>{PERFECT_XP}</b></span>}</p>
      {e.total>0&&<p className="dry">{summed(e.right,e.total)}</p>}
      <p>{e.first?'הרצף היומי נשמר להיום.':`בסך הכול ${xp(s)} XP.`} {Object.values(s.words).filter(w=>w.b>0).length} מילים כבר מוכרות לך.</p><a className="go" href="#/">חזרה לאוטובוס</a></section></main>;
}

function Me({ses,sync,s,out,recover,onRecovered}:{ses:Session|null;sync:string;s:State;out:()=>void;recover:boolean;onRecovered:()=>void}){
  const [up,su]=useState(false),[m,sm]=useState(''),[busy,sb]=useState(false),[ask,sa]=useState(false);
  const act=async(f:FormData)=>{sb(true);sm('');try{const c=await client(),email=String(f.get('email')||''),password=String(f.get('password')||'');
    if(recover){const {error}=await c.auth.updateUser({password});if(error)throw error;onRecovered();sm('הסיסמה הוחלפה.')}
    else if(up){const {data,error}=await c.auth.signUp({email,password,options:{emailRedirectTo:location.origin}});if(error)throw error;if(!data.session)sm('כמעט שם: נשלח קישור לאימייל כדי לאשר את החשבון.')}
    else{const {error}=await c.auth.signInWithPassword({email,password});if(error)throw error}
  }catch(e){sm(explain((e as Error).message||''))}sb(false)};
  const forgot=async()=>{const email=(document.getElementById('email') as HTMLInputElement).value;if(!email){sm('צריך למלא קודם את האימייל.');return}const {error}=await (await client()).auth.resetPasswordForEmail(email,{redirectTo:location.origin});sm(error?explain(error.message):'אם יש חשבון כזה, נשלח אליו קישור להחלפת סיסמה.')};
  return <main className="page"><h1>החשבון שלי</h1><div className="big sm"><div><b>{streak(s.days)}</b><span>ימים ברצף</span></div><div><b>{xp(s)}</b><span>XP</span></div><div><b>{Object.values(s.words).filter(w=>w.b>0).length}</b><span>מילים מוכרות</span></div></div>
    {!enabled?<p className="lead">ההתקדמות נשמרת בדפדפן הזה. סנכרון בין מכשירים יופעל כשהאתר יחובר לחשבון.</p>
    :ses&&!recover?<><p className="lead">מחובר/ת כ־<bdi>{ses.user.email}</bdi>. {sync==='err'?'הסנכרון האחרון לא הצליח. ההתקדמות שמורה כאן, וננסה שוב.':sync==='busy'?'מסנכרן...':'ההתקדמות מסונכרנת.'}</p>
      {ask?<><p>{sync==='err'?'יש התקדמות שעוד לא סונכרנה. ביציאה היא תימחק מהמכשיר הזה.':'ביציאה ההתקדמות תוסר מהמכשיר הזה ותישאר בחשבון.'}</p><button className="ghost" onClick={async()=>{const {error}=await (await client()).auth.signOut({scope:'local'});if(!error)out()}}>לצאת</button> <button className="link" onClick={()=>sa(false)}>ביטול</button></>:<button className="ghost" onClick={()=>sa(true)}>יציאה מהחשבון</button>}</>
    :<form onSubmit={e=>{e.preventDefault();act(new FormData(e.currentTarget))}}><p className="lead">{recover?'בחירת סיסמה חדשה':'עם חשבון, ההתקדמות עוברת בין הטלפון למחשב. מה שנלמד עד עכשיו יישמר.'}</p>
      {!recover&&<label>אימייל<input id="email" name="email" type="email" dir="ltr" autoComplete="email" required/></label>}<label>סיסמה<input id="password" name="password" type="password" dir="ltr" minLength={8} autoComplete={up||recover?'new-password':'current-password'} required/></label>
      <button className="go" disabled={busy}>{recover?'שמירה':up?'פתיחת חשבון':'התחברות'}</button>{!recover&&<div><button type="button" className="link" onClick={()=>{su(!up);sm('')}}>{up?'יש לי כבר חשבון':'לפתוח חשבון חדש'}</button>{!up&&<button type="button" className="link" onClick={forgot}>שכחתי סיסמה</button>}</div>}</form>}
    <p role="status" className="hint">{m}</p>
    <Sounds/>
    <section className="about"><h2>איך קוראים את התעתיק</h2><ul><li><b className="ar sm">ח'</b> כמו כ' רפויה, ב"אוכל".</li><li><b className="ar sm">ח</b> עמוקה מהגרון, כמו במבטא תימני.</li><li><b className="ar sm">ע'</b> קרוב לר' ישראלית.</li><li><b className="ar sm">ג'</b> כמו ב"ג'ירפה".</li><li><b className="ar sm">ר</b> מתגלגלת, בקצה הלשון.</li><li><b className="ar sm">פ</b> תמיד רפה, כמו ב"סוף". אין P.</li></ul>
      <h2>אותה מילה, כמה מבטאים</h2><p>בעיר הק' נעלמת: "{FIRST.he}". בחלק מהכפרים ואצל דרוזים היא נשארת: "{FIRST.q}". אצל בדואים היא הופכת לג' קשה: "{FIRST.b}". המשמעות זהה, מה הוא אמר?</p>
      <h2>על התוכן</h2><p>הניב הוא פלסטיני עירוני. המילים נבדקו מול <a href="https://aclanthology.org/2022.wanlp-1.13">Maknuune</a>, לקסיקון אקדמי של הניב, ומול <a href="https://tfaddalu.com/tools/palestinian-arabic-frequency-list">רשימת השכיחויות של Tfaddalu</a> (CC BY 4.0). המשפטים נכתבו לאתר, והקולות ממוחשבים: המודלים <a href="https://huggingface.co/OpenVoiceOS/phoonnx_ar-SA_dii_espeak">dii</a> ו־<a href="https://huggingface.co/OpenVoiceOS/phoonnx_ar-SA_miro_espeak_V2">miro</a> של OpenVoiceOS ו־TigreGotico. ההקלטות ברישיון <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>, לשימוש לא מסחרי. דובר או דוברת ילידיים עוד לא עברו עליהם.</p></section></main>;
}
const Sounds=()=>{const [on,so]=useState(fx.fxOn);return <label className="switch"><input type="checkbox" checked={on} onChange={e=>{fx.setFx(e.target.checked);so(e.target.checked);if(e.target.checked)fx.good()}}/>צלילי משחק</label>};
