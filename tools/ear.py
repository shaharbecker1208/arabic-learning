"""Listens with a recogniser that runs on this computer (whisper small, through sherpa-onnx), so checking has no limit. WHISPER=DIR/small-"""
import os,sys,re,subprocess,numpy as np
from difflib import SequenceMatcher
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
from arabic import arabic
from check import bare,f2
R=None
def hear(x,sr):
    global R
    if R is None:
        import sherpa_onnx;W=os.environ['WHISPER']
        R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language='ar',num_threads=1,tail_paddings=800)
    x=np.interp(np.arange(int(len(x)*16000/sr))*sr/16000,np.arange(len(x)),x).astype('f4');z=np.zeros(4800,'f4')
    s=R.create_stream();s.accept_waveform(16000,np.concatenate([z,x,z]));R.decode_stream(s);return s.result.text.strip()
def pcm(f,sr=16000): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar',str(sr),'-ac','1','-f','f32le','-'],capture_output=True).stdout,'f4').astype(float)
def score(f,v,t):
    """How much of the line was heard, and what. A man called by the woman's ending, or the other way round, loses .3."""
    h=hear(pcm(f),16000);q=SequenceMatcher(None,bare(arabic(t)),bare(h)).ratio();e=re.sub(r"[^\w']",'',t)
    if re.search('[ai]k$',e) and not e.endswith('iik') and (f2(f)>(2000 if v[0]=='f' else 1650))!=e.endswith('ik'): q-=.3
    return round(q,2),h
def heard(d):
    """Every clip that was already listened to, as it is now: {key: [score, heard, voice, text, time of the file]}"""
    import json,glob
    return {k:x for f in glob.glob(d+'/ear-*.json') for k,x in json.load(open(f)).items() if os.path.exists(f'{d}/{k}.mp3') and x[4]==int(os.path.getmtime(f'{d}/{k}.mp3'))}
if __name__=='__main__':
    import json
    d,i,n=sys.argv[1],*map(int,sys.argv[2].split('/'));A=json.load(open(H+'/audio.json'));L=f'{d}/ear-{i}.json';o=json.load(open(L)) if os.path.exists(L) else {};done=heard(d)
    for k in [k for k in A if os.path.exists(f'{d}/{k}.mp3') and k not in done][i::n]:
        o[k]=[*score(f'{d}/{k}.mp3',*A[k]),*A[k],int(os.path.getmtime(f'{d}/{k}.mp3'))];json.dump(o,open(L+'.part','w'),ensure_ascii=False);os.replace(L+'.part',L)
