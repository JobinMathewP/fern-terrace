"use strict";
// Local coordinates for the botanical meshes: x across, y up, z toward the viewer.
FT.botany=function(k){
  const {T,geom,add,pole,material}=k;
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  let state=65387;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  for(const [name,color] of [['bougainLeaf',0x738642],['roseBract',0xff3b9d],['ivoryBract',0xfff7e6],['leafTip',0x819958],['palmLeaf',0x759454]]){
    material(name,color,.68,{side:T.DoubleSide,vertexColors:name!=='leafTip'});
  }
  // A single photographed flowering shoot retains depth by folding at the midrib.
  const spray=new T.PlaneGeometry(1,1,10,10), pos=spray.attributes.position;
  for(let i=0;i<pos.count;i++){
    const u=pos.getX(i),v=pos.getY(i);
    pos.setXYZ(i,u,v, .12*Math.sin((u+.5)*Math.PI)+.10*v*v+.045*Math.sin(v*4+u*6));
  }
  spray.computeVertexNormals();geom.spray=spray;
  for(const [name,uri] of Object.entries(FernSprays)){
    const map=new T.TextureLoader().load(uri,()=>FT.textureReady?.());map.colorSpace=T.SRGBColorSpace;
    material(name,0xf5f3e8,.78,{map,alphaTest:.36,side:T.DoubleSide});
  }
  function sheet(){
    const pos=[],colors=[],faces=[];
    function point(p,tint){
      pos.push(p.x,p.y,p.z);colors.push(tint,tint,tint);return pos.length/3-1;
    }
    function blade(start,dir,across,length,width,dip,tint,bract=false){
      const rows=[],N=bract?4:6;
      for(let i=0;i<=N;i++){
        const t=i/N,arc=Math.sin(Math.PI*t),w=width*Math.pow(Math.max(.002,arc),bract?.72:.83)*(1.14-.3*t);
        const mid=start.clone().addScaledVector(dir,length*t);mid.y+=dip*t*t+.026*length*arc;
        const l=mid.clone().addScaledVector(across,-w),r=mid.clone().addScaledVector(across,w);
        l.y-=w*.17;r.y-=w*.30;
        rows.push([point(l,tint*(.82+.15*t)),point(mid,tint*(.99+.18*t)),point(r,tint*(.73+.20*t))]);
        if(i){const a=rows[i-1],b=rows[i];faces.push(a[0],a[1],b[0],a[1],b[1],b[0],a[1],a[2],b[1],a[2],b[2],b[1]);}
      }
    }
    function save(name){
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(faces);g.computeVertexNormals();geom[name]=g;
    }
    return {blade,save};
  }
  function twigShape(id){
    const leaf=sheet(),flower=sheet();
    for(let stem=0;stem<5;stem++){
      const a=stem*2.4+random()*.4,reach=.24+random()*.19;
      for(let j=0;j<10;j++){
        const t=(j+1)/10,angle=a+(j%2?1:-1)*(.62+random()*.43);
        const p=V(Math.sin(a)*reach*t,.023+Math.sin(t*2.0)*.17-.24*t*t,Math.cos(a)*reach*t);
        const forward=V(Math.sin(angle),.12+random()*.40,Math.cos(angle)).normalize(),side=V(Math.cos(angle),0,-Math.sin(angle));
        leaf.blade(p,forward,side,.078+random()*.065,.029+random()*.015,-.011,.48+random()*.55);
        if(j>=3&&random()<.86){
          const center=p.clone().addScaledVector(forward,.037);
          for(let n=0;n<3;n++){const h=n*2.094+angle;
            flower.blade(center,V(Math.sin(h),.38+random()*.57,Math.cos(h)).normalize(),V(Math.cos(h),0,-Math.sin(h)),.049+random()*.028,.023+random()*.010,.008,.58+random()*.50,true);}
        }
      }
    }
    leaf.save('vineLeaves'+id);flower.save('vineFlowers'+id);
  }
  for(let i=0;i<3;i++)twigShape(i);
  function vine(x,d,y,h,radius,tone){
    // Arching canes carry individual shoots, leaves and three papery bracts per flower.
    for(let arm=0;arm<8;arm++){
      const a=arm*2.399+random()*.40,reach=radius*(.56+random()*.52),height=h*(.72+random()*.28);
      let prev=[x,d,y];
      for(let j=1;j<=7;j++){
        const t=j/7,aa=a+.17*Math.sin(t*4+arm);
        const p=[x+reach*Math.sin(aa)*t,d+reach*Math.cos(aa)*t,y+height*(1.62*t-.72*t*t)+.16*Math.sin(t*5+arm)*t];
        pole('bark',prev,p,.006+.020*(1-t));prev=p;
        if(j>=2 && (j+arm)%3!==0){
          const side=tone==='ivoryBract'?-1:1;
          const twist=side*(.65+random()*.64),scale=.39+random()*.48;
          add('spray',tone==='ivoryBract'?'ivorySpray':'roseSpray',p[0]+side*.08,p[1],p[2]+.07,
              scale*(1.24+.30*random()),scale*.77,scale,twist,.13+random()*.39,(random()-.5)*1.15);
          if(j>5 && arm%2===0){
            const drop=.40+random()*.51,base=[p[0]+side*.21,p[1]+.11,p[2]-.27*drop];
            pole('bark',p,base,.007);
            add('spray','trailingFig',base[0],base[1],base[2]-.38*drop,drop*.43,drop,drop,twist,.11,(random()-.5)*.43);
          }
        }
        if(j<3)continue;
        for(let m=0;m<3;m++){
          const b=a+m*2.0+random()*.6,s=.79+random()*.47,id=(j+m+arm)%3;
          const xx=p[0]+.14*Math.sin(b),dd=p[1]+.14*Math.cos(b),yy=p[2]+(m-1)*.10;
          add('vineLeaves'+id,'bougainLeaf',xx,dd,yy,s,s,s,b);
          if((arm+j+m)%3===0)add('vineFlowers'+id,tone,xx,dd,yy,s,s,s,b);
        }
      }
    }
  }
  const hanging=sheet();
  for(let i=0;i<24;i++){
    const t=i/24,a=i*2.399,span=.13*(1-.66*t);
    const tip=V(Math.sin(t*7)*.04,-t,Math.cos(t*5)*.035);
    const dir=V(Math.cos(a),-.40,Math.sin(a)).normalize();
    hanging.blade(tip,dir,V(-Math.sin(a),0,Math.cos(a)),span,.035*(1-.52*t),-.043,.64+random()*.39);
  }
  hanging.save('hangingLeaf');
  const palm=sheet();
  for(let i=0;i<39;i++){
    const t=(i+.5)/39,mid=V(0,2.70*t-3.68*t*t,3.67*t);
    for(const side of [-1,1]){
      const len=.11+.86*Math.pow(Math.sin(Math.PI*t),.63);
      palm.blade(mid,V(side*.91,.16*Math.cos(t*4),.43).normalize(),V(-.36*side,0,.91),len,.038,-len*(.24+.23*t),.58+random()*.43);
    }
  }
  palm.save('coconutFrond');
  function coconut(x,d,h,lean,angle){
    let old=[x,d,-.10];const dx=Math.cos(angle)*lean,dd=Math.sin(angle)*lean;
    for(let i=1;i<=15;i++){const t=i/15,curve=t*t,here=[x+dx*curve,d+dd*curve,h*t];
      pole('bark',old,here,.124+(1-t)*.105,'trunk');old=here;}
    for(let i=0;i<21;i++){
      const a=angle+i*2.399,size=h*.105*(.76+random()*.36),tilt=i<13?-.15+random()*.47:-.46-random()*.42;
      add('coconutFrond','palmLeaf',old[0],old[1],old[2]-.04,size,size,size,a,tilt);
      let p=old;
      for(let j=1;j<=7;j++){const t=j/7,z=3.67*t,up=2.70*t-3.68*t*t,ff=(z*Math.cos(tilt)+up*Math.sin(tilt))*size;
        const q=[old[0]+Math.sin(a)*ff,old[1]-Math.cos(a)*ff,old[2]+(up*Math.cos(tilt)-z*Math.sin(tilt))*size];pole('leafTip',p,q,.011*(1-.8*t));p=q;}
    }
  }
  // The pruned tree has visible branch structure between successive pads of foliage.
  const pad=sheet();
  for(let s=0;s<142;s++){
    const a=random()*Math.PI*2,r=Math.sqrt(random()),x=.56*r*Math.cos(a),z=.41*r*Math.sin(a);
    const y=.125*(1-r*r)+.047*random();
    for(let j=0;j<7;j++){const h=a+j*2.399,dir=V(Math.cos(h),.42+random()*.45,Math.sin(h)).normalize();
      pad.blade(V(x+Math.sin(h)*.045,y+random()*.035,z+Math.cos(h)*.045),dir,V(-Math.sin(h),0,Math.cos(h)),.07+random()*.055,.012+random()*.01,-.004,.53+random()*.55);}
  }
  pad.save('crownPad');
  function sculptedTree(x,d){
    let p=[x,d,.07];
    for(const [xx,dd,h,r] of [[.10,.02,.49,.115],[-.05,.06,1.01,.092],[.09,.09,1.41,.072],[-.015,.12,1.91,.055],[.18,.10,2.25,.036],[.12,.14,2.53,.023]]){
      const tip=[x+xx,d+dd,h];pole('bark',p,tip,r,'trunk');p=tip;}
    for(const [h,dx,dd,scale] of [[.58,-.95,-.10,1.26],[.78,.77,-.17,1.02],[1.13,-.47,.45,.98],[1.24,.74,.21,1.10],[1.45,-.81,-.12,1.02],[1.63,.18,-.44,.90],[1.78,.67,.11,.78],[1.99,-.47,.03,.94],[2.27,.35,.11,.73],[2.50,.12,.13,.58]]){
      const knee=[x+dx*.48,d+dd*.63,h+.09],end=[x+dx,d+dd,h+.27];
      pole('bark',[x+.04,d+.09,h],knee,.033*scale,'trunk');pole('bark',knee,end,.023*scale,'trunk');
      for(let i=0;i<3;i++)add('crownPad','bougainLeaf',end[0]+(i-1)*.20*scale,end[1]+Math.sin(i*3.4)*.15,end[2]+(i%2)*.07,scale*.81,scale*.83,scale*.90,random()*6.28);
    }
  }
  return {vine,coconut,sculptedTree};
};
