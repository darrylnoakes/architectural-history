import * as THREE from 'three';
import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { ark, lampstandRelief, pews } from './shared';

const R = 9, CZ = -3.2, TOP = 7.6, FY = 0.9; // radius of the shell, its middle, crown, floor
const TAU = Math.PI * 2;
/** Foot of the shell round its edge: eight low arches, the feet between them on the plinth. */
const foot = (a: number) => FY + 0.05 + 2.35 * Math.pow(Math.abs(Math.cos(a * 4)), 0.75);
/** The part cut away to look in: from the front round to the right side. */
const A0 = Math.PI / 8, A1 = A0 + (Math.PI / 4) * 3;

/** A stretch of the shell from angle a0 to a1 (0 = the front, +Z), `inset` within its outer face. */
function shell(a0: number, a1: number, inset: number): THREE.BufferGeometry {
  const n = Math.max(1, Math.round(((a1 - a0) / TAU) * 64)), rows = 7, pos: number[] = [];
  const p = (i: number, j: number) => {
    const a = a0 + ((a1 - a0) * i) / n, y0 = foot(a), t = j / rows, r = R - inset, top = TOP - inset;
    // a squat dome: upright at the foot, flat at the crown, leaving a round eye
    const e = (y0 - FY) / (TOP - FY), u0 = Math.asin(Math.min(0.95, e)), u = u0 + (1.43 - u0) * t;
    const k = Math.pow(Math.cos(u), 0.82);
    return [Math.sin(a) * r * k, FY + (top - FY) * Math.sin(u), Math.cos(a) * r * k];
  };
  for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) pos.push(...p(i, j), ...p(i + 1, j), ...p(i + 1, j + 1), ...p(i, j), ...p(i + 1, j + 1), ...p(i, j + 1));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** The rim that closes the two skins along the foot. */
