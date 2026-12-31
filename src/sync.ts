import type {SupabaseClient,Session} from '@supabase/supabase-js';
import {merge,type State} from './state.ts';
const url=import.meta.env.VITE_SUPABASE_URL as string|undefined,key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string|undefined;
export const enabled=!!(url&&key);
let c:Promise<SupabaseClient>|null=null;
export const client=()=>c??=import('@supabase/supabase-js').then(m=>m.createClient(url!,key!));
export type {Session};
const part=(f:()=>string|null)=>{try{return f()}catch{return null}};
/** Someone signed in here before. Read straight from storage, so that a ride without reception is never locked. */
export const member=()=>enabled&&!!part(()=>localStorage.getItem(`sb-${new URL(url!).hostname.split('.')[0]}-auth-token`));
/** An account is needed to learn, but only while anyone can really open one: as long as the project insists on
    confirming by email, and has no mail server of its own, new people would be stuck outside. */
export const gated=()=>enabled&&part(()=>localStorage.getItem('elkhat-gate'))==='1';
export const checkGate=async()=>{if(!enabled)return false;try{const r=await fetch(url+'/auth/v1/settings',{headers:{apikey:key!}});if(!r.ok)return gated();const j=await r.json(),on=j.mailer_autoconfirm===true&&!j.disable_signup;part(()=>{localStorage.setItem('elkhat-gate',on?'1':'0');return null});return on}catch{return gated()}};
/** Read, merge, write. Safe to call from several devices: merge never drops progress. */
export async function push(local:State,uid:string):Promise<State>{
  const s=await client(),{data,error}=await s.from('learner_state').select('state').eq('user_id',uid).maybeSingle();
  if(error)throw error;
  const m=merge(local,data?.state as State|undefined);
  const r=await s.from('learner_state').upsert({user_id:uid,state:m,updated_at:new Date().toISOString()});
  if(r.error)throw r.error;
  return m;
}
export const explain=(m:string)=>/not authorized/i.test(m)?'אי אפשר לשלוח כרגע מייל לכתובת הזאת.':/invalid.*email|email.*invalid/i.test(m)?'משהו לא תקין בכתובת האימייל.':/invalid login/i.test(m)?'האימייל או הסיסמה לא נכונים.':/already registered/i.test(m)?'כבר יש חשבון עם האימייל הזה. אפשר להתחבר.':/not confirmed/i.test(m)?'צריך לאשר את האימייל. נשלח אליך קישור.':/at least|weak/i.test(m)?'הסיסמה קצרה או חלשה מדי. לפחות 8 תווים.':/rate limit|seconds/i.test(m)?'יותר מדי ניסיונות. כדאי לחכות כמה דקות.':/fetch|network/i.test(m)?'אין חיבור לרשת כרגע.':'משהו השתבש. אפשר לנסות שוב.';
