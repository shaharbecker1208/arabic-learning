import type {Look} from './people.ts';
export type Word={b:number;due:number;s:number};            // box, due time, last seen
/** from: the unit the level check chose. It is an id, so new units can be added anywhere. */
/** What the learner is called and looks like. The later change wins. */
export type Self={name:string;look?:Look;at:number};
export type State={me?:Self;start:number|null;from?:string;done:Record<string,number>;words:Record<string,Word>;days:Record<string,number>;heard:Record<string,number>};
export const empty=():State=>({start:null,done:{},words:{},days:{},heard:{}});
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
  return {...(me?{me}:{}),...(from?{from}:{}),start:a.start===null?c.start:c.start===null?a.start:Math.max(a.start,c.start),done:join(a.done,c.done,Math.min),words:join(a.words,c.words,(x,y)=>y.s>x.s?y:x),
    days:join(a.days,c.days,Math.max),heard:join(a.heard,c.heard,Math.max)};
}
const K='elkhat';
export const load=():State=>{try{return merge(empty(),JSON.parse(localStorage.getItem(K)||'null'))}catch{return empty()}};
export const save=(s:State)=>{try{localStorage.setItem(K,JSON.stringify(s))}catch{/* private mode */}};
