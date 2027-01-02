import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {registerHooks} from 'node:module';
registerHooks({load(u,c,n){return /(content|central|riders)\.json$/.test(u)?{format:'module',shortCircuit:true,source:'export default '+readFileSync(new URL(u),'utf8')}:n(u,c)}});
const {empty,grade,streak,merge,dayKey}=await import('../src/state.ts');
const {UNITS,WORDS,half}=await import('../src/content.ts');
const {lesson,placement,plain,review,pairs}=await import('../src/exercises.ts');
const {LINES,CENTRAL,lineOf}=await import('../src/lines.ts');
const {search}=await import('../src/search.ts');
test('streak survives until the end of the next day',()=>{
  const now=new Date(2026,11,30,9),d=(n:number)=>dayKey(new Date(2026,11,30-n));
  assert.equal(streak({[d(0)]:5,[d(1)]:5},now),2);assert.equal(streak({[d(1)]:5,[d(2)]:5},now),2);assert.equal(streak({[d(2)]:5},now),0);
});
test('spaced repetition',()=>{
  const a=grade(undefined,true,0);assert.equal(a.b,1);assert.equal(grade(a,true,1).b,1);assert.equal(grade(a,true,a.due).b,2);assert.ok(grade({b:5,due:0,s:0},false,10).b<=1);
});
test('a miss fixed in the same lesson counts as known, due soon',()=>{let w=grade(undefined,false,0);assert.equal(w.b,0);w=grade(w,true,1);assert.equal(w.b,1);assert.ok(w.due<=6e5)});
test('merge keeps both devices',()=>{
  const a={...empty(),done:{x:1},days:{d:10},words:{w:{b:1,due:1,s:1}}},b={...empty(),start:2,done:{y:2},days:{d:20},words:{w:{b:3,due:1,s:5}}},m=merge(a,b);
  assert.deepEqual(m.done,{x:1,y:2});assert.equal(m.days.d,20);assert.equal(m.words.w.b,3);assert.equal(m.start,2);assert.deepEqual(merge(m,b),m);
});
test('every lesson is solvable and every clip exists',()=>{
  for(let r=0;r<20;r++)for(const u of UNITS)for(let s=0;s<4;s++)for(const e of lesson(u,s)){
    if(e.k==='hear'||e.k==='pick'){assert.equal(e.opts.length,4);assert.ok(e.opts.includes(e.w));assert.equal(new Set(e.opts.map(o=>o.forms[0].g)).size,4)}
    if(e.k==='means'){assert.equal(e.opts.length,3);assert.ok(e.opts.includes(plain(e.s.g)));assert.ok(e.opts.every(o=>!/[.?!]/.test(o)))}
    if(e.k==='build')for(const t of e.s.t)assert.ok(e.tiles.some(x=>x.he===t.he));
  }
  const clips=UNITS.flatMap(u=>[...u.words.flatMap(w=>[...w.forms.flatMap(f=>f.a),...(w.q?.a??[])]),...u.sents.map(s=>s.a),...u.call.lines.map(l=>l.a),...(u.listen?.lines.map(l=>l.a)??[])]).concat(Object.values(CENTRAL).flatMap(c=>c.lines.map(l=>l.a)));
  for(const c of clips)assert.ok(existsSync(`public/audio/${c}.mp3`),c);
  assert.equal(placement(3).length,6);assert.equal(review([...WORDS.keys()]).length,12);
});
test('lookup finds words the way people spell them',()=>{
  for(const [t,id] of [['וינכ','ween'],['וינק','ween'],['כיפק','kiif'],['אינשאללה','inshalla'],['חמדולילה','hamdilla'],['קהווה','ahwe'],['אהוה','ahwe'],['בידי','biddi'],['זלמה','zalame'],['הלא','halla2'],['טריק','road'],['בוכרה','bukra'],['כלאס','khalas'],['מניחה','mnih'],['יעני','yaani'],['שו','shu']])
    assert.ok(search(t).slice(0,3).some(h=>h.w.id===id),t+' → '+search(t).map(h=>h.w.id));
  assert.equal(search('מכונית כביסה').length,0);
});

