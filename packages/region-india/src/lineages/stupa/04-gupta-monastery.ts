import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { COURT, DOME, DOME_TOP, DOME_Y, FLOOR, SZ, TERR_H, T1, T2, Tri, V, VOTIVES, VZ, bathingTank, garlands, grove, hash, kushanStupa, precinctWall, stoneRailing, vihara, votive } from './shared';

export const guptaMonastery: BuildingDef = {
  id: 'gupta-monastery',
  name: 'Monastery in the pilgrims’ time',
  style: 'Gupta',
  date: 'c. AD 440',
  summary:
    'The same stupa and the same square of cells three centuries on. The stupa has a new skin of white stucco with painted bands, the cells have been rebuilt with old bricks, the shrine has gained a porch of carved stone, and there is a pillared hall for preaching. ' +
    'Faxian, a monk who had walked from China, came soon after 400 and counted twenty monasteries on the two banks of the river, with about three thousand monks. He says that kings and householders gave them fields, houses and gardens. ' +
    'Mathura’s sculptors were at their best: the great standing Buddha given by the monk Yashadinna, now in the town’s museum, is of these years (one like it is dated 434).',
  materials: ['reused Kushan bricks', 'white lime stucco', 'red spotted sandstone', 'timber and beaten earth, for the roofs'],
  modelledOn:
    'Not one particular site. The counts of monasteries and monks are those of Faxian and Xuanzang. The porch follows small Gupta stone shrines such as Temple 17 at Sanchi, and the stucco facing brick stupas of the period elsewhere in the north.',
  revisions: [
    {
      year: 640,
      note:
        'The Chinese pilgrim Xuanzang, here about 635, still counted some twenty monasteries but only about two thousand monks, and five temples of the gods, with followers of many kinds. Half the doors in this court are now walled up, a wall has been patched, and grass grows on the roof.',
    },
  ],
  lookFor: [
    { label: 'Stone porch', note: 'Four carved pillars and a flat roof of slabs, like the porch of a small temple. The monastery’s chief image stood in the shrine behind it; only a plain seat is shown.', at: [0, FLOOR + 3.5, VZ - COURT + 3.0] },
    { label: 'Stucco facing', note: 'Fine lime plaster over the old brick, moulded and painted. A stupa was renewed by adding to it, never by taking it down.', at: [T1.r * 0.72, TERR_H + 2.3, SZ + T1.r * 0.72] },
    { label: 'Preaching hall', note: 'An open hall of timber posts on a brick base, where a monk recites and the townspeople sit and listen.', at: [-17.9, 3.7, -18] },
    { label: 'The old railing', note: 'By now five hundred years old. Its posts and gateways have outlived two versions of the stupa they were made for.', at: [-11.4, 1.6, SZ + 11.4] },
    { label: 'Rebuilt cells', note: 'The walls stand on the old lines, in bricks taken from older buildings, many of them broken.', at: [V / 2 + 0.2, 2.2, VZ + 3] },
  ],
  influences: ['buddha-image'],
  build(b) {
    const stone = mix(P.mathuraSpotted, P.sikriRedDark, 0.18);
    const late = b.since(640);
    const stucco = late ? mix(P.limewashOld, P.gobarPlaster, 0.25) : P.chunam;
    stoneRailing(b, stone, P.sandstone);
    kushanStupa(b, { body: stucco, trim: late ? mix(stucco, P.buffSandstone, 0.4) : P.buffSandstone, niche: mix(P.sikriRed, stucco, 0.3), stone, terrace: late ? mix(P.limewashOld, P.kushanBrick, 0.4) : P.limewash });
    const brick = mix(P.kushanBrick, P.lakhauri, 0.5);
    vihara(b, {
      brick: tint(brick, 0.03), plaster: late ? mix(P.limewashOld, P.mudWall, 0.3) : P.limewash, roof: late ? mix(P.gobarPlaster, P.grassDry, 0.35) : P.gobarPlaster, stone,
      shut: late ? (k, i) => (k * 5 + i * 3) % 4 < 2 : undefined, shutColor: tint(P.kushanBrick, -0.04),
    });
    bathingTank(b, mix(P.kushanBrick, P.sandstone, 0.35), late ? P.algaeGreen : P.water);
    for (const [x, z, r] of VOTIVES) votive(b, x, z, r, late ? mix(P.limewashOld, P.kushanBrick, 0.5) : P.limewash, stone);
    precinctWall(b, tint(brick, -0.02));
    grove(b, [0, 1, 2, 3]);

    // painted bands and a stucco frieze of garlands: the new skin
    b.group({ at: [0, 0, SZ] }, () => {
      const band = late ? mix(P.sindoor, stucco, 0.6) : mix(P.sindoor, stucco, 0.25);
      b.lathe([[T1.r + 0.32, TERR_H + T1.h - 0.26], [T1.r + 0.32, TERR_H + T1.h - 0.06]], band, { segs: 26 });
      b.lathe([[T2.r + 0.32, TERR_H + T1.h + T2.h - 0.26], [T2.r + 0.32, TERR_H + T1.h + T2.h - 0.06]], band, { segs: 26 });
      garlands(b, DOME - 0.16, DOME_Y + 1.9, 12, 0.6, 0.3, late ? tint(stucco, -0.06) : P.buffSandstone);
      // a small railed shrine for lamps at the stair's head
      b.box(1.5, 1.0, 0.8, stone, { at: [0, TERR_H, T1.r + 0.9] });
      b.box(0.24, 0.14, 0.24, P.windowLit, { at: [0, TERR_H + 1.0, T1.r + 0.9], jitter: false });
      b.light([0, TERR_H + 0.02, T1.r + 1.4], 2.6, 0xffa850);
    });

    // ---- the stone porch of the shrine, standing in the court
    const pz = VZ - COURT + 1.5;
    b.box(5.4, FLOOR, 3.0, stone, { at: [0, 0, pz] });
    b.bracketPillar(0.38, 2.75, tint(stone, 0.05), { at: [0, FLOOR, 0], xs: [-2.1, -0.85, 0.85, 2.1], zs: [pz + 1.05], section: 'mixed', capH: 0.5, arms: 'x', reach: 0.55, low: true });
    b.box(5.2, 0.32, 0.5, tint(stone, 0.02), { at: [0, FLOOR + 2.75, pz + 1.05] });
    b.box(5.7, 0.3, 4.6, tint(stone, 0.06), { at: [0, FLOOR + 3.07, pz - 0.65] });
    b.stairs(1.9, FLOOR, 0.8, 3, stone, { at: [0, 0, pz + 1.9] });

    // ---- the preaching hall on the other side from the tank, open to the monastery and with a raised seat
    b.group({ at: [-22.1, 0, -18], rotY: Math.PI / 2 }, () => {
      const W = 15, D = 9.6;
      b.terrace(W, D, 0.6, brick, { stairs: [{ side: '+z', w: 3 }], top: P.gobarPlaster });
      b.box(W - 1.2, 3.0, 0.6, P.limewash, { at: [0, 0.6, -D / 2 + 0.7] });
      b.pillars([-6.6, -3.3, 0, 3.3, 6.6], [0.4, 4.0], 0.17, 3.0, P.oakDark, { at: [0, 0.6, 0], base: null, segs: 6 });
      for (const z of [0.4, 4.0]) b.box(W - 1.2, 0.26, 0.26, P.oakDark, { at: [0, 3.6, z] });
      // a tiled roof on a timber frame, as town halls of the time are carved
      b.gable(W - 1, D - 1.4, 2.0, P.khaprail, { at: [0, 3.86, -0.1], overhang: 0.75, wall: P.oakDark, thick: 0.18 });
      b.box(1.8, 0.8, 1.2, stone, { at: [0, 0.6, -3.1] });
      b.loose(() => b.sym((s) => b.box(0.7, 0.05, 5.4, P.rushMat, { at: [s * 2.6, 0.62, 1.2] })));
      b.collider(W, 1, { at: [-22.1 - D / 2 + 0.7, 0, -18], rotY: Math.PI / 2 });
    });
    b.box(3.4, 0.06, 4.0, P.sandstone, { at: [0, 0, -2.6] });

    // ---- about 640: a patched corner, grass on the roofs and in the joints
    if (late) {
      const G = new Tri(), Q = new Tri();
      for (let i = 0; i < 16; i++) {
        const k = i % 3 === 0 ? 0 : 2, x = -11 + hash(i, 3) * 22;
        if (Math.abs(x) < 4) continue;
        const z = VZ + (k ? -1 : 1) * (V / 2 - 1.4 - hash(i, 7) * 2), y = FLOOR + 3.7, r = 0.35;
        G.tri([x - r, y, z], [x + r, y, z], [x + 0.1, y + 0.6, z + 0.1]);
        G.tri([x, y, z - r], [x, y, z + r], [x - 0.1, y + 0.55, z]);
      }
      for (let i = 0; i < 9; i++) Q.box(V / 2 - 0.02, V / 2 + 0.07, 0.6 + i * 0.3, 0.86 + i * 0.3, VZ + 7.4 - (i % 2) * 0.5 - i * 0.1, VZ + 11.6 + (i % 3) * 0.3);
      G.put(b, P.grassDry, { jitter: false });
      Q.put(b, tint(P.mudWall, 0.04), { jitter: false });
      b.blob(1.0, P.leafDark, { at: [3.4, DOME_TOP - 1.4, SZ + 3.4], detail: 0, stretch: [1.3, 0.6, 1.2], jitter: false });
    }
  },
};
