"use strict";
FT.mownLawn=function(scene,small){
  const T=THREE, encoded=atob(window.FernLawn),tiles=new Map();
  const colors=[[.105,.23,.033],[.175,.30,.049],[.235,.34,.076]];
  function word(i){return encoded.charCodeAt(i)|(encoded.charCodeAt(i+1)<<8);}
  for(let i=0;i<encoded.length;i+=small?21:7){
    const x=word(i)*.001,d=word(i+2)*.001,h=encoded.charCodeAt(i+4)*.00025;
    const angle=encoded.charCodeAt(i+5)*Math.PI*2/255,width=encoded.charCodeAt(i+6)/40000;
    const key=Math.floor(x/3)+','+Math.floor(d/4);
    if(!tiles.has(key))tiles.set(key,{positions:[],normals:[],colors:[]});
    const tile=tiles.get(key);
    for(let k=0;k<3;k++){
      const a=angle+k*2.07,dx=Math.cos(a),dd=Math.sin(a);
      tile.positions.push(x-width*dd,.001,-d-width*dx,x+width*dd,.001,-d+width*dx,x+dx*h*.40,h,-d-dd*h*.40);
      for(let j=0;j<3;j++){tile.normals.push(dx*.30,.953,-dd*.30);tile.colors.push(...colors[(k+i)%3]);}
    }
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide});
  for(const tile of tiles.values()){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(tile.positions,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(tile.normals,3));
    g.setAttribute('color',new T.Float32BufferAttribute(tile.colors,3));g.computeBoundingSphere();
    const patch=new T.Mesh(g,mat);patch.receiveShadow=true;scene.add(patch);
  }
};
