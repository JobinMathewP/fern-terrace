"use strict";
FT.drawSheet=function(canvas,stage,camera){
 const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
 const dpi=Math.min(devicePixelRatio||1,2);
 if(canvas.width!==Math.round(w*dpi)||canvas.height!==Math.round(h*dpi)){canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi);}
 const c=canvas.getContext('2d');c.setTransform(dpi,0,0,dpi,0,0);c.fillStyle='#f3f0e7';c.fillRect(0,0,w,h);
 const L=FT.layout,v=new THREE.Vector3(),sc=Math.min((w-52)/46,(h-68)/22);
 function point(x,d){
  if(!camera)return [(d-21.14)*sc+w/2,(x-8.55)*sc+h/2];
  v.set(x,.22,-d).project(camera);return [(v.x+1)*w/2,(1-v.y)*h/2];
 }
 function path(pts,color,weight=1,fill){
  c.beginPath();pts.forEach(([x,d],i)=>{const [a,b]=point(x,d);if(i)c.lineTo(a,b);else c.moveTo(a,b);});
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}if(color){c.strokeStyle=color;c.lineWidth=weight;c.stroke();}
 }
 function rect(x,d,X,D,fill,stroke,width){path([[x,d],[x,D],[X,D],[X,d],[x,d]],stroke,width,fill)}
 function label(text,x,d,size=10,align='center',ink='#394137'){const [a,b]=point(x,d);c.font=size+'px "Segoe UI",sans-serif';c.textAlign=align;c.fillStyle=ink;c.fillText(text,a,b);}
 function line(x,d,X,D,col='#8e9384',width=.8){path([[x,d],[X,D]],col,width)}
 const major=w>760;
 for(let x=-5;x<23;x++)for(let d=-4;d<48;d++){const [a,b]=point(x,d);c.fillStyle='#747a641f';c.fillRect(a,b,1,1)}
 rect(-1.5,-2.15,18.9,-.10,'#dddcd2');path(L.plot,'#586150',1.4,'#e2e7d6');
 rect(...L.driveway,'#dcddd2','#899080',.7);
 for(let d=.2;d<35.8;d+=.335)line(13.78,d,16.84,d,'#9ca396',.35);
 rect(...L.shell,'#f6f1e5','#72786a',1);rect(...L.porch,'#e1d8c6','#737867',.75);
 rect(13.73,26.12,16.94,32.15,null,'#838777',.65);rect(14.70,32.15,16.94,35.74,null,'#838777',.65);rect(3,38.55,8,40.24,'#e4ddcf','#949685',.6);
 c.save();
 c.beginPath();
 L.plot.forEach(([x,d],i)=>{const [a,b]=point(x,d);if(i)c.lineTo(a,b);else c.moveTo(a,b);});
 c.closePath();c.clip();
 for(const outline of Object.values(L.gardenBeds)){
  const curve=new THREE.CatmullRomCurve3(outline.map(([x,d])=>new THREE.Vector3(x,0,-d)),true);
  path(curve.getPoints(110).map(p=>[p.x,-p.z]),'#9eaa8c',.65,'#cbd6b9');
 }
 for(const [x,d,H] of L.trees){
  const pts=[],r=H*.255;
  for(let i=0;i<=70;i++){const a=i*2*Math.PI/70,rr=r*(1+.12*Math.cos(9*a+d)+.07*Math.sin(14*a+x));pts.push([x+rr*Math.sin(a),d+rr*Math.cos(a)]);}
  path(pts,'#89947d',.65,'#c6d2b9');line(x-.13,d,x+.13,d);line(x,d-.13,x,d+.13);
 }
 c.restore();
 const furnish=(x,d,X,D)=>rect(x,d,X,D,'#e1ddd0','#989588',.65);
 for(const [x,d,angle] of [[8.65,36.59,-Math.PI/2],[9.65,27.02,-Math.PI/2],[10.14,31.56,0]]){
  const project=(u,v)=>[x+u*Math.cos(angle)-v*Math.sin(angle),d+u*Math.sin(angle)+v*Math.cos(angle)];
  function bedPart(u,v,U,V){path([project(u,v),project(U,v),project(U,V),project(u,V)],'#989588',.65,'#e1ddd0');}
  bedPart(-.79,-1.025,.79,1.025);bedPart(-.84,-1.12,.84,-1.025);
  bedPart(-.69,-.956,-.08,-.60);bedPart(.08,-.956,.69,-.60);
  path([project(-.79,.42),project(.79,.42)],'#989588',.65);
 }
 for(const d of [27.947,32.52]){
  furnish(11.17,d,11.59,d+.73);furnish(11.19,d+.755,11.59,d+1.499);
  furnish(10.77,d+.93,11.13,d+1.32);
 }
 furnish(11.46,34.98,13.31,35.29);furnish(13.02,35.43,13.425,36.22);furnish(12.58,35.66,13.02,36.04);
 furnish(6.42,24.76,7.32,27.49);furnish(5.87,24.66,6.81,25.54);
 furnish(4.81,25.88,6.06,26.60);furnish(3.98,29.315,6.00,30.225);
 for(const x of [4.31,4.99,5.67])for(const d of [29.04,30.48])furnish(x-.21,d-.20,x+.21,d+.20);
 furnish(5.34,33.50,7.40,34.12);furnish(3.18,32.02,3.83,33.79);furnish(6.55,31.76,7.53,32.40);rect(5.35,34.32,6.66,38.42,"#c6d2b9","#839682",.5);
 furnish(3.28,21.05,4.10,23.31);furnish(4.265,21.70,4.975,22.22);furnish(9.0,24.98,10.48,25.81);
 for(const [x,d,X,D] of [[11.65,27.90,13.50,30.36],[11.65,32.49,13.5,34.89],[11.26,36.60,13.5,38.45],[11.10,23.70,13.5,25.92]]){rect(x,d,X,D,'#d9dfd6');furnish(x+.16,D-.56,x+.85,D-.12);const axis=d+(x===11.10?.86:.77);furnish(X-.627,axis-.182,X-.093,axis+.182);}
 for(let i=0;i<21;i++)line(13.56,38.65-i*.282,14.64,38.65-i*.282,'#888878',.62);
 for(const [x,d,X,D] of L.walls)line(x,d,X,D,'#303b33',major?2.45:1.45);
 for(const [x,d,X,D] of L.windows){line(x,d,X,D,'#829281',.9);line(x+.045,d+.045,X+.045,D+.045,'#a2afa0',.65);}
 // Draw the leaves in the same positions as the ground-floor scene.
 rect(9.71,23.396,10.73,23.42,'#867966','#706754',.85);
 for(const [d,width] of [[28.17,.95],[31.50,.94]])furnish(8.581,d+.055-width,8.621,d+.042);
 line(3.34,23.7,4.48,23.7);line(3.47,23.74,4.61,23.74);line(7.26,23.7,8.36,23.7);
 for(const [x,d,width,alongDepth] of [[11.65,29.48,.78,true],[11.65,34.02,.77,true],[11.26,35.40,.77,true],[11.26,36.80,.74,true],[11.1,24.19,.79,true],[7.75,34.89,.85,false],[4.03,33.89,.87,false],[4.04,36.18,.88,false]]){
  if(alongDepth)line(x,d+width-.085,x,d+width,'#706754',1.1);
  else line(x+width-.085,d,x+width,d,'#706754',1.1);
 }
 if(major){for(const [x,d,txt] of L.planLabels)label(txt,x,d,9);label('Front garden',7.0,10.9,11);}
 label('Panchayath Road',7.8,-2.9,major?10:8);
 line(-1.13,0,-1.13,42.28);for(const d of [0,42.28])line(-1.36,d-.16,-.92,d+.15);
 label('42.28 m',-1.45,19.0,major?11:8);line(0,43.5,17.10,43.5);for(const x of [0,17.1])line(x-.16,43.28,x+.16,43.72);
 if(major)label('≈ 17.1 m',8.3,45.25,10);
};

