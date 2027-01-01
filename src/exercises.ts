import {FRESH,UNITS,WORDS,half,text,type Item,type Sent,type Unit} from './content.ts';
import {LETTERS,alike,can,inArabic,metBy} from './letters.ts';
import {toReturn,type State} from './state.ts';
/** One form of a word, to be matched with its meaning. */
export type Pair={w:Item;f:number};
export type Ex=
 |{k:'intro';w:Item;s?:boolean}   // s: also, or only, in Arabic script
 |{k:'letter';c:string;w?:Item}
 |{k:'glyph';c:string;opts:string[]}
 |{k:'read'|'spell';w:Item;opts:Item[];cs:string[]}   // from script to meaning, from sound to script
 |{k:'hear'|'pick';w:Item;opts:Item[];alt?:boolean;s?:boolean}   // alt: said with a q, as in the villages
 |{k:'accent';w:Item}
 |{k:'match';ps:Pair[]}
 |{k:'means';s:Sent;opts:string[];ar?:string}   // ar: the sentence is read, not heard
 |{k:'build';s:Sent;tiles:{he:string;id:number}[]}   // id is the tile's place in the shuffled list
 |{k:'catch';s:Sent;opts:{id:string;g:string}[];ans:string[]}
 |{k:'speak';he:string;g:string;a:string;ids:string[]};
