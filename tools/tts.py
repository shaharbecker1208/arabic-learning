"""audio.json -> public/audio/*.mp3.  Usage: tts.py MODEL.onnx SHARD/N"""
import json,sys,os,subprocess,hashlib,numpy as np,pyworld as pw,warnings;warnings.simplefilter('ignore')
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
import phon
from piper_tts import PiperVoice,SynthesisConfig
A=json.load(open(H+'/audio.json'));v=PiperVoice.load(sys.argv[1]);n=v.config.sample_rate
i0,N=map(int,sys.argv[2].split('/'));O=os.path.dirname(H)+'/public/audio';os.makedirs(O,exist_ok=True)
VO={'m':None,'m2':(.86,.95),'f':(1.7,1.16),'f2':(1.95,1.2)}   # pitch, formant shift
for k,(vo,t) in list(A.items())[i0::N]:
    p=O+f'/{k}.mp3'
    if os.path.exists(p): continue
    s=phon.ipa(t);s=s if s[-1] in '.?!' else s+'.'
    a=v.phoneme_ids_to_audio(v.phonemes_to_ids(list(s)),SynthesisConfig(length_scale=1.2 if ' ' not in t else 1.1,noise_scale=.5,noise_w_scale=.6))
    x=np.asarray(a[0] if isinstance(a,tuple) else a,dtype=np.float64).squeeze()
    if VO[vo]:
        fp,ff=VO[vo];f0,tt=pw.harvest(x,n);sp=pw.cheaptrick(x,f0,tt,n);ap=pw.d4c(x,f0,tt,n)
        b=np.arange(sp.shape[1]);sp=np.array([np.exp(np.interp(b/ff,b,np.log(r))) for r in sp]).copy(order='C')
        ap=np.array([np.interp(b/ff,b,r) for r in ap]).copy(order='C')
        x=pw.synthesize(f0*fp,sp,ap,n)
    e=np.where(np.abs(x)>.02*np.abs(x).max())[0];x=x[max(0,e[0]-800):e[-1]+2200]
    x=x/np.abs(x).max()*.85
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(n),'-ac','1','-i','-','-b:a','48k',p],input=(x*32767).astype('<i2').tobytes(),check=True)
