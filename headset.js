"use strict";
// Head tracking and both stereo eye cameras come from the WebXR session.
// The rig supplies only the position and yaw of each architectural viewpoint.
FT.headset = function (renderer, scene, button, options) {
  const T=THREE, manager=renderer.xr;
  const rig=new T.Group(), eye=new T.PerspectiveCamera(65,1,.06,180);
  rig.add(eye);scene.add(rig);
  let session=null, starting=false, index=0, placementPending=true;
  const rooms=[...FT.stops,...FT.details].filter(room=>room.ref!=='site');
  const axis=new T.Vector3(0,1,0), forward=new T.Vector3(), head=new T.Quaternion(), offset=new T.Vector3();
  function align(pose) {
    const room=rooms[index], p=pose.transform.position, q=pose.transform.orientation;
    head.set(q.x,q.y,q.z,q.w);forward.set(0,0,-1).applyQuaternion(head);
    const wanted=Math.atan2(room.at[0]-room.eye[0],room.at[1]-room.eye[1]);
    const viewed=Math.atan2(forward.x,-forward.z);
    rig.rotation.y=viewed-wanted;
    offset.set(p.x,p.y,p.z).applyAxisAngle(axis,rig.rotation.y);
    rig.position.set(room.eye[0],room.eye[2],-room.eye[1]).sub(offset);
    rig.updateMatrixWorld(true);placementPending=false;
    options.place(room);
  }
  function render(now,frame) {
    if(!frame||!session)return;
    const pose=frame.getViewerPose(manager.getReferenceSpace());
    if(!pose)return;
    if(placementPending)align(pose);
    FT.breeze.value=now*.001;
    renderer.render(scene,eye);
  }
  function move(event) {
    const delta=event.inputSource.handedness==='left'?-1:1;
    index=(index+rooms.length+delta)%rooms.length;placementPending=true;
  }
  function release() {
    if(!session)return;
    session.removeEventListener('select',move);session=null;renderer.setAnimationLoop(null);
    manager.enabled=false;starting=false;rig.position.set(0,0,0);rig.rotation.set(0,0,0);
    button.disabled=false;options.leave(rooms[index]);
  }
  button.onclick=async()=>{
    if(session||starting)return;
    starting=true;button.disabled=true;
    try {
      const next=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']});
      session=next;session.addEventListener('end',release,{once:true});session.addEventListener('select',move);
      let floor=true;try{await session.requestReferenceSpace('local-floor')}catch{floor=false;}
      if(!session||session!==next)return;
      manager.setReferenceSpaceType(floor?'local-floor':'local');
      manager.setFramebufferScaleFactor(.85);manager.enabled=true;
      index=Math.max(0,rooms.findIndex(room=>room.ref===options.current().ref));placementPending=true;
      options.enter();await manager.setSession(next);
      if(session===next){manager.setFoveation(.5);renderer.setAnimationLoop(render);}
    }catch(error){
      if(session)await session.end().catch(()=>release());
      starting=false;button.disabled=false;options.message(error.name==='NotAllowedError'?'Headset access needs permission.':'The headset session could not start.');
    }
  };
  return {get presenting(){return !!session;}};
};
