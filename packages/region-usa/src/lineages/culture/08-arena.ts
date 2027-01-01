import { P, lamp, mix, tint, type BuildingDef } from '@ah/kit';
import { flatOpening, letters, raise, roundedRect, type Pt } from './shared';

// Plan (front at +Z, on the main street): the arena's big box set back behind a street front of
// shops, an old bank kept as an entrance and a glass lobby on the corner with a screen on it.
const AX = 27.0; // half width of the arena box
const AZ0 = -23.0; // its back
const AZ1 = 14.0; // its front, behind the street buildings
const AH = 23.0; // height of its walls
const CZ = (AZ0 + AZ1) / 2; // centre of the rink
const RINK_X = 15.0; // half length of the rink (reduced: a real one is 61 m)
const RINK_Z = 6.5;
const RINK_R = 3.5;
const ZS = 23.0; // the street front
const LINER_H = 12.0;
const BANK_X0 = -15.5;
const BANK_X1 = -5.0;
const BANK_H = 16.5;
const ATR_X0 = 13.0; // the glass lobby on the corner
const ATR_Z0 = 8.0;
const ATR_H = 20.0;

export const arena: BuildingDef = {
  id: 'arena',
  name: 'Downtown arena',
  style: 'Contemporary',
  date: '2014',
  summary:
    'After the mills closed, downtowns emptied as shops and offices followed the people to the malls and office parks. In the 2000s cities tried to bring them back with arenas for hockey and concerts, paid for partly with taxes captured in a special district. ' +
    'Here the arena is not set in a sea of parking at the edge of town but slipped into the middle of a block: its huge box of seats and steel roof trusses is hidden behind ordinary street fronts of brick and glass, with shops and restaurants on the sidewalk, an old bank kept as a way in, and a glass lobby on the corner carrying a giant screen. ' +
    'Inside, a bowl of seats rises steeply round the ice, under a scoreboard hung from the roof. Select it to see inside.',
  materials: ['steel frame and roof trusses', 'brick and metal panels', 'glass curtain wall', 'limestone (the old bank)', 'LED screens'],
  modelledOn:
    'The PPL Center, Allentown (Sink Combs Dethlefs with Elkus Manfredi, opened 10 September 2014), home of the Lehigh Valley Phantoms of the American Hockey League, with about 8,400 seats for hockey; it took in the Dime Savings and Trust building of 1925 at its main entrance. ' +
    'Much reduced: the rink and bowl are about half size, and the street fronts, the bank and the corner lobby are simplified and partly generic.',
  lookFor: [
    {
      label: 'Screen on the corner',
      note: 'A giant LED screen on the glass corner advertises tonight’s game or concert to the whole street, as the movie palace’s vertical sign once did.',
      at: [AX - 0.6, 13.5, ZS - 1.6],
    },
    {
      label: 'Shops on the sidewalk',
      note: 'The arena hides behind a street front of storefronts and restaurants, so the block stays lively on the many nights with no game.',
      at: [6.0, 2.0, ZS + 0.3],
    },
    {
      label: 'The old bank kept',
      note: 'A limestone bank of the 1920s on the street front is kept and used as an entrance: the new building reuses the old one instead of clearing the block.',
      at: [(BANK_X0 + BANK_X1) / 2, 8.0, ZS + 0.4],
    },
    {
      label: 'Seating bowl',
      note: 'Tiers of seats rise steeply on all four sides of the ice, with a ring of glazed private suites between the lower and upper rows.',
      at: [-RINK_X - 6.0, 6.2, CZ],
    },
    {
      label: 'Centre-hung scoreboard',
      note: 'A cube of screens hangs from the roof trusses over centre ice, so that every seat can watch the replays.',
      at: [0, 15.0, CZ + 3.2],
    },
  ],
  build(b) {
    const cutaway = b.cutaway;
    const brick = tint(b.pick([P.brickRed, P.brickDark, mix(P.brickRed, P.brickBuff, 0.3)]), b.range(-0.02, 0.02));
    const metal = tint(P.cladGrey, b.range(-0.03, 0.03));
    const metalLt = tint(P.aluminium, -0.05);
    const glass = mix(P.glassDark, P.glass, 0.35);
    const lime = tint(P.indianaLimestone, 0.02);
    const limeDk = tint(lime, -0.08);
    const team = mix(P.cladYellow, P.cladRed, 0.45); // the home team's orange
    const seatDk = tint(P.cladGrey, -0.15);
    const ice = mix(P.white, P.glass, 0.18);
    const steel = tint(P.steel, -0.08);
    const screen = mix(P.cladBlue, P.neonBlue, 0.5);

    // ------------------------------------------------ the arena box
    const ad = AZ1 - AZ0;
    const wt = 0.6;
    b.sym((s) => b.box(wt, AH, ad, metal, { at: [s * (AX - wt / 2), 0, CZ] }));
    b.box(AX * 2, AH, wt, metal, { at: [0, 0, AZ0 + wt / 2] });
    // the front wall, behind the street buildings: cut down to their height when the arena is opened up
    const frontH = cutaway ? LINER_H : AH;
    b.box(AX * 2, frontH, wt, metal, { at: [0, 0, AZ1 - wt / 2] });
    // brick to the height of the street buildings, metal panels above, a band of clerestory glass under the roof
    b.sym((s) => b.box(0.2, 11.0, ad + 0.4, brick, { at: [s * (AX + 0.1), 0, CZ] }));
    b.box(AX * 2 + 0.4, 11.0, 0.2, brick, { at: [0, 0, AZ0 - 0.1] });
    b.sym((s) => b.box(0.1, 2.2, ad - 1.0, glass, { at: [s * (AX + 0.05), AH - 4.0, CZ], mat: 'glass' }));
    b.box(AX * 2 - 1.0, 2.2, 0.1, glass, { at: [0, AH - 4.0, AZ0 - 0.05], mat: 'glass' });
    if (!cutaway) b.box(AX * 2 - 1.0, 2.2, 0.1, glass, { at: [0, AH - 4.0, AZ1 + 0.05], mat: 'glass' });
    b.sym((s) => b.box(0.9, 0.6, ad + 0.6, metalLt, { at: [s * (AX - 0.15), AH, CZ] })); // coping
    b.box(AX * 2 + 0.6, 0.6, 0.9, metalLt, { at: [0, AH, AZ0 + 0.15] });
    if (!cutaway) b.box(AX * 2 + 0.6, 0.6, 0.9, metalLt, { at: [0, AH, AZ1 - 0.15] });
    // vertical ribs in the metal panels
    b.sym((s) => {
      for (let z = AZ0 + 2; z < AZ1 - 1; z += 4) b.box(0.25, AH - 11.5, 0.3, metalLt, { at: [s * (AX + 0.12), 11.0, z] });
    });
    for (let x = -AX + 2; x < AX - 1; x += 4) b.box(0.3, AH - 11.5, 0.25, metalLt, { at: [x, 11.0, AZ0 - 0.12] });
    // the loading dock at the back: roll-up doors and a trailer backed in
    for (const x of [-12, -6, 0]) {
      b.panel(4.0, 4.6, tint(P.aluminium, -0.1), { at: [x, 1.2, AZ0 - 0.2], facing: '-z' });
      b.box(4.4, 1.2, 0.4, P.concrete, { at: [x, 0, AZ0 - 0.4] });
    }
    b.box(16.0, 0.15, 1.6, tint(P.concrete, -0.05), { at: [-6, 5.8, AZ0 - 0.9] }); // dock canopy
    b.panel(1.8, 2.4, steel, { at: [12, 0, AZ0 - 0.2], facing: '-z' });
    b.sym((s) => {
      for (const z of [-16, -4]) b.panel(1.8, 2.4, steel, { at: [s * (AX + 0.2), 0, z], facing: s > 0 ? '+x' : '-x' });
    });

    // ------------------------------------------------ inside: the rink, the boards and glass
    const rink = roundedRect(RINK_X, RINK_Z, RINK_R, 0, CZ, 3);
    raise(b, rink, 0, 0.2, ice);
    b.box(0.3, 0.02, RINK_Z * 2, P.cladRed, { at: [0, 0.2, CZ], jitter: false }); // centre line
    for (const x of [-5.0, 5.0]) b.box(0.3, 0.02, RINK_Z * 2, P.cladBlue, { at: [x, 0.2, CZ], jitter: false }); // blue lines
    for (const x of [-RINK_X + 2.0, RINK_X - 2.0]) {
      b.box(0.08, 0.02, RINK_Z * 2 - 1.0, P.cladRed, { at: [x, 0.2, CZ], jitter: false }); // goal lines
      b.loose(() => {
        b.box(0.9, 0.6, 0.5, P.cladRed, { at: [x + Math.sign(x) * 0.35, 0.2, CZ], jitter: false }); // nets
      });
    }
    b.cyl(2.2, 0.02, P.cladBlue, { at: [0, 0.2, CZ], segs: 12 });
    b.cyl(2.0, 0.03, ice, { at: [0, 0.2, CZ], segs: 12 });
    raise(b, roundedRect(RINK_X + 0.2, RINK_Z + 0.2, RINK_R + 0.2, 0, CZ, 3), 0, 1.1, P.white, { holes: [rink] });
    raise(b, roundedRect(RINK_X + 0.21, RINK_Z + 0.21, RINK_R + 0.21, 0, CZ, 3), 0.15, 0.25, team, { holes: [rink] }); // kick plate
    raise(b, roundedRect(RINK_X + 0.15, RINK_Z + 0.15, RINK_R + 0.15, 0, CZ, 3), 1.1, 1.6, mix(P.glass, P.white, 0.4), { mat: 'glass', holes: [roundedRect(RINK_X + 0.1, RINK_Z + 0.1, RINK_R + 0.1, 0, CZ, 3)] });
    // team benches along one side
    b.box(12.0, 0.9, 1.4, seatDk, { at: [0, 0, CZ - RINK_Z - 1.0] });

    // ------------------------------------------------ the seating bowl: lower tiers, a ring of suites, upper tiers
    const ring = (u0: number, u1: number, y0: number, h: number, c: number) => {
      raise(b, roundedRect(RINK_X + u1, RINK_Z + u1, RINK_R + u1, 0, CZ, 3), y0, h, c, { holes: [roundedRect(RINK_X + u0, RINK_Z + u0, RINK_R + u0, 0, CZ, 3)] });
    };
    const u = [1.4, 2.4, 3.4, 4.4, 5.4, 6.4, 7.4];
    for (let i = 0; i < u.length - 1; i++) ring(u[i], u[i + 1], 0, 1.4 + i * 0.6, i % 2 ? seatDk : tint(seatDk, 0.05));
    ring(7.4, 8.2, 0, 4.4, tint(P.concrete, -0.1)); // the concourse walk behind the lower bowl
    ring(8.2, 8.5, 4.4, 3.2, tint(P.glassDark, -0.05)); // the glazed fronts of the suites
    ring(8.2, 8.7, 7.6, 0.3, team); // a fascia ribbon of screens
    const uu = [8.7, 9.6, 10.5, 11.4];
    for (let i = 0; i < uu.length - 1; i++) ring(uu[i], uu[i + 1], 0, 8.6 + i * 0.75, i % 2 ? team : tint(team, -0.08));
    // the corners left between the round-cornered bowl and the square box
    for (const sx of [1, -1]) {
      for (const sz of [1, -1]) {
        b.box(5.0, 10.6, 5.0, tint(P.concrete, -0.12), { at: [sx * (AX - 0.6 - 2.5), 0, CZ + sz * (AZ1 - CZ - 0.6 - 2.5)] });
      }
    }

    // ------------------------------------------------ the roof: steel trusses, the scoreboard hung from them, and the deck over
    const tz = [CZ - 12, CZ, CZ + 12];
    for (const z of tz) {
      b.box(AX * 2 - 2 * wt, 0.35, 0.4, steel, { at: [0, AH - 3.2, z] });
      b.box(AX * 2 - 2 * wt, 0.35, 0.4, steel, { at: [0, AH - 0.5, z] });
      for (let i = 0; i < 10; i++) {
        const x0 = -AX + wt + i * ((AX - wt) / 5);
        b.beam([x0, AH - 3.0, z], [x0 + (AX - wt) / 5, AH - 0.5, z], 0.2, 0.2, steel);
      }
    }
    // the scoreboard
    const sy = 14.0;
    b.box(6.6, 3.4, 4.4, P.black, { at: [0, sy, CZ] });
    b.box(6.2, 2.8, 4.5, screen, { at: [0, sy + 0.3, CZ] });
    b.box(6.7, 2.8, 4.0, screen, { at: [0, sy + 0.3, CZ] });
    b.box(7.0, 0.5, 4.8, team, { at: [0, sy + 3.4, CZ] });
    b.box(5.0, 0.6, 3.0, P.black, { at: [0, sy - 0.6, CZ] });
    for (const x of [-2.5, 2.5]) {
      for (const dz of [-12, 12]) b.beam([x, sy + 3.9, CZ], [x * 1.6, AH - 3.2, CZ + dz], 0.06, 0.06, steel); // the cables
    }
    if (!cutaway) {
      b.box(AX * 2 - 0.4, 0.5, ad - 0.4, tint(P.concrete, -0.05), { at: [0, AH - 0.2, CZ] }); // the roof deck
      b.box(AX * 2 - 1.2, 0.05, ad - 1.2, tint(P.cladWhite, -0.04), { at: [0, AH + 0.3, CZ] }); // white membrane
      for (const [x, z] of [[-14, CZ - 8], [-6, CZ - 8], [10, CZ + 6], [18, CZ - 10]] as Pt[]) b.box(4.0, 1.8, 2.6, tint(P.aluminium, -0.08), { at: [x, AH + 0.3, z] });
    }

    // ------------------------------------------------ the street front: shops below, offices above
    const liner = (x0: number, x1: number) => {
      const w = x1 - x0;
      const cx = (x0 + x1) / 2;
      b.box(w, LINER_H, ZS - AZ1, brick, { at: [cx, 0, (ZS + AZ1) / 2] });
      b.box(w + 0.1, 0.5, ZS - AZ1 + 0.1, metal, { at: [cx, LINER_H - 0.5, (ZS + AZ1) / 2] });
      b.box(w, 0.6, 0.3, metal, { at: [cx, 4.4, ZS + 0.15] }); // sign band over the shopfronts
      const n = Math.max(1, Math.round(w / 3.2));
      for (let i = 0; i < n; i++) {
        const x = x0 + (i + 0.5) * (w / n);
        b.box(w / n - 0.5, 3.8, 0.1, glass, { at: [x, 0.4, ZS + 0.05], mat: 'glass' }); // storefront glass
        b.box(0.25, 4.4, 0.25, metal, { at: [x0 + i * (w / n), 0, ZS + 0.12] });
        for (const y of [5.8, 8.6]) b.panel(w / n - 1.2, 2.0, glass, { at: [x, y, ZS], depth: 0.08 });
      }
      b.box(0.25, 4.4, 0.25, metal, { at: [x1, 0, ZS + 0.12] });
    };
    liner(-AX - 1.5, BANK_X0);
    liner(BANK_X1, ATR_X0);
    // awnings and blade signs over a café and a restaurant
    b.loose(() => {
      b.box(6.0, 0.15, 1.8, tint(P.shutterGreen, 0.15), { at: [-0.5, 3.6, ZS + 0.9] });
      b.box(5.0, 0.15, 1.8, tint(P.doorRed, 0.1), { at: [7.5, 3.6, ZS + 0.9] });
      b.box(0.15, 1.6, 1.0, team, { at: [-22, 5.6, ZS + 0.6] });
      // café tables on the sidewalk
      for (const x of [-2.5, 1.5]) {
        b.cyl(0.4, 0.75, P.black, { at: [x, 0, ZS + 1.4], segs: 6 });
        b.sym((s) => b.box(0.4, 0.45, 0.4, P.black, { at: [x + s * 0.7, 0, ZS + 1.4] }));
      }
    });

    // ------------------------------------------------ the old limestone bank, kept as an entrance
    const bw = BANK_X1 - BANK_X0;
    const bcx = (BANK_X0 + BANK_X1) / 2;
    b.box(bw, BANK_H, ZS - AZ1 + 0.4, lime, { at: [bcx, 0, (ZS + AZ1) / 2 + 0.2] });
    b.box(bw + 0.4, 1.2, ZS - AZ1 + 0.8, limeDk, { at: [bcx, 0, (ZS + AZ1) / 2 + 0.2] }); // granite base
    b.box(bw + 0.8, 0.8, 1.2, limeDk, { at: [bcx, BANK_H - 0.8, ZS] }); // cornice
    b.box(bw + 0.6, 0.3, 1.0, lime, { at: [bcx, BANK_H - 2.6, ZS + 0.2] });
    // four giant engaged columns between three tall arched openings
    for (let i = 0; i < 4; i++) {
      const x = BANK_X0 + 1.2 + i * ((bw - 2.4) / 3);
      b.column(0.45, BANK_H - 4.0, lime, { at: [x, 1.2, ZS + 0.6], order: 'corinthian', segs: 8 });
    }
    for (let i = 0; i < 3; i++) {
      const x = BANK_X0 + 1.2 + (i + 0.5) * ((bw - 2.4) / 3);
      flatOpening(b, 2.2, 9.0, glass, { at: [x, 1.6, ZS + 0.2], facing: 0, shape: 'round', depth: 0.1 });
      b.box(2.2, 0.15, 0.2, limeDk, { at: [x, 4.4, ZS + 0.3] });
    }
    letters(b, 'ENTRANCE', 0.4, limeDk, { at: [bcx, BANK_H - 2.1, ZS + 0.25], depth: 0.04 });
    b.box(bw - 1.0, 0.25, 2.4, metal, { at: [bcx, 4.0, ZS + 1.2] }); // a new glass canopy over the doors
    b.box(bw - 1.0, 0.06, 2.3, mix(P.glass, P.white, 0.3), { at: [bcx, 4.25, ZS + 1.2], mat: 'glass' });

    // ------------------------------------------------ the glass lobby on the corner, and its screen
    const atr: Pt[] = [[ATR_X0, ATR_Z0], [AX + 1.0, ATR_Z0], [AX + 1.0, ZS - 6.0], [AX - 5.0, ZS], [ATR_X0, ZS]];
    raise(b, atr, 0, 0.3, tint(P.paving, -0.05));
    raise(b, atr, 0.3, ATR_H - 0.6, glass, { mat: 'glass' });
    raise(b, atr, ATR_H - 0.3, 0.8, metalLt);
    // mullions and floor bands on the glass faces
    for (let k = 1; k < atr.length - 1; k++) {
      const [x0, z0] = atr[k];
      const [x1, z1] = atr[k + 1];
      const len = Math.hypot(x1 - x0, z1 - z0);
      const ang = Math.atan2(-(z1 - z0), x1 - x0);
      const n = Math.max(1, Math.round(len / 2.2));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        b.box(0.12, ATR_H - 0.3, 0.25, metalLt, { at: [x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t], rotY: ang, jitter: false });
      }
      for (const y of [5.0, 10.0, 15.0]) {
        b.box(len, 0.25, 0.3, metalLt, { at: [(x0 + x1) / 2, y, (z0 + z1) / 2], rotY: ang, jitter: false });
      }
    }
    // the screen on the cut-off corner
    b.group({ at: [AX - 2.0, 0, ZS - 3.0], rotY: Math.PI / 4 }, () => {
      b.box(8.4, 6.0, 0.8, P.black, { at: [0, 9.5, 0.6] });
      b.box(7.8, 5.4, 0.1, screen, { at: [0, 9.8, 1.0] });
      b.box(3.2, 2.0, 0.12, team, { at: [-1.8, 11.6, 1.02] });
      b.box(2.8, 0.45, 0.12, P.white, { at: [1.9, 11.0, 1.03] });
      b.box(2.8, 0.45, 0.12, P.white, { at: [1.9, 12.6, 1.03] });
      b.box(5.6, 0.25, 2.6, metal, { at: [0, 3.8, 1.2] }); // canopy over the corner doors
      b.box(4.0, 2.8, 0.1, P.glassDark, { at: [0, 0.3, 0.05] });
    });

    // ------------------------------------------------ the sidewalk, street trees and lamps
    b.box(AX * 2 + 3.0, 0.1, 25 - ZS, tint(P.paving, 0.03), { at: [0, 0, (25 + ZS) / 2], jitter: false });
    for (const x of [-25, -9.5, 4, 18]) b.tree(7, { at: [x, 0.1, 23.6], kind: 'poplar' });
    for (const x of [-17, 10]) lamp(b, 'modern', [x, 0.1, 24.5], Math.PI);

    // ------------------------------------------------ walk collisions
    b.collider(AX * 2 + 0.4, ad, { at: [0, 0, CZ] });
    b.collider(BANK_X0 + AX + 1.5, ZS - AZ1, { at: [(BANK_X0 - AX - 1.5) / 2, 0, (ZS + AZ1) / 2] });
    b.collider(ATR_X0 - BANK_X1, ZS - AZ1, { at: [(ATR_X0 + BANK_X1) / 2, 0, (ZS + AZ1) / 2] });
    b.collider(bw, ZS - AZ1, { at: [bcx, 0, (ZS + AZ1) / 2] });
    b.collider(AX + 1.0 - ATR_X0, ZS - ATR_Z0, { at: [(AX + 1.0 + ATR_X0) / 2, 0, (ZS + ATR_Z0) / 2] });
  },
};
