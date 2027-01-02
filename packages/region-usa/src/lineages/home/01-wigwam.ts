import * as THREE from 'three';
import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { garden } from './shared';

/** Centre of the house on the plot, and its half-width (x) and half-length (z). */
const HX = -1.0;
const HZ = 0.2;
const RX = 2.7;
const RZ = 3.6;
const H = 3.0;

/** A point on the dome at elevation angle `el` (0 at the ground) and azimuth `az` (0 toward +z), pushed out by `off`. */
function onDome(el: number, az: number, off = 0): [number, number, number] {
  const c = Math.cos(el);
  return [HX + Math.sin(az) * (RX + off) * c, Math.sin(el) * (H + off), HZ + Math.cos(az) * (RZ + off) * c];
}

/** A hoop or arch of bent sapling following the dome. */
function hoop(b: Builder, pts: [number, number, number][], color: number): void {
  for (let i = 0; i < pts.length - 1; i++) b.beam(pts[i], pts[i + 1], 0.07, 0.07, color, { jitter: false });
}

export const wigwam: BuildingDef = {
  id: 'wigwam',
  name: 'Lenape bark house (wigwam)',
  style: 'Lenape (Delaware)',
  date: 'c. 1000 to 1742',
  revisions: [
    {
      year: 1660,
      note:
        'Dutch and Swedish traders on the lower Delaware now buy beaver and deer skins, and their goods come up the paths: a brass kettle, which cooks faster than a clay pot and is later cut up for arrowheads and ornaments, and an iron axe. The house itself is built as before.',
    },
  ],
  summary:
    'A Lenape family\'s house: young trees set in the ground in an oval, bent over and tied together at the top, then covered with overlapping sheets of chestnut or elm bark peeled in spring and held down by more poles outside. ' +
    'A hole in the roof lets out the smoke, and a mat hangs over the low door. Houses like this were rebuilt every few years and the hamlet moved every generation or so, so archaeologists know them mostly from rings of post holes and from the descriptions of the first Europeans. ' +
    'The English word wigwam comes from the Algonquian languages, the family to which Lenape belongs.',
  materials: ['bent saplings tied with bark cord', 'sheets of chestnut and elm bark', 'rush mats'],
  lookFor: [
    { label: 'Bark sheets', note: 'Large sheets of bark laid like shingles, each row overlapping the one below so the rain runs off.', at: onDome(0.35, 0.8, 0.15) },
    { label: 'Outer poles', note: 'Saplings bent over the outside and tied down hold the bark in place against the wind.', at: onDome(0.68, -0.9, 0.22) },
    { label: 'Smoke hole', note: 'An opening at the top lets out the smoke of the fire inside; a loose sheet of bark covers it in rain.', at: [HX, H + 0.15, HZ] },
    { label: 'Mat over the door', note: 'A woven rush mat hangs over the doorway and is rolled up in fine weather.', at: [HX, 1.0, HZ + RZ + 0.15] },
    { label: 'Mortar', note: 'A stump hollowed by fire and scraping, in which dried maize was pounded into meal with a long wooden pestle.', at: [-3.9, 0.9, 5.4] },
  ],
  build(b) {
    const bark = tint(b.pick([P.barkSheet, tint(P.barkOld, 0.05), tint(P.barkSheet, 0.04)]), b.range(0.03, 0.07));
    const pole = tint(P.oakSilver, -0.15);

    // a trodden clearing among the trees
    b.box(13.2, 0.03, 16.4, tint(P.earth, 0.08), { at: [0, 0, 0], jitter: false });

    // the body: an inner dome, then rings of overlapping bark sheets laid like shingles
    b.group({ at: [HX, 0, HZ], scale: [1, 1, RZ / RX] }, () => {
      b.dome(RX, tint(bark, -0.06), { squash: H / RX, segs: 16 });
    });
    const rings = [
      [0.0, 0.42],
      [0.36, 0.8],
      [0.74, 1.18],
    ];
    rings.forEach(([e0, e1], k) => {
      const n = 9 - k * 2;
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * Math.PI * 2 + k * 0.3;
        const a1 = a0 + (Math.PI * 2) / n + 0.06;
        // a sheet: a curved quad from (e0, a0) to (e1, a1), standing a little off the dome
        const off = 0.05 + k * 0.03 + (i % 2) * 0.02;
        const p = [onDome(e0, a0, off), onDome(e0, a1, off), onDome(e1, a1, off), onDome(e1, a0, off)];
        const pos = new Float32Array([...p[0], ...p[1], ...p[2], ...p[0], ...p[2], ...p[3]]);
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        g.computeVertexNormals();
        b.add(g, i % 3 === 0 ? tint(bark, 0.05) : i % 3 === 1 ? bark : tint(bark, -0.04));
      }
    });
    // the smoke hole and its loose cover
    b.cyl(0.32, 0.1, P.timberBlack, { at: [HX, H - 0.02, HZ], segs: 8, jitter: false });
    b.box(0.9, 0.04, 0.7, tint(bark, 0.06), { at: [HX - 0.55, H - 0.05, HZ - 0.2], rot: [0, 0, 0.35] });

    // outer poles: three hoops round the house and arches over the top
    for (const el of [0.3, 0.68, 1.05]) {
      const pts: [number, number, number][] = [];
      for (let i = 0; i <= 14; i++) pts.push(onDome(el, (i / 14) * Math.PI * 2, 0.16));
      hoop(b, pts, pole);
    }
    for (const az of [0.0, Math.PI / 2]) {
      const pts: [number, number, number][] = [];
      for (let i = 0; i <= 10; i++) {
        const t = -Math.PI / 2 + (i / 10) * Math.PI;
        pts.push(onDome(Math.PI / 2 - Math.abs(t), t < 0 ? az + Math.PI : az, 0.18));
      }
      // keep the arch out of the smoke hole: stop short of the top
      hoop(b, pts.slice(0, 4), pole);
      hoop(b, pts.slice(7), pole);
    }

    // the doorway at the front end: a dark opening and a rush mat, half rolled up
    const dz = HZ + RZ;
    b.beam([HX, 0.0, dz + 0.12], [HX, 1.5, dz - 0.4], 1.0, 0.04, P.timberBlack, { jitter: false });
    b.beam([HX, 0.35, dz + 0.04], [HX, 1.42, dz - 0.33], 0.9, 0.07, P.rushMat);
    for (const t of [0.3, 0.6]) b.beam([HX - 0.45, 0.35 + t * 1.07, dz + 0.06 - t * 0.37], [HX + 0.45, 0.35 + t * 1.07, dz + 0.06 - t * 0.37], 0.04, 0.09, tint(P.rushMat, -0.12), { jitter: false });
    b.log(0.11, 1.0, tint(P.rushMat, -0.05), { at: [HX - 0.5, 1.3, dz - 0.36], segs: 6 });
    b.box(1.4, 0.1, 0.12, pole, { at: [HX, 1.52, dz - 0.4] });

    // outside: the hearth, a clay pot, firewood
    const hx = 3.1;
    const hz = 3.0;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      b.blob(0.16, P.fieldstone, { at: [hx + Math.cos(a) * 0.55, 0.06, hz + Math.sin(a) * 0.55], detail: 0 });
    }
    b.loose(() => {
      b.cyl(0.42, 0.04, P.timberBlack, { at: [hx, 0, hz], segs: 8 });
      for (const r of [0.3, 1.9, 4.0]) b.beam([hx + Math.cos(r) * 0.4, 0.05, hz + Math.sin(r) * 0.4], [hx, 0.25, hz], 0.07, 0.07, P.bark);
      b.cyl(0.2, 0.32, tint(P.earth, -0.08), { at: [hx + 0.85, 0, hz - 0.4], rTop: 0.14, segs: 8 });
      for (let j = 0; j < 3; j++) b.log(0.07, 1.4, P.bark, { at: [hx + 1.6, j * 0.12, hz + 0.4 + (j % 2) * 0.12], axis: 'z', segs: 5 });
    });

    // a mortar hollowed from a stump, with its pestle
    b.loose(() => {
      b.cyl(0.32, 0.75, P.bark, { at: [-3.9, 0, 5.4], rTop: 0.28, segs: 8 });
      b.cyl(0.18, 0.06, P.timberBlack, { at: [-3.9, 0.72, 5.4], segs: 8, jitter: false });
      b.beam([-3.85, 0.72, 5.42], [-3.5, 1.9, 5.6], 0.08, 0.08, P.oak);
    });

    // a drying rack of poles with strips of fish
    const rx = 3.6;
    const rz = -2.8;
    b.loose(() => {
      for (const [dx, dz2] of [[-1.1, -0.4], [1.1, -0.4], [-1.1, 0.4], [1.1, 0.4]]) b.cyl(0.05, 1.7, pole, { at: [rx + dx, 0, rz + dz2], segs: 4 });
      b.sym((s) => b.box(2.4, 0.06, 0.06, pole, { at: [rx, 1.65, rz + s * 0.4] }));
      for (let i = 0; i < 6; i++) b.box(0.06, 0.06, 1.0, pole, { at: [rx - 1.0 + i * 0.4, 1.7, rz] });
      for (let i = 0; i < 6; i++) b.box(0.12, 0.55, 0.04, i % 2 ? 0x9a7f62 : 0xb28d6b, { at: [rx - 0.9 + i * 0.36, 1.1, rz + (i % 2 ? 0.2 : -0.2)] });
    });

    // a small garden behind: hills of maize with beans and squash
    garden(b, -2.6, -6.6, 4.4, 2.6, { rows: 4, color: P.leaf });
    b.lasting(() => {
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 2; j++) {
          const x = -4.2 + i * 1.1;
          const z = -7.2 + j * 1.2;
          b.cone(0.3, 0.25, P.soil, { at: [x, 0, z], segs: 6 });
          b.cyl(0.03, 1.5, P.crop, { at: [x, 0.2, z], segs: 4 });
          b.blob(0.18, P.leafDark, { at: [x, 1.2, z], stretch: [0.8, 1.6, 0.8], detail: 0 });
        }
      }
      b.sphere(0.2, P.cladYellow, { at: [-1.0, 0.18, -5.6], segs: 6 });
    });

    // the forest edge
    b.tree(b.range(5.6, 6.4), { at: [-5.2, 0, 7.0], kind: 'round', color: P.leafDark });
    b.tree(b.range(5.4, 6.2), { at: [5.2, 0, -7.6], kind: 'round' });
    b.tree(b.range(5, 6), { at: [-6.4, 0, -2.6], kind: 'conifer' });

    // traded goods at the door, from 1660 (built last, so nothing else moves)
    if (b.since(1660)) {
      b.loose(() => {
        b.cyl(0.24, 0.3, P.gold, { at: [HX + 0.95, 0, dz + 0.2], rTop: 0.27, segs: 10, jitter: false });
        b.cyl(0.28, 0.03, tint(P.gold, -0.1), { at: [HX + 0.95, 0.3, dz + 0.2], segs: 10, jitter: false });
        b.beam([HX + 0.72, 0.3, dz + 0.2], [HX + 1.18, 0.3, dz + 0.2], 0.02, 0.02, P.iron, { jitter: false });
        b.beam([HX - 0.8, 0.0, dz + 0.3], [HX - 0.95, 0.75, dz + 0.1], 0.05, 0.05, P.oak, { jitter: false });
        b.box(0.2, 0.12, 0.05, P.iron, { at: [HX - 1.0, 0.68, dz + 0.08], rotY: 0.1, jitter: false });
      });
    }
  },
};
