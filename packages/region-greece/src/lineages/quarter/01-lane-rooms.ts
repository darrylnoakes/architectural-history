import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { SHADE, batch, bed, hand, hearth, jar, maybe, table, trait, tree } from './shared';

/*
 * Free-standing, 22.8 x 17.6. The old Roman wall runs along the plot behind the rooms; behind it lies its
 * ruin. The lane passes in front (+z), inside the plot.
 */
const W0 = -4.7, W1 = -3.3; // the Roman wall
const ZF = 1.8; // front of the rooms
const X0 = -10.4, RW = 4.16;

export const laneRooms: BuildingDef = {
  id: 'lane-rooms',
  name: 'Rooms along a lane',
  style: 'Middle Byzantine, reused ruins',
  date: 'eleventh century',
  summary:
    'Five rooms of about four metres by five, side by side against a Roman wall that nobody has had to build. Each has one door, one tiled slope for a roof and a clay floor. Cooking and washing were done outside. ' +
    'At Corinth three such rooms, about 4.5 metres square, stood in the 1000s against the old speakers’ platform in the market place. Their excavator took them for shops, and thought it probable that some owners of shops and workshops lived in small rooms on the premises. ' +
    'That a row like this housed poorer families is a reasonable reading of that evidence, not a proved one.',
  materials: ['rubble with broken tile', 'mud brick', 'curved clay tiles', 'reused Roman blocks'],
  lookFor: [
    { label: 'The Roman wall', note: 'About a thousand years old when the rooms were built. It gave them their back wall and stone for the rest.', at: [-8, 4.7, -3.3] },
    { label: 'One door, one room', note: 'Each household had a single room, lit by its door. There was no glass.', at: [-8.3, 1.2, 1.9] },
    { label: 'Hearths outside', note: 'Cooking in the open kept smoke and fire out of the room. In bad weather a brazier could be carried in.', at: [-3.6, 0.4, 3.1] },
    { label: 'Gutter', note: 'Wash water ran along the lane in a stone channel. Covered drains of stone were common in Corinth by this time.', at: [3, 0.2, 4.3] },
    { label: 'Straight joints', note: 'The party walls and roofs do not line up, because the rooms were added one at a time.', at: [2.1, 3.1, 0.2] },
  ],
  modelledOn:
    'The rooms against the Bema at Corinth, dated to the 11th century, chiefly by one coin of Alexios I (1081 to 1118) in a wall; it may belong to a repair, and the rooms may be older (R. L. Scranton, Corinth XVI, 1957). The row of five, the roofs, the hearths and the gutter’s course are inferred.',
  influences: [],
  build(b) {
    const h = hand(b), cut = b.cutaway;
    const open = (i: number) => cut && (i === 2 || i === 3);
    const t = (n: string, i: number) => trait(b, n + i);
    const hero = b.variant === 0;
    const R = [0, 1, 2, 3, 4].map((i) => ({
      hb: hero ? [3.5, 3.8, 3.4, 3.75, 3.55][i] : 3.35 + t('hb', i) * 0.5,
      hf: hero ? [2.2, 2.35, 2.15, 2.3, 2.2][i] : 2.12 + t('hf', i) * 0.28,
      mud: hero ? i % 2 === 1 : t('mud', i) < 0.45,
      key: Math.floor(t('key', i) * 900) + i,
    }));
    const roman = P.porosStone, rub = P.rubble;
    batch(b, (m) => {
      m.floor(-11.4, 11.4, -8.8, 8.8, 0.03, mix(P.earth, P.summerGrass, 0.35));
      m.floor(-11.4, 11.4, 4.65, 7.7, 0.05, tint(P.earth, 0.05));
      m.floor(X0, -X0, ZF, 4.0, 0.045, P.earth);
      // the Roman wall, broken down at the ends and uneven along the top
      const xs = [-11.4, -10.5, -7.6, -3.2, 1.4, 5.4, 8.6, 10.5, 11.4], hs = [2.4, 4.7, 5, 4.75, 5, 4.6, 4.9, 1.7];
      for (let i = 0; i < 8; i++) m.box(xs[i], xs[i + 1], 0, hs[i], W0, W1, roman);
      for (let i = 1; i < 7; i++) m.stones('+z', W1, xs[i], xs[i + 1], 3.9, hs[i], roman, i, { w: 1.25, h: 0.5, share: 0.85 });
      for (const [k, i] of [1, 2, 3, 4, 5, 6].entries()) m.stones('-z', W0, xs[i], xs[i + 1], 0, hs[i], roman, 20 + k, { w: 1.3, h: 0.6, share: 0.6 });
      // the rooms
      R.forEach((r, i) => {
        const x0 = X0 + i * RW, x1 = x0 + RW, xc = (x0 + x1) / 2, o = open(i), wall = r.mud ? P.mudbrick : rub, dx = xc + (i % 2 ? 0.5 : -0.5);
        const L = i === 0 ? r : { hb: Math.max(r.hb, R[i - 1].hb), hf: Math.max(r.hf, R[i - 1].hf) };
        m.flank(x0 - (i ? 0.2 : 0), x0 + (i ? 0.2 : 0.4), 0, W1, L.hb, ZF - 0.02, L.hf, rub);
        if (i === 4) m.flank(x1 - 0.4, x1, 0, W1, r.hb, ZF - 0.02, r.hf, rub);
        const a = x0 + (i ? 0.2 : 0.02), d = x1 - (i < 4 ? 0.2 : 0.02);
        m.floor(a, d, W1, ZF, 0.06, tint(P.earth, 0.08));
        // the front, cut down to a stump when the room is open
        const top = o ? 0.95 : r.hf, foot = Math.min(top, 0.85);
        for (const [u, v] of [[a, dx - 0.48], [dx + 0.48, d]]) {
          m.box(u, v, 0, foot, ZF - 0.42, ZF, rub, { top: o });
          if (!o) m.box(u, v, foot, top, ZF - 0.42, ZF, wall);
          m.stones('+z', ZF, u, v, 0.05, r.mud || o ? foot - 0.03 : top - 0.2, rub, r.key + (u > dx ? 5 : 0), { w: 0.62, h: 0.32, share: 0.45 });
        }
        if (!o) {
          m.box(dx - 0.48, dx + 0.48, 1.85, top, ZF - 0.42, ZF, wall, { under: true });
          m.box(dx - 0.75, dx + 0.75, 1.82, 1.98, ZF - 0.1, ZF + 0.05, P.oakDark, { under: true });
          m.pane('+z', ZF - 0.36, dx - 0.48, dx + 0.48, 0.05, 1.85, SHADE, 0);
          m.box(dx - 0.46, dx - 0.4, 0.07, 1.8, ZF - 0.34, ZF + 0.42, P.cedarBeam); // the leaf, standing open
          m.lean(x0 - 0.08, x1 + 0.08, ZF + 0.4, r.hf - 0.4 * ((r.hb - r.hf) / (ZF - W1)) + 0.02, W1, r.hb + 0.02, tint(P.coppi, (t('tile', i) - 0.5) * 0.07), 6);
        }
        m.box(dx - 0.6, dx + 0.6, 0, 0.1, ZF - 0.42, ZF + 0.28, roman); // a reused block for a step
      });
      // life in the two rooms that open
      const [ax, cx] = [X0 + 2.5 * RW, X0 + 3.5 * RW];
      bed(m, ax - 1.2, 0.06, -2, 1.0, 1.9, 0.16, 0x9c5a48);
      bed(m, ax - 0.1, 0.06, -2.05, 0.9, 1.8, 0.08, 0x6d7a8c);
      m.loose(() => { m.box(ax + 0.8, ax + 1.7, 0.06, 0.62, -3.2, -2.7, P.oakDark); });
      jar(m, ax + 1.5, 0.06, -1.9, 0.75);
      jar(m, ax + 1.45, 0.06, -1.1, 0.55, tint(P.terracotta, 0.06));
      m.loose(() => { m.turn([[0.12, 0], [0.28, 0.3], [0.2, 0.3]], 6, ax - 1.1, 0.06, 0.3, 0x6b4a3a); });
      table(m, cx - 1.0, 0.06, -2.5, 1.3, 0.7);
      m.loose(() => { m.box(cx - 1.3, cx - 1.05, 0.8, 1.0, -2.6, -2.35, P.terracotta); });
      m.turn([[0.42, 0], [0.42, 0.16], [0.36, 0.16], [0.36, 0.3], [0, 0.34]], 7, cx + 0.9, 0.06, -0.3, roman); // a hand mill
      bed(m, cx + 1.1, 0.06, -2.1, 1.0, 1.9, 0.16, 0xa98a4a);
      m.rod([cx - 1.75, 2.3, -3.2], [cx - 1.75, 2.3, 0.6], 0.06, P.cedarBeam);
      m.stones('+z', W1, X0 + 2 * RW + 0.25, X0 + 4 * RW - 0.3, 0.1, 3.3, roman, 40, { w: 1.25, h: 0.55, share: 0.45 });
      for (const [f, x] of [['-x', X0], ['+x', -X0]] as const) m.stones(f, x, W1 + 0.1, ZF - 0.1, 0.1, 2.1, rub, 50, { w: 0.65, h: 0.33, share: 0.35 });
      // hearths, jars, the gutter, firewood and a bench of old blocks
      m.loose(() => { for (let i = 0; i < 6; i++) m.rod([8.6 + (i % 3) * 0.17, 0.14 + Math.floor(i / 3) * 0.15, 2.0], [8.65 + (i % 3) * 0.17, 0.14 + Math.floor(i / 3) * 0.15, 3.1], 0.15, i % 2 ? P.oakDark : P.bark); });
      m.box(1.0, 2.6, 0, 0.42, 2.0, 2.5, roman);
      for (const i of [0, 1, 3]) hearth(b, m, X0 + (i + 0.5) * RW + (i === 1 ? 0.55 : 1.2), 0.05, 3.1, i !== 0);
      jar(m, -10, 0.05, 2.4, 0.7);
      jar(m, 6.0, 0.05, 2.35, 0.6);
      m.box(X0 - 0.6, -X0 + 0.6, 0, 0.14, 4.0, 4.16, rub);
      m.box(X0 - 0.6, -X0 + 0.6, 0, 0.14, 4.5, 4.66, rub);
      m.floor(X0 - 0.6, -X0 + 0.6, 4.16, 4.5, 0.055, 0x55605c);
      for (const x of [-8.6, -0.6, 7.6]) m.box(x - 0.55, x + 0.55, 0.14, 0.24, 3.95, 4.7, roman);
      // behind the wall: what is left of the Roman building
      m.box(-6.4, -5.3, 0, 1.9, -8.6, W0, tint(roman, -0.03));
      m.box(-6.4, -5.3, 1.9, 2.8, -6.2, W0, tint(roman, -0.03));
      m.box(4.6, 5.7, 0, 1.1, -8.2, W0, tint(roman, -0.03));
      for (const [x, z, r, s] of [[-2.6, -6.2, 0.4, 1], [-1.3, -7.4, 1.1, 0.8], [7.4, -6.3, 0.2, 1.1], [8.9, -7.6, 0.8, 0.8], [-8.6, -6.9, 0.6, 0.9]]) m.at(x, 0, z, () => m.box(-0.75 * s, 0.75 * s, 0, 0.55 * s, -0.45 * s, 0.45 * s, tint(roman, 0.03)), r);
      tree(m, 'bush', -10, 0, -8, 1.1, 2);
      tree(m, 'bush', 3.2, 0, -7.9, 0.9, 4);
      if (maybe(b, 'fig', 0.6)) tree(m, 'round', 1.4, 0, -6.6, 3.6, 3, P.vineLeaf);
      tree(m, 'bush', 10.4, 0, 8.2, 0.7, 5);
      tree(m, 'bush', -7.8, 0, 8.3, 0.6, 1);
    }, h);
    b.collider(20.8, 6.5, { at: [0, 0, -1.45] });
  },
};
