import { P, mix, spread, tint, utilityPole, type BuildingDef, type Vec3 } from '@ah/kit';
import { Bars, bicycle, crest } from './shared';

// the plan: a two-storey wing at the left (its front nearest the street), the main range set back beside
// it, and before the main range a one-storey public office behind a curved parapet
const X0 = -7.0;
const XW = -2.9; // right side of the wing
const X1 = 6.2;
const ZW = 7.4; // front of the wing
const ZO = 7.0; // front of the public office
const ZM = 4.6; // front of the main range upstairs
const ZB = -4.6;
const EAVE = 6.7;
const OX = (XW + X1) / 2; // the entrance

/** Half of the parapet's outline over the office, from the middle (0) out: [distance, height]. */
const CURVE: [number, number][] = [[0, 5.0], [0.5, 4.97], [0.95, 4.83], [1.3, 4.6], [1.5, 4.36], [1.72, 4.24], [2.1, 4.2], [2.5, 4.14], [2.75, 4.0], [2.95, 3.78], [3.2, 3.7], [4.55, 3.7]];

export const postOffice: BuildingDef = {
  id: 'post-office',
  name: 'Town post office',
  style: 'Vories, Spanish-colonial and Japanese mixed',
  date: '1921',
  summary:
    'Letters, savings and the telephone under one roof: post offices had taken small savings since 1875, and for many families this was the only bank they used. ' +
    'It was designed by the firm of William Merrell Vories, an American missionary who had come to the town as a teacher in 1905; a recent survey says that the work enlarged and refaced an office of 1909. ' +
    'The curved parapet, the arched windows and the rough cream walls are Spanish by way of California, but the frame is timber, the roof is tiled, and it stands in line with the merchants’ houses. ' +
    'Operators worked the telephone exchange in the long room upstairs.',
  materials: ['timber frame', 'rough-cast cement, cream', 'grey clay tiles', 'dark-painted sashes', 'white-painted trim'],
  lookFor: [
    { label: 'Curved parapet', note: 'The front wall of the public office rises above its roof in reverse curves, like the gable of a Spanish mission church.', at: [OX + 1.7, 4.5, ZO + 0.15] },
    { label: 'Hooded entrance', note: 'A half-round hood over the doors, with a lamp and an emblem in the arch. It was lost while the building stood empty, and rebuilt in 2004.', at: [OX, 3.8, ZO + 1.2] },
    { label: 'Arched windows', note: 'Round heads over ordinary sashes give a plain timber building its foreign look.', at: [(X0 + XW) / 2, 2.4, ZW + 0.15] },
    { label: 'Rough-cast walls', note: 'Cement thrown on to the wall and left rough: cheap, weatherproof and new to the town.', at: [X0 - 0.05, 3.6, 2.5] },
    { label: 'Telephone exchange', note: 'Behind these upstairs windows the operators connected every call in the town by hand.', at: [OX - 2.6, 5.7, ZM + 0.1] },
  ],
  modelledOn: 'The former Hachiman Post Office, Omihachiman (Vories’s firm, 1921), its street front after photographs; the depth and the rear buildings are simplified',
  influences: ['vories'],
  revisions: [
    { year: 1961, note: 'The post office has moved to a new building. In the years that follow the old one is let as an office, a store and a shop, then stands empty, and its entrance is pulled down.' },
    { year: 2004, note: 'Volunteers who began repairing the building in the 1990s have rebuilt the lost entrance. The old counter serves a small shop and cafe, and the exchange room is used for exhibitions.' },
  ],
  build(b) {
    const cream = mix(P.stucco, P.limestoneWarm, 0.45);
    const rough = tint(cream, 0.03);
    const white = P.white;
    const brown = mix(P.oakDark, P.keyaki, 0.35);
    const tile = P.ibushiTileOld;
    const left = b.since(1961);
    const saved = b.since(2004);
    const hood = !left || saved;

    b.box(15.6, 0.03, 19.6, mix(P.gravel, P.earth, 0.4), { jitter: false });
    b.box(15.6, 0.1, 2.4, P.paving, { at: [0, 0, 8.6], jitter: false });

    // ---- the masses: main range, wing, and the one-storey office in front
    const cz = (ZM + ZB) / 2;
    b.box(X1 - X0, EAVE, ZM - ZB, cream, { at: [(X0 + X1) / 2, 0, cz] });
    b.box(XW - X0, EAVE, ZW - ZM, cream, { at: [(X0 + XW) / 2, 0, (ZW + ZM) / 2] });
    b.box(X1 - XW, 3.4, ZO - ZM - 0.1, cream, { at: [OX, 0, (ZO + ZM) / 2 - 0.05] });
    b.box(X1 - X0 + 0.12, 0.45, ZM - ZB + 0.12, P.concreteDark, { at: [(X0 + X1) / 2, 0, cz] });
    b.box(XW - X0 + 0.12, 0.45, ZW - ZM, P.concreteDark, { at: [(X0 + XW) / 2, 0, (ZW + ZM) / 2 + 0.06] });
    // the office's flat roof, hidden from the street, with the skylight over the public hall
    b.box(X1 - XW - 0.3, 0.12, ZO - ZM - 0.4, P.zinc, { at: [OX, 3.4, (ZO + ZM) / 2 - 0.1] });
    b.box(2.0, 0.3, 1.1, P.glass, { at: [OX, 3.5, (ZO + ZM) / 2 - 0.1], mat: 'glass' });

    // ---- the curved parapet: the front wall of the office, and its white coping
    const outline: [number, number][] = [...[...CURVE].reverse().map(([u, y]) => [-u, y] as [number, number]), ...CURVE.slice(1)];
    b.extrude([[-4.55, 0], ...outline, [4.55, 0]], 0.26, rough, { at: [OX, 0, ZO] });
    for (let i = 0; i + 1 < outline.length; i++) {
      const p = (k: number): Vec3 => [OX + outline[k][0], outline[k][1] + 0.05, ZO];
      b.beam(p(i), p(i + 1), 0.4, 0.13, white, { jitter: false });
    }
    b.box(0.26, 3.7, ZO - ZM, cream, { at: [X1 - 0.13, 0, (ZO + ZM) / 2] });
    b.box(0.4, 0.13, ZO - ZM, white, { at: [X1 - 0.13, 3.68, (ZO + ZM) / 2], jitter: false });
    b.box(9.2, 0.45, 0.36, P.concreteDark, { at: [OX, 0, ZO] });

    // ---- the roofs: hipped, dark tile, on brackets showing under the eaves
    const roof = { form: 'hip' as const, overhang: 0.95, drop: 0.3, sag: 0.05, thick: 0.13, segs: 2, ridgeEnds: 'oni' as const, ridgeH: 0.3, ridgeW: 0.24, ridgeColor: tint(tile, -0.07), soffit: brown };
    b.curvedRoof(X1 - X0, ZM - ZB, 2.5, tile, { at: [(X0 + X1) / 2, EAVE, cz], ...roof });
    b.curvedRoof(XW - X0, ZW + 1.5, 1.25, tile, { at: [(X0 + XW) / 2, EAVE + 0.01, (ZW - 1.5) / 2], ridge: 'z', ...roof });
    const br = new Bars(b, brown);
    for (const x of spread(11, XW + 0.4, X1 - 0.2)) br.box(0.12, 0.2, 0.7, x, EAVE - 0.36, ZM + 0.35);
    for (const x of spread(5, X0 + 0.2, XW - 0.2)) br.box(0.12, 0.2, 0.7, x, EAVE - 0.36, ZW + 0.35);
    for (const z of spread(13, ZB + 0.3, ZW - 0.3)) br.box(0.7, 0.2, 0.12, X0 - 0.35, EAVE - 0.36, z);
    for (const z of spread(10, ZB + 0.3, ZM - 0.3)) br.box(0.7, 0.2, 0.12, X1 + 0.35, EAVE - 0.36, z);
    br.flush();
    // the small curved gable that breaks the wing's eave
    const wx = (X0 + XW) / 2;
    b.extrude([[-1.0, 0], [-1.0, 0.95], [-0.8, 1.0], [-0.62, 1.2], [-0.4, 1.38], [0, 1.45], [0.4, 1.38], [0.62, 1.2], [0.8, 1.0], [1.0, 0.95], [1.0, 0]], 0.95, cream, { at: [wx, EAVE - 0.4, ZW - 0.42] });
    b.box(2.1, 0.1, 1.0, white, { at: [wx, EAVE + 0.5, ZW - 0.42], jitter: false });

    // ---- windows: brown sashes; round heads on the ground floor
    const up = (x: number, z: number, f: '+z' | '-z' | '+x' | '-x', w = 1.0, h = 1.35, y = 4.9) => {
      b.window(w, h, { at: [x, y, z], facing: f, frame: brown, bars: [w > 1.2 ? 4 : 2, 3], border: 0.09 });
    };
    up(wx, ZW, '+z', 1.5, 1.45);
    for (const u of [-2.7, 0, 2.7]) up(OX + u, ZM, '+z', 1.1, 1.3, 5.0);
    // the wing's great window: a pair of sashes under a blind arch with a heavy brown hood mould
    b.panel(2.3, 1.15, brown, { at: [wx, 2.65, ZW], shape: 'round', depth: 0.12 });
    b.panel(1.9, 0.95, cream, { at: [wx, 2.65, ZW], shape: 'round', depth: 0.14 });
    b.panel(0.1, 0.95, brown, { at: [wx, 2.65, ZW], depth: 0.16 });
    b.window(1.8, 1.85, { at: [wx, 0.95, ZW], frame: brown, bars: [4, 4], border: 0.1 });
    b.sym((s) => b.box(0.3, 0.3, 0.26, brown, { at: [wx + s * 1.15, 2.45, ZW + 0.1] }));
    b.box(2.2, 0.12, 0.25, brown, { at: [wx, 0.82, ZW + 0.08] });
    // the narrow arched windows either side of the door
    for (const s of [-1, 1]) {
      b.panel(1.32, 2.3, brown, { at: [OX + s * 3.35, 0.95, ZO + 0.13], shape: 'round', depth: 0.05 });
      b.panel(1.12, 2.15, rough, { at: [OX + s * 3.35, 1.0, ZO + 0.13], shape: 'round', depth: 0.07 });
      b.window(1.1, 1.55, { at: [OX + s * 3.35, 1.0, ZO + 0.15], frame: brown, bars: [3, 3], border: 0.08 });
    }
    // sides and back
    for (const z of [-2.6, 0.2, 3.0]) {
      up(X0, z, '-x', 1.1, 1.35);
      b.window(1.1, 1.5, { at: [X0, 1.1, z], facing: '-x', frame: brown, bars: [2, 3], border: 0.09 });
      if (z < 2.5) {
        up(X1, z, '+x', 1.1, 1.35);
        b.window(1.1, 1.5, { at: [X1, 1.1, z], facing: '+x', frame: brown, bars: [2, 3], border: 0.09 });
      }
    }
    up(XW, 6.0, '+x', 0.7, 1.3);
    for (const x of [-5.2, -2.4, 0.4, 3.2]) up(x, ZB, '-z', 1.3, 1.35);

    // ---- the sorting room and the yard behind
    const sw = 8.4;
    const sx = X0 + sw / 2 + 0.2;
    b.box(sw, 2.9, 3.6, P.sugiBoard, { at: [sx, 0, ZB - 1.8] });
    b.shed(sw + 0.7, 4.1, 1.0, P.ibushiTile, { at: [sx, 2.9, ZB - 2.0], high: '+z' });
    for (const x of [-2.6, 0.2, 2.8]) b.window(1.4, 1.0, { at: [sx + x, 1.2, ZB - 3.6], facing: '-z', frame: P.sugiBoard, bars: [4, 2] });
    b.panel(1.7, 2.1, brown, { at: [X0 + sw + 0.2, 0.05, ZB - 1.8], facing: '+x', depth: 0.06 });
    const f = new Bars(b, tint(P.sugiBoard, -0.06));
    f.box(15.0, 1.6, 0.07, 0, 0, -9.6).box(0.07, 1.6, 12.8, 7.5, 0, -3.2).box(0.07, 1.6, 12.8, -7.5, 0, -3.2);
    for (const x of spread(9, -7.5, 7.5)) f.box(0.12, 1.75, 0.12, x, 0, -9.6);
    for (const z of spread(7, -9.6, 3.2)) f.box(0.12, 1.75, 0.12, 7.5, 0, z).box(0.12, 1.75, 0.12, -7.5, 0, z);
    f.flush();
    b.tree(4.6, { at: [5.2, 0, -7.4] });

    // ---- the entrance
    const zf = ZO + 0.13;
    b.panel(2.9, 2.55, white, { at: [OX, 0.1, zf], depth: 0.08 });
    b.box(3.4, 0.15, 1.1, P.concrete, { at: [OX, 0.05, zf + 0.5], jitter: false });
    if (hood) {
      for (const x of [-1.06, -0.36, 0.36, 1.06]) {
        b.panel(x * x > 1 ? 0.6 : 0.68, 2.3, brown, { at: [OX + x, 0.15, zf + 0.05], depth: 0.06 });
        b.panel(0.42, 1.1, P.windowDark, { at: [OX + x, 1.1, zf + 0.05], depth: 0.075 });
        b.panel(0.42, 0.04, brown, { at: [OX + x, 1.6, zf + 0.05], depth: 0.09 });
      }
      // the signboard, flat canopies on scrolled brackets, and the half-round hood between them
      b.box(2.5, 0.4, 0.12, P.norenBrown, { at: [OX, 2.78, zf + 0.75], jitter: false });
      for (const u of spread(5, -0.9, 0.9)) b.panel(0.24, 0.1, white, { at: [OX + u, 2.93, zf + 0.81], depth: 0.02 });
      b.sym((s) => {
        b.box(1.0, 0.16, 1.05, white, { at: [OX + s * 1.7, 3.1, zf + 0.5], jitter: false });
        b.box(0.22, 0.5, 0.7, white, { at: [OX + s * 1.72, 2.62, zf + 0.33], jitter: false });
      });
      const arch: [number, number][] = [];
      for (let i = 0; i <= 12; i++) arch.push([Math.cos((Math.PI * i) / 12) * 1.32, Math.sin((Math.PI * i) / 12) * 1.12]);
      const inner = [...arch].reverse().map(([x, y]) => [x * 0.86, y * 0.86] as [number, number]);
      b.extrude([...arch, ...inner], 1.05, white, { at: [OX, 3.2, zf + 0.5], jitter: false });
      b.extrude(arch.map(([x, y]) => [x * 0.88, y * 0.88]), 0.06, P.zinc, { at: [OX, 3.2, zf + 0.12], jitter: false });
      crest(b, 0.36, [OX, 3.68, zf + 0.16], '+z', P.gold, P.zinc);
      b.sphere(0.13, P.windowLit, { at: [OX, 4.0, zf + 0.72], segs: 8, jitter: false });
      b.light([OX, 0.1, zf + 0.9], 3.2);
    } else {
      // years of other uses: a roller shutter, a patch of bare mortar where the hood was
      b.panel(2.9, 0.95, P.mortarGrey, { at: [OX, 2.75, zf], depth: 0.04 });
      b.panel(2.6, 2.4, P.steel, { at: [OX, 0.12, zf + 0.05], depth: 0.06 });
      for (let i = 1; i < 8; i++) b.panel(2.6, 0.04, tint(P.steel, -0.1), { at: [OX, 0.12 + i * 0.3, zf + 0.05], depth: 0.08 });
    }

    // ---- the street: the red pillar box, the postman's bicycles, the pole thick with wires
    if (hood) {
      const px = OX + 2.35;
      const pz = 8.5;
      b.cyl(0.22, 1.2, P.postRed, { at: [px, 0.08, pz], segs: 12, jitter: false });
      b.cyl(0.27, 0.12, tint(P.postRed, -0.08), { at: [px, 0.08, pz], segs: 12, jitter: false });
      b.cyl(0.27, 0.08, P.postRed, { at: [px, 1.25, pz], segs: 12, jitter: false });
      b.dome(0.25, P.postRed, { at: [px, 1.32, pz], segs: 12, squash: 0.5, jitter: false });
      b.box(0.24, 0.05, 0.06, P.black, { at: [px, 1.05, pz + 0.2], jitter: false });
      b.box(0.2, 0.26, 0.05, P.white, { at: [px, 0.62, pz + 0.2], jitter: false });
    }
    if (!left) {
      bicycle(b, [-4.4, 0.1, 8.6], Math.PI / 2, P.postRed);
      bicycle(b, [-6.1, 0.1, 8.5], Math.PI / 2 + 0.1, P.postRed);
    }
    utilityPole(b, 'timber', [7.1, 0, 8.4], Math.PI / 2, { h: 8.6, wires: 0 });
    b.figure({ at: [OX - 1.6, 0.1, 9.2], color: P.doorBlue });
    b.collider(X1 - X0, ZM - ZB, { at: [(X0 + X1) / 2, 0, cz] });
    b.collider(XW - X0, ZW - ZM, { at: [wx, 0, (ZW + ZM) / 2] });
    b.collider(X1 - XW, ZO - ZM, { at: [OX, 0, (ZO + ZM) / 2] });
    b.collider(sw, 3.6, { at: [sx, 0, ZB - 1.8] });
    b.collider(15, 0.3, { at: [0, 0, -9.6] });
    b.sym((s) => b.collider(0.3, 12.8, { at: [s * 7.5, 0, -3.2] }));
  },
};
