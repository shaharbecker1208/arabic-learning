"""Record the clips of audio.json with a voice that reads Arabic script, many lines per request (the free plan allows few requests a day).
Usage: record.py OUT_DIR VOICE_GROUP COUNT [MODEL]     needs the API key to be added to the request on the way out.
The lines come back as one recording. It is cut at the pauses that best fit the length of the clips we already have.
Nothing is final until check.py has listened to it."""
import sys,os,re,json,base64,struct,subprocess,urllib.request,urllib.error
from difflib import SequenceMatcher
import numpy as np
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
from arabic import arabic
from check import bare
VOICES={'f':'Sulafat','m':'Charon','f2':'Kore','m2':'Achird'}   # chosen by Shahar, by ear
SR=24000
ASK='Read this list aloud in a natural, clear Palestinian accent. Pause for a full second between lines:\n\n'
FIRST='يلّا نِبْدا.'   # said first and thrown away: if the model reads the request aloud too, it spoils only this line
def pcm(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,'f4').astype(float)
def speech(text,voice,model):
    b={'contents':[{'parts':[{'text':text}]}],'generationConfig':{'responseModalities':['AUDIO'],'speechConfig':{'voiceConfig':{'prebuiltVoiceConfig':{'voiceName':voice}}}}}
    r=urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',json.dumps(b).encode(),{'content-type':'application/json'})
    try: d=json.load(urllib.request.urlopen(r,timeout=280))
    except urllib.error.HTTPError as e: raise SystemExit(f'HTTP {e.code}: {e.read().decode()}')
    c=d['candidates'][0]
    if 'content' not in c: raise SystemExit(f"no sound: {c.get('finishReason')}")
    p=c['content']['parts'][0]['inlineData'];x=base64.b64decode(p['data'])
    if x[:4]==b'RIFF': return x
    rate=int((re.search(r'rate=(\d+)',p.get('mimeType','')) or [0,SR])[1])   # some models send bare samples, without a file header
    return b'RIFF'+struct.pack('<I4s4sIHHIIHH4sI',36+len(x),b'WAVE',b'fmt ',16,1,1,rate,rate*2,2,16,b'data',len(x))+x
def pieces(x):
    h=SR//100;e=np.sqrt(np.convolve(x**2,np.ones(2*h)/(2*h),'same')[::h]);on=e>max(e.max()*.018,.004)
    r=[];i=0
    while i<len(on):
        j=i
        while j<len(on) and on[j]==on[i]: j+=1
        if on[i] and j-i>3: r.append([i/100,j/100])
        i=j
    m=[r[0]]
    for a,b in r[1:]:
        if a-m[-1][1]<.17: m[-1][1]=b
        else: m.append([a,b])
    return m
def fit(m,heard,want,secs):
    """Give each line the run of pieces whose words match it best. A line that was skipped gets nothing."""
    n,k=len(m),len(want);D=np.full((k+1,n+1),1e9);B=np.zeros((k+1,n+1),int);D[0]=np.arange(n+1)*1.
    for i in range(1,k+1):
        D[i,0]=i
        for j in range(1,n+1):
            D[i,j],B[i,j]=min((D[i-1,j]+1,-1),(D[i,j-1]+1,-2))      # line missing / stray piece
            for p in range(max(0,j-8),j):
                t=1-SequenceMatcher(None,want[i-1],''.join(heard[p:j])).ratio()
                gap=sum(max(m[q+1][0]-m[q][1]-.5,0) for q in range(p,j-1));l=abs(np.log((m[j-1][1]-m[p][0]+.2)/(secs[i-1]+.2)))
                c=D[i-1,p]+t*1.6+gap*.5+l*.25
                if c<D[i,j]: D[i,j]=c;B[i,j]=p
    o=[None]*k;i,j=k,n
    while i>0 and j>0:
        p=B[i,j]
        if p==-1: i-=1
        elif p==-2: j-=1
        else: o[i-1]=(m[p][0],m[j-1][1]);i-=1;j=p
    return o
def save(x,f):
    x=x/(abs(x).max()+1e-9)*.85;n=SR//100;x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','96k',f],input=x.astype('f4').tobytes(),check=True)
def one(a):
    import ear;return ear.hear(a,SR)
def split(tmp,A,out):
    from multiprocessing import Pool
    todo=json.load(open(tmp+'.json'));x=pcm(tmp+'.wav');m=pieces(x)
    with Pool(4) as p: heard=p.map(one,[x[int(max(a-.05,0)*SR):int((b+.09)*SR)] for a,b in m],chunksize=2)
    ref=lambda k:next((len(pcm(f))/SR for f in (f'{H}/../public/audio/{k}.mp3',) if os.path.exists(f)),.35+len(re.sub(r"[^a-zA-Z0-9$']",'',A[k][1]))*.075)
    c=fit(m,[bare(h) for h in heard],[bare(FIRST)]+[bare(arabic(A[k][1])) for k in todo],[1.]+[ref(k) for k in todo])[1:]
    for k,q in zip(todo,c):
        if q: save(x[int(max(q[0]-.05,0)*SR):int((q[1]+.09)*SR)].copy(),f'{out}/{k}.mp3')
    print(len(todo),'lines',len(m),'pieces',sum(q is None for q in c),'not found',flush=True)
if __name__=='__main__':
    if sys.argv[2]=='split': split(sys.argv[3],json.load(open(H+'/audio.json')),sys.argv[1]);raise SystemExit
    out,g,n=sys.argv[1],sys.argv[2],int(sys.argv[3]);model=sys.argv[4] if len(sys.argv)>4 else 'gemini-3.8-flash-tts'
    os.makedirs(out,exist_ok=True);A=json.load(open(H+'/audio.json'))
    redo=json.load(open(out+'/redo.json')) if os.path.exists(out+'/redo.json') else []
    want=json.load(open(out+'/want.json')) if os.path.exists(out+'/want.json') else None   # only these, for a second try
    todo=[k for k,(v,t) in A.items() if v==g and not os.path.exists(f'{out}/{k}.mp3') and (not want or k in want)][:n]
    if not todo: raise SystemExit('nothing left')
    end=lambda t:t if t[-1] in '.?!' else t+'.'
    os.makedirs(out+'/raw',exist_ok=True);tmp=f'{out}/raw/{g}-{todo[0]}'
    open(tmp+'.wav','wb').write(speech(ASK+FIRST+'\n\n'+'\n\n'.join(arabic(end(A[k][1]),k in redo) for k in todo),VOICES[g],model))
    json.dump(todo,open(tmp+'.json','w'));split(tmp,A,out)
