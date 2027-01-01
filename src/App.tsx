import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {play} from './audio.ts';
import {FIRST,STOPS,UNITS,WORDS,type Unit} from './content.ts';
import {lesson,placement,review,type Ex} from './exercises.ts';
import {dayKey,dueWords,empty,GOAL,LESSON_XP,PERFECT_XP,grade,TOP,known,learn,load,merge,save,streak,xp,type State} from './state.ts';
import {outside,ride,summed} from './ride.ts';
import {client,enabled,member,join,explain,push,type Session} from './sync.ts';
import {Lesson,type Result} from './Lesson.tsx';
import {Call,share} from './Call.tsx';
import {CENTRAL,LINES,lineOf,type Way} from './lines.ts';
import {Catching,Gift} from './Catching.tsx';
import {PEOPLE,type Look} from './people.ts';
import {Face,usePlaying,Outside} from './Face.tsx';
import {LETTERS} from './letters.ts';
import {go,useHash} from './route.ts';
import * as fx from './fx.ts';
import {Slides,slide} from './Slides.tsx';
import {Badge,Brand,Icon} from './Icon.tsx';
/** Slides that open a lesson and close it. Everything else glides. */
const cover=(from:string,to:string,then:()=>void)=>{
  const [,a,b,c]=to.split('/'),u=UNITS.find(u=>u.id===b);
  if(a==='l'&&u&&+c<5){slide({k:'stop',over:`התחנה הבאה: ${STOPS[+c]}`,title:u.title},then);return true}
  if(a==='l'&&u?.listen){slide({k:'stop',over:'רגע לפני שיורדים',title:`להקשיב ל${PEOPLE[u.id].name}`},then);return true}
  if(a==='c'&&CENTRAL[b]){slide({k:'stop',over:'סוף הקו',title:'תחנה מרכזית'},then);return true}
  if(a==='review-run'){slide({k:'stop',over:'התחנה הבאה',title:'חזרה'},then);return true}
  if(a==='done'&&/^\/(l|review-run)/.test(from)){slide({k:'bus',title:'הגענו!'},then);return true}
  return false;
};
const doneIn=(s:State,id:string)=>[0,1,2,3,4].filter(i=>s.done[`${id}-${i}`]).length;
/** The unit to start from. Before it was kept by id it was kept by place in this order. */
const OLD='basics hello polite smalltalk who where numbers time family grocery no verbs taxi street doctor loud'.split(' ');
const origin=(s:State)=>Math.max(0,UNITS.findIndex(u=>u.id===(s.from??OLD[s.start??0])));
/** The logo: a speech bubble that is also a bus, with one passenger at the window. */
const Mark=()=><span className="mark"><svg viewBox="68 116 376 318" aria-hidden="true"><path d="M136 120h240a64 64 0 0 1 64 64v112a64 64 0 0 1-64 64H222l-86 70v-70a64 64 0 0 1-64-64V184a64 64 0 0 1 64-64z" fill="var(--lg)"/><path d="M148 170h64a32 32 0 0 1 32 32v52a32 32 0 0 1-32 32h-64a32 32 0 0 1-32-32v-52a32 32 0 0 1 32-32zM300 170h64a32 32 0 0 1 32 32v52a32 32 0 0 1-32 32h-64a32 32 0 0 1-32-32v-52a32 32 0 0 1 32-32z" fill="var(--lgw)"/><path d="M332 196a28 28 0 1 1 0 56 28 28 0 0 1 0-56zM284 286c2-30 20-42 48-42s46 12 48 42z" fill="var(--t3)"/></svg>שו קאל?</span>;
const By=()=><footer className="by"><Mark/><span>נוצר ע"י שחר בקר</span><a className="t" href="#/why">החזון</a><a href="https://github.com/shaharbecker1208" target="_blank" rel="noreferrer" aria-label="שחר בקר ב־GitHub"><Brand n="github"/></a><a href="https://www.linkedin.com/in/shahar-becker/" target="_blank" rel="noreferrer" aria-label="שחר בקר ב־LinkedIn"><Brand n="linkedin"/></a></footer>;
/** The top of every tab: the same window as at home, and someone sitting by it. */
const Tab=({title,lead,who,children}:{title:string;lead?:string;who:string|Look;children:React.ReactNode})=><main className="tab"><header><Outside/><div><h1>{title}</h1>{lead&&<p>{lead}</p>}</div><span className="by-window"><Face p={typeof who==='string'?PEOPLE[who]:who}/></span></header><div className="page">{children}</div></main>;

