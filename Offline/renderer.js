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
  const depth=new Uint8Array(2048*2048),bytes=atob(sunMap)
  for(let i=0,at=0;i<bytes.length;i+=2){const n=bytes.charCodeAt(i);depth.fill(bytes.charCodeAt(i+1),at,at+n);at+=n}
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,2048,2048,0,gl.RED,gl.UNSIGNED_BYTE,depth)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  const u={};for(const k of ['eye','rightDir','front','upDir','lens','time','offset','sky','room','turn','swing','scaleActor','daylight','night','storm'])u[k]=gl.getUniformLocation(program,k)
  const put=(n,x=0,y=0,z=0,turn=0,swing=0)=>{gl.uniform1f(u.swing,swing);gl.uniform1f(u.scaleActor,n===5?1.635:1);gl.uniform1f(u.turn,turn);const a=layout.groups[n];gl.uniform3f(u.offset,x,y,z);gl.drawArrays(gl.TRIANGLES,a.first,a.count)}
  return function(view,clock,quality){
    const scale=Math.min(quality,devicePixelRatio,2100/innerWidth)
    const w=Math.round(innerWidth*scale),h=Math.round(innerHeight*scale)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.uniform3fv(u.eye,view.eye);gl.uniform3fv(u.rightDir,view.right);gl.uniform3fv(u.front,view.front);gl.uniform3fv(u.upDir,view.up)
    gl.uniform2f(u.lens,view.zoom*h/w,view.zoom);gl.uniform1i(u.room,+view.room);gl.uniform1f(u.time,clock)
    const hour=run?(run.minute%1440)/60:19,light=Math.min(hour-5.8,19.5-hour)
    gl.uniform1f(u.daylight,Math.max(0,Math.min(1,(light-.45)/1.9)))
    gl.uniform1f(u.night,Math.max(0,Math.min(1,-light/1.3)))
    gl.uniform1f(u.storm,run?.boss===1?1:0)
    gl.disable(gl.DEPTH_TEST);gl.uniform1i(u.sky,1);gl.drawArrays(gl.TRIANGLES,0,3)
    gl.enable(gl.DEPTH_TEST);gl.uniform1i(u.sky,0)
    if(view.room)put(0)
    else {
      const t=run?.boss===1?0:clock
      put(1);if(view.guest)put(2)
      put(3,(t*4.6+22)%182-91,0,11)
      put(4,16-(t*1.12)%32,.065+.035*Math.abs(Math.sin(t*5)),9,Math.PI/2,.32*Math.sin(t*5))
      put(6,run?.parkX??7,0,run?.parkZ??-4,run?.carYaw??Math.PI/2)
      if(run?.boss===1){
        put(5,run.hunterX,.038*Math.sin(clock*12),run.hunterZ,Math.atan2(run.hunterX-run.x,run.hunterZ-run.z),run.chaseMs>=3700?.55*Math.sin(clock*10):0)
        const f=Math.min(11,run.chaseMs*.001)
        put(7,-45+f*1.7,f*1.45,29+f)
      }else put(7,-45,.02,29)
      const dance=run&&run.danceUntil>run.seconds
      put(8,-6,dance?.48*Math.abs(Math.sin(clock*6)):0,36,dance?clock*5:-.42,dance?.58*Math.sin(clock*6):0)
    }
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
