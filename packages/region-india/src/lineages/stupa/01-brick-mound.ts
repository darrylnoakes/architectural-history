import { P, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { SZ, Tri, crown, frame, garlands, grove } from './shared';

const R = 6;
const DRUM = 0.8;
const RISE = 0.7;
const FENCE = 8.8;

/** A monk's hut as the reliefs draw it: a round or oblong wall of wattle and a domed cap of thatch. */
function hut(b: Builder, x: number, z: number, r: number, face: number, tone: number) {
  b.group({ at: [x, 0, z], rotY: face }, () => {
    b.cyl(r + 0.45, 0.18, P.dungFloor, { segs: 12 });
    b.cyl(r, 1.75, P.mudWall, { at: [0, 0.18, 0], segs: 12 });
    b.lathe([[r + 0.5, 1.6], [r + 0.52, 1.86], [r * 0.95, 2.6], [r * 0.5, 3.15], [0.14, 3.4], [0.12, 3.75], [0, 3.8]], tone, { segs: 12 });
    b.box(0.85, 1.6, 0.12, P.oakDark, { at: [0, 0.18, r - 0.02], jitter: false });
    b.box(1.15, 0.14, 0.3, P.oakSilver, { at: [0, 1.78, r + 0.02] });
  });
}

export const brickMound: BuildingDef = {
  id: 'brick-mound',
  name: 'Early brick stupa',
  style: 'Mauryan, Buddhist',
  date: 'c. 240 BC',
  summary:
    'A stupa is a solid mound over a relic, a pinch of ash or bone from the Buddha or a revered teacher. Nobody goes in: people honour it by walking round it with the mound on their right. ' +
    'This one is a low dome of large bricks and earth under mud and lime plaster, with a fence of posts and rails and one parasol, the sign of a king. A few monks live in thatched huts under the trees behind. ' +
    'The emperor Ashoka (about 268 to 232 BC) is said to have built stupas all over his empire. The Chinese pilgrim Xuanzang was shown three at Mathura about AD 635, but none has been found, so this is a guess from early stupas elsewhere.',
  materials: ['large fired bricks', 'packed earth', 'mud and lime plaster', 'timber fence', 'grass thatch'],
  modelledOn:
    'No building of this date is known at Mathura. The low dome follows the brick core inside the Great Stupa at Sanchi, usually dated to Ashoka’s reign, made much smaller; the timber fence is known from the stone ones that copied it, and the round huts from carved reliefs.',
  lookFor: [
    { label: 'Solid dome (anda)', note: 'Brick and earth all through. The relics lie sealed in a small box deep inside.', at: [3.2, 4.1, SZ + 3.4] },
    { label: 'Parasol (chattra)', note: 'A servant held a parasol over a king. Fixed on a mast, it honours the relic in the same way.', at: [0, 7.3, SZ] },
    { label: 'Post-and-rail fence', note: 'Upright posts, three rails and a coping along the top: a village cattle fence, marking off holy ground. The next builders copy it in stone, joint for joint.', at: [-3.4, 1.6, SZ + 8.2] },
    { label: 'Path for walking round', note: 'Worshippers keep the mound on their right, and so go round it clockwise, as the sun appears to move.', at: [7.5, 0.3, SZ + 0.6] },
    { label: 'Monks’ huts', note: 'Monks were meant to wander, and to stay in one place only for the rains. Such shelters became the first monasteries.', at: [-7, 3.6, -13] },
  ],
  influences: ['persian-stone'],
  build(b) {
    const wood = P.oakSilver;
    b.group({ at: [0, 0, SZ] }, () => {
      b.cyl(FENCE + 0.7, 0.06, P.dungFloor, { segs: 28 });
      b.solid(() => {
        b.cyl(R + 0.7, DRUM, P.kushanBrick, { segs: 28 });
        b.indoDome(R, mix(P.limewashOld, P.gobarPlaster, 0.25), { at: [0, DRUM, 0], profile: 'hemisphere', rise: RISE, segs: 28, rows: 8, finial: 'none' });
      });
      crown(b, DRUM + R * RISE - 0.12, 1.5, 1.9, 1, 1.1, wood);
      garlands(b, R - 0.35, DRUM + 1.75, 14, 0.45, 0.35, P.marigold);
      // where the plaster has come away the brick shows, laid in courses
      const brick = new Tri();
      for (const [a, y0, n] of [[0.55, 0.3, 3], [2.6, 0.25, 4], [4.4, 0.9, 3]] as const) {
        for (let j = 0; j < n; j++) {
          const pt = (aa: number, y: number): [number, number, number] => {
            const r = R * Math.sqrt(Math.max(0, 1 - (y / (R * RISE)) ** 2)) + 0.1;
            return [Math.sin(aa) * r, DRUM + y, Math.cos(aa) * r];
          };
          const off = (j % 2) * 0.06, w = 0.11 + 0.05 * ((j * 7) % 3);
          brick.quad(pt(a - w + off, y0 + j * 0.32), pt(a + w + off, y0 + j * 0.32), pt(a + w + off, y0 + j * 0.32 + 0.27), pt(a - w + off, y0 + j * 0.32 + 0.27));
        }
      }
      b.solid(() => brick.put(b, P.kushanBrick));

      // ---- the timber fence: posts, three rails and a coping, open at the four quarters
      const T = new Tri(), C = new Tri();
      const per = 9, gap = 0.125; // posts to a quarter; half an opening, in radians
      for (let q = 0; q < 4; q++) {
        const a0 = (q * Math.PI) / 2 + gap, a1 = ((q + 1) * Math.PI) / 2 - gap;
        for (let i = 0; i <= per; i++) {
          const a = a0 + ((a1 - a0) * i) / per;
          T.slab(frame(Math.sin(a) * FENCE, 0, Math.cos(a) * FENCE, a), -0.09, 0.09, 0, 1.45, -0.09, 0.09, 'fblr');
          if (i === per) break;
          const m = a0 + ((a1 - a0) * (i + 0.5)) / per, l = ((a1 - a0) / per) * FENCE * 0.5;
          const f = frame(Math.sin(m) * FENCE, 0, Math.cos(m) * FENCE, m);
          for (const y of [0.28, 0.66, 1.04]) T.slab(f, -l, l, y, y + 0.16, -0.035, 0.035, 'fbt');
          C.slab(f, -l - 0.05, l + 0.05, 1.42, 1.6, -0.13, 0.13, i === 0 || i === per - 1 ? 'fbtlr' : 'fbt');
        }
      }
      T.put(b, wood);
      C.put(b, tint(wood, 0.04));
      b.torana(2.3, 4.2, wood, { at: [0, 0, FENCE + 0.35], timber: true, beams: 2 });
      b.collider(R * 1.8, R * 1.8, { at: [0, 0, SZ] });
    });

    // a trodden way in, and another back to the huts
    b.box(2.2, 0.04, 10, P.dungFloor, { at: [0, 0, 30.6] });
    b.box(1.6, 0.04, 15, P.dungFloor, { at: [0, 0, 0.6] });
    b.cyl(6.2, 0.05, P.dungFloor, { at: [0, 0, -12], segs: 18 });

    const th = [P.thatch, P.thatchOld, mix(P.thatch, P.thatchOld, 0.5)];
    hut(b, -7, -13, 1.75, 0.9, th[0]);
    hut(b, 6.6, -9.4, 1.6, -1.2, th[1]);
    hut(b, 7.8, -16.6, 1.7, -0.9, th[2]);
    hut(b, -2.6, -20, 1.6, 0.2, th[1]);
    // an open shelter where they eat and teach
    b.group({ at: [-13.5, 0, -4.5], rotY: 0.5 }, () => {
      b.box(5.4, 0.25, 3.8, P.dungFloor);
      b.pillars([-2.2, 0, 2.2], [-1.4, 1.4], 0.09, 2.1, P.oak, { at: [0, 0.25, 0], base: null, segs: 5 });
      b.thatchRoof(5, 3.4, 1.4, P.thatch, { at: [0, 2.3, 0], form: 'kirizuma', thick: 0.28, overhang: 0.4, verge: 0.4, ridge: 'none', wall: P.reed });
    });
    // water jars, a hearth, washing of ochre robes
    b.loose(() => {
      for (const [x, z] of [[2.0, -13.2], [2.5, -12.7], [1.7, -12.5]]) b.sphere(0.27, P.terracotta, { at: [x, 0.27, z], segs: 6 });
      b.cyl(0.5, 0.14, P.earth, { at: [-1.6, 0.04, -10.6], segs: 7 });
      b.box(0.22, 0.1, 0.22, P.windowLit, { at: [-1.6, 0.16, -10.6], jitter: false });
      b.light([-1.6, 0.05, -10.6], 3.2, 0xff9a48);
    });
    b.loose(() => {
      b.beam([2.6, 1.6, -21], [6.8, 1.6, -21.4], 0.04, 0.04, P.oak);
      for (const [x, z] of [[2.6, -21], [6.8, -21.4]]) b.cyl(0.05, 1.7, P.oak, { at: [x, 0, z], segs: 5 });
      b.box(1.5, 1.0, 0.03, P.saffron, { at: [4.0, 0.6, -21.13], rotY: 0.095 });
      b.box(1.2, 0.8, 0.03, mix(P.saffron, P.kiln, 0.35), { at: [5.6, 0.8, -21.28], rotY: 0.095 });
    });

    grove(b, [0, 1, 2, 3]);
    b.tree(7, { at: [-12, 0, -21] });
    b.tree(6.4, { at: [13, 0, -12.5] });
    b.tree(7.4, { at: [3, 0, -26] });
    for (const [x, z] of [[-7, -13], [6.6, -9.4], [7.8, -16.6], [-2.6, -20]]) b.collider(3.2, 3.2, { at: [x, 0, z] });
  },
};
