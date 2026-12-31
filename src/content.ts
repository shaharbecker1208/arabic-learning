import raw from './content.json';
export type Form={he:string;/** In Arabic script. */ar:string;g:string;a:[string,string]};
export type Item={id:string;/** Plain text, and Arabic that can be heard. */note:(string|{he:string;a:[string,string]})[];alias:string[];forms:Form[];/** The two forms that differ only by man or woman. */mf?:[number,number];/** The same word where qaf is still said as q. */q?:{he:string;a:[string,string]}};
export type Tok={he:string;g:string;/** In Arabic script. A taught word keeps it with its form. */ar?:string;/** Only on small words that are not taught on their own. */a?:[string,string];w?:string;p?:string};
export type Sent={v:string;t:Tok[];g:string;a:string};
export type Line=Sent&{who?:string;s:string};
/** The sixth stop, and the terminal of a line, where who says which passenger speaks: a call that never waits. pick: the words to catch. */
export type Listen={scene:string;pick:string[];gift:string;q:string;opts:string[];lines:Line[]};
export type Unit={id:string;title:string;sub:string;words:Item[];sents:Sent[];call:{title:string;scene:string;q:string;opts:string[];lines:Line[]};listen?:Listen};
export const UNITS=raw as unknown as Unit[];
export const WORDS=new Map(UNITS.flatMap(u=>u.words.map(w=>[w.id,w] as const)));
export const STOPS=['מילים ראשונות','עוד מילים','משפטים','לדבר','השיחה'];
export const text=(t:Tok[])=>t.map(x=>x.he+(x.p||'')).join(' ');
export const half=(u:Unit)=>Math.ceil(u.words.length/2);
/** The word on the opening screen. Swap it for the site's name once that is chosen. */
export const FIRST={he:'שׁוּ אָאל?',g:'מה הוא אמר?',a:'1ab5e3e654',q:'שׁוּ קָאל?',qa:'b8a16da4d3',b:'שׁוּ גָאל?',ba:'a4987cbeaf'};
/** The recording of each single word, by its spelling: [man, woman]. */
export const SPOKEN=new Map<string,[string,string]>(UNITS.flatMap(u=>[...[...u.sents,...u.call.lines].flatMap(s=>s.t.flatMap(t=>t.a?[[t.he,t.a] as [string,[string,string]]]:[])),...u.words.flatMap(w=>w.forms.map(f=>[f.he,f.a] as [string,[string,string]]))]));
/** How to read a sign that Hebrew does not have, told once: at the first word that uses it. */
export const READ=new Map<string,string>();
{const told=new Set<string>(),strip=(s:string)=>s.replace(/[\u0591-\u05c7]/g,'');
for(const u of UNITS)for(const w of u.words)for(const [r,t] of [[/ח'/,"ח' נשמעת כמו כ' רפויה, כמו ב\"אוכל\"."],[/ח(?!')/,'ח נשמעת עמוק מהגרון, כמו במבטא תימני.'],[/ע'/,"ע' נשמעת קרוב לר' ישראלית."],[/ג'/,"ג' נשמעת כמו ב\"ג'ירפה\"."]] as const)
  if(!told.has(t)&&!READ.has(w.id)&&r.test(strip(w.forms[0].he))){told.add(t);READ.set(w.id,t)}}
export const UNIT_OF=new Map(UNITS.flatMap(u=>u.words.map(w=>[w.id,u.id] as const)));
/** Which voice, m or f, speaks each clip. */
export const VOICE=new Map<string,string>(UNITS.flatMap(u=>[...u.words.flatMap(w=>[...w.forms,...(w.q?[w.q]:[]),...w.note.filter(x=>typeof x!=='string')].flatMap(f=>[[f.a[0],'m'],[f.a[1],'f']] as [string,string][])),...[...u.sents,...u.call.lines,...u.listen?.lines??[]].map(s=>[s.a,s.v] as [string,string])]));

/** Sentences where a word that is not taught is heard for the first time. Only there the text is shown at once. */
export const FRESH=new Set<string>();
{const met=new Set<string>();UNITS.forEach((u,i)=>{for(const s of [...u.sents,...u.call.lines])for(const t of s.t){const late=!t.w||UNITS.findIndex(x=>x.id===UNIT_OF.get(t.w!))>i;if(late&&!met.has(t.he)){met.add(t.he);FRESH.add(s.a)}}})}
