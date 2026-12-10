import { P, tint, mix, type BuildingDef } from '@ah/kit';
import { band, side, boat, canalWalls, stair, stairPts, stairLine, lineBand, stairDecks, nosings, bodyOutline, voussoirs, strokes, steps, type Opening } from './shared';

export const songArchBridge: BuildingDef = {
  id: 'song-arch-bridge',
  name: 'Segmental stone arch bridge',
  style: 'Southern Song',
  date: 'c. 1250',
  summary:
    'Rebuilt after the Jin army burnt the city in 1130, the bridge now leaps the canal in one arch, leaving the whole width free for boats. ' +
    'The arch is segmental, a shallow slice of a circle, built of thin, long voussoirs of the same purplish Wukang stone; it pushes outward as well as down, so it springs from heavy abutments set into the canal walls. ' +
    'The roadway climbs over it in steps and is edged by low, solid parapets. ' +
    'Song arch bridges of Wukang stone are few and much repaired; the model is generic.',
  materials: ['Wukang stone voussoirs and spandrels', 'rubble and earth fill', 'squared stone canal walls'],
  modelledOn: 'Generic: the Southern Song arch bridges of Jiangnan',
  lookFor: [
    { label: 'Segmental arch', note: 'The arch is less than a half circle, so it rises less for its span and meets the abutments at an angle.', at: [1.95, 3.0, -4.0] },
    { label: 'Thin voussoirs', note: 'The arch ring is made of many thin, long stones of Wukang stone, each wedged against the next.', at: [1.95, 4.0, 0.8] },
    { label: 'Stepped roadway', note: 'The street climbs over the arch in steps: fine for people, porters and sedan chairs, impossible for carts.', at: [0, 3.0, -8.0] },
    { label: 'Solid parapet', note: 'Low walls of stone slabs, not railings, line the roadway.', at: [1.75, 4.9, 2.4] },
    { label: 'Name stone', note: 'A slab at the crown carries the bridge’s name, shown here as abstract strokes.', at: [1.95, 4.5, 0] },
  ],
  build(b) {
    b.noCollide();
    const stone = P.wukangStone;
    const light = tint(stone, 0.06);
    const W = 3.6;
    const op: Opening = { z0: -6.2, z1: 6.2, spring: -0.2, rise: 4.0, kind: 'segmental' };
    const ring = 0.38;
    const H = op.spring + op.rise + ring + 0.25;
    const s = stair(H, 1.2);
    stairDecks(b, s, W - 0.6);
    canalWalls(b);

    // the body: abutments, arch and spandrels in one, with the stepped roadway on top
    side(b, bodyOutline({ top: stairPts(s), openings: [op] }), W, stone);
    nosings(b, s, W - 0.1, light);
    b.sym((k) => {
      const x = k * (W / 2 + 0.03);
      voussoirs(b, op, { d: ring, width: 0.08, x, color: tint(stone, 0.11), blocks: 23 });
      // the name stone at the crown, under the parapet
      const yc = op.spring + op.rise + ring + 0.02;
      b.panel(1.1, 0.42, tint(stone, 0.1), { at: [x, yc, 0], facing: k > 0 ? '+x' : '-x', depth: 0.03 });
      strokes(b, x + k * 0.035, k, -0.25, yc + 0.34, 1, tint(P.lacquerBlack, 0.1), 0.2);
      strokes(b, x + k * 0.035, k, 0.05, yc + 0.34, 1, tint(P.lacquerBlack, 0.1), 0.2);
      strokes(b, x + k * 0.035, k, 0.35, yc + 0.34, 1, tint(P.lacquerBlack, 0.1), 0.2);
      // a string course where the parapet stands on the body
      lineBand(b, s, x, 0.08, 17.2, -0.32, -0.2, light);
    });

    // low solid parapets with a flat coping, ending in short posts
    const zP = 17.2;
    b.sym((k) => {
      const x = k * (W / 2 - 0.14);
      lineBand(b, s, x, 0.28, zP, -0.2, 0.48, tint(stone, 0.02));
      lineBand(b, s, x, 0.34, zP, 0.48, 0.56, light);
      for (const z of [-zP, zP]) b.box(0.4, 0.9, 0.4, light, { at: [x, -0.2, z] });
      // panel joints along the parapet
      for (const z of steps(14, -zP + 1.2, zP - 1.2)) {
        b.box(0.3, 0.6, 0.04, tint(stone, -0.08), { at: [x, stairLine(s, z) - 0.12, z] });
      }
    });

    // a covered boat passing under the arch
    boat(b, 'covered', [-2.4, 0, 0.8]);
    b.tree(7.5, { kind: 'round', at: [-5.2, 0, -14.2], color: mix(P.leaf, P.leafDark, 0.2) });
  },
};
