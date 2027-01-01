import { P, lamp, tint, type BuildingDef, type Builder } from '@ah/kit';
import { lin, loadedPallet, pallets, ribs, rise, van } from './shared';

interface Unit {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  h: number;
  clad: number;
}

const PITCH = 10; // degrees: the low roofs of steel sheet

/** One unit: a shed of ribbed steel sheet on steel portal frames, gabled to the front (+Z). */
function shed(b: Builder, u: Unit): void {
  const w = u.x1 - u.x0;
  const d = u.z1 - u.z0;
  const xc = (u.x0 + u.x1) / 2;
  const zc = (u.z0 + u.z1) / 2;
  const r = rise(w, PITCH);
  const rib = tint(u.clad, -0.1);
  b.box(w, 0.5, d, P.concrete, { at: [xc, 0, zc] }); // the concrete upstand at the foot
  b.box(w - 0.04, u.h - 0.5, d - 0.04, u.clad, { at: [xc, 0.5, zc] });
  ribs(b, w, u.h - 0.5, 0.8, rib, [xc, 0.5, u.z1 - 0.02], '+z');
  ribs(b, w, u.h - 0.5, 0.8, rib, [xc, 0.5, u.z0 + 0.02], '-z');
  ribs(b, d, u.h - 0.5, 0.8, rib, [u.x0 + 0.02, 0.5, zc], '-x');
  ribs(b, d, u.h - 0.5, 0.8, rib, [u.x1 - 0.02, 0.5, zc], '+x');
  b.gable(w + 0.3, d + 0.3, r, tint(P.cladGrey, 0.18), { at: [xc, u.h, zc], ridge: 'z', overhang: 0.1, wall: u.clad, thick: 0.1 });
  // translucent rooflights in the sheeting, two strips each side
  const a = Math.atan2(r, w / 2);
  b.sym((s) => {
    for (const t of [0.3, 0.65]) {
      const x = xc + s * (w / 2) * (1 - t);
      const y = u.h + r * t + 0.08;
      b.box(1.0, 0.04, d - 2.0, 0xe6ecea, { at: [x, y, zc], rot: [0, 0, -s * a], jitter: false });
    }
  });
  // the corner trims and the eaves gutters
  for (const x of [u.x0, u.x1]) for (const z of [u.z0, u.z1]) b.box(0.18, u.h, 0.18, tint(u.clad, -0.2), { at: [x, 0, z], jitter: false });
  b.sym((s) => b.box(0.2, 0.18, d + 0.3, P.cladGrey, { at: [xc + s * (w / 2 + 0.15), u.h - 0.18, zc], jitter: false }));
  b.collider(w, d, { at: [xc, 0, zc] });
}

/** A goods door in the front of a unit: steel panels that rise on rails, in a coloured frame. */
function goodsDoor(b: Builder, x: number, z: number, w: number, h: number, color: number, kind: 'sectional' | 'roller'): void {
  b.panel(w + 0.4, h + 0.3, P.cladGrey, { at: [x, 0, z], facing: '+z', depth: 0.05 });
  b.panel(w, h, color, { at: [x, 0, z], facing: '+z', depth: 0.09 });
  if (kind === 'sectional') {
    for (const y of lin(5, 0, h).slice(1, -1)) b.panel(w, 0.06, tint(color, -0.14), { at: [x, y, z], facing: '+z', depth: 0.11 });
    b.panel(w * 0.7, 0.4, P.windowDark, { at: [x, h * 0.62, z], facing: '+z', depth: 0.11 });
  } else {
    for (const y of lin(14, 0.2, h - 0.2)) b.panel(w, 0.03, tint(color, -0.12), { at: [x, y, z], facing: '+z', depth: 0.11 });
    b.box(w + 0.4, 0.5, 0.5, tint(color, -0.06), { at: [x, h + 0.3, z + 0.25] }); // the roller box
  }
}

