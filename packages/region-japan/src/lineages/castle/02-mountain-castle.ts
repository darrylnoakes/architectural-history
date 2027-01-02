import { P, mix, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Bag, bank, flight, lineCollider, plankWall, scarp, screens, timberBridge, type Pt } from './shared';

/*
 * Three baileys in steps, cut in the hill: 1.8, 4.4 and 6.4 m above the plot's ground. A dry moat
 * crosses the ridge in front of the outer bailey and another, deeper to look down into, between the
 * outer bailey and the main one.
 */
const L1 = 1.8, L2 = 4.4, L3 = 6.4;
const outer: Pt[] = [[-32, 29], [-6, 32], [22, 31], [34, 26], [36, 16.4], [-36, 16.4]];
const main: Pt[] = [[-33, 3.2], [33, 3.2], [35, -8], [30, -19], [-30, -19], [-35, -9]];
const top: Pt[] = [[-26, -17.4], [16, -17.4], [21, -26], [17, -39.6], [-16, -41], [-27, -34]];
const OX = 8, MX = -4; // the outer gate and the main gate are not in line

/** A two-storey turret of planks on posts, with a board roof held down by poles and stones. */
function plankTurret(b: Builder, at: Vec3, w: number, d: number, color: number) {
  b.group({ at }, () => {
    b.box(w, 3.0, d, color);
    const up = 0.45; // the upper floor stands out over the lower
    b.box(w + up * 2, 0.22, d + up * 2, tint(color, -0.1), { at: [0, 2.9, 0] });
    b.box(w + up * 2 - 0.1, 2.3, d + up * 2 - 0.1, tint(color, 0.03), { at: [0, 3.1, 0] });
    const T = new Bag(), H = new Bag();
    for (const s of [1, -1]) {
      for (let i = 0; i <= 3; i++) {
        const x = -w / 2 + (i * w) / 3, z = -d / 2 + (i * d) / 3;
        T.box(x - 0.08, x + 0.08, 0, 2.9, s * (d / 2 + 0.05) - 0.05, s * (d / 2 + 0.05) + 0.05);
        T.box(s * (w / 2 + 0.05) - 0.05, s * (w / 2 + 0.05) + 0.05, 0, 2.9, z - 0.08, z + 0.08);
      }
      for (const u of [-1, 0, 1]) {
        const x = (u * w) / 3, z = (u * d) / 3, zz = s * (d / 2 + up - 0.02), xx = s * (w / 2 + up - 0.02);
        H.quad([x - 0.3, 3.9, zz], [x + 0.3, 3.9, zz], [x + 0.3, 4.5, zz], [x - 0.3, 4.5, zz]);
        H.quad([xx, 3.9, z - 0.3], [xx, 3.9, z + 0.3], [xx, 4.5, z + 0.3], [xx, 4.5, z - 0.3]);
        // shutters hinged at the top, propped out
        T.quad([x - 0.38, 4.6, zz], [x + 0.38, 4.6, zz], [x + 0.38, 4.25, zz + s * 0.55], [x - 0.38, 4.25, zz + s * 0.55]);
        T.quad([xx, 4.6, z - 0.38], [xx, 4.6, z + 0.38], [xx + s * 0.55, 4.25, z + 0.38], [xx + s * 0.55, 4.25, z - 0.38]);
      }
    }
    T.add(b, tint(color, -0.08));
    H.add(b, P.black, { jitter: false });
    boardRoof(b, w + 0.9, d + 0.9, 1.7, [0, 5.4, 0]);
  });
  b.collider(w, d, { at: [at[0], 0, at[2]] });
}

