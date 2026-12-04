"use strict";
FT.motorcars=function(k,cars){
 const {T,geom,add,shade}=k;
 // Each station describes a half-width, sill and shoulder in metres along the centreline.
 function coachwork(stations){
   const sides=20,verts=[],indices=[];
   for(const [z,w,low,hi] of stations){
    for(let i=0;i<sides;i++){
      const a=2*Math.PI*i/sides,s=Math.sin(a),c=Math.cos(a),xx=Math.sign(c)*Math.pow(Math.abs(c),.51),yy=Math.sign(s)*Math.pow(Math.abs(s),.52);
      verts.push(w*xx,(hi+low)/2+(hi-low)*.5*yy,z);
    }
   }
   for(let j=1;j<stations.length;j++)for(let i=0;i<sides;i++){
     const a=(j-1)*sides+i,b=(j-1)*sides+(i+1)%sides;
     indices.push(a,b,b+sides,a,b+sides,a+sides);
   }
   for(let i=1;i<sides-1;i++){const last=(stations.length-1)*sides;indices.push(0,i+1,i,last,last+i,last+i+1);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(indices);g.computeVertexNormals();return g;
 }
 geom.autoBody=coachwork([[-1.98,.64,.42,.72],[-1.91,.78,.36,.89],[-1.59,.88,.34,.97],[-1.17,.90,.33,1.02],[-.72,.90,.33,.99],[.21,.88,.32,.95],[.83,.9,.33,.93],[1.39,.885,.34,.84],[1.84,.81,.38,.76],[1.99,.65,.42,.71]]);
 geom.autoGlass=coachwork([[-1.41,.61,.87,.91],[-1.22,.74,.88,1.14],[-.80,.746,.9,1.49],[-.38,.755,.92,1.55],[.18,.746,.91,1.53],[.56,.747,.9,1.39],[.98,.728,.89,.99]]);
 geom.autoRoof=coachwork([[-.87,.54,1.41,1.46],[-.65,.70,1.48,1.54],[-.18,.72,1.51,1.57],[.24,.69,1.48,1.54],[.45,.54,1.43,1.49]]);
 geom.tire=new T.TorusGeometry(.246,.072,10,36);geom.tire.rotateY(Math.PI/2);
 for(const [x,d,yaw,paint] of cars){
  const ground=.09;
  function obj(g,m,dx,dd,y,w,h,l,r=0,rx=0,rz=0){add(g,m,x+dx*Math.cos(yaw)-dd*Math.sin(yaw),d+dx*Math.sin(yaw)+dd*Math.cos(yaw),ground+y,w,h,l,yaw+r,rx,rz)}
  shade(x,d,.094,2.55,4.9);
  obj('autoBody',paint,0,0,0,1,1,1);obj('autoGlass','glassDark',0,0,0,1,1,1);obj('autoRoof',paint,0,0,0,1,1,1);
  for(const side of [-1,1]){
   obj('cushion',paint,side*.894,-.54,1.02,.19,.13,.24);
   obj('box','charcoal',side*.748,.02,1.23,.028,.49,.084,0,0,side*-.10);
   obj('soft','metal',side*.89,.23,.84,.023,.033,.112);
   for(const dd of [-1.21,1.23]){
    obj('tire','ink',side*.839,dd,.318,1,1,1);
    obj('cyl','charcoal',side*.846,dd,.318,.432,.16,.432,0,0,Math.PI/2);
    obj('cyl','metal',side*.908,dd,.318,.306,.03,.306,0,0,Math.PI/2);
    for(let n=0;n<6;n++){const v=n*Math.PI/3;obj('box','charcoal',side*.927,dd+Math.sin(v)*.088,.318+Math.cos(v)*.088,.014,.123,.038,0,-v);}
   }
   obj('soft','ink',side*.628,-1.958,.707,.33,.112,.098,side*.36);
   obj('soft','metal',side*.624,-1.991,.723,.305,.066,.064,side*.36);
   obj('soft','porcelain',side*.607,-2.014,.73,.24,.018,.029,side*.31);
   obj('soft','ink',side*.59,-1.965,.482,.26,.074,.084,side*.31);
   obj('soft','spine',side*.61,1.89,.759,.28,.087,.044,side*-.17);
  }
  obj('soft','ink',0,-1.992,.558,.95,.161,.052);
  obj('soft','charcoal',0,-1.975,.443,1.31,.052,.090);
  for(let i=0;i<4;i++)obj('box','metal',0,-2.006,.511+.025*i,.68,.006,.012);
  obj('soft','linen',0,-2.013,.618,.35,.074,.012);
 }
};

