import { P, car, linspace, tint, type Builder, type BuildingDef } from '@ah/kit';
import { onFace, patches, quads } from './shared';

/** Vertical cedar boards on a wall face in the local face frame: alternate boards a shade darker. */
function cedarBoards(b: Builder, w: number, y0: number, h: number, color: number): void {
  const n = Math.floor(w / 0.2);
  const r: [number, number, number, number][] = [];
  for (let i = 0; i < n; i += 2) {
    const x = -w / 2 + (i + 0.5) * (w / n);
    r.push([x - w / n / 2 + 0.02, y0, x + w / n / 2 - 0.02, y0 + h]);
  }
  quads(b, r, 0.012, tint(color, -0.07));
}

/** Floor-to-ceiling glass in thin dark steel frames, in the local face frame from x0 to x1. */
function glassWall(b: Builder, x0: number, x1: number, y0: number, y1: number, steel: number, step = 2.0): void {
  quads(b, [[x0, y0, x1, y1]], 0.0, P.glass, { mat: 'glass' });
  const n = Math.max(1, Math.round((x1 - x0) / step));
  const r: [number, number, number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    r.push([x - 0.04, y0, x + 0.04, y1]);
  }
  r.push([x0, y0, x1, y0 + 0.07], [x0, y1 - 0.07, x1, y1]);
  quads(b, r, 0.02, steel);
}

