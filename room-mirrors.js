"use strict";

// The eye moves in stereo even when the room lighting is precomputed.
// Project the reflected ray onto the actual room bounds before reading the
// directional radiance photographed at the mirror in the Cycles scene.
FT.roomMirrors = function (renderer, scene, camera, options, planarSupported) {
  const T = THREE;
  const captures = window.FernMirrorCaptures || [];
  const loader = new T.TextureLoader();
  const towardsEye = new T.Vector3(), clip = new T.Vector3();
  const mirrors = FT.reflections.map(spec => {
    const geometry = new T.PlaneGeometry(spec.w, spec.h);
    const position = new T.Vector3(spec.x, spec.y, -spec.d);
    const normal = new T.Vector3(Math.sin(spec.angle), 0, Math.cos(spec.angle));
    const capture = captures.find(c => Math.hypot(c.center[0]-spec.x, c.center[1]-spec.d, c.center[2]-spec.y) < .025);
    const planar = planarSupported ? new T.Reflector(geometry, options) : null;
    let proxy = null, loaded = false;
    if (capture) {
      const [x0, d0, x1, d1] = capture.bounds;
      const [x, d, y] = capture.capture;
      const texture = loader.load(capture.image, () => {
        loaded = true;
        if (proxy && renderer.xr.isPresenting) proxy.visible = true;
        FT.textureReady?.();
      });
      texture.colorSpace = T.NoColorSpace;
      texture.wrapS = T.RepeatWrapping;
      texture.minFilter = T.LinearFilter;
      texture.generateMipmaps = false;
      const surface = new T.ShaderMaterial({
        uniforms: {
          radiance: {value: texture}, mirrorNormal: {value: normal},
          captureAt: {value: new T.Vector3(x, y, -d)},
          roomMin: {value: new T.Vector3(x0+.07, .25, -d1+.07)},
          roomMax: {value: new T.Vector3(x1-.07, 3.32, -d0-.07)}
        },
        vertexShader: `
          varying vec3 point;
          void main() {
            point = (modelMatrix * vec4(position, 1.)).xyz;
            gl_Position = projectionMatrix * viewMatrix * vec4(point, 1.);
          }`,
        fragmentShader: `
          varying vec3 point;
          uniform sampler2D radiance;
          uniform vec3 mirrorNormal, captureAt, roomMin, roomMax;
          void main() {
            vec3 ray = reflect(normalize(point-cameraPosition), mirrorNormal);
            vec3 safeRay = mix(vec3(-1.), vec3(1.), step(vec3(0.), ray)) * max(abs(ray), vec3(.0001));
            vec3 farSide = max((roomMin-point)/safeRay, (roomMax-point)/safeRay);
            float distanceToWall = max(.01, min(farSide.x, min(farSide.y, farSide.z)));
            vec3 direction = normalize(point+ray*distanceToWall-captureAt);
            vec2 uv = vec2(.5+atan(direction.x, -direction.z)/6.2831853, .5+asin(clamp(direction.y,-1.,1.))/3.14159265);
            vec3 encoded = texture2D(radiance, uv).rgb;
            gl_FragColor = vec4(encoded*encoded*16.*vec3(.87,.90,.88), 1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`
      });
      proxy = new T.Mesh(geometry, surface);
    }
    for (const mesh of [planar, proxy]) {
      if (!mesh) continue;
      mesh.position.copy(position);
      mesh.rotation.y = spec.angle;
      mesh.visible = false;
      scene.add(mesh);
    }
    return {planar, proxy, position, normal, bounds: capture?.bounds, ready: () => loaded};
  });

  function show(primary, active) {
    for (const mirror of mirrors) {
      if (mirror.planar) mirror.planar.visible = active && mirror === primary;
      if (mirror.proxy) mirror.proxy.visible = active && mirror !== primary && mirror.ready();
    }
  }
  function update(active) {
    const eye = camera.position;
    let primary = null, bestScore = 0;
    if (active) for (const m of mirrors) {
      if (!m.planar) continue;
      towardsEye.subVectors(eye, m.position);
      const facing = m.normal.dot(towardsEye), distance = towardsEye.length();
      if (facing < .04 || distance > 4.5) continue;
      clip.copy(m.position).project(camera);
      if (clip.z < -1 || clip.z >= 1 || Math.abs(clip.x) > 1.3 || Math.abs(clip.y) > 1.4) continue;
      // An adjacent bathroom can have the nearest mirror on the other side of
      // a wall. Only the current room takes the extra full-scene reflection.
      if (m.bounds) {
        const [x0,d0,x1,d1] = m.bounds;
        if (eye.x<x0-.07 || eye.x>x1+.07 || -eye.z<d0-.07 || -eye.z>d1+.07 || eye.y>3.4) continue;
      }
      const score = facing/(distance*distance*distance+.01);
      if (score > bestScore) {primary = m; bestScore = score;}
    }
    show(primary, active);
    return !!primary;
  }
  return {update, immersive() {show(null, true);}};
};