/** A single-storey office of rendered concrete block with a flat roof behind a parapet. */
function office(b: Builder, x0: number, x1: number, z0: number, z1: number, render: number, trim: number, door: 'left' | 'right'): void {
  const w = x1 - x0;
  const d = z1 - z0;
  const xc = (x0 + x1) / 2;
  const zc = (z0 + z1) / 2;
  const h = 3.4;
  b.box(w, h, d, render, { at: [xc, 0, zc] });
  b.box(w + 0.12, 0.35, d + 0.12, trim, { at: [xc, h - 0.35, zc], jitter: false }); // the parapet coping
  b.box(w - 0.4, 0.06, d - 0.4, P.asphalt, { at: [xc, h - 0.1, zc], jitter: false });
  // a band of windows in brown aluminium frames on the front and the open side
  const dx = door === 'left' ? 1.0 : -1.0;
  b.box(w - 3.0, 1.2, 0.08, P.windowDark, { at: [xc - dx * 0.5, 1.0, z1 + 0.02], jitter: false });
  for (const x of lin(Math.round((w - 3) / 1.2) + 1, xc - dx * 0.5 - (w - 3) / 2, xc - dx * 0.5 + (w - 3) / 2)) b.box(0.08, 1.24, 0.12, 0x4a3a2e, { at: [x, 0.98, z1 + 0.04], jitter: false });
  b.box(w - 3.0, 0.08, 0.14, 0x4a3a2e, { at: [xc - dx * 0.5, 0.96, z1 + 0.04], jitter: false });
  const dxp = door === 'left' ? x0 + 0.9 : x1 - 0.9;
  b.panel(1.0, 2.2, P.glassDark, { at: [dxp, 0, z1], facing: '+z', depth: 0.06 });
  b.panel(1.2, 2.3, 0x4a3a2e, { at: [dxp, 0, z1], facing: '+z', depth: 0.04 });
  b.box(1.8, 0.12, 1.0, P.concreteWhite, { at: [dxp, 2.5, z1 + 0.5] }); // the little door canopy
  const side = door === 'left' ? x0 : x1;
  b.window(2.4, 1.2, { at: [side, 1.0, zc], facing: door === 'left' ? '-x' : '+x', frame: 0x4a3a2e, glass: P.windowDark, bars: [2, 1], border: 0.08 });
  b.collider(w, d, { at: [xc, 0, zc] });
}