test('a tile puts its own word on the line, and every tile can be heard',async()=>{
  const {UNITS,SPOKEN}=await import('../src/content.ts'),{lesson}=await import('../src/exercises.ts');
  for(let n=0;n<20;n++)for(const u of UNITS)for(const e of lesson(u,2))if(e.k==='build'){
    e.tiles.forEach((t,i)=>{assert.equal(t.id,i);assert.ok(SPOKEN.has(t.he),t.he)});
    for(const t of e.s.t)assert.ok(e.tiles.some(x=>x.he===t.he));
  }
});
test('xp doubles from the fifth right answer in a row',async()=>{
  const {answerXp}=await import('../src/state.ts');assert.deepEqual([1,4,5,9].map(answerXp),[1,1,2,2]);
});

test('the view outside follows the clock',async()=>{
  const {ride,outside,right,summed}=await import('../src/ride.ts');
  assert.deepEqual([4,6,12,17,21].map(h=>ride(new Date(2026,6,5,h)).part),['night','morning','day','evening','night']);
  for(let d=1;d<31;d++)assert.equal(ride(new Date(2026,6,d,12)).rain,false);
  assert.ok(Array.from({length:30},(_,d)=>ride(new Date(2026,0,d+1,12)).rain).includes(true));
  assert.ok(outside({part:'day',rain:false})&&right(5,0)!==right(4,0)&&summed(3,3)!==summed(1,3));
});
test('matching shows a word both to a man and to a woman, and never two alike',()=>{
  for(const u of UNITS)for(const ws of [u.words.slice(0,half(u)),u.words.slice(half(u))])for(let i=0;i<40;i++){
    const ps=pairs(ws),f=ps.map(p=>p.w.forms[p.f]);assert.equal(ps.length,5);
    assert.equal(new Set(f.map(x=>x.g)).size,5);assert.equal(new Set(f.map(x=>x.he)).size,5);
    if(ws.some(w=>w.mf))assert.ok(ps.some(p=>p.w.mf&&ps.filter(q=>q.w===p.w).length===2),u.id);
  }
});
test('the call that never waits brings nothing new, and says each word to catch at least twice',()=>{
  const taught=new Set<string>(),met=new Set<string>();
  const check=(c:{pick:string[];lines:{t:{he:string;w?:string}[]}[]})=>{
    const said=c.lines.flatMap(l=>l.t);
    for(const t of said)assert.ok((t.w&&taught.has(t.w))||met.has(t.w??t.he)||t.w===undefined&&NAMES.includes(t.he.replace(/[\u0591-\u05c7]/g,'')),t.he);
    assert.equal(c.pick.length,6);for(const p of c.pick)assert.ok(taught.has(p)&&said.filter(t=>t.w===p).length>=2,p)};
  const NAMES=['דאנא','סאמי','ו','בתכסי'];   // two names, "and", and "by taxi", which are the same in Hebrew
  for(const u of UNITS){u.words.forEach(w=>taught.add(w.id));for(const x of [...u.sents,...u.call.lines])for(const t of x.t)met.add(t.w??t.he);
    if(u.listen)check(u.listen);const l=LINES.find(l=>l.units.at(-1)===u);if(l&&CENTRAL[l.id])check(CENTRAL[l.id])}
});
test('every passenger rides exactly one line, in the order of the course',()=>{
  assert.deepEqual(LINES.flatMap(l=>l.units).map(u=>u.id),UNITS.map(u=>u.id));
  for(const [k,c] of Object.entries(CENTRAL)){const l=LINES.find(l=>l.id===k)!,ids=l.units.map(u=>u.id);for(const x of c.lines)assert.ok(ids.includes(x.who!),x.who);
    const known=new Set(LINES.slice(0,LINES.indexOf(l)+1).flatMap(l=>l.units).flatMap(u=>u.words.map(w=>w.id)));for(const p of c.pick)assert.ok(known.has(p),p)}
  assert.equal(lineOf('nope'),undefined);
});
test('the level check result survives new passengers and a second device',()=>{
  const a={...empty(),start:5,from:'where'};assert.equal(merge(a,empty()).from,'where');assert.equal(merge(empty(),a).from,'where');
});
test('a word known for long comes back rarely',()=>{let w=grade(undefined,true,0);for(let i=0;i<12;i++)w=grade(w,true,w.due);assert.ok(w.due-864e5*200>0);assert.ok(grade(w,true,w.due).due-w.due>=864e5*200)});
test('the later name and character win, and survive a device that has none',()=>{
  const a={...empty(),me:{name:'א',at:1}},b={...empty(),me:{name:'ב',at:2}};
  assert.equal(merge(a,b).me?.name,'ב');assert.equal(merge(b,a).me?.name,'ב');assert.equal(merge(a,empty()).me?.name,'א');assert.equal(merge(empty(),a).me?.name,'א');assert.ok(!('me' in merge(empty(),empty())));
});
const {script}=await import('../src/exercises.ts');const {LETTERS,can,inArabic,spelt}=await import('../src/letters.ts');const {learn}=await import('../src/state.ts');
/** Goes through the whole course and gets everything right. */
const walk=(on:boolean,each:(o:ReturnType<typeof lesson>,s:ReturnType<typeof empty>,u:typeof UNITS[number],k:number)=>void)=>{
  let s={...empty(),...(on?{abc:{on:true,at:1}}:{})};
  for(const u of UNITS)for(let k=0;k<4;k++){const o=lesson(u,k,s);each(o,s,u,k);
    s=learn(s,o.flatMap(e=>e.k==='glyph'?[{id:'abc:'+e.c,ok:true}]:'w' in e&&e.w&&e.k!=='letter'&&e.k!=='intro'?[{id:e.w.id,ok:true}]:e.k==='match'?e.ps.map(p=>({id:p.w.id,ok:true})):[]))}
  return s;
};
test('every word and sentence can be written with the letters that are taught',()=>{
  const all=new Set(LETTERS.map(l=>l.c));assert.equal(new Set(LETTERS.map(l=>l.he)).size,LETTERS.length);
  for(const w of WORDS.values())for(const f of w.forms)assert.ok(spelt(f.ar).size&&can(f.ar,all),f.he+' '+f.ar);
  for(const u of UNITS)for(const s of [...u.sents,...u.call.lines])assert.ok(can(inArabic(s),all)&&!/undefined/.test(inArabic(s)));
});
test('without script nothing of it appears; with it, every letter is taught once and nothing is read before its letters',()=>{
  walk(false,o=>assert.ok(!o.some(e=>['letter','glyph','read','spell'].includes(e.k)||'s' in e&&e.s===true||'ar' in e)));
  const taught=new Set<string>();
  const s=walk(true,o=>{for(const e of o){
    if(e.k==='letter'){assert.ok(!taught.has(e.c));taught.add(e.c)}
    if(e.k==='glyph'){assert.ok(e.opts.includes(e.c)&&e.opts.length>1&&new Set(e.opts).size===e.opts.length);e.opts.forEach(c=>assert.ok(taught.has(c)))}
    if(e.k==='read')assert.ok(can(e.w.forms[0].ar,taught)&&e.opts.includes(e.w)&&new Set(e.opts.map(x=>x.forms[0].g)).size===e.opts.length);
    if(e.k==='spell'){assert.ok(e.opts.length>2&&e.opts.includes(e.w)&&new Set(e.opts.map(x=>x.forms[0].ar)).size===e.opts.length);e.opts.forEach(x=>assert.ok(can(x.forms[0].ar,taught)))}
    if(e.k==='means'&&e.ar)assert.ok(can(e.ar,taught))}});
  assert.equal(Object.keys(s.letters).length,LETTERS.length);
  assert.deepEqual(merge(empty(),s).letters,s.letters);assert.equal(merge({...empty(),abc:{on:false,at:5}},s).abc!.on,false);
});
test('words from earlier passengers open every lesson',()=>{walk(false,(o,_,u,k)=>{if(u!==UNITS[0])for(const e of o.slice(0,3))assert.ok((e.k==='hear'||e.k==='pick')&&!u.words.includes(e.w),u.id+k)})});
test('a sentence may be said in another order that is surely fine, and a mistake says what was different',async()=>{
  const {built,orders,said,plain}=await import('../src/exercises.ts');
  const s=UNITS.flatMap(u=>u.sents).find(x=>x.g==='עכשיו מגיע.')!,he=s.t.map(t=>t.he);
  assert.deepEqual(built(s,he),{ok:true});assert.ok(built(s,[...he].reverse()).ok&&built(s,[...he].reverse()).why);
  const miss=built(s,he.slice(1));assert.ok(!miss.ok&&miss.why!.startsWith('חסר: '+he[0]+' = '+s.t[0].g));
  for(const u of UNITS)for(const x of u.sents){
    const own=x.t.map(t=>t.he);assert.ok(said(plain(x.g)).includes(' = '));
    for(const o of orders(x)){assert.deepEqual([...o].sort(),[...own].sort());assert.notDeepEqual(o,own)}
    for(let i=0;i<own.length;i++){const r=built(x,own.filter((_,j)=>j!==i));assert.ok(!r.ok&&r.why&&!r.why.includes('= undefined')&&!/= ( |$)/.test(r.why),x.g)}
  }
});
