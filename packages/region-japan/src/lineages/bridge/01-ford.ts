import { P, tint, mix, type BuildingDef } from '@ah/kit';
import { BANK, BED, FOOT, WATER, boat, natural, person, reeds, side, type ZY } from './shared';

export const ford: BuildingDef = {
  id: 'ford',
  name: 'Ford',
  style: 'Yayoi and Kofun',
  date: 'c. 300 BC',
  summary:
    'The path between the villages of the plain comes down to the river where it spreads thin over gravel, and people wade. ' +
    'A line of flat stones keeps loads dry on the near side; on the far side, where the stream has cut its deepest channel, somebody has laid a tree trunk from a boulder to the bank. ' +
    'Nothing here was designed, and every flood moves it. It is shown because the crossing came first: the road, the market and in the end the town stand where they do because the river could be walked at this point. ' +
    'No such ford has been excavated here, so the scene is a reconstruction; stakes and wattle from fish weirs of the period are known from wet sites elsewhere in Japan.',
  materials: ['river gravel', 'flat boulders', 'an unworked tree trunk', 'stakes and woven bamboo'],
  modelledOn: 'Generic; a reconstruction, not a known site',
  lookFor: [
    { label: 'Ford', note: 'A bar of gravel lies across the bed, so that the water over it is knee deep in a dry season.', at: [-1.2, -0.8, -3.6] },
    { label: 'Stepping stones', note: 'Large flat stones a stride apart, set where the current would otherwise wet a load of rice.', at: [2.0, -0.5, 4.2] },
    { label: 'Log bridge', note: 'One trunk across the deep part, the simplest beam bridge there is.', at: [2.0, 0.5, -6.6] },
    { label: 'Worn bank', note: 'The bank is broken down into a ramp by feet alone.', at: [-0.2, 0.4, 10.2] },
    { label: 'Fish weir (yana)', note: 'Two rows of stakes woven with bamboo lead fish going downstream into a basket at the point.', at: [-6.4, -0.3, -0.4] },
  ],
  influences: ['wet-rice'],
  build(b) {
    b.noCollide();
    const gravel = mix(P.gravel, P.sand, 0.2);
    const mud = mix(P.earth, P.soil, 0.25);

    // the worn ramps in both banks, and the path beyond them
    for (const s of [-1, 1]) {
      const ramp: ZY[] = [[s * 11.6, 0.03], [s * 9.3, 0.05], [s * 8.1, -0.08], [s * 6.0, WATER - 0.12], [s * 6.0, FOOT], [s * 9.4, FOOT], [s * 11.6, -0.5]];
      side(b, s > 0 ? ramp : ramp.reverse(), 4.4, mix(gravel, mud, 0.6), 0.2);
      side(b, s > 0 ? ramp : ramp.reverse(), 2.0, mix(gravel, mud, 0.25), 0.1);
      b.box(1.7, 0.05, 8.2, mud, { at: [0, 0, s * 15.6], jitter: false });
      for (const x of [-7.0, -5.0, 4.6, 6.8]) reeds(b, x, s * (BANK + 0.9));
      for (const x of [-3.4, 3.4]) b.blob(b.range(0.35, 0.55), P.fukiishi, { at: [x, natural(8.6) + 0.5, s * 8.5], stretch: [1.3, 0.7, 1], detail: 0 });
    }

    // the gravel bar, just under water, with a dry shoal upstream
    side(b, [[-6.2, FOOT], [6.2, FOOT], [6.2, WATER - 0.12], [2, WATER - 0.05], [-3, WATER - 0.05], [-6.2, WATER - 0.35]], 6.6, tint(gravel, -0.05), 0.4);
    b.blob(1.9, gravel, { at: [4.6, WATER - 0.1, -0.6], stretch: [1.3, 0.16, 1.5] });
    b.blob(1.2, tint(gravel, 0.04), { at: [-2.4, WATER - 0.08, 2.2], stretch: [0.9, 0.12, 1.3] });
    for (let i = 0; i < 16; i++) {
      b.blob(b.range(0.14, 0.3), b.pick([P.fukiishi, P.ishigaki, P.ishigakiMoss]), { at: [b.range(-2.8, 5.6), WATER - 0.02, b.range(-5.6, 5.8)], stretch: [1.3, 0.55, 1], detail: 0 });
    }
    // ripples where the water runs thin over the bar
    for (let i = 0; i < 9; i++) b.box(b.range(1.0, 2.0), 0.02, b.range(0.1, 0.2), mix(P.water, P.white, 0.55), { at: [-3.4 + b.range(-0.7, 0.5), WATER + 0.02, -5 + i * 1.25], rotY: b.range(-0.25, 0.25) });

    // the stepping stones, from the south bank to the great boulder that carries the log
    const x0 = 2.0;
    for (let z = 8.4; z > -1.4; z -= 1.05) {
      const r = b.range(0.42, 0.55);
      const x = x0 + b.range(-0.16, 0.16);
      b.cyl(r, WATER + 0.3 - BED + 0.1, b.pick([P.ishigaki, P.fukiishi, tint(P.ishigaki, -0.06)]), { at: [x, BED - 0.1, z], rTop: r * 0.88, segs: 7, rotY: b.rand() * 3 });
      b.deck(0.9, 0.95, WATER + 0.3, { at: [x, 0, z] });
    }
    b.solid(() => { b.cyl(1.25, 1.62, P.ishigaki, { at: [x0, BED - 0.1, -2.3], rTop: 0.95, segs: 7 }); });
    b.deck(1.7, 1.7, -0.88, { at: [x0, 0, -2.3] });
    // the log: one trunk from the boulder to the bank, its root end on the land
    const bark = mix(P.bark, P.sugiBoard, 0.3);
    b.beam([x0, -0.68, -2.0], [x0 + 0.1, 0.2, -11.0], 0.36, 0.36, bark);
    b.beam([x0, -0.5, -2.05], [x0 + 0.1, 0.38, -11.0], 0.26, 0.03, tint(P.hinokiAged, 0.02));
    b.blob(0.42, tint(bark, -0.05), { at: [x0 + 0.1, 0.16, -11.2], stretch: [1.2, 0.9, 0.7], detail: 0 });
    for (let i = 0; i < 8; i++) {
      const u = (i + 0.5) / 8;
      b.deck(0.6, 1.15, -0.48 + 0.88 * u, { at: [x0, 0, -2.0 - 9 * u] });
    }

    // the fish weir: a V of stakes and wattle pointing downstream, with a basket at the point
    const tip: [number, number] = [-7.2, -0.4];
    for (const [zx, z] of [[-3.7, -4.8], [-3.7, 4.0]]) {
      const n = 9;
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const h = b.range(1.55, 1.85);
        b.cyl(0.05, h, P.bark, { at: [zx + (tip[0] - zx) * u, BED, z + (tip[1] - z) * u], segs: 4 });
      }
      b.beam([zx, WATER - 0.05, z], [tip[0], WATER - 0.05, tip[1]], 0.07, 0.42, mix(P.reed, P.sugiBoard, 0.4));
    }
    b.loose(() => { b.log(0.26, 0.75, P.rushMat, { at: [-7.35, WATER - 0.22, -0.4], segs: 7 }); });

    // a woman with a carrying pole on the stones, a man wading with a sheaf on his back
    person(b, [x0, WATER + 0.3, 5.25], Math.PI, mix(P.barkSheet, P.shikkuiAged, 0.45), { pole: true });
    person(b, [-0.8, WATER - 0.35, 0.6], 0, mix(P.barkSheet, P.rushMat, 0.4));
    b.loose(() => { b.log(0.24, 0.9, P.kayaThatch, { at: [-0.8, WATER + 0.55, 0.28], segs: 7 }); });
    // a dugout drawn up on the south bank
    b.group({ at: [-5.4, 0.22, 13.2], rotY: 1.2 }, () => boat(b, [0, 0, 0], 0, 5.2, 0.85, mix(P.bark, P.sugiBoard, 0.4)));

    // alders and willows on the wet ground
    b.tree(7.5, { at: [-5.6, 0, 17.2], color: mix(P.leaf, P.leafDark, 0.4) });
    b.tree(6.2, { at: [5.8, 0, 15.4], color: mix(P.leaf, P.reed, 0.25) });
    b.tree(8.0, { at: [5.2, 0, -16.4], color: mix(P.leaf, P.leafDark, 0.5) });
    b.tree(5.4, { at: [-5.8, 0, -14.4], color: mix(P.leaf, P.reed, 0.2) });
    b.tree(1.8, { kind: 'bush', at: [-4.0, 0, -17.8] });
  },
};
