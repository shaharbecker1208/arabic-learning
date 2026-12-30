import {WORDS,type Item} from './content.ts';
// People type what they heard, so look-alike sounds count as nearly equal.
const FIN:Record<string,string>={ך:'כ',ם:'מ',ן:'נ',ף:'פ',ץ:'צ'};
const GROUPS=['כקחה','תטד','אעהר','סצזש','בפו','גז','מנ'];
export const norm=(s:string)=>s.normalize('NFD').replace(/[\u0591-\u05c7]/g,'').replace(/[^א-ת ]/g,'').replace(/[ךםןףץ]/g,c=>FIN[c]).trim();
const weak=(c:string)=>'אהויע'.includes(c)?.35:1;
const sub=(a:string,b:string)=>a===b?0:GROUPS.some(g=>g.includes(a)&&g.includes(b))?.35:weak(a)<1&&weak(b)<1?.4:1.2;
export function dist(a:string,b:string){
  let p=[0];for(const c of b)p.push(p[p.length-1]+weak(c));
  for(const x of a){const n=[p[0]+weak(x)];for(let j=0;j<b.length;j++)n.push(Math.min(p[j+1]+weak(x),n[j]+weak(b[j]),p[j]+sub(x,b[j])));p=n}
  return p[p.length-1];
}
export type Hit={w:Item;f:number;d:number};
export function search(t:string):Hit[]{
  const n=norm(t).replace(/ /g,'');if(n.length<2)return[];
  const o:Hit[]=[];
  for(const w of WORDS.values()){
    let best=9,f=0;
    w.forms.forEach((x,i)=>{const d=dist(n,norm(x.he).replace(/ /g,''));if(d<best){best=d;f=i}});
    for(const a of w.alias){const d=dist(n,norm(a).replace(/ /g,''));if(d<best){best=d;f=0}}
    if(best/Math.max(n.length,2)<=.34)o.push({w,f,d:best});
  }
  o.sort((a,b)=>a.d-b.d);
  return o.filter(h=>h.d<=o[0].d+.5).slice(0,5);
}
