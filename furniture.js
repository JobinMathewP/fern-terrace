"use strict";
FT.furnishings=function(k){
 const {T,geom,add,box,pole,place,shade}=k;
 function spindle(mat,p,q,r){pole(mat,p,q,r)}
 function sweep(name,path,r=.012){
   geom[name]=new T.TubeGeometry(new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v))),32,r,7,false);
 }
 // Seam geometry and steam-bent chair rails are made at the same scale as their furniture.
 const border=[];for(let i=0;i<=72;i++){
   const a=i*2*Math.PI/72, x=Math.cos(a),z=Math.sin(a);
   border.push([.471*Math.sign(x)*Math.pow(Math.abs(x),.31),-.045,.474*Math.sign(z)*Math.pow(Math.abs(z),.31)]);
 }
 sweep('piping',border,.0055);
 const chairBack=[];
 for(let i=0;i<=26;i++){const a=(i/26-.5)*Math.PI*.93;chairBack.push([.252*Math.sin(a),.76+.027*Math.cos(a),-.225*Math.cos(a)])}
 sweep('chairBow',chairBack,.024);
 function seat(x,d,y,w,yaw=0,outdoor=false){
   const ca=Math.cos(yaw),sa=Math.sin(yaw),co=(dx,dd,h)=>[x+dx*ca-dd*sa,d+dx*sa+dd*ca,y+h];
   function obj(g,m,dx,dd,h,sx,sy,sz,tilt=0,roll=0){add(g,m,...co(dx,dd,h),sx,sy,sz,yaw,tilt,roll)}
   function rail(m,ax,ad,ah,bx,bd,bh,r){spindle(m,co(ax,ad,ah),co(bx,bd,bh),r)}
   const cloth=outdoor?'linen':'sofa', n=Math.max(2,Math.round(w/.85));
   obj('soft','woodedge',0,0,.27,w,.11,.87);
   if(!outdoor)obj('soft',cloth,0,.00,.247,w+.055,.228,.825);
   for(const side of [-1,1])for(const end of [-1,1])rail('woodedge',side*(w*.5-.14),end*.28,.05,side*(w*.5-.17),end*.29,.28,.034);
   for(let i=0;i<n;i++){
    const u=w/n,dx=(i+.5)*u-w/2;
    obj('cushion',cloth,dx,-.025,.433,u-.014,.245,.83);
    obj('piping',cloth,dx,-.025,.434,u-.014,.25,.83);
    obj('cushion',cloth,dx,.327,.722,u+.018,.61,.260,-.16,(i%2-.5)*.032);
   }
   for(const side of [-1,1]){
    if(outdoor){
      rail('timber',side*(w/2+.012),-.41,.03,side*(w/2+.012),-.38,.69,.030);
      rail('timber',side*(w/2+.012),-.40,.69,side*(w/2+.012),.35,.68,.034);
    }else obj('cushion',cloth,side*(w/2-.029),-.028,.54,.205,.44,.88);
    obj('cushion',side<0?'linen':'velvet',side*(w/2-.38),.155,.745,.42,.42,.149,-.22,side*.16);
   }
   shade(x,d,y+.014,Math.abs(ca)*w+Math.abs(sa)*1.4+.65,Math.abs(sa)*w+Math.abs(ca)*1.4+.42);
 }
 function chair(x,d,y,ang=0,cane=false){
   const ca=Math.cos(ang),sa=Math.sin(ang),pt=(xx,dd,h)=>[x+xx*ca-dd*sa,d+xx*sa+dd*ca,y+h];
   for(const a of [-1,1])for(const b of [-1,1])spindle('woodedge',pt(a*.229,b*.225,.015),pt(a*.172,b*.166,.46),.021);
   add('soft','timber',...pt(0,0,.438),.47,.065,.43,ang);
   add('cushion','linen',...pt(0,0,.479),.427,.053,.394,ang);
   if(cane){
     for(const a of [-.208,.208])spindle('woodedge',pt(a,.187,.449),pt(a,.219,.839),.019);
     for(const h of [.527,.825])spindle('woodedge',pt(-.21,.210,h),pt(.21,.210,h),.023);
     add('caneWeb','cane',...pt(0,.208,.678),1,1,1,ang);
     return;
   }
   add('chairBow','woodedge',x,d,y,1,1,1,ang);
   for(let i=-4;i<=4;i++){
     const ax=i*.049,az=.21*Math.sqrt(Math.max(.05,1-(ax/.252)**2));
     spindle('woodedge',pt(ax*.88,az*.9,.455),pt(ax,az,.765),.012);
   }
   for(const sg of [-1,1])spindle('woodedge',pt(sg*.217,.105,.44),pt(sg*.232,.075,.759),.018);
 }
 function table(x,d,y,w,l,h=.76){
   box('timber',x-w/2,d-l/2,y+h-.047,x+w/2,d+l/2,y+h,true);
   box('woodedge',x-w/2+.08,d-l/2+.09,y+h-.12,x+w/2-.08,d+l/2-.09,y+h-.05);
   for(const a of [-1,1])for(const b of [-1,1])spindle('timber',[x+a*(w/2-.072),d+b*(l/2-.08),y+.014],[x+a*(w/2-.11),d+b*(l/2-.12),y+h-.064],.029);
 }
 function pot(x,d,y,r=.24,name='plant'){place(name,x,d,y,r*3.1,(x*2+d)%6.2)}
 function lamp(x,d,y,size=.32){
   add('vessel','ceramic',x,d,y,size*.66,size*.72,size*.66);
   spindle('brass',[x,d,y+size*.5],[x,d,y+size*.96],.012);
   add('shadeLinen','lantern',x,d,y+size*.88,size,.64*size,size);
   for(let i=0;i<52;i++){const a=i*2*Math.PI/52,dx=Math.cos(a),dd=Math.sin(a);
     spindle('straw',[x+.487*size*dx,d+.487*size*dd,y+.89*size],[x+.349*size*dx,d+.349*size*dd,y+size*1.51],.0033);
   }
 }
 function wallArt(x,d,y,w,h,side=0,design=0){
   // Print plane normal is +Z; turn at side walls to face the centre of the room.
   add('soft','spine',x,d,y,w+.046,h+.046,.033,side);
   add('panel','print'+design,x+Math.sin(side)*.023,d-Math.cos(side)*.023,y,w,h,1,side);
 }
 function spread(x,d,y,angle=0){
   add('plate','porcelain',x,d,y,.229,.024,.229);
   add('cyl','linen',x,d,y+.028,.138,.018,.138);
   add('jar','porcelain',x+.124,d+.13,y,.053,.077,.053);add('cyl','spine',x+.124,d+.13,y+.077,.041,.002,.041);
   for(const side of [-1,1]){const xx=x+side*.154;spindle('metal',[xx,d-.095,y+.011],[xx,d+.07,y+.011],.0038);
      add('ball','metal',xx,d+.081,y+.012,.02,.008,.041);}
 }
 function books(x,d,y){
  for(let i=0;i<3;i++){const m=i===0?'velvet':i===1?'linen':'spine';add('soft',m,x+i*.012,d,y+.014+i*.039,.239-i*.013,.038,.18,i*.14);add('soft','linen',x+.006+i*.011,d-.003,y+.016+i*.039,.226-i*.013,.024,.174,i*.14);}
 }
 function jar(x,d,y,r=.062,h=.16,tint='straw'){
   add('jar','glass',x,d,y,r*2,h,r*2);add('jar',tint,x,d,y+.008,r*1.73,h*.76,r*1.73);add('cyl','woodedge',x,d,y+h,r*1.89,.021,r*1.89);
   add('soft','linen',x,d-r*.92,y+h*.45,r*1.02,h*.26,.004);
 }
 function clothRail(x,d,y,length){
   spindle('metal',[x,d,y],[x+length,d,y],.012);for(let i=0;i<5;i++){
    const xx=x+.12+i*.142;spindle('woodedge',[xx-.10,d,y-.16],[xx,d,y-.088],.009);spindle('woodedge',[xx,d,y-.088],[xx+.10,d,y-.16],.009);
    add('curtain',i%3?'linen':'velvet',xx,d-.032,y-.50,.22,.69,.038,0,0,(i-2)*.023);
   }
 }
 return {seat,chair,table,pot,lamp,wallArt,spread,books,jar,clothRail};
};