import {Self} from './Self.tsx';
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
  const uid=ses?.user.id,inside=!!ses||member(),locked=enabled&&!inside;
  const pushNow=useCallback(async()=>{if(!uid)return;sy('busy');try{const m=await push(ref.current,uid);set(x=>merge(x,m));sy('ok')}catch{sy('err')}},[uid]);
  useEffect(()=>{pushNow()},[pushNow]);
  useEffect(()=>{const f=()=>{pushNow()};addEventListener('online',f);return()=>removeEventListener('online',f)},[pushNow]);
  const stamp=useRef(0);
  const update=(f:(x:State)=>State)=>{set(f);clearTimeout(stamp.current);stamp.current=window.setTimeout(pushNow,1200)};
  const finish=(id:string|null,title:string,r:Result[],right:number,total:number,won=right)=>{
    const flawless=total>0&&right===total,gain=LESSON_XP+won+(flawless?PERFECT_XP:0),d=dayKey(),was=!!s.days[d],unit=id?.slice(0,id.lastIndexOf('-')),before=unit?doneIn(s,unit):0;
    update(x=>{return {...learn(x,r),done:id?{...x.done,[id]:x.done[id]??Date.now()}:x.done,days:{...x.days,[d]:(x.days[d]||0)+gain}}});
    se({xp:gain,won,flawless,right,total,title,first:!was,unit,before});go('/done');
  };
  const caught=(k:string)=>(got:boolean,ids:string[])=>update(x=>{const words={...x.words},d=dayKey();ids.forEach(id=>{words[id]=grade(words[id],true)});return {...x,words,done:got?{...x.done,[k]:x.done[k]??Date.now()}:x.done,days:{...x.days,[d]:(x.days[d]||0)+ids.length+(got?LESSON_XP:0)}}});
  const [,a,b,c]=h.split('/');
  const plan=useMemo<Ex[]>(()=>{if(a==='l'){const u=UNITS.find(u=>u.id===b);return u&&+c<4?lesson(u,+c,ref.current):[]}if(a==='review-run')return review([...new Set([...dueWords(ref.current),...Object.keys(ref.current.words).sort((x,y)=>ref.current.words[x].b-ref.current.words[y].b)])]);return[]},[h]);
  const abc=(on:boolean)=>update(x=>({...x,abc:{on,at:Date.now()}}));
  const named=(name:string)=>update(x=>({...x,me:{...x.me,name,at:Date.now()}}));
  if(recover)return <div className="shell"><Me abc={abc} named={named} ses={ses} sync={sync} s={s} recover={recover} onRecovered={()=>srec(false)} out={()=>set(empty())}/></div>;
  if(a==='why')return <Why look={s.me?.look}/>;   // open to everyone, also before signing up
  if(locked&&s.start!==null)return <Join s={s} named={named}/>;
  if(s.start===null)return <Start named={named} locked={locked} inside={inside} wait={inside&&sync!=='ok'&&sync!=='err'} onDone={(n,ok)=>{update(x=>{const words={...x.words};UNITS.slice(0,n).forEach(u=>u.words.forEach(w=>{words[w.id]??={b:2,due:Date.now()+2*864e5,s:Date.now()}}));ok.forEach(id=>{words[id]=grade(words[id],true)});return {...x,start:n,from:UNITS[n].id,words}});go(`/l/${UNITS[n].id}/0`)}}/>;
  if(a==='l'){
    const u=UNITS.find(u=>u.id===b);
    if(u&&+c===4)return <Call key={h} u={u} s={s} onExit={()=>go('/')} onFinish={ok=>finish(`${b}-4`,u.call.title,ok?[...new Set(u.call.lines.flatMap(l=>l.t.flatMap(t=>t.w&&known(s,t.w)?[t.w]:[])))].map(id=>({id,ok:true})):[],ok?5:0,5)}/>;
    if(u?.listen&&+c===5)return <Catching key={h} c={u.listen} id={u.id} next={after(s,u)} had={!!s.done[`${b}-5`]} onExit={()=>go('/')} onEnd={caught(`${b}-5`)}/>;
    if(u&&plan.length)return <Lesson key={h} id={`${b}-${c}`} plan={plan} unit={u.id} title={u.title} onExit={()=>go('/')} onFinish={(r,x,t,_,w)=>finish(`${b}-${c}`,u.title,r,x,t,w)}/>;
  }
  if(a==='c'&&CENTRAL[b])return <Catching key={h} c={CENTRAL[b]} id="smalltalk" from={`מפת קו ${b}. אפשר לעלות לקו הבא`} next={LABEL(s)} had={!!s.done['line-'+b]} onExit={()=>go('/')} onEnd={caught('line-'+b)}/>;
  if(a==='review-run'&&plan.length)return <Lesson key={h} plan={plan} title="חזרה" onExit={()=>go('/review')} onFinish={(r,x,t,_,w)=>finish(null,'חזרה',r,x,t,w)}/>;
  if(a==='done'&&end)return <Done e={end} n={streak(s.days)} s={s}/>;
  if(a==='self')return <Self me={s.me} onSave={(name,look)=>{update(x=>({...x,me:{name,look,at:Date.now()}}));go('/me')}}/>;
  const rider=a==='p'&&UNITS.find(u=>u.id===b);
  if(rider)return <Rider u={rider} s={s}/>;
  const tab=a||'';
  return <div className="shell">{tab==='calls'?<Calls s={s}/>:tab==='review'?<Review s={s}/>:tab==='me'?<Me abc={abc} named={named} ses={ses} sync={sync} s={s} recover={recover} onRecovered={()=>srec(false)} out={()=>set(empty())}/>:<Home s={s} abc={abc} now={outside(out)}/>}
    <nav aria-label="ניווט ראשי">{([['','bus','האוטובוס'],['calls','phone','שיחות'],['review','again','חזרה']] as const).map(([k,i,t])=><a key={k} href={'#/'+k} aria-current={tab===k?'page':undefined}><Icon n={i}/>{t}{k==='review'&&dueWords(s).length>0&&<em aria-label="יש מילים לחזרה"/>}</a>)}</nav></div>;
}

