"""Synthesises a seamless 12s bus-interior loop -> public/audio/bus.mp3"""
import numpy as np,subprocess,os
n=22050;L=12*n;r=np.random.default_rng(4);f=np.fft.rfftfreq(L,1/n)
def noise(g): return np.fft.irfft(np.fft.rfft(r.normal(size=L))*g(f),L)      # circular, so it loops
t=np.arange(L)/n;nz=lambda x:x/np.std(x)
low=nz(noise(lambda f:(f>30)/(1+(f/110)**2)));air=nz(noise(lambda f:(f>200)/(1+(f/900)**2)))
eng=sum(np.sin(2*np.pi*k*41*t+k)/k for k in range(1,7))*(1+.15*np.sin(2*np.pi*t/6))
bab=nz(noise(lambda f:np.exp(-((f-500)/350)**2)))*(.5+.5*np.sin(2*np.pi*3.5*t+2*np.sin(2*np.pi*t/4)))*(.6+.4*np.sin(2*np.pi*t/3))
x=.5*low+.18*air+.22*eng+.16*bab;x=x/np.abs(x).max()*.6
o=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/public/audio/bus.mp3'
subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(n),'-ac','1','-i','-','-b:a','64k',o],input=(x*32767).astype('<i2').tobytes(),check=True)
