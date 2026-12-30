let el:HTMLAudioElement|null=null,bus:HTMLAudioElement|null=null;
/** Tells listeners which clip is sounding, so the passenger's mouth can move with it. */
const subs=new Set<()=>void>();let now:string|null=null;
const set=(k:string|null)=>{if(now!==k){now=k;subs.forEach(f=>f())}};
export const current=()=>now;
export const watch=(f:()=>void)=>{subs.add(f);return()=>{subs.delete(f)}};
const player=()=>el??=new Audio();
export const url=(k:string)=>`/audio/${k}.mp3`;
/** Plays a clip and resolves when it ends (or fails), so calls can chain lines. */
export function play(k:string,rate=1,vol=1):Promise<boolean>{
  const a=player();a.onended=a.onerror=null;a.pause();a.src=url(k);a.volume=vol;a.playbackRate=rate;a.preservesPitch=true;
  set(k);
  return new Promise(res=>{const r=(ok:boolean)=>{if(now===k)set(null);res(ok)};a.onended=()=>r(true);a.onerror=()=>r(false);a.onpause=()=>{if(!a.ended)r(false)};a.play().catch(()=>r(false))});
}
export const stop=()=>{el?.pause();set(null)};
export function noise(on:boolean){
  if(!on){bus?.pause();return}
  if(!bus){bus=new Audio('/audio/bus.mp3');bus.loop=true;bus.volume=.45}
  bus.play().catch(()=>{});
}
