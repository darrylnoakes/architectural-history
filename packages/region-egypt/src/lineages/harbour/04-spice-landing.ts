import { P, buffalo, camel, datePalm, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { FOOT, UP, WATER, awning, crop, donkeys, farPalms, gyassa, hull, jars, lateenSail, path, person, plank, reeds, ripple, rope, sacks, shore, steering } from './shared';

const silt = mix(P.nileMud, P.desertSand, 0.36);
const N = 10;
const ZT = -57.2;
const ZB = -47.7;
/** Top of step i of the landing, counted from the bank: not below the ground until it is past the river's edge. */
const top = (i: number) => (i < 3 ? 0.45 - i * 0.2 : 0.05 - (i - 2) * 0.3);

/** The customs clerk's office: a square room of brick with a dome, open in front under a pointed arch. */
function kiosk(b: Builder, x: number, z: number): void {
  b.group({ at: [x, 0, z] }, () => {
    b.box(4.6, 0.36, 4.6, tint(P.cairoLimestone, -0.04));
    b.mudDome(3.7, 3.0, P.stuccoIvory, { at: [0, 0.36, 0], profile: 'pointed', opening: { sides: ['+z', '+x'], shape: 'pointed', w: 1.5, h: 2.3, color: tint(P.oakDark, -0.04) }, finial: true });
    b.kangura(3.66, 0.4, P.stuccoIvory, { at: [0, 3.36, 1.75], t: 0.14 });
    b.loose(() => b.box(1.7, 0.42, 0.7, P.oak, { at: [0, 0.36, 2.0] }));
    person(b, [0, 0.55, 1.95], 0, { cloth: P.gypsumWhite, head: P.gypsumWhite, sit: true });
    b.loose(() => b.cyl(0.1, 0.24, P.windowLit, { at: [1.15, 2.0, 2.02], segs: 5, jitter: false }));
    b.light([1.1, 0.4, 2.4], 3.5, 0xffa850);
  });
}

export const spiceLanding: BuildingDef = {
  id: 'spice-landing',
  name: 'Landing of the spice boats',
  style: 'Ayyubid to Ottoman',
  date: 'about AD 1200',
  summary:
    'The river port is busy again, and it looks different. In place of a wall there is a broad flight of steps in brick and old stone: boats put their bows against it at any level of the water, and porters walk straight up. ' +
    'From about the 1050s to the 1360s pilgrims for Mecca and the pepper of India passed through Qus, on this bend, between the Nile and the Red Sea port of Aydhab. ' +
    'The traveller Ibn Jubayr came up by river in 1183. By his own account it took some eighteen days, and he found Qus full of merchants and pilgrims. ' +
    'Sugar pressed near by went down the river too. The sails have changed since the Romans: the lateen, three-cornered on a long slanting yard, holds the wind better from the side. ' +
    'The landing itself is not preserved; the model is a reconstruction.',
  materials: ['fired brick and reused stone', 'plastered brick', 'palm logs and cloth', 'acacia planks', 'cotton sails'],
  modelledOn: 'Generic; a reconstruction from travellers and chroniclers, with boats after later pictures of the Nile',
  lookFor: [
    { label: 'Stepped bank', note: 'Steps of brick with pieces of ancient stone among them. The water covers more or fewer of them with the season, and there is always one at the right height.', at: [4.6, -0.6, -52.4] },
    { label: 'Lateen sail', note: 'A three-cornered sail on a yard longer than the mast. With it a boat can sail across the wind, which on this bend is the way upstream.', at: [-1.5, 6.4, -2] },
    { label: 'Pilgrims’ boat', note: 'Cabins aft for those who can pay, the open deck for the rest. Great numbers went this way to Mecca.', at: [9.6, 2.4, -42.5] },
    { label: 'Sacks and sugar jars', note: 'Pepper and ginger in sacks go to the scales. The tall pots are for sugar: the historian al-Maqrizi counts forty refineries at Qift near by after 1300.', at: [-1.8, 1.4, -62.6] },
    { label: 'Rope ferry', note: 'A flat raft hauls itself along a rope laid across the current, which sinks to let boats pass.', at: [0.5, 0.4, 41.5] },
  ],
  revisions: [
    { year: 1410, note: 'By 1410 the customs clerk’s kiosk has gone, two boats lie where there were many, and weeds grow on the steps. The spice trade had left this road for ports further north in the 1360s and 1370s, and the plague of 1348, the low floods and famine after 1403 and the revolts of those years had emptied much of the south.' },
  ],
  build(b) {
    // only the buildings stop a walker
    b.collider(12, 6, { at: [-8.4, 0, -70.6] });
    const poor = b.since(1410);
    if (!poor) b.collider(3.7, 3.7, { at: [10.6, 0, -65.6] });

    // the steps: brick treads with older stones let into them, running down under the water
    const brick = mix(P.romanBrickEgypt, P.mudBrickEgypt, 0.35);
    const run = (ZB - ZT) / N;
    for (let i = 0; i < N; i++) {
      const [z, y] = [ZT + (i + 0.5) * run, top(i)];
      b.box(26, y - FOOT, run + 0.01, tint(brick, i % 2 ? 0.025 : -0.015), { at: [0, FOOT, z], jitter: false });
      b.deck(26, run + 0.02, y, { at: [0, 0, z] });
      if (y > -1.1) for (let k = 0; k < 3; k++) {
        const x = -11.4 + ((i * 5 + k * 8.3) % 23);
        b.box(1.0 + ((i + k) % 3) * 0.35, 0.05, run * 0.86, [P.silsilaSandstone, P.thebanLimestone, P.greyGranite][(i + k) % 3], { at: [x, y - 0.02, z], jitter: false });
      }
    }
    b.sym((k) => {
      b.batterWall(1.5, 0.75 - FOOT, 10.4, tint(brick, -0.02), { at: [k * 13.6, FOOT, (ZT + ZB) / 2], batter: 0.03 });
      b.box(1.35, 0.14, 10.2, P.silsilaSandstone, { at: [k * 13.6, 0.73, (ZT + ZB) / 2] });
    });
    // stubs of ancient columns for mooring posts
    for (const x of [-10.6, -3.4, 3.6, 11.4]) b.cyl(0.28, 0.85, x > 0 ? P.greyGranite : P.silsilaSandstone, { at: [x, top(1), ZT + 1.5 * run], rTop: 0.25, segs: 8 });
    b.box(28, 0.45, 6.4, tint(silt, 0.05), { at: [0, 0, -60.4], jitter: false });
    b.deck(28, 6.4, 0.45, { at: [0, 0, -60.4] });
    b.shed(28, 1.2, 0.44, tint(silt, 0.05), { at: [0, 0, -64.2], high: '+z', jitter: false });

    // a range of stores behind: mud brick, low, its roof used
    b.group({ at: [-8.4, 0, -70.6] }, () => {
      b.batterWall(12, 3.1, 6.0, P.mudPlasterNile, { batter: 0.025 });
      b.mudRoof(11.7, 5.7, P.mudPlasterNile, { at: [0, 3.1, 0], parapet: 0.5, spacing: 1.5 });
      for (const x of [-4.2, -0.2, 3.8]) {
        b.panel(1.25, 2.2, tint(P.oakDark, x < 0 ? 0 : 0.05), { at: [x, 0, 2.97], facing: '+z', shape: 'pointed' });
        b.panel(1.6, 0.16, P.palmLog, { at: [x, 2.3, 2.95], facing: '+z', depth: 0.12 });
      }
      for (const x of [-2.2, 1.8]) b.panel(0.35, 0.35, tint(P.oakDark, -0.05), { at: [x, 2.3, 2.94], facing: '+z' });
      for (const x of [-3.6, 0, 3.6]) b.panel(0.35, 0.35, tint(P.oakDark, -0.05), { at: [x, 2.2, -2.95], facing: '-z' });
      jars(b, [-3.4, 3.2, 0.6], 3, 2, { h: 0.6, r: 0.22, color: P.mudBrickPale });
      b.loose(() => b.box(2.4, 0.5, 1.6, P.caneGreen, { at: [3.2, 3.2, -0.6] }));
      b.box(3.0, 0.42, 0.5, P.mudPlasterNile, { at: [1.8, 0, 3.3] });
    });

    // goods and people on the bank
    const y = 0.45;
    jars(b, [-2.6, y, -62.5], 5, 3, { h: 0.75, r: 0.2, color: 0xb58a68, pitch: 0.45 });
    if (!poor) {
      awning(b, [-10.4, y, -61.2], 4.4, 3.2, 2.4, P.linenSail, P.ablaqRed);
      awning(b, [3.4, y, -61.4], 4.2, 3.0, 2.3, P.reliefYellow, P.linenSail);
      awning(b, [-5.2, y, -61.6], 3.6, 2.8, 2.5, P.hajjBlue);
      sacks(b, [-10.6, y, -61.6], 0, 4, P.linenSail);
      sacks(b, [-5.2, y, -62.0], 0.05, 3, P.reedMat);
      sacks(b, [3.0, y, -61.9], 0, 4, P.linenSail);
      sacks(b, [0.4, top(3), ZT + 3.5 * run], 0.1, 2, P.reedMat);
      jars(b, [4.9, y, -60.6], 3, 2, { h: 0.75, r: 0.2, color: 0xb58a68, pitch: 0.45 });
      for (const [x, i, r, c, l] of [[5.4, 2, 0, P.linenSail, undefined], [-6.8, 4, Math.PI, P.hajjBlue, P.linenSail], [6.6, 5, Math.PI, P.linenSail, P.reedMat], [-9.2, 3, 0, P.linenSail, P.linenSail]] as const) person(b, [x, top(i), ZT + (i + 0.5) * run], r, { cloth: c, head: P.gypsumWhite, load: l });
      camel(b, [5.6, 0.02, -67.6], 1.9, { load: P.reedMat });
      kiosk(b, 10.6, -65.6);
      person(b, [8.2, y, -62.0], -0.9, { cloth: P.gypsumWhite, head: P.gypsumWhite });
      person(b, [7.0, y, -62.6], 0.9, { cloth: P.reliefGreen, head: P.gypsumWhite });
    } else {
      b.box(4.6, 0.2, 4.6, tint(P.cairoLimestone, -0.08), { at: [10.6, 0, -65.6] });
      b.lasting(() => {
        for (let i = 0; i < 16; i++) {
          const k = 1 + (i % 5);
          b.blob(b.range(0.16, 0.34), mix(P.papyrusGreen, P.olive, b.rand()), { at: [b.range(-12, 12), top(k) + 0.08, ZT + (k + 0.2) * run], stretch: [1.4, 0.8, 1], detail: 0 });
        }
      });
    }
    person(b, [1.0, y, -60.6], 2.6, { cloth: P.linenSail, head: P.gypsumWhite });
    donkeys(b, [0.6, 0.02, -69.4], 0.1, 1, P.reedMat);
    datePalm(b, 8.2, [12.2, 0, -71.8], { seed: 6, fronds: 9 });
    datePalm(b, 6.6, [5.8, 0, -73.0], { seed: 8, fronds: 9 });

    // boats: one cargo boat with its bow to the steps, and one bound upstream across the wind
    if (!poor) {
      gyassa(b, [-7.6, WATER, -42.2], Math.PI, { L: 14, furled: true, load: P.reedMat });
      plank(b, [-7.0, -0.2, -47.8], [-6.4, top(4) + 0.06, ZT + 4.5 * run]);
      rope(b, [-7.9, 0.6, -48.8], [-10.6, top(1) + 0.7, ZT + 1.5 * run], 0.2);
      gyassa(b, [1.6, WATER, 17], Math.PI / 2, { L: 12, furled: true, load: P.wheatStubble });
    }
    gyassa(b, [-0.5, WATER, -3], UP, { L: 15, lee: -1, load: P.linenSail });
    // the pilgrims' boat, a cabin with a roof deck aft
    {
      hull(b, [9.6, WATER, -40.8], Math.PI, { L: 15, W: 4.2, side: 0.85, bow: 1.6, stern: 1.1, curl: 3, tipBow: 0.08, tipStern: 0.6, color: P.oakDark, strake: P.reliefGreen, deck: P.oak }, (d) => {
        b.box(3.3, 1.95, 5.2, P.stuccoIvory, { at: [0, d, -4.0] });
        b.box(3.6, 0.12, 5.6, P.oak, { at: [0, d + 1.95, -4.0] });
        for (const kz of [-6.0, -4.6, -3.2, -2.0]) b.sym((k) => b.panel(0.55, 0.7, P.mashrabiyaWood, { at: [k * 1.65, d + 0.85, kz], facing: k > 0 ? '+x' : '-x', depth: 0.05 }));
        b.panel(0.8, 1.6, P.reliefRed, { at: [0, d, -1.4], facing: '+z', shape: 'pointed' });
        b.sym((k) => b.box(0.06, 0.4, 5.4, P.mashrabiyaWood, { at: [k * 1.72, d + 2.07, -4.0] }));
        lateenSail(b, 2.2, d, { mast: 6.4, yard: 15, furled: true });
        b.beam([0, d + 0.9, -6.9], [0, d + 0.9, -8.4], 0.1, 0.1, P.palmLog);
        if (!poor) for (const [px, pz, py, c] of [[0.7, 0.2, 0, P.gypsumWhite], [-0.8, 0.9, 0, P.gypsumWhite], [0.5, 3.6, 0, P.reliefGreen], [-0.6, -3.6, 2.07, P.gypsumWhite], [0.7, -5.0, 2.07, P.hajjBlue]] as const) person(b, [px, d + py, pz], px * 2, { cloth: c, head: P.gypsumWhite, sit: pz < 0 });
      });
      plank(b, [9.2, -0.1, -48.4], [9.0, top(4) + 0.06, ZT + 4.5 * run]);
      rope(b, [9.9, 0.7, -48.6], [11.4, top(1) + 0.7, ZT + 1.5 * run], 0.2);
    }

    // the far bank: a raft on its rope, fields of cane, buffalo in the shallows
    shore(b, { s: 1, land: 61, toe: 47, x0: -13, x1: 14, color: tint(silt, 0.02), seed: 5 });
    path(b, 1.5, 1.8, 60, 75, silt);
    b.loose(() => b.box(4.4, 0.4, 7.0, P.oakDark, { at: [1.2, WATER - 0.12, 42.4] }));
    b.loose(() => b.box(4.2, 0.06, 6.8, P.oak, { at: [1.2, WATER + 0.28, 42.4] }));
    b.loose(() => {
      b.sym((k) => { for (const z of [39.6, 42.4, 45.2]) b.cyl(0.07, 0.95, P.palmLog, { at: [1.2 + k * 2.0, WATER + 0.3, z], segs: 5 }); b.box(0.07, 0.07, 6.4, P.palmLog, { at: [1.2 + k * 2.0, WATER + 1.15, 42.4] }); });
    });
    b.loose(() => b.beam([-0.9, WATER + 1.0, 45.4], [-1.6, 0.85, 57.6], 0.07, 0.07, P.reedMat));
    b.loose(() => b.beam([-0.9, WATER + 1.0, 39.4], [-0.9, WATER - 0.2, 31.5], 0.07, 0.07, P.reedMat));
    b.cyl(0.16, 1.3, P.palmLog, { at: [-1.6, 0, 57.6], segs: 6 });
    donkeys(b, [1.6, WATER + 0.34, 43.6], 0, 1, P.linenSail);
    person(b, [0.4, WATER + 0.34, 41.2], -1.2, { cloth: P.hajjBlue, head: P.gypsumWhite });
    person(b, [2.4, WATER + 0.34, 40.8], 0.2, { cloth: P.linenSail, head: P.gypsumWhite });
    crop(b, -7.6, 0, 63.5, 74.4, P.caneGreen, 1.7);
    crop(b, 3.4, 10.6, 65.5, 74.4, P.berseemGreen, 0.4);
    farPalms(b);
    buffalo(b, [8.6, WATER, 50.6], 0.6, { lying: true });
    buffalo(b, [9.6, 0.05, 62.6], -1.2);
    person(b, [3.6, 0.05, 62.6], Math.PI, { cloth: P.reliefRed });
    for (const [x, z] of [[-14.2, -47.6], [13.4, 50.2], [-12.6, 50.4], [-10.6, 48.6]]) reeds(b, x, z, 9);
    for (const [x, z] of [[-6, 10], [8, -22], [-9, -26], [4, 30], [9, 4]]) ripple(b, x, z, 2.6);
  },
};
