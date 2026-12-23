function renderer(canvas,base64,layout,vert,frag){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true})
  if(!gl) return null
  const program=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
    const sh=gl.createShader(type); gl.shaderSource(sh,src);gl.compileShader(sh)
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
    gl.attachShader(program,sh)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const data=Uint8Array.from(atob(base64),c=>c.charCodeAt(0))
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,false,10,0)
  gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,false,10,6)
  const u={};for(const k of ['eye','rightDir','front','upDir','lens','time','offset','sky','room'])u[k]=gl.getUniformLocation(program,k)
  const put=(n,x=0,y=0,z=0)=>{const a=layout.groups[n];gl.uniform3f(u.offset,x,y,z);gl.drawArrays(gl.TRIANGLES,a.first,a.count)}
  return function(view,clock,quality){
    const scale=Math.min(quality,devicePixelRatio,2100/innerWidth)
    const w=Math.round(innerWidth*scale),h=Math.round(innerHeight*scale)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.uniform3fv(u.eye,view.eye);gl.uniform3fv(u.rightDir,view.right);gl.uniform3fv(u.front,view.front);gl.uniform3fv(u.upDir,view.up)
    gl.uniform2f(u.lens,view.zoom*h/w,view.zoom);gl.uniform1i(u.room,+view.room);gl.uniform1f(u.time,clock)
    gl.disable(gl.DEPTH_TEST);gl.uniform1i(u.sky,1);gl.drawArrays(gl.TRIANGLES,0,3)
    gl.enable(gl.DEPTH_TEST);gl.uniform1i(u.sky,0)
    if(view.room)put(0)
    else {put(1);if(view.guest)put(2);put(3,(clock*4.6+22)%72-36,0,11);put(4,9-(clock*1.12)%20,.026*Math.abs(Math.sin(clock*5)),7.3)}
  }
}
function camera(x,y,z,a,b,zoom,room,guest=false){
  const c=Math.cos(a),s=Math.sin(a),C=Math.cos(b),S=Math.sin(b)
  return {eye:[x,y,z],right:[c,0,-s],front:[s*C,S,c*C],up:[-s*S,C,-c*S],zoom,room,guest}
}
function project(v,x,y,z){
  const dot=a=>(x-v.eye[0])*a[0]+(y-v.eye[1])*a[1]+(z-v.eye[2])*a[2]
  const depth=dot(v.front)
  if(depth<=.15)return null
  const k=.5*innerHeight*v.zoom/depth
  return [innerWidth*.5+dot(v.right)*k,innerHeight*.5-dot(v.up)*k]
}
