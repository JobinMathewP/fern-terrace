"use strict";
FT.panorama = function (element) {
  const world = element.querySelector('.panorama-world');
  const status = element.querySelector('.panorama-status');
  const faces = {front:'', right:'rotateY(-90deg)', back:'rotateY(180deg)', left:'rotateY(90deg)', up:'rotateX(-90deg)', down:'rotateX(90deg)'};
  const available = new Set(window.FernPanoramas || []);
  let generation = 0, yaw = 0, pitch = 0, verticalFov = 60, drag = null;
  function draw() {
    if (element.hidden) return;
    const distance = element.clientHeight / (2 * Math.tan(verticalFov * Math.PI / 360));
    element.style.perspective = distance + 'px';
    world.style.transform = `translateZ(${distance}px) rotateX(${pitch}deg) rotateY(${yaw}deg)`;
  }
  function turn(horizontal, vertical) {
    yaw = (yaw + horizontal) % 360;
    pitch = Math.max(-88, Math.min(88, pitch + vertical));
    draw();
  }
  function close() {
    generation++;
    drag = null;
    element.hidden = true;
    world.replaceChildren();
  }
  async function open(shot) {
    const key=shot.ref, fov=shot.fov;
    if (!available.has(key)) return;
    const token = ++generation;
    const dx=shot.at[0]-shot.eye[0], depth=shot.at[1]-shot.eye[1];
    const aim=Math.atan2(shot.at[2]-shot.eye[2],Math.hypot(dx,depth))*180/Math.PI;
    yaw = 0;
    pitch = aim;
    verticalFov = fov;
    element.hidden = false;
    world.replaceChildren();
    status.textContent = 'Loading panoramic view…';
    status.hidden = false;
    const pictures = Object.entries(faces).map(([name, rotation]) => {
      const image = new Image();
      image.alt = '';
      image.draggable = false;
      image.style.transform = rotation + ' translateZ(-512px)';
      image.src = 'media/panorama/' + key + '/' + name + '.jpg';
      return image;
    });
    // The named Cycles camera was rendered at a higher pixel density than the
    // panoramic faces. Project that same-eye render into its actual field of view.
    const detail=new Image(), depthPx=280;
    const h=2*depthPx*Math.tan(fov*Math.PI/360), w=h*16/9;
    detail.alt='';detail.draggable=false;detail.className='panorama-detail';
    Object.assign(detail.style,{width:w+'px',height:h+'px',left:-w/2+'px',top:-h/2+'px',
      transform:`rotateX(${-aim}deg) translateZ(${-depthPx}px)`});
    detail.src='media/renders/'+key+'.jpg';
    element.focus({preventScroll:true});
    try {
      await Promise.all(pictures.map(picture => picture.decode()));
      if (token !== generation) return;
      world.replaceChildren(...pictures);
      status.hidden = true;
      draw();
      detail.decode().then(()=>{if(token===generation)world.append(detail);}).catch(()=>{});
    } catch {
      if (token === generation) status.textContent = 'Panorama unavailable. Close it to return to this viewpoint.';
    }
  }
  element.addEventListener('pointerdown', e => {
    e.stopPropagation();drag = [e.clientX,e.clientY];
    element.setPointerCapture(e.pointerId);
  });
  element.addEventListener('pointermove', e => {
    if (!drag) return;
    const sensitivity = verticalFov / Math.max(1,element.clientHeight);
    turn((drag[0]-e.clientX)*sensitivity,(e.clientY-drag[1])*sensitivity);
    drag = [e.clientX,e.clientY];
  });
  element.addEventListener('lostpointercapture', () => { drag = null; });
  element.addEventListener('pointerup', () => { drag = null; });
  element.addEventListener('wheel', e => {
    e.preventDefault();e.stopPropagation();
    verticalFov = Math.min(89,Math.max(34,verticalFov+e.deltaY*.045));
    draw();
  },{passive:false});
  element.addEventListener('keydown', e => {
    const steps = {ArrowLeft:[-9,0],ArrowRight:[9,0],ArrowUp:[0,8],ArrowDown:[0,-8]};
    if (!steps[e.key]) return;
    e.preventDefault();e.stopPropagation();turn(...steps[e.key]);
  });
  return {available, open, close, draw, get active(){return !element.hidden;}};
};
