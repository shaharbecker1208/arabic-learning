"""The phonetic spelling -> Arabic script, the way people write the dialect in messages. Rules first, then the words that do not follow them."""
import re
from phon import segs
C={"'":"ء","2":"ق","b":"ب","t":"ت","j":"ج","7":"ح","x":"خ","d":"د","r":"ر","z":"ز","s":"س","$":"ش","S":"ص","D":"ض","T":"ط","Z":"ظ","3":"ع","G":"غ","f":"ف","q":"ق","k":"ك","g":"ج","l":"ل","m":"م","n":"ن","h":"ه","w":"و","y":"ي"}
SUN='tdrzs$SDTZnlj'
SAME=dict(x.split(' ',1) for x in """'aa آه
la2 لأ
walla والله
7abiibi حبيبي
'ahlan أهلا
il7amdilla الحمدلله
mnii7a منيحة
ma3issalaame مع السلامة
'inta إنت
'inti إنتي
lxeer الخير
l3aafye العافية
'alla الله
$ukran شكرا
3afwan عفوا
'ismi اسمي
'ismak اسمك
'ismik اسمك
huwwe هو
hiyye هي
humme هم
ma7aTTa محطة
da2ii2a دقيقة
saa3a ساعة
bukra بكرة
mit'axxra متأخرة
mit'axxer متأخر
'istanna استنى
'istanni استني
bastanna بستنى
'arba3a أربعة
sab3a سبعة
tis3a تسعة
3a$ara عشرة
biddi بدي
biddak بدك
biddik بدك
biddii$ بديش
baddi بدي
jum3a جمعة
3indii$ عنديش
Dahri ظهري
Dahr ظهر
Duhur ظهر
mnitlaa2a منتلاقى
raay7a رايحة
liwlaad الولاد
'ibni ابني
'ibnak ابنك
la'inno لأنه
fraaTa فراطة
$ofeer شوفير
jamb جنب
jambi جنبي
7araara حرارة
mariiDa مريضة
'imbaare7 امبارح
'eemta إيمتى
'in$aalla إن شاء الله
'allaahu الله
'isma3 اسمع
'isma3i اسمعي
nDiife نظيفة
nDiif نظيف
mabsuuTa مبسوطة
naDDaaraat نظارات
$taGalt اشتغلت
$taGalti اشتغلتي
'ajat إجت
'aja إجا
'aju إجو
7aka حكى
la2a لقى
'ijtimaa3 اجتماع
marra مرة
hal هال
faj'a فجأة
raay2a رايقة
maal7a مالحة
7arra حرة
7arr حر
salaTa سلطة
xuDra خضرة
fawaake فواكه
'aGla أغلى
3ajabni$ عجبنيش
fatuura فاتورة
'u23udi اقعدي
'u23ud اقعد
mi$taa2a مشتاقة
'i$ta2naa اشتقنا
jiraan جيران
ziyaara زيارة
'ib3atli ابعتلي
'ib3atiili ابعتيلي
xuTTa خطة
Tayyaara طيارة
$anTa شنطة
'iza إذا
mit'akkde متأكدة
mit'akked متأكد
'aswa أسوأ
'abTa2 أبطأ
'ixtart اخترت
'ixtarti اخترتي
ra2yi رأيي
ra2yak رأيك
ra2yik رأيك
mwaaf2a موافقة
bizZabT بالزبط
7urra حرة
riyaaDa رياضة
Si77a صحة
'ijri إجري
3ala على
maa$aalla ما شاء الله
fikra فكرة
btitsalla بتتسلى
batsalla بتسلى
xSaara خسارة
ttafa2na اتفقنا
daayman دايما
xibra خبرة
luGa لغة
jaam3a جامعة
$aaTra شاطرة
su2aal سؤال
bisur3a بسرعة
gaal قال
gaalat قالت
gahwe قهوة
baguul بقول
galbi قلبي
zeena زينة
bonjuur بونجور
ba2a بقى
mbala مبلى
2iSSa قصة
'eewa أيوا
3ayza عايزة
3ayez عايز
kwayyesa كويسة
3arfa عارفة
gamiila جميلة
kida كده
'uxti أختي
b7eefa بحيفا
$wayyet شوية
3alma7aTTa عالمحطة
3indik$ عندكيش
3ajabik$ عجبكيش
biTTayyaara بالطيارة
bitaksi بتكسي
bijjaam3a بالجامعة
bijeebti بجيبتي
bijiibu بجيبو
bijiib بجيب
bissuu2 بالسوق
Taal3a طالعة
bilma7aTTa بالمحطة
$a3erha شعرها
binaaye بناية
issalaTa السلطة
2aalatli قالتلي
2alli قلي
'ab$er أبشر
laaken لكن""".split('\n'))
def bare(w):
    s=segs(w);o='';i=0;n=len(s)
    if s[0][0]=='V': o='ا';i=1 if s[0][2]==1 else 0
    elif s[0][1]=="'" and n>1 and s[1][0]=='V':
        v,l=s[1][1:];i=2
        o={'a':'أ','A':'أ','u':'أ','o':'أ','i':'إ','e':'إ'}[v]
        if l==2: o={'a':'آ','i':'إي','e':'إي','u':'أو','o':'أو'}[v]
    while i<n:
        k,c,l=s[i];last=i==n-1
        if k=='C':
            if not(i and s[i-1][0]=='C' and s[i-1][1]==c): o+=C[c]
        elif l==2: o+={'a':'ا','i':'ي','e':'ي','u':'و','o':'و'}[c]
        elif last: o+={'a':'ا','A':'ة','e':'ة','i':'ي','u':'و','o':'ه'}[c]
        i+=1
    return o
def word(w):
    if w in SAME: return SAME[w]
    for p,a in (('bil','بال'),('3al','عال'),('il','ال')):
        if w.startswith(p) and len(w)>len(p)+2 and p+w[len(p):] and w[len(p)] not in 'aeiou': return a+rest(w[len(p):])
    for p,a in (('bi','بال'),('3a','عال'),('i','ال')):
        r=w[len(p):]
        if w.startswith(p) and len(r)>2 and r[0]==r[1] and r[0] in SUN: return a+rest(r[1:])
    return bare(w)
def rest(r): return SAME.get(r) or bare(r)
def arabic(t):
    return join(word(x) for x in re.findall(r"[A-Za-z0-9'$]+",t))
def join(ws):   # "and" and "this" hold on to the next word
    return re.sub(r'(^| )(و|هال) ',r'\1\2',' '.join(ws))