const LEVELS=[['מתחילים מאפס','יאללה, אהלן, ואולי וואלה.',0],['יש כמה מילים','ברכות, "איפה", "רוצה".',LINES[0].units.length],['אפשר לעקוב אחרי שיחה פשוטה','חסר ביטחון ואוצר מילים.',LINES[0].units.length+LINES[1].units.length]] as const;
/** The way in. What was learned on this device before is carried into the account by the first sync. */
function Join({s,named}:{s?:State;named:(n:string)=>void}){
  const [m,sm]=useState(''),n=s?Object.values(s.words).filter(w=>w.b>0).length:0;
  return <main className="start join"><Crowd/><section><h1>{n?'לשמור את מה שכבר נלמד':'רגע לפני שעולים'}</h1><p>{n?`${n} מילים ו־${xp(s!)} נקודות מחכות כאן. נרשמים פעם אחת, והכול עובר לחשבון.`:'ההתקדמות נשמרת בחשבון, בכל מכשיר. בחינם.'}</p><Account first named={named} say={sm}/><p role="status" className="hint">{m}</p><a className="link" href="#/why">למה האתר הזה?</a></section></main>;
}
/** The doors were already passed in this visit, so coming back from another page does not start over. */
let aboard=false;
/** Why this site exists. */
const Why=({look}:{look?:Look})=><main className="why"><div className="pair"><Outside/><Face p={look??PEOPLE.hello}/><Face p={PEOPLE.family}/></div><section><h1>שלום מתחיל בשפה</h1>
  <p>אנחנו נוסעים באותו אוטובוס, מחכים באותו תור, ולא מבינים זה את זה. ומה שלא מבינים, נשאר רעש.</p>
  <p>שפה משנה את זה. פתאום הרעש הוא מילים, ומי שיושב לידך הוא כבר לא זר: הוא מאחר, הוא רעב, אמא שלו על הקו.</p>
  <p>לכן האתר הזה מתחיל בהקשבה.</p>
  <blockquote><p>"אם אתה מדבר אל אדם בשפה שהוא מבין, זה מגיע לראש שלו. אם אתה מדבר אליו בשפה שלו, זה מגיע ללב שלו."</p><cite>מיוחס לנלסון מנדלה</cite></blockquote>
  <a className="go" href="#/">לעלות לאוטובוס</a></section></main>;
