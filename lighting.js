"use strict";
FT.lighting=function(renderer,scene,camera,small) {
 const T=THREE;
 const look=FT.displayGrade.look;
 const grade={value:0};
 // One real reflection per frame. Polished exterior stone has a broken wet film;
 // mirrors use the same room geometry seen from the reflected eye position.
 // Daylight through the open west slider casts the real garden foliage onto the rug.
 const windowLight=new T.SpotLight(0xffdfad,235,12,.48,.65,2);
 windowLight.position.set(.10,3.75,-24.91);windowLight.target.position.set(4.61,.30,-26.02);
 windowLight.castShadow=true;windowLight.shadow.mapSize.set(1024,1024);windowLight.shadow.camera.near=.23;
 windowLight.shadow.normalBias=.014;windowLight.shadow.bias=-.0002;scene.add(windowLight,windowLight.target);
 for(const x of [4.12,5.39]){
   const lamp=new T.SpotLight(0xffbb7b,8.0,2.4,.56,.76,2);
   lamp.position.set(x,2.87,-30.94);lamp.target.position.set(x,1.79,-31.54);scene.add(lamp,lamp.target);
 }
 const reflectorOptions={textureWidth:small?320:512,textureHeight:small?320:512,clipBias:.0015,multisample:0,color:0xbcbcbc};
 const canReflect=renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float');
 const mirrors=FT.roomMirrors(renderer,scene,camera,reflectorOptions,canReflect);
 let wet=null;
 if(canReflect){
   const standard=T.Reflector.ReflectorShader;
   const wetShader={...standard,name:'Rain on slate',
     vertexShader:standard.vertexShader.replace('void main()','varying vec3 vWet; void main()').replace('vUv = textureMatrix','vWet=(modelMatrix*vec4(position,1.)).xyz; vUv = textureMatrix'),
     fragmentShader:standard.fragmentShader.replace('void main()', 'varying vec3 vWet; void main()').replace('vec4 base = texture2DProj( tDiffuse, vUv );',`vec2 uv=vUv.xy/vUv.w; vec2 q=vWet.xz;
       float grit=sin(q.x*147.+sin(q.y*113.))*cos(q.y*92.);
       float pool=smoothstep(-1.03,.93,sin(q.y*1.86+sin(q.x*3.))+sin(q.x*2.2-q.y*.66)*.62);
       vec3 base=texture2D(tDiffuse,uv+grit*.0009).rgb;
       float glancing=1.-abs(normalize(cameraPosition-vWet).y);
       float row=floor(-q.y/.335);float seam=step(.02,fract((-q.y)/.335))*step(.018,fract((q.x-13.68-mod(row,3.)*.201)/.607));
       float opacity=(.045+.42*pow(glancing,2.8))*pool*seam;`).replace('vec4( blendOverlay( base.rgb, color ), 1.0 )','vec4(base*.84,opacity)')
   };
   wet=new T.Reflector(new T.PlaneGeometry(3.25,35.76),{...reflectorOptions,shader:wetShader});wet.rotation.x=-Math.PI/2;wet.position.set(15.314,.080,-17.9);
   wet.material.transparent=true;wet.material.depthWrite=false;wet.renderOrder=2;scene.add(wet);
 }
 // Reuse the nearest four fixtures as real lights. The luminous shades are modeled separately.
 const anchors=[
  [4.96,29.76,2.14,28,0xffcc95],[7.12,27.80,1.18,15,0xffc18a],[4.81,34.80,2.03,15,0xffd0a3],
  [9.67,24.38,2.46,17,0xffd0a0],[12.69,36.18,1.95,17,0xffca91],[9.33,35.93,2.55,24,0xffdbb8],
  [10.05,26.94,2.53,22,0xffd6ac],[10.22,31.32,2.53,22,0xffd6ac],
  [12.60,29.65,2.28,16,0xffd8ae],[12.48,33.90,2.29,17,0xffd4a9],[12.70,37.70,2.34,16,0xffd6b5],
  [12.48,25.24,2.40,15,0xffd5af],[3.90,37.15,2.49,20,0xffdbb9],[5.46,37.20,2.48,19,0xffdfba],
  [5.75,22.21,2.77,24,0xffbe83],[9.86,22.77,2.48,17,0xffbb7b],[10.53,24.86,5.50,18,0xffd2a3]];
 const lights=Array.from({length:4},()=>{const light=new T.PointLight(0xffd3a7,1,5.7,2);scene.add(light);return light});
 function update(t,detail,headsetRoom){
   const i=Math.min(FT.stops.length-2,Math.floor(t)),f=t-i,blend=f*f*(3-2*f);
   grade.value=detail!==null?look[FT.details[detail].ref]:T.MathUtils.lerp(look[FT.stops[i].ref],look[FT.stops[i+1].ref],blend);
   const p=camera.position;
   // An eye just outside a shower-room door can still see all of its interior.
   // Exclude fixtures behind the partition from the glass and chrome highlights.
   const bath=p.y<3.4&&FT.bathZones.find(r=>p.x>r.x-.09&&p.x<r.X+.02&&-p.z>r.d-.03&&-p.z<r.D+.03);
   const local=bath?anchors.concat(FT.vanityLights).filter(a=>
     a[0]>=bath.x&&a[0]<=bath.X&&a[1]>=bath.d&&a[1]<=bath.D&&a[2]<3.4
   ):anchors;
   const xrLook=headsetRoom ? look[headsetRoom.ref] : 0;
   const exposure=xrLook<0 ? .79 : xrLook>0 ? 1.17 : 1.06;
   renderer.toneMappingExposure=exposure*(bath ? .78 : 1);
   const ordered=local.map((a,i)=>[Math.hypot(p.x-a[0],p.y-a[2],p.z+a[1]),i]).sort((a,b)=>a[0]-b[0]);
   lights.forEach((light,i)=>{
     if(i>=ordered.length){light.intensity=0;return;}
     const a=local[ordered[i][1]];
     light.position.set(a[0],a[2],-a[1]);light.color.setHex(a[4]);
     light.intensity=a[3]*(bath ? .32 : .56);
   });
   const reflectingRoom=mirrors.update(t>3.7);
   if(wet)wet.visible=!reflectingRoom&&t>.72&&(p.z>-23.1||p.y>4.3)&&p.y<18;
 }
 // Depth-aware ambient occlusion is evaluated at physical distances. This supplies contact
 // at skirtings, seat undersides and stone joints where the sun's shadow map cannot reach.
 if(!canReflect)return {update,immersive:mirrors.immersive,resize(){},render(){renderer.render(scene,camera)}};
 const depth=new T.DepthTexture(1,1,T.UnsignedIntType);
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:depth,depthBuffer:true,type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,samples:small?0:2});
 const postScene=new T.Scene(),postCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const uniforms={uColor:{value:target.texture},uDepth:{value:depth},uInv:{value:camera.projectionMatrixInverse},uFocal:{value:1},uSize:{value:new T.Vector2()},uAO:{value:1}};
 const displayMap=new T.DataTexture(Uint8Array.from(atob(FT.displayGrade.lut),c=>c.charCodeAt(0)),256,2,T.RGBAFormat);
 displayMap.generateMipmaps=false;displayMap.minFilter=displayMap.magFilter=T.LinearFilter;displayMap.needsUpdate=true;
 uniforms.uDisplayMap={value:displayMap};uniforms.uGrade=grade;
 const mat=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:'varying vec2 uvp; void main(){uvp=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 uvp;uniform sampler2D uColor,uDepth;uniform mat4 uInv;uniform float uFocal,uAO;uniform vec2 uSize;
 uniform sampler2D uDisplayMap;uniform float uGrade;
 vec3 viewAt(vec2 uv){float z=texture2D(uDepth,uv).r;vec4 v=uInv*vec4(uv*2.-1.,z*2.-1.,1.); return v.xyz/v.w;}
 void main(){
   vec3 rgb=texture2D(uColor,uvp).rgb,p=viewAt(uvp);
   vec3 n=normalize(cross(dFdx(p),dFdy(p)));float depth=-p.z;
   float radius=clamp(.53*uFocal/max(.35,depth),.001,.12);
   float ao=0.; vec2 aspect=vec2(uSize.y/uSize.x,1.);
   for(int i=0;i<14;i++){float v=float(i)+.5,a=v*2.39996;
     vec2 off=vec2(cos(a),sin(a))*sqrt(v/14.)*radius*aspect;
     vec3 delta=viewAt(clamp(uvp+off,vec2(.001),vec2(.999)))-p;float len=length(delta);
     ao+=max(0.,dot(n,delta/max(len,.0005))-.105)*(1.-smoothstep(.025,.59,len));
   }
   rgb*=1.-min(.42,ao*.135)*uAO;
   gl_FragColor=vec4(rgb,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   // Cycles uses AgX Medium High Contrast; apply the equivalent display contrast to the live pass.
   vec3 display=gl_FragColor.rgb;
   display=clamp(display+.31*(display-.46)*(1.-pow(abs(2.*display-1.),vec3(2.))),0.,1.);
   vec3 q=(display*255.+.5)/256.;
   float row=uGrade>0.?.25:.75;
   vec3 graded=vec3(texture2D(uDisplayMap,vec2(q.r,row)).r,texture2D(uDisplayMap,vec2(q.g,row)).g,texture2D(uDisplayMap,vec2(q.b,row)).b);
   gl_FragColor.rgb=mix(display,graded,abs(uGrade));
 }`});
 postScene.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));
 return {update,immersive(){if(wet)wet.visible=false;mirrors.immersive();},resize(){renderer.getDrawingBufferSize(uniforms.uSize.value);target.setSize(uniforms.uSize.value.x,uniforms.uSize.value.y)},
 render(t){uniforms.uFocal.value=camera.projectionMatrix.elements[5]*.5;uniforms.uAO.value=t<.45?0:1;
   renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(postScene,postCamera)}};
};

