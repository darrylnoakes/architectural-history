import { P, tint, mix, type Builder, type BuildingDef } from '@ah/kit';
import { END, archY, band, side, boat, canalWalls, bodyOutline, steps, soup, boxSoup, strokes, type Opening, type ZY } from './shared';

/** A Jiefang lorry of the 1950s to 1980s, nose toward local +Z. */
function lorry(b: Builder): void {
  return b.loose(() => {
    const green = mix(P.doorGreen, P.olive, 0.35);
    const tyre = 0x1d1d1f;
    b.box(2.2, 0.3, 6.4, P.iron, { at: [0, 0.55, -0.4] });
    // the long bonnet and the cab
    b.box(1.4, 0.75, 1.5, green, { at: [0, 0.85, 2.15] });
    b.box(2.1, 0.12, 0.5, green, { at: [0, 0.7, 2.5] });
    b.box(2.1, 1.35, 1.4, green, { at: [0, 0.85, 0.75] });
    b.panel(1.7, 0.55, P.windowDark, { at: [0, 1.5, 1.46], facing: '+z', glow: false });
    b.sym((k) => b.panel(0.7, 0.5, P.windowDark, { at: [k * 1.06, 1.5, 0.8], facing: k > 0 ? '+x' : '-x', glow: false }));
    // the wooden dropside body
    b.box(2.3, 0.12, 3.8, P.tungOilWood, { at: [0, 0.85, -1.85] });
    b.sym((k) => b.box(0.08, 0.6, 3.8, mix(P.tungOilWood, green, 0.3), { at: [k * 1.13, 0.97, -1.85] }));
    b.box(2.3, 0.6, 0.08, mix(P.tungOilWood, green, 0.3), { at: [0, 0.97, -3.72] });
    for (const z of [2.2, -1.5, -2.7]) b.sym((k) => b.log(0.48, 0.3, tyre, { at: [k * 0.95, 0, z], segs: 8 }));
  });
}

/** A bicycle, pointing toward local +Z. */
function bicycle(b: Builder): void {
  return b.loose(() => {
    for (const z of [-0.52, 0.52]) b.cyl(0.33, 0.04, P.black, { at: [0, 0.33, z], rot: [0, 0, Math.PI / 2], segs: 10 });
    b.beam([0, 0.38, -0.52], [0, 0.85, 0.35], 0.04, 0.04, P.black);
    b.beam([0, 0.38, -0.52], [0, 0.95, -0.2], 0.04, 0.04, P.black);
    b.beam([0, 0.95, -0.2], [0, 0.9, 0.42], 0.04, 0.04, P.black);
    b.box(0.5, 0.04, 0.04, P.black, { at: [0, 1.0, 0.42] });
    b.box(0.14, 0.05, 0.25, P.lacquerBrown, { at: [0, 0.98, -0.22] });
  });
}

/** The road over the bridge: level-curved over the arch, straight ramps to the street at ±END. */
export const DC_CROWN = 2.6;
const A = 5;
const G = DC_CROWN / (END - A / 2);
export function dcRoad(z: number): number {
  const a = Math.abs(z);
  return a <= A ? DC_CROWN - (G / (2 * A)) * a * a : Math.max(0, G * (END - a));
}

