"""One phonetic spelling per word -> IPA for the voice model, and pointed Hebrew for the learner.
Consonants: ' hamza, 2 = qaf said as hamza (urban), 7 ح, x خ, 3 ع, G غ, $ ش, S D T Z emphatics.
Vowels: a i u e o short, aa ii uu ee oo long. Final A = ta marbuta said "a". Final e = ta marbuta / -e."""
import re
IPA={"'":"ʔ","2":"ʔ","b":"b","t":"t","j":"dʒ","7":"ħ","x":"χ","d":"d","r":"r","z":"z","s":"s","$":"ʃ",
"S":"s̪","D":"dˤ","T":"t̪","Z":"ð","3":"ʕ","G":"ɣ","f":"f","q":"q","k":"k","g":"ɡ","l":"l","m":"m","n":"n","h":"h","w":"w","y":"j"}
V="aiueoA"
def segs(w):
    out=[];i=0
    while i<len(w):
        c=w[i]
        if c in V:
            if i+1<len(w) and w[i+1]==c: out.append(('V',c,2)); i+=2
            else: out.append(('V',c,1)); i+=1
        elif c in IPA: out.append(('C',c,1)); i+=1
        else: raise ValueError(f"{c!r} in {w!r}")
    return out
def stress(s):
    n=[i for i,x in enumerate(s) if x[0]=='V']
    if not n: return -1
    if len(n)==1: return n[0]
    def cons(k): return (n[k+1] if k+1<len(n) else len(s))-n[k]-1
    L=len(n)-1
    if (s[n[L]][2]==2 and cons(L)>=1) or cons(L)>=2: return n[L]
    if s[n[L-1]][2]==2 or cons(L-1)>=2 or L==1: return n[L-1]
    return n[L-2]
def ipa_word(w):
    if w=='w': return 'u'
    s=segs(w);st=stress(s);o=''
    for i,(k,c,l) in enumerate(s):
        if k=='C': o+=IPA[c]
        else:
            v=c.lower()+('ː' if l==2 else '')
            if v=='eː': v='ei'          # the voice model renders ei as a clean long e
            if v=='e' and i==len(s)-1: v='ɛː'  # a short final e is swallowed
            o+=('ˈ' if i==st else '')+v
    return o
HE={"'":"א","2":"א","b":"בּ","t":"ת","j":"ג'","7":"ח","x":"ח'","d":"ד","r":"ר","z":"ז","s":"ס","$":"שׁ",
"S":"ס","D":"ד","T":"ט","Z":"ט'","3":"ע","G":"ע'","f":"פ","q":"ק","k":"כּ","g":"ג","l":"ל","m":"מ","n":"נ","h":"ה","w":"ו","y":"י"}
FIN={"כּ":"ךּ","מ":"ם","נ":"ן","פ":"ף","צ":"ץ","צ'":"ץ'"}
PT={'a':'ַ','A':'ַ','e':'ֶ','i':'ִ','u':'ֻ','o':'ֹ'}
def he_word(w):
    if w=='w': return 'וּ'
    s=segs(w);out=[];i=0
    if s[0][0]=='V': s=[('C',"'",1)]+s
    n=len(s)
    while i<n:
        c=s[i][1];g=HE[c];i+=1
        dbl=i<n and s[i][0]=='C' and s[i][1]==c
        if dbl: i+=1
        base=g[0];marks=g[1:].replace("'",'');ger="'" if "'" in g else ''
        if dbl and 'ּ' not in marks and base not in 'אחער': marks+='ּ'
        if i>=n:                                   # word-final consonant
            f=FIN.get(g,g)
            out.append(f[0]+(marks if f[0] not in 'םןףץ' else '')+ger); break
        if s[i][0]=='C': out.append(base+marks+'ְ'+ger); continue
        _,v,l=s[i];i+=1;last=i>=n
        if l==2:
            t={'a':'ָ'+ger+'א','i':'ִ'+ger+'י','e':'ֵ'+ger+'י','u':ger+'וּ','o':ger+'וֹ'}[v]
        elif last: t={'a':'ַ'+ger+'א','A':'ַ'+ger+'ה','e':'ֶ'+ger+'ה','i':'ִ'+ger+'י','u':ger+'וּ','o':ger+'וֹ'}[v]
        elif v=='o': t=ger+'וֹ'
        else: t=PT[v]+ger
        out.append(base+marks+t)
    r=''.join(out)
    return r
def text(s,f):
    return re.sub(r"[A-Za-z0-9'$]+",lambda m:f(m[0]),s)
def hebrew(s): return text(s,he_word).replace('،',',')
def ipa(s): return text(s,ipa_word)
