import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { SHADE, batch, bed, hand, hearth, jar, ladder, maybe, table, trait, tree, type Batch } from './shared';

/*
 * Free-standing, 23.4 x 17.8, climbing 2 m from the front (+z) to the back in three terraces with a stepped
 * lane up the middle. Six houses, three to a side: the front half stands on the lower terrace and is two
 * storeys high; the back half is cut into the next.
 */
const RISE = 1.0, D = 5, LOW = 2.05, UP = 2.15;
/** Front of the houses on terrace k, from below. */
const zf = (k: number) => 7.9 - k * 5.75;

export const rockLane: BuildingDef = {
  id: 'rock-lane',
  name: 'Houses inside the castle wall',
  style: 'Late medieval, Venetian and Ottoman',
  date: 'about 1400 to 1822',
  summary:
    'For centuries much of Corinth’s town was on the rock, behind the castle walls. These are six small houses on a slope, a lane of steps between them. Each has a store or stable below, entered from the lower side, and one room above, reached by steps from the yard. ' +
    'Nicholas of Marthoni, an Italian notary who came through in 1395, found poor houses, much open ground and about fifty homes. In 1676 George Wheler saw the rock well covered with houses; many were ruined, but people of the lower town kept a second house there, to be safe from raiders. ' +
    'Ruined houses still lie all over the hill. Most of what can be seen is Ottoman or Venetian, so the houses here are shown in that later form.',
  materials: ['grey limestone of the rock', 'reused blocks and tile', 'curved clay tiles', 'timber floors'],
  lookFor: [
    { label: 'Two storeys below, one above', note: 'The slope gives each house a lower room at the front. The back wall of that room is partly the rock itself.', at: [4.9, 2.4, 7.95] },
    { label: 'Cistern mouth', note: 'The rock has springs, but most houses lived from rain. Wheler saw many cisterns, and French surveyors about 1830 counted some 300.', at: [10, 0.6, 5.4] },
    { label: 'Stepped lane', note: 'Too steep and narrow for a cart. Loads came up on donkeys and on backs.', at: [0, 1.1, -0.2] },
    { label: 'Empty house', note: 'A roofless shell among the lived-in ones. Wheler saw many ruined houses here in 1676. Its stones will mend the others.', at: [-4.9, 4.6, -6] },
    { label: 'Small openings', note: 'Little windows with wooden shutters and no glass. They kept out wind and winter rain.', at: [2.9, 3.4, 7.95] },
  ],
  modelledOn:
    'The ruined houses on Acrocorinth (R. Carpenter and A. Bon, Corinth III.2, 1936), with the accounts of Nicholas of Marthoni and George Wheler. No single house is copied. Sizes, roofs, yards and what stands in them are inferred.',
  influences: [],
  build(b) {
    const h = hand(b), cut = b.cutaway, hero = b.variant === 0;
    const t = (n: string, i: number) => trait(b, n + i);
    const st = P.citadelStone, rock = tint(P.citadelStone, -0.06);
    const empty = hero ? 4 : Math.floor(t('empty', 0) * 7); // 6: every house lived in
    const openAll = cut ? (empty === 1 ? 0 : 1) : -1; // one house of the front pair opens

    const house = (m: Batch, i: number) => {
      const k = Math.floor(i / 2), s = i % 2 ? 1 : -1, y = k * RISE, z1 = zf(k), z0 = z1 - D;
      const w = hero ? [6.6, 7, 7, 6.5, 6.8, 7][i] : 6.3 + t('w', i) * 0.7;
      const a = s > 0 ? 1.4 : -1.4 - w, d = a + w, yf = y + LOW, e = yf + UP + (hero ? [0, 0.1, 0.15, 0, 0, 0.2][i] : t('e', i) * 0.25), ruin = i === empty, full = i === openAll;
      const c = tint(st, (hero ? [0.02, -0.02, 0, 0, 0.03, 0.01][i] : (t('c', i) - 0.5) * 0.06)), key = Math.floor(t('key', i) * 900) + i * 7, plaster = !ruin && (hero ? i === 3 : t('pl', i) < 0.2), wall = plaster ? tint(P.limewash, -0.08) : c;
      const T = 0.5, dx = s > 0 ? a + w * 0.68 : a + w * 0.32;
      if (ruin) {
        // four broken walls, rubble and weeds inside
        m.box(a, a + 2.1, y, y + 2.9, z1 - T, z1, c); m.box(a + 2.1, d - 1.8, y, y + 1.5, z1 - T, z1, c); m.box(d - 1.8, d, y, y + 3.6, z1 - T, z1, c);
        m.box(a, d, y, y + 2.5, z0, z0 + T, c); m.box(a, a + 2.4, y + 2.5, y + 3.7, z0, z0 + T, c);
        m.box(a, a + T, y, y + 3.3, z0 + T, z0 + 3, c); m.box(a, a + T, y, y + 2, z0 + 3, z1 - T, c);
        m.box(d - T, d, y, y + 3.6, z1 - 2, z1 - T, c); m.box(d - T, d, y, y + 1.9, z0 + T, z1 - 2, c);
        m.floor(a + T, d - T, z0 + T, z1 - T, y + 0.5, mix(P.earth, P.bathaScrub, 0.4));
        for (const [u, v, r] of [[0.3, 0.3, 0.4], [0.55, 0.6, 1]]) m.at(a + w * u, y + 0.45, z0 + D * v, () => m.box(-0.35, 0.35, 0, 0.35, -0.25, 0.25, c), r);
        tree(m, 'bush', a + w * 0.45, y + 0.4, z0 + 1.6, 1.3, i);
      } else {
        m.walls(a, d, y, e, z0, z1, T, wall, full ? 'f' : '');
        if (full) {
          // the front taken away: the store below, the room above
          m.box(a, a + T, y, e, z1 - T, z1, wall); m.box(d - T, d, y, e, z1 - T, z1, wall);
          m.floor(a + T, d - T, z0 + T, z1, y + 0.05, tint(P.earth, 0.05));
          m.box(a + T, d - T, y, y + RISE + 0.1, z0 + T, z0 + 1.5, rock); // the rock left standing at the back
          m.box(a + T, d - T, yf - 0.2, yf, z0 + T, z1 - 0.12, P.oakDark, { under: true });
          for (let q = 0; q < 4; q++) { const x = a + 1 + (q * (w - 2)) / 3; m.box(x - 0.08, x + 0.08, yf - 0.38, yf - 0.2, z0 + T, z1 - 0.2, P.cedarBeam, { under: true, top: false }); }
          for (const [x, q] of [[a + 1.2, 1.15], [a + 2.2, 1.0], [a + 3.0, 0.8]]) jar(m, x, y + 0.05, z0 + 2.2, q);
          m.box(d - 2.4, d - 0.7, y + 0.05, y + 0.6, z0 + 1.9, z0 + 2.6, P.oakDark); // manger
          m.loose(() => { m.box(d - 2.3, d - 0.8, y + 0.6, y + 0.8, z0 + 1.95, z0 + 2.55, P.thatch); });
          ladder(m, a + 4.1, [y + 0.05, z1 - 1.2], [yf + 0.3, z1 - 2.2], 5);
        }
        if (full) {
          bed(m, a + 1.4, yf, z0 + 1.7, 1.4, 1.9, 0.35, 0x8f4e46);
          m.loose(() => { m.box(d - 1.7, d - 0.7, yf, yf + 0.55, z0 + 0.6, z0 + 1.2, P.cedarBeam); });
          table(m, a + w * 0.55, yf, z0 + 2.7, 1.1, 0.8, P.cedarBeam, 0.45);
          hearth(b, m, d - 1.2, yf, z1 - 1.6);
          m.pane('+z', z0 + T, a + w * 0.45, a + w * 0.45 + 0.5, yf + 0.9, yf + 1.5, 0xb9c4c4, 0.03);
          jar(m, a + 0.95, yf, z1 - 1.1, 0.7);
        } else {
          const r = 1.25, tile = tint(mix(P.coppi, P.rubble, 0.15), (t('tile', i) - 0.5) * 0.07);
          m.tiles(a, d, z0, z1, e, r, tile, { ov: 0.28, wall: c, n: 5 });
        }
        if (!full) {
          m.box(dx - 0.75, dx + 0.75, y + 1.7, y + 1.88, z1, z1 + 0.05, P.oakDark, { under: true });
          m.pane('+z', z1, dx - 0.5, dx + 0.5, y, y + 1.7, P.oakDark, 0.04);
          for (const u of [w * 0.22, w * 0.72]) {
            m.pane('+z', z1, a + u - 0.28, a + u + 0.28, yf + 0.75, yf + 1.45, SHADE, 0.03);
            m.pane('+z', z1, a + u - 0.4, a + u + 0.4, yf + 1.45, yf + 1.6, P.oakDark, 0.05);
            m.pane('+z', z1, a + u + 0.28, a + u + 0.58, yf + 0.72, yf + 1.47, P.cedarBeam, 0.06);
          }
          if (!plaster) m.stones('+z', z1, a, d, y + 0.05, e - 0.05, c, key, { w: 0.85, h: 0.42, share: 0.22, n: 0.02 });
        }
        const near = s > 0 ? '-x' : '+x', px = s > 0 ? a : d; // toward the lane
        m.pane(near, px, z0 + 1.6, z0 + 2.1, yf + 0.8, yf + 1.4, SHADE, 0.03);
        m.pane('-z', z0, a + w * 0.45, a + w * 0.45 + 0.5, yf + 0.9, yf + 1.5, SHADE, 0.03);
        if (!plaster) m.stones(near, px, z0, z1, y + 1, e - 0.1, c, key + 3, { w: 0.85, h: 0.42, share: 0.15, n: 0.02 });
        // the upper door, up a flight of steps in the yard
        const far = s > 0 ? '+x' : '-x', qx = s > 0 ? d : a, up = yf - (y + 0.0), n = 5;
        for (let q = 0; q < n; q++) { const x0 = s > 0 ? qx : qx - 0.95, zz = z1 - 0.3 - q * 0.5; m.box(x0, x0 + 0.95, y, y + (up * (q + 1)) / n, zz - (q === n - 1 ? 1.1 : 0.5), zz, c); }
        const dz = z1 - 0.3 - 4 * 0.5 - 0.55;
        m.pane(far, qx, dz - 0.42, dz + 0.42, yf, yf + 1.75, P.cedarBeam, 0.04);
        if (!full && (hero ? i % 2 === 1 : t('ch', i) < 0.5)) { const x = s > 0 ? d - 0.9 : a + 0.4; m.box(x, x + 0.5, e, e + 1.5, z0 + 0.1, z0 + 0.6, c); m.box(x - 0.06, x + 0.56, e + 1.5, e + 1.6, z0 + 0.04, z0 + 0.66, P.coppi); }
      }
      // the yard: cistern mouth, a wall to the outside
      const q0 = s > 0 ? d : -11.7, q1 = s > 0 ? 11.7 : a, o = s > 0 ? q1 - 0.35 : q0;
      m.box(o, o + 0.35, y, y + 1.3, z0 - 0.35, z1, c);
      const cx = s > 0 ? 10 : -10, cz = z1 - 2.5;
      m.box(cx - 0.65, cx + 0.65, y, y + 0.12, cz - 0.65, cz + 0.65, tint(st, 0.06));
      m.turn([[0.42, 0.1], [0.42, 0.6], [0.27, 0.6], [0.27, 0.25]], 6, cx, y, cz, tint(st, 0.09));
      m.floor(cx - 0.2, cx + 0.2, cz - 0.2, cz + 0.2, y + 0.3, 0x26333a);
      const life = Math.floor(t('yard', i) * 4);
      if (life === 0 || (hero && i === 1)) tree(m, 'round', s * 10.4, y, z0 + 0.5, 2.7, i, P.vineLeaf);
      else if (life === 1) { jar(m, s * 9.4, y, z0 + 0.6, 0.8); jar(m, s * 10.2, y, z0 + 0.4, 0.6); }
      else if (life === 2) m.loose(() => { for (let q = 0; q < 5; q++) m.rod([s * 9.3 + q * 0.16, y + 0.08 + (q % 2) * 0.12, z0], [s * 9.3 + q * 0.16, y + 0.08 + (q % 2) * 0.12, z0 + 1.1], 0.15, P.bark); });
    };

    // the terraces and the lane on them are solid ground
    b.solid(() => batch(b, (m) => {
      // the rock: three terraces with rough faces
      const g = mix(P.earth, P.bathaScrub, 0.35);
      m.floor(-11.7, 11.7, -8.8, 8.8, 0.02, g);
      for (const k of [1, 2]) {
        const zz = zf(k) + 0.62;
        for (const s of [-1, 1]) { const [x0, x1] = s > 0 ? [1.4, 11.7] : [-11.7, -1.4]; m.box(x0, x1, (k - 1) * RISE, k * RISE, k === 1 ? zf(2) + 0.62 : -8.8, zz, rock, { top: false }); m.floor(x0, x1, k === 1 ? zf(2) + 0.62 : -8.8, zz, k * RISE, g); }
      }
      m.box(-11.7, 11.7, 0, 2 * RISE + 0.02, -8.8, -8.6, rock);
      for (const s of [-1, 1]) m.box(s > 0 ? 11.5 : -11.7, s > 0 ? 11.7 : -11.5, 0, RISE + 0.01, -8.8, zf(1) + 0.62, rock);
      m.stones('-z', -8.8, -11.6, 11.6, 0.05, 2 * RISE, rock, 5, { w: 1.7, h: 0.66, share: 0.5, n: 0.05 });
      // the lane
      const n = 12;
      for (let j = 0; j < n; j++) { const z = 8.8 - j * 1.45; m.pane('+z', z, -1.42, 1.42, j ? 0.06 + (j - 1) * 0.177 : 0, 0.06 + j * 0.177, tint(P.paving, -0.08), 0); m.floor(-1.42, 1.42, j === n - 1 ? -8.8 : z - 1.45, z, 0.06 + j * 0.177, j % 2 ? P.paving : tint(P.paving, -0.04)); }
    }, h));

    batch(b, (m) => {
      for (let i = 0; i < 6; i++) house(m, i);
      if (maybe(b, 'pot', 0.7)) jar(m, 1.1, 0.1, 8.3, 0.7);
    }, h);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) b.collider(6.9, D, { at: [s * 4.9, 0, zf(k) - D / 2] });
  },
};
