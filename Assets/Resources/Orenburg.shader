Shader "Orenburg/Evening" {
SubShader {
    Tags { "RenderType"="Opaque" "Queue"="Geometry" }
    Pass {
        Cull Off
        CGPROGRAM
        #pragma target 3.0
        #pragma vertex vert
        #pragma fragment frag
        #include "UnityCG.cginc"
        float _Inside;
        struct Input { float4 v:POSITION; float4 c:COLOR; float2 m:TEXCOORD0; };
        struct Output { float4 pos:SV_POSITION; float4 c:COLOR; float3 wp:TEXCOORD0; float m:TEXCOORD1; };
        Output vert(Input v) {
            Output o;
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
                float dst=distance(ray,normalize(float3(.135,.343,1)));
                c+=float3(.77,.43,.115)*exp(-4.3*dst);
                c=lerp(c,float3(1,.98,.69),1-smoothstep(.062,.066,dst));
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
                    if(m!=4)c=c*float3(1.05,.848,.796)+float3(.043,.047,.107);
                    c=lerp(c,float3(.946,.527,.444),min(.74,max(0.,d-6.)*.012));
                    c+=float3(.34,.144,.048)*exp(-6.*distance(ray,normalize(float3(.135,.343,1.))));
                }
            }
            #ifndef UNITY_COLORSPACE_GAMMA
                c=GammaToLinearSpace(c);
            #endif
            return float4(c,1);
        }
        ENDCG
    }
}
}
