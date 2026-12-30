"""audio.json -> public/audio/*.mp3, for clips that do not exist yet. Free, and runs on this computer.
Each clip is said in several ways, a speech recogniser listens to every try, and the one that sounds most like the word is kept.
The two voices were never taught a long "oo", so it is asked for as a neighbouring vowel; that is most of what this fixes.
Usage: tts.py WOMAN.onnx MAN.onnx WHISPER_DIR/small- SHARD/N
(dii and miro_V2, by OpenVoiceOS / TigreGotico, CC BY-NC-SA 4.0; sherpa-onnx whisper small)
Scores go to tools/heard-SHARD.json: {key: [score, voice, text, what was heard]}."""
import json,sys,os,re,subprocess,itertools,random,numpy as np,sherpa_onnx
from difflib import SequenceMatcher
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
import phon
from arabic import arabic
from check import bare,f2
from piper_tts import PiperVoice,SynthesisConfig
AGAIN=len(sys.argv)>5   # any fifth argument: try the weak ones again, and replace only what gets better
W=sys.argv[3];i0,N=map(int,sys.argv[4].split('/'));O=os.path.dirname(H)+'/public/audio';os.makedirs(O,exist_ok=True)
V={'f':PiperVoice.load(sys.argv[1]),'m':PiperVoice.load(sys.argv[2])}
R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language='ar',num_threads=1,tail_paddings=800)
A=json.load(open(H+'/audio.json'))
SHIFT={'f2':1.07,'m2':.93}   # a second speaker in the same call: the same voice, slightly higher or lower
def hear(x,sr):
    x=np.interp(np.arange(int(len(x)*16000/sr))*sr/16000,np.arange(len(x)),x).astype('f4');z=np.zeros(4800,'f4')
    s=R.create_stream();s.accept_waveform(16000,np.concatenate([z,x,z]));R.decode_stream(s);return s.result.text.strip()
def say(v,s,r,ls,ns):
    a=V[v].phoneme_ids_to_audio(V[v].phonemes_to_ids(list(s)),SynthesisConfig(length_scale=ls*r,noise_scale=ns,noise_w_scale=.6))
    x=np.asarray(a[0] if isinstance(a,tuple) else a,dtype=np.float64).squeeze();sr=V[v].config.sample_rate
    e=np.where(np.abs(x)>.02*np.abs(x).max())[0];x=x[max(0,e[0]-800):e[-1]+2600];return x/np.abs(x).max()*.85,sr
def ways(t):
    s=phon.ipa(t);s=s if s[-1] in '.?!' else s+'.'
    o=['uː','aw'] if 'oː' in s else [''];e=['ei','aj'] if 'ei' in s else [''];a=[0,1] if re.search(r'a(?=[ .,?!]|$)',s) else [0]
    w=[]
    for x,y,z in itertools.product(o,e,a):
        q=s.replace('oː',x) if x else s
        if y: q=q.replace('ei',y)
        if z: q=re.sub(r'a(?=[ .,?!]|$)','aː',q)
        w.append(q)
        if ' ' not in q and re.search(r'uː\.$',q) and 'ˈ' in q: w.append(re.sub(r'uː\.$','ˈuː.',q.replace('ˈ','')))   # aloo: some voices need the weight at the end
    return w
LOG=f'{H}/heard-{i0}.json';log=json.load(open(LOG)) if os.path.exists(LOG) else {}
for k,(vo,t) in list(A.items())[i0::N]:
    p=O+f'/{k}.mp3'
    old=log.get(k,[1])[0]
    if os.path.exists(p) and (not AGAIN or old>=.78): continue
    random.seed(k+('b' if AGAIN else ''));r=SHIFT.get(vo,1);want=bare(arabic(t));end=re.sub(r"[^\w']",'',t);w=ways(t);best=(old,log[k][3]) if AGAIN and k in log else None
    for n in range(30 if AGAIN else 12):
        x,sr=say(vo[0],w[n%len(w)],r,random.choice((1.05,1.15,1.3,1.45) if AGAIN else (1.15,1.25,1.3)),random.choice((.3,.4,.55,.667,.8)));h=hear(x,sr)
        q=SequenceMatcher(None,want,bare(h)).ratio()
        if best and q<=best[0]: continue
        tmp=f'/tmp/tts-{i0}.mp3'
        subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(round(sr*r)),'-ac','1','-i','-','-ar','22050','-b:a','64k',tmp],input=(x*32767).astype('<i2').tobytes(),check=True)
        if re.search('[ai]k$',end) and not end.endswith('iik') and (f2(tmp)>(2000 if vo[0]=='f' else 1650))!=end.endswith('ik'): q-=.3   # -ak to a man, -ik to a woman
        if best and q<=best[0]: continue
        best=(q,h);os.replace(tmp,p+'.part')
        if q>=.97: break
    if os.path.exists(p+'.part'): os.replace(p+'.part',p)
    log[k]=[round(best[0],2),vo,t,best[1]];json.dump(log,open(LOG,'w'),ensure_ascii=False)
