"""Second takes. better.py list: writes recordings/again/want.json, the clips that were not heard well or are far too long or short.
After `recall.py recordings/again 60 MODELS`, better.py keep: a new take replaces the old one only when it is heard better. Needs WHISPER, like ear.py"""
import sys,os,json,glob,re,shutil,subprocess
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
import ear
D=H+'/../recordings';N=D+'/again';A=json.load(open(H+'/audio.json'))
def secs(f): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
def odd(f,t):   # how far the length is from what the text needs
    e=.35+len(re.sub(r"[^a-zA-Z0-9$']",'',t))*.075;return max(secs(f)/e,e/secs(f))>2.3
if sys.argv[1]=='list':
    o={}
    for f in glob.glob(D+'/ear-*.json'): o.update(json.load(open(f)))
    w=[k for k,(q,h,v,t,_) in o.items() if k in A and os.path.exists(f'{D}/{k}.mp3') and (q<.5 or odd(f'{D}/{k}.mp3',t))]
    os.makedirs(N,exist_ok=True);json.dump(w,open(N+'/want.json','w'));print(len(w))
else:
    n=0
    for f in glob.glob(N+'/*.mp3'):
        k=os.path.basename(f)[:-4];g=f'{D}/{k}.mp3';v,t=A[k]
        r=lambda f:ear.score(f,v,t)[0]-.5*odd(f,t)
        if not os.path.exists(g) or r(f)>r(g): shutil.copy(f,g);n+=1
    print(n,'replaced')
