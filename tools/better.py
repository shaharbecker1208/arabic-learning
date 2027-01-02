"""Second takes. better.py list: writes recordings/again/want.json, the clips that were not heard well or are far too long or short.
After `recall.py recordings/again 60 MODELS`, better.py keep: a new take replaces the old one only when it is heard better. Needs WHISPER, like ear.py"""
import sys,os,json,glob,re,shutil
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
import ear
D=H+'/../recordings';N=D+'/again';A=json.load(open(H+'/audio.json'))
def secs(f): return os.path.getsize(f)/12000   # they are all saved at 96 kbit a second
def odd(f,t):   # how far the length is from what the text needs
    e=.35+len(re.sub(r"[^a-zA-Z0-9$']",'',t))*.075;return max(secs(f)/e,e/secs(f))>2.3
if sys.argv[1]=='list':
    w=[k for k,(q,h,v,t,_) in ear.heard(D).items() if k in A and (q<.5 or odd(f'{D}/{k}.mp3',t))]
    os.makedirs(N,exist_ok=True);json.dump(w,open(N+'/want.json','w'));print(len(w))
else:
    from multiprocessing import Pool
    def pick(f):
        k=os.path.basename(f)[:-4];g=f'{D}/{k}.mp3';v,t=A[k]
        r=lambda f:ear.score(f,v,t)[0]-.5*odd(f,t)
        a,b=r(f),r(g) if os.path.exists(g) else -9
        if a>b: shutil.copy(f,g)
        return k,t,a,b
    with Pool(4) as p: R=p.map(pick,sorted(glob.glob(N+'/*.mp3')),chunksize=1)
    print(sum(a>b for _,_,a,b in R),'replaced')
    for k,t,a,b in sorted(R,key=lambda x:max(x[2:])):
        if max(a,b)<.5: print(k,t,a,b)
