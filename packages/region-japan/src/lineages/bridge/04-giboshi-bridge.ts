import { P, tint, mix, pine, stoneLantern, type BuildingDef } from '@ah/kit';
import { END, FOOT, WATER, approach, band, boat, giboshi, horse, hump, level, levelDecks, person, plankJoints, railing, reeds, steps, strokes } from './shared';

export const giboshiBridge: BuildingDef = {
  id: 'giboshi-bridge',
  name: 'Railed highway bridge',
  style: 'Edo',
  date: 'c. 1610',
  summary:
    'The castle town is laid out on the highway, and the highway needs a bridge fit for lords and their trains. A gently arched deck of thick planks runs on rows of three posts, between stone-faced abutments, with a railing on both sides whose main posts wear bronze finials in the form of an onion flower (giboshi, 擬宝珠). ' +
    'The pattern in Omi was the bridge at Seta as Oda Nobunaga had it rebuilt in 1575: his chronicle gives it as 180 ken by 4 (about 324 by 7.2 m), with railings on both sides. ' +
    'Timber in water does not last. Seta was renewed eighteen times in the century before 1894; the posts and planks were new each time, while finials were put back, and some there today carry dates of the Edo and Meiji periods. ' +
    'It became one of the Eight Views of Omi, painted and printed at sunset. This river is far narrower.',
  materials: ['heavy timber posts and beams', 'thick planks', 'cast bronze finials', 'fitted stone abutments'],
  modelledOn: 'The Seta bridge, Otsu, as rebuilt in 1575 and as shown in Hiroshige’s Eight Views of Omi, at about a tenth of its length',
  lookFor: [
    { label: 'Bronze finials (giboshi)', note: 'Each main post is capped with a cast finial, which keeps rain out of the end grain. Dates and makers’ names were cut into the collar.', at: [2.6, 3.35, 1.7] },
    { label: 'Arched deck', note: 'The slight arch sheds rain and lets boats pass under the middle; it is shaped by the heights of the posts, and is not an arch in the way a stone bridge is.', at: [0, 1.8, 0.2] },
    { label: 'Rows of three posts', note: 'The outer posts lean in a little, and horizontal ties are driven through all three and wedged.', at: [2.75, -0.1, -1.7] },
    { label: 'Stone-faced abutment', note: 'Stones with their faces and edges knocked flat, as in the castle walls of the same years, hold back the earth of the approach.', at: [-3.6, -0.1, 8.0] },
    { label: 'Notice board (kosatsu)', note: 'The laws of the shogunate and the domain, written on boards under a small roof where everyone had to pass.', at: [-5.6, 3.1, 14.6] },
    { label: 'Bridge shrine', note: 'A small shrine for the safety of the bridge. At Seta one stands by the east end, for a dragon god of the water and the hero who killed a giant centipede for it.', at: [5.7, 2.4, 14.9] },
  ],
  influences: ['castle-town'],
  revisions: [
    { year: 1895, note: 'Rebuilt in timber once more in 1895, with thicker posts and a level deck for carts and rickshaws. The old finials were put back on the new posts.' },
  ],
  build(b) {
    b.noCollide();
    const late = b.since(1895);
    const FL = 8.8;
    const f = late ? level(1.35, FL) : hump(1.65);
    const W = 5.5;
    if (late) levelDecks(b, W - 0.5, 1.35, FL);
    else b.deck(W - 0.5, 2 * END, 1.65, { yEnds: 0 });
    const timber = late ? mix(P.hinokiAged, P.sugiBoard, 0.15) : mix(P.hinokiAged, P.sugiBoard, 0.5);
    const dark = tint(timber, -0.1);
    const bronze = mix(P.bronze, P.copperGreen, 0.35);
    const T = 0.13;
    const BD = 0.36;
    const under = (z: number) => f(z) - T - BD;
    const Z0 = 7.9;

    for (const s of [-1, 1] as const) {
      approach(b, s, (z) => f(z) - 0.03, { w: W + 0.7, z0: Z0, batter: 0.2, color: P.ishigaki, top: mix(P.gravel, P.earth, 0.45), stones: 0.72, joint: tint(P.ishigaki, -0.15) });
    }

    // four rows of three posts, tied twice below and carrying a cross beam
    const rows = [-5.1, -1.7, 1.7, 5.1];
    const r = late ? 0.26 : 0.19;
    for (const z of rows) {
      const top = under(z) - 0.34;
      b.cyl(r, top - FOOT, timber, { at: [0, FOOT, z], segs: 8, jitter: false });
      b.sym((k) => b.beam([k * 2.75, FOOT, z], [k * 2.3, top + 0.05, z], r * 1.8, r * 1.8, timber, { jitter: false }));
      b.box(W + 0.9, 0.34, 0.4, dark, { at: [0, top, z] });
      for (const y of late ? [-0.75, 0.0] : [-0.45]) {
        b.box(6.3, 0.24, 0.13, dark, { at: [0, y, z] });
        b.sym((k) => b.box(0.12, 0.34, 0.24, timber, { at: [k * 2.98, y - 0.05, z] }));
      }
      if (late) b.sym((k) => b.beam([k * 2.6, -0.6, z + 0.2], [0, top, z + 0.2], 0.12, 0.2, dark));
    }

    // five beams bent to the line of the deck, the planks across them, and the edge boards
    for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) band(b, x, 0.3, -Z0 - 0.4, Z0 + 0.4, under, (z) => f(z) - T, tint(timber, x % 2.4 ? -0.05 : 0), 12, false);
    const ZD = 9.4;
    band(b, 0, W + 0.36, -ZD, ZD, (z) => f(z) - T, f, tint(timber, 0.05), 24);
    plankJoints(b, f, W + 0.3, -ZD + 0.2, ZD - 0.2, 0.36, tint(dark, -0.1));

    // the railing
    const posts = steps(7, -11.9, 11.9);
    b.sym((k) => railing(b, {
      x: k * (W / 2 - 0.12), f, posts, color: timber, h: 0.95, r: 0.14, postH: 1.12, mids: 1, down: 0.55,
      rails: [[0.84, 0.13, 0.15], [0.5, 0.07, 0.11], [0.06, 0.14, 0.17]],
      finial: (at, q) => giboshi(b, at, q, bronze),
    }));

    // ---------------------------------------------------------------- the south end
    // the notice board on its stone footing, behind a low fence
    b.group({ at: [-5.7, 0, 14.6], rotY: Math.PI / 2 - 0.25 }, () => {
      b.box(3.2, 0.45, 1.5, P.ishigaki);
      b.box(3.0, 0.03, 1.3, P.rakedGravel, { at: [0, 0.45, 0] });
      b.sym((k) => b.box(0.14, 2.5, 0.14, timber, { at: [k * 1.15, 0.45, 0] }));
      b.box(2.5, 0.1, 0.1, timber, { at: [0, 1.2, 0] });
      for (const [x, y, w, h] of [[-0.55, 1.95, 0.95, 0.55], [0.55, 1.95, 0.95, 0.55], [0, 1.36, 1.5, 0.5]]) {
        b.panel(w, h, P.hinoki, { at: [x, y, 0.06], facing: '+z', depth: 0.05 });
        strokes(b, [x, y + 0.06, 0.12], '+z', w - 0.16, h - 0.14, Math.round(w * 9));
      }
      b.gable(2.7, 0.9, 0.42, P.sugiBoard, { at: [0, 2.8, 0], overhang: 0.2, thick: 0.07, wall: timber });
      b.box(3.2, 0.1, 0.14, P.sugiBoard, { at: [0, 3.24, 0] });
      for (const x of steps(6, -1.5, 1.5)) b.box(0.06, 0.55, 0.06, timber, { at: [x, 0.45, 0.68] });
      b.box(3.1, 0.06, 0.05, timber, { at: [0, 0.82, 0.68] });
    });
    // the bridge's little shrine, bark-roofed, with a plain torii before it
    b.group({ at: [5.75, 0, 14.9], rotY: -Math.PI / 2 }, () => {
      b.box(2.4, 0.5, 2.0, P.ishigaki, { at: [0, 0, -0.4] });
      b.box(1.25, 0.12, 1.2, P.hinokiAged, { at: [0, 0.72, -0.5] });
      b.sym((k) => { for (const z of [-0.95, -0.05]) b.box(0.1, 0.3, 0.1, P.hinokiAged, { at: [k * 0.5, 0.45, z] }); });
      b.box(1.0, 0.95, 0.85, P.hinokiAged, { at: [0, 0.84, -0.6] });
      b.panel(0.6, 0.72, P.sugiBoard, { at: [0, 0.9, -0.175], facing: '+z', depth: 0.03 });
      b.box(0.02, 0.72, 0.03, P.black, { at: [0, 0.9, -0.13] });
      b.sym((k) => b.box(0.08, 0.95, 0.08, P.hinokiAged, { at: [k * 0.45, 0.84, 0.1] }));
      b.curvedRoof(1.1, 0.95, 0.62, P.hiwada, { at: [0, 1.79, -0.6], form: 'xuanshan', overhang: 0.32, front: 0.5, verge: 0.25, sag: 0.25, upturn: 0, edge: 0.1, segs: 3, ridgeEnds: 'none', ridgeH: 0.12, ridgeW: 0.16, hips: false, wall: P.hinokiAged });
      b.torii(1.35, 1.75, P.hinokiAged, { at: [0, 0, 1.15], style: 'shinmei' });
    });
    stoneLantern(b, 'kasuga', [4.1, 0, 12.4], { h: 2.2, lit: true });
    pine(b, 6.2, [-6.0, 0, -14.2], { seed: 4, rotY: 1.2 });
    pine(b, 4.4, [-6.2, 0, 18.3], { seed: 7, rotY: 0.4 });
    // a willow on the north bank
    b.group({ at: [5.8, 0, -13.8] }, () => {
      b.cyl(0.24, 3.2, P.bark, { rTop: 0.16, segs: 6 });
      const leaf = mix(P.leaf, P.reed, 0.25);
      b.blob(1.7, leaf, { at: [0, 4.3, 0], stretch: [1, 0.65, 1] });
      for (let i = 0; i < 11; i++) b.blob(0.62, tint(leaf, b.range(-0.04, 0.04)), { at: [Math.sin(i * 0.571) * 1.42, 3.3 - (i % 3) * 0.2, Math.cos(i * 0.571) * 1.42], stretch: [0.75, 2.3, 0.75], detail: 0 });
    });

    // ---------------------------------------------------------------- traffic
    if (late) {
      // a loaded two-wheeled cart
      b.loose(() => {
        b.group({ at: [1.2, f(0), -1.6], rotY: 0 }, () => {
          b.sym((k) => b.log(0.55, 0.09, P.oakDark, { at: [k * 0.62, 0, 0], segs: 12 }));
          b.box(1.0, 0.09, 3.0, P.sugiBoard, { at: [0, 0.62, 0.2] });
          for (const [x, z] of [[-0.25, -0.7], [0.27, -0.6], [0, 0.35]]) b.log(0.27, 0.95, P.kayaThatch, { at: [x, 0.7, z], axis: 'z', segs: 7 });
        });
      });
      person(b, [1.2, f(0), 0.55], 0, P.norenIndigo, { hat: P.kayaThatch });
    } else {
      horse(b, [1.2, f(-1.2), -1.2], 0, mix(P.bark, P.keyaki, 0.35), P.rushMat);
      person(b, [1.15, f(0.8), 0.8], 0, P.norenIndigo, { hat: P.kayaThatch });
    }
    person(b, [-1.3, f(4.6), 4.6], Math.PI, P.norenBrown, { pole: true, hat: P.kayaThatch });
    person(b, [-1.2, f(-5.5), -5.5], Math.PI, P.bengara, { hat: P.kayaThatch });
    // a lake boat going down under the middle span with reeds, another moored
    boat(b, [-2.8, WATER, 0], -Math.PI / 2, 7.0, 1.6, mix(P.sugiBoard, P.hinokiAged, 0.4));
    b.loose(() => { b.log(0.34, 2.2, P.reed, { at: [-2.2, WATER + 0.25, 0], segs: 7 }); });
    person(b, [-4.9, WATER + 0.12, 0.1], -Math.PI / 2, P.norenIndigo, { hat: P.kayaThatch });
    b.loose(() => { b.beam([-5.2, 1.6, 0.5], [-4.3, FOOT, 0.7], 0.05, 0.05, P.bamboo); });
    for (const [x, z] of [[-6.9, 9.0], [6.9, 8.9], [-7.0, -8.9], [6.6, -9.0]]) reeds(b, x, z);
  },
};
