"use strict";
FT.finishes=function(k) {
 const {T,mats,geom}=k, cache=new Map();
 mats.lantern=new T.MeshStandardMaterial({color:0xe6cc9f,emissive:0xffaa54,emissiveIntensity:.48,roughness:.83});
 const loader=new T.TextureLoader();
 function channel(name,slot) {
   const key=name+':'+slot;
   if(cache.has(key))return cache.get(key);
   const map=loader.load(FernSurfaces[name][slot],()=>FT.textureReady?.());
   map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;
   map.colorSpace=slot==='diff'?T.SRGBColorSpace:T.NoColorSpace;cache.set(key,map);return map;
 }
 const swatches={"earth":[0.055,0.035,0.018],"slab":[0.43,0.425,0.39],"bathSmoke":[0.315,0.327,0.315],"bathPale":[0.62,0.612,0.567],"tile":[0.37,0.39,0.36],"plaster":[0.43,0.42,0.38],"white":[0.82,0.81,0.74],"timber":[0.251,0.131,0.064],"woodedge":[0.141,0.067,0.037],"stone":[0.35,0.37,0.35],"brick":[0.125,0.06,0.033],"grass":[0.16,0.265,0.072],"drive":[0.21,0.228,0.22],"rough":[0.46,0.44,0.4],"rug":[0.35,0.291,0.225],"linen":[0.74,0.69,0.59],"sofa":[0.052,0.052,0.051],"velvet":[0.21,0.26,0.17],"concrete":[0.29,0.29,0.255],"graphite":[0.13,0.145,0.132],"gravel":[0.24,0.24,0.2],"bedBlue":[0.18,0.23,0.26]};
 const scanLevels={"brick":[0.016,0.25],"sofa":[0.065,0.245],"rug":[0.072,0.32],"woodedge":[0.038,0.32],"timber":[0.055,0.35],"stone":[0.026,0.34],"drive":[0.045,0.19],"grass":[0.03,0.24]};
 function surface(name,source,size,tint,rough,relief,neutral=0) {
   const mat=new T.MeshStandardMaterial({color:tint,roughness:rough,metalness:0,
      map:channel(source,'diff'),normalMap:channel(source,'nor'),roughnessMap:channel(source,'arm'),
      normalScale:new T.Vector2(relief,relief),envMapIntensity:.45});
   mat.onBeforeCompile=shader=>{
     shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
       vec3 ax=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
       vec3 an=abs(normal);vec2 sc=an.y>.60?ax.xz:(an.x>.60?ax.zy:ax.xy);
       vec2 meters=uv*sc/${size.toFixed(3)};
       meters+=fract(instanceMatrix[3].xz*vec2(.137,.233));
       vMapUv=meters;vNormalMapUv=meters;vRoughnessMapUv=meters;`);
     const swatch=swatches[name];
     if(swatch){
       const [lo,hi]=scanLevels[name]||[.015,.65];
       shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
         vec3 scan=texture2D(map,vMapUv).rgb;
         float value=dot(scan,vec3(.2126,.7152,.0722));
         float amount=clamp((value-${lo.toFixed(4)})/${(hi-lo).toFixed(4)},0.,1.);
         diffuseColor.rgb=vec3(${swatch.map(v=>v.toFixed(5)).join(',')})*mix(${name==='bathPale'?'.86':name==='bathSmoke'?'.70':'.46'},${name==='bathPale'?'1.09':name==='bathSmoke'?'1.23':'1.44'},amount);`);
       shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
         float roughnessFactor=roughness*mix(.87,1.07,texture2D(roughnessMap,vRoughnessMapUv).g);`);
     }

   };
   mat.customProgramCacheKey=()=>name+'-surveyed-surface';mats[name]=mat;
 }
 surface('white','white_stucco',1.8,0xfffcf5,.88,.27);
 surface('timber','oak_wood_planks',2.2,0xc4b69d,.73,.14,.29);
 surface('woodedge','natural_walnut_veneer',1.6,0xc1a98b,.72,.14,.48);
 surface('grass','grass_ground',2.7,0x9fe579,.92,.42,.78);
 surface('stone','rustic_stone_wall',1.32,0xc2c6be,.83,.74,.93);
 surface('drive','slate_floor_02',1.52,0xb2b9ba,.40,.52,1);
 surface('slab','concrete_floor_02',2.40,0xb7b5aa,.77,.19,.90);
 surface('brick','brick_wall_001',1.26,0xa78f7b,.88,.54,.37);
 surface('rug','fern_wool_rug',.27,0xd3c2ad,.93,.62,.25);
 surface('linen','rough_linen',.42,0xfff1d9,.92,.32,1);
 surface('sofa','fern_charcoal_weave',.21,0x888582,.91,.61,.10);
 surface('velvet','poly_wool_herringbone',.40,0x8c967c,.92,.32,.92);
 surface('graphite','white_stucco',1.7,0x494d49,.83,.32);
 surface('bathSmoke','concrete_floor_02',1.7,0x9d9f98,.71,.16,.95);
 surface('bathPale','concrete_floor_02',1.7,0xc9c9bc,.68,.15,.94);
 surface('plaster','white_stucco',1.7,0xa9a59a,.85,.29);
 surface('concrete','wood_textured_concrete',2.50,0xbebbb1,.77,.28,.97);
 surface('gravel','gravel_floor_02',1.25,0x7e8172,.94,.52,.66);
 for(const [name,color,rough,metal] of [['brass',0xb19461,.37,.67],['spine',0x423630,.67,0],['charcoal',0x333934,.55,.04],['wax',0xffe3ab,.65,0],['porcelain',0xf4eee2,.24,.04],['ink',0x313837,.47,0],['heather',0x929c95,.92,0],['glassDark',0x223335,.20,.46],['pearl',0xc8cfc5,.26,.75]]){
   k.material(name,color,rough,{metalness:metal});
 }
 mats.glass.color.set(0xc4d1c8);mats.glass.opacity=.075;mats.glass.roughness=.12;
 mats.glow.emissiveIntensity=2.8;
 k.material('glassFrost',0xd0dbcb,.48,{emissive:0xaab5a1,emissiveIntensity:.27});
 // A pressed cushion: bulged faces, four soft corners and seams made by the upholstery maker.
 function cushionGeometry() {
   const g=new T.BoxGeometry(1,1,1,18,14,20),p=g.attributes.position;
   const v=new T.Vector3();
   for(let i=0;i<p.count;i++){
     v.fromBufferAttribute(p,i);let x=v.x*2,y=v.y*2,z=v.z*2;
     const norm=Math.pow(Math.pow(Math.abs(x),6)+Math.pow(Math.abs(y),6)+Math.pow(Math.abs(z),6),1/6);
     x/=norm;y/=norm;z/=norm;
     const wrinkle=.016*Math.cos(z*28+2*Math.sin(x*10))*Math.pow(Math.abs(x),4)+.009*Math.sin(x*33)*Math.pow(Math.abs(z),4);
     p.setXYZ(i,x*.5,(y+wrinkle)*.5,z*.5);
   }
   g.computeVertexNormals(); return g;
 }
 geom.cushion=cushionGeometry();
 k.material('cane',0xbc9062,.67);
 // Individual warp and weft strips leave real air holes in the chair back.
 const canePos=[],caneIx=[];
 function reed(horizontal,offset,count){
   const start=canePos.length/3;
   for(let i=0;i<=count;i++){
     const t=i/count,ax=horizontal?(t-.5)*.396:offset,yy=horizontal?offset:(t-.5)*.283;
     const ripple=.0017*Math.cos(i*Math.PI+(horizontal?1:0));
     for(const s of [-1,1])canePos.push(ax+(horizontal?0:s*.0024),yy+(horizontal?s*.002:0),ripple+.016*Math.pow(2*ax/.396,2));
     if(i){const n=start+2*i;caneIx.push(n-2,n,n-1,n,n+1,n-1);}
   }
 }
 for(let i=-16;i<=16;i++)reed(false,i*.0119,24);
 for(let i=-12;i<=12;i++)reed(true,i*.0113,32);
 const web=new T.BufferGeometry();web.setAttribute('position',new T.Float32BufferAttribute(canePos,3));web.setIndex(caneIx);web.computeVertexNormals();geom.caneWeb=web;mats.cane.side=T.DoubleSide;
 // A bed pillow has two panels sewn at the perimeter. The flange stays flat
 // while the filling pulls the fabric inward at the corners.
 function sewnPillow(){
   const nx=42,nz=32,row=nx+1,panel=row*(nz+1);
   const positions=[],texcoords=[],indices=[];
   for(const side of [1,-1]){
     for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
       const u=2*i/nx-1,v=1-2*j/nz,ax=Math.abs(u),az=Math.abs(v);
       const hem=Math.min(1-ax,1-az);
       const inside=Math.max(0,(1-u*u)*(1-v*v));
       const fullness=Math.pow(inside,.58)*(.43+.022*Math.sin(3*u+v));
       const tension=Math.exp(-7*hem)*(1-Math.exp(-20*hem));
       const folds=tension*(.068*Math.cos(26*v+5*u)+.053*Math.sin(23*u-7*v));
       const stitch=.012*Math.exp(-Math.pow((hem-.055)/.027,2));
       const x=.5*u*(1-.060*Math.pow(az,6)+.012*Math.sin(v*8+.3)*ax*ax);
       const z=.5*v*(1-.060*Math.pow(ax,6)+.014*Math.sin(u*7+.8)*az*az);
       const seamHeight=.036*u*v+.022*Math.cos(3*u+2*v);
       positions.push(x,seamHeight+side*(.008+fullness+folds+stitch),z);
       texcoords.push(i/nx,j/nz);
       if(i&&j){const c=(side===1?0:panel)+j*row+i,a=c-row-1,b=c-row,d=c-1;
         if(side===1)indices.push(a,b,c,a,c,d);else indices.push(a,c,b,a,d,c);}
     }
   }
   const edge=[];
   for(let i=0;i<nx;i++)edge.push(i);
   for(let j=0;j<nz;j++)edge.push(j*row+nx);
   for(let i=nx;i>0;i--)edge.push(nz*row+i);
   for(let j=nz;j>0;j--)edge.push(j*row);
   for(let k=0;k<edge.length;k++){const a=edge[k],b=edge[(k+1)%edge.length];indices.push(b,a,a+panel,b,a+panel,b+panel);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(texcoords,2));g.setIndex(indices);g.computeVertexNormals();return g;
 }
 geom.bedPillow=sewnPillow();
 // A cloth simulation on this exact mattress supplies the drop and the gathered corners.
 function bedCover(raw,thickness){
   const bytes=value=>Uint8Array.from(atob(value),c=>c.charCodeAt(0)).buffer;
   const xyz=new Int16Array(bytes(raw.xyz)),uv=new Uint16Array(bytes(raw.uv)),ix=new Uint16Array(bytes(raw.ix));
   const n=xyz.length/3,positions=new Float32Array(xyz.length*2),coords=new Float32Array(uv.length*2);
   const indices=Array.from(ix),boundary=new Map();
   for(let i=0;i<n;i++){
     const x=xyz[i*3]/10000,y=xyz[i*3+1]/10000,z=xyz[i*3+2]/10000;
     positions.set([x,Math.max(-.47,y+thickness),z],i*3);positions.set([x,Math.max(-.48,y),z],(i+n)*3);
     const u=uv[i*2]/65535,v=uv[i*2+1]/65535;coords.set([u,v],i*2);coords.set([u,v],(i+n)*2);
   }
   for(let i=0;i<ix.length;i+=3){
     const a=ix[i],b=ix[i+1],c=ix[i+2];indices.push(n+c,n+b,n+a);
     for(const [s,t] of [[a,b],[b,c],[c,a]]){
       const key=Math.min(s,t)*n+Math.max(s,t);if(boundary.has(key))boundary.delete(key);else boundary.set(key,[s,t]);
     }
   }
   for(const [a,b] of boundary.values())indices.push(b,a,a+n,b,a+n,b+n);
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3));g.setAttribute('uv',new T.BufferAttribute(coords,2));g.setIndex(indices);g.computeVertexNormals();return g;
 }
 geom.quilt=bedCover(FernLinen.quilt,.024);geom.runner=bedCover(FernLinen.runner,.011);
 surface('bedBlue','rough_linen',.41,0x75838f,.93,.34,.94);
 // A loose, woven throw follows the seat, rolls over the front, and hangs in folds.
 const blanket=new T.PlaneGeometry(1,1,54,58),bp=blanket.attributes.position;
 for(let i=0;i<bp.count;i++){
   const u=bp.getX(i),v=bp.getY(i)+.5,fold=Math.sin(u*49+v*4)+.37*Math.sin(u*83-v*5);
   const fall=Math.max(0,(v-.57)/.43),wave=(.019+.018*fall)*fold;
   bp.setXYZ(i,u*.70+Math.sin(v*5)*.038,.012*Math.sin(v*13+u*7)-.44*Math.pow(fall,.84)+wave,
     -.15+Math.min(v,.57)*.90+.038*Math.sin(Math.PI*fall)+Math.sin(u*41)*.014);
 }blanket.computeVertexNormals();geom.throw=blanket;
 function ceramicForm(name,rings,exponent){
   const verts=[],uv=[],ix=[],N=56;
   for(const [r,h] of rings)for(let i=0;i<=N;i++){
     const a=i*2*Math.PI/N,x=Math.cos(a),z=Math.sin(a);
     verts.push(.5*r*Math.sign(x)*Math.pow(Math.abs(x),exponent),h,.5*r*Math.sign(z)*Math.pow(Math.abs(z),exponent));uv.push(i/N,h);
   }
   for(let j=1;j<rings.length;j++)for(let i=0;i<N;i++){const a=(j-1)*(N+1)+i,b=a+N+1;ix.push(a,b,a+1,a+1,b,b+1);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();geom[name]=g;
 }
 ceramicForm('washbasin',[[.62,.025],[.74,.035],[.79,.13],[.95,.83],[1,.95],[.997,.995],[.955,1],[.914,.90],[.76,.41],[.51,.22],[.12,.18],[.04,.18]],.255);
 ceramicForm('wc',[[.44,.01],[.49,.028],[.47,.25],[.48,.43],[.73,.57],[.96,.72],[1,.91],[.99,.99],[.91,1],[.83,.92],[.73,.77],[.43,.62],[.16,.56],[.035,.56]],.86);
 function vessel(profile,segments=48){return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),segments)}
 geom.vessel=vessel([[.26,0],[.28,.025],[.31,.06],[.44,.18],[.48,.38],[.46,.58],[.34,.75],[.24,.82],[.21,.96],[.22,1],[.18,1],[.17,.95],[.17,.85]]);
 geom.bowl=vessel([[.10,0],[.23,.02],[.38,.20],[.47,.66],[.50,.95],[.49,1],[.465,.98],[.42,.64],[.33,.25],[.15,.08]]);
 geom.shade=vessel([[.38,0],[.49,.04],[.49,.13],[.39,.39],[.27,.70],[.10,1],[.052,.98],[.09,.86],[.24,.64],[.44,.1],[.37,.05]]);
 geom.shadeLinen=vessel([[.46,0],[.49,.014],[.49,.035],[.35,.975],[.35,1],[.325,1],[.32,.967],[.46,.033]]);
 geom.plate=vessel([[.16,0],[.19,.05],[.37,.23],[.49,.72],[.5,.90],[.49,1],[.45,.92],[.31,.42],[.20,.33],[.01,.33]]);
 geom.carafe=vessel([[.24,0],[.32,.03],[.33,.56],[.31,.64],[.15,.76],[.13,.96],[.15,1],[.11,1],[.11,.93]]);
 geom.jar=vessel([[.38,0],[.47,.025],[.49,.12],[.49,.85],[.44,.92],[.41,1],[.36,1],[.38,.90]]);
 // Folded linen curtain, with a bottom hem that follows its folds.
 const curtain=new T.PlaneGeometry(1,1,96,12),cp=curtain.attributes.position;
 for(let i=0;i<cp.count;i++){const x=cp.getX(i),y=cp.getY(i);cp.setZ(i,.43*Math.sin(x*62+y*.41)+.08*Math.sin(x*125));cp.setY(i,y+.007*Math.sin(52*x)*(1-y));}curtain.computeVertexNormals();geom.curtain=curtain;
 mats.linen.side=T.DoubleSide; mats.rug.side=T.DoubleSide;
 for(let variant=0;variant<3;variant++){
   const print=k.tex((ctx,w)=>{
     ctx.fillStyle=['#e6dfce','#e9e2d2','#ded8c7'][variant];ctx.fillRect(0,0,w,w);
     ctx.save();ctx.translate(w*.48,w*.89);ctx.scale(w/512,w/512);
     for(let i=0;i<4;i++){
       ctx.save();ctx.rotate((i-1.5)*.28+.11*variant);
       const len=242+(i%2)*75;ctx.strokeStyle='#555842';ctx.lineWidth=1.6;
       ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(16,-len*.48,3,-len);ctx.stroke();
       for(let j=2;j<25;j++){const f=j/26,y=-f*len,reach=30*Math.pow(Math.sin(f*Math.PI),.72);
         for(const sg of [-1,1]){ctx.fillStyle=['#646c4e','#788269','#545e46'][(j+i)%3];ctx.beginPath();ctx.moveTo(6,y);ctx.quadraticCurveTo(6+sg*reach*.9,y-4,6+sg*reach,y-23);ctx.quadraticCurveTo(5+sg*reach*.62,y-11,6,y);ctx.fill();}}
       ctx.restore();
     }ctx.restore();
   },512);k.material('print'+variant,0xfffcf2,.89,{map:print});
 }
};

