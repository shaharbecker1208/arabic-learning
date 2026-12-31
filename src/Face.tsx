import {useSyncExternalStore} from 'react';
import {current,watch} from './audio.ts';
import type {Look} from './people.ts';
const SKIN=['#f0c8a4','#dfae86','#c98f66','#a9714c','#80533a'],SHADE=['#d6a67f','#c48f67','#aa7049','#8a5737','#623d29'],INK='#2b1a16';
export const usePlaying=()=>useSyncExternalStore(watch,current);
export function Face({p,talk=false}:{p:Look;talk?:boolean}){
  const s=SKIN[p.skin],d=SHADE[p.skin],h=p.tint,k=p.hair,mus=k==='mustache'||p.beard==='mustache',brd=k==='beard'||p.beard==='beard',cap=p.cloth??'#2f3b45';
  return <svg className={'face'+(talk?' talk':'')} viewBox="0 0 200 220" aria-hidden="true">
    {k==='scarf'&&<path d="M40 176Q24 28 100 24q76 4 60 152-22 30-60 30t-60-30z" fill={p.cloth?`color-mix(in srgb,${p.cloth} 80%,#000)`:'#ffffff'}/>}
    {k==='long'&&<path d="M44 172Q30 30 100 28q70 2 56 144z" fill={h}/>}
    {k==='bun'&&<circle cx="100" cy="24" r="20" fill={h}/>}
    {k==='curly'&&<path d="M48 104q-18-14-6-32-8-22 14-28 4-22 28-18 16-14 32 0 24-4 28 18 22 6 14 28 12 18-6 32z" fill={h}/>}
    <path d="M14 220q4-62 62-70h48q58 8 62 70z" fill={p.shirt}/>
    <path d="M80 126h40v32q-20 20-40 0z" fill={d}/>
    <path d="M56 78q0-44 44-44t44 44v24q0 44-44 46-44-2-44-46z" fill={s}/>
    {brd&&<path d="M57 98q4 50 43 52 39-2 43-52-8 14-20 12-23-10-46 0-12 2-20-12z" fill={h}/>}
    {k==='scarf'&&<><path d="M50 96Q46 32 100 32t50 64q2 44-22 62 14-22 14-62-6-34-42-36-36 2-42 36 0 40 14 62-24-18-22-62z" fill={p.cloth??'#ece5dc'}/><path d="M62 150q38 24 76 0l8 22q-46 26-92 0z" fill={p.cloth??'#ece5dc'}/></>}
    {(k==='short'||k==='mustache')&&<path d="M52 80Q44 22 104 24q54 2 44 58l-10 2q-2-20-14-28-32 8-58-2-8 8-8 26z" fill={h}/>}
    {k==='long'&&<path d="M54 84Q52 32 100 32t46 52q-16-28-40-34-22 26-52 34z" fill={h}/>}
    {k==='bun'&&<path d="M53 86Q50 30 100 30t47 56q-10-30-47-32-37 2-47 32z" fill={h}/>}
    {k==='curly'&&<path d="M54 82q2-16 14-18 6-10 18-6 12-10 24 0 12-4 20 6 12 2 16 18 4-46-46-50-50 4-46 50z" fill={h}/>}
    {k==='cap'&&<><path d="M52 72Q52 22 100 22t48 50z" fill={cap}/><path d="M44 66h84q14 0 14 10H44q-8-4 0-10z" fill={`color-mix(in srgb,${cap} 74%,#000)`}/></>}
    {(k==='glasses'||k==='doctor')&&<path d="M52 80Q44 26 100 26t48 54q-12-22-30-24-36 2-66 24z" fill={h}/>}
    {k==='beard'&&<><path d="M54 74q-4 4-2 18M146 74q4 4 2 18" stroke={h} strokeWidth="7" strokeLinecap="round"/></>}
    {k==='doctor'&&<><path d="M78 152l22 34 22-34" fill={'var(--t2)'}/><path d="M70 154q-8 40 18 48M130 154q8 34-14 42" stroke={'var(--m)'} strokeWidth="5" fill="none" strokeLinecap="round"/><circle cx="112" cy="200" r="8" fill={'var(--m)'}/></>}
    <g className="eyes"><circle cx="82" cy="92" r="4.5" fill={INK}/><circle cx="118" cy="92" r="4.5" fill={INK}/></g>
      {(k==='glasses'||p.specs)&&<path d="M95 92h10M81 78a14 14 0 1 0 .1 0M119 78a14 14 0 1 0 .1 0" fill="none" stroke={INK} strokeWidth="4"/>}
      {mus&&<path d="M76 114q12-12 24-3 12-9 24 3-12 6-24 2-12 4-24-2z" fill={h}/>}
      {talk?<ellipse className="mouth" cx="100" cy={mus?127:124} rx="12" ry="8" fill={brd?'#e58a7c':'#6d1f24'}/>:<path d={mus?'M88 124q12 9 24 0':'M85 118q15 16 30 0'} stroke={brd?'#f0b3a4':INK} strokeWidth="5" fill="none" strokeLinecap="round"/>}
  </svg>;
}
/** The passenger by the moving window. The bubble slot is filled by the exercise. */
/** The view from the window: sky, sun or moon, town and rain. Its colours follow the hour, set on <html> in App. */
export const Outside=()=><div className="out" aria-hidden="true"><i className="orb"/><svg className="city" viewBox="0 0 1200 330" preserveAspectRatio="xMinYMax slice" aria-hidden="true"><g>{[0,600,1200].map(x=><g key={x} transform={`translate(${x})`}><path d="M0 210q75-70 150 0t150 0 150 0 150 0v120H0z" fill="var(--hill)"/><path d="M0 330v-60h40v-50h60v50h50v-70h70v70h60v-36h60v36h60v-60h50v44h70v-30h40v46h40v60z" fill="var(--town)"/><path className="lit" d="M52 236h10v12H52zM76 252h10v12H76zM166 226h10v12h-10zM190 244h10v12h-10zM294 250h10v12h-10zM352 226h10v12h-10zM470 252h10v12h-10zM532 262h10v12h-10z"/></g>)}</g></svg><i className="rain"/></div>;
export function Stage({p,id,talk,children}:{p:Look;id:string;talk:boolean;children?:React.ReactNode}){
  return <div className="view"><Outside/>
    <div className="who" style={{viewTransitionName:'p-'+id}}><Face p={p} talk={talk}/></div>{children}</div>;
}
