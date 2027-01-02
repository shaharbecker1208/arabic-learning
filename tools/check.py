"""Listen to recorded clips without telling the listener what they should say, and compare. Usage: check.py DIR [LIMIT]
Writes DIR/heard.json {key: [ok, expected, heard]}. Endings that tell a man from a woman (-ak / -ik) are measured in the sound itself."""
import sys,os,json,base64,re,subprocess,time,urllib.request,urllib.error,concurrent.futures as cf
import numpy as np
from difflib import SequenceMatcher
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
from arabic import arabic
MODELS=['gemini-3.5-flash-lite','gemini-3.1-flash-lite','gemini-3-flash-preview']   # the next one when the first is busy
def ask(keys,d):
    P=[{'text':'Each audio clip is a short phrase in spoken Palestinian Arabic. Write exactly what you hear in each, with vowel marks. Write what is pronounced, not the standard spelling: a glottal stop where qaf is dropped, kasra or fatha as really heard. If a clip is cut in the middle of a word, contains another word before or after, or is not Arabic, add " [bad]". Answer as a JSON array of strings, one per clip, in order.'}]
    for i,k in enumerate(keys): P+=[{'text':f'clip {i+1}'},{'inlineData':{'mimeType':'audio/mp3','data':base64.b64encode(open(f'{d}/{k}.mp3','rb').read()).decode()}}]
    b=json.dumps({'contents':[{'parts':P}],'generationConfig':{'responseMimeType':'application/json','temperature':0}}).encode()
    for t in range(6):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{MODELS[t%3]}:generateContent',b,{'content-type':'application/json'}),timeout=25))
            a=json.loads(''.join(p.get('text','') for p in r['candidates'][0]['content']['parts']))
            if len(a)==len(keys): return dict(zip(keys,map(str,a)))
        except urllib.error.HTTPError as e:
            if e.code not in (429,500,503): raise
            print('busy',e.code,MODELS[t%3],flush=True)
        except Exception as e: print('again',type(e).__name__,flush=True)
        time.sleep(3*(t+1))
    return {}
def bare(s):
    s=re.sub('[ً-ْٰـ\\[\\]a-z؟?!.,،:]','',s);s=re.sub('[قأإآءئؤ]','ا',s).replace('ى','ا').replace('ة','ه').replace('گ','ق')
    s=re.sub(r'\bعال','عل',s).replace('هلق','هلا').replace('ظ','ض').replace('الل','ال')
    return re.sub('ا+','ا',re.sub(r'ه\b','ا',s)).replace(' ','')
def wave(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','11025','-ac','1','-f','f32le','-'],capture_output=True).stdout,'f4').astype(float)
def f2(f,sr=11025):
    """Second formant of the last vowel: about 1300-1700 for a, 1900 and up for i."""
    x=wave(f);n=int(.025*sr);h=int(.01*sr);R=[]
    for i in range(0,len(x)-n,h):
        w=x[i:i+n];a=np.correlate(w,w,'full')[n-1:];R.append((np.sqrt((w**2).mean()),a[27:138].max()/(a[0]+1e-9),i,w))
    m=max(q[0] for q in R);v=[q for q in R if q[0]>.15*m and q[1]>.5]
    if not v: return 0
    g=[v[-1]]
    for q in v[-2::-1]:
        if g[-1][2]-q[2]>.045*sr: break
        g.append(q)
    o=[]
    for q in g[:9]:
        w=q[3];w=np.append(w[0],w[1:]-.95*w[:-1])*np.hamming(n);r=np.correlate(w,w,'full')[n-1:][:13]
        a=np.linalg.solve(np.array([[r[abs(i-j)] for j in range(12)] for i in range(12)])+np.eye(12)*r[0]*1e-6,r[1:13])
        z=np.roots(np.r_[1,-a]);z=z[z.imag>.01];F=sorted(p for p,b in zip(np.angle(z)*sr/2/np.pi,-np.log(abs(z))*sr/np.pi) if p>900 and b<450)
        if F: o.append(F[0])
    return int(np.median(o)) if o else 0
def listen(ks,d,done=lambda g:None):
    out={}
    with cf.ThreadPoolExecutor(4) as x:
        for g in x.map(lambda b:ask(b,d),[ks[i:i+12] for i in range(0,len(ks),12)]): out.update(g);done(g)
    return out
if __name__=='__main__':
    d=sys.argv[1];lim=int(sys.argv[2]) if len(sys.argv)>2 else 999;A=json.load(open(H+'/audio.json'))
    out=json.load(open(d+'/heard.json')) if os.path.exists(d+'/heard.json') else {}
    ks=[k for k in A if os.path.exists(f'{d}/{k}.mp3') and k not in out][:lim]
    def note(got):
        for k,h in got.items():
            v,t=A[k];w=bare(arabic(t));q=SequenceMatcher(None,w,bare(h)).ratio();e=re.sub(r'[^\w\']','',t);n=''
            if re.search('[ai]k$',e) and not e.endswith('iik'):
                z=f2(f'{d}/{k}.mp3');cut=2000 if v[0]=='f' else 1650
                if (z>cut)!=e.endswith('ik'): q=0;n=f' ending {z}'
            out[k]=[q>=.75 and '[bad]' not in h,t,h+n]
        json.dump(out,open(d+'/heard.json','w'),ensure_ascii=False,indent=0)
    listen(ks,d,note)
    b=[(k,*out[k][1:]) for k in out if not out[k][0]];print(len(out),'heard,',len(b),'to look at');[print(' ',*q,sep=' | ') for q in b]