/** A low roof of split boards held down with poles and stones. */
function boardRoof(b: Builder, w: number, d: number, h: number, at: Vec3, color: number = P.kokera, wall: number = P.sugiBoard) {
  const ov = 0.75;
  b.gable(w, d, h, color, { at, overhang: ov, thick: 0.09, wall });
  const S = new Bag(), B = new Bag();
  for (const s of [1, -1]) for (const u of [0.12, 0.5, 0.88]) {
    const z = s * (d / 2 + ov) * (1 - u), y = h - (h * Math.abs(z)) / (d / 2) + 0.13;
    B.box(-w / 2 - ov, w / 2 + ov, y - 0.02, y + 0.07, z - 0.05, z + 0.05);
    const n = Math.round(w / 1.7);
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + ((i + 0.3 + (u * 7 + i * 0.37) % 0.4) * w) / n;
      S.box(x - 0.16, x + 0.16, y + 0.0, y + 0.2, z - 0.13, z + 0.13);
    }
  }
  B.box(-w / 2 - ov, w / 2 + ov, h + 0.03, h + 0.2, -0.2, 0.2);
  B.add(b, tint(color, -0.12), { at });
  S.add(b, P.ishigaki, { at });
}

export const mountainCastle: BuildingDef = {
  id: 'mountain-castle',
  name: 'Mountain castle',
  style: 'Castle of the Warring States, earth and timber',
  date: 'c. 1530',
  summary:
    'In the century of civil war after 1467 northern Omi passed to the Azai, a family of local warriors, and the south stayed with the Rokkaku, the old governors. Every small lord between them kept a hill like this one. ' +
    'It has become a place to live as well as to fight in: terraces in steps hold a hall for the lord, a store and a well, and each step is guarded by a bank of earth, a wall of planks with loopholes and turrets of two storeys. ' +
    'The strength is still in the digging. Dry moats cut the ridge, and the way in turns at every gate so that attackers show their sides. ' +
    'There is still no tile and no plaster, and here no stone either, although the Rokkaku at Kannonji, on a hill in the middle of the plain, already had stone walls by 1556, when a temple’s accounts mention them, which is early for Japan.',
  materials: ['earth cut and rammed', 'turf', 'cedar and chestnut posts and planks', 'split boards held by stones', 'reed thatch', 'clay daub'],
  modelledOn:
    'Generic, with the stepped terraces, banks and ridge cuts of Odani, Nagahama (the castle of the Azai, usually dated from the 1520s, which fell in 1573), whose earthworks remain. The timber buildings are reconstructed from excavated post holes and footing stones and from pictures of the period, and their upper parts are a guess.',
  influences: ['guns-and-castles'],
  revisions: [
    { year: 1560, note: 'Guns are now made in Omi itself, at Kunitomo. The plank wall of the outer bailey is now daubed thickly with clay, which is slower to burn and stops more than an arrow.' },
  ],
  lookFor: [
    { label: 'Dry moat (karabori)', note: 'The ridge is cut through between the outer and the main bailey. From the bottom an attacker looks up at the full height of the scarp with the wall on top of it.', at: [16, 0.1, 6.7] },
    { label: 'Earth bank (dorui)', note: 'The earth from the ditch is heaped along the edge of the terrace and turfed, and the plank wall stands behind its crest.', at: [22, 5.3, 2.0] },
    { label: 'Gate with a fighting platform', note: 'Defenders stand on a boarded deck over the gate, screened by planks, and can shoot or drop stones on whoever is below.', at: [OX, 6.0, 30.6] },
    { label: 'Plank turret (yagura)', note: 'Two storeys of posts and boards at the corner of the main bailey, with shutters to shoot from; the board roof is held down by poles and stones.', at: [-28.5, 9.2, 3.0] },
    { label: 'Lord’s hall', note: 'A house with a raised floor, sliding paper screens and a shingled roof: in peacetime the family usually lived at the foot of the hill, but by now many lords had proper rooms above as well.', at: [-6, 8.4, -21.2] },
  ],
  build(b) {
    const turf = mix(P.turf, P.grassDry, 0.25), bare = mix(P.earth, P.soil, 0.2), floor = mix(P.earth, P.sand, 0.25);
    const plank = mix(P.sugiBoard, P.oak, 0.25), timber = mix(P.oak, P.sugiBoard, 0.45);
    scarp(b, outer, 0, L1, 2.2, floor, turf, bare);
    scarp(b, main, 0, L2, 3.6, floor, turf, bare);
    scarp(b, top, L2 - 0.05, L3, 2.0, tint(floor, 0.02), turf, bare);
    b.deck(66, 14, L1, { at: [0, 0, 23.4] });
    b.deck(62, 21, L2, { at: [0, 0, -7.8] });
    b.deck(40, 21.5, L3, { at: [-4, 0, -28.6] });

    // ---- the outer moat and its bridge, then the moat between the baileys
    b.dig([[-41, 34.6], [-8, 37.2], [24, 36], [41, 32], [41, 39.4], [24, 43.4], [-8, 44.6], [-41, 42]], 3.0, { slope: 2.8, color: P.soil });
    timberBridge(b, OX, 33.4, 45.4, 0.35, 2.8, -3.0, timber, { trestles: [38.2, 41.6] });
    flight(b, 3.0, 0, L1, 2.8, 5, mix(P.earth, P.oak, 0.3), [OX, 0, 33.8]);
    b.dig([[-41, 7.6], [41, 7.6], [41, 13.4], [-41, 13.4]], 2.2, { slope: 2.2, color: P.soil });
    timberBridge(b, MX, 2.8, 17, L2 - 0.1, 2.8, -2.2, timber, { trestles: [7.8, 12.6] });
    // up from the outer bailey to the end of the bridge
    flight(b, 2.8, L1, L2 - 0.1, 4.6, 8, timber, [MX, 0, 21.6]);

    // ---- the outer bailey: a plank wall behind a low bank, and the gate
    const y1 = L1;
    const front: Pt[][] = [[[-30.6, 27.6], [-6, 30.4], [OX - 2.6, 30.0]], [[OX + 2.6, 29.8], [21.6, 29.4], [32.8, 24.8], [34.4, 17.6]]];
    for (const l of [...front, [[-34, 17.6], [-30.6, 27.6]] as Pt[]]) lineCollider(b, l);
    plankWall(b, [[-34, 17.6], [-30.6, 27.6]], y1, 2.0, plank, { holes: true });
    gateHouse(b, [OX, y1, 29.9], timber, plank);
    // sheds along the back of the outer bailey: a stable and a store of arrows and rice
    shed(b, [22, y1, 20.8], 9, 3.6, timber, true);
    shed(b, [-21, y1, 20.8], 10, 3.6, timber, false);

    // ---- the main bailey: bank and wall along the moat, turrets at the corners
    const y2 = L2;
    for (const l of [[[-24.6, 1.6], [MX - 2.2, 1.6]], [[MX + 2.2, 1.6], [24.6, 1.6]]] as Pt[][]) {
      bank(b, l, y2, 2.4, 0.8, turf);
      plankWall(b, l.map(([x, z]) => [x, z - 0.5] as Pt), y2 + 0.65, 1.8, plank, { holes: true });
      lineCollider(b, l, 1.6);
    }
    const wings: Pt[][] = [[[31.8, -1.8], [33.6, -8], [29.2, -17.8], [22, -18]], [[-31.8, -1.8], [-33.6, -9], [-29.2, -17.8], [-28, -17.8]]];
    for (const l of wings) {
      plankWall(b, l, y2, 1.9, plank);
      lineCollider(b, l);
    }
    plankTurret(b, [-28.4, y2, 0], 5.2, 4.6, plank);
    plankTurret(b, [28.4, y2, 0], 5.2, 4.6, tint(plank, -0.02));
    // two posts and a lintel at the head of the bridge
    b.sym((s) => b.box(0.36, 3.0, 0.36, timber, { at: [MX + s * 1.9, y2, 1.6] }));
    b.box(4.8, 0.32, 0.36, timber, { at: [MX, y2 + 2.8, 1.6] });
    b.gable(4.4, 1.2, 0.5, P.kokera, { at: [MX, y2 + 3.12, 1.6], overhang: 0.4, thick: 0.08, wall: timber });
    // the storehouse: thick clay walls under thatch, and a long barrack
    b.group({ at: [22, y2, -10.5] }, () => {
      b.box(7.6, 2.7, 5, P.tsuchikabe);
      b.thatchRoof(7.6, 5, 3.1, P.kayaThatchOld, { at: [0, 2.7, 0], thick: 0.5, overhang: 0.7 });
      b.box(1.3, 1.8, 0.08, tint(timber, -0.08), { at: [0, 0.1, 2.52] });
    });
    b.collider(7.6, 5, { at: [22, 0, -10.5] });
    b.group({ at: [-20.5, y2, -11] }, () => {
      b.box(12, 2.4, 4.6, mix(plank, P.tsuchikabe, 0.35));
      boardRoof(b, 12, 4.6, 1.5, [0, 2.4, 0]);
      for (const x of [-4, 0, 4]) b.box(1.4, 1.75, 0.06, x ? P.sugiBoard : P.black, { at: [x, 0, 2.33], jitter: false });
    });
    b.collider(12, 4.6, { at: [-20.5, 0, -11] });
    // a well with a sweep of stones round it, and a pile of stones for throwing
    b.cyl(0.8, 0.7, P.ishigaki, { at: [6, y2, -8], segs: 8 });
    b.cyl(0.6, 0.03, P.black, { at: [6, y2 + 0.7, -8], segs: 8, jitter: false });
    b.sym((s) => b.box(0.12, 2.1, 0.12, timber, { at: [6 + s * 0.9, y2, -8] }));
    b.box(2.2, 0.12, 0.14, timber, { at: [6, y2 + 2.1, -8] });
    for (const [x, z, r] of [[12, -2.4, 0.5], [12.7, -2.1, 0.4], [12.3, -1.8, 0.35]]) b.blob(r, P.ishigaki, { at: [x, y2 + r * 0.5, z], detail: 0 });

    // ---- the top bailey: the lord's hall, a kitchen, a lookout at the back
    const y3 = L3;
    flight(b, 3.0, L2, L3, 2.9, 7, mix(P.earth, P.oak, 0.35), [-6, 0, -14.8]);
    b.group({ at: [-6, y3, -26.5] }, () => {
      const W = 14, D = 8.4, wood = P.hinokiAged;
      b.box(W, 3.1, D, P.jurakuWall);
      b.box(W + 0.1, 0.9, D + 0.1, tint(P.sugiBoard, -0.02));
      screens(b, -W / 2 + 0.2, W / 2 - 0.2, 1.8, [0, 0.55, D / 2], '+z', wood);
      b.box(W + 0.6, 0.12, 1.3, wood, { at: [0, 0.44, D / 2 + 0.65] });
      for (const x of [-7, -3.5, 0, 3.5, 7]) b.box(0.13, 2.7, 0.13, wood, { at: [x, 0, D / 2 + 1.2] });
      b.box(2.0, 0.24, 0.6, P.ishigaki, { at: [0, 0, D / 2 + 1.6] });
      b.curvedRoof(W, D, 2.9, P.kokera, { at: [0, 3.1, 0], edge: 0.16, overhang: 1.5, drop: 0.4, sag: 0.18, upturn: 0.08, sweep: 1, segs: 2, gableAt: 0.3, verge: 0.6, hips: false, ridgeEnds: 'none', ridgeColor: tint(P.kokera, -0.12), soffit: wood, wall: P.sugiBoard, barge: wood });
    });
    b.collider(14, 8.4, { at: [-6, 0, -26.5] });
    b.group({ at: [9.6, y3, -30] }, () => {
      b.box(6, 2.4, 7, mix(P.tsuchikabe, P.sugiBoard, 0.25));
      b.thatchRoof(6, 7, 3.2, P.kayaThatchOld, { at: [0, 2.4, 0], thick: 0.45, overhang: 0.6, form: 'irimoya' });
      b.box(1.2, 1.75, 0.06, P.black, { at: [-1.0, 0, 3.52], jitter: false });
    });
    b.collider(6, 7, { at: [9.6, 0, -30] });
    const crest: Pt[] = [[-1, -18.6], [15, -18.6], [19.4, -26], [15.8, -38.6], [-15.6, -39.8], [-25.4, -33.6], [-24.6, -18.6], [-11, -18.6]];
    plankWall(b, crest, y3, 1.7, plank);
    lineCollider(b, crest);
    // banners along the front in one plain device
    b.loose(() => {
      for (const x of [-18, -12, 14, 19.5]) {
        b.box(0.08, 4.6, 0.08, P.bamboo, { at: [x, y2, -0.2] });
        b.box(0.5, 2.7, 0.03, P.norenIndigo, { at: [x + 0.3, y2 + 1.8, -0.2], jitter: false });
        b.box(0.3, 0.3, 0.05, P.shikkui, { at: [x + 0.3, y2 + 3.6, -0.2], jitter: false });
      }
    });
    // fire baskets by the two gates
    b.loose(() => {
      for (const [x, y, z] of [[OX + 4.2, y1, 28.0], [MX + 3.6, y2, -0.8]]) {
        b.cyl(0.07, 1.2, timber, { at: [x, y, z], segs: 5 });
        b.cyl(0.2, 0.3, P.iron, { at: [x, y + 1.15, z], rTop: 0.33, segs: 6 });
        b.cone(0.22, 0.4, P.windowLit, { at: [x, y + 1.4, z], segs: 5, jitter: false });
        b.light([x, y, z], 4, 0xffa850);
      }
    });
    for (const [x, z] of [[-38.5, -24], [38.5, -16], [36, -34], [-35, -38]]) b.tree(7, { kind: 'pine', at: [x, 0, z] });
    // last, because it changes: the front wall of the outer bailey, bare planks and later daubed with clay
    const daub = b.since(1560) ? tint(P.tsuchikabe, 0.03) : undefined;
    for (const l of front) plankWall(b, l, y1, 2.1, plank, { holes: true, daub });
  },
};

