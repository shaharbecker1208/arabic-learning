"""audio.json -> public/audio/*.mp3, for clips that do not exist yet.
Usage: tts.py WOMAN.onnx MAN.onnx SHARD/N   (dii and miro_V2, by OpenVoiceOS / TigreGotico, CC BY-NC-SA 4.0)"""
import json,sys,os,subprocess,numpy as np
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
import phon
from piper_tts import PiperVoice,SynthesisConfig
A=json.load(open(H+'/audio.json'));V={'f':PiperVoice.load(sys.argv[1]),'m':PiperVoice.load(sys.argv[2])}
i0,N=map(int,sys.argv[3].split('/'));O=os.path.dirname(H)+'/public/audio';os.makedirs(O,exist_ok=True)
SHIFT={'f2':1.07,'m2':.93}   # a second speaker in the same call: the same voice, slightly higher or lower
for k,(vo,t) in list(A.items())[i0::N]:
    p=O+f'/{k}.mp3'
    if os.path.exists(p): continue
    s=phon.ipa(t);s=s if s[-1] in '.?!' else s+'.'
    v=V[vo[0]];r=SHIFT.get(vo,1);n=v.config.sample_rate
    a=v.phoneme_ids_to_audio(v.phonemes_to_ids(list(s)),SynthesisConfig(length_scale=1.3*r,noise_scale=.667,noise_w_scale=.75))
    x=np.asarray(a[0] if isinstance(a,tuple) else a,dtype=np.float64).squeeze()
    e=np.where(np.abs(x)>.02*np.abs(x).max())[0];x=x[max(0,e[0]-800):e[-1]+2600]
    x=x/np.abs(x).max()*.85
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(round(n*r)),'-ac','1','-i','-','-ar','22050','-b:a','64k',p],input=(x*32767).astype('<i2').tobytes(),check=True)
