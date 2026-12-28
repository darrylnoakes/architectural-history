import { P, cisternHead, mix, tint, type BuildingDef } from '@ah/kit';
import { ark, hangingLamp, lampstandFlat, patch } from './shared';

const X = 7, ZB = -10.8, ZF = 6, T = 0.7; // outer half width, back and front faces of the hall, wall
const CX = 3.15, CH = 3.1; // column lines and height
const AH = 4.2, NH = 7.1, RISE = 1.75; // aisle wall, nave wall, roof
const ZM = (ZB + ZF) / 2, L = ZF - ZB;
const COLZ = [-7.7, -5.05, -2.4, 0.25, 2.9];
const AR = 2.4; // radius of the apse
const FY = 0.12; // floor
const Z1 = 13.6;

export const mosaicSynagogue: BuildingDef = {
  id: 'mosaic-synagogue',
  name: 'Synagogue with a mosaic floor',
  style: 'Byzantine basilica',
  date: 'about AD 520',
  summary:
    'The plan is that of a church of the same years: a nave between two aisles, high windows, a tiled timber roof and a round apse. Here the apse holds the scrolls of the Law and lies on the side towards Jerusalem. ' +
    'The outside is plain; the money has gone into the floor, laid by mosaic workers in coloured stone. ' +
    'No Jewish building like this has been firmly identified in this district, though the Talmud names scholars and synagogues of Lydda. The evidence is from further off: Beth Alpha, Na’aran, Sepphoris and Hammat Tiberias. ' +
    'Close by, at Sha’alvim, Eleazar Sukenik dug a Samaritan synagogue in the late 1940s, a hall about 15 by 8 metres with two mosaic floors, one over the other, which faces Mount Gerizim and not Jerusalem.',
  materials: ['limestone blocks', 'reused columns', 'timber trusses and clay tiles', 'mosaic of coloured stone cubes', 'marble, for the screen'],
  modelledOn:
    'Drawn mainly from Beth Alpha in the Jezreel valley, dug by Sukenik in 1929, whose floor is dated by its inscription to the reign of a Justin, probably Justin I (518 to 527). From it come the plan, the apse, the benches and the order of the three panels, with a geometric field here in place of its scene of Abraham and Isaac. Beth Alpha has stone piers; the reused columns are from other synagogues. No single building is copied.',
  influences: ['basilica'],
  revisions: [{ year: 680, note: 'The wheel has been taken up and the place filled with plain white cubes. At Na’aran near Jericho only the figures of the zodiac were cut out, and the wheel was left. Who did it, and exactly when, is not known; the white panel and the year here are conventions.' }],
  lookFor: [
    { label: 'Panel of the wheel', note: 'Several synagogues of this age have a wheel of twelve parts, the signs of the zodiac, with the sun in the middle and the four seasons in the corners. They are shown here as patches of colour only. Later the panel is plain white.', at: [0, 0.4, -2.5] },
    { label: 'Shrine and lampstands', note: 'Nearest the apse the floor shows a cupboard for the scrolls between two seven-branched lampstands, the sign of Judaism from late Roman times.', at: [-1.7, 0.4, -7] },
    { label: 'Apse and ark', note: 'The scrolls stand in a wooden ark in the apse, on the side towards Jerusalem, so that the people pray facing both.', at: [0, 2.4, ZB - 0.9] },
    { label: 'Chancel screen', note: 'Low marble slabs between posts, as in a church. They fence off the ark and its platform.', at: [1.9, 1.1, -8.95] },
    { label: 'High windows', note: 'The nave stands above the aisles and takes light through a row of windows over their roofs.', at: [-CX - 0.3, 6.1, -2] },
  ],
  build(b) {
    const cut = b.cutaway, stone = P.mizziLimestone, inner = P.limePlasterLevant, tile = P.romanTile, marble = P.marble;
    const wall = { manner: 'block' as const, jitter: false, stones: 130 };

    // ---- the outer walls; the right-hand one is cut down to show the floor
    const win = (side: '+x' | '-x') => [-5.6, -1.9, 1.9, 5.6].map((x) => ({ side, x, sill: 2.2, w: 0.7, h: 1.2, shape: 'round' as const }));
    const zc = L - T * 2;
    b.ashlar(T, AH, zc, stone, { at: [-X + T / 2, 0, ZM], ...wall, only: ['-x'], openings: win('-x') });
    b.ashlar(T, cut ? 1.15 : AH, zc, stone, { at: [X - T / 2, 0, ZM], ...wall, only: ['+x'], openings: cut ? [] : win('+x') });
    b.panel(zc, AH - 0.2, inner, { at: [-X + T, FY, ZM], facing: '+x', depth: 0.02 });
    // front: aisle ends, and the nave rising between them to a gable
    const door = (x: number, w: number, h: number) => ({ x, w, h, color: P.cedarBeam, surround: P.melekeLimestone, reveal: 0.3 });
    b.ashlar(X * 2, AH, T, stone, { at: [0, 0, ZF - T / 2], ...wall, only: ['+z'], openings: [door(0, 1.7, 2.9), door(-5, 1.1, 2.3), door(5, 1.1, 2.3)] });
    const NW = CX * 2 + 0.6;
    b.ashlar(NW, NH - AH, T, stone, { at: [0, AH, ZF - T / 2], ...wall, stones: 50, only: ['+z'], openings: [-1.7, 0, 1.7].map((x) => ({ x, sill: 1, w: 0.75, h: 1.3, shape: 'round' as const })) });
    // back: a tall arch into the apse, with the aisle ends beside it
    b.archWall(NW, NH, T, stone, { at: [0, 0, ZB + T / 2], openings: 1, openW: AR * 2, openH: 5.3, shape: 'round', jitter: false });
    const aw = X - NW / 2;
    b.sym((s) => b.ashlar(aw, AH, T, stone, { at: [s * (NW / 2 + aw / 2), 0, ZB + T / 2], ...wall, stones: 40, only: ['-z'], openings: [{ side: '-z', sill: 2.2, w: 0.7, h: 1.2, shape: 'round' }] }));
    for (const z of [ZF - T / 2, ZB + T / 2]) b.extrude([[-NW / 2, 0], [NW / 2, 0], [0, RISE]], T, stone, { at: [0, NH, z], jitter: false });

    // ---- the apse: a half round with a half dome inside and a tiled half cone over it
    const turn = { start: Math.PI / 2, sweep: Math.PI, segs: 12, jitter: false };
    b.lathe([[AR + 0.6, 0], [AR + 0.6, 5.0]], stone, { at: [0, 0, ZB], ...turn });
    b.lathe([[AR + 0.85, 4.85], [AR + 0.85, 5.0], [0, 6.5]], tile, { at: [0, 0, ZB], ...turn });
    b.lathe([[AR, 0], [AR, 2.9]], inner, { at: [0, 0, ZB + 0.02], ...turn });
    b.lathe([0, 1, 2, 3, 4, 5].map((i) => [AR * Math.cos((i / 5) * Math.PI / 2), 2.9 + AR * Math.sin((i / 5) * Math.PI / 2)] as [number, number]), P.frescoOchre, { at: [0, 0, ZB + 0.02], ...turn });

    // ---- floor, platform before the ark, benches
    b.box(X * 2 - T * 2, FY, L - T * 2, tint(stone, -0.04), { at: [0, 0, ZM], jitter: false });
    b.box(6, 0.42, 1.5, tint(marble, -0.06), { at: [0, FY, ZB + 1.3], jitter: false });
    b.cyl(AR - 0.02, 0.42, tint(marble, -0.06), { at: [0, FY, ZB + 0.1], segs: 20, jitter: false });
    b.box(1.5, 0.22, 0.4, tint(marble, -0.1), { at: [0, FY, ZB + 2.25], jitter: false });
    b.sym((s) => {
      b.box(0.45, 0.82, L - T * 2 - 0.4, tint(stone, 0.03), { at: [s * (X - T - 0.225), FY, ZM], jitter: false });
      b.box(0.45, 0.42, L - T * 2 - 0.4, tint(stone, 0.03), { at: [s * (X - T - 0.675), FY, ZM], jitter: false });
      // chancel screen: slabs between posts, a gap in the middle
      for (const x of [0.85, 1.85, 2.85]) b.box(0.14, 1.1, 0.14, marble, { at: [s * x, FY + 0.42, ZB + 1.96], jitter: false });
      for (const x of [1.35, 2.35]) b.box(0.88, 0.82, 0.08, tint(marble, -0.03), { at: [s * x, FY + 0.46, ZB + 1.96], jitter: false });
    });
    ark(b, 1.5, 2.1, [0, FY + 0.42, ZB - 1.5], P.cedarBeam, P.frescoRed);

    // ---- reused columns: no two shafts quite the same
    const shafts = [P.melekeLimestone, P.aswanGranite, P.marble, P.melekeLimestone, P.greyGranite, P.marble, P.melekeLimestone, P.melekeLimestone, P.aswanGranite, P.melekeLimestone];
    let i = 0;
    for (const s of [1, -1]) for (const z of COLZ) {
      const k = i++, base = [0.12, 0.3, 0.2, 0.12, 0.26][k % 5];
      b.box(0.8, base, 0.8, P.melekeLimestone, { at: [s * CX, FY, z], jitter: false });
      b.column(0.25, CH - base, shafts[k], { at: [s * CX, FY + base, z], order: k % 3 === 2 ? 'ionic' : 'corinthian', segs: 8 });
    }
    // arches on them, the clerestory wall, and the aisle roof
    const arcY = FY + CH, len = 2.65 * 6;
    for (const s of cut ? [-1] : [-1, 1]) {
      const f = s > 0 ? ('+x' as const) : ('-x' as const);
      b.archWall(len, 1.9, 0.6, inner, { at: [s * CX, arcY, -2.4], facing: '+x', openings: 6, openW: 2.05, openH: 1.3, shape: 'round', jitter: false });
      b.box(0.6, NH - arcY - 1.9, L - T * 2, stone, { at: [s * CX, arcY + 1.9, ZM], jitter: false });
      for (const z of [-8.6, -5.5, -2.4, 0.7, 3.8]) {
        b.panel(0.85, 1.3, P.windowDark, { at: [s * (CX + 0.3), 5.5, z], facing: f, shape: 'round' });
        if (cut) b.panel(0.85, 1.3, P.windowDark, { at: [s * (CX - 0.3), 5.5, z], facing: s > 0 ? '-x' : '+x', shape: 'round' });
      }
      b.shed(X + 0.3 - CX - 0.3, L + 0.3, 1.0, tile, { at: [s * (CX + 0.3 + (X + 0.3 - CX - 0.3) / 2), AH, ZM], high: s > 0 ? '-x' : '+x' });
    }

    // ---- the nave roof: tiles on trusses; opened up, only the trusses show
    if (!cut) b.gable(NW, L, RISE, tile, { at: [0, NH, ZM], ridge: 'z', overhang: 0.35, thick: 0.16, wall: stone, jitter: false });
    else for (const z of [-7.6, -2.4, 2.8]) {
      b.box(NW, 0.24, 0.22, P.cedarBeam, { at: [0, NH - 0.05, z], jitter: false });
      b.sym((s) => b.beam([s * NW / 2, NH + 0.1, z], [0, NH + RISE, z], 0.18, 0.22, P.cedarBeam, { jitter: false }));
      b.box(0.18, RISE, 0.18, P.cedarBeam, { at: [0, NH, z], jitter: false });
    }
    for (const z of [-7.6, 2.8]) hangingLamp(b, 0, 3.6, z, NH, 0.4);

    // ---- the forecourt: a porch along the front, a cistern, a wall
    const pave = mix(P.mizziLimestone, P.nariChalk, 0.4);
    b.box(X * 2, 0.06, Z1 - ZF, pave, { at: [0, 0, (Z1 + ZF) / 2], jitter: false });
    for (const [x, w] of [[0, 1.7], [-5, 1.1], [5, 1.1]]) b.box(w, 0.06, 0.34, pave, { at: [x, 0, ZF - 0.17], jitter: false }); // the doorsills
    for (const x of [-6.2, -2.4, 2.4, 6.2]) b.column(0.21, 2.8, P.melekeLimestone, { at: [x, 0.06, ZF + 2.2], order: 'tuscan', segs: 8 });
    b.box(X * 2 - 0.6, 0.28, 0.36, P.cedarBeam, { at: [0, 2.86, ZF + 2.2], jitter: false });
    b.shed(X * 2, 2.6, 0.75, tile, { at: [0, 3.14, ZF + 1.3], high: '-z' });
    const yard = { manner: 'block' as const, stones: 40 };
    b.sym((s) => {
      b.ashlar(0.45, 2.1, Z1 - ZF, stone, { at: [s * (X - 0.225), 0, (Z1 + ZF) / 2], ...yard, only: [s > 0 ? '+x' : '-x'] });
      b.ashlar(X - 1.0 - 0.45, 2.1, 0.45, stone, { at: [s * (X - 0.45 + 1.0) / 2, 0, Z1 - 0.225], ...yard, only: ['+z'] });
      b.box(0.5, 2.5, 0.55, P.melekeLimestone, { at: [s * 1.2, 0, Z1 - 0.225] });
    });
    b.box(3.1, 0.35, 0.6, P.melekeLimestone, { at: [0, 2.5, Z1 - 0.225] });
    cisternHead(b, [-4.2, 0.06, 10.6], 0, { r: 0.45 });

    // ---- the mosaic, from the door to the apse: a field, the wheel, the shrine
    const mw = 5.4, my = FY;
    b.mosaicFloor(mw, 4.7, { at: [0, my, 2.85], field: 'carpet', cell: 0.95 });
    // the shrine: a cupboard under a gable between two lampstands
    b.mosaicFloor(mw, 2.6, { at: [0, my, -6.95], field: 'plain', borders: ['line'] });
    const y = my + 0.053, zs = -6.95;
    patch(b, 1.05, 1.3, 0, y, zs + 0.2, P.mosaicRed);
    patch(b, 0.36, 1.05, -0.24, y, zs + 0.22, P.mosaicOchre, 2);
    patch(b, 0.36, 1.05, 0.24, y, zs + 0.22, P.mosaicOchre, 2);
    b.extrude([[-0.72, 0], [0.72, 0], [0, 0.5]], 0.012, P.mosaicBlue, { at: [0, y + 0.006, zs - 0.47], rot: [-Math.PI / 2, 0, 0], jitter: false });
    b.sym((s) => {
      lampstandFlat(b, 1.45, s * 1.65, y + 0.006, zs, P.mosaicOchre);
      patch(b, 0.3, 0.42, s * 0.85, y, zs + 0.6, P.mosaicBlue, 1, s * 0.4);
    });
    if (b.since(680)) b.mosaicFloor(mw, mw, { at: [0, my, -2.75], field: 'plain', borders: ['line'] });
    else b.mosaicFloor(mw, mw, { at: [0, my, -2.75], field: 'wheel', borders: ['line'] });

    // ---- solid parts
    b.sym((s) => {
      b.collider(T + 0.9, L, { at: [s * (X - T / 2 - 0.45), 0, ZM] });
      b.collider(X - 0.85, T, { at: [s * (X + 0.85) / 2, 0, ZF - T / 2] });
      b.collider(0.45, Z1 - ZF, { at: [s * (X - 0.225), 0, (Z1 + ZF) / 2] });
      b.collider(X - 1, 0.45, { at: [s * (X + 1) / 2, 0, Z1 - 0.225] });
      for (const z of COLZ) b.collider(0.7, 0.7, { at: [s * CX, 0, z] });
    });
    b.collider(X * 2, 4.6, { at: [0, 0, ZB - 0.3] });
  },
};
