"use strict";
FT.landscape=function(k){
 const {T,geom,mats,rand,add,box,shade,pole,place}=k;
 const {vine,coconut,sculptedTree}=FT.botany(k);
 geom.sprig=new T.PlaneGeometry(1,1);geom.sprig.translate(0,.5,0);
 function leafBlade(broad){
  const g=new T.PlaneGeometry(1,1,10,22),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const u=p.getY(i)+.5,v=p.getX(i)*2,tip=Math.pow(Math.sin(Math.PI*u),.68);
    const width=broad?.19:.056;
    p.setXYZ(i,v*tip*width+.025*u*u, .78*u-.42*u*u*u-Math.abs(v)*.047*tip,
      -.59*u*u+.024*Math.cos(u*41)*Math.abs(v));
  }
  g.computeVertexNormals();return g;
 }
 geom.bananaLeaf=leafBlade(true);geom.blade=leafBlade(false);
 mats.waxLeaf=new T.MeshStandardMaterial({color:0x45653d,roughness:.68,metalness:.015,side:T.DoubleSide,envMapIntensity:.63});
 mats.longLeaf=new T.MeshStandardMaterial({color:0x789059,roughness:.78,side:T.DoubleSide});
 function lily(x,d,y,h=1){
   for(let j=0;j<7;j++){
    const a=j*2.399+rand()*.45,size=h*(.66+rand()*.55);
    add('bananaLeaf','waxLeaf',x+(rand()-.5)*.12,d+(rand()-.5)*.12,y,size,size*1.54,size,a,.12+rand()*.54,.08*rand(),new T.Color().setHSL(.25,.12,.78+rand()*.19));
   }
 }
 function grassMound(x,d,h){
  for(let j=0;j<15;j++){const a=j*2.40,s=h*(.65+rand()*.63);add('blade','longLeaf',x,d,.04,s*1.8,s*1.2,s*1.3,a,.35+rand()*.58)}
 }
 // Planting beds have a continuous edge and a mulched soil surface under the individual plants.
 function island(name,coords){
   const outline=new T.CatmullRomCurve3(coords.map(([x,d])=>new T.Vector3(x,0,-d)),true);
   const curve=outline.getPoints(110),shape=new T.Shape(curve.map(p=>new T.Vector2(p.x,-p.z)));
   const mesh=new T.ShapeGeometry(shape);mesh.rotateX(-Math.PI/2);geom[name]=mesh;
   add(name,'earth',0,0,.023,1,1,1,0,0,0,undefined,false);
 }
 box('grass',-.04,0,-.12,17.23,42.28,0);box('grass',-68,-8,-.35,80,91,-.16);box('road',-65,-5.5,-.06,78,0,.013);
 for(const [name,points] of Object.entries(FT.layout.gardenBeds))island(name,points);
 const trees=[[7.81,10.60,8.86,'canopy',1.26],[1.40,6.70,6.60,'sapling',1.09],[1.08,19.80,6.10,'sapling',.93],[.94,34.5,5.2,'sapling',.82],[3.50,40.25,5.40,'canopy',1.03],[15,40.5,6.20,'sapling',1.03]];
 for(const [x,d,h,id,w] of trees){place(id,x,d,-.09,h,rand()*6.28,w,w);shade(x,d,.031,4.14,4.54)}
 // A second canopy on the family side shades the west corner of the verandah.
 place('canopy',2.34,14.37,-.05,5.71,1.17,1.03,.92);
 for(let i=0;i<8;i++){const x=i%2?-3.40-rand()*4:20.3+rand()*4,d=1+((i*8.31)%43);place(i%3?'sapling':'canopy',x,d,-.22,7.4+rand()*4,rand()*6.28,1.24,1.27);}
 for(let i=0;i<3;i++)place('sapling',1+i*7.7,44+rand()*3,-.21,8+rand()*3,rand()*6.2,1.34,1.60);
 for(const [x,d,h,lean,a] of [[5.2,40.5,9.1,1.21,.82],[12.3,39.65,10.6,1.29,-.67],[15.88,37.84,7.8,.65,-1],[1.3,33.6,9.6,.90,2.2],[16.22,42,11.8,1.5,1.3],[-2.2,45.6,11.2,1.28,-1.4]])coconut(x,d,h,lean,a);
 const rocks=[[9.41,9.58,.83],[10.25,8.87,.53],[9.31,8.13,.40],[3.76,16.75,.70],[2.45,4.33,.56],[7.52,19.61,.28],[8.60,19.77,.22],[1.10,38.93,.51],[10.54,6.47,.62],[11.37,6.35,.49],[10.92,7.01,.36],[9.65,6.99,.30]];
 for(let i=0;i<rocks.length;i++){const [x,d,h]=rocks[i];place(i%3?'rockA':'rockB',x,d,-h*.18,h,rand()*6.28,1.32,1.04);shade(x,d,.041,h*2.55,h*2.17);}
 sculptedTree(8.94,20.10);
 for(let i=0;i<132;i++){
  const d=.82+rand()*39.0,x=.36+rand()*(d>22?.74:1.23+.89*Math.max(0,Math.sin(d*.48)));
  place(i%4?'fern':'bracken',x,d,.04,.31+rand()*.66,rand()*6.28);
 }
 for(let i=0;i<60;i++){
  const d=.42+rand()*40.8;place(i%4?'fern':'flower',17.05+rand()*.15,d,.045,.30+rand()*.56,rand()*6.28);
 }
 for(let i=0;i<36;i++){
  const x=.45+rand()*15.80;place(i%3?'fern':'bracken',x,41.06+rand()*.74,.04,.32+rand()*.57,rand()*6.28);
 }
 for(const [x,d,h] of rocks)for(let i=0;i<7;i++){
   const a=i*2.399+rand(),r=h*(.68+rand()*.98);
   place(i%3?'bracken':'fern',x+r*Math.cos(a),d+r*Math.sin(a),.05,.27+rand()*.49,rand()*6.28);
 }
 for(let i=0;i<32;i++){
   const a=i*2.399,r=Math.sqrt(rand()),x=8.9+1.43*r*Math.cos(a),d=9.40+1.45*r*Math.sin(a);
   place(i%3?'fern':'bracken',x,d,.035,.27+rand()*.27,rand()*6.28);
 }
 for(const [x,d] of [[2.73,3.18],[.91,7.45],[2.43,14.73],[2.39,19.02],[7.43,20.25],[8.73,20.27],[11.55,22.35],[12.05,22.45],[12.80,22.39],[.81,25.21],[1.01,35.52],[3.17,39.89]])lily(x,d,.035,1.0+rand()*.58);
 for(let i=0;i<45;i++){const d=1+rand()*38;grassMound(.50+rand()*1.01,d,.42+rand()*.50);}
 for(let i=0;i<53;i++){const d=rand()*18;place('grass',2.2+Math.sin(d*.51)*.35+rand()*.67,d+.68,.04,.11+rand()*.17,rand()*6.28);}
 for(const [x,d,h,r] of [[.68,2.05,2.05,1.13],[.80,16.10,2.16,1.32],[.64,18.1,2.7,1.58],[.62,20.2,2.32,1.20],[1.2,39.88,2.08,.92]])vine(x,d,.04,h,r,'roseBract');
 for(const [d,h,r] of [[14.94,3.92,1.76],[20.25,3.16,1.48],[6.1,3.1,1.02],[8.1,2.68,.87],[11.6,3.02,1.18],[13.5,2.88,1.07],[16.78,2.27,.78],[18.23,2.08,.68]])vine(17.06,d,.04,h,r,'ivoryBract');
 for(const [x,d] of [[1.4,6.4],[2.6,17.65],[12.42,9.3],[7.61,19.9],[1.65,28.7],[2.77,40.72]]){
  for(let i=0;i<6;i++)place('flower',x+(rand()-.5)*.80,d+(rand()-.5)*.75,.04,.23+rand()*.28,rand()*6.28);
 }
 // Dark, staggered paving modules keep a clear wheel path with fine drained joints.
 box('gravel',13.65,0,.012,16.99,35.85,.053);
 for(let row=0;row<107;row++){
   const d=row*.335;const off=row%3*.201;
   for(let col=-1;col<6;col++){
     const x=Math.max(13.68,13.68+col*.607+off),X=Math.min(16.96,13.68+(col+1)*.607+off);
     if(X>x+.026) add('box','drive',(x+X)/2,d+.166,.066,X-x-.006,.027,.330,0,0,0,new T.Color().setScalar(.79+rand()*.21));
   }
 }
 // The closest flowering canes rise above the outer edge of the drive.
 for(let i=0;i<21;i++){const t=i/20,d=13.09+4.55*t,h=2.47+.59*Math.sin(t*3.8),x=16.32+.33*Math.cos(t*5);
   pole('bark',[16.97,d+.24,2.02],[x,d,h],.013);
   add('spray','ivorySpray',x-.15,d,h+.07,.71,.59,.48,-.93+.42*Math.cos(i),.20,.37*Math.sin(i));
 }
 // White bougainvillea arches out from the boundary above the lane.
 for(let i=0;i<23;i++){
   const d=18.75+i*.216,a=i*2.399,z=2.77+.33*Math.cos(i*.49);
   const tip=[15.65+.31*Math.sin(a),d-.44,z+.26*Math.sin(a)];
   pole('bark',[17.03,d,.88],[16.77,d+.02,2.53],.018);
   pole('bark',[16.77,d+.02,2.53],tip,.014);
   for(let j=0;j<3;j++)add('spray','ivorySpray',tip[0]+.19*Math.cos(a+j*2.1),tip[1]+.18*Math.sin(a+j*2.1),tip[2]+j*.105,.72,.53,.53,-.72+j*.84,.14,.49*Math.sin(a+j));
 }
 place('sapling',1.57,25.52,.03,2.63,.83,.71,.82);
 for(let i=0;i<9;i++)box('slab',9.0+i*.51,20.62+i*.10,.05,9.45+i*.51,21.12+i*.10,.10,true);
 box('slab',1.32,24.98,.075,3.10,27.38,.117);
 for(const [x,d] of [[.45,24.81],[.59,26.58],[.54,28.67]]){place('sapling',x,d,.03,1.71,d*.75,1.04,.72);}
 for(let i=0;i<16;i++)box('slab',1.36,22.5+i*1.05,.034,2.20,23.29+i*1.05,.081,true);
 for(let i=0;i<6;i++)box('slab',4.17+i*.78,40.34,.034,4.83+i*.78,41.0,.078,true);
 for(let d=.12;d<42.2;d+=1.46)box('timber',.06,d,0,.166,d+.10,1.52);
 for(let y=.25;y<1.48;y+=.31)pole('ink',[.11,.12,y],[.11,42.15,y],.009);
 for(let d=22.23;d<38.2;d+=.16)if(d<24.2||d>29.45)box('woodedge',.10,d,.27,.16,d+.068,1.52);
 box('white',.04,0,0,13.58,.22,1.19);box('stone',13.08,.015,0,13.61,.50,1.82);box('stone',16.76,.015,0,17.22,.5,1.82);
 for(let d=.15;d<3.18;d+=.145)box('timber',13.65,d,.14,13.76,d+.131,1.58);
 for(const y of [.35,1.34])box('charcoal',13.65,.12,y,13.78,3.23,y+.054);
 for(const x of [13.35,16.97]){
    box('charcoal',x-.09,-.027,1.26,x+.09,.02,1.56);box('glow',x-.055,-.041,1.31,x+.055,-.025,1.51);
 }
 for(let d=2.88;d<22;d+=3.27){add('soft','ink',16.85,d,.253,.097,.48,.11);add('box','glow',16.85,d-.055,.39,.073,.14,.010);}
 box('white',17.15,3.67,.01,17.24,22.68,1.64);
 for(const [x,d,X,D] of [[13.73,26.12,16.94,32.15],[14.70,32.15,16.94,35.74]]){
   box('fascia',x,d,2.56,X,D,2.68);box('woodedge',x+.025,d+.02,2.53,X-.025,D-.02,2.56);
   for(const xx of [x+.04,X-.1])for(const dd of [d+.17,D-.16])box('charcoal',xx,dd,.06,xx+.06,dd+.06,2.54);}
 FT.motorcars(k,[[15.66,33.47,0,'pearl'],[15.54,28.80,-.015,'graphite']]);
 // Timber battens screen the house side of the carport, leaving the drive open.
 for(let d=26.45;d<29.45;d+=.095)box('woodedge',13.73,d,.12,13.78,d+.062,1.75);
 for(const y of [.24,1.65])box('ink',13.77,26.43,y,13.81,29.47,y+.038);
};

