import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { FL, Q, domed, drumFoot, pane, type Face } from './shared';

const STONE = mix(P.porosStone, P.limewashOld, 0.25), BLOCK = tint(P.citadelStone, 0.05), BLUE = P.egyptianBlue, GREEN = tint(P.marbleGreen, 0.08);

const face: Face = (b, w, h, at, facing, o) => {
  b.cloisonne(w, h, 0.65, STONE, {
    at, facing, only: ['+z'], stones: o.stones, seed: o.seed, gable: o.gable, ...Q,
    base: o.upper ? 0 : o.low ? h : 1.2, baseColor: BLOCK, crosses: !o.upper && !o.low && w > 2.4,
    dogtooth: o.low ? [] : o.upper ? [] : [h * 0.6, h - 0.2],
    bowls: o.upper && o.gable ? [BLUE, GREEN, BLUE] : undefined, openings: o.openings,
  });
};

const D = { z0: -4.7, zn: 2.9, z1: 6, zc: -0.75, a: 1.55, r: 1.65, dh: 2.3, hL: 4.3, hA: 6.5, g: 1.05 };

export const cloisonneChurch: BuildingDef = {
  id: 'cloisonne-church',
  name: 'Church in brick and squared stone',
  style: 'Middle Byzantine, Helladic school',
  date: 'about AD 1130',
  summary:
    'The same plan on four columns, now taller and dressed with great care. Each small stone is framed in thin brick. Bricks set cornerwise run round the walls in bands, and large blocks at the foot are set to make crosses. ' +
    'Its builders called themselves Romans; “Byzantine” is a later word. Churches of this kind still stand in the villages round Argos.',
  materials: ['squared limestone framed in brick', 'large ancient blocks', 'marble columns and window posts', 'clay tiles', 'glazed bowls'],
  modelledOn:
    'The church of the Dormition at Chonika, usually dated to the early 12th century, with the Holy Monastery (Agia Moni) at Areia near Nafplio. A few scholars put Chonika in the 11th century or the 13th. Its two porches are left out. The bowls once set in its walls are lost, so their number, place and colours here are assumed.',
  influences: ['constantinople-dome'],
  revisions: [
    { year: 1700, note: 'The dome and the tops of the walls are rebuilt in plainer work. At Chonika this was probably done in the second Venetian period, 1686 to 1715.' },
  ],
  lookFor: [
    { label: 'Stones framed in brick', note: 'Bricks stand between the stones and lie between the courses. The French word cloisonné compares it to enamel in its cells of metal.', at: [-5, 2.6, 2.6] },
    { label: 'Stone crosses', note: 'Tall blocks and long blocks in the lowest part of the wall are set to form crosses.', at: [-5, 0.8, -2.4] },
    { label: 'Glazed bowls', note: 'Table bowls mortared into the wall under the roof as ornament. Those of Chonika have gone and left no colours to copy.', at: [0, 6.1, 2.9] },
    { label: 'Painted walls', note: 'Shown as plain fields of colour. The first paintings at Chonika are lost.', at: [-4, 2.1, 1] },
    { label: 'Three steps', note: 'The church stands on a stepped platform, as a temple does.', at: [3.6, 0.15, 6.5] },
  ],
  build(b) {
    const later = b.since(1700);
    domed(b, {
      X: 4.65, ...D, R: [1.6, 0.85], hR: 4.1, steps: 3, stepColor: BLOCK, face,
      inner: mix(P.limewashOld, P.stucco, 0.3), outer: STONE, paint: true, lights: 2,
      column: (x, z, h, i) => { b.orderColumn(0.22, h, i % 2 ? P.marble : tint(P.marble, -0.04), { at: [x, FL, z], order: 'corinthian', detail: 'low', plinth: true, flutes: false, ...Q }); },
      door: { w: 1.2, h: 2.5, color: tint(P.oak, -0.1), frame: P.marble },
      apseWindow: (at, f, w, main) => {
        for (const s of main ? [1, -1] : [0]) pane(b, main ? 0.42 : 0.3, main ? 1.35 : 0.9, P.windowDark, [at[0] + s * 0.27, 1.9, at[2] - 0.36], f);
        if (main) b.box(0.1, 1.15, 0.1, P.marble, { at: [at[0], 1.9, at[2] - 0.37], ...Q });
      },
      drum: () => {
        b.tileDome(D.r, D.dh, later ? tint(P.stucco, -0.04) : STONE, { at: [0, drumFoot(D), D.zc], column: later ? false : P.marble, eaves: later ? 'flat' : 'arched', window: { w: 0.42, h: 1.5 }, brick: later ? tint(P.stucco, -0.1) : P.brickOrange, finial: 'cross', finialColor: P.iron, ...Q });
      },
    });
    b.light([0, 0, D.z1 + 1.1], 2.2, 0xffc890);
  },
};
