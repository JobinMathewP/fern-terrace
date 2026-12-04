"use strict";
FT.makeKit = function(scene,allowSurfaceLight=true) {
  const T=THREE, entries=new Map(), mats={}, geom={};
  let seed=72813;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function tex(draw,size=256) {
    const el=document.createElement('canvas');el.width=el.height=size;
    draw(el.getContext('2d'),size);
    const map=new T.CanvasTexture(el);
    map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return map;
  }
  function noise(c,s,count,alpha) {
    for(let i=0;i<count;i++) {c.fillStyle=rand()>.5?'rgba(255,255,255,'+alpha+')':'rgba(15,13,9,'+alpha+')';c.fillRect(rand()*s,rand()*s,rand()*2+1,rand()*2+1);}
  }
  function basefill(c,s,color){c.fillStyle=color;c.fillRect(0,0,s,s);}
  function material(name,color,roughness=.78,extras={}) {
    const m=new T.MeshStandardMaterial({color,roughness,envMapIntensity:.24,...extras});mats[name]=m;return m;
  }
  function photo(name) {
    const t=new T.TextureLoader().load(FernTextures[name],()=>FT.textureReady?.());
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
  }
  function textured(name,map,scale,bump=.023) {
    const m=material(name,0xffffff,.84,{map,bumpMap:map,bumpScale:bump});
    m.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
#ifdef USE_INSTANCING
  vec3 ax=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  vec3 an=abs(normal); vec2 sc=an.y>0.6?ax.xz:(an.x>0.6?ax.zy:ax.xy);
  vMapUv=uv*sc/${scale.toFixed(3)};
  vBumpMapUv=vMapUv;
#endif`);
    };
    m.customProgramCacheKey=()=>name;
  }
  const wood=tex((c,s)=>{basefill(c,s,'#ac7950');for(let i=0;i<520;i++){const y=rand()*s;c.strokeStyle=rand()>.48?'rgba(69,39,19,.16)':'rgba(239,200,144,.19)';c.lineWidth=.25+rand()*1.8;c.beginPath();c.moveTo(-3,y);c.bezierCurveTo(80,y+rand()*5,160,y-rand()*4,s+2,y);c.stroke();}noise(c,s,1000,.07)});
  const plaster=tex((c,s)=>{basefill(c,s,'#e2ded5');noise(c,s,9200,.017)});
  function tiles(a,b,rows,cols,joint,stagger=true) {
    return tex((c,s)=>{basefill(c,s,b);const h=s/rows,w=s/cols;
      for(let j=0;j<rows;j++)for(let i=-1;i<=cols;i++){
        const x=(i+(stagger&&j%2?.5:0))*w,y=j*h;
        c.fillStyle=a;c.fillRect(x+joint,y+joint,w-joint,h-joint);
        c.fillStyle='rgba(33,23,15,'+(rand()*.13)+')';c.fillRect(x+joint,y+joint,w-joint,h-joint);
        c.strokeStyle='rgba(250,238,220,.24)';c.lineWidth=.7;c.strokeRect(x+joint+1,y+joint+1,w-joint-1.5,h-joint-1.5);
      }noise(c,s,8500,.12)
    },384);
  }
  const grass=tex((c,s)=>{basefill(c,s,'#839553');for(let i=0;i<35000;i++){const x=rand()*s,y=rand()*s;c.strokeStyle=['#7b8847','#718747','#97a35a','#637b42','#879e50','#a4ad65'][Math.floor(rand()*6)];c.globalAlpha=.45+rand()*.45;c.lineWidth=.6+rand();c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*3-1.5,y-2-rand()*5);c.stroke()}c.globalAlpha=1},384);
  const walnut=photo('walnut');walnut.wrapS=walnut.wrapT=T.RepeatWrapping;
  textured('timber',walnut,1.38,.007);mats.timber.color.setRGB(1.38,.98,.63);
  textured('white',plaster,1.8,.002);textured('grass',grass,2.5,.012);mats.grass.color.setHex(0xb9d49f);
  textured('stone',tiles('#999990','#6b6f68',3,2,1.9),1.65,.034);
  textured('drive',tiles('#9a9d96','#5f675c',4,3,2.7),2.2,.023);
  textured('slab',tiles('#a8a49a','#85877f',2,2,1.5,false),1.48,.013);
  textured('brick',tiles('#a66650','#9b8a73',6,3,3.4),.99,.026);
  textured('tile',tiles('#777b77','#4d514e',2,2,2,false),1.08,.019);
  const ground=tex((c,s)=>{basefill(c,s,'#65563a');noise(c,s,14000,.3)});
  textured('earth',ground,1.8,.018);
  const fabric=tex((c,s)=>{basefill(c,s,'#cdcac1');for(let i=0;i<s;i+=2){c.fillStyle='rgba(65,65,58,.13)';c.fillRect(i,0,.6,s);c.fillRect(0,i,s,.6)}noise(c,s,4500,.1)});
  textured('linen',fabric,.9,.011);
  for(const [name,c] of Object.entries({fascia:0x343937,graphite:0x505452,grey:0x828582,cream:0xf0eadd,olive:0x778067,slate:0x6b7a83,woodedge:0x8c613e,black:0x252b2a,gravel:0x92938b,road:0x575b56,bark:0x73614e,leaf:0x64814f,rock:0x77786b,sofa:0x777e7d,straw:0xc2ac80,soil:0x594b36}))material(name,c);
  material('metal',0xbac0b9,.33,{metalness:.6});material('ceramic',0xe0dfd7,.32);material('mirror',0xadc9c4,.2,{metalness:.25});
  mats.mirror.metalness=.86;mats.mirror.roughness=.16;mats.mirror.envMapIntensity=.83;
  material('basinDepth',0xa1aaa6,.36);material('bathSmoke',0x656b69);material('bathPale',0x9b9e97);
  material('glass',0xb5cfbf,.2,{transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide});
  material('glow',0xffe2a0,.6,{emissive:0xffb65e,emissiveIntensity:1.2});
  const bark=photo('bark');bark.wrapS=bark.wrapT=T.RepeatWrapping;bark.repeat.set(2.2,2);
  mats.bark.map=bark;mats.bark.bumpMap=bark;mats.bark.bumpScale=.065;mats.bark.color.setHex(0xdeccb7);
  const rough=photo('stone');rough.wrapS=rough.wrapT=T.RepeatWrapping;
  mats.rock.map=rough;mats.rock.bumpMap=rough;mats.rock.bumpScale=.09;mats.rock.color.setHex(0xccccba);
  const woven=photo('linen');woven.wrapS=woven.wrapT=T.RepeatWrapping;woven.repeat.set(2,2);
  mats.sofa.bumpMap=woven;mats.sofa.bumpScale=.009;mats.sofa.color.setHex(0x656d70);
  for(const name of ['bougainvillea','whiteBloom','lushFern','heliconia']){
    const map=photo(name);material(name,0xfbfff1,.92,{map,alphaTest:.36,side:T.DoubleSide,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.13});
    mats[name].shadowSide=T.DoubleSide;
  }
  const shadow=tex((c,s)=>{const g=c.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);g.addColorStop(0,'rgba(38,37,24,.43)');g.addColorStop(.45,'rgba(39,42,26,.24)');g.addColorStop(1,'rgba(39,42,26,0)');c.fillStyle=g;c.fillRect(0,0,s,s)});
  mats.shade=new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  function shade(x,d,y,w,l){add('panel','shade',x,d,y,w,l,1,0,-Math.PI/2,0,undefined,false);}
  geom.box=new T.BoxGeometry(1,1,1);
  geom.soft=new T.BoxGeometry(1,1,1,6,6,6);
  const pos=geom.soft.attributes.position,v=new T.Vector3(),n=new T.Vector3(),nor=geom.soft.attributes.normal;
  for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);const core=v.clone().clampScalar(-.405,.405);n.copy(v).sub(core).normalize();v.copy(core).addScaledVector(n,.095);pos.setXYZ(i,v.x,v.y,v.z);nor.setXYZ(i,n.x,n.y,n.z);}
  geom.cyl=new T.CylinderGeometry(.5,.5,1,16);geom.pot=new T.CylinderGeometry(.48,.35,1,16);
  geom.ring=new T.TorusGeometry(.40,.095,8,32);geom.ring.rotateX(-Math.PI/2);
  geom.trunk=new T.CylinderGeometry(.487,.508,1,14);geom.ball=new T.SphereGeometry(.5,14,10);
  geom.rock=new T.IcosahedronGeometry(.55,0);
  geom.panel=new T.PlaneGeometry(1,1);
  FT.finishes({T,mats,geom,material,tex});
  // All wall, joinery and imported materials share the architectural section reveal.
  FT.inkProgress={value:0};FT.breeze={value:0};
  const applyRoomLight=FT.roomLight?FT.roomLight(T):()=>{};
  function drawingShader(m,scanned=false){
    const previous=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey();
    const moves=scanned&&/fern|leaf|leaves|periwinkle|bermuda/i.test(m.name);
    m.customProgramCacheKey=()=>key+'-fern-section'+(moves?'-breeze':'');
    m.onBeforeCompile=shader=>{
      previous(shader);applyRoomLight(shader);shader.uniforms.ftTour=FT.inkProgress;
      shader.uniforms.ftBreeze=FT.breeze;
      shader.vertexShader='varying vec3 ftLocal; varying vec3 ftWorld; uniform float ftBreeze;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`ftLocal=position;
        #ifdef USE_INSTANCING
          ftWorld=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;
        #else
          ftWorld=(modelMatrix*vec4(transformed,1.0)).xyz;
        #endif
        #include <project_vertex>
        ${moves?`float sway=sin(ftBreeze*.82+ftWorld.z*.37+ftWorld.x*.29)+.31*sin(ftBreeze*1.73+ftWorld.x*.73);
        float weight=smoothstep(.13,1.1,ftWorld.y);
        vec3 breeze=vec3(sway*.021*weight,sin(ftWorld.z+ftBreeze)*.003*weight,sway*.012*weight);
        mvPosition.xyz+=mat3(viewMatrix)*breeze;gl_Position=projectionMatrix*mvPosition;`:''}`);
      shader.fragmentShader='varying vec3 ftLocal; varying vec3 ftWorld; uniform float ftTour;\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float ftInk=1.0-smoothstep(0.14,0.68,ftTour);
        vec3 f=abs(ftLocal);float edge=.5-max(min(f.x,f.y),max(min(f.x,f.z),min(f.y,f.z)));
        float contour=1.0-smoothstep(0.0,max(.001,1.25*fwidth(edge)),edge);
        vec3 paper=vec3(.89,.865,.80)*(.94+.06*abs(normal.y));
        float plotDepth=-ftWorld.z;
        if(ftWorld.x>3.06&&ftWorld.x<13.48&&plotDepth>23.72&&plotDepth<38.44&&ftWorld.y<3.39){
          float floorBounce=smoothstep(.24,1.06,ftWorld.y);
          float ceilingEdge=1.0-smoothstep(2.88,3.34,ftWorld.y);
          outgoingLight*=mix(.76,1.0,min(floorBounce,ceilingEdge));
        }
        outgoingLight=mix(outgoingLight,mix(paper,vec3(.055,.068,.054),contour*.88),ftInk);
        #include <opaque_fragment>`);
    };
  }
  FT.installDrawing=drawingShader;
  for(const n of ['white','slab','stone','brick','timber','woodedge','black','fascia','graphite','metal','cream','sofa','tile','linen','slate','ceramic','olive','mirror','gravel','plaster','rug','velvet','concrete','porcelain','brass','charcoal','bathSmoke','bathPale'])drawingShader(mats[n]);
  const obj=new T.Object3D(),q=new T.Quaternion(),vertical=new T.Vector3(0,1,0),delta=new T.Vector3();
  function add(shape,mat,x,d,y,w,h,l,ry=0,rx=0,rz=0,color,cast=true) {
    if(w<.0001||l<.0001||h<.0001)return;
    obj.position.set(x,y,-d);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(w,h,l);obj.updateMatrix();
    insert(shape,mat,obj.matrix,color,cast);
  }
  let localTransform=null;
  function rotateAssembly(x,d,yaw,build){
    const old=localTransform,origin=new T.Matrix4().makeTranslation(x,0,-d);
    localTransform=origin.multiply(new T.Matrix4().makeRotationY(yaw)).multiply(new T.Matrix4().makeTranslation(-x,0,d));
    try{build();}finally{localTransform=old;}
  }
  function insert(shape,mat,matrix,color,cast){
    if(localTransform)matrix=matrix.clone().premultiply(localTransform);
    const key=shape+'|'+mat+'|'+(+cast);let e=entries.get(key);
    if(!e){e={shape,mat,cast,items:[],colors:[]};entries.set(key,e)}
    e.items.push(matrix.clone());e.colors.push(color);
  }
  function box(mat,x0,d0,y0,x1,d1,y1,soft=false) {
    add(soft?'soft':'box',mat,(x0+x1)/2,(d0+d1)/2,(y0+y1)/2,Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(d1-d0));
  }
  function pole(mat,a,b,r,shape='cyl',color){
    const p=new T.Vector3(a[0],a[2],-a[1]),end=new T.Vector3(b[0],b[2],-b[1]);delta.subVectors(end,p);
    const len=delta.length();if(len<.0001)return;
    q.setFromUnitVectors(vertical,delta.normalize());obj.position.copy(p).lerp(end,.5);obj.quaternion.copy(q);obj.scale.set(r*2,len,r*2);obj.updateMatrix();insert(shape,mat,obj.matrix,color,true);
  }
  const bindSurfaceLight=allowSurfaceLight&&FT.surfaceLight?.(T);
  const jointMatrix=new T.Matrix4();
  function finishedWallMatrix(matrix,material){
    const m=matrix.elements;
    const key=material+':'+[12,13,14,0,5,10].map(i=>Math.round(Math.fround(m[i])*1000)).join(',');
    const relief=FT.wallJoints?.[key];
    if(!relief)return matrix;
    // The jamb butts behind the exterior face. Retain the original transform
    // for the baked irradiance lookup and move just the overlapping wall ends.
    const [left,right,front,back]=relief,step=.00075;
    const e=jointMatrix.copy(matrix).elements;
    e[0]-=step*(left+right);e[10]-=step*(front+back);
    e[12]+=step*.5*(left-right);e[14]-=step*.5*(front-back);
    return jointMatrix;
  }
  function finish(cullBeds=false){for(const e of entries.values()){
    const geometry=geom[e.shape],indices=e.items.map((_,i)=>i);
    const groups=cullBeds&&geometry.index?.count>800
      ?FT.spatialGroups(indices,i=>[e.items[i].elements[12],-e.items[i].elements[14]]):[indices];
    const tint=e.colors.some(v=>v!=null),whiteColor=new T.Color(0xffffff);
    const wall=e.shape==='box'&&['white','plaster','stone'].includes(e.mat);
    for(const group of groups){
      const mesh=new T.InstancedMesh(geometry,mats[e.mat],group.length);
      group.forEach((src,i)=>{
        const matrix=e.items[src];
        mesh.setMatrixAt(i,wall ? finishedWallMatrix(matrix,e.mat) : matrix);
        if(tint)mesh.setColorAt(i,e.colors[src]==null?whiteColor:new T.Color(e.colors[src]));
      });
      mesh.castShadow=e.cast&&e.mat!=='glass'&&e.mat!=='glow';mesh.receiveShadow=true;
      if(e.shape==='box' && bindSurfaceLight)bindSurfaceLight(mesh,e.mat,e.items,group);
      mesh.computeBoundingSphere();scene.add(mesh);
    }
  }entries.clear()}
  return {T,mats,geom,rand,tex,material,add,box,pole,shade,finish,rotateAssembly};
};
