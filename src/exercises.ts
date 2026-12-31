import {UNITS,WORDS,half,type Item,type Sent,type Unit} from './content.ts';
/** One form of a word, to be matched with its meaning. */
export type Pair={w:Item;f:number};
export type Ex=
 |{k:'intro';w:Item}
 |{k:'hear'|'pick';w:Item;opts:Item[];alt?:boolean}   // alt: said with a q, as in the villages
 |{k:'accent';w:Item}
 |{k:'match';ps:Pair[]}
 |{k:'means';s:Sent;opts:string[]}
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
const means=(s:Sent,pool:Sent[]):Ex=>({k:'means',s,opts:shuffle([s.g,...shuffle([...new Set(pool.map(x=>x.g))].filter(g=>g!==s.g)).slice(0,2)])});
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
  return shuffle(o);
}
export function lesson(u:Unit,stop:number):Ex[]{
  const h=half(u);
  if(stop<2){
    const ws=stop?u.words.slice(h):u.words.slice(0,h),pool=stop?u.words:ws,o:Ex[]=[];
    let told=false;
    ws.forEach((w,i)=>{o.push({k:'intro',w});if(w.q&&!told&&u.id==='where'){told=true;o.push({k:'accent',w})}o.push(q('hear',w,pool));if(i>1)o.push(q(i%2?'pick':'hear',ws[i-2],pool))});
    o.push({k:'match',ps:pairs(ws)});
    shuffle(ws).slice(0,3).forEach((w,i)=>o.push(q(i%2?'hear':'pick',w,pool)));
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
