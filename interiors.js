"use strict";
FT.interiors=function(k,F,bed,bath){
 const {add,box,pole,place,shade}=k, lo=.24, ceiling=3.34;
 const {seat,chair,table,pot,lamp,wallArt,spread,books,jar,clothRail}=F;
 function pendant(x,d,h,r=.33,kind='shade'){
   pole('ink',[x,d,ceiling],[x,d,h+.20],.007);
   add('cyl','brass',x,d,h+.20,.065,.11,.065);add(kind,'straw',x,d,h-.075,r,.27,r);
   add('ball','glow',x,d,h-.03,r*.52,.072,r*.52);
 }
 function groundedBox(mat,x,d,w,l,h){box(mat,x,d,lo,x+w,d+l,lo+h,true)}
 function floatingShelf(x,d,y,w,l=.26){box('woodedge',x,d,y,x+w,d+l,y+.037,true)}
 function archMirror(x,d,y,w,h){
   add('soft','brass',x,d,y,w+.041,h+.041,.032);add('soft','mirror',x,d-.019,y,w,h,.023);FT.reflections.push({x,d:d-.033,y,w:w-.02,h:h-.025,angle:0});
 }
 function downlight(x,d){add('cyl','brass',x,d,ceiling-.006,.078,.017,.078);add('cyl','glow',x,d,ceiling-.016,.049,.008,.049)}
 function sideCurtain(x,d,w,h){add('curtain','linen',x,d,.27+h/2,w,h,.18,Math.PI/2);}
 function faucet(x,d,y){const pts=[[x,d,y],[x,d,y+.18],[x,d-.012,y+.22],[x,d-.05,y+.25],[x,d-.10,y+.255],[x,d-.15,y+.239],[x,d-.166,y+.18]];
   for(let i=1;i<pts.length;i++)pole('metal',pts[i-1],pts[i],.014);}
 function cup(x,d,y){add('jar','porcelain',x,d,y,.071,.077,.071);add('cyl','spine',x,d,y+.078,.055,.004,.055);add('ring','porcelain',x+.042,d,y+.039,.045,.08,.05,0,Math.PI/2)}
 function fan(x,d){
   pole('charcoal',[x,d,3.34],[x,d,3.13],.012);add('cyl','charcoal',x,d,3.10,.19,.10,.19);
   for(let i=0;i<3;i++){const a=i*2*Math.PI/3;add('cushion','woodedge',x+Math.sin(a)*.39,d-Math.cos(a)*.39,3.085,.128,.026,.69,a,.07);}
 }
 // The front slider, living sofa, brick dining wall and kitchen are visible on one axis.
 box('rug',4.01,24.86,.247,7.27,27.70,.262);
 seat(6.87,26.13,lo,2.73,-Math.PI/2);
 box('woodedge',4.81,25.88,.607,6.06,26.60,.682,true);
 for(const x of [4.86,5.94])for(const d of [25.94,26.45])box('woodedge',x,d,lo,x+.080,d+.087,.61);
 place('bowl',5.10,26.20,.683,.098,-.4);
 books(5.78,26.03,.685);place('vase',5.58,26.36,.684,.220,1.7);
 place('fern',5.58,26.36,.858,.318,.62);
 add('throw','linen',6.33,24.93,.785,1.14,1.1,1.01,0);
 for(let j=0;j<34;j++){
   const x=5.97+j*.023;
   pole('linen',[x,24.56,.327],[x+.008*Math.sin(j),24.548,.291+.012*Math.cos(j)],.0025);
 }
 place('readingChair',2.01,26.89,.117,.82,.85);place('sideTable',7.12,27.80,lo,.48,.14);lamp(7.12,27.80,.72,.34);
 // Low chaise and loose back pillows give the main sofa the depth of the selected interior.
 add('soft','sofa',6.34,25.10,.467,.91,.29,.88);add('cushion','sofa',6.32,25.10,.668,.94,.20,.87);
 add('bedPillow','velvet',6.85,26.82,1.01,.50,.21,.53,Math.PI/2,-1.02,.14);
 add('bedPillow','linen',6.78,26.33,.91,.46,.18,.47,Math.PI/2,-.89,-.18);
 pot(3.57,24.55,lo,.38);pot(7.98,27.98,lo,.31,'herb');
 box('graphite',7.49,24.81,.24,7.57,27.90,3.33);
 wallArt(7.465,26.98,1.89,.84,1.06,-Math.PI/2,2);
 box('timber',7.22,25.39,2.17,7.50,26.06,2.205,true);pot(7.33,25.71,2.205,.109,'herb');
 sideCurtain(3.19,24.28,.48,2.75);sideCurtain(3.19,30.23,.61,2.75);
 pole('ink',[3.19,24.03,3.08],[3.19,30.52,3.08],.015);fan(5.42,26.19);
 // A TV nook off the entrance, distinct from the garden-facing sofa.
 seat(9.74,25.38,lo,1.64);box('woodedge',8.96,23.82,.58,9.96,24.09,.635,true);
 for(let i=0;i<15;i++)box('timber',8.975+i*.065,23.771,.638,9.008+i*.065,23.816,2.02);
 box('ink',8.98,23.819,1.05,9.95,23.847,1.61);box('glassDark',8.991,23.848,1.063,9.939,23.852,1.595);
 books(9.11,23.97,.635);add('soft','charcoal',9.65,24.01,.657,.046,.019,.12);
 box('rug',8.96,24.32,.247,10.68,25.16,.263);place('sideTable',10.79,25.40,lo,.39,.3);lamp(10.79,25.4,.63,.27);
 wallArt(9.39,25.826,1.92,.42,.56,0,0);
 wallArt(9.99,25.826,1.92,.42,.56,0,2);
 add('throw','linen',9.26,25.13,.72,.77,.78,.80);
 add('cyl','woodedge',9.79,24.62,.598,.65,.052,.65);
 for(let i=0;i<3;i++){
   const a=i*2.094;
   pole('woodedge',[9.79+.21*Math.cos(a),24.62+.21*Math.sin(a),.27],
                  [9.79+.15*Math.cos(a),24.62+.15*Math.sin(a),.577],.025);
 }
 box('spine',9.56,24.51,.625,9.78,24.67,.650);
 box('linen',9.57,24.52,.650,9.77,24.66,.657);
 add('pot','ceramic',9.90,24.62,.707,.14,.164,.14);
 for(let i=0;i<3;i++)add('spray','cutFlowers',9.90,24.62,.84,.17,.29,.17,i*2.094);
 // The dining screen is a short brick return, open on its right to the kitchen.
 table(4.99,29.77,lo,2.02,.91,.755);
 for(const dx of [-.68,0,.68]){chair(4.99+dx,29.04,lo,Math.PI,true);chair(4.99+dx,30.48,lo,0,true);}
 for(const x of [4.40,5.56])for(const d of [29.53,30.01])spread(x,d,1.002);
 place('vase',4.99,29.78,1.002,.267,1);
 for(let i=0;i<6;i++){const a=i*2.399,xx=4.99+.087*Math.cos(a),dd=29.78+.097*Math.sin(a);
   pole('olive',[4.99,29.78,1.23],[xx,dd,1.44],.002);
   add('spray','cutFlowers',xx,dd,1.44+(i%3)*.028,.244,.39,.34,a,.10,(i-3)*.12);
 }
 pole('ink',[4.99,29.79,3.34],[4.99,29.79,2.36],.006);
 add('ball','lantern',4.99,29.79,2.18,.69,.346,.69);
 for(let i=-5;i<=5;i++){
   const h=i*.028,r=.345*Math.sqrt(1-(h/.173)**2);
   add('ring','straw',4.99,29.79,2.18+h,r*1.97,.012,r*1.97);
 }
 pot(3.57,31.10,lo,.41);place('fern',3.59,31.09,.77,.69,-.34);
 // Solid grey perimeter counters, a walnut breakfast ledge and actual appliance fronts.
 const counterY=1.17;
 function cabinet(x,d,X,D,frontAxis='z'){
   box('ink',x+.04,d+.05,lo,X-.04,D-.03,lo+.09);
   box('graphite',x,d,lo+.09,X,D,counterY-.047,true);
   box('concrete',x-.012,d-.024,counterY-.047,X+.014,D+.012,counterY,true);
   const span=frontAxis==='z'?X-x:D-d,n=Math.max(1,Math.round(span/.55));
   for(let i=0;i<n;i++){
     if(frontAxis==='z'){const a=x+i*span/n;
       box('charcoal',a+.01,d-.015,.36,a+span/n-.008,d,1.103,true);
       pole('brass',[a+.10,d-.026,1.031],[a+span/n-.095,d-.026,1.031],.007);}
     else{const a=d+i*span/n;
       box('charcoal',X,a+.011,.36,X+.016,a+span/n-.009,1.105,true);
       pole('brass',[X+.024,a+.09,1.032],[X+.024,a+span/n-.09,1.032],.007);}
   }
 }
 cabinet(3.18,32.02,3.83,33.79,'x');cabinet(5.34,33.50,7.40,34.12);
 box('metal',5.60,33.61,counterY,6.30,34.02,counterY+.012,true);
 box('ink',5.66,33.66,counterY+.011,6.24,33.97,counterY+.022,true);faucet(6.30,34.02,counterY+.02);
 box('ink',3.23,32.66,counterY,3.77,33.44,counterY+.028,true);
 for(const x of [3.36,3.63])for(const d of [32.84,33.22]){
   add('ring','metal',x,d,counterY+.043,.16,.053,.16);for(const a of [0,Math.PI/2])add('box','ink',x,d,counterY+.052,.14,.01,.012,a);}
 box('charcoal',3.19,32.64,2.03,3.75,33.44,2.12,true);box('charcoal',3.18,32.91,2.11,3.46,33.18,3.31);
 groundedBox('graphite',3.22,31.67,.72,.62,2.07);box('metal',3.938,31.68,.34,3.966,32.28,2.27,true);
 pole('ink',[3.984,32.14,1.21],[3.984,32.14,1.78],.010);
 box('timber',6.55,31.76,1.105,7.53,32.40,1.178,true);groundedBox('charcoal',6.72,31.93,.75,.41,.86);
 for(const x of [6.71,7.24]){for(const sx of [-.11,.11])for(const sd of [-.10,.10])pole('ink',[x+sx*1.17,31.50+sd*1.19,lo],[x+sx,31.50+sd,.89],.013);
   add('cushion','woodedge',x,31.50,.914,.33,.064,.29);}
 box('earth',5.42,34.36,.244,6.40,38.40,.275);
 for(let i=0;i<8;i++){const d=35.94+.31*i;place(i%2?'fern':'bracken',5.61+(i%3)*.17,d,.275,.30+(i%4)*.08,i*1.73);}
 place('sapling',5.88,37.54,.27,2.73,1.6,.56,.69);
 box('charcoal',6.99,33.91,1.19,7.41,34.18,2.68);
 for(const h of [1.67,2.04,2.40]){floatingShelf(6.97,33.67,h,.46,.26);for(let i=0;i<2;i++)jar(7.04+i*.19,33.79,h+.04,.048,.115);}
 place('bowl',7.01,32.07,1.183,.091);pot(5.47,33.95,1.17,.082,'herb');
 pendant(6.78,32.04,2.43,.29);pendant(7.30,32.04,2.43,.29);
 // Back wall of the court catches daylight through the kitchen glazing.
 place('sapling',6.15,36.18,.28,2.03,.56,.68,.75);
 for(let i=0;i<9;i++)place(i%4?'fern':'bracken',5.55+(i%3)*.27,34.57+Math.floor(i/3)*.39,.27,.26+.06*(i%3),i*.81);
 box('woodedge',6.67,33.85,2.39,7.41,34.05,2.426);
 for(let i=0;i<4;i++)jar(6.76+i*.16,33.96,2.426,.039,.106,i%2?'charcoal':'cream');
 // The three bedroom suites use different linen, artwork and storage arrangements.
 k.rotateAssembly(8.65,36.59,-Math.PI/2,()=>{
   bed(8.65,36.59,'velvet');
   box('graphite',7.13,35.475,.24,10.17,35.506,3.33);
   wallArt(8.37,35.515,2.03,.47,.62,Math.PI,0);
   wallArt(8.93,35.515,2.03,.47,.62,Math.PI,2);
 });
 fan(8.72,36.92);
 for(const x of [8.75,10.31])add('curtain','linen',x,38.29,1.61,.36,2.68,.12);
 pole('ink',[8.43,38.29,2.98],[10.61,38.29,2.98],.015);
 pot(10.81,37.97,lo,.21,'herb');
 k.rotateAssembly(9.65,27.02,-Math.PI/2,()=>{
   bed(9.65,27.02,'sofa');
   box('graphite',8.54,25.925,.24,10.80,25.956,3.33);
   wallArt(9.39,25.967,1.97,.41,.56,Math.PI,1);wallArt(9.94,25.967,1.97,.41,.56,Math.PI,2);
 });
 fan(10.13,27.39);bed(10.14,31.56,'slate');
 for(const [x,d,w] of [[8.57,30.44,4.86]])box('graphite',x,d,lo,w+x,d+.032,3.32);
 for(const [x,d,id] of [[10.14,31.56,2]]){
   fan(x,d+.50);wallArt(x-.28,d-.998,2.08,.43,.55,Math.PI,id);wallArt(x+.28,d-.998,2.08,.43,.55,Math.PI,(id+1)%3);
 }
 // Guest joinery sits against the bathroom return, with access to its pocket door at the far end.
 function guestJoinery(d){
   box('charcoal',11.17,d,.26,11.59,d+.73,2.77,true);
   for(let j=0;j<2;j++){
     const a=d+j*.365;
     box('graphite',11.144,a+.006,.29,11.171,a+.36,2.75,true);
     pole('brass',[11.127,a+(j?.076:.29),1.06],[11.127,a+(j?.076:.29),1.43],.008);
   }
   const mid=d+1.123;
   box('woodedge',11.19,d+.755,.96,11.59,d+1.499,1.012,true);
   box('timber',11.245,d+.774,.89,11.57,d+1.483,.959,true);
   add('soft','brass',11.576,mid,1.64,.624,.861,.037,-Math.PI/2);
   add('soft','mirror',11.549,mid,1.64,.59,.828,.022,-Math.PI/2);
   FT.reflections.push({x:11.535,d:mid,y:1.64,w:.576,h:.813,angle:-Math.PI/2});
   box('woodedge',11.292,d+.762,2.14,11.59,d+1.498,2.19);
   box('lantern',11.31,d+.83,2.133,11.327,d+1.423,2.144);
   add('cushion','linen',10.95,mid,.681,.365,.133,.389);
   for(const a of [-.13,.13])for(const b of [-.14,.14])pole('woodedge',[10.95+a,mid+b,lo],[10.95+a*.80,mid+b*.80,.628],.015);
   jar(11.40,mid-.21,1.013,.030,.12);pot(11.44,mid+.23,1.013,.052,'herb');
 }
 guestJoinery(27.947);guestJoinery(32.52);
 for(const [x,d] of [[13.43,26.83],[13.43,31.40]])sideCurtain(x,d,.40,2.62);
 // A walk-in with hanging garments opposite a lit seated counter.
 box('timber',11.46,34.98,.29,13.31,35.29,.40,true);floatingShelf(11.47,34.98,2.30,1.84,.33);clothRail(11.63,35.19,2.20,1.46);
 box('woodedge',13.02,35.43,.961,13.425,36.22,1.012,true);
 add('soft','brass',13.410,35.82,1.65,.75,.91,.031,-Math.PI/2);
 add('soft','mirror',13.387,35.82,1.65,.713,.873,.022,-Math.PI/2);
 FT.reflections.push({x:13.373,d:35.82,y:1.65,w:.70,h:.86,angle:-Math.PI/2});
 box('woodedge',13.185,35.41,2.198,13.43,36.23,2.244);
 box('lantern',13.193,35.58,2.190,13.211,36.08,2.205);
 add('cushion','linen',12.80,35.85,.68,.45,.14,.38);add('cyl','woodedge',12.80,35.85,.46,.20,.37,.20);
 place('basket',11.77,35.16,.40,.21);pot(13.21,36.09,1.014,.085,'herb');
 for(let j=0;j<4;j++){const y=.36+j*.455;
   box('woodedge',11.83,36.22,y,12.80,36.46,y+.036);
   for(let r=0;r<3;r++)add('cushion',r===1?'velvet':'linen',12.20,36.34,y+.061+r*.061,.49,.065,.21);
 }
 bath(11.26,36.60,13.50,38.45,'bathSmoke',true);bath(11.65,27.90,13.5,30.36,'bathPale',true);
 bath(11.65,32.49,13.5,34.89,'bathSmoke',true);bath(11.1,23.7,13.5,25.92,'bathPale',false);
 // En-suite clerestories and naturally lit service shelving.
 function clerestory(x,d,h,w,side=0){
   add('soft','ink',x,d,h,w,.43,.055,side);
   for(let i=0;i<4;i++)add('box','glassFrost',x+Math.sin(side)*.034,d-Math.cos(side)*.034,h-.15+i*.10,w-.079,.072,.014,side);
 }
 
 clerestory(4.20,38.35,2.53,1.32);
 for(let z=0;z<4;z++){
    const y=.56+z*.43;floatingShelf(3.20,35.710,y,1.35,.31);
    box('timber',3.16,33.750,y,3.46,35.790,y+.038,true);
    for(let i=0;i<5;i++)jar(3.31+i*.249,35.810,y+.039,.055+(i%2)*.012,.15+(i+z)%3*.042,['straw','olive','spine','cream'][(i+z)%4]);
    for(let i=0;i<5;i++)jar(3.30,33.960+i*.34,y+.041,.057,.16+(i%2)*.055,i%3?'straw':'graphite');
 }
 place('basket',4.29,35.500,.25,.31);place('basket',3.42,34.930,.25,.25);
 box('concrete',3.850,37.71,1.075,5.120,38.31,1.14,true);
 box('graphite',3.860,37.67,.25,4.490,38.28,1.073,true);
 box('metal',3.880,37.633,.29,4.469,37.675,1.05,true);
 add('cyl','ink',4.180,37.616,.624,.402,.052,.402,0,Math.PI/2);
 add('cyl','glassDark',4.180,37.58,.624,.308,.047,.308,0,Math.PI/2);
 add('cyl','metal',4.030,37.60,.966,.050,.021,.050,0,Math.PI/2);
 box('charcoal',4.220,37.59,.928,4.410,37.623,.982);
 box('woodedge',4.540,37.72,.26,5.110,38.28,1.073,true);
 box('metal',4.590,37.78,1.14,5.060,38.20,1.16,true);box('ink',4.650,37.82,1.16,5.000,38.16,1.17,true);faucet(4.970,38.17,1.165);
 clothRail(3.940,37.94,2.37,1.12);place('basket',4.870,36.81,.25,.39);
 // Sheltered verandah, quiet rear patio and rooftop table settings.
 place('sideTable',4.13,22.95,lo,.40);lamp(4.13,22.95,.644,.30);
 table(4.62,21.96,lo,.71,.52,.34);cup(4.63,21.95,.582);
 box('slab',3.00,38.56,.03,8.01,40.25,.19);
 seat(4.15,39.51,.19,1.56,Math.PI/2,true);
 table(5.99,39.47,.19,1.17,.68,.73);chair(5.24,39.42,.19,-Math.PI/2,true);chair(6.77,39.48,.19,Math.PI/2,true);
 place('bowl',5.99,39.49,.923,.086);cup(6.30,39.61,.923);pot(7.62,39.96,.19,.24);
 box('woodedge',3.05,38.51,2.92,6.73,40.21,2.99);
 box('fascia',3.02,38.51,2.99,6.75,40.23,3.10);
 for(const xx of [3.14,6.64])box('timber',xx,40.08,.19,xx+.078,40.16,2.92);
 pendant(5.99,39.48,2.25,.31);
 const H=3.655;
 // A low backed sofa looks into the planted terrace, beside the open dining pergola.
 seat(10.12,28.86,H,2.19,0,true);
 for(const [x,d] of [[8.82,26.18],[8.83,28.40],[11.19,29.01]]){
   add('vessel','concrete',x,d,H,.57,.53,.57);
   for(let i=0;i<16;i++){const a=i*2.399,h=.28+.055*i;
     pole('bark',[x,d,H+.43],[x+.23*Math.sin(a),d+.22*Math.cos(a),H+.43+h],.007);
     add('spray',i%3?'roseSpray':'trailingFig',x+.24*Math.sin(a),d+.22*Math.cos(a),H+.48+h,.57,.44,.38,a,.12,.41*Math.sin(a));
   }
 }
 
 place('readingChair',8.99,27.47,H,.74,1.22);table(9.88,27.49,H,.61,.51,.38);
 place('vase',9.86,27.48,H+.382,.17);pot(9.05,28.62,H,.28);
 for(const x of [10.32,11.11])spread(x,24.82,H+.807);place('bowl',10.73,24.87,H+.805,.075);
 box('timber',12.18,25.72,H+.11,12.83,26.92,H+.76,true);
 for(let i=0;i<7;i++)box('charcoal',12.04+i*.115,25.89,H+.895,12.085+i*.115,26.24,H+.91);
 pole('metal',[12.17,26.24,H+1.11],[12.79,26.24,H+1.11],.023);
 pot(9.08,26.41,H,.31,'herb');place('basket',11.88,26.94,H,.24);
 for(const [x,d] of [[4.18,24.53],[6.66,28.14],[4.09,30.67],[6.26,34.23],[9.45,36.2],[12.7,37.9],[12.45,29.7],[12.6,34.1],[4.0,37.31],[5.37,36.91]])downlight(x,d);
};

