import { P, tint, mix, spread, facingAngle, type BuildingDef, type Builder } from '@ah/kit';
import { shadeTree } from '../../thin';
import { archWindow, onion, slavicCross } from './shared';

const W = 12.0; // nave width
const Z0 = -13.0; // back wall of the nave (the apse beyond)
const Z1 = 7.0; // front wall
const H = 9.0; // nave walls
const RISE = 4.2;
const ZC = (Z0 + Z1) / 2;
const L = Z1 - Z0;
const TW = 4.4; // the two front towers
const TX = W / 2 - TW / 2 + 0.6;
const TZ = Z1 + 1.2;
const TH = 15.2;
const DRUM_R = 1.55;
const DRUM_H = 2.8;
const DOME_Z = -4.0; // the central dome over the nave
const CDRUM_R = 2.6;
const CBASE = H + RISE + 0.5; // top of the square base the drum stands on
const CDRUM_H = 3.0;
const APSE_R = 4.2;

/** An octagonal drum with round-headed openings and a cornice, then an onion dome and a cross. */
function domeOn(b: Builder, x: number, y: number, z: number, r: number, h: number, wall: number, trim: number, dome: number, cross: number, open: number) {
  b.cyl(r, h, wall, { at: [x, y, z], segs: 8, rTop: r });
  for (let k = 0; k < 8; k += 2) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    const ap = r * Math.cos(Math.PI / 8);
    archWindow(b, 'round', r * 0.5, h * 0.62, [x + Math.sin(a) * ap, y + h * 0.18, z + Math.cos(a) * ap], a, trim, open, 0.08);
  }
  b.cyl(r + 0.22, 0.3, trim, { at: [x, y + h - 0.3, z], segs: 8 });
  const dh = r * 2.35;
  onion(b, [x, y + h, z], r * 1.02, dh, dome, 12);
  slavicCross(b, [x, y + h + dh - 0.05, z], r * 1.35, cross, 0.09);
}

