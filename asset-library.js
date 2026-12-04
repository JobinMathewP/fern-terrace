"use strict";
// One draw per primitive and material, even for hundreds of planted ferns.
FT.assetLibrary = function (scene) {
  const T=THREE, placements=new Map(), manager=new T.LoadingManager();
  const loader=new T.GLTFLoader(manager);
  function place(name,x,d,y,height,yaw=0,width=1,depth=1) {
    if(!placements.has(name)) placements.set(name,[]);
    placements.get(name).push({x,d,y,height,yaw,width,depth});
  }
  function populate(root,instances,name) {
    root.updateMatrixWorld(true);
    const bounds=new T.Box3().setFromObject(root,true), center=bounds.getCenter(new T.Vector3());
    const extent=bounds.max.y-bounds.min.y;
    const offset=new T.Matrix4().makeTranslation(-center.x,-bounds.min.y,-center.z);
    const transform=new T.Object3D(), matrix=new T.Matrix4(), local=new T.Matrix4();
    root.traverse(part=>{
      if(!part.isMesh) return;
      const geom=part.geometry, mat=part.material;
      if(mat.map) mat.map.anisotropy=6;
      if((name==='rockA'||name==='rockB')&&!mat.userData.dampStone){mat.color.multiplyScalar(.62);mat.userData.dampStone=true;}
      mat.envMapIntensity=mat.metalness>.5?.7:.34;
      if(mat.alphaTest>0){mat.shadowSide=T.DoubleSide;mat.alphaToCoverage=true}
      if(!mat.userData.fernDrawing){FT.installDrawing(mat,true);mat.userData.fernDrawing=true}
      local.multiplyMatrices(offset,part.matrixWorld);
      // Tree crowns have hundreds of thousands of triangles. Separate their bounds
      // so a camera inside a room can cull the crowns behind it in each render pass.
      const individual=geom.index?.count>70000;
      const mesh=individual?null:new T.InstancedMesh(geom,mat,instances.length);
      for(let i=0;i<instances.length;i++){
        const a=instances[i], s=a.height/extent;
        transform.position.set(a.x,a.y,-a.d);transform.rotation.set(0,a.yaw,0);
        transform.scale.set(s*a.width,s,s*a.depth);transform.updateMatrix();
        matrix.multiplyMatrices(transform.matrix,local);
        if(individual){
          const tree=new T.Mesh(geom,mat);tree.matrixAutoUpdate=false;tree.matrix.copy(matrix);
          tree.castShadow=true;tree.receiveShadow=true;scene.add(tree);
        }else mesh.setMatrixAt(i,matrix);
      }
      if(mesh){mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);}
    });
  }
  async function load() {
    let pending=new Map();
    FT.acceptModel=(name,encoded)=>{
      const ticket=pending.get(name);if(!ticket)return;
      const raw=atob(encoded),bytes=new Uint8Array(raw.length);
      for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
      loader.parse(bytes.buffer,'',g=>{try{
        for(const group of FT.spatialGroups(placements.get(name),a=>[a.x,a.d]))populate(g.scene,group,name);
        ticket.resolve();
      }catch(e){ticket.reject(e)}},ticket.reject);
    };
    let completed=0;
    await Promise.all([...placements.keys()].map(name=>new Promise((resolve,reject)=>{
      pending.set(name,{resolve,reject});
      const script=document.createElement('script');script.src='media/models/'+name+'.js';
      script.onerror=()=>reject(new Error('Unable to load '+name));document.head.appendChild(script);
    }).then(()=>{completed++;FT.onAssetProgress?.(completed,placements.size);FT.textureReady?.(true)})));
    pending.clear();
  }
  return {place,load};
};

