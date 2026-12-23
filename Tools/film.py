"""Панорама района через игровые модели и GLSL. Камера специально поставлена для обзора."""
from check_gles import draw,W,H
from pathlib import Path
import subprocess as sp
from math import sin,pi
fps=24
# Сцена, длительность, начальная и конечная позиции камеры и оптика, смещение времени, день, ночь
cuts=[
('menu',3.3,(-1.,1.42,-9.6,.02,.095,1.83),(.2,1.55,-6.9,.05,.101,1.72),.35,0,0),
('district',2.45,(-31,34,-23,.62,-.69,1.56),(-23,28,-14,.61,-.58,1.62),0,.87,0),
('ride',2.65,(24,3.8,-20.4,0,-.256,1.56),(24,3.8,.8,0,-.256,1.56),0,.9,0),
('parts',2.2,(40.7,1.62,16.9,.18,.13,1.47),(42.5,1.67,19.7,-.15,.22,1.49),.5,.57,0),
('home',2.0,(1.17,1.7,.76,.44,-.37,1.64),(2.09,1.5,1.24,.15,-.358,1.65),3,0,0),
('meeting',2.2,(-4.46,1.59,-4.06,.31,-.081,1.57),(-3.16,1.59,-2.25,-.012,-.11,1.44),1.2,0,0),
('river',2.4,(-6.3,1.59,-51.8,2.95,.002,1.48),(-2.2,1.51,-52.7,3.62,.12,1.51),.6,0,.37),
('hamlet',3.3,(-45,1.45,23,0,.039,1.84),(-45,1.4,19.35,0,.095,2.18),0,0,0)]
out=Path('Builds');out.mkdir(exist_ok=True)
def title(text,size,x,y,t,t2,col='fff5de'):
    return "drawtext=fontfile=Assets/Resources/Oswald_700Bold.ttf:text='"+text+"':fontsize="+str(size)+":x="+str(x)+":y="+str(y)+":fontcolor=0x"+col+":shadowcolor=0x13182a:shadowy=3:shadowx=1:enable='between(t,"+str(t)+","+str(t2)+")'"
duration=sum(c[1] for c in cuts)
flt=','.join(['vflip',title('НАША РАША',83,64,'h-176',0,3.25),title('ОРЕНБУРГ   /   ДЕЛА РАЙОНА    •    0.2',26,68,'h-70',0,3.25,'ffd15a'),
 title('РАЙОН  /  16 ТОЧЕК НА КАРТЕ',29,57,'h-71',3.32,5.72),
 title('ДОСТАВКА ДЕТАЛЕЙ',29,57,'h-71',8.4,10.58),
 title('10 ЭТАПОВ РЕМОНТА',29,57,'h-71',10.63,12.58),
 title('ТОРГ И ВСТРЕЧИ',29,57,'h-71',12.61,14.75),
 title('ГАМЛЕТ',77,'(w-tw)/2','h-176',17.5,20.5,'ffca44'),
 title('ХРАНИТЕЛЬ ДВОРА ЛЁНЬКИ',25,'(w-tw)/2','h-71',17.5,20.5),
 'fade=t=in:st=0:d=0.25','fade=t=out:st=19.83:d=0.67'])
proc=sp.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{W}x{H}','-r',str(fps),'-i','-', '-i','Assets/Resources/Chase.mp3','-vf',flt,'-af','afade=t=out:st=19.55:d=0.95','-t',str(duration),'-c:v','libx264','-preset','veryfast','-threads','3','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',str(out/'NR-0.2-Preview.mp4')],stdin=sp.PIPE)
elapsed=0
for name,seconds,start,end,base,day,night in cuts:
    n=round((elapsed+seconds)*fps)-round(elapsed*fps)
    for i in range(n):
        t=i/(n-1)
        if name!='ride':t=.68*t+.32*t*t*(3-2*t)
        view=[a*(1-t)+b*t for a,b in zip(start,end)]
        if name=='hamlet':
            view[1]+=.019*sin(i/fps*10);view[3]+=.008*sin(i/fps*6)
        proc.stdin.write(draw(name,*view,int(name=='home'),base+i/fps,True,day,night))
    elapsed+=seconds
    print(name,elapsed,flush=True)
proc.stdin.close()
assert proc.wait()==0
