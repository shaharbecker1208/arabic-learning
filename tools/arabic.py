"""Phonetic spelling (see phon.py) -> fully pointed Arabic script, for voices that read Arabic letters."""
import re
from phon import segs
C={"b":"ب","t":"ت","j":"ج","7":"ح","x":"خ","d":"د","r":"ر","z":"ز","s":"س","$":"ش","S":"ص","D":"ض","T":"ط","Z":"ظ","3":"ع","G":"غ","f":"ف","q":"ق","k":"ك","g":"گ","l":"ل","m":"م","n":"ن","h":"ه","w":"و","y":"ي"}
S={'a':'َ','A':'َ','e':'ِ','i':'ِ','o':'ُ','u':'ُ'}
L={'a':'ا','i':'ي','e':'ي','o':'و','u':'و'}
# spelling -> Arabic, where a familiar spelling is read better than the plain rule. qaf said as hamza stays a hamza.
WORDS=dict(p.split('=') for p in '''walla=والله|'alla=الله|'allaahu=اللهُ|'in$aalla=إن شاءَ الله|il7amdilla=الحَمْدِلله|bi$$uGul=بالشُّغُل|3a$$maal=عالشْمال|3alyamiin=عاليَمين
biTTarii2=بالطَّريء|biTTariiq=بالطَّريق|da2aaye2=دَأايِئ|da2ii2a=دَئيئَة|daqiiqa=دَقيقَة|ma3issalaame=مَعِ السَّلامِة|ilma7aTTa=المَحَطَّة|ma7aTTa=مَحَطَّة|3alma7aTTa=عالمَحَطَّة|saa3a=ساعَة
7araara=حَرارَة|mnii7a=مْنيحَة|mariiDa=مَريضَة|$ukran=شُكْراً|3afwan=عَفْواً|'ahlan=أَهْلاً|3albeet=عالبيت|bilbeet=بالبيت|bilbaaS=بالباص|ilyoom=اليوم|ilbaaS=الباص|iddawa=الدَّوا|i$$aare3=الشّارِع
'aa=آه|la2=لأ|$ofeer=شوفير|wa22fi=وَئّفي|il=ال|3aleehum=عَليهُم|'imbaare7=إمْبارِح|'isma3=اِسْمَع|'isma3i=اِسْمَعي|'istanna=اِسْتَنّى|'istanni=اِسْتَنّي|'inta=إنْتَ|3a$ara=عَشَرَة|mit'axxra=مِتْأَخّرَة'''.replace('\n','|').split('|'))
def word(w,strong=False):
    if w in WORDS: return WORDS[w]
    if w=='w': return 'و'
    s=segs(w)
    if s[0][0]=='V': s=[('C',"'",1)]+s
    o='';i=0
    while i<len(s):
        c=s[i][1];i+=1;dbl=i<len(s) and s[i][0]=='C' and s[i][1]==c
        if dbl:i+=1
        v=s[i] if i<len(s) and s[i][0]=='V' else None;last=i+(1 if v else 0)>=len(s)
        if c in "'2":
            p=o[-1:] if o else ''
            if v and v[1]=='a' and v[2]==2: o+='آ';i+=1;continue
            if not o: b='إ' if v and v[1] in 'ie' else 'أ'
            elif v and v[1] in 'ie' or p in 'ِي': b='ئ'
            elif v and v[1] in 'ou' or p=='ُ': b='ؤ'
            elif not v and last and p in 'اوي': b='ء'
            else: b='أ'
        else: b=C[c]
        o+=b+('ّ' if dbl else '')
        if not v: o+='' if last or dbl else 'ْ';continue
        i+=1;_,q,l=v
        if l==2: o+={'a':'َ','i':'ِ','u':'ُ'}.get(q,'')+L[q]
        elif last: o+={'a':'َا','A':'َة','e':'ِة','i':'ِي','u':'ُو','o':'ُو'}[q]
        else: o+=S[q]
    # "yours" said to a woman must not slide into the form for a man
    if strong and w.endswith('ik'): o=o[:-2]+'ِيك'
    return o
def arabic(t,strong=False): return re.sub(r"[A-Za-z0-9'$]+",lambda m:word(m[0],strong),t).replace('?','؟').replace(',','،').replace('ال مَ','المَ')
