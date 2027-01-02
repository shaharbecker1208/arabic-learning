"""content.py -> src/content.json + tools/audio.json + docs/verification.md.  Usage: build.py SRC_DIR"""
import json,sys,os,hashlib,re
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
from content import U,GLOSS,CHECKED,REVIEW,QAF,MF,LISTEN,CENTRAL,PEOPLE,WAYS
from phon import hebrew,he_word
from arab import arabic
import verify,course
G={};aud={}
for u in U:
    for id,forms,note,al in u['words']:
        for f,g in forms: G.setdefault(f,(g,id))
for k,g in GLOSS.items(): G.setdefault(k,(g,None))
def clip(t,v):
    k=hashlib.md5((v+t+'2').encode()).hexdigest()[:10];aud[k]=[v,t];return k
def parts(n):   # {law sama7t} inside a note: spelled like everywhere else, and can be heard
    return [dict(he=hebrew(x.replace("'allah ","'alla ").replace('bituu','btuu')),a=[clip(x,'m'),clip(x,'f')]) if i%2 else x for i,x in enumerate(re.split(r'\{(.+?)\}',n)) if x]
W=r"[A-Za-z0-9'$]+"
def toks(t):
    ws=re.findall(W+r"|[^A-Za-z0-9'$\s]+",t);o=[];i=0
    while i<len(ws):
        if not re.match(W,ws[i]):
            o[-1]['p']=ws[i];i+=1;continue
        for n in (2,1):
            k=' '.join(ws[i:i+n])
            if k in G: break
        else: raise SystemExit(f'no gloss: {ws[i]} in {t}')
        if k=='il' and i+1<len(ws) and 'il'+ws[i+1] in G: k='il'+ws[i+1];n=2   # recorded in two parts, written as one word
        g,id=G[k];o.append({'he':hebrew(k),'g':g,**({'w':id} if id else {'ar':arabic(k),'a':[clip(k,'m'),clip(k,'f')]})});i+=n
    return o
clip('$uu 2aal?','f');clip('$uu qaal?','f');clip('$uu gaal?','f')   # the first word, on the opening screen: FIRST in src/content.ts
def listen(L): return {**L,'lines':[dict(s=s if s in('near','far') else 'near',v=v[0],t=toks(t),g=g,a=clip(t,v),**({} if s in('near','far') else {'who':s})) for s,v,t,g in L['lines']]}
out=[];md=[];cnt={'ok':0,'rev':0}
for u in U:
    ws=[]
    for id,forms,note,al in u['words']:
        ws.append(dict(id=id,note=parts(note),alias=al,forms=[dict(he=hebrew(f),ar=arabic(f),g=g,a=[clip(f,'m'),clip(f,'f')]) for f,g in forms],**({'mf':MF[id]} if id in MF else {}),**({'q':dict(he=hebrew(forms[0][0].replace('2','q')),a=[clip(forms[0][0].replace('2','q'),'m'),clip(forms[0][0].replace('2','q'),'f')])} if id in QAF else {})))
        for f,g in forms:
            src=CHECKED.get(f)
            if not src and f not in REVIEW:
                r=[verify.chk(t) for t in f.split()];src=r[0] and f'{r[0][0]} {r[0][2][:50]}'
            cnt['ok' if src else 'rev']+=1
            md.append(f"| {hebrew(f)} | {f} | {g} | {(src or '**לבדיקת דובר/ת**').replace('|','/')} |")
    c=u['call']
    L=LISTEN.get(u['id'])
    if L:
        assert set(L['pick'])<={w[0] for x in U[:U.index(u)+1] for w in x['words']}
        L=listen(L)
    out.append(dict(id=u['id'],title=u['title'],sub=u['sub'],words=ws,
      sents=[dict(v=v[0],t=toks(t),g=g,a=clip(t,v)) for t,g,v in u['sents']],
      call=dict(title=c['title'],scene=c['scene'],q=c['q'],opts=c['opts'],lines=[dict(s=s,v=v[0],t=toks(t),g=g,a=clip(t,v)) for s,v,t,g in c['lines']]),**({'listen':L} if L else {})))
R=os.path.dirname(H)
# A passenger boards once every clip of theirs is recorded, and only after everyone before them. The terminal comes with the last one.
AUDIO=R+'/public/audio/'
def ready(o):
    if isinstance(o,dict): return all(ready(v) if k!='a' else all(os.path.exists(f'{AUDIO}{c}.mp3') for c in (v if isinstance(v,list) else [v])) for k,v in o.items())
    return all(map(ready,o)) if isinstance(o,list) else True
for u in out:
    if 'listen' in u and not ready(u['listen']): del u['listen']   # the game can come later
n=next((i for i,u in enumerate(out) if not ready(u)),len(out));waiting=[u['id'] for u in out[n:]];out=out[:n];on={u['id'] for u in out}
WAYS={k:[i for i in v if i in on] for k,v in WAYS.items()};PEOPLE={k:v for k,v in PEOPLE.items() if k in on}
for v in CENTRAL.values(): listen(v)   # their clips are listed from the start, also while passengers are missing
CENTRAL={k:v for k,v in CENTRAL.items() if {l[0] for l in v['lines']}<=on and not (set(waiting)&set(course.WHOLE.get(k,[]))) and ready(listen(v))}
print(len(out),'on board, waiting for recordings:',*waiting)
os.makedirs(R+'/src',exist_ok=True);os.makedirs(R+'/docs',exist_ok=True)
json.dump(out,open(R+'/src/content.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump({k:listen(v) for k,v in CENTRAL.items()},open(R+'/src/central.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(dict(people=PEOPLE,ways=WAYS),open(R+'/src/riders.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(aud,open(H+'/audio.json','w'),ensure_ascii=False,indent=0)
open(R+'/docs/verification.md','w').write('# אימות אוצר המילים\n\nמקורות: Maknuune (לקסיקון הניב הפלסטיני, WANLP 2022) ורשימת השכיחויות של Tfaddalu (CC BY 4.0).\nההתאמה מאשרת שהמילה קיימת בניב. היא לא מחליפה בדיקה של דובר/ת ילידי/ת, במיוחד למשפטים ולהקלטות.\n\n| עברית | פונטי | תרגום | מקור |\n|---|---|---|---|\n'+'\n'.join(md)+'\n')
print(len(aud),'clips',cnt,sum(len(u['words']) for u in U),'words')