export const glassPavilionHouse: BuildingDef = {
  id: 'glass-pavilion-house',
  name: 'Contemporary architect’s house',
  style: 'Contemporary',
  date: 'c. 2012',
  summary:
    'A house of the 2010s for a household that can choose its architect: flat roofs, walls of glass from floor to ceiling, and a few honest materials, cedar boards left to weather, dark steel and a long wall of the local fieldstone that the first stone house was built of. ' +
    'The wall is the spine of the plan. On the street side it shelters a closed cedar box of bedrooms and garage; on the garden side the living room is a glass pavilion under a thin roof that overhangs far enough to keep the summer sun off, opening on to a terrace and a lap pool. ' +
    'Double glazing with coatings that reflect heat makes so much glass possible, though it still costs more energy than a wall; solar panels on the upper roof pay some of it back. The ideas of the 1930s, the open plan and the flat roof, come back with a care for site, sun and materials.',
  materials: ['fieldstone', 'western red cedar boards', 'steel frame painted dark grey', 'insulated low-emissivity glass', 'concrete', 'solar panels'],
  influences: ['modernists-arrive'],
  lookFor: [
    { label: 'Fieldstone wall', note: 'A long wall of local stone runs through the house and out into the garden, tying the building to its site.', at: [-10.0, 2.6, 4.3] },
    { label: 'Floor-to-ceiling glass', note: 'Whole walls of insulated glass in slim dark steel frames, so the living room opens on to the garden.', at: [-2.0, 1.8, -3.1] },
    { label: 'Deep overhang', note: 'The thin flat roof reaches out beyond the glass to shade it from the high summer sun but let in the low winter sun.', at: [4.6, 3.6, -4.2] },
    { label: 'Cedar cladding', note: 'Boards of red cedar, left unpainted to weather to silver-grey.', at: [5.0, 2.0, 10.1] },
    { label: 'Lap pool', note: 'A long, narrow pool for swimming lengths, set along the terrace.', at: [-1.0, 0.4, -8.0] },
  ],
  build(b) {
    const cedar = b.pick([P.cedar, tint(P.cedar, -0.05), tint(P.cedar, 0.04)]);
    const steel = b.pick([0x2b2e32, 0x33363a]);
    const stone = b.pick([P.fieldstone, P.fieldstoneWarm]);
    const conc = P.concreteWhite;

    // ---- the fieldstone spine wall, running out beyond the house at both ends
    const wz = 3.9;
    const wx0 = -12.4;
    const wx1 = 10.4;
    const wH = 3.8;
    b.box(wx1 - wx0, wH, 0.6, stone, { at: [(wx0 + wx1) / 2, 0, wz] });
    b.box(wx1 - wx0 + 0.04, 0.08, 0.64, tint(stone, -0.1), { at: [(wx0 + wx1) / 2, wH, wz] });
    for (const [f, z] of [['+z', wz + 0.3], ['-z', wz - 0.3]] as const) {
      onFace(b, f, [(wx0 + wx1) / 2, 0, z], () => patches(b, wx1 - wx0, wH - 0.1, 0, stone, 60));
    }

    // ---- the glass living pavilion on the garden side
    const gx0 = -6.5;
    const gx1 = 6.5;
    const gz0 = -3.0;
    const gz1 = wz - 0.3;
    const gH = 3.3;
    b.box(gx1 - gx0 + 4.0, 0.3, gz1 - gz0 + 3.4, conc, { at: [(gx0 + gx1) / 2, 0, (gz0 + gz1) / 2 - 1.7] });
    onFace(b, '-z', [0, 0, gz0], () => glassWall(b, gx0, gx1, 0.3, gH, steel));
    onFace(b, '-x', [gx0, 0, (gz0 + gz1) / 2], () => glassWall(b, -(gz1 - gz0) / 2, (gz1 - gz0) / 2, 0.3, gH, steel));
    onFace(b, '+x', [gx1, 0, (gz0 + gz1) / 2], () => glassWall(b, -(gz1 - gz0) / 2, (gz1 - gz0) / 2, 0.3, gH, steel));
    for (const [x, z] of [[gx0, gz0], [gx1, gz0], [0, gz0]]) b.box(0.16, gH - 0.3, 0.16, steel, { at: [x, 0.3, z] });
    // inside: a kitchen island, a long sofa, a fireplace block against the stone wall
    b.box(3.0, 0.95, 1.0, P.white, { at: [3.0, 0.3, 0.6] });
    b.loose(() => {
      b.box(3.2, 0.45, 1.0, P.clapboardGrey, { at: [-3.0, 0.3, -0.8] });
    });
    b.box(2.2, 2.4, 0.7, stone, { at: [-3.0, 0.3, gz1 - 0.35] });
    // the thin roof slab with its deep overhang and dark steel fascia
    const ov = 1.6;
    const rx0 = gx0 - ov;
    const rx1 = gx1 + ov * 0.6;
    const rz0 = gz0 - ov;
    const rz1 = wz + 0.4;
    b.box(rx1 - rx0, 0.32, rz1 - rz0, conc, { at: [(rx0 + rx1) / 2, gH, (rz0 + rz1) / 2] });
    b.box(rx1 - rx0 + 0.06, 0.34, rz1 - rz0 + 0.06, steel, { at: [(rx0 + rx1) / 2, gH - 0.01, (rz0 + rz1) / 2], jitter: false });
    b.box(rx1 - rx0 - 0.4, 0.06, rz1 - rz0 - 0.4, P.gravel, { at: [(rx0 + rx1) / 2, gH + 0.33, (rz0 + rz1) / 2] });

    // ---- the closed cedar box on the street side: entrance, bedrooms, garage
    const cx0 = -3.0;
    const cx1 = 9.6;
    const cz0 = wz + 0.3;
    const cz1 = 10.0;
    const cH = 3.4;
    const cxc = (cx0 + cx1) / 2;
    const czc = (cz0 + cz1) / 2;
    b.box(cx1 - cx0, cH, cz1 - cz0, cedar, { at: [cxc, 0, czc] });
    onFace(b, '+z', [cxc, 0, cz1], () => {
      cedarBoards(b, cx1 - cx0, 0, cH, cedar);
      // a dark garage door, a tall slot window
      b.box(5.0, 2.5, 0.06, steel, { at: [3.6, 0, 0.03] });
      quads(b, [[-5.0, 0.6, -4.6, 3.0]], 0.07, P.glassDark, { mat: 'glass' });
    });
    onFace(b, '+x', [cx1, 0, czc], () => {
      cedarBoards(b, cz1 - cz0, 0, cH, cedar);
      quads(b, [[-1.6, 1.0, 1.6, 2.2]], 0.02, P.glassDark, { mat: 'glass' });
    });
    onFace(b, '-x', [cx0, 0, czc], () => {
      cedarBoards(b, cz1 - cz0, 0, cH, cedar);
      // the front door, glazed, recessed beside the stone wall
      b.box(1.2, 2.6, 0.08, steel, { at: [-1.6, 0, 0.04] });
      quads(b, [[-2.1, 0.05, -1.1, 2.55]], 0.09, P.glassDark, { mat: 'glass' });
    });
    b.box(cx1 - cx0 + 0.3, 0.25, cz1 - cz0 + 0.3, steel, { at: [cxc, cH, czc] });
    // an entrance canopy, a steel plate on two thin posts
    b.box(3.0, 0.12, 2.4, steel, { at: [cx0 - 1.4, 2.9, czc - 0.9] });
    b.box(0.08, 2.9, 0.08, steel, { at: [cx0 - 2.8, 0, czc - 2.0] });

    // ---- the upper floor: a cedar box bridging the stone wall, glazed at the garden end
    const ux0 = -5.4;
    const ux1 = 1.8;
    const uz0 = -2.2;
    const uz1 = 7.6;
    const uy = gH + 0.34;
    const uH = 3.0;
    const uxc = (ux0 + ux1) / 2;
    const uzc = (uz0 + uz1) / 2;
    b.box(ux1 - ux0, uH, uz1 - uz0, cedar, { at: [uxc, uy, uzc] });
    onFace(b, '-z', [uxc, 0, uz0], () => glassWall(b, -(ux1 - ux0) / 2 + 0.3, (ux1 - ux0) / 2 - 0.3, uy + 0.1, uy + uH - 0.2, steel, 1.8));
    onFace(b, '+z', [uxc, 0, uz1], () => {
      cedarBoards(b, ux1 - ux0, uy, uH, cedar);
      quads(b, [[-2.6, uy + 0.8, 1.4, uy + 2.2]], 0.02, P.glassDark, { mat: 'glass' });
    });
    for (const [f, x] of [['+x', ux1], ['-x', ux0]] as const) {
      onFace(b, f, [x, 0, uzc], () => {
        cedarBoards(b, uz1 - uz0, uy, uH, cedar);
        quads(b, [[-1.0, uy + 0.4, 1.0, uy + 2.6]], 0.02, P.glassDark, { mat: 'glass' });
      });
    }
    b.box(ux1 - ux0 + 0.3, 0.25, uz1 - uz0 + 0.3, steel, { at: [uxc, uy + uH, uzc] });
    // solar panels on the top roof
    for (const z of linspace(4, uz0 + 1.4, uz1 - 1.4)) b.box(ux1 - ux0 - 1.2, 0.08, 1.6, P.solar, { at: [uxc, uy + uH + 0.4, z], rot: [0.18, 0, 0] });

    // ---- the terrace and the lap pool
    const pz = -8.0;
    b.box(20.0, 0.3, 3.6, P.paving, { at: [-1.0, 0, pz] });
    b.box(17.0, 0.06, 2.2, P.water, { at: [-1.0, 0.28, pz], mat: 'glass', jitter: false });
    b.box(17.4, 0.02, 2.6, tint(P.water, -0.15), { at: [-1.0, 0.27, pz] });
    b.loose(() => {
      for (const x of [-7.5, -5.5]) b.box(0.7, 0.35, 1.8, P.white, { at: [x, 0.3, pz + 2.6] });
    });

    // ---- the garden and the drive
    b.box(5.4, 0.05, 3.8, P.concrete, { at: [6.2, 0, 12.0] });
    car(b, 'modern', b.pick([P.white, P.cladGrey, P.cladBlue]), [6.4, 0, 12.0], 0);
    b.box(1.4, 0.05, 4.0, P.paving, { at: [cx0 - 1.8, 0, 12.0] });
    b.lasting(() => {
      for (let i = 0; i < 14; i++) {
        const x = b.range(-12, -5);
        const z = b.range(6, 13);
        b.cone(0.35, b.range(0.6, 1.0), b.pick([P.grassDry, P.crop, P.meadow]), { at: [x, 0, z], segs: 5 });
      }
    });
    b.tree(9, { at: [-9.7, 0, -2.6], kind: 'round', color: P.leafDark });
    b.tree(8, { at: [10.0, 0, -5.0], kind: 'round' });
    b.tree(7, { at: [-9.0, 0, 9.0], kind: 'round', color: P.leaf });
    b.collider(wx1 - wx0, 0.6, { at: [(wx0 + wx1) / 2, 0, wz] });
    b.collider(gx1 - gx0, gz1 - gz0, { at: [0, 0, (gz0 + gz1) / 2] });
    b.collider(cx1 - cx0, cz1 - cz0, { at: [cxc, 0, czc] });
  },
};