function Start({onDone,named,locked,inside,wait}:{named:(n:string)=>void;onDone:(n:number,ok:string[])=>void;locked:boolean;inside:boolean;wait:boolean}){
  const [max,sm]=useState<number|null>(null),t=useMemo(()=>placement(max??0),[max]);
  const [r,sr]=useState<null|{n:number;ok:string[]}>(null);
  const [hi,shi]=useState(!inside&&!aboard),[woke,sw]=useState(false),talk=!!usePlaying(),um=PEOPLE.smalltalk;
  if(hi)return <main className="start hi"><h1>הנה המילה הראשונה שלך</h1><button className={'first'+(woke?' on':'')} onClick={()=>{sw(true);play(FIRST.qa)}}><span className="ar">{FIRST.q}</span><span>{woke?`משמעותה: ${FIRST.g}`:'נגיעה, ושומעים'}</span>{woke&&<small>בעיר הק' נעלמת: {FIRST.he}</small>}</button>
    <div className={'peek'+(woke?' on':'')}><Face p={um} talk={talk}/></div><div className="up"><button className={'go'+(woke?' on':'')} onClick={()=>slide({k:'stop',over:'עלינו',title:'הדלתות נסגרות',open:{over:'יאללה',title:'הדלתות נפתחות'}},()=>{aboard=true;shi(false)})}>{woke?'לעלות לאוטובוס':'לדלג'}</button></div></main>;
  if(locked)return <Join named={named}/>;
  if(wait)return <main className="start"><Crowd/><section><p role="status">בודקים אם יש כבר התקדמות בחשבון...</p></section></main>;
  if(r)return <main className="start"><Crowd/><section><h1>{r.n?`מתחילים ב${lineOf(UNITS[r.n].id)!.name}: ${UNITS[r.n].title}`:'מתחילים מהתחנה הראשונה'}</h1><p>{PEOPLE[UNITS[r.n].id].name} כבר באוטובוס. {r.n?'הנוסעים מהתחנות הקודמות מחכים גם הם, ומילים שלהם יחזרו בחזרות.':'כל שיעור לוקח כמה דקות.'}</p><button className="go" onClick={()=>onDone(r.n,r.ok)}>לדרך</button></section></main>;
  if(max)return <Lesson once plan={t.map(x=>x.ex)} title="בדיקת רמה" onExit={()=>sm(null)} onFinish={(_,__,___,first)=>{let n=0;while(n<max&&t.every((x,i)=>x.unit!==n||first[i]))n++;sr({n:Math.min(n,UNITS.length-1),ok:t.flatMap((x,i)=>first[i]&&x.ex.k==='hear'?[x.ex.w.id]:[])})}}/>;
  return <main className="start"><Crowd/><section><Mark/><h1>להבין את השיחה שליד המושב</h1><p>ערבית מדוברת, בתעתיק עברי. כמה כבר יש?</p>
    <div className="opts">{LEVELS.map(([t,d,n])=><button key={n} onClick={()=>n?sm(n):onDone(0,[])}><b>{t}</b><small>{d}{n?' מתחילים בבדיקת שמיעה קצרה.':''}</small></button>)}</div>
    </section></main>;
}
const Crowd=()=><div className="crowd" aria-hidden="true">{['hello','loud','where','time'].map((k,i)=><Face key={k} p={PEOPLE[k]}/>)}</div>;
function nextStop(s:State){
  const order=[...UNITS.slice(origin(s)),...UNITS.slice(0,origin(s))];
  for(const u of order)for(let i=0;i<5;i++)if(!s.done[`${u.id}-${i}`])return {u,i};
  return null;
}
/** What is written on the front of the bus. */
const Sign=({w}:{w:Way})=><span className="sig" aria-hidden="true">{+w.sign?w.sign:<Icon n={w.sign}/>}</span>;
/** A group that opens. What is inside is drawn only then, so long lists cost nothing until someone asks. */
function Fold({title,meta,children}:{title:string;meta?:string;children:()=>React.ReactNode}){const [o,so]=useState(false);return <details className="fold" onToggle={e=>{if(e.target===e.currentTarget)so(e.currentTarget.open)}}><summary><b>{title}</b>{meta&&<small>{meta}</small>}</summary>{o&&children()}</details>}
function Home({s,now,abc}:{s:State;now:string;abc:(on:boolean)=>void}){
  const n=nextStop(s),today=s.days[dayKey()]||0,sk=streak(s.days),w=n&&PEOPLE[n.u.id],[pick,setL]=useState<string|null>(null),l=LINES.find(x=>x.id===pick)??lineOf(n?.u.id)??LINES[0],list=useRef<HTMLElement>(null);
  const legs=n?doneIn(s,n.u.id):0;
  return <div className="home"><section className={'hero'+(n?'':' alone')}><Outside/><div className="top"><Mark/><span className={'stat'+(today?'':' off')} role="img" aria-label={`${sk} ${sk===1?'יום':'ימים'} ברצף`}><Badge n="flame"/><b>{sk}</b></span><span className="stat" role="img" aria-label={`${xp(s)} נקודות`}><Badge n="bolt"/><b>{xp(s)}</b></span><a className="me" href="#/me" aria-label="החשבון שלי">{s.me?.look?<span className="pic"><Face p={s.me.look}/></span>:<Icon n="user"/>}</a></div>
      {n?<><a className="meet" href={'#/p/'+n.u.id}><h1 className={w!.name.length>6?'long':''}>{w!.name}</h1><p className="now">{now}</p></a><div className="who" style={{viewTransitionName:'p-'+n.u.id}}><Face p={w!}/></div>
        <div className="act"><b>{n.u.title}</b><small>שיעור {n.i+1} מתוך 5: {STOPS[n.i]}</small><div className="legs" role="img" aria-label={`${legs} מתוך 5 הושלמו`}>{[0,1,2,3,4].map(i=><i key={i} className={i<legs?'f':''}/>)}</div><a className="go ride" href={`#/l/${n.u.id}/${n.i}`}>{legs?'להמשיך':'להתחיל'}</a></div></>
       :<><div className="meet"><h1 className="long">כולם מוכרים</h1><p>אפשר לחזור לשיחות, הפעם רק עם צד אחד.</p></div><div className="who"><Face p={PEOPLE.smalltalk}/></div><div className="act"><a className="go ride" href="#/calls">לחזור על השיחות</a></div></>}</section>
    <main className="rest" ref={list}>{!s.abc&&LINES[0].units.every(u=>doneIn(s,u.id)===5)&&<section className="offer"><span className="arb" lang="ar" aria-hidden="true">أهلا</span><h2>ללמוד גם לקרוא ערבית?</h2><p>אות אחת בסוף שיעור, רק מתוך מילים שכבר מוכרות מהשמיעה. אפשר לשנות בכל רגע בחשבון.</p><div><button className="go" onClick={()=>abc(true)}>כן, גם לקרוא</button><button className="link" onClick={()=>abc(false)}>רק לשמוע ולדבר</button></div></section>}<div className="line"><Sign w={l}/><div><h2>{l.name}</h2><p>{l.goal}</p></div></div>
      <div className="gauges"><div><span>{today>=GOAL?'היעד היומי הושלם. אפשר לרדת.':`${today} מתוך ${GOAL} נקודות היום`}</span><div className="bar"><i style={{width:Math.min(today/GOAL*100,100)+'%'}}/></div></div></div>
      <ol className="route">{l.units.map(u=>{const d=doneIn(s,u.id),p=PEOPLE[u.id],here=u===n?.u;return <li key={u.id} className={(d===5?'met':'')+(here?' here':'')}><a href={'#/p/'+u.id} aria-current={here?'step':undefined}><span className="pic" style={here?undefined:{viewTransitionName:'p-'+u.id}}><Face p={p}/></span><span><b>{u.title}</b><small>{p.name}{d>0&&d<5?`, ${d} מתוך 5`:d===5&&u.listen&&!s.done[u.id+'-5']?', עוד בטלפון':''}</small></span>{d===5&&(s.done[u.id+'-5']&&u.listen?<Gift n={u.listen.gift}/>:<Icon n="check"/>)}</a></li>})}
        {CENTRAL[l.id]&&<li><a href={'#/c/'+l.id}><span className="pic end"><Icon n="bus"/></span><span><b>תחנה מרכזית</b><small>כולם ביחד, בלי לעצור</small></span>{s.done['line-'+l.id]&&<Gift n={CENTRAL[l.id].gift}/>}</a></li>}</ol>
      <h2 className="more">הקווים</h2><ul className="lines">{LINES.filter(x=>x!==l).map(x=>{const m=x.units.filter(u=>doneIn(s,u.id)===5).length,body=<><Sign w={x}/><span><b>{x.name}</b><small>{x.goal}</small></span>{x.units.length?<em>{m?`${m}/${x.units.length}`:<Icon n="next"/>}</em>:<em>בקרוב</em>}</>;return <li key={x.id}>{x.units.length?<button onClick={()=>{setL(x.id);list.current?.scrollIntoView({block:'start',behavior:'smooth'})}}>{body}</button>:<div>{body}</div>}</li>})}</ul><By/></main></div>;
}
function Rider({u,s}:{u:Unit;s:State}){
  const p=PEOPLE[u.id],d=doneIn(s,u.id),next=[0,1,2,3,4].find(i=>!s.done[`${u.id}-${i}`]);
  return <main className={'rider'+(d===5?' met':'')}><header><a className="x" href="#/" aria-label="חזרה לאוטובוס"><Icon n="x"/></a><h1>{p.name}</h1><p>{d===5?p.story:p.tease}</p></header><div className="who" style={{viewTransitionName:'p-'+u.id}}><Face p={p}/></div>
    <section><h2>{u.title}</h2><div className="stops">{STOPS.map((t,i)=>{const ok=!!s.done[`${u.id}-${i}`];return <a key={i} href={`#/l/${u.id}/${i}`} className={ok?'ok':next===i?'next':''}>{t}{ok&&<Icon n="check"/>}</a>})}{u.listen&&(d===5||!!s.done[u.id+'-5'])&&<a href={`#/l/${u.id}/5`} className={s.done[u.id+'-5']?'ok':'next'}>להקשיב ל{p.name}{s.done[u.id+'-5']&&<Gift n={u.listen.gift}/>}</a>}</div></section></main>;
}
const CallList=({us,s}:{us:Unit[];s:State})=><ul className="calls">{us.map(u=>{const p=share(u,s);return <li key={u.id}><a href={`#/l/${u.id}/4`}><span className="pic"><Face p={PEOPLE[u.id]}/></span><div><b>{u.call.title}</b><small>{u.call.scene}</small></div><strong aria-label={`${p}% מוכר`}>{p}%</strong></a></li>})}</ul>;
const Calls=({s}:{s:State})=>{const now=lineOf(nextStop(s)?.u.id)??LINES[0];return <Tab who="hello" title="שיחות מהאוטובוס" lead={`${Math.round(UNITS.reduce((a,u)=>a+share(u,s),0)/UNITS.length)}% מהמילים בשיחות כבר מוכרות.`}>{CallList({us:now.units,s})}<div className="folds">{LINES.filter(l=>l!==now&&l.units.length).map(l=><Fold key={l.id} title={l.name} meta={l.goal}>{()=>CallList({us:l.units,s})}</Fold>)}</div></Tab>};
const ROUND=12;
const WordList=({ks,s}:{ks:string[];s:State})=><ul className="words">{ks.map(k=>{const w=WORDS.get(k)!;return <li key={k}><button className="mini" aria-label="להשמיע" onClick={()=>play(w.forms[0].a[0])}><Icon n="sound"/></button><span className="ar sm">{w.forms[0].he}</span><span>{w.forms[0].g}</span><i className="str" role="img" aria-label={`חוזק ${s.words[k].b} מתוך ${TOP}`}><u style={{width:Math.min(s.words[k].b/6,1)*100+'%'}}/></i></li>})}</ul>;
/** Stays short with any number of words: one round, the few that need it most, and the rest filed by line and passenger. */
function Review({s}:{s:State}){
  const d=dueWords(s).filter(k=>WORDS.has(k)).length,ks=Object.keys(s.words).filter(k=>WORDS.has(k)),weak=ks.filter(k=>s.words[k].b<3).sort((a,b)=>s.words[a].b-s.words[b].b||s.words[b].s-s.words[a].s).slice(0,5);
  return <Tab who="time" title={d===1?'מילה אחת לחזרה':d?`${Math.min(d,ROUND)} מילים לחזרה`:'אין מילים שמחכות'} lead={!ks.length?'אחרי השיעור הראשון המילים יופיעו כאן.':d>ROUND?'סיבוב קצר. השאר לא בורחות.':d?'סיבוב קצר, וזהו.':undefined}>
    {ks.length>0?<><a className="go" href="#/review-run">{d?'להתחיל חזרה':'לתרגל בכל זאת'}</a>
      {weak.length>0&&<section className="weak"><h2>שווה חיזוק</h2><WordList ks={weak} s={s}/></section>}
      <section className="folds"><h2>{ks.length===1?'מילה אחת עד עכשיו':`${ks.length} מילים עד עכשיו`}</h2>{LINES.map(l=>{const us=l.units.map(u=>({u,ks:u.words.map(w=>w.id).filter(k=>s.words[k])})).filter(x=>x.ks.length);return us.length>0&&<Fold key={l.id} title={l.name} meta={`${us.reduce((a,x)=>a+x.ks.length,0)} מילים`}>{()=>us.map(x=><Fold key={x.u.id} title={PEOPLE[x.u.id].name} meta={x.u.title}>{()=><WordList ks={x.ks} s={s}/>}</Fold>)}</Fold>})}</section></>:<a className="go" href="#/">לשיעור הראשון</a>}</Tab>;
}
const CONF=['#ffffff','var(--t2)','var(--t4)'];
/** After the special stop: the terminal, when the whole line has been met. */
const after=(s:State,u:Unit)=>{const l=lineOf(u.id);return l&&CENTRAL[l.id]&&!s.done['line-'+l.id]&&l.units.every(x=>doneIn(s,x.id)===5)?{href:'#/c/'+l.id,t:'לתחנה המרכזית'}:LABEL(s)};
const LABEL=(s:State)=>{const x=nextStop(s);return x&&{href:`#/l/${x.u.id}/${x.i}`,t:x.i?`לשיעור הבא: ${STOPS[x.i]}`:`לתחנה הבאה: ${x.u.title}`}};
function Done({e,n,s}:{e:{xp:number;won:number;flawless:boolean;right:number;total:number;title:string;first:boolean;unit?:string;before:number};n:number;s:State}){
  const d=e.unit?doneIn(s,e.unit):0,p=e.unit?PEOPLE[e.unit]:null,full=d===5&&e.before<5,more=full&&!!UNITS.find(u=>u.id===e.unit)?.listen,[c,sc]=useState(e.before/5),on=LABEL(s);
  useEffect(()=>{const t=setTimeout(()=>sc(d/5),900);return()=>clearTimeout(t)},[d]);
  return <main className={'done'+(full?' full':'')}>{full&&<div className="confetti" aria-hidden="true">{Array.from({length:26},(_,i)=><i key={i} style={{insetInlineStart:`${i*37%100}%`,background:CONF[i%3],width:10+i%3*5,height:18+i%2*8,animationDelay:`${i%7*.09}s`,animationDuration:`${1.8+i%5*.4}s`}}/>)}</div>}
    <header>{full?<><p>נעים להכיר</p><h1 className="name">{p!.name}</h1></>:<h1>{p?`כבר קצת מכירים את ${p.name}`:'החזרה הושלמה'}</h1>}</header>
    {p&&<div className="who" style={{viewTransitionName:'p-'+e.unit}}><Face p={p}/></div>}
    <section>{p&&<div className="legs" role="img" aria-label={`${d} מתוך 5`}>{[0,1,2,3,4].map(i=><i key={i} className={i<c*5-.01?'f':''}/>)}</div>}{full?<><p className="story">{p!.story}</p><p className="xp"><bdi dir="ltr">+{e.xp} XP</bdi></p></>:<div className="big"><div><b dir="ltr">+{e.xp}</b><span>XP</span></div>{e.total>0&&<div><b>{Math.round(e.right/e.total*100)}%</b><span>בניסיון ראשון</span></div>}<div><b>{n}</b><span>{n===1?'יום ברצף':'ימים ברצף'}</span></div></div>}
      {e.total>0&&<p className="dry">{summed(e.right,e.total)}</p>}
      {more&&<a className="go" href={`#/l/${e.unit}/5`}>{p!.name} עוד בטלפון. להקשיב?</a>}{on&&!more&&<a className="go" href={on.href}>{on.t}</a>}<a className={on||more?'link':'go'} href="#/">חזרה לאוטובוס</a></section></main>;
}

const tidy=(n:string)=>n.trim().replace(/\s+/g,' ').slice(0,20);
/** Email and password: a new account, an existing one, or a new password. */
function Account({first=false,recover=false,onRecovered,named,say}:{named?:(n:string)=>void;first?:boolean;recover?:boolean;onRecovered?:()=>void;say:(m:string)=>void}){
  const [up,su]=useState(first),[busy,sb]=useState(false),sm=say;
  const act=async(f:FormData)=>{sb(true);sm('');try{const c=await client(),email=String(f.get('email')||''),password=String(f.get('password')||'');
    if((up||recover)&&password!==String(f.get('again')||'')){sm('שתי הסיסמאות לא זהות.');sb(false);return}
    if(recover){const {error}=await c.auth.updateUser({password});if(error)throw error;onRecovered?.();sm('הסיסמה הוחלפה.')}
    else{if(up){await join(email,password);named?.(tidy(String(f.get('name')||'')))}const {error}=await c.auth.signInWithPassword({email,password});if(error)throw error}
  }catch(e){sm(explain((e as Error).message||''))}sb(false)};
  const forgot=async()=>{const email=(document.getElementById('email') as HTMLInputElement).value;if(!email){sm('צריך למלא קודם את האימייל.');return}const {error}=await (await client()).auth.resetPasswordForEmail(email,{redirectTo:location.origin});sm(error?explain(error.message):'אם יש חשבון כזה, נשלח אליו קישור להחלפת סיסמה.')};
  return <form onSubmit={e=>{e.preventDefault();act(new FormData(e.currentTarget))}}>{!first&&<p className="lead">{recover?'בחירת סיסמה חדשה':'עם חשבון, ההתקדמות עוברת בין הטלפון למחשב. מה שנלמד עד עכשיו יישמר.'}</p>}
      {up&&!recover&&<label>איך לקרוא לך?<input name="name" maxLength={20} autoComplete="nickname" pattern=".*\S.*" required/></label>}
      {!recover&&<label>אימייל<input id="email" name="email" type="email" dir="ltr" autoComplete="email" required/></label>}<label>סיסמה<input id="password" name="password" type="password" dir="ltr" minLength={8} autoComplete={up||recover?'new-password':'current-password'} required/>{(up||recover)&&<small>לפחות 8 תווים</small>}</label>{(up||recover)&&<label>שוב הסיסמה<input name="again" type="password" dir="ltr" minLength={8} autoComplete="new-password" required/></label>}
      <button className="go" disabled={busy}>{recover?'שמירה':up?'הרשמה':'התחברות'}</button>{!recover&&<div><button type="button" className="link" onClick={()=>{su(!up);sm('')}}>{up?'יש לי כבר חשבון':'לפתוח חשבון חדש'}</button>{!up&&<button type="button" className="link" onClick={forgot}>שכחתי סיסמה</button>}</div>}</form>;
}
function Me({abc,ses,sync,s,out,recover,named,onRecovered}:{abc:(on:boolean)=>void;named:(n:string)=>void;ses:Session|null;sync:string;s:State;out:()=>void;recover:boolean;onRecovered:()=>void}){
  const [m,sm]=useState(''),[ask,sa]=useState(false);
  return <Tab who={s.me?.look??'verbs'} title={s.me?.name||'החשבון שלי'}><div className="big sm"><div><b><Badge n="flame"/>{streak(s.days)}</b><span>ימים ברצף</span></div><div><b><Badge n="bolt"/>{xp(s)}</b><span>נקודות</span></div><div><b>{Object.values(s.words).filter(w=>w.b>0).length}</b><span>מילים מוכרות</span></div></div>
    <a className={s.me?.look?'ghost btn':'go'} href="#/self">{s.me?.look?'לשנות שם או דמות':'לבחור שם ודמות'}</a>
    {!enabled?<p className="lead">ההתקדמות נשמרת בדפדפן הזה. סנכרון בין מכשירים יופעל כשהאתר יחובר לחשבון.</p>
    :ses&&!recover?<><p className="lead">מחובר/ת כ־<bdi>{ses.user.email}</bdi>. {sync==='err'?'הסנכרון האחרון לא הצליח. ההתקדמות שמורה כאן, וננסה שוב.':sync==='busy'?'מסנכרן...':'ההתקדמות מסונכרנת.'}</p>
      {ask?<><p>{sync==='err'?'יש התקדמות שעוד לא סונכרנה. ביציאה היא תימחק מהמכשיר הזה.':'ביציאה ההתקדמות תוסר מהמכשיר הזה ותישאר בחשבון.'}</p><button className="ghost" onClick={async()=>{const {error}=await (await client()).auth.signOut({scope:'local'});if(!error)out()}}>לצאת</button> <button className="link" onClick={()=>sa(false)}>ביטול</button></>:<button className="ghost" onClick={()=>sa(true)}>יציאה מהחשבון</button>}</>
    :<Account recover={recover} named={named} onRecovered={onRecovered} say={sm}/>}
    <p role="status" className="hint">{m}</p>
    <label className="switch"><input type="checkbox" checked={!!s.abc?.on} onChange={e=>abc(e.target.checked)}/>ללמוד גם לקרוא ערבית{s.abc?.on&&<small>{Object.values(s.letters).filter(w=>w.b>0).length} מתוך {LETTERS.length} אותיות</small>}</label><Sounds/>
    <section className="about"><details><summary>איך קוראים את התעתיק</summary><ul><li><b className="ar sm">ח'</b> כמו כ' רפויה, ב"אוכל".</li><li><b className="ar sm">ח</b> עמוקה מהגרון, כמו במבטא תימני.</li><li><b className="ar sm">ע'</b> קרוב לר' ישראלית.</li><li><b className="ar sm">ג'</b> כמו ב"ג'ירפה".</li><li><b className="ar sm">ר</b> מתגלגלת, בקצה הלשון.</li><li><b className="ar sm">פ</b> תמיד רפה, כמו ב"סוף". אין P.</li></ul></details>
      <details><summary>אותה מילה, כמה מבטאים</summary><p>בעיר הק' נעלמת: "{FIRST.he}". בחלק מהכפרים ואצל דרוזים היא נשארת: "{FIRST.q}". אצל בדואים היא הופכת לג' קשה: "{FIRST.b}". המשמעות זהה, מה הוא אמר?</p></details>
      <details><summary>על התוכן והקולות</summary><p>הניב הוא פלסטיני עירוני. המילים נבדקו מול <a href="https://aclanthology.org/2022.wanlp-1.13">Maknuune</a>, לקסיקון אקדמי של הניב, ומול <a href="https://tfaddalu.com/tools/palestinian-arabic-frequency-list">רשימת השכיחויות של Tfaddalu</a> (CC BY 4.0). המשפטים נכתבו לאתר, והקולות ממוחשבים: המודלים <a href="https://huggingface.co/OpenVoiceOS/phoonnx_ar-SA_dii_espeak">dii</a> ו־<a href="https://huggingface.co/OpenVoiceOS/phoonnx_ar-SA_miro_espeak_V2">miro</a> של OpenVoiceOS ו־TigreGotico. ההקלטות ברישיון <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>, לשימוש לא מסחרי. דובר או דוברת ילידיים עוד לא עברו עליהם.</p></details>
      <details><summary>פרטיות</summary><p>בחשבון נשמרים השם והדמות, האימייל, הסיסמה (מוצפנת) וההתקדמות. בלי חשבון, ההתקדמות נשמרת רק בדפדפן הזה. הקלטות הקול לא נשלחות לשום מקום ונמחקות מיד. אין פרסומות ואין מעקב.</p></details></section><By/></Tab>;
}
const Sounds=()=>{const [on,so]=useState(fx.fxOn);return <label className="switch"><input type="checkbox" checked={on} onChange={e=>{fx.setFx(e.target.checked);so(e.target.checked);if(e.target.checked)fx.good()}}/>צלילי משחק</label>};
