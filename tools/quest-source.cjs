const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Run the same layout and mesh builders used by the desktop tour. Textures are
// read by the offline baker, so no WebGL context or raster canvas is needed here.
const site = path.resolve(__dirname, '..');
const dest = process.argv[2];
const THREE = require(path.join(site, 'vendor/three.min.js'));
const canvas = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
const context = { THREE, atob, console, document: { createElement: () => ({ getContext: () => canvas }) } };
context.window = context;
vm.createContext(context);
THREE.TextureLoader.prototype.load = () => new THREE.Texture();
for (const name of ['media/garden-textures','media/surfaces','media/bed-linen','media/botanical-sprays',
  'layout','media/wall-joints','asset-library','finishes','materials','furniture','motorcars','botany',
  'landscape','interiors','house','media/surface-light']) {
  vm.runInContext(fs.readFileSync(path.join(site, name + '.js'), 'utf8'), context, {filename:name});
}
const {FT, FernSurfaceLight} = context;
FT.reflections = [];
FT.surfaceLight = () => (mesh, material, matrices, indices) => {
  mesh.userData.charts = indices.map(index => {
    const m = matrices[index].elements;
    const key = material + ':' + [12,13,14,0,5,10].map(i => Math.round(Math.fround(m[i])*1000)).join(',');
    return FernSurfaceLight.keys[key] || 0;
  });
};
const scene = new THREE.Scene(), kit = FT.makeKit(scene), assets = [];
kit.place = (name,x,d,y,height,angle=0,width=1,depth=1) => assets.push({name,x,d,y,height,angle,width,depth});
FT.landscape(kit);
FT.house(kit);
kit.finish();
const data = {assets, batches:[], geometries:{}, materials:{}};
const names = new Map(Object.entries(kit.geom).map(([name,g]) => [g,name]));
const materials = new Map(Object.entries(kit.mats).map(([name,m]) => [m,name]));
for (const [name,m] of Object.entries(kit.mats)) data.materials[name] = m.color.toArray();
for (const mesh of scene.children) {
  if (!mesh.isInstancedMesh) continue;
  const g = mesh.geometry, shape = names.get(g), material = materials.get(mesh.material);
  if (!shape || !material) throw Error('Unmapped source mesh');
  if (!data.geometries[shape]) {
    data.geometries[shape] = {position:Array.from(g.attributes.position.array),normal:Array.from(g.attributes.normal.array),
      uv:g.attributes.uv ? Array.from(g.attributes.uv.array) : null, index:g.index ? Array.from(g.index.array) : null};
  }
  data.batches.push({shape,material,matrices:Array.from(mesh.instanceMatrix.array),charts:mesh.userData.charts,
    colors:mesh.instanceColor ? Array.from(mesh.instanceColor.array) : null});
}
fs.writeFileSync(dest, JSON.stringify(data));