export const onionDomedChurch: BuildingDef = {
  id: 'onion-domed-church',
  name: 'Greek Catholic church',
  style: 'Byzantine Revival, Carpatho-Rusyn',
  date: '1906',
  summary:
    'From the 1880s the steel works and the mines drew tens of thousands of workers from the Carpathian mountains of Austria-Hungary: among them Rusyns, Ukrainians and eastern Slovaks who worshipped in the Byzantine rite. ' +
    'They saved from mill wages to build churches like the ones they had left, with onion domes over the towers and a bigger one over the middle of the nave, but built them in the yellow factory brick of the American town. ' +
    'Each dome carries the three-barred cross of the Eastern churches. Inside, a screen of icons divides the people from the altar. ' +
    'Many parishes passed to the Orthodox Church after quarrels with Roman Catholic bishops in America, and the church looked the same either way.',
  materials: ['yellow brick', 'limestone trim', 'sheet copper or gilding', 'tin roof'],
  modelledOn:
    'A composite of the Greek Catholic and Orthodox churches of the Pennsylvania steel and coal towns, built from the 1890s to the 1920s: twin front towers, a central dome and an apse, in local brick. Not a portrait of any one church.',
  lookFor: [
    { label: 'Onion domes', note: 'Bulbous domes swelling out and drawn up to a point, the sign of the Slavic churches; the three domes are often said to stand for the Trinity.', at: [TX + DRUM_R * 1.3, TH + DRUM_H + 1.2, TZ + 0.6] },
    { label: 'Three-barred cross', note: 'The short top bar is the board nailed over Christ\'s head, the long one his arms, and the slanted footrest, by tradition, points up to the thief who repented.', at: [0.7, CBASE + 0.3 + CDRUM_H + CDRUM_R * 2.35 + 1.6, DOME_Z + 0.4] },
    { label: 'Twin towers', note: 'Two towers frame the front, as on the churches of the Austro-Hungarian towns the parishioners came from.', at: [-TX - TW / 2 - 0.2, TH - 3.0, TZ + TW / 2 + 0.2] },
    { label: 'Yellow brick', note: 'Hard, pale brick made by the million for the mill towns: the domes came from home, the brick from the brickyard down the road.', at: [W / 2 + 0.2, 2.2, -2.0] },
    { label: 'Apse', note: 'The rounded east end holds the altar, behind the icon screen; only the priest and his servers go in.', at: [APSE_R * 0.75, 4.0, Z0 - APSE_R * 0.75] },
  ],
  build(b) {
    const brick = b.pick([P.brickYellow, mix(P.brickYellow, P.brickBuff, 0.5), tint(P.brickYellow, -0.04)]);
    const trim = P.indianaLimestone;
    const dome = b.pick([P.gold, P.copperGreen, P.copperGreen]);
    const cross = P.gold;
    const roof = b.pick([P.tinRoof, mix(P.tinRoof, P.copperGreen, 0.35), P.tinRoofRed]);
    const glass = mix(P.windowDark, P.glassDark, 0.4);
    const open = tint(P.windowDark, -0.05);

    // ---------------- the nave
    b.box(W + 0.3, 0.6, L + 0.3, trim, { at: [0, 0, ZC] });
    b.box(W, H, L, brick, { at: [0, 0, ZC] });
    b.box(W + 0.5, 0.4, L + 0.5, trim, { at: [0, H - 0.4, ZC] });
    b.gable(W, L, RISE, roof, { at: [0, H, ZC], ridge: 'z', overhang: 0.35, wall: brick });
    // pilasters and two tiers of round-headed windows down each side
    const bays = spread(4, Z0, Z1);
    for (const s of [1, -1]) {
      const f = facingAngle(s > 0 ? '+x' : '-x');
      for (const z of bays) {
        archWindow(b, 'round', 1.4, 3.6, [s * W / 2, 3.6, z], f, trim, glass, 0.14);
        b.panel(1.0, 0.3, trim, { at: [s * W / 2, 3.3, z], facing: s > 0 ? '+x' : '-x', depth: 0.1 });
      }
      for (let i = 0; i <= 4; i++) {
        const z = Z0 + (L * i) / 4;
        b.box(0.5, H - 0.4, 0.6, tint(brick, 0.04), { at: [s * (W / 2 + 0.05), 0, Math.min(Math.max(z, Z0 + 0.3), Z1 - 0.3)] });
      }
    }

    // ---------------- the apse at the back, under a half cone
    b.lathe([[APSE_R, 0], [APSE_R, H - 1.6]], brick, { at: [0, 0, Z0], start: Math.PI / 2, sweep: Math.PI, segs: 8 });
    b.lathe([[APSE_R + 0.2, H - 1.6], [APSE_R + 0.2, H - 1.3]], trim, { at: [0, 0, Z0], start: Math.PI / 2, sweep: Math.PI, segs: 8 });
    b.lathe([[APSE_R + 0.45, H - 1.3], [0.05, H + 1.6]], roof, { at: [0, 0, Z0], start: Math.PI / 2, sweep: Math.PI, segs: 8 });
    for (const a of [Math.PI * 0.75, Math.PI, Math.PI * 1.25]) {
      archWindow(b, 'round', 1.0, 2.6, [Math.sin(a) * (APSE_R - 0.05), 3.4, Z0 + Math.cos(a) * (APSE_R - 0.05)], a, trim, glass, 0.12);
    }

    // ---------------- the central dome on its drum, rising through the roof
    b.box(CDRUM_R * 2 + 0.6, CBASE - H - 0.6, CDRUM_R * 2 + 0.6, brick, { at: [0, H + 0.6, DOME_Z] });
    b.box(CDRUM_R * 2 + 0.9, 0.3, CDRUM_R * 2 + 0.9, trim, { at: [0, CBASE, DOME_Z] });
    domeOn(b, 0, CBASE + 0.3, DOME_Z, CDRUM_R, CDRUM_H, brick, trim, dome, cross, glass);

    // ---------------- the front: twin towers, a gable between them, the portal
    const fz = Z1;
    for (const s of [1, -1]) {
      const x = s * TX;
      b.box(TW + 0.3, 0.6, TW + 0.3, trim, { at: [x, 0, TZ] });
      b.box(TW, TH, TW, brick, { at: [x, 0, TZ] });
      for (const y of [H - 0.4, TH - 0.45]) b.box(TW + 0.4, 0.45, TW + 0.4, trim, { at: [x, y, TZ] });
      // corner piers of lighter brick
      for (const sx of [1, -1]) for (const sz of [1, -1]) b.box(0.45, TH - 0.45, 0.45, tint(brick, 0.05), { at: [x + sx * (TW / 2 - 0.15), 0, TZ + sz * (TW / 2 - 0.15)] });
      archWindow(b, 'round', 1.0, 2.6, [x, 3.0, TZ + TW / 2], 0, trim, glass, 0.12);
      archWindow(b, 'round', 1.0, 2.3, [x, 10.0, TZ + TW / 2], 0, trim, open, 0.12);
      archWindow(b, 'round', 1.0, 2.3, [x + s * TW / 2, 10.0, TZ], facingAngle(s > 0 ? '+x' : '-x'), trim, open, 0.12);
      b.panel(1.3, 1.3, trim, { at: [x, 12.9, TZ + TW / 2], facing: '+z', shape: 'circle', depth: 0.08 });
      b.panel(1.0, 1.0, P.cream, { at: [x, 13.05, TZ + TW / 2], facing: '+z', shape: 'circle', depth: 0.1 });
      // a square base, then the drum and dome
      b.box(DRUM_R * 2 + 0.3, 0.6, DRUM_R * 2 + 0.3, brick, { at: [x, TH, TZ] });
      domeOn(b, x, TH + 0.6, TZ, DRUM_R, DRUM_H, brick, trim, dome, cross, open);
    }
    // the gable between the towers, with a great window and a stone cross on the apex
    archWindow(b, 'round', 2.2, 3.5, [0, 5.0, fz], 0, trim, glass, 0.18);
    b.panel(3.4, 0.35, trim, { at: [0, 4.85, fz], facing: '+z', depth: 0.1 });
    slavicCross(b, [0, H + RISE + 0.1, fz + 0.15], 1.8, trim, 0.14);
    // the portal: a round-arched doorway with a gilded icon in the tympanum
    b.box(4.0, 4.9, 1.2, brick, { at: [0, 0, fz + 0.6] });
    b.extrude([[-2.2, 0], [2.2, 0], [0, 1.1]], 1.3, trim, { at: [0, 4.9, fz + 0.6] });
    b.box(4.4, 0.3, 1.3, trim, { at: [0, 4.6, fz + 0.6] });
    b.group({ at: [0, 0, fz + 1.2] }, () => {
      b.extrude([[-1.25, 0.6], [1.25, 0.6], ...arc(1.25, 3.2, 6)], 0.06, trim, { at: [0, 0, 0.03], jitter: false });
      b.box(1.9, 2.5, 0.1, mix(P.oak, P.oakDark, 0.5), { at: [0, 0.6, 0.06] });
      b.extrude([[-0.95, 3.1], [0.95, 3.1], ...arc(0.95, 3.1, 6)], 0.06, P.gold, { at: [0, 0, 0.1], jitter: false });
    });
    b.stairs(4.4, 0.6, 1.6, 3, P.concrete, { at: [0, 0, fz + 2.0] });

    // ---------------- grounds: a sidewalk, an iron fence, a tree
    b.box(26, 0.04, 2.2, P.concrete, { at: [0, 0, 18.6], jitter: false });
    b.box(2.4, 0.03, 18.6 - fz - 2.8 - 1.1, P.concrete, { at: [0, 0, (fz + 2.8 + 17.5) / 2], jitter: false });
    for (const [x0, x1] of [[-12.6, -1.4], [1.4, 12.6]] as [number, number][]) {
      b.box(x1 - x0, 0.06, 0.06, P.castIron, { at: [(x0 + x1) / 2, 1.1, 17.2], jitter: false });
      b.box(x1 - x0, 0.06, 0.06, P.castIron, { at: [(x0 + x1) / 2, 0.15, 17.2], jitter: false });
      for (let x = x0; x <= x1 + 0.01; x += 0.7) b.box(0.05, 1.2, 0.05, P.castIron, { at: [x, 0, 17.2], jitter: false });
    }
    shadeTree(b, 9, { at: [-9.6, 0, 12.0], kind: 'round' });
    shadeTree(b, 8, { at: [9.8, 0, -12.0], kind: 'round' });

    b.collider(W + 0.8, L + 0.4, { at: [0, 0, ZC] });
    b.collider(TX * 2 + TW + 0.4, TW + 0.4, { at: [0, 0, TZ] });
    b.collider(APSE_R * 2, APSE_R, { at: [0, 0, Z0 - APSE_R / 2] });
  },
};

/** The head of a round arch of radius a springing at y, from right to left (for closing an outline). */
function arc(a: number, y: number, n: number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI;
    out.push([a * Math.cos(t), y + a * Math.sin(t)]);
  }
  return out;
}