export const doubleCurvedArch: BuildingDef = {
  id: 'double-curved-arch',
  name: 'Double-curved arch bridge',
  style: 'Mao era',
  date: '1966',
  summary:
    'A road bridge for lorries on a canal crossing outside the town, built the cheap way of the 1960s: the arch is made of concrete ribs with small precast vaults laid between them, so that it curves both along the span and across it (shuangqu gong, a double-curved arch). ' +
    'Ribs and vaults could be cast on site in small pieces and needed little steel, which was scarce, and county road teams built thousands of such bridges over the canals and rivers of the south. By most accounts the type was first built in Wuxi county, beside Suzhou, in 1964. ' +
    'Small arches open the spandrels to save weight, and a flat concrete road crosses on top between plain railings; the steep approaches are shortened here to fit the plot.',
  materials: ['reinforced-concrete arch ribs', 'precast concrete arch tiles', 'mass concrete and rubble', 'concrete railings'],
  modelledOn: 'Generic: the double-curved arch road bridges of Jiangsu, 1960s and 1970s',
  lookFor: [
    { label: 'Arch ribs', note: 'Five concrete ribs carry the bridge; seen from a boat they stand out under the arch.', at: [4.2, 1.2, -2.6] },
    { label: 'Arch tiles', note: 'Between the ribs, small precast vaults curve across the width: the second curve of the double-curved arch.', at: [3.15, 1.75, 0.6] },
    { label: 'Spandrel arches', note: 'Small open arches over the ends of the main arch make it lighter.', at: [4.55, 0.9, 6.8] },
    { label: 'Name panel', note: 'The name in white on red, as bridges of the time were lettered; shown as abstract strokes.', at: [4.55, 2.2, 0] },
    { label: 'Lorry', note: 'A Jiefang lorry: from the late 1950s the commonest lorry on China’s roads.', at: [1.8, 3.6, -3.0] },
  ],
  build(b) {
    b.noCollide();
    const W = 9.0;
    const conc = P.concrete;
    const old = mix(P.concrete, P.concreteDark, 0.35);
    const op: Opening = { z0: -7.6, z1: 7.6, spring: -1.0, rise: 2.6, kind: 'segmental' };
    const barrel: Opening = { ...op, spring: op.spring + 0.5 };
    const intr = (z: number) => archY(op, z);
    // the road is walkable as a set of short decks following its curve
    for (const z of steps(17, -END + 0.5, END - 0.5).slice(0, -1)) {
      const zc = z + (2 * END - 1) / 17 / 2;
      b.deck(W - 1.2, (2 * END - 1) / 17 + 0.05, dcRoad(zc), { at: [0, 0, zc] });
    }
    canalWalls(b);

    // the body: abutments, spandrel walls with their small arches, and the approach fill
    const top: ZY[] = steps(48, -END, END).map((z) => [z, dcRoad(z) - 0.12] as ZY);
    const holes: ZY[][] = [];
    for (const k of [-1, 1]) {
      for (const [za, zb] of [[5.5, 6.3], [6.6, 7.5]]) {
        const z0 = k * za;
        const z1 = k * zb;
        const lo = Math.max(archY(barrel, z0), archY(barrel, z1)) + 0.1;
        const hi = Math.min(dcRoad(z0), dcRoad(z1)) - 0.45;
        const r = (zb - za) / 2;
        const sp = Math.max(lo + 0.05, hi - r);
        const zc = (z0 + z1) / 2;
        const h: ZY[] = [[zc - r, lo], [zc + r, lo]];
        for (let i = 0; i <= 6; i++) {
          const t = (Math.PI * i) / 6;
          h.push([zc + r * Math.cos(t), sp + r * Math.sin(t)]);
        }
        holes.push(h);
      }
    }
    side(b, bodyOutline({ top, openings: [barrel] }), W, old, 0, { holes });

    // the ribs, and the arch tiles between them
    const ribs = [-4.2, -2.1, 0, 2.1, 4.2];
    for (const x of ribs) band(b, x, 0.5, op.z0, op.z1, (z) => intr(z), (z) => intr(z) + 0.55, tint(conc, 0.04), 20);
    const tiles: number[] = [];
    const zs = steps(16, op.z0, op.z1);
    for (let g = 0; g < ribs.length - 1; g++) {
      const xa = ribs[g] + 0.25;
      const xb = ribs[g + 1] - 0.25;
      const xs = steps(5, xa, xb);
      const y = (z: number, x: number) => intr(z) + 0.28 + 0.22 * Math.sin((Math.PI * (x - xa)) / (xb - xa));
      for (let i = 0; i < zs.length - 1; i++) {
        for (let j = 0; j < xs.length - 1; j++) {
          const [za, zb] = [zs[i], zs[i + 1]];
          const [xa2, xb2] = [xs[j], xs[j + 1]];
          tiles.push(xa2, y(za, xa2), za, xb2, y(za, xb2), za, xb2, y(zb, xb2), zb);
          tiles.push(xa2, y(za, xa2), za, xb2, y(zb, xb2), zb, xa2, y(zb, xa2), zb);
        }
      }
    }
    soup(b, tiles, tint(conc, -0.05));

    // the road: a concrete slab with kerbs, a fascia along each face
    band(b, 0, W - 1.2, -END, END, (z) => dcRoad(z) - 0.12, (z) => dcRoad(z) + 0.01, mix(P.concrete, P.asphalt, 0.35), 36);
    b.sym((k) => {
      band(b, k * (W / 2 - 0.3), 0.6, -END, END, (z) => dcRoad(z) - 0.12, (z) => dcRoad(z) + 0.15, tint(conc, 0.06), 36);
      band(b, k * (W / 2 + 0.04), 0.1, -10, 10, (z) => dcRoad(z) - 0.45, (z) => dcRoad(z) + 0.15, tint(conc, 0.08), 24);
      // plain railings: posts and two rails
      const x = k * (W / 2 - 0.15);
      const ps: number[] = [];
      const posts = steps(14, -END + 0.6, END - 0.6);
      for (const z of posts) boxSoup(ps, x - 0.12, x + 0.12, dcRoad(z) + 0.1, dcRoad(z) + 1.05, z - 0.12, z + 0.12);
      soup(b, ps, tint(conc, 0.1));
      for (const h of [0.55, 0.95]) band(b, x, 0.16, -END + 0.6, END - 0.6, (z) => dcRoad(z) + h, (z) => dcRoad(z) + h + 0.12, tint(conc, 0.1), 28);
      // the name panel at the crown, white strokes on red
      const xf = k * (W / 2 + 0.1);
      b.panel(2.6, 0.5, P.sloganRed, { at: [xf, dcRoad(0) - 0.42, 0], facing: k > 0 ? '+x' : '-x', depth: 0.03 });
      for (const z of [-0.9, -0.3, 0.3, 0.9]) strokes(b, xf + k * 0.035, k, z, dcRoad(0) - 0.05, 1, P.white, 0.26);
    });

    // a lorry and a cyclist on the road, a cement barge under the arch
    b.group({ at: [1.8, dcRoad(-3.0), -3.0], rotY: Math.PI, rot: [Math.atan((G / A) * 3), 0, 0] }, () => lorry(b));
    b.group({ at: [-2.6, dcRoad(7.5), 7.5], rot: [Math.atan(G), 0, 0] }, () => bicycle(b));
    boat(b, 'barge', [-2.4, 0, 0.2]);
    b.tree(7, { kind: 'poplar', at: [-6.4, 0, -12.5] });
    b.tree(7, { kind: 'poplar', at: [-6.4, 0, -16.5] });
    b.tree(7, { kind: 'poplar', at: [6.4, 0, 12.5] });
    b.tree(7, { kind: 'poplar', at: [6.4, 0, 16.5] });
  },
};
