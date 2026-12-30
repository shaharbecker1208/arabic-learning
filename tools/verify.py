"""Checks each form against Maknuune (31k forms) and the Tfaddalu frequency list. Usage: verify.py SRC_DIR"""
import json,sys,csv,glob,re
sys.path.insert(0,__file__.rsplit('/',1)[0])
from content import U,GLOSS
R=[('t̪','T')]
def norm(c):
    c=re.sub(r'\([^)]*\)|#',lambda m:m[0].strip('()#'),c)
    for a,b in [('tˤ','T'),('sˤ','S'),('dˤ','D'),('ðˤ','D'),('zˤ','D'),('dʒ','j_'),('ʒ','j_'),('tʃ','k'),('j','y'),('y_','j'),('ʃ','$'),('ħ','7'),('x','x'),('ʕ','3'),('ɣ','G'),('ʔ',"'"),('q',"'"),('ɡ',"'"),('ð','d'),('θ','t')]: c=c.replace(a,b)
    return re.sub(r'(.)ː',r'\1\1',c)
def key(w):
    w=w.replace('2',"'").replace('A','a').replace('Z','D')
    w=re.sub(r"^'",'',w); w=re.sub(r'(?<!i)i(?!i)|(?<!e)e(?!e)','I',w); w=re.sub(r'(?<!u)u(?!u)|(?<!o)o(?!o)','I',w)
    return re.sub('a$','I',w) if len(w)>3 else w
D={}
for ar,c,pos,g in json.load(open(sys.argv[1]+'/mk.json')):
    for x in c.split(','): D.setdefault(key(norm(x)),[]).append(f'{ar}: {g[:60]}')
F={}
for r in csv.DictReader(open(glob.glob(sys.argv[1]+'/palest*/*.csv')[0])):
    w=r['word'].replace('gh','G').replace('kh','x').replace('sh','$')
    w=re.sub(r'ow(?=[^aeiou]|$)','oo',w); F.setdefault(key(w.strip('-')),r['meaning'])
SUF=['ak','ik','i','uk','ha','t','ni','ti','E']
def cand(w):
    yield w,''
    for p,n in [("bil",'ב+ה'),("il",'ה'),("3al",'ל+ה'),("li",'ה'),("bi",'ב'),("3a",'ל'),("i",'ה')]:
        if w.startswith(p) and len(w)-len(p)>2:
            r=w[len(p):]
            yield r,n
            if r[0]==r[1:2]: yield r[1:],n
def stems(w):
    for b,n in cand(w):
        yield b,n
        for s in ['aaki','ak','ik','i','k','y','e','a','ti','ni']:
            if b.endswith(s) and len(b)-len(s)>=2:
                r=b[:-len(s)]
                for x in (r,r+'e',r+'a',r[:-1]+'e'+r[-1],r[:-1]+'i'+r[-1],r[:-1]+'a'+r[-1]): yield x,(n+' +'+s).strip()
        if b[0]=='b' and len(b)>4: # b- imperfect
            for y in ("yi"+b[2:],"y"+b[1:],"yi"+b[1:]): yield y,'פועל ב־'
rep=[]
def chk(w):
    for x,h in stems(w):
        k=key(x)
        if k in D: return 'Maknuune',h,D[k][0]
        if k in F: return 'Tfaddalu',h,F[k]
    return None
if __name__=='__main__':
    items=[(f,g) for u in U for w in u['words'] for f,g in w[1]]+list(GLOSS.items())
    n=0
    for f,g in items:
        for t in f.split():
            r=chk(t)
            print(('OK ' if r else '?? ')+f"{t:14}{g:28}{r or ''}"); n+=bool(r)