export const zoneArtisanale: BuildingDef = {
  id: 'zone-artisanale',
  name: 'Units of a zone artisanale',
  style: 'Steel-framed industrial shed',
  date: 'c. 1976',
  summary:
    'From the late 1960s town after town laid out a zone d’activités on farmland by a main road: plots served with a road, drains and power, sold or let to small firms (builders, joiners, plumbers, printers, a garage) moving out of cramped yards in the old town. ' +
    'A firm paid its business tax, the patente and from 1976 the taxe professionnelle, much of it to the commune where it stood, so every commune wanted a zone of its own. ' +
    'Each firm built the cheapest large room there is: a row of steel portal frames clad in ribbed steel sheet (bac acier), coloured in the factory, with a low office of rendered concrete block in front and a wide door for vans. ' +
    'Nothing here needs the railway or a chimney: power comes by cable and goods by road.',
  materials: ['steel portal frames', 'ribbed steel sheet (bac acier)', 'translucent roof sheets', 'rendered concrete block', 'asphalt'],
  lookFor: [
    { label: 'Ribbed steel cladding (bac acier)', note: 'Thin steel sheet rolled into ribs for stiffness and coated in colour at the factory: walls and roof in one cheap, quick skin.', at: [-19.2, 3.5, -5.0] },
    { label: 'Steel portal frames', note: 'The shed is a row of these rigid steel frames, each a pair of posts and a low pitched rafter joined stiffly at the knees; here the next bays wait for their cladding.', at: [10.5, 6.8, -10.6] },
    { label: 'Office of rendered blockwork', note: 'A low flat-roofed office of concrete block, rendered, with a strip of windows: the firm’s front door and its desk.', at: [-15.5, 2.0, 8.1] },
    { label: 'Goods doors', note: 'Wide steel doors that roll up, or fold up in hinged sections, let a van drive straight into the workshop.', at: [-7.0, 4.6, 3.1] },
    { label: 'Board of the firms', note: 'At the entrance a board lists the firms of the zone, one coloured strip each.', at: [0.0, 3.0, 12.4] },
  ],
  build(b) {
    const cladA = b.pick([P.cladBlue, 0x8a6a4c, tint(P.cladBlue, 0.06)]);
    const cladB = b.pick([0xd9c79a, P.cladGreen, 0xd9c79a]);
    const render = b.pick([P.whiteRender, P.enduitGris, P.pebbledash]);

    // the ground: an asphalt yard, a concrete kerb, a grass verge with young trees by the road
    b.box(40, 0.05, 28, P.tarmac, { jitter: false });
    b.box(40, 0.07, 2.2, P.grass, { at: [0, 0, 12.9], jitter: false });
    b.box(6.0, 0.08, 2.3, P.tarmac, { at: [0, 0, 12.9], jitter: false }); // the entrance
    for (const x of [-15, -8, 8, 15]) b.tree(4.5, { at: [x, 0.07, 12.9], kind: 'round' });
    for (const x of [-11, -10, -9]) b.box(0.12, 0.01, 4.5, P.white, { at: [x - 4, 0.06, 10.0], jitter: false });

    // ---- unit A: a blue (or brown) shed and its office at the front left
    const A: Unit = { x0: -19.2, x1: -3.2, z0: -13.2, z1: 3.0, h: 6.0, clad: cladA };
    shed(b, A);
    goodsDoor(b, -7.0, A.z1, 4.0, 4.4, P.cladWhite, 'roller');
    office(b, -19.2, -11.8, A.z1, 8.0, render, cladA, 'left');
    b.panel(1.0, 2.2, tint(cladA, -0.15), { at: [A.x1, 0, -8.0], facing: '+x' });

    // ---- unit B: a sand-coloured (or green) shed, with two bare frames where it is being extended
    const B: Unit = { x0: 3.0, x1: 19.4, z0: -8.0, z1: 2.0, h: 6.4, clad: cladB };
    shed(b, B);
    goodsDoor(b, 6.4, B.z1, 3.6, 4.2, P.cladRed, 'sectional');
    goodsDoor(b, 11.0, B.z1, 3.6, 4.2, P.cladRed, 'sectional');
    office(b, 13.4, 19.4, B.z1, 6.8, render, P.cladRed, 'right');
    // the bare frames: posts and rafters joined stiffly at the knees, purlins and bracing
    const bw = B.x1 - B.x0;
    const bxc = (B.x0 + B.x1) / 2;
    const br = rise(bw, PITCH);
    const steel = P.cladRed;
    for (const z of [B.z0 - 2.6, B.z0 - 5.2]) {
      b.sym((s) => {
        b.box(0.3, B.h, 0.25, steel, { at: [bxc + s * (bw / 2 - 0.15), 0, z] });
        b.beam([bxc + s * (bw / 2 - 0.15), B.h - 0.3, z], [bxc, B.h + br - 0.1, z], 0.25, 0.45, steel);
        b.beam([bxc + s * (bw / 2 - 0.3), B.h - 1.4, z], [bxc + s * (bw / 2 - 2.0), B.h - 0.05, z], 0.18, 0.18, steel); // the haunch
      });
      b.box(1.0, 0.1, 1.0, P.concrete, { at: [bxc - bw / 2 + 0.15, 0, z] });
      b.box(1.0, 0.1, 1.0, P.concrete, { at: [bxc + bw / 2 - 0.15, 0, z] });
    }
    const a = Math.atan2(br, bw / 2);
    b.sym((s) => {
      for (const t of [0.05, 0.35, 0.65, 0.95]) {
        const x = bxc + s * (bw / 2 - 0.15) * (1 - t);
        b.box(0.12, 0.18, 5.4, P.steel, { at: [x, B.h + br * t + 0.05, B.z0 - 2.6], rot: [0, 0, -s * a], jitter: false });
      }
      b.beam([bxc + s * (bw / 2 - 0.15), 0.2, B.z0 - 0.1], [bxc + s * (bw / 2 - 0.15), B.h - 0.5, B.z0 - 2.6], 0.06, 0.06, P.steel);
      b.box(0.14, 0.2, 5.4, P.steel, { at: [bxc + s * (bw / 2 - 0.15), B.h - 0.3, B.z0 - 2.6], jitter: false }); // eaves beam
    });
    b.box(bw, 0.12, 5.8, P.concrete, { at: [bxc, 0, B.z0 - 2.9] }); // the new slab
    // a stack of cladding sheets waiting
    b.loose(() => { b.box(1.1, 0.5, 6.0, cladB, { at: [B.x0 - 1.0, 0, B.z0 - 3.0] }); });

    // ---- the board at the entrance, listing the firms
    b.group({ at: [0, 0, 12.4] }, () => {
      b.sym((s) => b.box(0.14, 3.6, 0.14, P.cladGrey, { at: [s * 1.2, 0, 0] }));
      b.box(2.6, 2.6, 0.1, P.cladWhite, { at: [0, 1.0, 0] });
      b.box(2.6, 0.5, 0.14, P.cladBlue, { at: [0, 3.1, 0] });
      const firms = [cladA, P.cladRed, P.cladGreen, P.cladYellow, cladB, P.doorBlue];
      firms.forEach((c, i) => {
        b.box(2.2, 0.26, 0.04, c, { at: [0, 2.7 - i * 0.28, 0.07], jitter: false });
        b.box(2.2, 0.26, 0.04, c, { at: [0, 2.7 - i * 0.28, -0.07], jitter: false });
      });
    });
    lamp(b, 'modern', [-3.0, 0.05, 11.4], Math.PI);

    // ---- vans, pallets, a skip
    van(b, P.white, [-7.0, 0.05, 7.6], Math.PI);
    van(b, b.pick([P.cladYellow, P.doorBlue, P.cladRed]), [9.0, 0.05, 8.4], 0.2);
    pallets(b, [-1.8, 0.05, -2.0], 8);
    pallets(b, [-1.8, 0.05, -3.2], 5);
    for (const [i, z] of [-6.0, -7.1, -8.2].entries()) loadedPallet(b, [-1.6, 0.05, z], i === 1 ? 0x9fb0b8 : 0xb08d5a);
    b.loose(() => {
      b.group({ at: [1.0, 0.05, -11.6] }, () => {
        b.extrude([[-1.6, 0], [1.6, 0], [2.0, 1.4], [-2.0, 1.4]], 1.8, 0x3f6a4a, {});
        b.box(3.0, 0.15, 1.6, P.castIron, { at: [0, 0, 0] });
      });
    });
    b.collider(4.0, 1.9, { at: [1.0, 0, -11.6] });
  },
};
