"""Панорама текущей сцены. Запуск через EGL/Mesa. Требуются FFmpeg и NumPy."""
from check_gles import draw,W,H
from pathlib import Path
from math import sin,cos,pi
import subprocess as sp,numpy as np,wave,sys
fps=24
duration=16
# Координаты камеры, углы, оптика. Управление камерой независимо от геймплея.
cuts=[
('menu',0,4,(-1.,1.42,-9.6,.02,.095,1.83),(.2,1.55,-6.9,.05,.101,1.72),.35),
('home',1,3.2,(.52,1.61,-2.14,-.38,-.16,1.42),(.18,1.52,-1.34,.04,-.15,1.46),0),
('home',1,2.4,(1.42,1.42,.97,.55,-.37,1.88),(2.09,1.4,1.24,.15,-.358,1.65),3),
('meeting',0,3.2,(-4.77,1.61,-3.81,.451,-.095,1.48),(-3.06,1.57,-2.31,.021,-.11,1.53),1.2),
('menu',0,3.2,(-1.04,1.11,-5.27,.64,.046,1.75),(.67,1.41,-5.93,.334,.071,1.76),9.2)]
out=Path('Builds');out.mkdir(exist_ok=True)
rate=44100
rng=np.random.default_rng(56)
track=np.zeros(duration*rate)
def note(at,freq,len_,level,bass=False):
    a=round(at*rate);x=track[a:a+int(len_*rate)]
    t=np.arange(len(x))/rate
    v=2*pi*freq*t
    x+=level*(1-np.exp(-t*45))*np.exp(-t*(1.9 if bass else 2.85))*(np.sin(v)+.23*np.sin(2.003*v)+.12*np.sin(3*v))*np.clip((len_-t)*8,0,1)
for i in range(8):
    hz=[110,87.307,130.81,97.998,110,87.307,130.81,97.998][i]
    note(i*2,hz,2,.146,True)
    h=[0,7,15 if i%4==0 else 16,19,24,19,15 if i%4==0 else 16,7]
    for j in range(8):
        if j==3 and i%2:continue
        note(i*2+j*.25,2*hz*(2**(h[j]/12)),1.6,.078 if j%2==0 else .046)
    for j in (0,1):
        a=int((i*2+j)*rate);t=np.arange(int(rate*.3))/rate
        track[a:a+len(t)]+=.088*np.sin(2*pi*(53*t-2.37*np.exp(-t*33)))*np.exp(-t*13)
track+=rng.normal(0,.0013,len(track))
track[11520:]+=track[:-11520]*.205
track[-44100:]*=np.linspace(1,0,44100)
with wave.open(str(out/'score.wav'),'wb') as f:
    f.setparams((1,2,rate,0,'NONE',''));f.writeframes((track*32000).astype('<i2').tobytes())
font='Assets/Resources/Oswald_700Bold.ttf'
flt="vflip,drawtext=fontfile="+font+":text='НАША РАША':fontsize=79:x=60:y=h-182:fontcolor=0xfff6df:shadowcolor=0x291e33:shadowy=4:enable='lt(t,3.84)',drawtext=fontfile="+font+":text='ОРЕНБУРГ   /   ПЕРВАЯ СДЕЛКА    •    0.1':fontsize=24:x=64:y=h-76:fontcolor=0xffd15a:shadowcolor=0x211d30:shadowy=2:enable='lt(t,3.84)',fade=t=in:st=0:d=0.25,fade=t=out:st=15.3:d=.7"
flt=flt.replace('d=.7','d=0.7')
proc=sp.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{W}x{H}','-r',str(fps),'-i','-', '-i',str(out/'score.wav'),'-vf',flt,'-c:v','libx264','-preset','veryfast','-threads','3','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart',str(out/'NashaRasha-Preview.mp4')],stdin=sp.PIPE)
elapsed=0
for name,room,seconds,start,end,base in cuts:
    n=round((elapsed+seconds)*fps)-round(elapsed*fps)
    for i in range(n):
        t=i/(n-1);t=.68*t+.32*t*t*(3-2*t)
        view=[a*(1-t)+b*t for a,b in zip(start,end)]
        proc.stdin.write(draw(name,*view,room,base+i/fps,True))
    elapsed+=seconds
    print(name,elapsed,flush=True)
proc.stdin.close()
assert proc.wait()==0
