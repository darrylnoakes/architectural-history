import { P, kosMinar, neem, tint, type BuildingDef } from '@ah/kit';
import { Bag, DUST, NJ, balcony, fr, merlons, openLeaf, patches, pointed, road, sacks, scales, torch } from './shared';

const FZ = 3.0; // the middle of the great frame
const BH = 8.2; // the terrace of the gatehouse
const TX = 5.95, TZ = 2.2, TR = 2.5; // the half-octagons

export const mughalGate: BuildingDef = {
  id: 'mughal-gate',
  name: 'Mughal town gate',
  style: 'Mughal, Jahangir’s reign',
  date: 'c. 1620 to 1700',
  summary:
    'The town now lay on the emperors’ road between Agra, Delhi and Lahore, and its gate was made to be admired as well as shut. ' +
    'A pointed arch in a tall frame of red sandstone stands between two half-octagons with balconies; behind and above it is a gallery where drums were beaten to mark the hours and greet the great. Clerks on a platform outside weighed goods for the town duty. ' +
    'Beside the road is a kos minar: in 1619 Jahangir ordered a pillar at every kos (about three kilometres) from Agra to Lahore. ' +
    'The four main ways into Mathura were still called gates in the 1880s, though the collector F. S. Growse wrote that not a trace of a wall remained. This gate is generic.',
  materials: ['red sandstone', 'buff sandstone', 'small lakhauri brick', 'lime plaster', 'timber doors with iron spikes'],
  modelledOn:
    'No single building: the frame, half-octagons and roof kiosks follow the gates of Mughal Agra, Fatehpur Sikri and the walled inns on the road. The milestone follows the kos minars still standing between Agra and Delhi; the order is in Jahangir’s own memoirs.',
  influences: ['akbari-synthesis'],
  lookFor: [
    { label: 'Framed arch (pishtaq)', note: 'The arch curves in sharply and then runs almost straight to its point, the shape called four-centred. A deep half-domed niche behind it shades people waiting to enter.', at: [0, 7.4, 4.8] },
    { label: 'Drum gallery (naubat-khana)', note: 'An open room of stone posts over the passage, for kettledrums and shawms. Many Mughal gateways, forts and shrines had one.', at: [0, 10.4, 0.9] },
    { label: 'Balcony on brackets', note: 'Posts, brackets and a sloping stone eave, all of the older Indian way of building, set on an arched Mughal front.', at: [-5.95, 5.9, 5.3] },
    { label: 'Spiked doors', note: 'Two leaves of heavy timber, with iron spikes at the height of an elephant’s forehead.', at: [1.75, 2.6, 0.4] },
    { label: 'Kos minar', note: 'A plastered brick milestone, eight metres high so that it could be seen over the crops. The stones were good for finding the way, and for timing the post.', at: [13.2, 5.4, 9.6] },
    { label: 'Customs platform', note: 'Here grain, cloth and salt were weighed on a beam and the duty written down before a cart went in.', at: [-10.6, 1.9, 9.0] },
  ],
  revisions: [
    { year: 1757, note: 'In the days of Holi, about 1 March 1757, a force of Ahmad Shah Durrani’s army plundered and burnt the town. The model shows the gate scorched, its doors gone and one kiosk fallen.' },
  ],
  build(b) {
    const red = b.pick([P.sikriRed, tint(P.sikriRed, 0.02)]);
    const light = tint(red, 0.05), buff = P.buffSandstone, deep = tint(red, -0.05);
    const hurt = b.since(1757);
    road(b, 1.8, -14, 14, P.gravel);

    // ---- the great frame with its niche, and the passage behind
    b.pishtaq(8.6, 9.4, 3.4, red, {
      at: [0, 0, FZ], shape: 'four-centred', open: 5.4, openH: 7.6, recess: 1.9, door: { w: 3.7, h: 4.7, through: true }, window: tint(red, -0.2),
      spandrel: light, surround: buff, boss: P.makrana, inside: light, band: buff, bandMarks: P.sikriRedDark, kangura: true,
    });
    b.archway(8.4, BH, red, { at: [0, 0, -1.5], t: 5.6, open: 3.7, openH: 4.7 });
    b.archway(6.4, BH - 0.7, light, { at: [0, 0, -4.34], facing: '-z', t: 0.16, open: 3.7, openH: 4.7, surround: buff, spandrel: red, frame: true });

    // ---- side rooms, with two tiers of sunk panels all round
    const N = new Bag();
    b.sym((s) => {
      b.box(3.6, BH, 5.4, red, { at: [s * 5.9, 0, -1.6] });
      for (const y of [0.5, 4.4]) {
        for (const x of [5.0, 6.8]) { b.box(1.6, 3.3, 0.12, light, { at: [s * x, y, -4.36], ...NJ }); pointed(N, fr([s * x, 0, -4.42], Math.PI), 0, y + 0.2, 1.05, 2.6, 0.01); }
        for (const z of [-0.3, -2.2]) { b.box(0.12, 3.3, 1.6, light, { at: [s * 7.76, y, z - 0.5], ...NJ }); pointed(N, fr([s * 7.82, 0, z - 0.5], (s * Math.PI) / 2), 0, y + 0.2, 1.05, 2.6, 0.01); }
      }
      b.panel(0.95, 1.95, P.oakDark, { at: [s * 5.0, 0.1, -4.44], facing: '-z', shape: 'pointed', depth: 0.06 });
    });
    N.add(b, deep);
    b.box(15.4, 0.22, 5.8, light, { at: [0, BH - 0.45, -1.55], ...NJ });
    b.box(15.4, 0.12, 0.12, buff, { at: [0, 4.05, -4.42], ...NJ });

    // ---- the half-octagons in front, each with a balcony between niches
    b.sym((s) => {
      const R = TR / Math.cos(Math.PI / 8);
      b.cyl(R, BH, red, { at: [s * TX, 0, TZ], segs: 8, rotY: Math.PI / 8 });
      b.cyl(R + 0.14, 0.5, deep, { at: [s * TX, 0, TZ], segs: 8, rotY: Math.PI / 8, ...NJ });
      for (const y of [4.05, BH - 0.45]) b.cyl(R + 0.12, 0.2, y > 5 ? light : buff, { at: [s * TX, y, TZ], segs: 8, rotY: Math.PI / 8, ...NJ });
      for (const k of [0, 1]) {
        const a = (s * k * Math.PI) / 4, x = s * TX + Math.sin(a) * TR, z = TZ + Math.cos(a) * TR;
        b.archway(1.7, 3.2, light, { at: [x, 0.65, z], rotY: a, t: 0.14, open: 1.1, openH: 2.6, blind: deep, surround: buff });
        if (k) b.archway(1.7, 3.1, light, { at: [x, 4.45, z], rotY: a, t: 0.14, open: 1.1, openH: 2.5, blind: deep });
      }
      balcony(b, [s * TX, 5.2, TZ + TR], 0, 1.75, 2.5, red, light);
      const M = new Bag();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        merlons(M, fr([s * TX + Math.sin(a) * (TR - 0.1), BH, TZ + Math.cos(a) * (TR - 0.1)], a), -1.0, 1.0, 0, 0.8, 0.68, 'leaf', 0.1);
      }
      M.add(b, light);
    });

    // ---- the terrace and the drum gallery: posts, brackets, beams and a deep eave
    const M = new Bag();
    merlons(M, fr([0, BH, -4.3], Math.PI), -7.6, 7.6, 0, 0.8, 0.72, 'leaf', 0.1);
    b.sym((s) => merlons(M, fr([s * 7.6, BH, -2.1], (s * Math.PI) / 2), -2.1, 2.1, 0, 0.8, 0.7, 'leaf', 0.1));
    M.add(b, light);
    const gz = -0.95, gw = 7.8, gd = 3.6, gh = 2.35;
    b.box(gw + 0.4, 0.35, gd + 0.4, red, { at: [0, BH, gz], ...NJ });
    const g = BH + 0.35;
    b.bracketPillar(0.26, gh, light, { at: [0, g, gz], xs: [-3.7, -1.25, 1.25, 3.7], zs: [-gd / 2 + 0.1, gd / 2 - 0.1], low: true, reach: 0.6 });
    b.box(gw, 0.3, gd, red, { at: [0, g + gh, gz], ...NJ });
    b.chhajja(gw, 0.95, light, { at: [0, g + gh + 0.22, gz], d: gd, spacing: 2.5, bracketH: 0.28 });
    b.box(gw - 0.2, 0.32, gd - 0.2, red, { at: [0, g + gh + 0.3, gz], ...NJ });
    // the drums: two pairs on stands, one great one
    for (const [x, r] of [[-2.4, 0.42], [-1.5, 0.34], [0, 0.6], [1.6, 0.42], [2.5, 0.34]]) {
      b.lathe([[r * 0.3, 0], [r * 0.8, r * 0.45], [r, r * 1.1], [r * 0.96, r * 1.2], [0, r * 1.2]], P.bronze, { at: [x, g, gz + 0.5], segs: 7, ...NJ });
      b.cyl(r * 0.94, 0.03, P.chunam, { at: [x, g + r * 1.2, gz + 0.5], segs: 7, ...NJ });
    }

    // ---- kiosks: two on the half-octagons, two small ones on the gallery
    b.chhatri(2.7, 3.7, light, { at: [TX, BH + 0.05, TZ], sides: 8, detailed: false, domeColor: P.chunam });
    b.sym((s) => b.chhatri(1.35, 2.15, light, { at: [s * 2.9, g + gh + 0.6, gz], domeColor: P.chunam }));

    // ---- short wing walls of brick, each ending in a pier
    b.sym((s) => {
      b.box(4.4, 4.6, 1.2, P.lakhauri, { at: [s * 9.8, 0, 0.2] });
      b.box(4.4, 0.8, 1.36, red, { at: [s * 9.8, 0, 0.2], ...NJ });
      b.box(4.4, 0.18, 1.4, light, { at: [s * 9.8, 4.6, 0.2], ...NJ });
      const W = new Bag();
      merlons(W, fr([s * 9.8, 4.78, 0.2]), -2.2, 2.2, 0, 0.85, 0.74, 'leaf', 0.14);
      W.add(b, P.lakhauri);
      b.box(1.6, 5.3, 1.7, red, { at: [s * 12.6, 0, 0.2] });
      b.box(1.9, 0.22, 2.0, light, { at: [s * 12.6, 5.3, 0.2], ...NJ });
      b.pyramid(1.6, 1.7, 0.7, red, { at: [s * 12.6, 5.52, 0.2] });
      patches(b, fr([s * 9.8, 0, 0.8]), -2.1, 2.1, 0.9, 4.5, 12, P.lakhauri, { w: 0.7, h: 0.18 });
    });

    // ---- outside: the milestone, and the customs platform with its awning, scales and sacks
    kosMinar(b, [13.2, 0, 9.6], { h: 8, color: P.limewash });
    b.group({ at: [-10.6, 0, 8.6] }, () => {
      b.box(5.0, 0.7, 3.4, red);
      b.box(5.2, 0.14, 3.6, light, { at: [0, 0.7, 0], ...NJ });
      b.box(1.3, 0.35, 0.5, light, { at: [1.4, 0, 1.95], ...NJ });
      scales(b, [1.2, 0.84, 0.3], 0.2);
      sacks(b, [-0.6, 0.84, -0.9], 5);
      for (const x of [-2.2, 0.1]) for (const z of [-1.3, 1.3]) b.box(0.08, 2.3, 0.08, P.oakDark, { at: [x, 0.84, z], ...NJ });
      b.loose(() => {
        b.box(2.7, 0.06, 3.1, P.saffron, { at: [-1.05, 3.12, 0], rot: [0.06, 0, 0], ...NJ });
        b.box(1.5, 0.14, 1.1, P.sindoor, { at: [-1.3, 0.84, 0.5], ...NJ }); // the clerk's rug and writing desk
        b.box(0.55, 0.3, 0.4, P.oakDark, { at: [-1.2, 0.98, 0.5], ...NJ });
      });
    });
    neem(b, 9, [-13.6, 0, -8.6]);

    // ---- what 1757 changed
    if (!hurt) {
      b.chhatri(2.7, 3.7, light, { at: [-TX, BH + 0.05, TZ], sides: 8, detailed: false, domeColor: P.chunam });
      b.sym((s) => openLeaf(b, s * 1.76, -0.75, 1.0, 4.0, -s, P.oakDark, { studs: P.iron, spikes: true }));
      torch(b, [2.45, 2.7, 4.75], [0, 1], [2.3, 0.05, 6.0]);
      torch(b, [-2.45, 2.7, -4.5], [0, -1], [-2.2, 0.05, -5.4]);
    } else {
      b.cyl(1.3, 0.2, deep, { at: [-TX, BH + 0.05, TZ], segs: 8, rotY: Math.PI / 8, ...NJ });
      for (const [dx, dz, h] of [[-0.9, 0.6, 1.1], [0.8, 0.8, 0.5], [0.6, -0.9, 1.5]]) b.box(0.22, h, 0.22, light, { at: [-TX + dx, BH + 0.2, TZ + dz], ...NJ });
      for (let i = 0; i < 6; i++) b.blob(0.4, i % 2 ? light : P.chunam, { at: [-8.3 - (i % 3) * 0.6, 0.18, 5.2 + (i % 2) * 0.7], stretch: [1.2, 0.6, 1], detail: 0, ...NJ });
      // soot above the openings
      const S = new Bag();
      const f = fr([0, 0, FZ + 1.7 + 0.075]), k = fr([0, 0, -4.48], Math.PI);
      for (const [x, y, h, w] of [[-3.55, 6.2, 2.9, 0.22], [-3.2, 7.1, 1.9, 0.16], [-2.75, 6.6, 1.2, 0.2], [2.7, 6.9, 1.5, 0.2], [3.3, 6.0, 2.6, 0.18], [3.7, 7.0, 2.2, 0.2]]) {
        S.tri(f(x - w, y + h * 0.3, 0), f(x, y, 0), f(x + w, y + h * 0.35, 0));
        S.tri(f(x - w, y + h * 0.3, 0), f(x + w, y + h * 0.35, 0), f(x + w * 0.4, y + h, 0));
      }
      for (const x of [-1.5, -0.6, 0.4, 1.3]) S.tri(k(x - 0.35, 5.1, 0), k(x + 0.35, 5.1, 0), k(x + 0.1, 7.2, 0));
      S.add(b, tint(P.sikriRedDark, -0.03));
    }

    // ---- walking
    b.sym((s) => {
      b.collider(6.6, 9.2, { at: [s * 5.2, 0, 0.2] });
      b.collider(5.2, 1.7, { at: [s * 10.8, 0, 0.2] });
    });
    b.collider(5.2, 3.6, { at: [-10.6, 0, 8.6] });
    b.collider(2.6, 2.6, { at: [13.2, 0, 9.6] });
  },
};
