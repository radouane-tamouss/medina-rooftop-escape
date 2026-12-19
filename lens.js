import * as T from 'three'
// Screen-space contact shadows and a wide angle action lens.
export function lens(renderer){
 const target=new T.WebGLRenderTarget(1,1,{samples:0,depthTexture:new T.DepthTexture(1,1),type:T.HalfFloatType})
 const quad=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const projected=new T.Vector3()
 const u={sunUV:{value:new T.Vector3()},depthMap:{value:target.depthTexture},frame:{value:target.texture},pixel:{value:new T.Vector2()},rush:{value:0},tick:{value:0}}
 let shader=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:`
 varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 v;
 uniform sampler2D frame,depthMap;uniform vec2 pixel;uniform float rush,tick;uniform vec3 sunUV;
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
 float depth(vec2 p){return .038/(1.0000543-texture2D(depthMap,p).x);}
 // Directional edge filtering in linear light. Keep texture detail on
 // low contrast surfaces, and only smooth along strong silhouettes.
 float lum(vec3 c){return sqrt(max(.0,dot(c,vec3(.21,.72,.07))));}
 vec3 edges(vec2 p){
  vec3 mid=texture2D(frame,p).rgb;
  vec2 a=pixel*.65;
  float ul=lum(texture2D(frame,p+vec2(-a.x,a.y)).rgb);
  float ur=lum(texture2D(frame,p+a).rgb);
  float ll=lum(texture2D(frame,p-a).rgb);
  float lr=lum(texture2D(frame,p+vec2(a.x,-a.y)).rgb);
  float lo=min(min(ul,ur),min(ll,lr)),hi=max(max(ul,ur),max(ll,lr));
  if(hi-lo<max(.043,.148*hi))return mid;
  vec2 axis=vec2(ul+ur-ll-lr,ul+ll-ur-lr);
  axis*=pixel/(.033+length(axis));
  vec3 aa=(texture2D(frame,p-axis*.59).rgb+texture2D(frame,p+axis*.59).rgb)*.5;
  return mix(mid,aa,.61);
 }
 void main(){
 vec2 e=v-.5;
 float r=dot(e,e);
 vec2 p=.5+e*(.965+.067*r);
 vec3 col=edges(p);
 float z=depth(p);
 float oc=0.;
 if(z<48.){
 vec2 ring=vec2(cos(hash(gl_FragCoord.xy)*6.28),sin(hash(gl_FragCoord.xy)*6.28));
 float rad=clamp(.15/z,.004,.07);
 for(int i=0;i<14;i++){
 ring=mat2(-.737,.676,-.676,-.737)*ring;
 vec2 offset=ring*rad*(float(i)+1.)/14.;
 offset.x*=pixel.x/pixel.y;
 float dz=z-depth(p+offset),range=length(offset)*z;
 oc+=smoothstep(.002+range*.7,.013+range*2.0,dz)*(1.-smoothstep(.04,.57,dz));
 }
 col*=max(.38,1.-oc*.079);
 }
 // Edge speed streaks stay out of the central landing area.
 vec3 sum=vec3(0.);
 for(int i=1;i<=4;i++)sum+=texture2D(frame,p-e*r*rush*.013*float(i)).rgb;
 col=mix(col,.25*sum,smoothstep(.035,.41,r)*.32*rush);
 // Scatter only bright sky and sunlit highlights. A threshold keeps black levels stable.
 vec3 glow=vec3(0.);
 vec2 halo=vec2(1.,0.);
 for(int j=0;j<9;j++){
  halo=mat2(-.737,.676,-.676,-.737)*halo;
  vec2 shift=halo*vec2(pixel.x/pixel.y,1.)*(.005+.006*float(j));
  glow+=max(vec3(0.),texture2D(frame,p+shift).rgb-1.07);
 }
 col+=min(glow*.014,vec3(.15));
 // Depth-gated, jittered shafts fade out when the sun leaves the frame.
 vec2 sunRay=sunUV.xy-p;
 float flare=sunUV.z*max(0.,1.-length(sunRay*vec2(pixel.y/pixel.x,1.))*.95);
 if(flare>.004&&z>1.){
  float lit=0.,noise=hash(gl_FragCoord.xy);
  for(int i=0;i<12;i++){
   float f=(float(i)+noise)/12.;
   vec2 tap=p+sunRay*(.62*f);
   lit+=smoothstep(72.,195.,depth(tap))*(1.-f);
  }
  col+=vec3(1.,.69,.36)*flare*lit*.041*smoothstep(1.,13.,z);
 }
 // A low-strength detail pass preserves fabric and tile relief in motion.
 vec2 s=pixel*1.25;
 vec3 around=.25*(texture2D(frame,p+s).rgb+texture2D(frame,p-s).rgb+
  texture2D(frame,p+vec2(s.x,-s.y)).rgb+texture2D(frame,p+vec2(-s.x,s.y)).rgb);
 col=max(vec3(0.),col+clamp((texture2D(frame,p).rgb-around)*.24,vec3(-.019),vec3(.028)));
 col=col*(1.13*col+.31)/(col*(1.11*col+.53)+.19);
 col=pow(max(col,vec3(.0001)),vec3(.47));
 float l=dot(col,vec3(.25,.65,.1));
 // A cooler bounce in the shade separates sunlit walls from open sky.
 col=mix(vec3(l),col,1.104);
 col+=vec3(-.017,.008,.023)*(1.-smoothstep(.15,.64,l));
 col=(col-.43)*1.056+.43;
 col+=vec3(-.022,.014,.034)*(1.-l)+vec3(.034,.01,-.017)*l;
 col*=1.052-.37*r;
 col+=(hash(gl_FragCoord.xy+mod(tick,27.))-.5)*.004;
 gl_FragColor=vec4(col,1.);
 }`})
 quad.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
 let size=new T.Vector2()
 return function(sc,camera,speed,time,sun){
 renderer.getDrawingBufferSize(size)
 target.setSize(size.x,size.y);u.pixel.value.set(1/size.x,1/size.y)
 u.rush.value=speed;u.tick.value=Math.floor(time*24)
 renderer.setRenderTarget(target);renderer.render(sc,camera)
 projected.copy(sun.position).sub(sun.target.position).normalize().transformDirection(camera.matrixWorldInverse)
 if(projected.z<-.05){
  projected.applyMatrix4(camera.projectionMatrix)
  u.sunUV.value.set(.5+.5*projected.x,.5+.5*projected.y,1-T.MathUtils.smoothstep(Math.max(Math.abs(projected.x),Math.abs(projected.y)),.85,1.15))
 }else u.sunUV.value.z=0
 renderer.setRenderTarget(null);renderer.render(quad,cam)
 }
}