export const shuffle=<T,>(a:T[]):T[]=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r};
const all=()=>[...WORDS.values()];
function others(w:Item,pool:Item[],n:number){
  const seen=new Set([w.forms[0].g]),o:Item[]=[];
  for(const x of [...shuffle(pool),...shuffle(all())]){if(o.length===n)break;if(seen.has(x.forms[0].g)||x.id===w.id)continue;seen.add(x.forms[0].g);o.push(x)}
  return o;
}
export const q=(k:'hear'|'pick',w:Item,pool:Item[],alt=false):Ex=>({k,w,alt,opts:shuffle([w,...others(w,pool,3)])});
const bare=(s:string)=>s.replace(/[.,?!]/g,'');
/** A translation as an answer. Its punctuation is gone: a question mark would give the right one away. */
export const plain=(g:string)=>g.replace(/[.?!…]+$/,'').replace(/[.?!…]+(?=\s)/g,',');
const means=(s:Sent,pool:Sent[]):Ex=>({k:'means',s,opts:shuffle([plain(s.g),...shuffle([...new Set(pool.map(x=>plain(x.g)))].filter(g=>g!==plain(s.g))).slice(0,2)])});
function build(s:Sent,u:Unit):Ex{
  const own=s.t.map(t=>t.he),ex=shuffle(u.words.map(w=>w.forms[0].he).filter(h=>!own.includes(h))).slice(0,2);
  return {k:'build',s,tiles:shuffle([...own,...ex]).map((he,id)=>({he,id}))};
}
const later=(id:string,u:Unit)=>UNITS.findIndex(x=>x.words.some(w=>w.id===id))>UNITS.indexOf(u);
function caught(s:Sent,u:Unit):Ex|null{
  const ans=[...new Set(s.t.map(t=>t.w).filter((x):x is string=>!!x&&!later(x,u)))];if(!ans.length)return null;
  const no=shuffle(u.words.filter(w=>!ans.includes(w.id))).slice(0,3);
  return {k:'catch',s,ans,opts:shuffle([...ans,...no.map(w=>w.id)].map(id=>({id,g:s.t.find(t=>t.w===id)?.g??WORDS.get(id)!.forms[0].g})))};
}
/** Five pairs. A word said differently to a man and to a woman comes with both, because telling them apart is the exercise. */
export function pairs(ws:Item[]):Pair[]{
  const o:Pair[]=[],r=shuffle(ws),add=(w:Item,fs:number[])=>{const n=fs.map(f=>w.forms[f]);if(o.length+fs.length<=5&&!o.some(p=>n.some(x=>x.g===p.w.forms[p.f].g||x.he===p.w.forms[p.f].he)))fs.forEach(f=>o.push({w,f}))};
  r.filter(w=>w.mf).slice(0,2).forEach(w=>add(w,w.mf!));
  r.filter(w=>!o.some(p=>p.w===w)).sort((a,b)=>+!!a.mf-+!!b.mf).forEach(w=>add(w,[0]));
  if(o.length<5)r.forEach(w=>w.forms[1]&&!o.some(p=>p.w===w&&p.f===1)&&add(w,[1]));   // a short lesson: other forms fill in
  return shuffle(o);
}
/** A few words from earlier passengers. This is how a word comes back until it stays. */
const back=(s:State,u:Unit,n:number):Ex[]=>{
  const ws=toReturn(s,new Set(u.words.map(w=>w.id)),n,k=>WORDS.has(k)).map(k=>WORDS.get(k)!),pool=Object.keys(s.words).flatMap(k=>WORDS.get(k)??[]);
  return ws.map((w,i)=>q(i%2?'pick':'hear',w,pool));
};
/** Reading, for whoever chose it. One new letter in a lesson, as long as the last ones are not in a tangle, and only words already known by ear. */
export function script(s:State,u:Unit,stop:number):Ex[]{
  const have=LETTERS.filter(l=>s.letters[l.c]),weak=have.filter(l=>s.letters[l.c].b<1);
  const next=LETTERS.filter(l=>!s.letters[l.c]).slice(0,weak.length>2?0:have.length?1:2),now=new Set([...have,...next].map(l=>l.c)),o:Ex[]=[];
  const met=metBy(u,stop,id=>(s.words[id]?.b??0)>0),ok=shuffle(met.filter(w=>can(w.forms[0].ar,now)));
  const glyph=(c:string):Ex=>{const near=alike(c).filter(x=>now.has(x));return {k:'glyph',c,opts:shuffle([c,...[...shuffle(near),...shuffle([...now].filter(x=>x!==c&&!near.includes(x)))].slice(0,3)])}};
  for(const l of next)o.push({k:'letter',c:l.c,w:ok.find(w=>w.forms[0].ar.includes(l.c))??met.find(w=>w.forms[0].ar.includes(l.c))});
  for(const l of next)o.push(glyph(l.c));
  // the letters that need it most
  [...have].sort((a,b)=>s.letters[a.c].b-s.letters[b.c].b||s.letters[a.c].due-s.letters[b.c].due).slice(0,next.length?1:2).forEach(l=>o.push(glyph(l.c)));
  const first=next.map(l=>l.c),ws=[...ok].sort((a,b)=>+first.some(c=>b.forms[0].ar.includes(c))-+first.some(c=>a.forms[0].ar.includes(c))),uniq=(w:Item,p:Item[])=>{const g=new Set([w.forms[0].g]),a=new Set([w.forms[0].ar]);return p.filter(x=>{const f=x.forms[0];if(g.has(f.g)||a.has(f.ar))return false;g.add(f.g);a.add(f.ar);return true})};
  const cs=(w:Item)=>[...w.forms[0].ar].filter(c=>first.includes(c));
  ws.slice(0,next.length?1:2).forEach(w=>o.push({k:'read',w,cs:cs(w),opts:shuffle([w,...uniq(w,shuffle(met)).slice(0,3)])}));
  const sp=ws[next.length?1:2]??ws[0],alt=sp?uniq(sp,ok):[];
  if(alt.length>1)o.push({k:'spell',w:sp,cs:cs(sp),opts:shuffle([sp,...alt.slice(0,3)])});
  return o;
}
/** With script on, whatever can already be read is also shown the way it is written. */
function written(ex:Ex,have:Set<string>):Ex{
  if(ex.k==='intro')return can(ex.w.forms[0].ar,have)?{...ex,s:true}:ex;
  if(ex.k==='pick')return ex.opts.every(w=>can(w.forms[0].ar,have))&&new Set(ex.opts.map(w=>w.forms[0].ar)).size===ex.opts.length?{...ex,s:true}:ex;
  return ex;
}
export function lesson(u:Unit,stop:number,s?:State):Ex[]{
  const o=[...(s?back(s,u,stop<2?3:5):[]),...own(u,stop,!!s&&Object.keys(s.words).some(k=>!u.words.some(w=>w.id===k)))];
  if(!s?.abc?.on)return o;
  const have=new Set(Object.keys(s.letters).filter(c=>s.letters[c].b>0));
  let read=0;
  return [...o.map(ex=>{
    // two sentences in each lesson of sentences are read instead of heard
    if(stop===2&&ex.k==='means'&&read<2){const ar=inArabic(ex.s);if(ex.s.t.length>1&&!FRESH.has(ex.s.a)&&can(ar,have)){read++;return {...ex,ar}}}
    return written(ex,have)}),...(stop<3?script(s,u,stop):[])];
}
function own(u:Unit,stop:number,short:boolean):Ex[]{
  const h=half(u);
  if(stop<2){
    const ws=stop?u.words.slice(h):u.words.slice(0,h),pool=stop?u.words:ws,o:Ex[]=[],n=ws.length,ask=(i:number)=>{if(ws[i])o.push(q(i%2?'pick':'hear',ws[i],pool))};
    let told=false;
    // a word is asked about only after another one came in between, so the answer is remembered and not just repeated
    ws.forEach((w,i)=>{o.push({k:'intro',w});if(w.q&&!told&&u.id==='where'){told=true;o.push({k:'accent',w})}if(i)o.push(q('hear',ws[i-1],pool));ask(i-3)});
    ask(n-3);o.push(q('hear',ws[n-1],pool));
    o.push({k:'match',ps:pairs(ws)});
    // the words from before take the place of the last round
    if(!short)shuffle(ws).slice(0,3).forEach((w,i)=>o.push(q(i%2?'hear':'pick',w,pool)));
    ws.filter(w=>w.q).forEach(w=>o.push(q('hear',w,pool,true)));
    return o;
  }
  if(stop===2){
    const o:Ex[]=[];
    for(const s of u.sents){o.push(means(s,u.sents));if(s.t.length>1)o.push(build(s,u))}
    for(const s of shuffle(u.sents.filter(s=>s.t.length>1)).slice(0,3)){const c=caught(s,u);if(c)o.push(c)}
    return o;
  }
  return u.sents.map(s=>({k:'speak' as const,he:s.t.map(t=>t.he+(t.p||'')).join(' '),g:s.g,a:s.a,ids:s.t.flatMap(t=>t.w?[t.w]:[])}))
    .flatMap((x,i):Ex[]=>[x,i%2?q('pick',u.words[i],u.words):means(u.sents[i],u.sents)]);
}
export const review=(ids:string[]):Ex[]=>{const ws=ids.map(i=>WORDS.get(i)).filter((w):w is Item=>!!w).slice(0,12);return shuffle(ws).map((w,i)=>q(i%3===2?'pick':'hear',w,ws))};
// two listening questions per unit, in order; the learner starts at the first unit with a miss
export const placement=(max:number)=>UNITS.slice(0,max).flatMap((u,i)=>shuffle(u.words).slice(0,2).map(w=>({unit:i,ex:q('hear',w,u.words)})));
export {bare};

