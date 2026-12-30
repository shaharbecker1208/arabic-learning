/** Short synthesized game sounds. No files, and silent when the learner turns them off. */
let c:AudioContext|null=null;
const K='elkhat-fx';
export const fxOn=()=>{try{return localStorage.getItem(K)!=='0'}catch{return true}};
export const setFx=(v:boolean)=>{try{localStorage.setItem(K,v?'1':'0')}catch{/* private mode */}};
function tone(f:number[],gain:number,step=.09,len=.3){
  if(!fxOn())return;
  try{
    c??=new AudioContext();if(c.state==='suspended')c.resume();
    f.forEach((x,i)=>{const o=c!.createOscillator(),g=c!.createGain(),t=c!.currentTime+i*step;o.frequency.value=x;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);g.connect(c!.destination);o.start(t);o.stop(t+len+.02)});
  }catch{/* no audio */}
}
/** The chime climbs with every right answer in a row. */
export const good=(run=0)=>{const k=1.0595**Math.min(run*2,12);tone([523*k,659*k,784*k],.09)};
export const bad=()=>tone([196,165],.08);
/** The two-note chime of a bus stop. */
export const ding=()=>tone([880,698],.08,.2,.5);
export const win=()=>tone([523,659,784,1047,1319],.1,.11,.5);
