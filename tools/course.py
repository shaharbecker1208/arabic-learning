"""Reads tools/course/*.txt: the passengers from line 3 on, written as plain lines so that a whole ride can be read at a glance.
= 5                                   the lines that follow belong to stage 5
# id | title | sub | name | f or m | hair | tint | skin | shirt | tease | story | gift        a new passenger
# +id | gift                          an older passenger (content.py) who only gets a game here
- id: form=gloss; form=gloss | note   a word. *id: the first two forms are its woman / man pair. ^id: its 2 is a qaf
~ form=gloss; form=gloss              words that are met but not taught
s f text = Hebrew                     a sentence, said by f(emale) or m(ale)
c title | scene                       the call: then lines n(ear) / r (far) with a voice, then ? question | right | wrong | wrong
g scene | pick pick ...               the game, written the same way
## scene | pick pick ...              the end of the line: lines start with the passenger's id instead of n / r"""
import glob,os,re
H=os.path.dirname(os.path.abspath(__file__))
TINT=dict(black='#221816',dark='#2b1d18',brown='#4a2f20',light='#7a4a2a',grey='#a9a49c',white='#c9c6c0')
WHOLE={}
SHIRT=dict(dark='#2f3b45',white='#ffffff',sage='#5f7f78',cream='#f3ead9',clay='#b5451b')
def eq(s):
    a,b=s.split('=',1);return a.strip(),b.strip()
def load(unit,LISTEN,CENTRAL,GLOSS,MF,QAF):
    people={};ways={}
    for f in sorted(glob.glob(H+'/course/*.txt')):
        u=box=way=None
        def done():
            if u and 'title' in u: unit(u['id'],u['title'],u['sub'],u['words'],u['sents'],u['call'])
        for n,l in enumerate(open(f),1):
            l=l.strip()
            if not l: continue
            try:
                k,_,r=l.partition(' ');P=[x.strip() for x in r.split('|')]
                if k=='=': way=r;ways.setdefault(way,[])
                elif k=='##':
                    done();u=None;box=dict(scene=P[0],pick=P[1].split(),gift='map',lines=[]);CENTRAL[way]=box
                elif k=='#':
                    done()
                    if r.startswith('+'): u=dict(id=P[0][1:],gift=P[1])
                    else:
                        i,t,sub,name,sex,hair,tint,skin,shirt,tease,story,gift=P
                        hair,_,cloth=hair.partition(':')
                        u=dict(id=i,title=t,sub=sub,words=[],sents=[],gift=gift)
                        people[i]=dict(name=name,f=sex=='f',hair=hair,tint=TINT[tint],skin=int(skin),shirt=SHIRT[shirt],tease=tease,story=story,**({'cloth':cloth} if cloth else {}))
                    ways[way].append(u['id'])
                elif k=='-':
                    i,_,x=r.partition(':');x,_,note=x.partition('|');m=re.match(r'([*^]*)(.*)',i.strip());i=m[2]
                    if '*' in m[1]: MF[i]=[0,1]
                    if '^' in m[1]: QAF.append(i)
                    u['words'].append((i,[eq(y) for y in x.split(';')],note.strip(),[]))
                elif k=='~':
                    for y in r.split(';'): a,b=eq(y);GLOSS.setdefault(a,b)
                elif k=='s': v,_,x=r.partition(' ');a,b=eq(x);u['sents'].append((a,b,v))
                elif k=='c': u['call']=box=dict(title=P[0],scene=P[1],lines=[])
                elif k=='g': box=dict(scene=P[0],pick=P[1].split(),gift=u['gift'],lines=[]);LISTEN[u['id']]=box
                elif k=='?': box['q'],box['opts']=P[0],P[1:]
                else: v,_,x=r.partition(' ');a,b=eq(x);box['lines'].append(({'n':'near','r':'far'}.get(k,k),v,a,b))
            except Exception as e: raise SystemExit(f'{f}:{n}: {l}\n{e!r}')
        done()
    WHOLE.update({k:list(v) for k,v in ways.items()})
    return people,ways
