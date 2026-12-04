"use strict";
// Each row is a six-direction diffuse irradiance measurement from the packed Cycles scene.
FT.roomLight=function(T){
  const data=window.FernRoomLight;
  if(!data)return ()=>{};
  const tex=new T.DataTexture(Uint8Array.from(data.rgba),6,data.rooms.length,T.RGBAFormat);
  tex.magFilter=tex.minFilter=T.NearestFilter;
  tex.generateMipmaps=false;tex.needsUpdate=true;
  const index=name=>data.rooms.indexOf(name).toFixed(1);
  const functions=`
    uniform sampler2D fernRoomLight;
    vec3 fernLobe(float room,float axis){
      vec4 c=texture2D(fernRoomLight,vec2((axis+.5)/6.,(room+.5)/${data.rooms.length.toFixed(1)}));
      return c.rgb*(8.*c.a);
    }
    float fernRoom(vec3 p){
      float x=p.x,d=-p.z;
      if(d<23.69)return ${index('porch')};
      if(x>=8.49){
        if(d<25.92)return x>11.10?${index('powder')}:${index('lounge')};
        if(d<30.36)return x>11.65&&d>27.90?${index('bath2')}:${index('guest2')};
        if(d<34.89)return x>11.65&&d>32.49?${index('bath3')}:${index('guest3')};
        if(x>11.26)return d>36.60?${index('mainbath')}:${index('dressing')};
        return ${index('main')};
      }
      if(d<28.34)return ${index('living')};
      if(d<31.56)return ${index('dining')};
      if(x<5.27&&d>33.89)return d>36.18?${index('utility')}:${index('pantry')};
      if(d>34.89&&x>=7.46)return ${index('main')};
      if(d>34.32)return ${index('passage')};
      return ${index('kitchen')};
    }
    float fernEnclosure(vec3 p){
      float d=-p.z;
      float indoors=smoothstep(3.00,3.22,p.x)*(1.-smoothstep(13.37,13.56,p.x))
                   *smoothstep(23.62,23.86,d)*(1.-smoothstep(38.31,38.55,d));
      float porch=.62*smoothstep(2.83,3.30,p.x)*(1.-smoothstep(9.25,9.52,p.x))
                   *smoothstep(20.47,21.09,d)*(1.-smoothstep(23.67,23.85,d));
      return max(indoors,porch)*(1.-smoothstep(3.34,3.59,p.y));
    }
    vec3 fernIrradiance(float room,vec3 n){
      vec3 w=n*n;
      return w.x*fernLobe(room,n.x>0.?0.:1.)+w.y*fernLobe(room,n.y>0.?2.:3.)
            +w.z*fernLobe(room,n.z>0.?4.:5.);
    }
  `;
  return shader=>{
    shader.uniforms.fernRoomLight={value:tex};
    shader.fragmentShader=functions+'\n'+shader.fragmentShader;
    let maps=T.ShaderChunk.lights_fragment_maps;
    maps=maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );',
       'iblIrradiance += mix(getIBLIrradiance(geometryNormal),vec3(0.),fernEnclosed);');
    // Window and lamp light reflected by surfaces is already present in the measured cube.
    // The direct point and sunlight terms still use the current per-fragment BRDF and shadows.
    shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_maps>',`
      float fernEnclosed=fernEnclosure(ftWorld);
      #if defined(RE_IndirectDiffuse)
        if(fernEnclosed>.001){
          vec3 ambientCube=fernIrradiance(fernRoom(ftWorld),inverseTransformDirection(geometryNormal,viewMatrix));
          irradiance=mix(irradiance,ambientCube,fernEnclosed);
        }
      #endif
      ${maps}
      #if defined( RE_IndirectSpecular )
        radiance*=mix(1.,.42,fernEnclosed);
      #endif`);
  };
};
