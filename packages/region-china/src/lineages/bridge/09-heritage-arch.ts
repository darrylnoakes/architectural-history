import { P, tint, mix, type Builder, type BuildingDef } from '@ah/kit';
import { band, side, boat, canalWalls, stair, stairPts, stairLine, lineBand, stairDecks, nosings, bodyOutline, voussoirs, balustrade, strokes, archCurve, offsetCurve, soup, boxSoup, type Opening, type ZY } from './shared';

/** A cast lantern on a post in the old manner, lit by LEDs; `at` is its foot. */
function lantern(b: Builder, x: number, y: number, z: number): void {
  const iron = mix(P.castIron, P.greyTile, 0.4);
  b.box(0.36, 0.3, 0.36, P.jinshanGranite, { at: [x, y, z] });
  b.cyl(0.07, 2.4, iron, { at: [x, y + 0.3, z], segs: 6 });
  b.box(0.36, 0.5, 0.36, P.windowLit, { at: [x, y + 2.7, z] });
  b.cone(0.34, 0.26, iron, { at: [x, y + 3.2, z], segs: 4, rotY: Math.PI / 4 });
  b.box(0.42, 0.06, 0.42, iron, { at: [x, y + 2.66, z] });
  b.light([x, y, z], 4.5, 0xfff0d8);
}

export const heritageArch: BuildingDef = {
  id: 'heritage-arch',
  name: 'Heritage arch bridge',
  style: 'Contemporary',
  date: '2008',
  summary:
    'When the canal streets of the old town were restored for residents and visitors in the 2000s, the flat concrete bridge gave way to a hump-backed arch in the old manner. ' +
    'It is built of reinforced concrete faced in machine-cut granite, with crisp, even joints, a carved balustrade and drum stones, and it is a little wider and gentler than the Qing arch, with a smooth strip beside the steps for pushing a bicycle. ' +
    'Lamps in the shape of old lanterns stand at its feet and a line of LED lights traces the arch, so that at night it shows in the water as a ring. ' +
    'Many bridges in the restored water towns and canal streets of Jiangnan were rebuilt in this way.',
  materials: ['reinforced concrete', 'granite facing', 'granite balustrade', 'LED lighting'],
  modelledOn: 'Generic: the rebuilt arch bridges of the restored canal streets of Suzhou and the water towns',
  lookFor: [
    { label: 'Granite facing', note: 'A skin of granite slabs with even, machine-cut joints over a concrete arch: the old look on a new structure.', at: [2.35, 2.4, 6.4] },
    { label: 'LED arch light', note: 'A strip of lights follows the arch and doubles in the water at night.', at: [2.4, 4.6, -1.6] },
    { label: 'Bicycle strip', note: 'A smooth ramp beside the steps for wheeling a bicycle or a pram.', at: [1.75, 3.55, -8.0] },
    { label: 'Lantern lamps', note: 'Lamps in the shape of old lanterns, though the light is electric.', at: [3.4, 3.0, 17.5] },
    { label: 'Tour boat', note: 'Covered boats now carry visitors along the restored canals.', at: [-2.4, -0.25, 0.4] },
  ],
  build(b) {
    b.noCollide();
    const stone = tint(P.jinshanGranite, 0.07);
    const joint = tint(stone, -0.12);
    const W = 4.6;
    const op: Opening = { z0: -4.6, z1: 4.6, spring: 0.4, rise: 4.6, kind: 'round' };
    const ring = 0.42;
    const H = op.spring + op.rise + ring + 0.28;
    const s = stair(H, 1.4);
    stairDecks(b, s, W - 0.6);
    canalWalls(b);

    side(b, bodyOutline({ top: stairPts(s), openings: [op] }), W, stone);
    nosings(b, s, W - 1.4, tint(stone, 0.05));
    // the bicycle strips: smooth slopes along the line of the steps, inside each balustrade
    b.sym((k) => lineBand(b, s, k * (W / 2 - 0.55), 0.5, 17.6, -0.35, 0.02, tint(stone, -0.04)));

    b.sym((k) => {
      const x = k * (W / 2 + 0.03);
      const f = k > 0 ? '+x' : '-x';
      voussoirs(b, op, { d: ring, width: 0.07, x, color: tint(stone, 0.03), blocks: 21 });
      // the LED strip along the arch
      const c = archCurve(op, 24);
      side(b, [...c, ...offsetCurve(c, 0.08).reverse()], 0.04, 0xeef6ff, k * (W / 2 + 0.08), { glow: true, jitter: false });
      // even courses of the granite facing on the spandrels
      const lines: number[] = [];
      const xf = k * (W / 2 + 0.01);
      const R = op.rise + ring;
      for (let y = -0.8; y < H; y += 0.55) {
        const za = y < op.spring ? op.z1 : Math.sqrt(Math.max(0, R * R - (y - op.spring) * (y - op.spring)));
        let zb = 17.5;
        while (zb > 0 && stairLine(s, zb) - 0.4 < y) zb -= 0.1;
        if (zb <= za + 0.3) continue;
        for (const t of [-1, 1]) {
          const z0 = t > 0 ? za : -zb;
          const z1 = t > 0 ? zb : -za;
          boxSoup(lines, Math.min(xf, xf + k * 0.02), Math.max(xf, xf + k * 0.02), y - 0.015, y + 0.015, z0, z1);
        }
      }
      soup(b, lines, joint);
      // the name stone at the crown
      const yc = op.spring + op.rise + ring + 0.02;
      b.panel(1.3, 0.42, tint(stone, 0.06), { at: [x, yc, 0], facing: f, depth: 0.04 });
      for (const z of [-0.35, 0, 0.35]) strokes(b, x + k * 0.045, k, z, yc + 0.35, 1, P.lacquerBlack, 0.2);
      lineBand(b, s, x, 0.09, 17.7, -0.34, -0.22, tint(stone, 0.05));
    });

    // carved granite balustrades with drum stones, and lantern lamps at the feet
    const zB = 17.4;
    b.sym((k) => {
      balustrade(b, s, { x: k * (W / 2 - 0.12), zEnd: zB, n: 28, color: stone, postColor: tint(stone, 0.04), drums: true, h: 0.6 });
      for (const t of [-1, 1]) lantern(b, k * (W / 2 + 1.1), 0, t * 17.4);
    });
    // its reflection: a pool of light on the water under the arch
    b.light([0, -1.2, 0], 5.5, 0xdcecff);

    boat(b, 'covered', [-2.2, 0, 0.4]);
    b.tree(7.5, { kind: 'round', at: [-5.0, 0, 13.8], color: mix(P.leaf, P.bamboo, 0.3) });
    b.tree(6.5, { kind: 'round', at: [5.0, 0, -14.2] });
  },
};
