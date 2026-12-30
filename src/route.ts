import {useEffect,useRef,useState} from 'react';
import {flushSync} from 'react-dom';
const read=()=>location.hash.slice(1)||'/';
export const go=(h:string)=>{location.hash=h};
/** Runs a change of screen as one movement: a passenger glides from their seat into the scene. */
export function glide(f:()=>void){
  if(!document.startViewTransition||matchMedia('(prefers-reduced-motion:reduce)').matches||document.hidden)return f();
  document.startViewTransition(()=>flushSync(f)).finished.catch(()=>{});
}
type Cover=(from:string,to:string,then:()=>void)=>boolean;
/** cover may put a slide over the change; it returns false to let the screens glide instead. */
export const useHash=(cover:Cover)=>{
  const [h,s]=useState(read),at=useRef(h),c=useRef(cover);c.current=cover;
  useEffect(()=>{const swap=()=>{const to=read();at.current=to;s(to);window.scrollTo(0,0)};const f=()=>{if(!c.current(at.current,read(),swap))glide(swap)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);
  return h;
};
