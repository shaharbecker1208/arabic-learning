let el:HTMLAudioElement|null=null,bus:HTMLAudioElement|null=null;
const player=()=>el??=new Audio();
export const url=(k:string)=>`/audio/${k}.mp3`;
/** Plays a clip and resolves when it ends (or fails), so calls can chain lines. */
export function play(k:string,rate=1,vol=1):Promise<boolean>{
  const a=player();a.onended=a.onerror=null;a.pause();a.src=url(k);a.volume=vol;a.playbackRate=rate;a.preservesPitch=true;
  return new Promise(r=>{a.onended=()=>r(true);a.onerror=()=>r(false);a.onpause=()=>{if(!a.ended)r(false)};a.play().catch(()=>r(false))});
}
export const stop=()=>{el?.pause()};
export function noise(on:boolean){
  if(!on){bus?.pause();return}
  if(!bus){bus=new Audio('/audio/bus.mp3');bus.loop=true;bus.volume=.45}
  bus.play().catch(()=>{});
}
