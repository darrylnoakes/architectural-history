/**
 * The road kit on show, one junction at a time on rolling ground: /gallery.html?roadworks=clover. Each plan is also the
 * example to copy from (see "Roads, junctions and bridges" in docs/BUILDING_GUIDE.md).
 *
 * &traffic=0 leaves the cars out. In a script, `__look([x, y, z], [tx, ty, tz])` puts the camera somewhere and
 * `__figures` holds what the plan costs and what is wrong with it.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Builder, CutField, P, ROADS, SIGNS, getMaterials, placeCut, roadworks, type RoadPlan } from '@ah/kit';
import type { Stage3D } from '@ah/engine';

const PLANS: Record<string, RoadPlan> = {
  // the M-way through the hills of England, with a lane over it and a road under it
  motorway: roadworks({ side: 'left', age: 'modern', seed: 3 }, (w) => {
    const m = w.road([[-620, 60], [-150, -40], [620, 70]], { style: 'motorwayUK', radius: 900 });
    w.road([[-170, -260], [-120, 220]], { style: 'country', over: [m] });
    w.road([[150, -260], [230, 260]], { style: 'country', over: [m] });
    w.gantry(m, [40, 0], 1).markers(m, { phones: 400 });
    w.verge(m, [-320, 0], 1);
  }),
  diamond: roadworks({ side: 'right', age: 'modern', american: true, seed: 5 }, (w) => {
    const m = w.road([[-620, 40], [0, 0], [620, 30]], { style: 'interstate', radius: 1500 });
    const s = w.road([[-30, -330], [30, 330]], { style: 'street4', over: [m], join: 'both' });
    w.diamond(m, s);
    w.gantry(m, [-330, 0], 1, { exit: true });
  }),
  clover: roadworks({ side: 'right', age: '1950s', american: true, seed: 7 }, (w) => {
    const a = w.road([[-560, 30], [0, 0], [560, 20]], { style: 'expressway', radius: 1500 });
    const b = w.road([[40, -520], [0, 0], [-30, 520]], { style: 'expressway', over: [a], radius: 1500 });
    w.clover(a, b);
  }),
  parclo: roadworks({ side: 'right', age: 'modern', seed: 9 }, (w) => {
    const m = w.road([[-560, -30], [0, 0], [560, -60]], { style: 'motorway', radius: 1200 });
    const s = w.road([[30, -330], [0, 0], [30, 330]], { style: 'country', over: [m], radius: 400, join: 'both' });
    w.parclo(m, s);
    w.markers(m);
  }),
  trumpet: roadworks({ side: 'right', age: 'modern', signs: SIGNS.green, seed: 11 }, (w) => {
    const m = w.road([[-560, 20], [0, -20], [560, 20]], { style: 'autostrada', radius: 1500 });
    const s = w.trumpet(m, [[30, 560], [10, 200], [0, -140]]);
    if (s) w.tollPlaza(s, [20, 380], { booths: 4 });
  }),
  ring: roadworks({ side: 'left', age: 'modern', seed: 13 }, (w) => {
    const m = w.road([[-560, 10], [0, 0], [560, 40]], { style: 'motorwayUK', radius: 1500 });
    w.ringOver(m, [[[-40, -330], [0, 0]], [[60, 330], [0, 0]]]);
    w.gantry(m, [-360, 0], -1, { exit: true });
  }),
  roundabout: roadworks({ side: 'right', age: 'modern', seed: 15 }, (w) => {
    const r = w.roundabout(0, 0, [[[-170, 10], [0, 0]], [[20, -170], [0, 0]], [[170, -30], [0, 0]], [[-30, 170], [0, 0]]], { radius: 20 });
    for (const a of r.arms) w.lamps(a, { every: 32 });
  }),
  signals: roadworks({ side: 'right', age: 'modern', american: true, seed: 17 }, (w) => {
    const a = w.road([[-230, 0], [230, 10]], { style: { ...ROADS.avenue, lanes: 3 }, join: 'both' });
    const b = w.road([[-10, -200], [10, 200]], { style: 'street4', level: [a], join: 'both' });
    w.crossroads(a, b, { corner: 10 });
    const c = w.road([[130, 5], [140, 190]], { style: 'street', from: a, join: 'end' });
    w.crossroads(a, c, { control: 'stop', pockets: true });
    w.lamps(a);
  }),
  flyover: roadworks({ side: 'left', age: 'modern', seed: 19 }, (w) => {
    const a = w.road([[-380, 0], [380, 0]], { style: { ...ROADS.avenue, lanes: 4, median: 1.6 } });
    const b = w.road([[-10, -200], [10, 200]], { style: 'street4', level: [a] });
    w.crossroads(a, b, { corner: 12 });
    w.flyover(a, [b]);
  }),
  elevated: roadworks({ side: 'left', age: 'modern', signs: SIGNS.green, seed: 21 }, (w) => {
    const river = w.keep([[-60, -300], [-40, 0], [-80, 300]], 16, { y: -0.5, clear: 7 });
    const s = w.road([[120, -260], [130, 260]], { style: 'avenue' });
    const e = w.road([[-460, 90], [-150, 60], [60, -60], [460, -30]], { style: 'elevated', radius: 260, over: [river, s], viaduct: 4, hold: [[-250, 70, 10], [300, -42, 10]] });
    w.soundWall(e, 1, 420, 640, { h: 2.6 });
    w.lamps(e, { every: 42 });
    w.gantry(e, [250, -40], -1);
  }),
  // below the land: a motorway through a hill, and a street that dips under another between walls
  cutting: roadworks({ side: 'right', age: 'modern', seed: 27 }, (w) => {
    const a = w.road([[-20, -260], [10, 0], [-10, 260]], { style: 'country' });
    w.road([[-460, -40], [0, 0], [460, -30]], { style: 'motorway', radius: 1200, under: [a] });
  }),
  underpass: roadworks({ side: 'right', age: 'modern', seed: 29 }, (w) => {
    const a = w.road([[0, -200], [10, 200]], { style: 'street4' });
    w.road([[-240, 10], [0, 0], [240, 0]], { style: { ...ROADS.avenue, sides: 'wall', walk: undefined, shoulder: 0.5, medianKind: 'concrete', median: 0.8 }, under: [a], grade: 0.06, clear: 5 });
  }),
  railway: roadworks({ side: 'left', age: '1970s', seed: 23 }, (w) => {
    const r = w.track([[-420, 30], [0, 0], [420, 50]], { tracks: 2, wires: true });
    w.road([[-150, -220], [-130, 220]], { style: 'country', over: [r] });
    const c = w.road([[120, -200], [150, 220]], { style: 'country', level: [r] });
    w.levelCrossing(r, c);
  }),
  parkway: roadworks({ side: 'right', age: '1930s', american: true, seed: 25 }, (w) => {
    const m = w.road([[-480, 60], [-160, -50], [140, 50], [480, -40]], { style: 'parkway', radius: 380 });
    w.road([[-20, -240], [10, 240]], { style: 'countryOld', over: [m] });
    w.verge(m, [-260, 0], 1, { w: 2, h: 1.2 });
  }),
};

const relief = (x: number, z: number) => 2.6 * Math.sin(x / 190 + 0.6) * Math.cos(z / 160) + 1.1 * Math.sin(x / 61 + z / 83) + 0.35 * Math.sin(x / 19) * Math.sin(z / 23);

export function showRoadworks(name: string, stage: Stage3D, canvas: HTMLCanvasElement, q: URLSearchParams, info: HTMLElement): void {
  const plan = PLANS[name];
  if (!plan) throw new Error(`No roadworks "${name}". There are: ${Object.keys(PLANS).join(', ')}`);
  const { scene, camera, renderer } = stage;
  const ground = plan.level(relief);
  const b = new Builder(1);
  const t0 = performance.now();
  plan.build(b, ground);
  const road = b.finish();
  const t1 = performance.now();
  scene.add(road.object);
  let cars = 0;
  if (q.get('traffic') !== '0') {
    const c = new Builder(2);
    plan.traffic(c, ground);
    const built = c.finish();
    cars = built.triangles;
    scene.add(built.object);
  }
  // the land, dug where the roads ask
  const field = new CutField(road.cuts.map((c) => placeCut(c, { x: 0, z: 0, rotY: 0 })));
  const all = new THREE.Box3().setFromObject(road.object);
  const step = Number(q.get('step') ?? 3);
  const [x0, x1, z0, z1] = [all.min.x - 120, all.max.x + 120, all.min.z - 120, all.max.z + 120];
  const [nx, nz] = [Math.ceil((x1 - x0) / step), Math.ceil((z1 - z0) / step)];
  const pos = new Float32Array((nx + 1) * (nz + 1) * 3);
  const s = { depth: 0, color: undefined as number | undefined, weight: 0 };
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const [x, z] = [x0 + i * step, z0 + j * step];
    field.sample(x, z, s);
    pos.set([x, ground(x, z) - s.depth, z], (j * (nx + 1) + i) * 3);
  }
  const index: number[] = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * (nx + 1) + i;
    index.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2);
  }
  let g: THREE.BufferGeometry = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(index);
  g = g.toNonIndexed();
  const c = new THREE.Color().setHex(Number(q.get('turf') ?? P.grass), THREE.SRGBColorSpace);
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).map((_, i) => [c.r, c.g, c.b][i % 3]), 3));
  g.computeVertexNormals();
  const land = new THREE.Mesh(g, getMaterials().matte);
  land.receiveShadow = true;
  scene.add(land);

  const problems = plan.problems(ground);
  const figures = { name, triangles: road.triangles, cars, pieces: road.object.children.length, ms: Math.round(t1 - t0), cuts: road.cuts.length, problems };
  info.textContent = [`${name}: ${road.triangles} tris, traffic ${cars}`, ...problems.map((p) => `! ${p}`)].join('\n');
  const w = window as unknown as Record<string, unknown>;
  w.__figures = figures;

  const look = (at: number[], to: number[], up = false) => {
    camera.position.set(at[0], at[1], at[2]);
    if (up) camera.up.set(0, 0, -1);
    else camera.up.set(0, 1, 0);
    camera.lookAt(to[0], to[1], to[2]);
    stage.setShadowCentre(to[0], to[2]);
    stage.resize();
    renderer.render(scene, camera);
    renderer.render(scene, camera);
  };
  w.__look = look;
  /** Stand in a lane of a road and look along it: id, metres from its start, offset to the right, eye height. */
  w.__drive = (id: string, at: number, off: number, eye = 1.3, back = false) => {
    const way = plan.on(ground).ways.find((v) => v.id === id)!;
    const k = back ? -1 : 1;
    const [x, y, z] = way.pt(at, off);
    const [u, v, n] = way.pt(at + 40 * k, off);
    look([x, y + eye, z], [u, v + eye, n]);
  };
  w.__ways = plan.on(ground).ways.map((v) => [v.id, Math.round(v.length)]);
  look([180, 170, 330], [0, 0, 0]);
  w.__ready = true;
  if (q.get('static')) return;
  const controls = new OrbitControls(camera, canvas);
  const frame = () => {
    stage.resize();
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  };
  controls.update();
  frame();
}
