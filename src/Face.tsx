import {useSyncExternalStore} from 'react';
import {current,watch} from './audio.ts';
import type {Person} from './people.ts';
const SKIN=['#c98154','#e0a77c','#8d5534','#d6976a','#b87048'],SHADE=['#a9643f','#c4875b','#6f3f25','#b67648','#965635'],INK='#2b1a26';
export const usePlaying=()=>useSyncExternalStore(watch,current);
/** colour: 0 is a grey stranger, 1 is someone we know. ghost: not met at all. */
export function Face({p,colour=1,talk=false,ghost=false}:{p:Person;colour?:number;talk?:boolean;ghost?:boolean}){
  const g='var(--t4)',s=ghost?'var(--t3)':SKIN[p.skin],d=ghost?'var(--t4)':SHADE[p.skin],h=ghost?g:p.hair==='doctor'||p.hair==='glasses'?'#d9dcd6':INK,c=(x:string)=>ghost?g:x,k=p.hair,hairy=k==='beard'||k==='mustache';
  return <svg className={'face'+(talk?' talk':'')} viewBox="0 0 200 220" aria-hidden="true" style={ghost?undefined:{filter:`grayscale(${(1-colour).toFixed(2)})`}}>
    {k==='scarf'&&<path d="M40 176Q24 28 100 24q76 4 60 152-22 30-60 30t-60-30z" fill={c('var(--t1)')}/>}
    {k==='long'&&<path d="M44 172Q30 30 100 28q70 2 56 144z" fill={h}/>}
    {k==='bun'&&<circle cx="100" cy="24" r="20" fill={h}/>}
    {k==='curly'&&<path d="M48 104q-18-14-6-32-8-22 14-28 4-22 28-18 16-14 32 0 24-4 28 18 22 6 14 28 12 18-6 32z" fill={h}/>}
    <path d="M14 220q4-62 62-70h48q58 8 62 70z" fill={c(p.shirt)}/>
    <path d="M80 126h40v32q-20 20-40 0z" fill={d}/>
    <path d="M56 78q0-44 44-44t44 44v24q0 44-44 46-44-2-44-46z" fill={s}/>
    {k==='scarf'&&<><path d="M50 96Q46 32 100 32t50 64q2 44-22 62 14-22 14-62-6-34-42-36-36 2-42 36 0 40 14 62-24-18-22-62z" fill={c('var(--t3)')}/><path d="M62 150q38 24 76 0l8 22q-46 26-92 0z" fill={c('var(--t3)')}/></>}
    {(k==='short'||k==='mustache')&&<path d="M52 80Q44 22 104 24q54 2 44 58l-10 2q-2-20-14-28-32 8-58-2-8 8-8 26z" fill={h}/>}
    {k==='long'&&<path d="M54 84Q52 32 100 32t46 52q-16-28-40-34-22 26-52 34z" fill={h}/>}
    {k==='bun'&&<path d="M53 86Q50 30 100 30t47 56q-10-30-47-32-37 2-47 32z" fill={h}/>}
    {k==='curly'&&<path d="M54 82q2-16 14-18 6-10 18-6 12-10 24 0 12-4 20 6 12 2 16 18 4-46-46-50-50 4-46 50z" fill={h}/>}
    {k==='cap'&&<><path d="M52 72Q52 22 100 22t48 50z" fill={c('var(--d)')}/><path d="M44 66h84q14 0 14 10H44q-8-4 0-10z" fill={c('var(--dd)')}/></>}
    {(k==='glasses'||k==='doctor')&&<path d="M52 80Q44 26 100 26t48 54q-12-22-30-24-36 2-66 24z" fill={h}/>}
    {k==='beard'&&<><path d="M57 98q4 50 43 52 39-2 43-52-8 14-20 12-23-10-46 0-12 2-20-12z" fill={h}/><path d="M54 74q-4 4-2 18M146 74q4 4 2 18" stroke={h} strokeWidth="7" strokeLinecap="round"/></>}
    {k==='doctor'&&<><path d="M78 152l22 34 22-34" fill={c('var(--t2)')}/><path d="M70 154q-8 40 18 48M130 154q8 34-14 42" stroke={c('var(--m)')} strokeWidth="5" fill="none" strokeLinecap="round"/><circle cx="112" cy="200" r="8" fill={c('var(--m)')}/></>}
    {!ghost&&<><g className="eyes"><circle cx="82" cy="92" r="4.5" fill={INK}/><circle cx="118" cy="92" r="4.5" fill={INK}/></g>
      {k==='glasses'&&<path d="M95 92h10M81 78a14 14 0 1 0 .1 0M119 78a14 14 0 1 0 .1 0" fill="none" stroke={INK} strokeWidth="4"/>}
      {k==='mustache'&&<path d="M76 114q12-12 24-3 12-9 24 3-12 6-24 2-12 4-24-2z" fill={h}/>}
      {talk?<ellipse className="mouth" cx="100" cy={k==='mustache'?127:124} rx="12" ry="8" fill={hairy?'#e58a7c':'#6d1f24'}/>:<path d={k==='mustache'?'M88 124q12 9 24 0':'M85 118q15 16 30 0'} stroke="#fff" strokeWidth="5.5" fill="none" strokeLinecap="round"/>}</>}
  </svg>;
}
/** The passenger by the moving window. The bubble slot is filled by the exercise. */
export function Stage({p,id,colour,talk,children}:{p:Person;id:string;colour:number;talk:boolean;children?:React.ReactNode}){
  return <div className="view"><svg className="city" viewBox="0 0 1200 330" preserveAspectRatio="xMinYMax slice" aria-hidden="true"><g>{[0,600,1200].map(x=><g key={x} transform={`translate(${x})`}><path d="M0 210q75-70 150 0t150 0 150 0 150 0v120H0z" fill="var(--t3)"/><path d="M0 330v-60h40v-50h60v50h50v-70h70v70h60v-36h60v36h60v-60h50v44h70v-30h40v46h40v60z" fill="var(--t4)"/></g>)}</g></svg>
    <div className="who" style={{viewTransitionName:'p-'+id}}><Face p={p} colour={colour} talk={talk}/></div>{children}</div>;
}
