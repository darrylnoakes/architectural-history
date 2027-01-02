import { P, datePalm, donkey, mix, tint, waterJars, type BuildingDef, type Builder } from '@ah/kit';
import { COLX, CX, HW, IW, KX, STONE, Tri, Z1, ZS, cellRow, churchColliders, hash, keep, keepColliders, naveColumns, outerWalls, sanctuaryBlock, yardWall } from './shared';
import { lowDomes, mendCornice, mudFront, patches } from './late';

/** One of the mud huts of the court. */
function hut(b: Builder, x: number, z: number, w: number, d: number, h: number, face: number): void {
  b.batterWall(w, h, d, tint(P.mudPlasterNile, hash(Math.round(x * 3), 2) * 0.06 - 0.04), { at: [CX + x, 0, z], batter: 0.03, rotY: face, door: { w: 0.8, h: 1.65, color: P.palmLog, frame: false, cavetto: false, reveal: 0.2 }, jitter: false });
  const turn = Math.abs(Math.sin(face)) > 0.5;
  b.mudRoof((turn ? d : w) - 0.12, (turn ? w : d) - 0.12, P.mudPlasterNile, { at: [CX + x, h, z], parapet: 0.3, logs: 0 });
}

export const smallChurch: BuildingDef = {
  id: 'small-church',
  name: 'A small church inside a large ruin',
  style: 'Coptic, late medieval to nineteenth century',
  date: 'c. AD 1400',
  summary:
    'The great walls stand open to the sky. At the east end a low church under four small brick domes does for the few who remain, and mud houses fill the nave. ' +
    'Attacks on churches in 1321, the seizure of church lands by the state in 1354, plague from 1347 and slow conversion to Islam all told on the monasteries; historians weigh them differently. Al-Maqrizi, writing before 1442, says of the White Monastery that only its church was still in use. ' +
    'Building stopped, but worship did not, and the walls were too massive to be worth pulling down.',
  materials: ['the limestone walls of about 460', 'mud brick and mud plaster', 'fired brick, for the domes', 'reused columns'],
  modelledOn:
    'The White Monastery church near Sohag as travellers saw it: Vansleb in the 1670s, Pococke in 1737, Denon in the winter of 1798 to 1799 just after the Mamluks had burnt it, and photographs of about 1900 with houses packed into the nave. The four low domes are simpler than the real ones.',
  revisions: [
    {
      year: 1910,
      note:
        'Most of the houses in the nave have been cleared, the breaches in the walls patched and the lost lengths of cornice made good. This was done by the Comite, the government’s committee for the conservation of monuments, which worked at the White Monastery between about 1906 and 1911.',
    },
  ],
  lookFor: [
    { label: 'Low brick domes', note: 'Four of them over the old sanctuary. From outside the walls they hardly show.', at: [CX + 5.7, 11.2, -22] },
    { label: 'Blank mud wall', note: 'It shuts off the church from the court. One low door, no window, no tower.', at: [CX + 6.4, 5.4, ZS + 1] },
    { label: 'Columns in the open', note: 'They once carried galleries and a timber roof. Some have fallen or been taken away.', at: [CX - COLX, 3.4, 5.6] },
    { label: 'The walls of 460', note: 'Blocks laid on a broad base with a lean inwards, and little in them that anyone could easily carry off.', at: [CX + 12.4, 7, 3] },
    { label: 'The old keep', note: 'It has lost its upper storey, and a fixed plank replaces the drawbridge.', at: [KX, 8.6, -10.2] },
  ],
  build(b) {
    const repaired = b.since(1910);
    const old = tint(mix(STONE, P.mudPlasterNile, 0.18), -0.02);
    const gone = (s: number, i: number) => (s === 0 && i < 2) || (s === 3 && (i > 6 || i === 3)) || (s === 1 && (i === 4 || i === 5)) || (s === 2 && i === 3);
    outerWalls(b, { stone: old, doors: P.palmLog, missing: gone });
    sanctuaryBlock(b, mix(STONE, P.gypsumWhite, 0.35));
    const lost = [1, 4, 6, 10, 11, 15];
    naveColumns(b, (i) => (i === 3 || i === 13 ? 'pier' : !lost.includes(i)));
    b.box(IW * 2, 0.05, 31, tint(P.desertSand, -0.03), { at: [CX, 0, -1.7], jitter: false });

    mudFront(b, P.mudPlasterNile);
    lowDomes(b, mix(P.mudPlasterNile, P.limewashNile, 0.35));

    keep(b, { bridge: 'fixed', worn: true, plaster: tint(P.mudPlasterNile, -0.04) });
    yardWall(b, tint(P.mudPlasterNile, -0.03), true);
    datePalm(b, 9, [CX - 2.6, 0, -5]);
    datePalm(b, 8, [-19.4, 0, 28.6]);
    datePalm(b, 7.2, [12.8, 0, 28.6]);
    // three of the old cells are still in use on the south side
    cellRow(b, CX + 8.9, 0.1, -1, 3, { w: 3, len: 3.7, walls: 2, h: 1.15 });
    // a shaft where it fell, and an old capital used as a seat
    b.log(0.36, 3.4, P.aswanGranite, { at: [CX + 3.2, 0, 6.4], rotY: 0.5, segs: 8, jitter: false });
    b.box(0.9, 0.5, 0.9, STONE, { at: [CX + 1.4, 0, 11.4], rotY: 0.3, jitter: false });
    b.loose(() => b.box(0.2, 0.28, 0.2, P.windowLit, { at: [CX + 1.3, 2.2, ZS + 0.95], jitter: false }));
    b.light([CX, 0.06, ZS + 2], 2.6, 0xffa850);
    // lamps by the sanctuary door and in the court
    for (const [x, z] of [[1.7, -16.2], [-3.4, 3.2]] as const) {
      b.box(0.1, 1.5, 0.1, P.palmLog, { at: [CX + x, 0, z], jitter: false });
      b.loose(() => b.box(0.24, 0.3, 0.24, P.windowLit, { at: [CX + x, 1.5, z], jitter: false }));
      b.light([CX + x, 0.08, z], 3, 0xffa850);
    }
    churchColliders(b, false);
    keepColliders(b);

    if (!repaired) {
      // rubble at the foot of the breach, and mud-brick patches in the face of the wall
      const R = new Tri();
      for (let i = 0; i < 16; i++) {
        const s = 0.35 + hash(i, 3) * 0.7, x = CX - HW - 1.8 + hash(i, 1) * 9, z = Z1 + 0.6 + hash(i, 2) * 2.6;
        R.box(x - s / 2, x + s / 2, 0, s * 0.7, z - s / 2, z + s / 2);
      }
      R.put(b, old);
      patches(b, mix(P.mudBrickEgypt, P.mudPlasterNile, 0.3));
      // ---- the houses of the court
      hut(b, -8.6, 10.6, 4.2, 4.6, 2.9, Math.PI / 2);
      hut(b, -8.4, 5.4, 4.6, 4.4, 3.4, Math.PI / 2);
      hut(b, -8.9, -0.4, 4.2, 3.8, 2.7, Math.PI / 2);
      hut(b, -8.5, -6.2, 5, 4.6, 3.1, Math.PI / 2);
      hut(b, 8.6, 10.4, 4.6, 4.4, 3.1, -Math.PI / 2);
      hut(b, 8.8, -9.4, 5.2, 4, 2.8, -Math.PI / 2);
      hut(b, 1.8, -10.6, 4.4, 3.8, 2.8, 0);
      hut(b, 3.4, 11, 3.6, 3.2, 2.6, Math.PI);
      b.collider(5, 25, { at: [CX - 8.4, 0, 2] });
      b.collider(5, 25, { at: [CX + 8.6, 0, 0] });
      // an animal pen, an oven, jars, a fuel stack on a roof
      for (const [x0, z0, x1, z1] of [[-3.6, 2.2, -0.2, 2.2], [-3.6, 2.2, -3.6, 5.8], [-3.6, 5.8, -0.2, 5.8]] as const) b.beam([CX + x0, 0.5, z0], [CX + x1, 0.5, z1], 0.25, 1, P.mudBrickEgypt, { jitter: false });
      donkey(b, [CX - 2, 0, 4], 1.2);
      b.lathe([[0.75, 0], [0.7, 0.6], [0.4, 1.05], [0.14, 1.1]], P.mudBrickEgypt, { at: [CX + 3.6, 0, -3.4], segs: 8, jitter: false });
      waterJars(b, [CX - 4.2, 0, -8.6], 1.2, { kind: 'ballas', n: 4 });
      b.loose(() => b.blob(0.8, P.wheatStubble, { at: [CX - 8.4, 3.75, 5.4], stretch: [1.4, 0.55, 1.2], detail: 0, jitter: false }));
      b.loose(() => b.blob(0.7, P.palmLog, { at: [CX + 8.6, 3.4, 10.4], stretch: [1.4, 0.45, 1.2], detail: 0, jitter: false }));
    } else {
      // the cornice made good in new, paler stone, the patches in stone too
      patches(b, tint(STONE, 0.05));
      mendCornice(b);
    }
  },
};