function rim(a0: number, a1: number, inset: number): THREE.BufferGeometry {
  const n = Math.max(1, Math.round(((a1 - a0) / TAU) * 64)), pos: number[] = [];
  const p = (i: number, s: number) => { const a = a0 + ((a1 - a0) * i) / n, y = foot(a), r = (R - s * inset) * Math.pow(Math.cos(Math.asin(Math.min(0.95, (y - FY) / (TOP - FY)))), 0.82); return [Math.sin(a) * r, y, Math.cos(a) * r]; };
  for (let i = 0; i < n; i++) pos.push(...p(i, 0), ...p(i + 1, 0), ...p(i + 1, 1), ...p(i, 0), ...p(i + 1, 1), ...p(i, 1));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

export const concreteSynagogue: BuildingDef = {
  id: 'concrete-synagogue',
  name: 'Modern synagogue',
  style: 'Late modern concrete',
  date: '1968',
  summary:
    'One dome of white concrete, with no windows, seems to float over a ring of glass. Daylight comes in low, under the edge of the shell, and from a slit at the crown, so the room is bright and shows nothing of the street. ' +
    'The architects have dropped every borrowed style, European gable and Eastern arch alike, and look for a form that belongs to no one country of origin. That suited a state which wanted one public manner for people from many places. ' +
    'Most new synagogues of these years were far plainer. This one stands for the few built with real ambition, and no such building is claimed for Lod or Ramla.',
  materials: ['white reinforced concrete', 'plate glass', 'paving of local limestone', 'timber, for the seats and ark'],
  modelledOn:
    'The idea is that of the Israel Goldstein Synagogue on the Givat Ram campus in Jerusalem, by Heinz Rau and David Reznik, finished in 1957: a white shell resting on arches, lit from below. This one is an invented building; the glass, the slit at the crown, the ramp, the court and the wall are not taken from it.',
  lookFor: [
    { label: 'Windowless shell', note: 'Two skins of concrete curved like an egg are stiff enough to stand without columns.', at: [-6.2, 5.6, CZ + 3] },
    { label: 'Eight low arches', note: 'The edge of the shell lifts between eight feet. Light enters under it and strikes the inside of the dome.', at: [-8.8, 2.6, CZ] },
    { label: 'Slit at the crown', note: 'A narrow strip of glass over the middle lets a line of sunlight down into the room. It points towards the ark.', at: [0, TOP + 0.3, CZ + 0.5] },
    { label: 'Wall with a lampstand', note: 'The one sign on the outside is a seven-branched lampstand in relief, standing apart from the building.', at: [-9.3, 2.8, 11.2] },
    { label: 'Ramp and court', note: 'The way in crosses a paved court and climbs gently, so that people arrive slowly from the street.', at: [0, 0.7, CZ + 12] },
  ],
  build(b) {
    const cut = b.cutaway, white = P.concreteWhite, pave = mix(P.mizziLimestone, P.concrete, 0.3), solid = { jitter: false as const };
    // ---- the court and the plinth, with a band of dark pebbles round it
    b.box(32.6, 0.1, 32.6, pave, { at: [0, 0, 0], ...solid });
    for (const x of [-12, -8, -4, 4, 8, 12]) b.box(0.08, 0.02, 9, tint(pave, -0.08), { at: [x, 0.1, 11.6], ...solid });
    for (const z of [8.4, 11.4, 14.4]) b.box(32, 0.02, 0.08, tint(pave, -0.08), { at: [0, 0.1, z], ...solid });
    b.cyl(10.6, 0.07, tint(P.basaltGalilee, 0.12), { at: [0, 0.1, CZ], segs: 32, ...solid });
    b.cyl(R + 0.25, FY - 0.1, P.concrete, { at: [0, 0.1, CZ], segs: 32, ...solid });
    // the ramp over the pebbles to the door under the front arch
    const z0 = CZ + R, z1 = z0 + 7;
    b.extrude([[z0 - 0.3, 0.1], [z1, 0.1], [z0 + 1.2, FY + 0.02], [z0 - 0.3, FY + 0.02]], 2.8, tint(P.concrete, 0.05), { at: [0, 0, 0], rotY: -Math.PI / 2, ...solid });
    b.sym((s) => {
      b.beam([s * 1.45, FY + 0.9, z0 + 1.2], [s * 1.45, 1.0, z1], 0.06, 0.06, P.steel, solid);
      for (const k of [0, 0.5, 1]) b.box(0.05, 0.9, 0.05, P.steel, { at: [s * 1.45, FY + (0.1 - FY) * k, z0 + 1.2 + 5.8 * k], ...solid });
    });

    // ---- the glass ring, set back under the arches; the door in it
    const gr = R - 1.1, seg = Math.PI / 4;
    for (let i = 0; i < 8; i++) {
      const open = cut && (i === 1 || i === 2 || i === 3), a = i * seg;
      const lie = { start: a - seg / 2, sweep: seg, segs: 5, jitter: false };
      // the shell's arches spring at the odd eighths: a pane fills each
      if (!open) b.lathe([[gr, FY], [gr, FY + 2.6]], P.glassDark, { at: [0, 0, CZ], ...lie, mat: 'glass' });
      for (const k of [-0.5, 0]) if (!open) b.box(0.09, 2.5, 0.09, P.bronze, { at: [Math.sin(a + k * seg) * (gr + 0.03), FY, CZ + Math.cos(a + k * seg) * (gr + 0.03)], rotY: a + k * seg, ...solid });
    }
    b.box(1.9, 2.05, 0.14, P.larch, { at: [0, FY, CZ + gr + 0.08], ...solid });
    b.box(0.05, 2.05, 0.18, P.bronze, { at: [0, FY, CZ + gr + 0.09], ...solid });

    // ---- the shell: an outer skin and an inner one
    const arcs: [number, number][] = cut ? [[A1, A0 + TAU]] : [[A1, A0 + TAU], [A0, A1]];
    for (const [a, c] of arcs) {
      b.add(shell(a, c, 0), white, { at: [0, 0, CZ], ...solid });
      if (cut) b.add(shell(a, c, 0.35), tint(white, 0.03), { at: [0, 0, CZ], ...solid });
      b.add(rim(a, c, 0.35), tint(white, -0.05), { at: [0, 0, CZ], ...solid });
    }
    // the slit: a long low light over the crown
    b.cyl(2.1, 0.22, tint(white, 0.02), { at: [0, TOP - 0.24, CZ], rTop: 1.7, segs: 24, ...solid });
    b.box(1.5, 0.3, 4.0, white, { at: [0, TOP - 0.2, CZ], ...solid });
    b.box(0.5, 0.16, 3.7, P.glassDark, { at: [0, TOP + 0.06, CZ], mat: 'glass', ...solid });

    // ---- inside: seats in curved rows, the reading desk, the ark towards Jerusalem, a wooden screen
    b.cyl(gr - 0.05, 0.05, P.pine, { at: [0, FY, CZ], segs: 24, ...solid });
    const fy = FY + 0.05;
    const inside = () => {
      b.cyl(2.2, 0.3, tint(pave, 0.05), { at: [0, fy, CZ - 5], segs: 16, ...solid });
      ark(b, 1.8, 2.5, [0, fy + 0.3, CZ - 6.3], P.larch, P.shutterBlueLevant);
      b.cyl(1.4, 0.3, tint(P.larch, -0.05), { at: [0, fy, CZ - 0.6], segs: 8, ...solid });
      b.box(1.3, 0.95, 0.6, P.larch, { at: [0, fy + 0.3, CZ - 1], ...solid });
      b.sym((s) => b.group({ at: [s * 4.2, fy, CZ - 1.2], rotY: s * 0.75 }, () => pews(b, 2.9, 0, 0, [-1.8, -0.7, 0.4, 1.5], P.larch)));
      pews(b, 5, 0, fy, [CZ + 2.2, CZ + 3.3], P.larch);
      b.box(7.4, 1.5, 0.08, P.larch, { at: [0, fy, CZ + 4.3], ...solid });
      pews(b, 4.6, 0, fy, [CZ + 5.4], P.larch);
      b.cyl(0.12, 0.2, P.windowLit, { at: [0, fy + 3.6, CZ - 5.2], segs: 6, ...solid });
    };
    if (cut) inside();

    // ---- the wall with the lampstand, benches, planting, lights at the feet
    b.box(7, 4.4, 0.45, P.concreteRaw, { at: [-9.3, 0.1, 10.9], ...solid });
    for (const y of [1.2, 2.3, 3.4]) b.box(7.02, 0.03, 0.47, tint(P.concreteRaw, -0.09), { at: [-9.3, y, 10.9], ...solid });
    lampstandRelief(b, 2.9, [-9.3, 0.75, 11.125], tint(P.bronze, 0.05));
    for (const x of [6.5, 11]) b.box(2.8, 0.42, 0.6, P.concreteWhite, { at: [x, 0.1, 11.6], ...solid });
    b.box(9, 0.45, 2, white, { at: [9.3, 0.1, 14.6], ...solid });
    b.box(8.6, 0.06, 1.6, P.soil, { at: [9.3, 0.52, 14.6], ...solid });
    b.lasting(() => { for (const x of [6, 8, 10.2, 12.4]) b.blob(0.6, P.oliveLeaf, { at: [x, 0.9, 14.6], stretch: [1.4, 0.7, 1.1], detail: 0 }); });
    b.tree(5, { at: [12.6, 0.1, -13.2], kind: 'olive' });
    b.tree(4.4, { at: [-13, 0.1, -13], kind: 'olive' });
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) * seg, x = Math.sin(a) * 10, z = CZ + Math.cos(a) * 10;
      b.box(0.3, 0.16, 0.3, P.windowLit, { at: [x, 0.17, z], rotY: a, ...solid });
      b.light([Math.sin(a) * 9.9, 0.15, CZ + Math.cos(a) * 9.9], 2.8, 0xfff0d8);
    }
    b.box(0.4, 0.14, 0.25, P.windowLit, { at: [-9.3, 0.1, 12.4], ...solid });
    b.light([-9.3, 0.1, 12.2], 4, 0xfff0d8);

    b.collider(17.2, 9, { at: [0, 0, CZ] });
    b.collider(9, 17.2, { at: [0, 0, CZ] });
    b.collider(14, 14, { at: [0, 0, CZ], rotY: Math.PI / 4 });
    b.collider(7, 0.45, { at: [-9.3, 0, 10.9] });
    b.collider(9, 2, { at: [9.3, 0, 14.6] });
  },
};
