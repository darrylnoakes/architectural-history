import { P, bays, bullockCart, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { panes, torch, wall, yard, EARTH } from './shared';

/* The hall is seven bays by three aisles. All its stone is built the same in every year; the two revisions
 * (cusped infill and paint; the school) are drawn last, between and against the pillars. */
const BAY = 3.3;
const XS = bays([BAY, BAY, BAY, BAY, BAY, BAY, BAY]);
const X = XS[7];
const ZS = [-15.9, -11.5, -7.1, -2.7];
const ZF = ZS[3];
const ZB = ZS[0];
const ZC = (ZF + ZB) / 2;
const PL = 1.1;
const PH = 4.3;
const BEAM = 0.45;
const ROOF = PL + PH + BEAM;
const POST = 0.42;

export const faujdarsHall: BuildingDef = {
  id: 'faujdars-hall',
  name: 'Faujdar’s hall of audience',
  style: 'Mughal, Akbar’s reign',
  date: 'c. 1585',
  summary:
    'The hall where a faujdar, the emperor’s military officer in a district, could sit in public, hear complaints and lend his horsemen to the men who collected the revenue. It is an open hall of three aisles, about 24 by 14 metres, on pillars of red sandstone. ' +
    'Brackets spread from every pillar to help the stone beams across, and a deep stone eave throws shade on the floor: an old Indian way of building, cut to a new Mughal taste and as different as could be from the thick walls and arches of the Sultan’s officer. ' +
    'In front are a court, a public platform, a record room and a treasury.',
  materials: ['red Sikri sandstone', 'thin lakhauri bricks in lime', 'lime plaster', 'timber doors'],
  lookFor: [
    { label: 'Bracket capitals', note: 'Arms of stone reach out from each pillar to shorten the beam’s span. The hall is a timber frame in sandstone.', at: [1.65, 5.0, -2.45] },
    { label: 'Deep eave (chhajja)', note: 'Slabs of stone sloping out on brackets, to keep sun and rain off the open front.', at: [6.6, 5.6, -1.4] },
    { label: 'Officer’s balcony', note: 'A raised seat in a canopied balcony on the back wall. Everyone in the hall could see who was being heard and by whom.', at: [0, 4.0, -14.3] },
    { label: 'Public platform', note: 'A stone platform (chabutra) in the court where petitioners waited and notices were called out.', at: [-7.5, 0.95, 6.4] },
    { label: 'Record room and treasury', note: 'Closed rooms of brick and plaster beside the open hall: papers on one side, money behind an iron-bound door on the other.', at: [17.6, 3.0, -3.4] },
  ],
  modelledOn:
    'The old hall of audience outside the fort at Mathura. F. S. Growse, collector in the 1870s, calls it “a handsome and substantial building divided into three aisles by ranges of red sand-stone pillars”. Its date is not recorded, nor whose hall it was: in Akbar’s time the town was one revenue district within the sarkar (division) of Agra, and the faujdars of Mathura whom Growse names held office from the 1640s on. The elevation, the balcony, the kiosks and the court here are taken from other halls of Akbar’s time',
  influences: ['akbari-synthesis'],
  revisions: [
    { year: 1785, note: 'About 1785, when Mahadji Sindhia’s officers governed the town, the front was brought up to date: cusped arches of brick and plaster between the pillars, whitewashed and painted. The year and the paint are a guess; the front arches are recorded later.' },
    { year: 1858, note: 'Soon after the rising of 1857 the hall became the town’s school. The front arches were blocked with a mud wall; Growse, who found them again by accident in the 1870s, had them opened, their heads filled with iron bars in a wooden frame and their lower part with a thin wall. The bell in the court calls the classes.' },
  ],
  build(b) {
    const red = b.pick([P.sikriRed, tint(P.sikriRed, 0.02), tint(P.sikriRed, -0.02)]);
    const light = tint(red, 0.05);
    const brickPlaster = mix(P.limewashOld, P.sikriRed, 0.14);

    // ---- the plinth
    b.terrace(X * 2 + 3.2, ZF - ZB + 3.4, PL, red, { at: [0, 0, ZC + 0.2], top: light, stairs: [{ side: '+z', w: 9 }] });
    b.box(X * 2 + 3.4, 0.18, ZF - ZB + 3.6, light, { at: [0, PL - 0.2, ZC + 0.2] });

    // ---- pillars, beams and slabs
    b.bracketPillar(POST, PH, red, { at: [0, PL, 0], xs: XS, zs: [ZF], reach: 0.95, capH: 0.62 });
    b.bracketPillar(POST, PH, red, { at: [0, PL, 0], xs: XS, zs: [ZS[1], ZS[2]], reach: 0.95, capH: 0.62, low: true });
    for (const z of ZS.slice(1)) b.box(X * 2 + POST, BEAM, POST * 0.95, light, { at: [0, PL + PH, z] });
    for (const x of XS) b.box(POST * 0.9, BEAM * 0.92, ZF - ZB, light, { at: [x, PL + PH, ZC] });
    b.box(X * 2 + POST + 0.1, 0.3, ZF - ZB + POST + 0.1, red, { at: [0, ROOF, ZC] });

    // ---- the back wall in panels, and half walls closing the ends of the two back aisles
    b.box(X * 2 + POST, PH + BEAM, 0.6, red, { at: [0, PL, ZB] });
    for (let i = 0; i < 7; i++) {
      const x = (XS[i] + XS[i + 1]) / 2;
      b.panel(2.4, 3.2, light, { at: [x, PL + 0.4, ZB - 0.3], facing: '-z', depth: 0.06 });
      b.panel(1.7, 2.7, tint(red, -0.06), { at: [x, PL + 0.6, ZB - 0.3], facing: '-z', shape: 'pointed', depth: 0.08 });
      if (i !== 3) {
        b.panel(2.2, 2.7, light, { at: [x, PL + 0.6, ZB + 0.3], depth: 0.06 });
        b.panel(1.8, 2.3, tint(red, -0.05), { at: [x, PL + 0.8, ZB + 0.3], depth: 0.08 });
      }
    }
    b.sym((s) => {
      b.box(0.5, PH, ZS[1] - ZB, red, { at: [s * X, PL, (ZS[1] + ZB) / 2] });
      b.jali(2.6, 2.4, light, { at: [s * (X + 0.26), PL + 1.0, (ZS[1] + ZB) / 2], facing: s > 0 ? '+x' : '-x', pattern: 'star', backing: tint(red, -0.16), cell: 0.65 });
      b.collider(0.5, 4.4, { at: [s * X, 0, (ZS[1] + ZB) / 2] });
    });
    b.collider(X * 2, 0.7, { at: [0, 0, ZB] });
    for (const x of XS) for (const z of ZS.slice(1)) b.collider(0.5, 0.5, { at: [x, 0, z] });

    // ---- the officer's balcony against the back wall, reached by a side stair
    b.box(3.0, 1.45, 1.5, red, { at: [0, PL, ZB + 1.0] });
    b.box(3.3, 0.16, 1.8, light, { at: [0, PL + 1.45, ZB + 1.05] });
    b.sym((s) => {
      for (const z of [0.45, 1.7]) b.box(0.16, 1.75, 0.16, P.buffSandstone, { at: [s * 1.35, PL + 1.6, ZB + z] });
      b.box(0.1, 0.5, 1.2, P.buffSandstone, { at: [s * 1.35, PL + 1.6, ZB + 1.07] });
    });
    b.box(2.6, 0.5, 0.1, P.buffSandstone, { at: [0, PL + 1.6, ZB + 1.72] });
    b.box(3.4, 0.16, 1.9, P.buffSandstone, { at: [0, PL + 3.35, ZB + 1.05] });
    b.stairs(0.9, 1.5, 2.2, 6, red, { at: [2.7, PL, ZB + 1.0], rotY: Math.PI / 2 });

    // ---- eave, parapet and kiosks
    const W = X * 2 + POST + 0.1;
    const D = ZF - ZB + POST + 0.1;
    b.chhajja(W, 1.55, light, { at: [0, ROOF + 0.02, ZC], d: D, only: ['+z', '+x', '-x'], spacing: 3.3, bracketW: 0.2, bracketH: BEAM });
    b.chhajja(W, 0.8, light, { at: [0, ROOF + 0.02, ZB - 0.32], facing: '-z', spacing: 3.3, bracketH: BEAM });
    b.box(W + 0.2, 0.7, D + 0.2, red, { at: [0, ROOF + 0.3, ZC] });
    b.box(W + 0.36, 0.14, D + 0.36, light, { at: [0, ROOF + 1.0, ZC] });
    b.box(W - 0.5, 0.05, D - 0.5, P.limewashOld, { at: [0, ROOF + 1.13, ZC], jitter: false });
    b.kangura(W + 0.2, 0.55, red, { at: [0, ROOF + 1.14, ZF + 0.18], spacing: 1.1, t: 0.18 });
    const deck = ROOF + 1.14;
    b.sym((s) => {
      b.box(2.4, 0.4, 2.4, red, { at: [s * (X - 1.2), deck, ZF - 1.4] });
      b.chhatri(2.1, 3.1, red, { at: [s * (X - 1.2), deck + 0.4, ZF - 1.4], domeColor: P.chunam });
    });

    // ---- the record room (left) and the treasury (right): brick and plaster, flat roofed
    const side = (s: 1 | -1, doorN: number) => {
      const x = s * 17.8;
      b.box(6.2, 0.5, 14.2, P.lakhauri, { at: [x, 0, -10.4] });
      b.box(5.6, 4.0, 13.6, brickPlaster, { at: [x, 0.5, -10.4] });
      b.box(5.9, 0.2, 13.9, light, { at: [x, 4.5, -10.4] });
      b.box(5.6, 0.7, 13.6, brickPlaster, { at: [x, 4.7, -10.4] });
      b.box(5.1, 0.05, 13.1, P.limewashOld, { at: [x, 5.38, -10.4], jitter: false });
      b.chhajja(5.6, 0.7, light, { at: [x, 4.45, -3.6], spacing: 1.4, bracketH: 0.4 });
      b.archway(4.6, 3.5, tint(brickPlaster, 0.04), { at: [x, 0.5, -3.5], t: 0.3, open: doorN === 1 ? 1.5 : 2.2, openH: 2.6, blind: doorN === 1 ? P.bark : 0x5a4238, frame: light });
      b.stairs(2.2, 0.5, 0.9, 3, light, { at: [x, 0, -2.75] });
      b.collider(6.2, 14.2, { at: [x, 0, -10.4] });
      if (doorN === 1) {
        for (const y of [1.0, 1.7, 2.35]) b.box(1.4, 0.1, 0.1, P.iron, { at: [x, y, -3.52] });
      } else {
        // shelves for the registers, seen through small windows on the hall side
        panes(b, [-14, -10.5, -7].map((z) => ({ x: x - s * 2.8, y: 1.9, z, w: 0.9, h: 1.3, f: s > 0 ? '-x' as const : '+x' as const })), 0x4a362e, { glow: false });
      }
      panes(b, [-14, -10.5, -7].map((z) => ({ x: x + s * 2.8, y: 3.4, z, w: 0.5, h: 0.6, f: s > 0 ? '+x' as const : '-x' as const })), 0x4a362e, { glow: false });
    };
    side(-1, 3);
    side(1, 1);

    // ---- the court: a public platform with a tree, the wall and a gate
    b.box(5.4, 0.8, 5.4, red, { at: [-7.5, 0, 6.4] });
    b.box(5.7, 0.14, 5.7, light, { at: [-7.5, 0.8, 6.4] });
    neem(b, 7, [-7.5, 0.9, 5.6]);
    b.collider(5.4, 5.4, { at: [-7.5, 0, 6.4] });
    b.box(3.4, 0.03, 16.4, tint(P.buffSandstone, -0.04), { at: [0, 0.03, 9.0], jitter: false });
    yard(b, -20.9, 20.9, -3, 18, EARTH);
    const Z = 18.4;
    const lime = brickPlaster;
    wall(b, -21.3, Z, -3.4, Z, 3.0, 0.6, lime, light);
    wall(b, 3.4, Z, 21.3, Z, 3.0, 0.6, lime, light);
    b.sym((s) => wall(b, s * 21.2, -18.2, s * 21.2, Z - 0.3, 3.0, 0.5, lime, light));
    wall(b, -21.4, -18.4, 21.4, -18.4, 3.0, 0.5, lime, light);
    b.archway(6.8, 6.0, red, { at: [0, 0, Z], t: 2.0, open: 3.0, openH: 4.4, shape: 'four-centred', frame: light, spandrel: light, surround: P.buffSandstone, both: true });
    b.kangura(6.8, 0.6, red, { at: [0, 6.0, Z + 0.75], spacing: 0.7, t: 0.2 });
    b.sym((s) => {
      b.chhatri(1.4, 2.1, red, { at: [s * 2.6, 6.0, Z - 0.1], domeColor: P.chunam });
      b.collider(1.9, 2, { at: [s * 2.45, 0, Z] });
      torch(b, [s * 2.2, 0, Z - 2.4]);
      torch(b, [s * 5.2, PL, ZF + 1.2], 1.4);
    });
    bullockCart(b, [12.6, 0, 9.6], 2.6);

    // ================ revisions: drawn last, nothing above depends on them
    const q = { jitter: false as const };
    if (b.since(1785)) {
      const white = P.chunam;
      const oh = PH - 0.35;
      b.arcade(X * 2, PH, 7, white, { at: [0, PL, ZF], shape: 'cusped', cusps: 7, t: 0.26, pier: 0.62, openH: oh, spandrel: P.distemperGreen, surround: P.distemperPink, ...q });
      // painted bands on the parapet
      b.box(W + 0.26, 0.42, 0.06, white, { at: [0, ROOF + 0.44, ZF + POST / 2 + 0.16], ...q });
      panes(b, XS.slice(0, 7).map((x) => ({ x: x + BAY / 2, y: ROOF + 0.52, z: ZF + POST / 2 + 0.2, w: 1.4, h: 0.26, f: '+z' as const })), P.sindoor);
    }
    if (b.since(1858)) {
      for (let i = 0; i < 7; i++) {
        const x = (XS[i] + XS[i + 1]) / 2;
        if (i !== 3) b.box(BAY - 0.7, 1.7, 0.18, P.limewash, { at: [x, PL, ZF], ...q });
        // the head of the arch: bars in a wooden frame
        b.box(BAY - 0.7, 0.1, 0.16, P.doorGreen, { at: [x, PL + 2.5, ZF], ...q });
        for (const u of [-0.8, -0.4, 0, 0.4, 0.8]) b.box(0.05, 1.35 - Math.abs(u) * 0.55, 0.05, P.iron, { at: [x + u, PL + 2.6, ZF], ...q });
      }
      // the school bell on its frame
      b.sym((s) => b.box(0.16, 3, 0.16, P.bark, { at: [7 + s * 0.8, 0, 5], ...q }));
      b.box(2.1, 0.16, 0.18, P.bark, { at: [7, 3, 5], ...q });
      b.cyl(0.34, 0.5, P.bronze, { at: [7, 2.4, 5], rTop: 0.16, segs: 8, ...q });
    }
  },
};
