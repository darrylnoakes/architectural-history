import * as THREE from 'three';
import { P, car, lamp, mix, tint, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import { bays, lettering, lorry, textWidth, trolleys } from './retail';

/** A steel palisade fence along X from x0 to x1 at z: flat pales with pointed heads, and two rails. */
function palisade(b: Builder, x0: number, x1: number, z: number, h: number, color: number, y = 0): void {
  const pos: number[] = [];
  const pw = 0.07;
  for (let x = x0 + 0.1; x < x1; x += 0.3) {
    const l = x - pw;
    const r = x + pw;
    const t = h - 0.18;
    pos.push(l, y, 0, r, y, 0, r, y + t, 0, l, y, 0, r, y + t, 0, l, y + t, 0, l, y + t, 0, r, y + t, 0, x, y + h, 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  b.add(g, color, { at: [0, 0, z] });
  for (const ry of [0.35, h - 0.5]) b.box(x1 - x0, 0.08, 0.06, tint(color, -0.1), { at: [(x0 + x1) / 2, y + ry, z - 0.05] });
  for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / Math.max(1, Math.round((x1 - x0) / 2.75))) {
    b.box(0.1, h - 0.1, 0.1, tint(color, -0.1), { at: [x, y, z - 0.08] });
  }
  b.collider(x1 - x0, 0.3, { at: [(x0 + x1) / 2, 0, z] });
}

interface Unit {
  x0: number;
  x1: number;
  eave: number;
  colour: number;
  name: string;
  /** Shape of the sign gable's head. */
  head: 'pediment' | 'arch' | 'step';
  /** Width of the sign gable and of the glazed entrance below it. */
  sign: number;
  /** Centre of the entrance along X, from the middle of the unit. */
  door: number;
}

export const retailPark: BuildingDef = {
  id: 'retail-park',
  name: 'Retail park',
  style: 'Commercial shed',
  date: 'c. 1993',
  summary:
    'Retail warehouses, big sheds selling goods too bulky to carry home without a car, first appeared by main roads and on industrial estates in the 1970s; from the 1980s developers grouped them round shared car parks as retail parks. ' +
    'Each unit is a standard shed of steel portal frames clad in profiled metal, cheap, quick to put up and easy to re-let, and the architecture is reduced to a coloured sign gable over each entrance and a canopy to tie the row together. ' +
    'With the superstore they drew shopping out of the town centre for the car, until revised national planning guidance (PPG6, 1996) told councils to look for sites in town centres first: the turn that the market pavilion of 2005 belongs to.',
  materials: ['steel portal frames', 'profiled steel cladding', 'facing brick plinth', 'aluminium glazing', 'tarmac'],
  lookFor: [
    { label: 'Portal-frame shed', note: 'A frame of steel portals spanning the whole unit under a very shallow roof, with plastic-coated steel sheet for walls and roof and a low brick plinth.', at: [28.3, 4.4, -7.0] },
    { label: 'Sign gable', note: 'A tall false front in the shop’s colours rises above the roof over each entrance, to be read from a car on the by-pass.', at: [-13.5, 10.6, 1.5] },
    { label: 'Walkway canopy', note: 'One continuous canopy on slim steel columns joins the units and shelters shoppers between the doors and the car park.', at: [4.0, 4.2, 4.6] },
    { label: 'Pylon sign', note: 'A tall sign at the entrance lists the tenants; the panels are changed when a unit is re-let.', at: [-28.2, 9.6, 17.0] },
    { label: 'Service yard', note: 'Behind a steel palisade fence, lorries deliver to roller-shutter doors at the back, out of the shoppers’ sight.', at: [-12.0, 4.4, -18.4] },
  ],
  modelledOn: 'The retail parks built round English towns in the late 1980s and early 1990s, as a type; the shop names are invented',
  influences: ['american-postmodern'],
  build(b) {
    const ZF = 1.0; // front of the units
    const ZB = -15.0; // back of the units
    const D = ZF - ZB;
    const clad = mix(P.cladWhite, P.cladGrey, b.pick([0.22, 0.3]));
    const cladLine = tint(clad, -0.08);
    const roof = mix(P.cladGrey, P.cladWhite, 0.25);
    const brick = b.pick([P.brickBuff, mix(P.brickRed, P.brickBuff, 0.4)]);
    const steelwork = mix(P.cladGreen, P.doorGreen, 0.5);
    const units: Unit[] = [
      { x0: -22, x1: -2, eave: 6.8, colour: mix(P.cladRed, P.cladYellow, 0.55), name: 'FIXWELL', head: 'pediment', sign: 10, door: -1.5 },
      { x0: -2, x1: 12, eave: 6.0, colour: P.cladGreen, name: 'RUGWISE', head: 'arch', sign: 8, door: 0 },
      { x0: 12, x1: 28, eave: 6.2, colour: P.cladBlue, name: 'OHMS', head: 'step', sign: 7, door: 1.5 },
    ];
    const T = 0.06;

    // ---- ground
    b.box(60, 0.06, 44, P.tarmac, { jitter: false });
    b.box(50.6, 0.14, 4.2, P.paving, { at: [3, 0, ZF + 2.0], jitter: false });
    b.box(50.4, 0.1, 7.2, P.concrete, { at: [3, 0, -18.4], jitter: false });

    // ---- the three sheds
    for (const u of units) {
      const w = u.x1 - u.x0;
      const cx = (u.x0 + u.x1) / 2;
      const cz = (ZF + ZB) / 2;
      b.box(w, 2.0, D, brick, { at: [cx, 0, cz] });
      b.box(w + 0.02, u.eave - 2.0, D + 0.02, clad, { at: [cx, 2.0, cz] });
      for (let y = 2.6; y < u.eave - 0.8; y += 0.6) b.box(w + 0.05, 0.05, D + 0.05, cladLine, { at: [cx, y, cz], jitter: false });
      b.box(w + 0.1, 0.7, D + 0.1, u.colour, { at: [cx, u.eave - 0.7, cz] });
      b.box(w + 0.12, 0.12, D + 0.12, P.cladWhite, { at: [cx, u.eave - 0.82, cz] });
      const rise = (w / 2) * Math.tan((6 * Math.PI) / 180);
      b.gable(w, D, rise, roof, { at: [cx, u.eave, cz], ridge: 'z', overhang: 0.25, wall: clad, thick: 0.12 });
      // translucent rooflight strips on both slopes
      for (const s of [-1, 1]) for (const f of [0.3, 0.7]) {
        const x = cx + s * f * (w / 2);
        const y = u.eave + rise * (1 - f) + 0.06;
        b.box(1.4, 0.1, D - 3, tint(P.cladWhite, -0.03), { at: [x, y, cz], jitter: false });
      }
      b.collider(w, D, { at: [cx, 0, cz] });

      // the glazed entrance
      const dx = cx + u.door;
      const ew = u.sign - 2;
      b.box(ew, 3.1, 0.12, P.glassDark, { at: [dx, 0.14, ZF + 0.03], mat: 'glass' });
      for (let i = 0; i <= 4; i++) b.box(0.12, 3.1, 0.2, P.aluminium, { at: [dx - ew / 2 + (i * ew) / 4, 0.14, ZF + 0.05] });
      b.box(ew, 0.14, 0.2, P.aluminium, { at: [dx, 2.5, ZF + 0.05] });
      b.box(ew + 0.3, 0.24, 0.24, P.aluminium, { at: [dx, 3.2, ZF + 0.05] });
      b.panel(2.4, 2.35, P.glassDark, { at: [dx, 0.14, ZF + 0.14], facing: '+z', depth: 0.04, mat: 'glass' });
      // the sign gable: a false front in the shop's colour standing above the canopy
      const sw = u.sign;
      const H1 = u.head === 'pediment' ? 5.6 : 4.8;
      const head: [number, number][] =
        u.head === 'pediment'
          ? [[sw / 2, H1], [0, H1 + 1.8], [-sw / 2, H1]]
          : u.head === 'arch'
            ? Array.from({ length: 9 }, (_, i) => {
                const a = (i / 8) * Math.PI;
                return [(Math.cos(a) * sw) / 2, H1 + Math.sin(a) * 1.3] as [number, number];
              })
            : [[sw / 2, H1], [sw / 2 - 1.2, H1], [sw / 2 - 1.2, H1 + 0.9], [-sw / 2 + 1.2, H1 + 0.9], [-sw / 2 + 1.2, H1], [-sw / 2, H1]];
      const outline: [number, number][] = [[-sw / 2, 0], [sw / 2, 0], ...head];
      const y0 = 3.75;
      b.extrude(outline.map(([x, y]) => [x * 1.06, y + (y > 0 ? 0.25 : 0)] as [number, number]), 0.45, P.cladWhite, { at: [dx, y0, ZF + 0.35] });
      b.extrude(outline, 0.6, u.colour, { at: [dx, y0, ZF + 0.42] });
      const lh = Math.min(1.3, (sw - 1.6) / (textWidth(u.name, 1) + 0.01));
      lettering(b, u.name, lh, P.white, [dx, y0 + H1 - 1.2 - lh, ZF + 0.72], 0, true);
      b.box(sw * 0.8, 0.16, 0.06, P.white, { at: [dx, y0 + 1.2, ZF + 0.74], glow: true, jitter: false });
      // the back: a roller-shutter door with a dock, and a fire door
      const rx = cx + (u.door > 0 ? -w / 4 : w / 4);
      b.box(4.2, 1.2, 2.4, P.concrete, { at: [rx, 0, ZB - 1.2] });
      b.panel(3.4, 4.2, P.aluminium, { at: [rx, 1.2, ZB], facing: '-z', depth: 0.06 });
      for (let y = 1.8; y < 5.3; y += 0.7) b.panel(3.4, 0.04, tint(P.aluminium, -0.12), { at: [rx, y, ZB], facing: '-z', depth: 0.09 });
      b.box(4.6, 0.15, 1.6, u.colour, { at: [rx, 5.6, ZB - 0.8] });
      b.collider(4.2, 2.4, { at: [rx, 0, ZB - 1.2] });
      b.panel(1.1, 2.2, steelwork, { at: [cx - (rx - cx) * 0.8, 0.1, ZB], facing: '-z', depth: 0.06 });
    }
    // the end walls: a fire door each, and a door from the DIY shed to its garden centre
    b.panel(1.1, 2.2, steelwork, { at: [28, 0.1, -9], facing: '+x', depth: 0.06 });
    b.panel(3.0, 2.8, P.glassDark, { at: [-22, 0.14, -2.5], facing: '-x', depth: 0.05, mat: 'glass' });

    // ---- the shared canopy along the front
    const CX0 = -22.3;
    const CX1 = 28.3;
    const cw = CX1 - CX0;
    const ccx = (CX0 + CX1) / 2;
    b.box(cw, 0.4, 3.8, P.cladWhite, { at: [ccx, 3.35, ZF + 1.9] });
    b.box(cw + 0.04, 0.22, 3.84, steelwork, { at: [ccx, 3.45, ZF + 1.9] });
    b.box(cw - 0.4, 0.04, 0.5, P.windowLit, { at: [ccx, 3.32, ZF + 2.6], jitter: false });
    const ncol = 10;
    for (let i = 0; i <= ncol; i++) {
      const x = CX0 + 0.3 + (i * (cw - 0.6)) / ncol;
      b.cyl(0.12, 3.25, steelwork, { at: [x, 0.14, ZF + 3.5], segs: 8 });
      b.collider(0.3, 0.3, { at: [x, 0, ZF + 3.5] });
    }
    trolleys(b, 8, [-6.8, 0.14, ZF + 0.6], 0);
    trolleys(b, 7, [-6.1, 0.14, ZF + 0.6], 0);
    // bollards along the kerb
    for (let x = -21; x < 28; x += 4.8) b.box(0.18, 0.9, 0.18, P.black, { at: [x, 0.14, ZF + 3.85] });

    // ---- the garden centre beside the DIY shed: a fenced yard of plants
    {
      const gx0 = -29.6;
      const gx1 = -22;
      const gz0 = -13;
      const gz1 = ZF + 3.2;
      const fence = steelwork;
      const post = (x: number, z: number) => b.box(0.08, 2.4, 0.08, fence, { at: [x, T, z] });
      for (let z = gz0; z <= gz1 + 0.01; z += (gz1 - gz0) / 6) post(gx0, z);
      for (let x = gx0; x <= gx1 + 0.01; x += (gx1 - gx0) / 3) { post(x, gz0); post(x, gz1); }
      for (const y of [0.15, 1.2, 2.35]) {
        b.box(0.05, 0.05, gz1 - gz0, fence, { at: [gx0, T + y, (gz0 + gz1) / 2] });
        b.box(gx1 - gx0, 0.05, 0.05, fence, { at: [(gx0 + gx1) / 2, T + y, gz0] });
        b.box(gx1 - gx0 - 2.6, 0.05, 0.05, fence, { at: [(gx0 + gx1) / 2 - 1.3, T + y, gz1] });
      }
      for (let z = gz0 + 0.4; z < gz1; z += 0.8) b.box(0.02, 2.2, 0.02, tint(fence, 0.08), { at: [gx0, T + 0.15, z], jitter: false });
      b.collider(0.2, gz1 - gz0, { at: [gx0, 0, (gz0 + gz1) / 2] });
      b.collider(gx1 - gx0, 0.2, { at: [(gx0 + gx1) / 2, 0, gz0] });
      // a shade house of green netting on posts, benches of plants, shrubs in pots, compost on a pallet
      for (const x of [gx0 + 0.8, gx1 - 0.8]) for (const z of [gz0 + 0.8, gz0 + 6.8]) b.box(0.1, 2.8, 0.1, P.steel, { at: [x, T, z] });
      b.box(gx1 - gx0 - 1.2, 0.08, 6.6, tint(P.cladGreen, -0.15), { at: [(gx0 + gx1) / 2, 2.86, gz0 + 3.8] });
      b.loose(() => {
        for (const z of [gz0 + 2.0, gz0 + 4.8]) {
          b.box(gx1 - gx0 - 2.4, 0.75, 1.2, P.pine, { at: [(gx0 + gx1) / 2, T, z] });
          for (let x = gx0 + 1.6; x < gx1 - 1.2; x += 1.1) b.blob(0.32, b.pick([P.leaf, P.leafDark, P.hedge, P.doorRed, P.cladYellow]), { at: [x, 1.05, z], stretch: [1, 0.7, 1.4], detail: 0 });
        }
        for (const [x, z] of [[gx0 + 1.4, gz1 - 4.6], [gx0 + 3.2, gz1 - 5.4], [gx0 + 1.6, gz1 - 2.2]] as [number, number][]) {
          b.cyl(0.35, 0.5, P.terracotta, { at: [x, T, z], rTop: 0.42, segs: 7 });
          b.tree(2.6, { at: [x, 0.5, z], kind: b.pick(['conifer', 'round'] as const) });
        }
        b.box(1.2, 0.15, 1.0, P.pine, { at: [gx1 - 2.0, T, gz1 - 3.5] });
        for (let k = 0; k < 3; k++) b.box(1.1, 0.28, 0.9, P.cladGreen, { at: [gx1 - 2.0, T + 0.15 + k * 0.28, gz1 - 3.5] });
      });
    }

    // ---- the service yard: palisade fence and a lorry being unloaded
    palisade(b, -22, 28, -21.7, 2.4, steelwork, T);
    // the east end closed; the west end open as the gateway for lorries, with its gates folded back
    b.box(0.1, 2.4, 6.6, steelwork, { at: [28, T, -18.4] });
    b.collider(0.2, 6.6, { at: [28, 0, -18.4] });
    for (const z of [-21.7, -15.1]) b.box(0.14, 2.5, 0.14, steelwork, { at: [-22, T, z] });
    b.box(3.0, 2.2, 0.06, steelwork, { at: [-23.5, T + 0.1, -21.55] });
    b.box(3.0, 2.2, 0.06, steelwork, { at: [-23.5, T + 0.1, -15.25] });
    lorry(b, [-12.0, 0.1, -18.6], -Math.PI / 2, P.cladWhite, P.cladBlue, units[0].colour);
    b.collider(16, 2.6, { at: [-12.0, 0, -18.6] });
    b.loose(() => {
      b.box(1.0, 1.2, 1.2, P.oak, { at: [-2.4, 0.1, -17.0] }); // pallets of goods waiting
    });
    b.loose(() => b.box(1.0, 1.0, 1.2, P.cladWhite, { at: [-2.4, 0.1, -18.4] }));
    b.box(2.2, 1.6, 1.6, steelwork, { at: [24.8, 0.1, -19.6] }); // waste compactor

    // ---- the car park
    const PX0 = -25;
    const PN = 21;
    const PP = 2.5;
    bays(b, PN, PX0, PP, 7.4, 4.8, T);
    bays(b, PN, PX0, PP, 18.0, 4.8, T);
    b.box(PN * PP, 0.012, 0.1, P.white, { at: [PX0 + (PN * PP) / 2, T, 9.8], jitter: false });
    b.box(PN * PP, 0.012, 0.1, P.white, { at: [PX0 + (PN * PP) / 2, T, 15.6], jitter: false });
    // arrows in the aisle
    for (const x of [-16, 4, 20]) {
      b.box(2.4, 0.012, 0.25, P.white, { at: [x, T, 12.7], jitter: false });
      for (const s of [-1, 1]) b.box(0.9, 0.012, 0.25, P.white, { at: [x + 1.0, T, 12.7 + s * 0.3], rotY: s * 0.7, jitter: false });
    }
    // a trolley shelter
    {
      const x = PX0 + PP * 9.5;
      const z = 18.0;
      for (const s of [-1, 1]) for (const t of [-1, 1]) b.box(0.08, 2.2, 0.08, P.steel, { at: [x + s * 1.0, T, z + t * 2.0] });
      b.box(2.4, 0.1, 4.6, units[0].colour, { at: [x, 2.26, z] });
      trolleys(b, 8, [x - 0.4, T, z - 1.8], 0);
      trolleys(b, 6, [x + 0.4, T, z - 1.8], 0);
      b.collider(2.2, 4.2, { at: [x, 0, z] });
    }
    // cars of the early 1990s
    const colours = [P.cladRed, P.white, P.doorBlue, P.cladGrey, P.black, P.doorGreen, mix(P.cladBlue, P.white, 0.3), P.aluminium];
    for (let i = 0; i < PN; i++) {
      for (const [row, z, rot] of [[0, 7.4, Math.PI], [1, 18.0, 0]] as [number, number, number][]) {
        if (row === 1 && i === 9) continue;
        if (!b.chance(row === 0 ? 0.32 : 0.16)) continue;
        car(b, 'modern', b.pick(colours), [PX0 + PP * (i + 0.5), T, z + b.range(-0.2, 0.2)], rot + b.range(-0.04, 0.04));
      }
    }
    // the verge along the road, with trees and lamp columns
    b.box(55, 0.2, 1.6, P.grass, { at: [0, 0, 21.2] });
    for (const x of [-21, -8, 4, 16, 27]) b.tree(4.2, { at: [x, 0.2, 20.4], kind: 'round' });
    b.lasting(() => b.box(52, 0.8, 0.8, P.hedge, { at: [2.5, 0.2, 21.5] }));
    for (const x of [-15, 0, 15]) {
      b.box(0.7, 0.3, 0.7, P.concrete, { at: [x, 0, 15.3] });
      lamp(b, 'modern', [x, 0.3, 15.3], Math.PI);
      b.collider(0.7, 0.7, { at: [x, 0, 15.3] });
    }
    b.collider(55, 1.6, { at: [0, 0, 21.2] });

    // ---- the pylon sign at the entrance, listing the tenants
    {
      const at: Vec3 = [-28.2, 0, 16.6];
      b.box(0.9, 0.4, 0.9, P.concrete, { at });
      b.box(2.8, 9.2, 0.6, P.cladGrey, { at: [at[0], 0.4, at[2]] });
      b.box(2.9, 0.3, 0.7, P.cladWhite, { at: [at[0], 9.6, at[2]] });
      units.forEach((u, i) => {
        const y = 7.6 - i * 1.7;
        for (const s of [-1, 1]) b.box(2.4, 1.4, 0.06, u.colour, { at: [at[0], y, at[2] + s * 0.31] });
        for (const s of [-1, 1]) b.box(1.7, 0.22, 0.04, P.white, { at: [at[0], y + 0.6, at[2] + s * 0.35], glow: true, jitter: false });
      });
      b.box(2.4, 1.4, 0.7, P.cladWhite, { at: [at[0], 2.1, at[2]] });
      b.collider(2.8, 0.8, { at });
    }
  },
};
