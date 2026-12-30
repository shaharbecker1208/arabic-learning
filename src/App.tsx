import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {play} from './audio.ts';
import {STOPS,UNITS,WORDS,half} from './content.ts';
import {lesson,placement,review,type Ex} from './exercises.ts';
import {dayKey,dueWords,empty,GOAL,grade,known,load,merge,save,streak,xp,type State} from './state.ts';
import {client,enabled,explain,push,type Session} from './sync.ts';
import {Lesson,type Result} from './Lesson.tsx';
import {Call,Heard,share} from './Call.tsx';
import {Scene} from './Scene.tsx';
import {search} from './search.ts';
import {Icon} from './Icon.tsx';
const go=(h:string)=>{location.hash=h};
const useHash=()=>{const [h,s]=useState(location.hash.slice(1)||'/');useEffect(()=>{const f=()=>{s(location.hash.slice(1)||'/');window.scrollTo(0,0)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);return h};
const Mark=()=><span className="mark">Arabic Learning</span>;

export function App(){
  const [s,set]=useState<State>(load),h=useHash(),[ses,ss]=useState<Session|null>(null),[sync,sy]=useState<'idle'|'busy'|'ok'|'err'>('idle'),[recover,srec]=useState(false);
  const [end,se]=useState<null|{xp:number;right:number;total:number;title:string;first:boolean}>(null),ref=useRef(s);
  ref.current=s;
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
  const finish=(id:string|null,title:string,r:Result[],right:number,total:number)=>{
    const gain=10+right,d=dayKey(),was=!!s.days[d];
    update(x=>{const words={...x.words};for(const y of r)words[y.id]=grade(words[y.id],y.ok); // in order: a miss that is then fixed ends as known, due soon

      return {...x,words,done:id?{...x.done,[id]:x.done[id]??Date.now()}:x.done,days:{...x.days,[d]:(x.days[d]||0)+gain}}});
    se({xp:gain,right,total,title,first:!was});go('/done');
  };
  const [,a,b,c]=h.split('/');
  const plan=useMemo<Ex[]>(()=>{if(a==='l'){const u=UNITS.find(u=>u.id===b);return u&&+c<4?lesson(u,+c):[]}if(a==='review-run')return review([...new Set([...dueWords(ref.current),...Object.keys(ref.current.words).sort((x,y)=>ref.current.words[x].b-ref.current.words[y].b)])]);return[]},[h]);
  if(s.start===null)return <Start onDone={(n,ok)=>{update(x=>{const words={...x.words};UNITS.slice(0,n).forEach(u=>u.words.forEach(w=>{words[w.id]??={b:2,due:Date.now()+2*864e5,s:Date.now()}}));ok.forEach(id=>{words[id]=grade(words[id],true)});return {...x,start:n,words}});go('/')}} login={()=>{update(x=>({...x,start:0}));go('/me')}}/>;
  if(a==='l'){
    const u=UNITS.find(u=>u.id===b);
    if(u&&+c===4)return <Call key={h} u={u} s={s} onExit={()=>go('/')} onFinish={ok=>finish(`${b}-4`,u.call.title,ok?[...new Set(u.call.lines.flatMap(l=>l.t.flatMap(t=>t.w&&known(s,t.w)?[t.w]:[])))].map(id=>({id,ok:true})):[],ok?5:0,5)}/>;
    if(u&&plan.length)return <Lesson key={h} plan={plan} title={u.title} onExit={()=>go('/')} onFinish={(r,x,t)=>finish(`${b}-${c}`,u.title,r,x,t)}/>;
  }
  if(a==='review-run'&&plan.length)return <Lesson key={h} plan={plan} title="חזרה" onExit={()=>go('/review')} onFinish={(r,x,t)=>finish(null,'חזרה',r,x,t)}/>;
  if(a==='done'&&end)return <Done e={end} n={streak(s.days)} s={s}/>;
  const tab=a||'';
  return <div className="shell">{tab==='calls'?<Calls s={s}/>:tab==='heard'?<Lookup s={s} up={update}/>:tab==='review'?<Review s={s}/>:tab==='me'?<Me ses={ses} sync={sync} s={s} recover={recover} onRecovered={()=>srec(false)} out={()=>set(empty())}/>:<Home s={s}/>}
    <nav aria-label="ניווט ראשי">{([['','path','הקו'],['calls','phone','שיחות'],['heard','ear','מה שמעתי?'],['review','again','חזרה']] as const).map(([k,i,t])=><a key={k} href={'#/'+k} aria-current={tab===k?'page':undefined}><Icon n={i}/>{t}{k==='review'&&dueWords(s).length>0&&<em>{dueWords(s).length}</em>}</a>)}</nav></div>;
}

const LEVELS=[['מתחילים מאפס','יאללה, אהלן, ואולי וואלה.',0],['יש כמה מילים','ברכות, "איפה", "רוצה".',5],['אפשר לעקוב אחרי שיחה פשוטה','חסר ביטחון ואוצר מילים.',10]] as const;
function Start({onDone,login}:{onDone:(n:number,ok:string[])=>void;login:()=>void}){
  const [max,sm]=useState<number|null>(null),t=useMemo(()=>placement(max??0),[max]);
  const [r,sr]=useState<null|{n:number;ok:string[]}>(null);
  if(r)return <main className="start"><Scene/><section><h1>{r.n?`מתחילים מתחנה ${r.n+1}: ${UNITS[r.n].title}`:'מתחילים מהתחנה הראשונה'}</h1><p>{r.n?'התחנות הקודמות נשארות פתוחות, ומילים מהן יחזרו בחזרות.':'ככה בונים אוזן מהיסוד. בכל שיעור כמה דקות.'}</p><button className="go" onClick={()=>onDone(r.n,r.ok)}>לדרך</button></section></main>;
  if(max)return <Lesson once plan={t.map(x=>x.ex)} title="בדיקת רמה" onExit={()=>sm(null)} onFinish={(_,__,___,first)=>{let n=0;while(n<max&&t.every((x,i)=>x.unit!==n||first[i]))n++;sr({n:Math.min(n,UNITS.length-1),ok:t.flatMap((x,i)=>first[i]&&x.ex.k==='hear'?[x.ex.w.id]:[])})}}/>;
  return <main className="start"><Scene/><section><Mark/><h1>להבין את השיחה שליד המושב</h1><p>ערבית מדוברת, בתעתיק עברי. קודם מקשיבים, אחר כך מדברים. כמה ערבית יש כבר?</p>
    <div className="opts">{LEVELS.map(([t,d,n])=><button key={n} onClick={()=>n?sm(n):sr({n:0,ok:[]})}><b>{t}</b><small>{d}{n?' בדיקת שמיעה קצרה תמצא את התחנה המתאימה.':''}</small></button>)}</div>
    {enabled&&<button className="link" onClick={login}>יש לי כבר חשבון</button>}</section></main>;
}
function nextStop(s:State){
  const order=[...UNITS.slice(s.start??0),...UNITS.slice(0,s.start??0)];
  for(const u of order)for(let i=0;i<5;i++)if(!s.done[`${u.id}-${i}`])return {u,i};
  return null;
}
function Home({s}:{s:State}){
  const n=nextStop(s),today=s.days[dayKey()]||0,sk=streak(s.days),u=n?.u??UNITS[UNITS.length-1],all=Math.round(UNITS.reduce((a,u)=>a+share(u,s),0)/UNITS.length);
  const line=useMemo(()=>[...u.call.lines].filter(l=>l.s==='near').sort((a,b)=>b.t.length-a.t.length)[0],[u]);
  return <><header className="hero"><div className="top"><Mark/><span className="stat"><Icon n="flame"/><b>{sk}</b> {sk===1?'יום':'ימים'}</span><a className="me" href="#/me" aria-label="החשבון שלי"><Icon n="user"/></a></div>
    <div className="stage"><Scene/><button className="bubble" onClick={()=>play(line.a)} aria-label="להשמיע את מה שהנוסע אומר"><Heard l={line} s={s}/><Icon n="sound"/></button></div></header>
    <main className="home"><section className="now"><div><h1>{n?`${u.title}`:'כל התחנות הושלמו'}</h1><p>{n?`${STOPS[n.i]}, ${n.i+1} מתוך 5`:'עכשיו כדאי לחזור על שיחות עם רעש של אוטובוס.'}</p></div><a className="go" href={n?`#/l/${u.id}/${n.i}`:'#/calls'}>{n?'להמשיך':'לשיחות'}</a></section>
    <section className="prog"><div><b>{all}%</b><span>מהמילים בשיחות כבר מוכרות</span><div className="bar"><i style={{width:all+'%'}}/></div></div><div><b>{today}<small>/{GOAL}</small></b><span>{today>=GOAL?'היעד היומי הושלם':'נקודות היום'}</span><div className="bar"><i style={{width:Math.min(today/GOAL*100,100)+'%'}}/></div></div></section>
    <ol className="route">{UNITS.map((x,k)=>{const d=[0,1,2,3,4].filter(i=>s.done[`${x.id}-${i}`]).length,cur=n?.u===x;return <li key={x.id} className={(d===5?'full':'')+(cur?' cur':'')}><span className="dot">{d===5?<Icon n="check"/>:k+1}</span><details open={cur}><summary><b>{x.title}</b><small>{x.sub}</small>{!!d&&d<5&&<em>{d}/5</em>}</summary>
      <div className="stops">{STOPS.map((t,i)=>{const ok=!!s.done[`${x.id}-${i}`];return <a key={i} href={`#/l/${x.id}/${i}`} className={ok?'ok':cur&&n?.i===i?'next':''}><span>{ok?<Icon n="check"/>:<Icon n={i===4?'phone':i===3?'mic':'ear'}/>}</span>{i<2?`${i?x.words.length-half(x):half(x)} ${t}`:t}</a>})}</div></details></li>})}</ol></main></>;
}
const Calls=({s}:{s:State})=><main className="page"><h1>שיחות מהאוטובוס</h1><p className="lead">אפשר לחזור לכל שיחה, עם רעש ברקע או רק עם הצד שיושב ליד.</p><ul className="calls">{UNITS.map(u=>{const p=share(u,s);return <li key={u.id}><a href={`#/l/${u.id}/4`}><span className="pic"><Icon n="phone"/></span><div><b>{u.call.title}</b><small>{u.call.scene}</small><div className="bar"><i style={{width:p+'%'}}/></div></div><strong>{p}%<small>מוכר</small></strong></a></li>})}</ul></main>;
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
const Done=({e,n,s}:{e:{xp:number;right:number;total:number;title:string;first:boolean};n:number;s:State})=><main className="done"><section><h1>{e.title}: הושלם</h1><div className="big"><div><b>{e.xp}</b><span>נקודות</span></div>{e.total>0&&<div><b>{Math.round(e.right/e.total*100)}%</b><span>בניסיון ראשון</span></div>}<div><b>{n}</b><span>{n===1?'יום ברצף':'ימים ברצף'}</span></div></div>
  <p>{e.first?'הרצף היומי נשמר להיום.':`עד עכשיו: ${xp(s)} נקודות.`} {Object.values(s.words).filter(w=>w.b>0).length} מילים כבר מוכרות לך.</p><a className="go" href="#/">המשך</a></section></main>;

function Me({ses,sync,s,out,recover,onRecovered}:{ses:Session|null;sync:string;s:State;out:()=>void;recover:boolean;onRecovered:()=>void}){
  const [up,su]=useState(false),[m,sm]=useState(''),[busy,sb]=useState(false),[ask,sa]=useState(false);
  const act=async(f:FormData)=>{sb(true);sm('');try{const c=await client(),email=String(f.get('email')||''),password=String(f.get('password')||'');
    if(recover){const {error}=await c.auth.updateUser({password});if(error)throw error;onRecovered();sm('הסיסמה הוחלפה.')}
    else if(up){const {data,error}=await c.auth.signUp({email,password,options:{emailRedirectTo:location.origin}});if(error)throw error;if(!data.session)sm('כמעט שם: נשלח קישור לאימייל כדי לאשר את החשבון.')}
    else{const {error}=await c.auth.signInWithPassword({email,password});if(error)throw error}
  }catch(e){sm(explain((e as Error).message||''))}sb(false)};
  const forgot=async()=>{const email=(document.getElementById('email') as HTMLInputElement).value;if(!email){sm('צריך למלא קודם את האימייל.');return}const {error}=await (await client()).auth.resetPasswordForEmail(email,{redirectTo:location.origin});sm(error?explain(error.message):'אם יש חשבון כזה, נשלח אליו קישור להחלפת סיסמה.')};
  return <main className="page"><h1>החשבון שלי</h1><div className="big sm"><div><b>{streak(s.days)}</b><span>ימים ברצף</span></div><div><b>{xp(s)}</b><span>נקודות</span></div><div><b>{Object.values(s.words).filter(w=>w.b>0).length}</b><span>מילים מוכרות</span></div></div>
    {!enabled?<p className="lead">ההתקדמות נשמרת בדפדפן הזה. סנכרון בין מכשירים יופעל כשהאתר יחובר לחשבון.</p>
    :ses&&!recover?<><p className="lead">מחובר/ת כ־<bdi>{ses.user.email}</bdi>. {sync==='err'?'הסנכרון האחרון לא הצליח. ההתקדמות שמורה כאן, וננסה שוב.':sync==='busy'?'מסנכרן...':'ההתקדמות מסונכרנת.'}</p>
      {ask?<><p>{sync==='err'?'יש התקדמות שעוד לא סונכרנה. ביציאה היא תימחק מהמכשיר הזה.':'ביציאה ההתקדמות תוסר מהמכשיר הזה ותישאר בחשבון.'}</p><button className="ghost" onClick={async()=>{const {error}=await (await client()).auth.signOut({scope:'local'});if(!error)out()}}>לצאת</button> <button className="link" onClick={()=>sa(false)}>ביטול</button></>:<button className="ghost" onClick={()=>sa(true)}>יציאה מהחשבון</button>}</>
    :<form onSubmit={e=>{e.preventDefault();act(new FormData(e.currentTarget))}}><p className="lead">{recover?'בחירת סיסמה חדשה':'עם חשבון, ההתקדמות עוברת בין הטלפון למחשב. מה שנלמד עד עכשיו יישמר.'}</p>
      {!recover&&<label>אימייל<input id="email" name="email" type="email" dir="ltr" autoComplete="email" required/></label>}<label>סיסמה<input id="password" name="password" type="password" dir="ltr" minLength={8} autoComplete={up||recover?'new-password':'current-password'} required/></label>
      <button className="go" disabled={busy}>{recover?'שמירה':up?'פתיחת חשבון':'התחברות'}</button>{!recover&&<div><button type="button" className="link" onClick={()=>{su(!up);sm('')}}>{up?'יש לי כבר חשבון':'לפתוח חשבון חדש'}</button>{!up&&<button type="button" className="link" onClick={forgot}>שכחתי סיסמה</button>}</div>}</form>}
    <p role="status" className="hint">{m}</p>
    <section className="about"><h2>איך קוראים את התעתיק</h2><ul><li><b className="ar sm">ח'</b> כמו כ' רפויה, ב"אוכל".</li><li><b className="ar sm">ח</b> עמוקה מהגרון, כמו במבטא תימני.</li><li><b className="ar sm">ע'</b> קרוב לר' ישראלית.</li><li><b className="ar sm">ג'</b> כמו ב"ג'ירפה".</li><li><b className="ar sm">ר</b> מתגלגלת, בקצה הלשון.</li><li><b className="ar sm">פ</b> תמיד רפה, כמו ב"סוף". אין P.</li></ul>
      <h2>על התוכן</h2><p>הניב הוא פלסטיני עירוני. המילים נבדקו מול <a href="https://aclanthology.org/2022.wanlp-1.13">Maknuune</a>, לקסיקון אקדמי של הניב, ומול <a href="https://tfaddalu.com/tools/palestinian-arabic-frequency-list">רשימת השכיחויות של Tfaddalu</a> (CC BY 4.0). המשפטים נכתבו לאתר, והקולות ממוחשבים (המודל Piper kareem, ערבית ירדנית). דובר או דוברת ילידיים עוד לא עברו עליהם.</p></section></main>;
}
