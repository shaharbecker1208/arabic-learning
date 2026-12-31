import {useState} from 'react';
import {Face,Outside} from './Face.tsx';
import {Icon} from './Icon.tsx';
import type {Hair,Look} from './people.ts';
import type {Self as Me} from './state.ts';
const HAIR:[Hair,string][]=[['short','קצר'],['curly','תלתלים'],['long','ארוך'],['bun','אסוף'],['bald','קירח/ת'],['scarf','כיסוי ראש'],['cap','כובע']];
const TINT:[string,string][]=[['#221816','שחור'],['#4a2f20','חום כהה'],['#7a4a2a','חום'],['#a5502a','ג\'ינג\'י'],['#d9b070','בלונד'],['#a9a49c','אפור'],['#c95f7c','ורוד']];
const CLOTH:[string,string][]=[['#2f3b45','כהה'],['#ece5dc','שמנת'],['#5f7f78','ירוק'],['#b5451b','חימר'],['#d8b46a','חול'],['#7d5a86','סגול']];
const FACE:[Pick<Look,'specs'|'beard'>,string][]=[[{},'בלי תוספות'],[{specs:true},'משקפיים'],[{beard:'mustache'},'שפם'],[{beard:'beard'},'זקן'],[{specs:true,beard:'mustache'},'משקפיים ושפם'],[{specs:true,beard:'beard'},'משקפיים וזקן']];
const TABS=['שיער','צבע','עור','פנים','בגד'];
const covered=(l:Look)=>l.hair==='scarf'||l.hair==='cap';
const any=<T,>(a:T[])=>a[Math.floor(Math.random()*a.length)];
const random=():Look=>({hair:any(HAIR)[0],tint:any(TINT)[0],cloth:any(CLOTH)[0],skin:any([0,1,2,3,4]),shirt:any(CLOTH)[0],...any([{},{},{specs:true}])});
/** Name and character. Every choice is shown as the character itself, wearing it. */
export function Self({me,onSave}:{me?:Me;onSave:(name:string,look:Look)=>void}){
  const [l,sl]=useState<Look>(()=>me?.look??{hair:'short',tint:TINT[1][0],cloth:CLOTH[2][0],skin:1,shirt:CLOTH[0][0]}),[name,sn]=useState(me?.name??''),[tab,st]=useState(0);
  const opts:{t:string;to:Partial<Look>}[]=tab===0?HAIR.map(([hair,t])=>({t,to:{hair}})):tab===1?(covered(l)?CLOTH.map(([cloth,t])=>({t,to:{cloth}})):TINT.map(([tint,t])=>({t,to:{tint}})))
    :tab===2?[0,1,2,3,4].map(skin=>({t:`גוון ${skin+1}`,to:{skin}})):tab===3?FACE.map(([x,t])=>({t,to:{specs:undefined,beard:undefined,...x}})):CLOTH.map(([shirt,t])=>({t,to:{shirt}}));
  return <main className="self"><div className="view"><Outside/><a className="x" href="#/me" aria-label="לסגור בלי לשמור"><Icon n="x"/></a><button className="dice" onClick={()=>sl(random())}>הפתעה</button><div className="who"><Face p={l}/></div></div>
    <form onSubmit={e=>{e.preventDefault();const n=name.trim().replace(/\s+/g,' ');if(n)onSave(n,l)}}>
      <label>השם שלי<input value={name} onChange={e=>sn(e.target.value)} maxLength={20} pattern=".*\S.*" autoComplete="nickname" required/></label>
      <div className="kinds" role="group" aria-label="מה לשנות">{TABS.map((t,i)=><button type="button" key={t} aria-pressed={tab===i} onClick={()=>st(i)}>{t}</button>)}</div>
      <div className="looks" role="group" aria-label={TABS[tab]}>{opts.map(o=>{const x={...l,...o.to};return <button type="button" key={o.t} aria-label={o.t} aria-pressed={(Object.keys(o.to) as (keyof Look)[]).every(k=>l[k]===o.to[k])} onClick={()=>sl(x)}><Face p={x}/></button>})}</div>
      <button className="go">שמירה</button></form></main>;
}