/** What was chosen instead, so that a mistake says something. By spelling, and by translation. */
const SAID=new Map<string,string>(),HE=new Map<string,string>();
for(const u of UNITS){for(const w of u.words)for(const f of w.forms)if(!HE.has(f.he))HE.set(f.he,f.g);for(const s of [...u.sents,...u.call.lines]){SAID.set(plain(s.g),text(s.t));for(const t of s.t)if(!HE.has(t.he))HE.set(t.he,t.g)}}
export const said=(g:string)=>SAID.has(g)?`${SAID.get(g)} = ${g}`:g;
const TIME=new Set(['bukra','today','halla2','imbareh','subuh','leel','a7ad','jum3a']),ASK=new Set(['shu','miin','leesh','kiif','emta','ween','inno','inshalla','sabt','khamis']);
const TIED=new Set(['min','mish','baad','qabl','willa','yimkin','la2']);   // these hold on to the word after them
/** The other order that is surely fine too: a word of time moves from one end of its clause to the other. */
export function orders(s:Sent):string[][]{
  const o:string[][]=[],ts=s.t;
  for(let a=0;a<ts.length;){
    let b=a;while(b<ts.length-1&&!ts[b].p)b++;
    const c=ts.slice(a,b+1),turn=(n:typeof c)=>o.push([...ts.slice(0,a),...n,...ts.slice(b+1)].map(t=>t.he)),time=(i:number)=>TIME.has(c[i].w??''),free=c.length>1&&!c.some(t=>ASK.has(t.w??'')||t.he==='וּ');
    // not when the word before belongs to it, as in "not tomorrow" or "from today"
    if(free&&time(0)&&!time(1)&&!TIED.has(c[1].w??''))turn([...c.slice(1),c[0]]);
    else if(free&&time(c.length-1)&&!TIED.has(c[c.length-2].w??'')&&!time(c.length-2))turn([c[c.length-1],...c.slice(0,-1)]);
    a=b+1;
  }
  return o;
}
/** A sentence put together from tiles: is it right, and if not, what is different about it. */
export function built(s:Sent,mine:string[]):{ok:boolean;why?:string}{
  const want=s.t.map(t=>t.he),same=(a:string[])=>a.join('|')===mine.join('|');
  if(same(want))return {ok:true};
  if(orders(s).some(same))return {ok:true,why:'גם הסדר שלך נכון. כאן אמרו:'};
  const extra=[...mine],miss=want.filter(w=>{const i=extra.indexOf(w);if(i<0)return true;extra.splice(i,1);return false}),t=(h:string)=>`${h} = ${s.t.find(x=>x.he===h)?.g??HE.get(h)??''}`;
  return {ok:false,why:!extra.length&&!miss.length?'המילים נכונות, רק הסדר שונה ממה ששמעת.':miss.length+extra.length>2?undefined:[...miss.map(h=>'חסר: '+t(h)),...extra.map(h=>'מיותר: '+t(h))].join(' · ')};   // more than two: the answer itself is clearer
}
