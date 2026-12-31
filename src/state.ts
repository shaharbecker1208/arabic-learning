import type {Look} from './people.ts';
export type Word={b:number;due:number;s:number};            // box, due time, last seen
/** from: the unit the level check chose. It is an id, so new units can be added anywhere. */
/** What the learner is called and looks like. The later change wins. */
export type Self={name:string;look?:Look;at:number};
export type State={me?:Self;start:number|null;from?:string;done:Record<string,number>;words:Record<string,Word>;days:Record<string,number>;heard:Record<string,number>;
  /** Learning to read Arabic script too: only by choice. Unset until asked. */abc?:{on:boolean;at:number};letters:Record<string,Word>};
export const empty=():State=>({start:null,done:{},words:{},days:{},heard:{},letters:{}});
export const GOAL=30;
const DAY=864e5,GAP=[0,1,2,4,8,16,32,64,128,256];   // long gaps at the end: with a thousand words, the daily review must stay short
export const TOP=GAP.length-1;
export const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export function grade(w:Word|undefined,ok:boolean,now=Date.now()):Word{
  const b=ok?Math.min((w?.b??0)+(w&&w.due>now?0:1),TOP):Math.min(w?.b??0,1);   // practising early never inflates the box
  const nb=ok?Math.max(b,1):b;
  return {b:nb,due:ok?(w&&w.due>now?w.due:now+GAP[nb]*DAY):now+6e5,s:now};
}
export function streak(days:Record<string,number>,now=new Date()):number{
  const d=new Date(now);d.setHours(12,0,0,0);
  if(!days[dayKey(d)])d.setDate(d.getDate()-1);
  let n=0;while(days[dayKey(d)]){n++;d.setDate(d.getDate()-1)}
  return n;
}
/** XP: one for each right answer, two from the fifth in a row; ten for finishing, five more for no mistakes. */
export const answerXp=(run:number)=>run>=5?2:1;
export const LESSON_XP=10,PERFECT_XP=5;
export const xp=(s:State)=>Object.values(s.days).reduce((a,b)=>a+b,0);
export const known=(s:State,id?:string)=>!!id&&(s.words[id]?.b??0)>0;
export const dueWords=(s:State,now=Date.now())=>Object.keys(s.words).filter(k=>s.words[k].due<=now).sort((a,b)=>s.words[a].due-s.words[b].due);
const join=<T,>(a:Record<string,T>,b:Record<string,T>,f:(x:T,y:T)=>T)=>{const o={...a};for(const k in b)o[k]=k in o?f(o[k],b[k]):b[k];return o};
export function merge(a:State,b:Partial<State>|null|undefined):State{
  const c={...empty(),...(b||{})};
  const from=a.from??c.from;
  const me=(a.me?.at??0)>=(c.me?.at??0)?a.me:c.me;
  const abc=(a.abc?.at??0)>=(c.abc?.at??0)?a.abc:c.abc;
  return {...(me?{me}:{}),...(abc?{abc}:{}),letters:join(a.letters,c.letters,(x,y)=>y.s>x.s?y:x),...(from?{from}:{}),start:a.start===null?c.start:c.start===null?a.start:Math.max(a.start,c.start),done:join(a.done,c.done,Math.min),words:join(a.words,c.words,(x,y)=>y.s>x.s?y:x),
    days:join(a.days,c.days,Math.max),heard:join(a.heard,c.heard,Math.max)};
}
const K='elkhat';
export const load=():State=>{try{return merge(empty(),JSON.parse(localStorage.getItem(K)||'null'))}catch{return empty()}};
export const save=(s:State)=>{try{localStorage.setItem(K,JSON.stringify(s))}catch{/* private mode */}};
/** What a lesson teaches, added to what is known. Letters come with their own mark. In order: a miss that is then fixed ends as known, due soon. */
export const learn=(x:State,r:{id:string;ok:boolean}[]):State=>{const words={...x.words},letters={...x.letters};for(const y of r){const [o,k]=y.id.startsWith('abc:')?[letters,y.id.slice(4)]:[words,y.id];o[k]=grade(o[k],y.ok)}return {...x,words,letters}};
/** Words to open a lesson with: those that are due, then those not heard for the longest time.
 *  A day late matters more for a new word than for one that is known for a month. */
export const toReturn=(s:State,not:Set<string>,n:number,has:(id:string)=>boolean)=>{const now=Date.now(),late=(k:string)=>(now-s.words[k].due)/GAP[Math.max(s.words[k].b,1)],due=dueWords(s,now).sort((a,b)=>late(b)-late(a));return [...new Set([...due,...Object.keys(s.words).sort((a,b)=>s.words[a].s-s.words[b].s)])].filter(k=>has(k)&&!not.has(k)).slice(0,n)};
