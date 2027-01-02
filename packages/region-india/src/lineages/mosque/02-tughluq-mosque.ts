import { P, neem, tint, type BuildingDef } from '@ah/kit';
import { turret, archOutline, battered, climb, flat, oilLamp, pool, rectOutline } from './shared';

/*
 * A Tughluq mosque: everything is thick, sloping and plastered. The arches are true ones at last, but
 * the builders still slip a stone lintel across each, as if they did not quite trust them.
 */

const BASE = 2.0; // a high plinth with cells in it
const HW = 13; // half width of the hall
const HZ = -11.6; // centre of the hall
const HD = 8.4; // its depth
const H = 6.2; // wall height above the plinth
const FZ = HZ + HD / 2; // front face

export const tughluqMosque: BuildingDef = {
  id: 'tughluq-mosque',
  name: 'Tughluq mosque',
  style: 'Delhi Sultanate, Tughluq',
  date: 'c. 1340',
  summary:
    'A mosque in the plain, heavy manner of the Tughluq sultans, who ruled from Delhi from 1320. Rubble set in strong lime mortar and covered with white plaster was cheap and quick to build, and it let the masons turn true arches and domes without cut stone. ' +
    'The walls lean inward and the corner towers taper, which makes the building look like a small fort. It stands on a high plinth with cells in it. ' +
    'There is almost no carving: five arches, three low domes, a row of plaster roundels. Since the pillared mosque, the arch has changed from a shape into a structure.',
  materials: ['rubble in lime mortar', 'white lime plaster', 'grey stone lintels and brackets'],
  modelledOn:
    'The mosques of Delhi from the reign of Firoz Shah Tughluq (1351 to 1388) and just before, above all Khirki (plinth with cells, tapering towers) and Begumpur (arcaded prayer hall), at a fraction of their size. No mosque of this date is known to stand at Mathura, and F. S. Growse in the 1870s found no building there to fill the years from about 1200 to the 1500s; this is what a small town might have had.',
  influences: ['arch-and-dome'],
  lookFor: [
    { label: 'Leaning (battered) wall', note: 'The walls are thicker at the foot than at the top, so their outer faces slope. It steadies a wall of rough stone, and became the mark of the period.', at: [13.25, 5.2, -13.4] },
    { label: 'Tapering corner tower', note: 'A solid round buttress, not a minaret: there is no stair inside. The call to prayer was probably given from the roof.', at: [-13.3, 7.4, -7.3] },
    { label: 'True arch with a lintel', note: 'A pointed arch of stones set on edge, each leaning on the next, spans the bay, and a flat stone beam crosses it at the springing. The old way and the new way share the load.', at: [0, 5.75, -7.2] },
    { label: 'Low dome', note: 'Three shallow domes of rubble and mortar sit straight on the roof on short eight-sided drums.', at: [0, 10.8, -9.2] },
    { label: 'Plaster roundels', note: 'A line of plain discs is the only ornament. Plaster work like this was often coloured; the colour has nearly always gone.', at: [-5, 7.6, -7.3] },
  ],
  build(b) {
    const white = b.pick([P.limewashOld, tint(P.limewashOld, 0.03)]);
    const wall = tint(white, 0.05), dome = P.limewash, stone = P.granite, shade = tint(P.limewashOld, -0.34);
    const dark = tint(P.limewashOld, -0.5);

    // ---- the plinth, 32 x 34 m, its face opened by the doors of small arched cells
    const PW = 32, z0 = -17, z1 = 15;
    b.solid(() => battered(b, PW, BASE, z1 - z0, 0.25, tint(white, -0.05), [0, 0, (z0 + z1) / 2]));
    b.box(PW - 0.6, 0.06, z1 - z0 - 0.6, tint(P.limewashOld, -0.12), { at: [0, BASE, (z0 + z1) / 2] });
    b.deck(PW - 0.4, z1 - z0 - 0.4, BASE, { at: [0, 0, (z0 + z1) / 2] });
    // the cells' doors lie on the sloping face, so each is set in a small upright frame
    b.solid(() => {
      for (const x of [-13.4, -10.6, -7.8, 7.8, 10.6, 13.4]) {
        b.box(1.7, 1.75, 0.4, white, { at: [x, 0, z1 - 0.12] });
        flat(b, [archOutline(x, 0, 1.0, 1.5)], dark, { at: [0, 0, z1 + 0.08] });
      }
      for (const z of [-10, -5, 0, 5, 10])
        b.sym((s) => {
          b.box(0.4, 1.75, 1.7, white, { at: [s * (PW / 2 - 0.12), 0, z] });
          flat(b, [archOutline(0, 0, 1.0, 1.5)], dark, { at: [s * (PW / 2 + 0.08), 0, z], facing: s > 0 ? '+x' : '-x' });
        });
    });

    // ---- the prayer hall
    const t = 1.5; // thickness at the head of the wall
    battered(b, HW * 2 + 0.9, H + 0.9, t, 0.3, wall, [0, BASE, HZ - HD / 2 + t / 2]);
    b.sym((s) => battered(b, t, H + 0.9, HD, 0.3, wall, [s * (HW - 0.25), BASE, HZ]));
    // the front: five true arches in thick piers, each with its lintel and a lattice above it
    const bay = 4.7, n = 5;
    b.arcade(bay * n, H, n, wall, { at: [0, BASE, FZ - 0.6], t: 1.2, shape: 'pointed', open: 3.1, openH: 4.9, frame: tint(white, 0.02) });
    b.box(HW * 2 - 0.4, 0.95, 1.2, wall, { at: [0, BASE + H, FZ - 0.6] });
    for (let i = 0; i < n; i++) {
      const x = (i - 2) * bay;
      b.box(3.3, 0.34, 0.5, stone, { at: [x, BASE + 3.0, FZ - 0.55] });
      b.sym((s) => b.box(0.35, 0.3, 0.6, stone, { at: [x + s * 1.4, BASE + 2.7, FZ - 0.55] }));
    }
    // sloping piers against the front between the arches
    for (let i = 0; i <= n; i++) battered(b, i % n === 0 ? 1.3 : 0.95, H - 0.4, 0.5, 0.14, white, [(i - 2.5) * bay * (i % n === 0 ? 0.985 : 1), BASE, FZ + 0.1]);
    // a string course and the roundels
    b.box(HW * 2 - 0.6, 0.18, 0.16, white, { at: [0, BASE + H - 0.1, FZ + 0.06] });
    for (let i = 0; i <= n; i++) {
      if (i % n === 0) continue;
      const x = (i - 2.5) * bay;
      b.cyl(0.34, 0.12, dome, { at: [x, BASE + H - 0.72, FZ + 0.02], rot: [Math.PI / 2, 0, 0], segs: 12 });
    }
    // roof
    const roofY = BASE + H + 0.25;
    if (!b.cutaway) b.box(HW * 2 - 1.4, 0.2, HD - 1.4, tint(white, -0.05), { at: [0, roofY, HZ] });
    else b.box(HW * 2 - 1.4 - 7, 0.2, HD - 1.4, tint(white, -0.05), { at: [-3.5, roofY, HZ] });
    // piers and cross arches inside
    for (const x of [-7.05, -2.35, 2.35, 7.05]) {
      b.box(1.0, H, 1.0, wall, { at: [x, BASE, HZ - 0.4] });
      b.box(0.8, 0.9, HD - 2, wall, { at: [x, BASE + H - 0.9, HZ] });
    }
    b.box(bay * n, 0.9, 0.8, wall, { at: [0, BASE + H - 0.9, HZ - 0.4] });
    // merlons, blunt and few
    for (const f of ['+z', '-z'] as const) b.kangura(HW * 2 - 0.8, 0.6, wall, { at: [0, BASE + H + 0.9, f === '+z' ? FZ - 0.35 : HZ - HD / 2 + 0.7], form: 'pointed', spacing: 1.35, t: 0.4 });
    // three low domes, the middle one a little larger
    b.indoDome(3.0, dome, { at: [0, roofY + 0.2, HZ], profile: 'shallow', rise: 0.72, drum: { h: 0.95, sides: 8, color: wall }, finial: 'kalash', finialColor: stone, segs: 18, rows: 6 });
    for (const x of b.cutaway ? [-8.2] : [-8.2, 8.2]) b.indoDome(2.4, dome, { at: [x, roofY + 0.2, HZ], profile: 'shallow', rise: 0.7, drum: { h: 0.75, sides: 8, color: wall }, finial: 'kalash', finialColor: stone, segs: 14, rows: 5 });

    // ---- the prayer wall inside: three plain niches; outside, two slim turrets mark the middle one
    const zq = HZ - HD / 2 + t;
    for (const x of [-9.4, -4.7, 0, 4.7, 9.4]) {
      b.archway(2.4, 3.9, white, { at: [x, BASE, zq + 0.16], t: 0.3, open: x === 0 ? 1.5 : 1.2, openH: x === 0 ? 3.2 : 2.7, shape: 'pointed', blind: shade });
    }
    b.stairs(0.9, 1.3, 2.0, 5, stone, { at: [2.0, BASE, zq + 1.1] });
    b.box(3.6, H + 1.2, 0.7, wall, { at: [0, BASE, HZ - HD / 2 - 0.1] });
    b.sym((s) => b.cyl(0.55, H + 2.6, wall, { at: [s * 1.9, BASE, HZ - HD / 2 - 0.2], rTop: 0.3, segs: 8 }));
    b.sym((s) => b.cone(0.34, 0.6, dome, { at: [s * 1.9, BASE + H + 2.6, HZ - HD / 2 - 0.2], segs: 8 }));

    // ---- the four corner towers: solid, tapering, capped with a small dome
    for (const z of [FZ - 0.2, HZ - HD / 2 + 0.2]) b.sym((s) => turret(b, 1.45, H + 2.7, [s * (HW + 0.2), BASE, z], wall, dome, 10));
    b.collider(HW * 2 + 1, t, { at: [0, 0, HZ - HD / 2 + t / 2] });
    b.sym((s) => {
      b.collider(t, HD, { at: [s * (HW - 0.25), 0, HZ] });
      b.collider(2.6, 2.6, { at: [s * (HW + 0.2), 0, FZ - 0.2] });
    });
    for (let i = 1; i < n; i++) b.collider(1.5, 1.4, { at: [(i - 2.5) * bay, 0, FZ - 0.6] });

    // ---- the court: a low wall round it, a pool for washing
    const cw = 1.5;
    b.sym((s) => {
      battered(b, 0.7, cw, z1 - 0.4 - (FZ + 1), 0.1, wall, [s * (PW / 2 - 0.75), BASE, (z1 - 0.4 + FZ + 1) / 2]);
      battered(b, PW / 2 - 3.3, cw, 0.7, 0.1, wall, [s * (PW / 4 + 1.25), BASE, z1 - 0.75]);
      b.collider(0.7, z1 - FZ - 1.4, { at: [s * (PW / 2 - 0.75), 0, (z1 - 0.4 + FZ + 1) / 2] });
      b.collider(PW / 2 - 3.3, 0.7, { at: [s * (PW / 4 + 1.25), 0, z1 - 0.75] });
    });
    pool(b, 5, 4, [0, BASE, 0.5], stone);

    // ---- the gate: a domed cube with two turrets, up a steep flight
    b.group({ at: [0, BASE, z1 - 1.7] }, () => {
      const g = 5.0, gh = 4.7;
      b.sym((s) => battered(b, 1.55, gh, g, 0.14, wall, [s * (g / 2 - 0.6), 0, 0]));
      for (const f of ['+z', '-z'] as const) b.archway(3.0, gh, white, { at: [0, 0, f === '+z' ? g / 2 - 0.55 : -g / 2 + 0.55], facing: f, t: 0.7, open: 1.9, openH: 3.4, shape: 'pointed', frame: true });
      b.box(2.1, 0.26, 0.4, stone, { at: [0, 2.35, g / 2 - 0.5] });
      b.box(g - 0.2, 0.2, g - 0.4, white, { at: [0, gh, 0] });
      b.kangura(g - 0.2, 0.5, wall, { at: [0, gh + 0.2, 0], d: g - 0.4, form: 'pointed', spacing: 1.2, t: 0.3 });
      b.indoDome(1.75, dome, { at: [0, gh + 0.2, 0], profile: 'shallow', rise: 0.72, drum: { h: 0.55, sides: 8, color: wall }, finial: 'kalash', finialColor: stone, segs: 14, rows: 5 });
      b.sym((s) => turret(b, 0.75, gh + 1.7, [s * (g / 2 + 0.1), 0, g / 2 - 0.2], wall, dome, 8));
    });
    b.sym((s) => b.collider(1.7, 5, { at: [s * 2.0, 0, z1 - 1.7] }));
    climb(b, 3.2, BASE, z1 - 0.1, z1 + 4.1, 11, stone);
    b.sym((s) => b.extrude([[z1 - 0.2, 0], [z1 + 4.2, 0], [z1 + 4.2, 0.3], [z1 - 0.2, BASE + 0.3]], 0.4, white, { at: [s * 1.8, 0, 0], rotY: -Math.PI / 2 }));

    // ---- a neem outside, lamps in the gate and the niche
    neem(b, 7.5, [-13.2, 0, 19.2], { seed: 5 });
    flat(b, [rectOutline(0, 0, 0.4, 0.5)], shade, { at: [1.95, BASE + 1.6, z1 + 0.78] });
    oilLamp(b, [1.95, BASE + 1.65, z1 + 0.85], 3.5, 0);
    oilLamp(b, [1.1, BASE + 1.7, zq + 0.42], 3.5, BASE);
  },
};
