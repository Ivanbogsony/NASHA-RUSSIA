Shader "Orenburg/Evening" {
Properties { _SunMap ("Sun map", 2D) = "black" {} }
SubShader {
    Tags { "RenderType"="Opaque" "Queue"="Geometry" }
    Pass {
        Cull Off
        CGPROGRAM
        #pragma target 3.0
        #pragma vertex vert
        #pragma fragment frag
        #include "UnityCG.cginc"
        float _Inside,_Day,_Night,_Chase,_Swing,_ActorScale;
        sampler2D _SunMap;
        struct Input { float4 v:POSITION; float4 c:COLOR; float2 m:TEXCOORD0; };
        struct Output { float4 pos:SV_POSITION; float4 c:COLOR; float3 wp:TEXCOORD0; float m:TEXCOORD1; };
        Output vert(Input v) {
            Output o;
            if(v.m.x>=30 && v.m.x<=33){
                float sy=_ActorScale*(v.m.x>=32?1.36:.815);
                float a=(v.m.x==30 || v.m.x==33 ? 1 : -1)*_Swing*(v.m.x>=32 ? .79 : 1);
                float2 q=v.v.yz-float2(sy,0);
                v.v.yz=float2(q.x*cos(a)-q.y*sin(a)+sy,q.y*cos(a)+q.x*sin(a));v.m.x=0;
            }
            o.pos=UnityObjectToClipPos(v.v);o.c=v.c;
            o.wp=mul(unity_ObjectToWorld,v.v).xyz;o.m=v.m.x;
            return o;
        }
        float4 frag(Output i):SV_Target {
            float3 c=i.c.rgb,p=i.wp;
            float3 v=p-_WorldSpaceCameraPos;
            float d=length(v);
            float stripe=p.x+p.z;
            int m=(int)round(i.m);
            float3 ray=normalize(v);
            if(m==20){
                float h=saturate(ray.y);
                c=lerp(float3(1,.7,.5),float3(.88,.405,.49),smoothstep(0,.5,h));
                c=lerp(c,float3(.21,.21,.43),smoothstep(.38,.93,h));
                float dst=distance(ray,normalize(float3(.25,.625,1)));
                c+=float3(.77,.43,.115)*exp(-4.3*dst);
                c=lerp(c,float3(1,.98,.69),1-smoothstep(.062,.066,dst));
                c=lerp(c,lerp(float3(.94,.89,.82),float3(.22,.51,.82),smoothstep(0,.68,h)),_Day);
                c=lerp(c,lerp(float3(.25,.275,.415),float3(.028,.052,.129),smoothstep(0,.61,h))+.72*(1-smoothstep(.035,.038,dst)),_Night);
                if(_Inside>.5) c=lerp(float3(1,.895,.74),float3(.36,.6,.87),smoothstep(0,.7,h));
            } else {
                if(m==1)c*=1+.04*sin(stripe*33)+.037*sin(stripe*61);
                if(m==2)c=lerp(c,float3(1,.68,.432),.51*smoothstep(.01,.47,abs(ray.y)));
                if(m==3)c*=.94+.045*sin(p.z*170+p.x*2)-.18*step(.962,frac(p.z*5));
                if(m==8)c=lerp(float3(.04,.11,.25),float3(.35,.8,.88),.5+.5*sin(p.x*5.-3.*p.y+sin(p.y*15.)));
                if(m==10)c*=.865+.14*step(.042,frac(p.y*9.));
                if(_Inside>.5){
                    c*=lerp(float3(.79,.76,.76),float3(1.09,1,.93),smoothstep(-2.,2.85,p.z));
                    c+=float3(.54,.288,.068)*exp(-2.2*distance(p,float3(2.59,1.385,2.2)));
                    c=lerp(c,float3(.991,.844,.718),min(.68,max(0.,d-6.)*.017));
                }else{
                    float2 uv=(p.xz-float2(.4,1.6)*p.y)/204.8+.5;
                    float shadow=smoothstep(.22,.58,tex2D(_SunMap,uv).r*31.875-p.y);
                    if(m==11)c+=sin(4.3*p.x+21*p.z+_Time.y*1.76)*.047;
                    if(m==7)c*=.91+.14*frac(sin(dot(floor(p.xz*32),float2(93.835,42.917)))*43758.5453);
                    if(m!=4){
                        c=lerp(c*float3(1.05,.848,.796)+float3(.043,.047,.107),c*float3(1.04,1.02,1.01)+.023,_Day);
                        c*=lerp(float3(1,1,1),float3(.52,.63,.79),shadow*(1-_Night));
                        c=lerp(c,c*float3(.31,.41,.62)+float3(.021,.028,.068),_Night);
                    }else c=lerp(c,c*float3(.81,.83,.94),_Day*.64);
                    float3 haze=lerp(lerp(float3(1,.684,.544),float3(.88,.9,.935),_Day),float3(.174,.21,.33),_Night);
                    c=lerp(c,haze,1-exp(-.009*max(0,d-7)));
                    c+=(1-_Night)*float3(.34,.144,.048)*exp(-6.*distance(ray,normalize(float3(.25,.625,1.))));
                }
            }
            c=lerp(c,c*float3(.8,.52,.62)+float3(.089,0,.042),_Chase);
            #ifndef UNITY_COLORSPACE_GAMMA
                c=GammaToLinearSpace(c);
            #endif
            return float4(c,1);
        }
        ENDCG
    }
}
}
