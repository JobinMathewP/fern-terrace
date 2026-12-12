"use strict";
(function(){
 const $=id=>document.getElementById(id),L=FT.layout,S=FT.stops,last=S.length-1;
 const stage=$('stage'),plan=$('plan'),drawer=$('index'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const panorama=FT.panorama($('panorama'));
 let active=false,renderer,scene,camera,cut,raf=0,t=0,goal=0,selected=-1,detail=null,comparing=false,aerial=false,failed=false,modelReady=false;
 let headset=null, headsetAvailable=false;
 const headsetButton=$('headset');
 const xrSupport=window.isSecureContext&&navigator.xr
   ? navigator.xr.isSessionSupported('immersive-vr').catch(()=>false) : Promise.resolve(false);
 xrSupport.then(value=>{headsetAvailable=value;updateMode()});
 let lightweight=false;
 let lighting=null,modelsLoaded=false,refreshShadow=false,finishedView=false,starting=null;
 let yaw=0,pitch=0,dragging=null,prevTime=null,dirty=true,settled=false,hadShadows=false;
 let breezeTimer=0;
 let nativeRatio=1,motionScale=1,slowFrames=0;
 let autoplay=false,leg=null,holdUntil=0,roomEntered=0;
 const travelSeconds=[7.0,7.5,18.0,4.8,12.0,10.0,7.7,6.2,7.8,12.0];
 const fmt=n=>String(n).padStart(2,'0');
 function miniPlan(){
  const el=$('mini'),c=el.getContext('2d'); c.clearRect(0,0,el.width,el.height);
  c.save();c.translate(8,62);c.rotate(-Math.PI*.08);c.scale(3.14,3.14);
  c.lineWidth=.31;c.strokeStyle='#5b715a';c.fillStyle='#dce2d4';c.beginPath();
  L.plot.forEach(([x,d],i)=>i?c.lineTo(d,x):c.moveTo(d,x));c.closePath();c.fill();c.stroke();
  c.clip();
  function footprint([x,d,X,D],color){c.fillStyle=color;c.fillRect(d,x,D-d,X-x);}
  footprint(L.shell,'#a3b298');footprint(L.porch,'#bdc5b4');footprint(L.driveway,'#bdc5b4');c.restore();
 }
 function siteSheet(){if(active&&stage.clientWidth)FT.drawSheet(plan,stage,modelsLoaded&&!failed?camera:null);}
 const vec=a=>new THREE.Vector3(a[0],a[2],-a[1]);
 function prepareRenderer(){
   if(modelReady||failed||starting)return;
   const status=$('asset-status');status.hidden=false;status.textContent='Preparing the furnished model';
   const sources=['garden-textures','surfaces','treeline','bed-linen','botanical-sprays','room-light','mown-lawn','surface-light','mirror-captures'];
   starting=xrSupport.then(async supported=>{
     lightweight=supported || /OculusBrowser/i.test(navigator.userAgent);
     if(lightweight){
       const model=await new THREE.GLTFLoader().loadAsync('media/quest-house.glb');
       startRenderer(model.scene);
     }else{
       await Promise.all(sources.map(name=>new Promise((resolve,reject)=>{
         const script=document.createElement('script');script.onload=resolve;script.onerror=['surface-light','mirror-captures'].includes(name)?resolve:reject;
         script.src='media/'+name+'.js';document.head.appendChild(script);
       })));
       startRenderer();
     }
     size();updateMode();wake();
   }).catch(error=>{
      console.error('Walkthrough load failed',error);
      failed=true;status.hidden=true;updateMode();draw();
   });
 }
 function startRenderer(questModel){
  if(modelReady||failed)return;
  try{
   const T=THREE;
   renderer=new T.WebGLRenderer({antialias:!lightweight,alpha:false,powerPreference:'high-performance'});
   renderer.debug.onShaderError=(gl,program,vertex,fragment)=>{
     console.error('Walkthrough shader',gl.getProgramInfoLog(program),gl.getShaderInfoLog(vertex),gl.getShaderInfoLog(fragment));
     if(failed)return;
     failed=true;queueMicrotask(()=>{updateMode();wake()});
   };
   const canvas=renderer.domElement;canvas.setAttribute('aria-hidden','true');$('render').appendChild(canvas);
   const coarse=matchMedia('(pointer:coarse)').matches;
   nativeRatio=Math.min(devicePixelRatio||1,coarse?1.1:1.45);renderer.setPixelRatio(nativeRatio);
   renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.AgXToneMapping??T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06;
   const status=$('asset-status');
   scene=new T.Scene();camera=new T.PerspectiveCamera(58,1,.09,180);
   if(questModel){
     scene.background=new T.Color(0xcbdce2);
     scene.add(questModel);
     renderer.toneMapping=T.NoToneMapping;
     modelsLoaded=true;status.hidden=true;
     // Upload the few baked textures before the user starts a tracked session.
     const maps=new Set();
     questModel.traverse(node=>{
       if(node.isMesh){
         node.updateMatrix();
         node.matrixAutoUpdate=false;
         if(node.material.transparent)node.material.forceSinglePass=true;
         if(node.material.map)maps.add(node.material.map);
       }
     });
     for(const map of maps)renderer.initTexture(map);
   }else{
     buildDetailedScene(T,coarse,status);
   }
   cut=new T.Plane(new T.Vector3(0,-1,0),1.2);renderer.clippingPlanes=[cut];
   renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=!lightweight;modelReady=true;
   if(lightweight)renderer.compile(scene,camera);
   headset=FT.headset(renderer,scene,headsetButton,{
     current:()=>detail===null?S[Math.round(t)]:FT.details[detail],
     enter(){status.hidden=true;stopPlayback();leg=null;panorama.close();clearTimeout(breezeTimer);
       if(raf)cancelAnimationFrame(raf);raf=0;cut.constant=110;if(!lightweight)FT.inkProgress.value=12;
       renderer.setRenderTarget(null);renderer.shadowMap.needsUpdate=!lightweight;},
     place(room){
       camera.position.copy(vec(room.eye));lighting?.update(4,null,room);lighting?.immersive?.();
     },
     leave(room){renderer.toneMappingExposure=1.06;const stop=S.findIndex(s=>s.ref===room.ref);
       if(stop>=0)go(stop,true);else openDetail(FT.details.findIndex(s=>s.ref===room.ref));size();updateMode();wake();},
     message(text){status.textContent=text;status.hidden=false;}
   });
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;modelReady=false;updateMode();draw();});
  }catch(err){console.error('3D initialization:',err);failed=true;$('asset-status').hidden=true;updateMode()}
 }
 function buildDetailedScene(T,coarse,status){
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
   scene.background=new T.Color(0xd1d8cb);scene.fog=new T.FogExp2(0xc3c8ae,.0062);
   FT.textureReady=(geometry=false)=>{if(geometry)refreshShadow=true;dirty=true;wake()};
   new T.TextureLoader().load(FernTreeline,map=>{
     map.colorSpace=T.SRGBColorSpace;map.wrapS=T.MirroredRepeatWrapping;map.repeat.set(3,1);map.anisotropy=4;
     const halo=new T.Mesh(new T.CylinderGeometry(36,36,29,100,1,true),new T.MeshBasicMaterial({map,side:T.BackSide,alphaTest:.23,color:0xc4cbb1,fog:true}));
     halo.position.set(8,6.6,-21);scene.add(halo);FT.textureReady();
   });
   new T.RGBELoader().load(FernSurfaces.sky,hdr=>{
     hdr.mapping=T.EquirectangularReflectionMapping;scene.environment=hdr;scene.background=new T.Color(0xd8dedf);
     scene.backgroundBlurriness=.065;scene.backgroundIntensity=.58;FT.textureReady();
   });
   scene.add(new T.HemisphereLight(0xdde8ef,0x8c7359,.42));
   const sun=new T.DirectionalLight(0xffd4a0,4.35);sun.position.set(-11,18,3);sun.target.position.set(7,0,-28);scene.add(sun,sun.target);
   sun.castShadow=true;sun.shadow.mapSize.set(coarse?2048:4096,coarse?2048:4096);
   Object.assign(sun.shadow.camera,{near:1,far:91,left:-24,right:24,top:26,bottom:-24});
   sun.shadow.normalBias=.013;sun.shadow.bias=-.00010;sun.shadow.camera.updateProjectionMatrix();
   FT.reflections=[];
   const allowSurfaceLight=renderer.capabilities.maxVertexTextures>0&&(renderer.capabilities.isWebGL2||renderer.extensions.has('OES_texture_float'));
   const library=FT.assetLibrary(scene),kit=FT.makeKit(scene,allowSurfaceLight);kit.place=library.place;
   FT.landscape(kit);FT.house(kit);kit.finish(true);FT.mownLawn(scene,coarse);lighting=FT.lighting(renderer,scene,camera,coarse);
   status.hidden=false;status.textContent='Preparing the furnished model';
   FT.onAssetProgress=(count,total)=>{status.textContent='Loading materials and objects · '+count+' / '+total};
   library.load().then(()=>{modelsLoaded=true;status.hidden=true;updateMode();FT.textureReady(true);}).catch(err=>{failed=true;status.hidden=true;console.error('Detailed 3D objects:',err);updateMode();wake();});
 }
 let width=0,height=0;
 function size(){if(!active)return;const b=stage.getBoundingClientRect();width=b.width;height=b.height;
  if(modelReady){renderer.setSize(width,height,false);camera.aspect=width/Math.max(height,1);camera.updateProjectionMatrix();lighting?.resize()}
  siteSheet();panorama.draw();dirty=true;wake();
 }
 const smooth=x=>x*x*(3-2*x);
 const curves=new Map();
 function flight(anchors,key){
   let path=curves.get(key);
   if(!path){
     const pts=anchors.map(a=>vec(a[0])),targets=anchors.map(a=>vec(a[1]));
     path={eye:new THREE.CatmullRomCurve3(pts,false,'centripetal'),at:new THREE.CatmullRomCurve3(targets,false,'centripetal')};
     curves.set(key,path);
   }
   return path;
 }
 function startHeight(){const aspect=width/Math.max(1,height);return Math.max(24.5,48/Math.max(.2,aspect))/(2*Math.tan(48*Math.PI/360));}
 function pose(){
   if(detail!==null){
     const s=FT.details[detail],eye=vec(s.eye),at=vec(s.at);
     if(autoplay&&!reduced){
       const progress=smooth(Math.min(1,(performance.now()-roomEntered)/5500));
       const side=new THREE.Vector3().subVectors(at,eye).cross(camera.up).normalize();
       eye.addScaledVector(side,(progress-.5)*.105);
     }
     return {eye,at,fov:s.fov??70};
   }
   const seg=Math.min(last-1,Math.floor(t)),frac=t-seg,begin=S[seg],end=S[seg+1];
   const first=seg===0,origin=first?[8.55,20.68,startHeight()]:begin.eye;
   const anchors=[[origin,first?[8.55,20.70,0]:begin.at],...FT.paths[seg],[end.eye,end.at]];
   const path=flight(anchors,first?'overview-'+width+'x'+height:seg);
   const u=frac*frac*(3.-2.*frac),uEye=path.eye.getUtoTmapping(u);
   return {eye:path.eye.getPoint(uEye),at:path.at.getPoint(uEye),fov:begin.fov+(end.fov-begin.fov)*u};
 }
 function draw(){
   if(!active||panorama.active||headset?.presenting)return;
   if(modelReady&&modelsLoaded&&!failed&&!comparing&&!finishedView){
     if(!lightweight)FT.breeze.value=reduced?0:performance.now()*.001;
     const p=aerial?{eye:vec([8.6,20.60,Math.max(55,startHeight())]),at:vec([8.6,20.72,0]),fov:48}:pose();camera.position.copy(p.eye);
     const roll=aerial?0:1.-smooth(Math.min(1,t/.60));
     camera.up.set(-roll,1.-roll,.0001).normalize();camera.lookAt(p.at);camera.rotateY(yaw);camera.rotateX(pitch);
     camera.fov=p.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
     cut.constant=aerial?110:t<.81?1.20+smooth(Math.min(1,t/.76))*17:110;
     if(!lightweight)FT.inkProgress.value=aerial||detail!==null?12:t;
     if(refreshShadow||((aerial||t>=.76)&&!hadShadows)){renderer.shadowMap.needsUpdate=true;refreshShadow=false;if(t>=.76||aerial)hadShadows=true;}
     lighting?.update(t,detail);
     const alpha=aerial?0:1.-smooth(Math.min(1,t/.30));
     if(alpha>.001){siteSheet();plan.style.opacity=String(alpha);plan.hidden=false}else plan.hidden=true;
     if(alpha<.999){if(lightweight)renderer.render(scene,camera);else lighting.render(t);}
   }else{plan.style.opacity='1';plan.hidden=comparing||finishedView||Math.round(t)>0;if(!plan.hidden)siteSheet();}
 }
 function updateMode(){
   headsetButton.hidden=!(headsetAvailable&&active&&modelReady&&modelsLoaded&&!failed&&!comparing&&!finishedView&&!panorama.active);
   const isPlan=Math.round(t)===0;
   const fallbackRender=failed&&!isPlan&&!comparing;
   const loadingPreview=!modelsLoaded&&!failed&&!isPlan&&!comparing&&!finishedView;
   const showFinished=finishedView||fallbackRender||loadingPreview;
   const imageMode=comparing||showFinished;
   const shot=detail===null?S[Math.round(t)]:FT.details[detail],photo=$('reference');
   if(imageMode){const src='media/'+(showFinished?'renders/':'')+shot.ref+'.jpg';if(photo.getAttribute('src')!==src)photo.src=src;photo.alt=shot.n+(showFinished?' — Cycles render':' — selected design');}
   $('reference').hidden=!imageMode;
   $('mode-label').textContent=loadingPreview?'Cycles preview · Loading 3D':showFinished?(fallbackRender?'Cycles render · Live 3D unavailable':'Cycles render'):comparing?'Design reference':aerial?'3D aerial':isPlan?'Site drawing':'Live 3D';
   $('aerial').hidden=failed||imageMode||t>.001;$('aerial').textContent=aerial?'Site drawing':'3D aerial';$('aerial').setAttribute('aria-pressed',String(aerial));
   $('show-render').hidden=failed;$('show-render').textContent=finishedView?'Back to model':'Cycles render';$('show-render').setAttribute('aria-pressed',String(finishedView));
   $('show-ref').textContent=comparing?(failed&&!isPlan?'Back to render':'Back to model'):'Design image';$('show-ref').setAttribute('aria-pressed',String(comparing));
   $('view-hint').textContent=imageMode?'Use the arrows to change views':isPlan?'Scroll or use the arrows':'Drag to look · Scroll to travel';
   $('reset').hidden=imageMode||isPlan||Math.abs(yaw)+Math.abs(pitch)<.015;
   const panoButton=$('look-around');
   panoButton.hidden=!panorama.available.has(shot.ref)||loadingPreview||comparing||autoplay||!!leg;
   panoButton.textContent=panorama.active?'Close panorama':'Look around 360°';
   panoButton.setAttribute('aria-pressed',String(panorama.active));
   if(panorama.active){
     $('mode-label').textContent='Cycles panorama';
     $('show-ref').hidden=true;$('show-render').hidden=true;$('reset').hidden=true;
     $('view-hint').textContent='Drag to look · Scroll to zoom';
   }else $('show-ref').hidden=false;
 }
 const stationButtons=[];
 const thumbnails=[];
 function adjustMotionResolution(frameMs){
   if(!modelReady||failed||finishedView||comparing)return;
   const moving=!!leg||Math.abs(t-goal)>.02;
   slowFrames=moving&&frameMs>47?slowFrames+1:Math.max(0,slowFrames-1);
   let desired=motionScale;
   if(!moving)desired=1;
   else if(slowFrames>=9){desired=Math.max(.72,motionScale-.14);slowFrames=0;}
   if(Math.abs(desired-motionScale)<.005)return;
   motionScale=desired;renderer.setPixelRatio(nativeRatio*desired);lighting?.resize();
 }
 function select(){const id=Math.max(0,Math.min(last,Math.round(t))),key=detail===null?id:'detail-'+detail;if(key!==selected){selected=key;const d=detail===null?S[id]:FT.details[detail];
      $('chapter').textContent=detail===null?fmt(id+1)+' / '+fmt(S.length)+'   ·   '+d.group:S[d.parent].group;$('title').textContent=d.n;$('desc').textContent=d.desc;
   stationButtons.forEach((btn,i)=>btn.setAttribute('aria-current',String(i===(detail===null?id:S.length+detail))));
   thumbnails.forEach((btn,i)=>btn.setAttribute('aria-current',String(i===(detail===null?id:S.length+detail))));
   $('prev').disabled=detail===null&&id===0;$('next').disabled=detail===FT.details.length-1;updateMode();
  }
  $('scrub').value=String(t);
 }
 function tick(now){raf=0;if(!active)return;
  const elapsed=prevTime===null?1000/60:Math.max(0,now-prevTime);
  const dt=Math.min(.09,elapsed/1000);prevTime=now;
  adjustMotionResolution(elapsed);
  if(leg){
    const u=Math.max(0,Math.min(1,(now-leg.started)/leg.duration));
    t=leg.from+(goal-leg.from)*u;
    if(u>=1){leg=null;t=goal;holdUntil=now+1100;}
  }else if(Math.abs(t-goal)<.0008)t=goal;else t+=(goal-t)*(1-Math.exp(-dt*6.7));
  if(autoplay&&!leg&&now>=holdUntil&&(modelsLoaded||failed)){
    if(detail===FT.details.length-1)stopPlayback();
    else if(detail!==null){openDetail(detail+1);holdUntil=now+5500}
    else if(Math.round(t)===last){openDetail(0);holdUntil=now+5500}
    else{go(Math.min(last,Math.floor(t+.001)+1),false,true);}
  }
  select();draw();dirty=false;
  if(!document.hidden&&(autoplay||Math.abs(t-goal)>.00001)){if(!raf)raf=requestAnimationFrame(tick)}else if(!settled){settled=true;updateMode()}
  clearTimeout(breezeTimer);
  const garden=t>=.99&&(t<=3.05||t>=8.98);
  if(!raf&&!lightweight&&garden&&modelsLoaded&&!reduced&&!document.hidden&&!drawer.open&&!comparing&&!finishedView&&!failed&&!panorama.active){
    breezeTimer=setTimeout(wake,86);
  }
 }
 function wake(){if(active&&!raf&&!headset?.presenting){prevTime=null;raf=requestAnimationFrame(tick)}}
 function go(value,snap=false,timed=false){if(panorama.active)panorama.close();aerial=false;detail=null;leg=null;goal=Math.max(0,Math.min(last,failed?Math.round(value):value));yaw=pitch=0;settled=false;
   if(snap||reduced||comparing||finishedView||failed){t=goal;if(autoplay)holdUntil=performance.now()+4200}
   else if(timed){
     const segment=Math.max(0,Math.min(last-1,Math.floor((t+goal)*.5)));
     const seconds=travelSeconds[segment]*(autoplay?1:.56);
     leg={from:t,started:performance.now(),duration:Math.max(600,seconds*1000*Math.abs(goal-t))};
   }
   updateMode();wake();
 }
 function enter(index=0){
   if(!active){active=true;$('cover').hidden=true;$('cover-foot').hidden=true;$('viewer').hidden=false;window.scrollTo(0,0);
    if(!finishedView&&!comparing)prepareRenderer();size();}go(index,true);stage.focus({preventScroll:true});select();draw();
 }
 function cover(){panorama.close();stopPlayback();active=false;comparing=false;finishedView=false;if(raf)cancelAnimationFrame(raf);raf=0;$('viewer').hidden=true;$('cover').hidden=false;$('cover-foot').hidden=false;$('enter').focus({preventScroll:true});}
 function togglePanorama(){
   if(panorama.active){panorama.close();updateMode();wake();stage.focus({preventScroll:true});return;}
   const shot=detail===null?S[Math.round(t)]:FT.details[detail];
   if(!panorama.available.has(shot.ref))return;
   stopPlayback();go(Math.round(t),true);panorama.open(shot);updateMode();
 }
 $('look-around').onclick=togglePanorama;
 $('enter').onclick=()=>enter();$('home').onclick=cover;
 $('browse-renders').onclick=()=>{finishedView=true;enter(S.findIndex(s=>s.ref==='living'));};
 const film=$('film'),video=film.querySelector('video');
 $('play-film').onclick=()=>{
   film.showModal();
   if(video.dataset.preview){delete video.dataset.preview;delete video.dataset.fallback;video.removeAttribute('src');}
   if(!video.getAttribute('src'))video.src='Fern Terrace - walkthrough.mp4';
   video.play().catch(()=>{});
 };
 video.addEventListener('error',()=>{
   if(video.dataset.fallback)return;
   video.dataset.fallback='true';
   const status=$('film-status');status.textContent='Loading the film…';status.hidden=false;
   const script=document.createElement('script');script.src='media/film.js';
   FT.loadFilm=(encoded,preview='')=>{
     const parts=[];
     // Decode in bounded chunks on browsers without native typed-array base64 support.
     for(let i=0;i<encoded.length;i+=524288){
       const chunk=encoded.slice(i,i+524288);
       if(Uint8Array.fromBase64){parts.push(Uint8Array.fromBase64(chunk));continue;}
       const raw=atob(chunk),bytes=new Uint8Array(raw.length);
       for(let n=0;n<bytes.length;n++)bytes[n]=raw.charCodeAt(n);
       parts.push(bytes);
     }
     if(video.dataset.objectUrl)URL.revokeObjectURL(video.dataset.objectUrl);
     video.dataset.objectUrl=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));video.src=video.dataset.objectUrl;
     if(preview){video.dataset.preview='true';status.textContent=preview;status.hidden=false}else status.hidden=true;
     if(film.open)video.play().catch(()=>{});
   };
   script.onerror=()=>{status.textContent='The film could not be loaded. Close and reopen to retry.';video.dataset.preview='true';};document.head.append(script);
 });
 $('close-film').onclick=()=>film.close();
 film.addEventListener('close',()=>{video.pause();$('play-film').focus({preventScroll:true})});
 $('aerial').onclick=()=>{stopPlayback();aerial=!aerial;updateMode();draw();stage.focus({preventScroll:true})};
 function stopPlayback(){
   if(autoplay){autoplay=false;leg=null;goal=t;}
   $('play-tour').textContent='Play tour';$('play-tour').setAttribute('aria-pressed','false');
 }
 $('play-tour').onclick=()=>{
   if(panorama.active){panorama.close();updateMode();}
   if(autoplay){stopPlayback();return;}
   if(detail===FT.details.length-1)go(0,true);
   if(comparing||finishedView){comparing=false;finishedView=false;updateMode()}
   if(!modelReady&&!failed)prepareRenderer();
   aerial=false;autoplay=true;leg=null;goal=t;roomEntered=performance.now();
   holdUntil=roomEntered+(detail===null?750:5500);
   $('play-tour').textContent='Pause tour';$('play-tour').setAttribute('aria-pressed','true');wake();
 };
 function openDetail(index){
   const room=FT.details[index];go(room.parent,true);detail=index;roomEntered=performance.now();select();draw();
 }
 function stepView(delta){
   stopPlayback();
   if(detail!==null){
     const index=detail+delta;
     if(index<0)go(last,true);else if(index<FT.details.length)openDetail(index);
   }else if(Math.round(goal)===last&&delta>0)openDetail(0);
   else go(Math.round(goal)+delta,false,true);
 }
 $('next').onclick=()=>stepView(1);$('prev').onclick=()=>stepView(-1);
 $('scrub').oninput=e=>{stopPlayback();go(Number(e.target.value),true)};
 function changeImageMode(rendered){stopPlayback();leg=null;t=goal=Math.round(t);finishedView=rendered&&!finishedView;comparing=!rendered&&!comparing;if(!comparing&&!finishedView&&!modelReady&&!failed)prepareRenderer();select();updateMode();draw();stage.focus({preventScroll:true});}
 $('show-ref').onclick=()=>changeImageMode(false);$('show-render').onclick=()=>changeImageMode(true);
 $('reset').onclick=()=>{yaw=pitch=0;updateMode();wake()};
 $('index-open').onclick=()=>{stopPlayback();drawer.showModal();$('index-open').setAttribute('aria-expanded','true')};$('close').onclick=()=>drawer.close();
 drawer.addEventListener('close',()=>{$('index-open').setAttribute('aria-expanded','false')});drawer.onclick=e=>{if(e.target===drawer&&e.clientX<drawer.getBoundingClientRect().left)drawer.close()};
 [...S,...FT.details].forEach((s,i)=>{
   const extra=i>=S.length;
   if(i===S.length){const header=document.createElement('h3');header.textContent='Additional rooms';$('stops').append(header)}
   const b=document.createElement('button');b.className='stop';const im=new Image();im.src='media/renders/'+s.ref+'.jpg';im.alt='';im.loading='lazy';
   const label=document.createElement('span');label.textContent=s.n;const no=document.createElement('small');no.textContent=extra?'↗':fmt(i+1);
   b.append(im,label,no);b.onclick=()=>{drawer.close();enter(extra?s.parent:i);if(extra)openDetail(i-S.length)};
   $('stops').append(b);stationButtons.push(b);
   const thumbnail=document.createElement('button');
   thumbnail.append(im.cloneNode(),label.cloneNode(true));
   thumbnail.onclick=()=>{
     stopPlayback();
     if(extra)openDetail(i-S.length);else go(i,true);
     stage.focus({preventScroll:true});
   };
   $('room-strip').append(thumbnail);thumbnails.push(thumbnail);
 });
 let wheelAt=-Infinity;
 $('viewer').addEventListener('wheel',e=>{
  if(!active||drawer.open||film.open||panorama.active||headset?.presenting||e.ctrlKey||e.target.closest('#room-strip'))return;
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?stage.clientHeight:1);
  if(Math.abs(delta)<.1)return;
  e.preventDefault();
  stopPlayback();
  if(!modelsLoaded||comparing||finishedView||failed||reduced){
   // Still previews only change at whole viewpoints, including the first scroll from the site plan.
   const now=performance.now();
   if(now-wheelAt>340){go(Math.round(goal)+Math.sign(delta),true);wheelAt=now;}
  }else{go(goal+Math.max(-.55,Math.min(.55,delta/550)))}
 },{passive:false});
 stage.addEventListener('pointerdown',e=>{if(e.target.closest('button')||comparing||finishedView||failed||t<.26)return;stopPlayback();dragging=[e.pointerId,e.clientX,e.clientY];stage.setPointerCapture(e.pointerId)});
 stage.addEventListener('pointermove',e=>{if(!dragging||e.pointerId!==dragging[0])return;yaw-=(e.clientX-dragging[1])*.0045;pitch=Math.max(-1.15,Math.min(1.15,pitch-(e.clientY-dragging[2])*.0045));dragging=[e.pointerId,e.clientX,e.clientY];updateMode();wake()});
 stage.addEventListener('lostpointercapture',()=>dragging=null);stage.addEventListener('pointerup',()=>dragging=null);
 window.addEventListener('keydown',e=>{if(!active||drawer.open||e.target.matches('input'))return;
  if(panorama.active&&e.key==='Escape'){togglePanorama();return;}
  if(['ArrowRight','ArrowDown','PageDown'].includes(e.key)){e.preventDefault();stepView(1)}
  if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();stepView(-1)}
  if(e.key==='Home'){e.preventDefault();stopPlayback();go(0,true)}
  if(e.key==='Escape'){if(comparing||finishedView){comparing=false;finishedView=false;if(!modelReady&&!failed)prepareRenderer();updateMode();draw()}else cover()}
 });
 window.addEventListener('resize',size);miniPlan();
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPlayback();else wake()});
 const link=new URLSearchParams(location.search),ref=link.get('room');
 if(ref){
   const index=[...S,...FT.details].findIndex(s=>s.ref===ref);
   if(index>=0){
     const panoramic=link.get('view')==='panorama'&&panorama.available.has(ref);
     finishedView=['render','panorama'].includes(link.get('view'));
     if(index<S.length)enter(index);else{const j=index-S.length;enter(FT.details[j].parent);openDetail(j);}
     if(panoramic)togglePanorama();
   }
 }
})();
