let el:HTMLAudioElement|null=null;
/** Tells listeners which clip is sounding, so the passenger's mouth can move with it. */
const subs=new Set<()=>void>();let now:string|null=null;
const set=(k:string|null)=>{if(now!==k){now=k;subs.forEach(f=>f())}};
export const current=()=>now;
export const watch=(f:()=>void)=>{subs.add(f);return()=>{subs.delete(f)}};
const player=()=>el??=new Audio();
export const url=(k:string)=>`/audio/${k}.mp3`;
/** Fetch what is about to be heard, so a tunnel in the middle of a call is not felt. */
export const warm=async(ks:string[])=>{for(const k of new Set(ks))await fetch(url(k)).catch(()=>{})};
let turn=0,cut=()=>{};
/** Plays a clip. True when it ended, false when it was stopped. A clip that cannot be fetched is tried once more, and then
 *  counts as heard after a moment for reading, so a weak connection never holds up a call. */
export function play(k:string,rate=1,vol=1):Promise<boolean>{
  cut();const a=player(),me=++turn;a.onended=a.onerror=a.onpause=null;a.pause();a.volume=vol;
  set(k);
  return new Promise(res=>{
    const r=(ok:boolean)=>{if(turn===me&&now===k)set(null);res(ok)};let tries=0;cut=()=>r(false);
    const go=()=>{
      if(turn!==me)return r(false);
      let over=false;const failed=()=>{if(over)return;over=true;a.onpause=null;setTimeout(()=>tries++?r(turn===me):go(),tries?1800:600)};
      a.src=url(k);a.playbackRate=rate;a.preservesPitch=true;
      a.onended=()=>r(true);a.onerror=failed;a.onpause=()=>{if(!a.ended&&!a.error)r(false)};
      a.play().catch(e=>{if(a.error||e.name==='NotSupportedError')failed();else r(false)});
    };go();
  });
}
export const stop=()=>{cut();turn++;el?.pause();set(null)};