/** A gate with a deck over it, screened with planks, under a board roof. */
function gateHouse(b: Builder, at: Vec3, timber: number, plank: number) {
  b.group({ at }, () => {
    b.sym((s) => {
      for (const z of [-1.3, 1.3]) b.box(0.42, 3.0, 0.42, timber, { at: [s * 1.9, 0, z] });
      b.box(1.1, 2.7, 0.12, plank, { at: [s * 2.4, 0, 1.3] });
      b.box(0.1, 2.5, 1.5, tint(plank, -0.06), { at: [s * 1.6, 0, 0.4] });
    });
    b.box(6.4, 0.3, 3.6, timber, { at: [0, 2.9, 0] });
    b.sym((s) => {
      b.box(6.4, 1.15, 0.1, plank, { at: [0, 3.2, s * 1.75] });
      b.box(0.1, 1.15, 3.6, plank, { at: [s * 3.15, 3.2, 0] });
      for (const z of [-1.6, 1.6]) b.box(0.2, 2.3, 0.2, timber, { at: [s * 3.0, 3.2, z] });
    });
    boardRoof(b, 6.2, 3.4, 1.2, [0, 5.4, 0]);
  });
  b.sym((s) => b.collider(1.2, 3, { at: [at[0] + s * 2.3, 0, at[2]] }));
}

/** A lean shed of posts and boards, open to the front as a stable or closed as a store. */
function shed(b: Builder, at: Vec3, w: number, d: number, timber: number, open: boolean) {
  b.group({ at }, () => {
    const c = mix(P.sugiBoard, P.oakSilver, 0.3);
    b.box(w, 2.1, 0.1, c, { at: [0, 0, -d / 2] });
    b.sym((s) => b.box(0.1, 2.1, d, c, { at: [(s * w) / 2, 0, 0] }));
    for (let i = 0; i <= 4; i++) b.box(0.16, 2.1, 0.16, timber, { at: [-w / 2 + (i * w) / 4, 0, d / 2] });
    if (open) b.box(w - 0.4, 0.5, 1.2, P.thatch, { at: [0, 0, -d / 2 + 0.8] });
    else b.box(w, 2.1, 0.08, tint(c, -0.03), { at: [0, 0, d / 2 - 0.1] });
    boardRoof(b, w, d, 1.1, [0, 2.1, 0]);
  });
  b.collider(w, d, { at: [at[0], 0, at[2]] });
}
