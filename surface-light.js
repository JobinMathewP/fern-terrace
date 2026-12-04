"use strict";
// Rectangles refer to diffuse irradiance baked at the real location of each face.
// The wood, cloth and stone BRDFs still provide the moving highlights in both eyes.
FT.surfaceLight=function(T){
  const bake=window.FernSurfaceLight;
  if(!bake)return null;
  const table=Uint8Array.from(atob(bake.rects),ch=>ch.charCodeAt(0));
  const rects=new Uint16Array(table.buffer),rows=rects.length/24,edge=bake.edge;
  const coords=new Float32Array(rects.length);
  for(let i=0;i<rects.length;i+=4){
    coords[i]=(rects[i]+.5)/edge;
    coords[i+1]=(rects[i+1]+.5)/edge;
    coords[i+2]=Math.max(rects[i+2]-1,0)/edge;
    coords[i+3]=Math.max(rects[i+3]-1,0)/edge;
  }
  const lookup=new T.DataTexture(coords,6,rows,T.RGBAFormat,T.FloatType);
  lookup.minFilter=lookup.magFilter=T.NearestFilter;lookup.needsUpdate=true;
  let ready=false;
  const atlas=new T.TextureLoader().load(bake.image,()=>{ready=true;FT.textureReady?.()});
  atlas.colorSpace=T.NoColorSpace;atlas.generateMipmaps=false;
  atlas.magFilter=atlas.minFilter=T.LinearFilter;atlas.anisotropy=1;
  const sampler={value:atlas},enabled={get value(){return ready?1:0}};
  const variants=new Map();
  function withLightmap(original){
    if(variants.has(original))return variants.get(original);
    const material=original.clone(),previous=original.onBeforeCompile.bind(original);
    material.customProgramCacheKey=()=>original.customProgramCacheKey()+'-baked-diffuse-v1';
    material.onBeforeCompile=(shader,renderer)=>{
      previous(shader,renderer);
      shader.uniforms.fernChartLookup={value:lookup};shader.uniforms.fernSurfaceMap=sampler;
      shader.uniforms.fernMapReady=enabled;shader.uniforms.fernMapTour=FT.inkProgress;
      shader.vertexShader='attribute float fernChart; uniform sampler2D fernChartLookup; varying vec3 fernLightUV;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 nAxis=abs(normal);
        float side=nAxis.x>.9?(normal.x>0.?0.:1.):(nAxis.y>.9?(normal.y>0.?2.:3.):(normal.z>0.?4.:5.));
        vec4 chart=texture2D(fernChartLookup,vec2((side+.5)/6.,(fernChart+.5)/${rows.toFixed(1)}));
        fernLightUV=vec3(chart.xy+uv*chart.zw,step(.00001,min(chart.z,chart.w)));
      `);
      shader.fragmentShader='uniform sampler2D fernSurfaceMap; uniform float fernMapReady,fernMapTour; varying vec3 fernLightUV;\n'+shader.fragmentShader;
      const sample=`
        if(fernLightUV.z>.5 && fernMapReady>.5){
          vec3 encoded=texture2D(fernSurfaceMap,fernLightUV.xy).rgb;
          vec3 diffuseBake=encoded*encoded*${bake.peak.toFixed(1)};
          outgoingLight=mix(outgoingLight,diffuseBake*diffuseColor.rgb+totalSpecular+totalEmissiveRadiance,
                            smoothstep(.15,.85,fernMapTour));
        }
      `;
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',sample+'\n#include <opaque_fragment>');
    };
    variants.set(original,material);return material;
  }
  return function bind(mesh,name,matrices,indices){
    const ids=new Float32Array(indices.length);
    let any=false;
    indices.forEach((idx,i)=>{
      const m=matrices[idx].elements;
      const key=name+':'+[12,13,14,0,5,10].map(j=>Math.round(Math.fround(m[j])*1000)).join(',');
      ids[i]=bake.keys[key]||0;if(ids[i])any=true;
    });
    if(!any)return;
    mesh.geometry=mesh.geometry.clone();
    mesh.geometry.setAttribute('fernChart',new T.InstancedBufferAttribute(ids,1));
    mesh.material=withLightmap(mesh.material);
  };
};
