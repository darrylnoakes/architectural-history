import { P, entablatureSize, mix, orderSize, pitchRise, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, boxes, couch, crowd, drums, floors, jarRow, mesh, pierced, type Box6, type Hole } from './shared';

/*
 * The long porch, half its true length: 82 x 26 m over all with the strip of open square in front. The
 * building is 22.6 m deep (the real one about 25). x from -41 to 41; the open square at z 10.7 to 13.
 */
const N = 36, STEP = 2.28; // columns of the front, and their spacing (2.34 m in fact)
const col = (i: number): number => (i - (N - 1) / 2) * STEP;
const ZF = 9.35, ZI = 3.9, ZM = -1.3, ZX = -6.6, ZB = -12.0; // front row, inner row, wall under the ridge, wall between rooms, back wall
const Y0 = 0.6, H = 6.2; // the floor, and the height of the outer columns
const UNITS = 16, UW = 4.95; // units of two rooms, one behind the other
const ux = (i: number): number => (i - UNITS / 2) * UW; // the party wall before unit i
const UP = 5.05; // the upper floor

export const southStoa: BuildingDef = {
  id: 'south-stoa',
  name: 'The long porch',
  style: 'Early Hellenistic, Doric and Ionic',
  date: 'about 300 BC',
  summary:
    'A stoa is a roofed porch open along one side, where people walked, traded, dined and waited out the rain. The South Stoa of Corinth was one of the longest in Greece: 164 m, with 71 Doric columns in front, 34 Ionic ones inside, and 33 units of two rooms behind. Half of it stands here, with 36, 17 and 16. ' +
    'Oscar Broneer, who published it in 1954, set it after 338 BC, when the Macedonians made Corinth the meeting place of their league. Pottery under its terrace now puts it about 300 BC, or in the 280s. ' +
    'Nobody knows who paid. The rooms have been called taverns, dining rooms and lodgings for guests; only their wells are certain.',
  materials: ['poros limestone', 'fine white stucco', 'pale Corinthian tiles', 'timber floors and rafters'],
  lookFor: [
    { label: 'Doric outside', note: 'Thin columns with small, steep capitals stand 2.3 m apart, close enough for a block of the soft local stone to reach from one to the next.', at: [-29.6, 4.6, 10.0] },
    { label: 'Ionic inside', note: 'Every second bay has an Ionic column. David Scahill (2012) showed that they most likely carried a balcony in front of the upper rooms, not the roof.', at: [14.6, 4.4, 4.5] },
    { label: 'A well in each unit', note: 'Of the 33 front rooms 31 had a well, fed by a tunnel from the Peirene spring. A bucket let down there kept wine cool.', at: [27.6, 1.6, -3.2] },
    { label: 'Painted frieze', note: 'Blue triglyphs over white stucco. There is one over each column and one between, all along the front.', at: [6.8, 7.9, 10.2] },
    { label: 'Doors in series', note: 'Sixteen front doors of one size, each a little off the middle of its room. In a dining room that leaves space for the couches along the wall.', at: [-7.2, 2.4, -0.8] },
  ],
  influences: ['macedonian-court'],
  modelledOn:
    'The South Stoa at Corinth, half its length, a little shallower, and the slope it stood on left out. After Oscar Broneer, Corinth I.4 (1954), and David Scahill’s study of 2012; dates from Scahill, Guy Sanders and, for the 280s, Sarah James (2019). The upper floor is inferred from its stairs and fragments.',
  revisions: [
    {
      year: -146,
      note: 'In 146 BC the Roman consul Lucius Mummius took Corinth. Ancient writers say that the men were killed and the women and children sold as slaves. Some buildings were pulled down, others stood, and a few people went on living among them until Caesar’s colony of 44 BC. The stoa is shown standing but damaged. Some of its wells were filled with rubbish and debris, but whether by the soldiers or in the years after is disputed. Cart ruts across the open ground are usually dated to these years. Which bays lost their roof is assumed.',
    },
    {
      year: 20,
      note: 'By about AD 20 the colony has mended and roofed the stoa, and the square before it is paved. Over the next century walls between rooms were taken out to make offices, which Broneer gave to officials of the town and of the Isthmian Games. Some had floors of marble and mosaic. The marble door frames are assumed.',
    },
  ],
  build(b) {
    const mended = b.since(20), ruined = b.since(-146) && !mended, cut = b.cutaway;
    const poros = P.porosStone, white = mix(P.stucco, poros, 0.22), wall = tint(P.stucco, -0.015);
    const s = orderSize(H, { age: 'hellenistic' }), E = 1.5, out = entablatureSize(E).out, t = s.top * 2;
    const xs = Array.from({ length: N }, (_, i) => col(i)), XE = col(N - 1);
    const eave = Y0 + H + E, zMid = (ZF + ZB) / 2, W = XE * 2 + t + out * 2, D = ZF - ZB + t + out * 2, rise = pitchRise(D, 13.5);
    /** Height of the underside of the roof at z. */
    const roofAt = (z: number): number => eave + rise * (1 - Math.abs(z - zMid) / (D / 2)) - 0.1;
    // where the building is opened: the front of the roof is off from X1, the upper floor too from X2
    const X1 = ux(6), X2 = ux(11);

    // ---- the steps and the floor
    b.box(XE * 2 + 2.2, 0.2, ZF - ZB + 1.9, tint(poros, -0.05), { at: [0, 0, zMid + 0.35], ...Q });
    b.box(XE * 2 + 1.9, 0.2, ZF - ZB + 1.35, tint(poros, -0.02), { at: [0, 0.2, zMid + 0.35], ...Q });
    b.box(XE * 2 + 1.4, 0.2, ZF - ZB + 0.8, poros, { at: [0, 0.4, zMid + 0.35], ...Q });

    // ---- the front row and what it carries. In 146 BC five columns of the middle fell
    const gone = [16, 17, 18, 19, 20], stumps = [2.7, 1.1, 0.6, 1.9, 3.6];
    xs.forEach((x, i) => {
      const k = ruined ? gone.indexOf(i) : -1;
      b.orderColumn(s.r, H, white, { at: [x, Y0, ZF], age: 'hellenistic', seed: i + 1, drums: k >= 0 ? 6 : 1, ...(k >= 0 ? { broken: stumps[k] } : {}) });
    });
    const paint = ruined ? { triglyph: mix(P.egyptianBlue, white, 0.55), taenia: mix(P.frescoRed, white, 0.45), mutule: mix(P.egyptianBlue, white, 0.55) } : undefined;
    const beam = (list: number[]): void => { b.entablature(list, E, white, { at: [0, Y0 + H, ZF], t, between: 1, ...(paint ? { paint } : {}) }); };
    if (ruined) { beam(xs.slice(0, 16)); beam(xs.slice(21)); } else beam(xs);

    // ---- the end walls, with an anta behind the corner column, their beam and their gables
    for (const sd of [-1, 1]) {
      const x0 = Math.min(sd * (XE + 0.26), sd * (XE - 0.3)), x1 = Math.max(sd * (XE + 0.26), sd * (XE - 0.3));
      boxes(b, [[x0, x1, Y0, eave, ZB - 0.25, ZF - 2.0]], white);
      boxes(b, [[x0, x1, Y0 + H, eave - 0.001, ZF - 2.0, ZF - 0.2]], white);
      boxes(b, [[Math.min(sd * (XE + 0.2), sd * (XE + 0.32)), Math.max(sd * (XE + 0.2), sd * (XE + 0.32)), Y0, Y0 + 1.05, ZB - 0.3, ZF - 1.95]], poros);
      boxes(b, [[Math.min(sd * XE, sd * (XE + t / 2 + out)), Math.max(sd * XE, sd * (XE + t / 2 + out)), eave - 0.28, eave, ZB - t / 2 - out, ZF + t / 2]], tint(white, 0.02));
      boxes(b, [[Math.min(sd * XE, sd * (XE + 0.3)), Math.max(sd * XE, sd * (XE + 0.3)), Y0 + H + 0.52, Y0 + H + 0.62, ZB - 0.25, ZF - 0.3]], P.frescoRed);
      b.pediment(D, rise, white, { at: [sd * (XE + 0.24), eave, zMid], facing: sd > 0 ? '+x' : '-x', d: 0.4, out: 0.42, ornaments: 'palmette', ornament: P.terracotta });
    }

    // ---- the back wall: plain blocks, with small windows to the upper rooms
    b.box(XE * 2 + 0.5, eave - Y0, 0.5, white, { at: [0, Y0, ZB], ...Q });
    b.box(XE * 2 + 0.62, 1.05, 0.62, poros, { at: [0, Y0, ZB], ...Q });
    b.box(W, 0.28, out + 0.25, tint(white, 0.02), { at: [0, eave - 0.28, ZB - 0.2 - out / 2], ...Q });
    boxes(b, Array.from({ length: UNITS }, (_, i): Box6 => { const x = ux(i) + UW / 2; return [x - 0.4, x + 0.4, UP + 1.1, UP + 2.0, ZB - 0.27, ZB - 0.2]; }), SHADE);
    boxes(b, Array.from({ length: UNITS - 1 }, (_, i): Box6 => [ux(i + 1) - 0.03, ux(i + 1) + 0.03, Y0 + 1.05, eave - 0.3, ZB - 0.262, ZB - 0.2]), tint(white, -0.05));

    // ---- the wall under the ridge, in three lengths: whole, cut above the balcony, cut above the doors
    const doorOf = (i: number): Hole => ({ x: ux(i) + UW / 2 - 0.55, w: 1.35, h: 2.75, head: 'flat' });
    const upDoor = (i: number): Hole => ({ x: ux(i) + UW / 2 - 0.55, w: 1.0, h: UP - Y0 - 0.02 + 2.05, head: 'flat', sill: 0 });
    const ridge = roofAt(ZM) - Y0;
    const length = (i0: number, i1: number, h: number): void => {
      pierced(b, i0 === 0 ? -XE : ux(i0), i1 === UNITS ? XE : ux(i1), h, 0.45, wall, Array.from({ length: i1 - i0 }, (_, k) => doorOf(i0 + k)), [0, Y0, ZM + 0.22]);
    };
    length(0, 6, ridge);
    length(6, 11, cut ? UP - Y0 : ridge);
    length(11, UNITS, cut ? 3.6 : ridge);
    const covered = (i: number): boolean => !cut || i < 6;
    const all = Array.from({ length: UNITS }, (_, i) => i);
    // the dark of the rooms, where they are closed, and the doors of the balcony
    boxes(b, all.filter(covered).map((i): Box6 => { const d = doorOf(i); return [d.x - 0.7, d.x + 0.7, Y0, Y0 + 2.76, ZM - 0.5, ZM - 0.3]; }), SHADE);
    boxes(b, all.filter(covered).map((i): Box6 => { const d = upDoor(i); return [d.x - 0.48, d.x + 0.48, UP, UP + 2.05, ZM + 0.22, ZM + 0.25]; }), SHADE);
    const frames = (list: number[], w: number, color: number): void => boxes(b, list.flatMap((i): Box6[] => { const x = doorOf(i).x; return [[x - 0.67 - w, x - 0.67, Y0, Y0 + 2.75, ZM + 0.2, ZM + 0.3], [x + 0.67, x + 0.67 + w, Y0, Y0 + 2.75, ZM + 0.2, ZM + 0.3], [x - 0.7 - w, x + 0.7 + w, Y0 + 2.75, Y0 + 2.75 + w * 1.3, ZM + 0.2, ZM + 0.33]]; }), color);
    const offices = [2, 3, 7, 12, 13];
    frames(mended ? all.filter((i) => !offices.includes(i)) : all, 0.13, P.oak);
    if (mended) frames(offices, 0.2, P.marble);

    // ---- the inner row, its beam and the balcony it carries
    const HI = UP - 0.55 - Y0, r = 0.27;
    for (let i = 1; i < N - 1; i += 2) b.orderColumn(r, HI, white, { at: [col(i) + STEP / 2, Y0, ZI], order: 'ionic', detail: 'low' });
    const balcony = (x0: number, x1: number, whole: boolean): void => {
      boxes(b, [[x0, x1, UP - 0.55, UP - 0.12, ZI - 0.24, ZI + 0.24]], P.oak);
      if (!whole) return;
      boxes(b, [[x0, x1, UP - 0.12, UP, ZM + 0.2, ZI + 0.34]], P.pine);
      boxes(b, [[x0, x1, UP, UP + 0.9, ZI + 0.12, ZI + 0.24]], white);
      const posts: Box6[] = [];
      for (let i = 1; i < N - 1; i++) { const x = col(i) + STEP / 2; if (x > x0 && x < x1) posts.push([x - 0.15, x + 0.15, UP, cut && x > X1 ? UP + 1.0 : roofAt(ZI) - 0.05, ZI - 0.02, ZI + 0.28]); }
      boxes(b, posts, white);
    };
    balcony(-XE + 0.3, X1, true);
    const hole = ruined ? [col(16) - 0.5, col(20) + 0.5] : null;
    if (hole) { balcony(X1, hole[0], true); balcony(hole[1], X2, true); } else balcony(X1, X2, true);
    balcony(X2, XE - 0.3, !cut);

    // ---- the roof, in lengths; the opened length keeps its rafters at the ridge only
    const roof = (x0: number, x1: number): void => {
      b.tileRoof(x1 - x0, D - 0.1, rise, P.corinthTile, { at: [(x0 + x1) / 2, eave, zMid], overhang: 0.05, wall: false, antefixes: true, antefix: P.terracotta, pitch: 0.9 });
    };
    if (!cut) {
      if (hole) { roof(-W / 2 + 0.45, hole[0]); roof(hole[1], W / 2 - 0.45); } else roof(-W / 2 + 0.45, W / 2 - 0.45);
    } else {
      roof(-W / 2 + 0.45, X1);
      const raf: Box6[] = [];
      for (let x = X1 + 0.9; x < X2; x += STEP) if (!hole || x < hole[0] || x > hole[1]) raf.push([x - 0.09, x + 0.09, 0, 0.2, 0, 0]);
      for (const [a, c] of raf) b.beam([(a + c) / 2, roofAt(ZF) + 0.05, ZF], [(a + c) / 2, roofAt(ZI) + 0.05, ZI], 0.16, 0.2, P.pine, Q);
    }
    if (hole) boxes(b, [hole[0] - 1.6, hole[0] - 0.3, hole[1] + 0.4].map((x): Box6 => [x - 0.09, x + 0.09, eave - 0.05, eave + 0.17, ZI, ZF]), 0x3d342c);

    // ---- the rooms, seen when the building is opened
    if (cut) {
      const cross = (i: number, h: number): Box6[] => (mended && i === 13 ? [] : [[ux(i) - 0.2, ux(i) + 0.2, Y0, Y0 + h, ZB + 0.2, ZM - 0.2]]);
      boxes(b, [6, 7, 8, 9, 10, 11].flatMap((i) => cross(i, UP - Y0 + 1.9)), wall);
      boxes(b, [12, 13, 14, 15].flatMap((i) => cross(i, 3.6)), wall);
      boxes(b, [[ux(6) + 0.2, X2 - 0.2, UP - 0.1, UP, ZB + 0.2, ZM - 0.2]], P.pine);
      // the wall between the front and the back room, with its door
      for (let i = 6; i < UNITS; i++) {
        const lo = i < 11 ? UP : Y0, hi = i < 11 ? UP + 1.9 : Y0 + 3.2, x = ux(i) + UW / 2;
        boxes(b, [[ux(i) + 0.2, x - 0.45, lo, hi, ZX - 0.18, ZX + 0.18], [x + 0.45, ux(i + 1) - 0.2, lo, hi, ZX - 0.18, ZX + 0.18]], tint(wall, 0.01));
      }
      floors(b, [11, 12, 13, 14, 15].map((i): [number, number, number, number] => [ux(i) + 0.2, ux(i + 1) - 0.2, ZB + 0.25, ZM - 0.2]), Y0 + 0.02, mix(poros, P.mudPlaster, 0.5));
      const well = (i: number): void => {
        const x = ux(i) + (i % 2 ? 1.3 : 1.7), z = -3.4 - (i % 3) * 0.35;
        b.lathe([[0.34, 0], [0.42, 0.62], [0.3, 0.62], [0.3, 0.1]], tint(poros, 0.04), { at: [x, Y0 + 0.02, z], segs: 10, ...Q });
        if (ruined) b.blob(0.42, tint(poros, -0.1), { at: [x, Y0 + 0.4, z], detail: 0, ...Q });
        else floors(b, [[x - 0.2, x + 0.2, z - 0.2, z + 0.2]], Y0 + 0.32, 0x31525c);
      };
      for (const i of [11, 12, 13, 14, 15]) if (!(mended && (i === 12 || i === 13))) well(i);
      const dine = (i: number, y: number): void => {
        const a = ux(i) + 0.65, c = ux(i + 1) - 0.65, cloth = [0x8a3f38, P.linenSail, 0x4d6a86][i % 3];
        couch(b, a, y, -3.0 - 0.3, 'z', cloth); couch(b, a, y, -5.2, 'z', cloth); couch(b, a + 1.75, y, ZX + 0.65, 'x', cloth); couch(b, c, y, -4.6, 'z', cloth);
      };
      if (!ruined) {
        dine(14, Y0); if (!mended) dine(12, Y0);
        for (const i of [7, 8, 10]) { couch(b, ux(i) + 0.7, UP, -8.6, 'z', P.linenSail); couch(b, ux(i + 1) - 0.7, UP, -8.6, 'z', P.linenSail); }
        jarRow(b, ux(11) + 0.6, ux(12) - 0.7, 6, Y0, ZB + 0.6, 1.0, P.terracotta);
        jarRow(b, ux(15) + 0.6, ux(16) - 0.7, 6, Y0, ZB + 0.6, 1.0, tint(P.corinthTile, -0.05));
        b.loose(() => {
          boxes(b, [[ux(11) + 2.6, ux(11) + 4.6, Y0, Y0 + 0.85, -2.6, -2.1]], P.pine);
          for (let k = 0; k < 4; k++) b.cyl(0.09, 0.2, P.terracotta, { at: [ux(11) + 2.85 + k * 0.45, Y0 + 0.85, -2.35], rTop: 0.13, segs: 6, ...Q });
        });
        crowd(b, [[ux(11) + 3.4, -3.3, P.linenSail, undefined, Y0], [ux(14) + 2.4, -3.6, 0x9c5a3e, undefined, Y0], [ux(8) + 2.4, -9.3, 0x7e8f6a, undefined, UP]]);
        if (mended) { // two units thrown into one, floored with marble, and a table for the man in office
          const a = ux(12) + 0.25, c = ux(14) - 0.25;
          floors(b, [[a, c, ZX + 0.2, ZM - 0.22]], Y0 + 0.03, P.marble);
          const red: [number, number, number, number][] = [], green: [number, number, number, number][] = [];
          for (let k = 0; k < 8; k++) for (let j = 0; j < 4; j++) if ((k + j) % 2) (j % 2 ? red : green).push([a + 0.35 + k * 1.13, a + 1.2 + k * 1.13, ZX + 0.5 + j * 1.15, ZX + 1.35 + j * 1.15]);
          floors(b, red, Y0 + 0.04, P.marbleRed); floors(b, green, Y0 + 0.04, P.marbleGreen);
          b.loose(() => { boxes(b, [[ux(13) - 1, ux(13) + 1, Y0, Y0 + 0.8, -5.7, -5.0]], P.marble); });
          crowd(b, [[ux(13), -6.05, P.white, undefined, Y0 + 0.03], [ux(13) + 0.4, -3.6, 0x9c5a3e, undefined, Y0 + 0.03]]);
        }
      } else boxes(b, [[ux(12) + 0.8, ux(12) + 3.2, Y0, Y0 + 0.35, -5, -3.6], [ux(14) + 1.2, ux(14) + 2.8, Y0, Y0 + 0.5, -9.5, -8]], tint(poros, -0.08));
    }

    // ---- the open square in front
    if (mended) {
      const A: [number, number, number, number][] = [], B: [number, number, number, number][] = [];
      floors(b, [[-41, 41, 10.7, 13]], 0.03, tint(P.paving, -0.1));
      for (let i = 0; i < 54; i++) for (let j = 0; j < 2; j++) ((i * 7 + j * 3) % 5 < 3 ? A : B).push([-40.95 + i * 1.518, -39.5 + i * 1.518, 10.75 + j * 1.13, 11.82 + j * 1.13]);
      floors(b, A, 0.045, P.limestone); floors(b, B, 0.045, tint(P.limestone, -0.04));
    } else floors(b, [[-41, 41, 10.7, 13]], 0.03, ruined ? mix(P.rendzinaSoil, P.summerGrass, 0.45) : mix(P.rendzinaSoil, poros, 0.4));
    if (ruined) {
      const rut: number[] = [], strip = (x0: number, z0: number, x1: number, z1: number): void => { const w = 0.13; rut.push(x0, 0, z0 + w, x1, 0, z1 + w, x1, 0, z1 - w, x0, 0, z0 + w, x1, 0, z1 - w, x0, 0, z0 - w); };
      for (const o of [0, 1.45]) { strip(-41, 11.3 + o, 4, 11.0 + o); strip(4, 11.0 + o, 41, 11.35 + o); }
      mesh(b, rut, tint(P.soil, -0.02), [0, 0.045, 0]);
      drums(b, [[col(17) + 0.6, 0.45, 10.9, 0.4, 0.62, true], [col(18), Y0, 7.4, 0.4, 0.62, true], [col(19) + 0.4, Y0, 6.6, 0.42, 0.6], [col(20) - 0.6, 0.45, 11.2, 0.38, 0.6, true], [col(16) + 1.1, Y0, 7.9, 0.41, 0.6]], white);
      boxes(b, [[col(18) - 1.4, col(18) + 0.7, Y0, Y0 + 0.5, 5.2, 5.8], [col(17) - 0.6, col(17) + 0.5, Y0, Y0 + 0.55, 8.0, 8.6]], white);
      b.blob(1.3, tint(P.corinthTile, -0.08), { at: [col(18) + 1.4, Y0 + 0.1, 3.0], stretch: [1.6, 0.35, 1], detail: 1, ...Q });
      crowd(b, [[-24, 11.9, P.linenSail], [-22.9, 11.7, 0x8a7a5a]]);
      boxes(b, [[-34, -31.4, Y0, Y0 + 1.7, 3.4, 3.5], [-34, -33.9, Y0, Y0 + 1.7, 0.2, 3.4]], P.wattle);
    } else {
      crowd(b, [
        [-35, 6.6, P.linenSail, undefined, Y0], [-33.8, 6.9, 0x9c5a3e, undefined, Y0], [-21, 12.0, 0x7e8f6a], [-19.8, 11.8, P.linenSail], [-9, 7.2, 0x5e7382, undefined, Y0], [2.2, 11.9, P.linenSail],
        [9.4, 6.8, 0x7a3f4a, undefined, Y0], [10.6, 7.1, P.linenSail, undefined, Y0], [24, 12.0, 0x8a7a5a], [30.2, 7.0, P.linenSail, undefined, Y0], [35.6, 11.6, 0x9c5a3e],
      ]);
    }

    b.deck(XE * 2, ZF - ZM, Y0, { at: [0, 0, (ZF + ZM) / 2] });
    b.collider(XE * 2 + 0.6, ZM - ZB + 0.4, { at: [0, 0, (ZM + ZB) / 2] });
    for (const sd of [-1, 1]) b.collider(0.6, ZF - 2 - ZM, { at: [sd * XE, 0, (ZF - 2 + ZM) / 2] });
    for (const x of xs) b.collider(0.8, 0.8, { at: [x, 0, ZF] });
  },
};
