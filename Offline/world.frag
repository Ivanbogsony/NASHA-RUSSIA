#version 300 es
precision highp float;
precision highp int;
in vec3 color,point;
flat in int surface;
out vec4 outColor;
uniform vec3 eye;
uniform float time;
uniform int sky,room;
float hash(vec2 p){
    vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
    v+=dot(v,v.yzx+33.33);
    return fract((v.x+v.y)*v.z);
}
float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float band(float x,float w){return 1.-smoothstep(w,w+fwidth(x),abs(fract(x)-.5));}
vec3 skyColor(vec3 ray){
    vec3 sun=normalize(vec3(.135,.343,1.));
    float h=max(0.,ray.y);
    float d=distance(sun,ray);
    vec3 a=mix(vec3(1.,.686,.49),vec3(.87,.435,.483),smoothstep(.0,.48,h));
    a=mix(a,vec3(.235,.238,.476),smoothstep(.36,.88,h));
    vec2 uv=ray.xz/(max(.0,h)+.06)*vec2(1.7,4.6)+vec2(time*.013,0.);
    float n=.55*noise(uv)+.29*noise(uv*2.7)+.16*noise(uv*5.);
    float f=smoothstep(.44,.67,n)*smoothstep(.02,.16,h);
    a=mix(a,mix(vec3(1.,.72,.56),vec3(.531,.337,.482),smoothstep(.52,.75,n)),f*.77);
    a+=vec3(.65,.402,.125)*exp(-4.3*d);
    a=mix(a,vec3(1.,.968,.746),1.-smoothstep(.062,.065,d));
    if(room==1)a=mix(vec3(.99,.901,.726),vec3(.32,.653,.91),smoothstep(.01,.61,h))+f*.205;
    return a;
}
void main(){
    vec3 v=point-eye;
    vec3 p=point;
    vec3 c=color;
    float grain=hash(gl_FragCoord.xy)-.5;
    if(sky==1)c=skyColor(normalize(point));
    else{
        float dist=length(v);
        float X=p.x+p.z;
        if(surface==1){
            float stripe=sin(X*33.)*.033+sin(X*66.)*.031;
            float flower=pow(max(0.,cos(X*16.)*sin(p.y*13.)),6.);
            c*=1.+stripe-.07*flower;
        }
        if(surface==3 || surface==6){
            vec2 uv=surface==3?p.xz:vec2(p.x+p.z,p.z+p.y);
            float row=floor(uv.y*5.);
            c*=.93+noise(uv*vec2(3.,123.))*.11;
            if(surface==3){
                c*=.92+hash(vec2(row,0))*.13;
                c*=1.-.26*max(band(uv.y*5.+.5,.015),band(uv.x*.58+hash(vec2(row,11.)),.002));
            }
        }
        if(surface==2){
            vec3 r=normalize(v);
            float h=abs(r.y);
            c=mix(c,vec3(.981,.612,.394),.48*smoothstep(.0,.47,h));
            c+=pow(abs(sin((p.x-p.y*.68+p.z)*2.6)),17.)*.064;
        }
        if(surface==5)c*=1.-.205*max(band(p.x/2.75,.008),band(p.y/2.72,.007));
        if(surface==7){
            c*=.91+.13*noise(p.xz*4.)+.18*(noise(p.xz*45.)-.5);
            c+=.072*noise(vec2(p.x*3.,p.z*29.))*(1.-smoothstep(.05,.23,abs(normalize(v).y)));
        }
        if(surface==8)c=mix(vec3(.034,.12,.25),vec3(.351,.803,.88),.5+.5*sin(p.x*5.-3.*p.y+sin(p.y*15.)));
        if(surface==10){
            float row=floor(p.y*9.);
            c*=.86+hash(vec2(floor(X*3.+row*.5),row))*.23;
            c=mix(c,vec3(.69,.532,.449),.4*max(band(X*3.+row*.5,.021),band(p.y*9.,.07)));
        }
        if(room==1){
            c*=mix(vec3(.795,.76,.76),vec3(1.12,1.04,.94),smoothstep(-2.,2.85,p.z));
            vec2 q=vec2(p.x+.54*p.z,p.z-.4*p.x);
            if(p.y<.1) c+=vec3(.283,.172,.074)*(1.-smoothstep(.79,.88,abs(q.x+.12)))*(1.-smoothstep(1.5,1.56,abs(q.y-.29)))*(.46+.54*smoothstep(.035,.06,abs(q.x)));
            c+=vec3(.54,.288,.068)*exp(-2.2*distance(p,vec3(2.59,1.385,2.2)));
            c=mix(c,vec3(.991,.844,.718),min(.68,max(0.,dist-6.)*.017));
            if(p.y<.11){
                c*=.64+.36*smoothstep(.03,.65,length(max(abs(p.xz-vec2(-.92,2.2))-vec2(.93,.53),0.)));
                c*=.65+.35*smoothstep(.07,.58,length(max(abs(p.xz-vec2(2.1,2.4))-vec2(1.05,.48),0.)));
                c*=.57+.43*smoothstep(.15,.55,length(p.xz-vec2(-1.3,1.14)));
            }
            if(p.y<.12)c*=.72+.28*smoothstep(0.,.66,min(3.63-abs(p.x),3.-abs(p.z)));
        }else{
            if(surface!=4)c=c*vec3(1.05,.848,.796)+vec3(.043,.047,.107);
            c=mix(c,vec3(.946,.527,.444),min(.74,max(0.,dist-6.)*.012));
            vec3 ray=normalize(v);
            c+=vec3(.345,.144,.048)*exp(-6.*distance(ray,normalize(vec3(.135,.343,1.))));
            c+=vec3(.311,.159,.053)*exp(-distance(p,vec3(4.58,2.477,4.26))*1.6);
            if(p.y<.045 && surface==7){
                c*=.6+.4*smoothstep(.05,.81,length(max(abs(p.xz-vec2(-3.9,.97))-vec2(1.19,.24),0.)));
                c*=.67+.33*smoothstep(.1,.76,length((p.xz-vec2(.29,-2.84))*vec2(1.5,.75)));
                float shade=length((p.xz-vec2(3.,-.04))*vec2(.36,.31));
                c*=.67+.33*smoothstep(.7,1.,shade);
            }
        }
    }
    outColor=vec4(c+.021*grain,1.);
}
