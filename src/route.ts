import {useEffect,useState} from 'react';
import {flushSync} from 'react-dom';
const read=()=>location.hash.slice(1)||'/';
export const go=(h:string)=>{location.hash=h};
/** Runs a change of screen as one movement: a passenger glides from their seat into the scene. */
export function glide(f:()=>void){
  if(!document.startViewTransition||matchMedia('(prefers-reduced-motion:reduce)').matches||document.hidden)return f();
  document.startViewTransition(()=>flushSync(f)).finished.catch(()=>{});
}
export const useHash=()=>{
  const [h,s]=useState(read);
  useEffect(()=>{const f=()=>glide(()=>{s(read());window.scrollTo(0,0)});addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);
  return h;
};
