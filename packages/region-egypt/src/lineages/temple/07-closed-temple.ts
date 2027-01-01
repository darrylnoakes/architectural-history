import { P, datePalm, donkey, tint, type BuildingDef } from '@ah/kit';
import { Tri, Village, basilica, enclosure, firstBirthHouse, greatTemple, hash, romanBirthHouse, sacredLake, stoneGate } from './shared';

export const closedTemple: BuildingDef = {
  id: 'closed-temple',
  name: 'Closed temple and its church',
  style: 'Late antique',
  date: 'c. 400',
  summary:
    'The temple has shut. Most had been fading for a century or more, as the emperors stopped paying for them and fewer priests were trained. ' +
    'In 391 the emperor Theodosius forbade sacrifice and visits to temples in a letter to his officials in Egypt, and in 392 in a law for the whole empire. The last dated hieroglyphs were cut at Philae on 24 August 394. ' +
    'The building was too solid to pull down, and nobody needed to. The town takes its yard: a small church goes up in the forecourt, built of temple stone, and mud-brick houses lean on the old walls.',
  materials: ['sandstone, now unrepaired', 'reused limestone and sandstone blocks', 'timber and mud roofs', 'mud brick'],
  modelledOn:
    'Dendera, where the ruins of a basilica of the fifth century stand between the two birth houses, built of blocks from older buildings of the sanctuary, the birth houses among them. It is larger than this one, is entered by side doors, and lies on the other side of the way; here it has been moved to find room.',
  revisions: [
    {
      year: 750,
      note: 'The church has lost its roof. Its walls and columns stand open, and families keep animals inside. No record says when or why it was given up; the year is a guess.',
    },
  ],
  lookFor: [
    { label: 'Church in the forecourt', note: 'A basilica: a tall nave between two lower aisles, lit from above. Its door faces west and its altar is at the east end. The walls and roof are partly guesswork.', at: [-7.2, 4.6, 22.6] },
    { label: 'Hacked reliefs', note: 'On the lower walls faces and limbs were cut away with chisels, as at Dendera and Edfu. Christians are usually held responsible; the work is hardly ever dated. The upper scenes, out of reach, were left.', at: [-13.0, 3.0, 5] },
    { label: 'Empty bases', note: 'The statues that stood here are gone. Metal and marble were worth taking; the blocks beneath were not.', at: [4.6, 1.3, 17.4] },
    { label: 'Houses against the wall', note: 'Mud-brick rooms use the temple as their back wall. Every rebuilding leaves rubble, and the ground begins to rise.', at: [-14.6, 3.0, -8] },
    { label: 'Sand in the doorways', note: 'With nobody to sweep them, passages fill with blown sand and refuse.', at: [0, 1.2, 14] },
  ],
  build(b) {
    const V = new Village(b), a = Math.PI / 2, mud = P.mudPlasterNile, pale = P.mudBrickPale;
    enclosure(b, 'closed');
    sacredLake(b, 'closed');
    firstBirthHouse(b, 'closed');
    romanBirthHouse(b, 'closed');
    greatTemple(b, 'closed', { pronaos: true });
    stoneGate(b, 'closed', true);
    basilica(b, 'closed', !b.since(750));
    b.box(4, 0.08, 21, P.silsilaSandstone, { at: [0, 0, 24.3] });
    b.sym((s) => { b.box(1.9, 1.1, 2.6, P.silsilaSandstone, { at: [s * 4.6, 0, 17.4] }); b.collider(1.9, 2.6, { at: [s * 4.6, 0, 17.4] }); });
    // one leaf of the gate lies where it fell
    b.box(1.5, 0.14, 6.4, P.cedarMast, { at: [2.6, 0.02, 31], rotY: 0.5 });
    b.box(1.3, 0.8, 1.0, P.silsilaSandstone, { at: [5.8, -0.05, 14.7], rotY: 0.6 });
    b.box(1.0, 0.7, 1.6, tint(P.silsilaSandstone, 0.03), { at: [7.6, -0.05, 15.2], rotY: -0.3 });
    // ---- sand and refuse: banks against the walls and in the doorways
    const S = new Tri();
    const bank = (x0: number, z0: number, x1: number, z1: number, h: number, out: [number, number], n: number, sd: number) => {
      for (let i = 0; i < n; i++) {
        const p = (k: number) => { const t = k / n; return { x: x0 + (x1 - x0) * t, z: z0 + (z1 - z0) * t, h: h * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) * (0.7 + 0.5 * hash(k, sd)) }; };
        const q = p(i), r = p(i + 1);
        S.quad([q.x + out[0] * q.h * 2.2, 0, q.z + out[1] * q.h * 2.2], [r.x + out[0] * r.h * 2.2, 0, r.z + out[1] * r.h * 2.2], [r.x, r.h, r.z], [q.x, q.h, q.z]);
      }
    };
    bank(12, -1, 12, -36, 1.8, [1, 0], 9, 1);
    bank(11, -37, -11, -37, 1.7, [0, -1], 6, 2);
    bank(-2.3, 12.6, 2.3, 12.6, 1.5, [0, 1], 4, 3);
    bank(2.4, 12, -2.4, 12, 1.5, [0, -1], 4, 4);
    bank(13, 12.8, 13, 0.4, 1.5, [1, 0], 4, 5);
    bank(-28.9, 12, -28.9, -12, 1.9, [1, 0], 6, 6);
    bank(28.9, 34, 28.9, 10, 1.4, [-1, 0], 5, 7);
    b.solid(() => S.put(b, P.desertSand));
    // ---- houses against the temple and in the old priests' yard
    V.room(-14.6, 0, -4, 5.4, 4.6, 2.7, -a, mud, { win: 1 }).room(-14.7, 0, -9.6, 5, 4.8, 2.5, -a, pale, { win: 1 }).room(-14.6, 0, -15, 5, 4.6, 5.2, -a, mud, { win: 2 }).room(-14.8, 0, -28, 6, 5, 2.6, -a, pale, { win: 2 });
    V.room(-25.4, 0, -33, 6, 6, 5.4, a, mud, { win: 2 }).room(-25.4, 0, -26.4, 6, 6, 2.8, a, pale, { win: 2 }).room(-25.2, 0, -18, 7, 6, 2.8, a, mud, { win: 2 }).room(-25.4, 0, -9, 5, 6, 2.6, a, pale, { ruin: true });
    V.room(20, 0, 7.6, 6, 4.6, 2.6, Math.PI, mud, { win: 1 }).room(18.8, 0, -4, 6.4, 5, 2.7, Math.PI, pale, { win: 1 });
    V.wall(-22, -14.2, -28, -14.2, 0, 1.5, pale).wall(-17.8, -20.4, -17.8, -24, 0, 1.4, pale);
    V.oven(-19.4, 0, -21.8, 0).oven(-19.6, 0, -6.4, a).stack(-20.4, 0, -11.8).stack(16, 0, 3.4);
    V.put();
    b.collider(5, 14.4, { at: [-14.6, 0, -9.5] }).collider(5, 6, { at: [-14.8, 0, -28] }).collider(6, 28, { at: [-25.4, 0, -22] }).collider(6, 4.6, { at: [20, 0, 7.6] }).collider(6.4, 5, { at: [18.8, 0, -4] });
    donkey(b, [-20.6, 0, -3.4], 0.7, { panniers: true });
    datePalm(b, 9.5, [-20, 0, 12], { seed: 3 });
    datePalm(b, 9, [24.5, 0, -7], { seed: 11 });
    // ---- night: a lamp at the church door, an oven
    b.loose(() => b.box(0.24, 0.3, 0.24, P.reliefYellow, { at: [-6.9, 2.3, 24.2], glow: true, jitter: false }));
    b.light([-5.6, 0.1, 23], 3.8, 0xffb066);
    b.light([-19.4, 0.1, -20.6], 2.6, 0xff9a50);
  },
};
