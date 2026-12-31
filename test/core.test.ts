import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {registerHooks} from 'node:module';
registerHooks({load(u,c,n){return u.endsWith('content.json')?{format:'module',shortCircuit:true,source:'export default '+readFileSync(new URL(u),'utf8')}:n(u,c)}});
const {empty,grade,streak,merge,dayKey}=await import('../src/state.ts');
const {UNITS,WORDS,half}=await import('../src/content.ts');
const {lesson,placement,review,pairs}=await import('../src/exercises.ts');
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
    if(e.k==='means'){assert.equal(e.opts.length,3);assert.ok(e.opts.includes(e.s.g))}
    if(e.k==='build')for(const t of e.s.t)assert.ok(e.tiles.some(x=>x.he===t.he));
  }
  const clips=UNITS.flatMap(u=>[...u.words.flatMap(w=>[...w.forms.flatMap(f=>f.a),...(w.q?.a??[])]),...u.sents.map(s=>s.a),...u.call.lines.map(l=>l.a)]);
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
test('the call that never waits uses only the words of its unit, and says each word to catch at least twice',()=>{
  for(const u of UNITS)if(u.listen){const ids=u.words.map(w=>w.id),said=u.listen.lines.flatMap(l=>l.t.map(t=>t.w));
    assert.ok(said.every(w=>w&&ids.includes(w)));assert.equal(u.listen.pick.length,6);
    for(const p of u.listen.pick)assert.ok(said.filter(w=>w===p).length>=2,p)}
});
