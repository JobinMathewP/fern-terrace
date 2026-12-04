"use strict";
FT.house=function(k){
 const {add,box,pole,rand,shade}=k,L=FT.layout, floor=.24, roofY=3.48;
 function leg(x,d,y,h,r=.035,mat='timber'){add('cyl',mat,x,d,y+h/2,r*2,h,r*2)}
 const F=FT.furnishings(k);
 const chair=(x,d,angle=0,y=floor)=>F.chair(x,d,y,angle);
 const couch=(x,d,w,angle=0,y=floor)=>F.seat(x,d,y,w,angle,true);
 const fernPot=(x,d,y,r)=>F.pot(x,d,y,r);
 function frame(x0,d0,x1,d1,y0,y1){const dx=x1-x0,dd=d1-d0,th=.035;for(const y of [y0,y1])box('black',x0-th,d0-th,y-.025,x1+th,d1+th,y+.025);
   for(const t of [0,.5,1]){const x=x0+t*dx,d=d0+t*dd;box('black',x-th,d-th,y0,x+th,d+th,y1)}
   box('glass',x0-.012,d0-.012,y0,x1+.012,d1+.012,y1);
 }
 function wall(x0,d0,x1,d1,mat='white',lo=floor,hi=roofY){box(mat,x0-.068,d0-.068,lo,x1+.068,d1+.068,hi)}
 box('slab',3.02,23.66,0,13.54,38.52,floor);
 for(const [x,d,X,D] of L.walls){const exterior=x===3.05&&X===3.05||x===13.5&&X===13.5||d===23.7&&D===23.7||d===38.45&&D===38.45;
   let mat='white';if(d===23.7&&x>=11)mat='stone';else if(d===31.56&&x===3.05)mat='brick';else if(!exterior)mat='plaster';
   if(x===13.5&&X===13.5){
     const cuts=[[24.55,25.37],[28.86,29.94],[33.47,34.55],[37.31,38.27]].filter(([a,b])=>a>d&&b<D);
     let edge=d;
     for(const [a,b] of cuts){
       wall(x,edge,X,a,mat);wall(x,a,X,b,mat,floor,2.02);wall(x,a,X,b,mat,2.61,roofY);
       frame(x,a,X,b,2.02,2.61);
       for(let j=0;j<5;j++)add('box','ink',x+.015,(a+b)/2,2.04+.12*j,.064,.018,b-a,0,0,.14);
       edge=b;
     }
     wall(x,edge,X,D,mat);
   }else if(mat==='brick'){
     wall(x,d,X,D,'brick',floor,2.89);wall(x,d,X,D,'graphite',2.89,roofY);
   }else wall(x,d,X,D,mat);
   if(x===8.49&&X===8.49&&d<30)box('graphite',x-.08,d-.055,floor,x-.066,D+.054,3.335);
   if(exterior&&x===3.05&&d>23.7&&d<26)box('graphite',3.125,d,.24,3.145,D,3.34);
 }
 for(const [x,d,X,D] of L.windows){const tall=x===3.05&&d===24.03,lo=tall?.265:1.04; if(!tall)wall(x,d,X,D,'white',floor,lo);
   wall(x,d,X,D,'white',2.85,roofY);
   if(tall){
     frame(x,d,x,d+.97,lo,2.84);frame(x+.036,d+.09,x+.036,d+1.06,lo,2.84);
     frame(x,D-1.0,x,D,lo,2.84);frame(x+.036,D-1.11,x+.036,D-.11,lo,2.84);
     box('ink',x-.034,d,.245,x+.036,D,.261);box('ink',x-.034,d,2.82,x+.036,D,2.85);
   }else frame(x,d,X,D,lo,2.84);
   if(!tall){box('timber',x-.084,d-.084,lo-.035,X+.084,D+.084,lo);box('plaster',x-.079,d-.079,2.85,X+.079,D+.079,2.875);}
 }
 // Recessed doors hang open against the return wall so the guided route stays navigable.
 function openDoor(x,d,span,alongDepth) {
   const z=2.50, point=(a,b,h)=>alongDepth?[x+b,d+a,h]:[x+a,d+b,h];
   const piece=(m,a,b,h,A,B,H)=>box(m,...point(a,b,h),...point(A,B,H));
   piece('timber',0,-.08,.24,.042,.08,z);piece('timber',span-.042,-.08,.24,span,.08,z);
   piece('woodedge',0,-.083,z-.05,span,.083,z);
   // Adjacent wall ends extend into the opening. Recess the lintel finish
   // slightly so the two surfaces meet cleanly on either side of the jamb.
   piece('plaster',.064,-.0665,z,span-.064,.0665,roofY);
   if((alongDepth&&x>11)||!alongDepth){
     // The short service rooms and compact suites have retracted sliding doors.
     piece('woodedge',span-.085,-.021,.265,span-.042,.021,z-.067);
     piece('brass',span-.08,-.024,1.13,span-.051,-.021,1.25);
     return;
   }
   if(alongDepth&&x===8.49){
     // The bedroom leaf opens back against its wall, clear of the corridor and bed.
     piece('woodedge',.055-span,.091,.26,.042,.131,z-.073);
     pole('brass',point(.18-span,.137,1.21),point(.30-span,.137,1.21),.012);
     return;
   }
   piece('woodedge',.045,.055,.26,.085,span-.03,z-.073);
   pole('brass',point(.085,span-.17,1.21),point(.14,span-.17,1.21),.013);
   pole('brass',point(.14,span-.17,1.21),point(.14,span-.27,1.21),.012);
 }
 for(const [x,d,w] of [[8.49,28.17,.95],[8.49,31.50,.94],[11.65,29.48,.78],[11.65,34.02,.77],[11.26,35.40,.77],[11.26,36.80,.74],[11.1,24.19,.79]])openDoor(x,d,w,true);
 for(const [x,d,w] of [[7.75,34.89,.85],[4.03,33.89,.87],[4.04,36.18,.88]])openDoor(x,d,w,false);
 // Sliding glass stacked to one side creates a real opening onto the verandah.
 frame(3.34,23.7,4.48,23.7,.27,2.98);frame(3.47,23.74,4.61,23.74,.27,2.98);
 frame(7.26,23.7,8.36,23.7,.27,2.98);wall(3.33,23.7,8.36,23.7,'white',2.99,roofY);
 // Covered garden passage at the right edge of the open kitchen court.
 box('ink',5.27,34.14,1.17,7.00,34.21,1.21);box('woodedge',5.27,34.13,2.60,7.41,34.23,2.70);
 for(const x of [5.31,6.13,6.97])box('ink',x,34.15,1.19,x+.025,34.20,2.64);
 for(const h of [1.47,1.77,2.08,2.38])box('ink',5.30,34.15,h,7.00,34.20,h+.018);
 box('glass',5.30,34.172,1.19,6.99,34.19,2.63);
 wall(5.27,34.18,7.39,34.18,'plaster',2.69,roofY);
 // Timber outlines the opening from dining into the kitchen.
 box('woodedge',5.97,31.46,2.81,8.46,31.65,2.94);
 box('plaster',5.97,31.50,2.94,8.46,31.64,3.35);
 wall(9.65,23.7,10.77,23.7,'white',2.65,roofY);
 box('timber',9.67,23.71,floor,10.77,23.80,2.65);
 for(let x=9.72;x<10.75;x+=.099)box('woodedge',x,23.701,.28,x+.008,23.711,2.61);
 box('black',9.85,23.64,.98,9.875,23.71,1.42);
 // Main flat slab, plus the visually lower fascia and teak soffit on the front-left corner.
 for(const [mat,x,d,X,D,y,Y] of [['white',2.94,23.55,13.64,38.56,3.34,3.45],['fascia',2.91,23.43,13.66,38.60,3.45,3.62],['slab',3.01,23.55,13.54,38.49,3.62,3.655]]){
   box(mat,x,d,y,X,34.32,Y);box(mat,x,34.32,y,5.35,D,Y);box(mat,6.66,34.32,y,X,D,Y);
 }
 box('fascia',2.75,20.42,3.075,9.48,24.18,3.32);box('timber',2.80,20.47,3.035,9.44,24.15,3.08);
 box('fascia',9.43,22.50,3.13,13.78,24.2,3.42);box('timber',9.45,22.55,3.085,13.75,24.1,3.14);
 for(const x of [3.99,4.21])box('timber',x,21.04,.22,x+.112,21.17,3.06);
 box('slab',2.91,20.75,.045,9.46,23.76,floor);box('slab',8.7,22.15,.04,13.56,23.75,floor);box('slab',8.6,21.81,.03,13.55,22.17,.145);
 box('stone',11.55,22.82,.24,13.50,23.68,3.14);
 // Recessed front door in a teak-lined reveal, with a broad garden step.
 box('timber',9.1,23.49,.25,11.18,23.63,2.97);
 box('woodedge',9.65,23.42,.25,10.8,23.49,2.77);
 box('timber',9.71,23.396,.26,10.73,23.42,2.70);
 for(let x=9.77;x<10.73;x+=.073)box('woodedge',x,23.390,.27,x+.005,23.397,2.68);
 pole('ink',[10.55,23.365,1.02],[10.55,23.365,1.56],.017);
 for(let x=9.12;x<9.63;x+=.048)box('woodedge',x,23.47,.26,x+.016,23.50,2.95);
 box('slab',8.44,21.49,.025,13.52,21.84,.09);
 for(const x of [10.46,13.34]){box('black',x,22.80,1.77,x+.095,22.85,2.02);box('glow',x+.02,22.779,1.78,x+.075,22.808,1.82)}
 for(let x=3.3;x<=9;x+=.31)box('woodedge',x,20.51,3.026,x+.014,24.1,3.04);
 for(const x of [4.24,6.12,7.98])add('cyl','glow',x,21.32,3.024,.085,.015,.085);
 couch(3.69,22.18,2.26,Math.PI/2,.24);fernPot(8.50,23.13,.24,.34);fernPot(12.27,22.36,.14,.39);
 // Open terrace: timber shade, safety rail, furniture, grill and a short cluster of trailing ferns.
 const [rx,rd,rX,rD]=L.roof,H=3.655;
 box('slab',rx,rd,H-.04,rX,rD,H+.02);
 function railing(x,d,X,D,base=H){const len=Math.hypot(X-x,D-d),n=Math.ceil(len/1.05);
   for(let i=0;i<=n;i++){let t=i/n;pole('black',[x+(X-x)*t,d+(D-d)*t,base],[x+(X-x)*t,d+(D-d)*t,base+1.02],.024)}
   for(const h of [.35,.68,1.04])pole('black',[x,d,base+h],[X,D,base+h],h>1?.026:.011);
 }
 railing(rx,rd,rX,rd);railing(rx,rd,rx,rD);railing(rX,rd,rX,rD);railing(rx,rD,11.62,rD);railing(12.86,rD,rX,rD);
 // Rail the rest of the roof and route to the stair landing.
 railing(3.16,24.18,3.16,38.32);railing(3.16,38.32,13.43,38.32);railing(13.4,24.1,13.4,31.8);railing(13.4,33.12,13.4,38.3);
 railing(5.34,34.31,6.68,34.31);railing(5.34,34.31,5.34,38.31);railing(6.68,34.31,6.68,38.31);
 const [px,pd,pX,pD]=L.pergola;
 for(const x of [px,pX])for(const d of [pd,pD])box('woodedge',x-.045,d-.045,H,x+.045,d+.045,H+2.18);
 for(const x of [px,pX])box('timber',x-.07,pd-.17,H+2.13,x+.07,pD+.17,H+2.28);
 for(let d=pd-.08;d<pD+.12;d+=.23)box('timber',px-.13,d,H+2.27,pX+.13,d+.045,H+2.32);
 box('timber',10.02,24.4,H+.71,11.45,25.32,H+.80,true);
 for(const x of [10.12,11.33])for(const d of [24.52,25.19])leg(x,d,H,.73,.047);
 for(const x of [10.34,11.08]){chair(x,24.10,Math.PI,H);chair(x,25.58,0,H)}
 couch(9.27,27.03,1.28,Math.PI/2,H,'linen');box('graphite',12.1,25.75,H,12.91,26.94,H+.82);
 box('metal',12.04,25.70,H+.82,12.96,26.98,H+.88);add('soft','metal',12.50,26.57,H+1.02,.72,.34,.65);
 for(let i=0;i<3;i++)add('ball','black',12.20+i*.26,26.956,H+.65,.068,.068,.042);
 for(const x of [12.21,12.79])pole('metal',[x,26.84,H+1.01],[x,26.95,H+.99],.017);
 pole('woodedge',[12.19,26.95,H+.99],[12.81,26.95,H+.99],.023);
 for(let i=0;i<9;i++)box('ink',12.24+i*.061,26.87,H+.928,12.264+i*.061,26.886,H+.954);
 for(const x of [12.17,12.52]){box('metal',x,26.942,H+.12,x+.32,26.96,H+.71,true);pole('metal',[x+.075,26.98,H+.58],[x+.24,26.98,H+.58],.012);}
 box('soil',10.34,22.76,H,12.96,23.04,H+.25);
 for(let i=0;i<66;i++){const x=10.34+rand()*2.6,length=.35+rand()*.72;add('hangingLeaf','bougainLeaf',x,22.43-rand()*.10,H+.25,.79+rand()*.39,length,.78+rand()*.43,rand()*6.28);}
 for(let i=0;i<28;i++){
   const x=10.30+i*.10,d=22.48+.048*Math.sin(i*.79),h=.40+.63*(.5+.5*Math.sin(i*.85))+.11*Math.cos(i*2.2);
   add('spray','trailingFig',x,d,H+.20-h*.42,.31+.13*Math.sin(i),h,.52,i*.51,.08,.13*Math.cos(i));
 }
 // Outdoor stairs from the rear, with a continuous handrail.
 for(let i=0;i<21;i++){const d=38.65-i*.282;box('slab',13.55,d,0,14.64,d+.29,.173*(i+1))}
 pole('black',[14.59,38.94,1.04],[14.59,32.93,4.58],.035);
 for(let i=0;i<=20;i+=4)leg(14.59,38.83-i*.282,.173*(i+1),.95,.024,'black');
 box('slab',13.2,32.20,3.49,14.65,33.05,3.66);
 FT.interiors(k,F,bed,bath);
 FT.bathFinishes(k);
 function fixtureDetails(x0,d0,x1,d1,wet){
  const bx=x0+.49,edge=d1-.12,sx=x1-.39;
  for(let i=0;i<4;i++){const a=i*2.399;add('spray','cutFlowers',bx+.288,d1-.268,1.119,.098,.22,.11,a,.18,Math.sin(a)*.22);}
  if(wet)for(let j=0;j<3;j++)add('spray','trailingFig',sx+.21,edge-.111,1.329-j*.035,.145,.27,.081,j*.5,.21);
  F.jar(bx-.30,d1-.30,.968,.026,.115,'olive');
  k.place('herb',bx+.31,d1-.265,.969,.108,1);
  box('woodedge',x0+.10,d1-.68,.59,x0+.77,d1-.66,.612);
  for(let i=0;i<4;i++)box('charcoal',x0+.15+i*.14,d1-.66,.52,x0+.155+i*.14,d1-.65,.89);
  if(wet){
    box('charcoal',sx-.27,edge-.051,1.38,sx+.24,edge-.01,1.69);
    box('timber',sx-.28,edge-.094,1.37,sx+.25,edge,1.408);
    for(let i=0;i<3;i++)F.jar(sx-.18+i*.13,edge-.074,1.411,.032,.118,i%2?'cream':'olive');
    pole('brass',[x1-.13,d0+.85,1.38],[x1-.13,d0+1.27,1.38],.014);
    add('curtain','linen',x1-.141,d0+1.06,1.14,.33,.46,.022,Math.PI/2);
   }
   FT.reflections.push({x:bx,d:d1-.142,y:1.615,w:.63,h:.79,angle:0});
 }
 function bed(x,d,linen){const w=1.58,l=2.05;
   shade(x,d,.264,2.43,2.94);box('rug',x-1.19,d-1.20,.246,x+1.19,d+1.39,.263);
   for(const offset of [-1.14,-1.105,1.105,1.14])
    box('velvet',x+offset-.003,d-1.20,.263,x+offset+.003,d+1.39,.265);
   for(let i=0;i<94;i++){
    const xx=x-1.17+i*.0251;
    pole('rug',[xx,d+1.386,.253],[xx+.006*Math.sin(i*3.2),d+1.432+.006*Math.cos(i*2.1),.247],.0024);
   }
   box('timber',x-w/2+.065,d-l/2+.06,.28,x+w/2-.065,d+l/2-.07,.53,true);
   box('cream',x-w/2,d-l/2,.52,x+w/2,d+l/2,.74,true);
   add('quilt','linen',x,d,.74,1,1,1);
   add('runner',linen==='slate'?'bedBlue':linen,x,d,.761,1,1,1);
   box('timber',x-w/2-.30,d-l/2-.095,.27,x+w/2+.30,d-l/2,1.47,true);
   for(let hx=x-1.02;hx<x+1.01;hx+=.09)box('woodedge',hx,d-l/2,.48,hx+.019,d-l/2+.013,1.44);
   for(const side of [-1,1]){
    add('bedPillow','linen',x+side*.386,d-.78,.949,.764,.268,.563,side*.06,-.68,side*.027);
    add('bedPillow',linen==='slate'?'bedBlue':linen,x+side*.344,d-.555,.865,.486,.194,.386,-side*.11,-.53,side*.042);
    const sx=x+side*1.04;
    box('woodedge',sx-.139,d-.962,.264,sx+.139,d-.674,.341);
    box('timber',sx-.18,d-.99,.34,sx+.18,d-.65,.655);
    box('timber',sx-.185,d-.994,.655,sx+.185,d-.644,.679,true);
    box('woodedge',sx-.165,d-.652,.375,sx+.165,d-.638,.625,true);
    pole('brass',[sx-.047,d-.628,.592],[sx+.047,d-.628,.592],.0055);
    leg(sx,d-.87,.679,.105,.037,'black');leg(sx,d-.87,.777,.157,.008,'brass');
    add('shadeLinen','glow',sx,d-.87,.838,.225,.186,.225);
   }
 }
 function bath(x0,d0,x1,d1,finish,shower){
   fixtureDetails(x0,d0,x1,d1,shower);
   const bx=x0+.49,bd=d1-.39;
   box('tile',x0+.025,d0+.035,.245,x1-.035,d1-.03,.269);
   box(finish,x0+.075,d1-.093,.27,x1-.075,d1-.07,3.31);
   box(finish,x1-.095,d0+.08,.27,x1-.07,d1-.08,2.005);
   box(finish,x1-.095,d0+.08,2.63,x1-.07,d1-.08,3.31);
   // A folded towel and botanical print give the opposite wall detail in the mirror.
   F.wallArt(bx+.13,d0+.105,1.85,.295,.405,Math.PI,1);
   box('woodedge',bx-.35,d0+.112,1.12,bx+.10,d0+.18,1.153);
   add('curtain','linen',bx-.09,d0+.194,.984,.266,.31,.035);
   box('timber',bx-.33,bd-.20,.49,bx+.34,bd+.26,.92);box('tile',bx-.36,bd-.23,.92,bx+.37,bd+.28,.965);
   add('washbasin','porcelain',bx,bd,.966,.554,.128,.364);add('cyl','metal',bx,bd,.990,.038,.002,.038);
   pole('metal',[bx+.18,bd+.17,.97],[bx+.18,bd+.17,1.20],.015);pole('metal',[bx+.18,bd+.17,1.20],[bx+.13,bd+.043,1.20],.014);
   box('black',bx-.34,d1-.127,1.19,bx+.34,d1-.094,2.04);box('mirror',bx-.32,d1-.136,1.21,bx+.32,d1-.129,2.02);
   for(const xx of [bx-.338,bx+.325])box('lantern',xx,d1-.123,1.205,xx+.013,d1-.100,2.022);
   box('lantern',bx-.335,d1-.121,2.023,bx+.34,d1-.097,2.034);
   for(const yy of [.64,.811])box('woodedge',bx-.303,bd-.209,yy,bx+.315,bd-.201,yy+.008);
   pole('brass',[bx-.20,bd-.224,.853],[bx+.20,bd-.224,.853],.008);
   if(shower){
    const sx=x1-.39,sd=d1-.19;
    box('glass',x1-.85,d1-1.04,.27,x1-.83,d1-.11,2.18);pole('metal',[x1-.84,d1-.99,2.19],[x1-.84,d1-.11,2.19],.01);
    pole('metal',[sx,sd,1.25],[sx,sd,2.31],.018);pole('metal',[sx,sd,2.31],[sx,sd-.23,2.31],.018);
    add('cyl','metal',sx,sd-.23,2.27,.19,.045,.19);add('ball','metal',sx,sd,1.24,.12,.10,.10);
    box('black',sx-.18,sd-.13,.272,sx+.18,sd-.09,.278);
   }
 }
};
// Fittings are placed in the same metre coordinates as the shower, basin and clerestory.
FT.bathFinishes=function(k){
 const {add,box,pole,place,geom,T}=k;
 FT.vanityLights=[];
 // The pan and its lid meet the service wall along a flat back. Each section
 // has a rounded nose, with a deeper undercut towards the bottom of the bowl.
 const contour=new T.CatmullRomCurve3([[0,-.76],[-.32,-.97],[-.65,-1],[-.89,-.76],[-1,0],
  [-.89,.76],[-.65,1],[-.32,.97],[0,.76],[0,.40],[0,-.40]].map(([x,z])=>new T.Vector3(x,0,z)),true);
 const oval=contour.getPoints(64).slice(0,-1);
 function porcelainForm(sections){
  const points=[],indices=[],N=oval.length;
  for(const [height,length,width] of sections)for(const v of oval)
   points.push(v.x*length,height,v.z*width);
  for(let j=0;j<sections.length-1;j++)for(let i=0;i<N;i++){
   const a=j*N+i,b=j*N+(i+1)%N;indices.push(a,b,b+N,a,b+N,a+N);
  }
  const last=(sections.length-1)*N;
  for(const [layer,up] of [[0,false],[last,true]]){
   const center=points.length/3;
   points.push(-sections[up?sections.length-1:0][1]*.47,sections[up?sections.length-1:0][0],0);
   for(let i=0;i<N;i++){
    const a=layer+i,b=layer+(i+1)%N;indices.push(center,up?a:b,up?b:a);
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
 }
 geom.wallBowl=porcelainForm([[.135,.154,.105],[.142,.231,.120],[.170,.312,.127],
  [.234,.394,.143],[.315,.490,.163],[.373,.525,.178],[.395,.538,.182],[.402,.535,.182]]);
 geom.wcSeat=porcelainForm([[.405,.523,.175],[.413,.526,.177],[.420,.520,.174]]);
 geom.wcLid=porcelainForm([[.422,.527,.177],[.429,.534,.181],[.442,.527,.179],
  [.448,.482,.165],[.451,.368,.131]]);
 const rooms=[
  {name:'main',x:11.26,d:36.60,X:13.50,D:38.45},
  {name:'pale',x:11.65,d:27.90,X:13.50,D:30.36},
  {name:'reeded',x:11.65,d:32.49,X:13.50,D:34.89},
  {name:'powder',x:11.10,d:23.70,X:13.50,D:25.92}
 ];
 FT.bathZones=rooms;
 function wallLight(x,d,room){
  add('soft','brass',x,d-.019,1.73,.076,.280,.031);
  pole('brass',[x,d-.028,1.73],[x,d-.112,1.73],.013);
  add('cyl','lantern',x,d-.110,1.77,.069,.247,.069);
  for(const h of [1.638,1.901])add('cyl','brass',x,d-.110,h,.079,.018,.079);
  FT.vanityLights.push([x,d-.205,1.77,8,0xffcd91,[room.x,room.d,room.X,room.D]]);
 }
 function handShower(x,d){
  const slide=x-.193, hook=1.73;
  for(const h of [1.10,1.88])pole('metal',[slide,d+.034,h],[slide,d-.027,h],.013);
  pole('metal',[slide,d-.027,1.085],[slide,d-.027,1.897],.010);
  pole('metal',[slide,d-.027,hook],[slide+.047,d-.071,hook+.010],.018);
  const tip=[slide+.077,d-.102,hook+.111];
  pole('metal',[slide+.039,d-.059,hook-.057],tip,.013);
  add('soft','pearl',tip[0],tip[1],tip[2],.067,.089,.039,.15,-.30);
  // Flexible hose from the separate hand shower to the mixer outlet.
  const start=[slide+.039,d-.059,hook-.057],end=[x-.037,d-.056,1.215];
  let previous=start;
  for(let i=1;i<=18;i++){
   const t=i/18;
   const p=[start[0]*(1-t)+end[0]*t, d-.058-.039*Math.sin(Math.PI*t),
            start[2]*(1-t)+end[2]*t-.68*Math.sin(Math.PI*t)];
   pole('metal',previous,p,.0058);previous=p;
  }
 }
 for(const room of rooms){
  const {name,x,d,X,D}=room,basin=x+.49,back=D-.093;
  const tapD=D-.39;
  const mount=X-.093,axis=d+(name==='powder'?.86:.77);
  add('wallBowl','porcelain',mount,axis,.268,1,1,1);
  add('wcSeat','pearl',mount,axis,.268,1,1,1);
  add('wcLid','porcelain',mount,axis,.268,1,1,1);
  add('soft','metal',mount-.011,axis,1.16,.017,.137,.226);
  for(const [offset,width] of [[-.046,.104],[.059,.079]])
   add('soft','pearl',mount-.022,axis+offset,1.169,.007,.070,width);
  // Polished soap dispenser with a pump and a shallow stone tray.
  const soapX=basin-.283,soapD=D-.162;
  add('soft','tile',soapX,soapD,.979,.118,.021,.080);
  add('vessel','olive',soapX,soapD,.990,.066,.121,.066);
  add('cyl','brass',soapX,soapD,1.128,.024,.043,.024);
  pole('ink',[soapX,soapD,1.151],[soapX+.030,soapD-.013,1.151],.006);
  if(name!=='powder'){
   const sx=X-.39,sd=D-.19;
   handShower(sx,sd-.040);
   // Give the small niche a visible lip and one trailing plant beside the bottles.
   add('vessel','ceramic',sx+.168,D-.276,1.407,.099,.087,.094);
   for(let i=0;i<6;i++){
    const a=i*2.399;
    add('spray','trailingFig',sx+.165+.036*Math.cos(a),D-.288,1.406-i*.041,
        .143+i*.004,.198,.061,a*.27,.16,Math.sin(a)*.29);
   }
  }
  if(name==='pale'){
   // Large, lightly jointed limestone panels and graphite vanity fronts.
   for(const h of [.91,1.55,2.19,2.83]){
    box('bathSmoke',x+.080,back-.0012,h,X-.078,back+.0003,h+.002);
    if(h<2)box('bathSmoke',X-.096,d+.085,h,X-.094,D-.085,h+.002);
   }
   for(const xx of [basin-.158,basin+.158]){
    add('soft','charcoal',xx,tapD-.222,.698,.305,.406,.018);
    add('ball','brass',xx+(xx<basin?.113:-.113),tapD-.244,.811,.022,.022,.023);
   }
   box('woodedge',basin-.356,tapD-.237,.935,basin+.363,tapD+.273,.962);
  }else{
   // Round the four bends of the bronze mirror rim as a continuous bent section.
   const mid=1.615,rx=.337,ry=.420,rad=name==='reeded'?.069:.023;
   const points=[];
   for(const [u,v,angle] of [[rx-rad,ry-rad,0],[-rx+rad,ry-rad,Math.PI/2],[-rx+rad,-ry+rad,Math.PI],[rx-rad,-ry+rad,Math.PI*1.5]]){
    for(let i=0;i<=7;i++){
     const a=angle+Math.PI*.5*i/7;
     points.push([basin+u+rad*Math.cos(a),D-.149,mid+v+rad*Math.sin(a)]);
    }
   }
   for(let i=0;i<points.length;i++)pole('brass',points[i],points[(i+1)%points.length],.010);
   wallLight(basin+.426,back,room);
   if(name==='main')wallLight(basin-.408,back,room);
  }
  if(name==='reeded'){
   // A recessed dark fluted shower wall surrounds the existing open bottle niche.
   box('graphite',X-.835,back-.022,.273,X-.101,back-.002,3.308);
   for(let i=0;i<30;i++){
    const xx=X-.825+i*.0243;
    const gap=xx>X-.675&&xx<X-.135;
    box('charcoal',xx,back-.034,.276,xx+.009,back-.021,gap?1.37:3.307);
    if(gap)box('charcoal',xx,back-.034,1.7,xx+.009,back-.021,3.307);
   }
  }
  // A living plant on each vanity, tucked away from the tap and mirror.
  const vx=basin+.267,vd=D-.160;
  add('vessel',name==='pale'?'straw':'ceramic',vx,vd,.966,.118,.123,.100);
  place('fern',vx,vd,1.078,name==='powder'?.20:.225,.7,.83,.84);
  if(name==='pale')for(let i=0;i<3;i++){
   const a=.86+i*2.12;
   pole('olive',[vx,vd,1.085],[vx+.036*Math.cos(a),vd+.032*Math.sin(a),1.34+i*.025],.003);
   add('spray','roseSpray',vx+.036*Math.cos(a),vd+.032*Math.sin(a),1.35+i*.025,.093,.104,.072,a,.22);
  }
 }
};
