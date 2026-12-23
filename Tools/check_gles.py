"""Локальная проверка игровых шейдеров на Linux без окна. Только стандартная библиотека и Mesa."""
import ctypes as C,os,math,json,sys
from pathlib import Path
os.environ.setdefault('EGL_PLATFORM','surfaceless')
os.chdir(Path(__file__).resolve().parents[1])
W,H=1280,720
E=C.CDLL('libEGL.so.1')
G=C.CDLL('libGLESv2.so.2')
ptr=C.c_void_p
I=C.c_int
F=C.c_float
def attrs(*n):return (I*(len(n)+1))(*n,0x3038)
def fun(lib,name,r,*args):
    f=getattr(lib,name)
    f.restype=r
    f.argtypes=args
    return f
D=fun(E,'eglGetDisplay',ptr,ptr)(None)
assert fun(E,'eglInitialize',I,ptr,ptr,ptr)(D,None,None)
cfg=ptr()
n=I()
assert fun(E,'eglChooseConfig',I,ptr,ptr,ptr,I,ptr)(D,attrs(0x3033,1,0x3040,64,0x3024,8,0x3023,8,0x3022,8,0x3025,24),C.byref(cfg),1,C.byref(n)) and n.value
ctx=fun(E,'eglCreateContext',ptr,ptr,ptr,ptr,ptr)(D,cfg,None,attrs(0x3098,3))
sur=fun(E,'eglCreatePbufferSurface',ptr,ptr,ptr,ptr)(D,cfg,attrs(0x3057,W,0x3056,H))
assert fun(E,'eglMakeCurrent',I,ptr,ptr,ptr,ptr)(D,sur,sur,ctx)
print(fun(G,'glGetString',C.c_char_p,I)(7937))
pr=G.glCreateProgram()
for ext,num in (('vert',35633),('frag',35632)):
    buf=C.c_char_p(Path('Offline/world.'+ext).read_bytes());sh=G.glCreateShader(num)
    G.glShaderSource(sh,1,C.byref(buf),None);G.glCompileShader(sh)
    status=I();G.glGetShaderiv(sh,35713,C.byref(status))
    msg=C.create_string_buffer(4096);G.glGetShaderInfoLog(sh,4096,None,msg)
    assert status.value,msg.value
    G.glAttachShader(pr,sh)
G.glLinkProgram(pr)
G.glGetProgramiv(pr,35714,C.byref(status))
G.glGetProgramInfoLog(pr,4096,None,msg)
assert status.value,msg.value
G.glUseProgram(pr)
geom=Path('Assets/Resources/World.bytes').read_bytes()
groups=json.loads(Path('Assets/Resources/Layout.json').read_text())['groups']
vbo=I()
G.glGenBuffers(1,C.byref(vbo));G.glBindBuffer(34962,vbo)
G.glBufferData(34962,len(geom),geom,35044)
for index,count,kind,off in ((0,3,5122,0),(1,4,5121,6)):
    G.glEnableVertexAttribArray(index);G.glVertexAttribPointer(index,count,kind,0,10,ptr(off))
def u(name,*args):
    loc=G.glGetUniformLocation(pr,name.encode())
    if name in ('sky','room'):G.glUniform1i(loc,int(args[0]))
    else:getattr(G,'glUniform'+str(len(args))+'f')(loc,*map(F,args))
def put(i,x=0,y=0,z=0):
    u('offset',x,y,z);G.glDrawArrays(4,groups[i]['first'],groups[i]['count'])
def draw(name,x,y,z,a,b,zoom,room,time=0,frame=False):
    c,s,Cs,S=math.cos(a),math.sin(a),math.cos(b),math.sin(b)
    G.glViewport(0,0,W,H);G.glClear(0x4100)
    u('eye',x,y,z);u('rightDir',c,0,-s);u('front',s*Cs,S,c*Cs);u('upDir',-s*S,Cs,-c*S)
    u('lens',zoom*H/W,zoom);u('room',room);u('time',time);u('sky',1)
    G.glDisable(2929);G.glDrawArrays(4,0,3);G.glEnable(2929);u('sky',0)
    if room:put(0)
    else:
        put(1);put(3,(time*4.6+22)%72-36,0,11);put(4,9-(time*1.12)%20,.026*abs(math.sin(time*5)),7.3)
        if name=='meeting':put(2)
    raw=C.create_string_buffer(W*H*4)
    G.glReadPixels(0,0,W,H,6408,5121,raw)
    assert G.glGetError()==0
    if frame:return raw.raw
    assert len(set(raw.raw[::79]))>50
    dest=Path(sys.argv[1] if len(sys.argv)>1 else '../renders')
    dest.mkdir(exist_ok=True,parents=True)
    (dest/(name+'.rgba')).write_bytes(b''.join(raw.raw[row*W*4:(row+1)*W*4] for row in reversed(range(H))))
    print('Rendered',name)
if __name__=='__main__':
    draw('menu',0,1.43,-7.65,-.035,.112,1.77,0,1.8)
    draw('home',.1,1.58,-1.35,0,-.13,1.43,1)
    draw('meeting',-3,1.58,-3.15,-.03,-.12,1.43,0,1.8)
