#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec3 position;
layout(location=1) in vec4 paint;
uniform vec3 eye,rightDir,upDir,front,offset;
uniform vec2 lens;
uniform int sky;
out vec3 color,point;
flat out int surface;
void main(){
    color=paint.rgb/255.;
    surface=int(paint.w);
    if(sky!=0){
        vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
        gl_Position=vec4(p,.999999,1.);
        point=front+rightDir*p.x/lens.x+upDir*p.y/lens.y;
    }else{
        point=position/256.+offset;
        vec3 delta=point-eye;
        float z=dot(delta,front);
        gl_Position=vec4(lens*vec2(dot(delta,rightDir),dot(delta,upDir)),z*1.0008-.10004,z);
    }
}
