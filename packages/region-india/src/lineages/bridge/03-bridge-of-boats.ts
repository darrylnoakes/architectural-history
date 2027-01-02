import { P, bullockCart, datePalm, mix, tint, type BuildingDef } from '@ah/kit';
import { WATER, band, boat, hull, boxSoup, camel, decks, embank, person, reeds, ripple, soup, through, type ZY } from './shared';

/** The fourteen boats: seven each side of the opening bay in the middle. */
const GAP = 4.0;
const BAY = 3.05;
const HALFSET = Array.from({ length: 7 }, (_, i) => GAP / 2 + BAY * i);
const BOATS = [...HALFSET.map((z) => -z).reverse(), ...HALFSET];
const LAST = HALFSET[6];
const FACE = 22.5; // river face of the brick abutments
const ON = -0.27; // road level over a boat
const DIP = 0.24; // and how much lower half-way between two boats

/** Road level: high over each boat, sagging between, a short hinged ramp to the abutment, then the bank. */
const profile = through(
  (() => {
    const pts: ZY[] = [[-30, 0.02], [-25, 0.06], [-FACE, 0.04]];
    BOATS.forEach((z, i) => {
      if (i) {
        const p = BOATS[i - 1];
        const d = z - p > BAY + 0.1 ? DIP * 0.6 : DIP;
        pts.push([p + (z - p) * 0.3, ON - d * 0.86], [(p + z) / 2, ON - d], [p + (z - p) * 0.7, ON - d * 0.86]);
      }
      pts.push([z, ON]);
    });
    pts.push([FACE, 0.04], [25, 0.06], [30, 0.02]);
    return pts;
  })(),
);

export const bridgeOfBoats: BuildingDef = {
  id: 'bridge-of-boats',
  name: 'Bridge of boats',
  style: 'Mughal',
  date: 'c. 1570',
  summary:
    'Between Agra and Delhi the emperor Akbar’s armies, elephants and mails need to cross in numbers, and this is the answer: boats moored side by side, beams laid across them, then brushwood and beaten earth. ' +
    'Nothing has to stand in the shifting sand, and what the river might carry off can be taken away first: before the floods of the monsoon the bridge is unroped and the crossing goes back to ferries until autumn. ' +
    'A painting in the Akbarnama shows the young emperor on an elephant chasing another over the bridge of boats at Agra, with the boats going under. ' +
    'At this town a bridge of boats stood where the road reached the river until it gave way to pontoons in 1870, and in 1911 one was still laid every dry season at Gokul and at Vrindavan.',
  materials: ['fourteen plank boats', 'timber beams', 'brushwood and beaten earth', 'hemp and grass rope', 'thin lakhauri brick'],
  modelledOn: 'Generic, after the bridge at Agra in the Akbarnama paintings (of an event of 1561) and a photograph of the bridge at Mathura by Samuel Bourne (1860s)',
  lookFor: [
    { label: 'Boats as piers', note: 'Fourteen boats lie side by side, pointing into the current. They rise and fall with the river and carry the road with them.', at: [-3.6, -0.15, 8.1] },
    { label: 'Sag', note: 'The road dips between each pair of boats, and each boat sinks a little as a cart comes on to it. Crossing was slow.', at: [1.95, -0.2, 12.7] },
    { label: 'Anchor ropes', note: 'Each boat is held from upstream by its own rope to a basket of stones on the bed.', at: [-6.6, -0.7, 5.05] },
    { label: 'Opening bay', note: 'In the middle the road is loose planks without earth. They are lifted and the bay unroped to let boats through.', at: [0, 0.1, 0] },
    { label: 'Abutment', note: 'Thin baked brick in lime mortar. Of the whole bridge only this stays all year.', at: [2.7, 0.2, -22.4] },
    { label: 'Toll kiosk (chhatri)', note: 'A domed kiosk on a platform shades the officer who counts carts and beasts and takes the toll.', at: [5.9, 3.6, -26.6] },
  ],
  revisions: [
    { year: 1870, note: 'A bridge of closed pontoons replaced the boats in 1870. F. S. Growse, magistrate here in that decade, wrote that it was too narrow for two carts to pass and too weak for one if heavily laden. A flood swept it away on the night of 13 August 1871, and it was put back at once: the toll was leased for more than Rs 40,000 a year.' },
  ],
  build(b) {
    b.noCollide();
    const pont = b.since(1870);
    const wood = tint(mix(P.sugiBoard, P.bark, 0.2), 0.03);
    const rope = mix(P.rushMat, P.bark, 0.15);
    const earth = mix(P.earth, P.riverSand, 0.35);
    const brick = P.lakhauri;
    const W = 3.9;
    decks(b, W, profile, -30, -FACE, 3);
    decks(b, W, profile, -FACE, FACE, 45);
    decks(b, W, profile, FACE, 30, 3);

    // brick abutments with low parapets, and the road down to them
    for (const s of [-1, 1]) {
      embank(b, { w: 5.6, f: (z) => profile(z) - 0.02, z0: s * FACE, z1: s * 26.8, batter: 0.09, color: brick, top: tint(brick, 0.04), n: 6 });
      for (const y of [-1.0, -0.45]) b.box(6.05, 0.09, 0.12, tint(brick, -0.08), { at: [0, y, s * (FACE - 0.02)] });
      for (const k of [-1, 1]) {
        b.box(0.45, 0.6, 4.4, tint(brick, 0.02), { at: [k * 2.6, 0, s * 24.75] });
        b.box(0.57, 0.1, 4.5, P.limewashOld, { at: [k * 2.6, 0.6, s * 24.75] });
        b.cyl(0.42, 1.35, tint(brick, 0.03), { at: [k * 2.6, 0, s * 22.95], segs: 8 });
        b.dome(0.46, P.limewashOld, { at: [k * 2.6, 1.35, s * 22.95], squash: 0.75, segs: 8 });
        // the two great cables that hold the end boats in to the bank
        b.beam([k * 2.6, 0.9, s * 22.6], [k * 1.9, -0.4, s * LAST], 0.09, 0.09, rope);
      }
      band(b, 0, W, s < 0 ? -29.75 : 22.6, s < 0 ? -22.6 : 29.75, () => -0.05, (z) => profile(z) + 0.015, earth, 4);
    }

    // anchor ropes upstream (-X), one to a boat, with a shorter pair downstream
    BOATS.forEach((z, i) => {
      b.beam([-4.2, -0.35, z], [-8.7, WATER - 0.1, z + (i % 2 ? 0.25 : -0.25)], 0.05, 0.05, rope);
      if (i % 4 === 1) b.beam([4.0, -0.35, z], [7.4, WATER - 0.1, z + 0.4], 0.05, 0.05, rope);
    });

    // beams from boat to boat, brushwood on them, earth on that: all sagging together
    const joints = (z0: number, z1: number) => {
      const zs = [z0];
      BOATS.forEach((z, i) => {
        if (i) for (const t of [0.3, 0.7]) zs.push(BOATS[i - 1] + (z - BOATS[i - 1]) * t);
        zs.push(z);
      });
      return [...zs.filter((z, i) => !i || (z > z0 + 0.05 && z < z1 - 0.05)), z1];
    };
    const seg = (z0: number, z1: number, x: number, w: number, lo: number, hi: number, c: number) => band(b, x, w, z0, z1, (z) => profile(z) + lo, (z) => profile(z) + hi, c, joints(z0, z1), false);
    for (const s of [-1, 1]) {
      const a = s < 0 ? -FACE - 0.05 : GAP / 2 - 0.4;
      const c = s < 0 ? -GAP / 2 + 0.4 : FACE + 0.05;
      for (const x of [-1.6, 1.6]) seg(a, c, x, 0.24, -0.3, -0.13, wood);
      seg(a, c, 0, W + 0.35, -0.14, -0.06, mix(P.reed, P.bark, 0.3));
      seg(a, c, 0, W - 0.25, -0.07, 0, earth);
      for (const k of [-1, 1]) seg(a, c, k * (W / 2 + 0.02), 0.2, -0.06, 0.09, mix(P.reed, P.bark, 0.12));
    }
    // twigs sticking out along the edges
    const twigs: number[] = [];
    for (let z = -21.8; z < 21.9; z += 1.25) if (Math.abs(z) > 2) for (const k of [-1, 1]) {
      const l = b.range(0.12, 0.42);
      const y = profile(z) - 0.12;
      boxSoup(twigs, Math.min(k * 2.0, k * (2.08 + l)), Math.max(k * 2.0, k * (2.08 + l)), y, y + 0.045, z - 0.03, z + 0.03, false);
    }
    soup(b, twigs, mix(P.reed, P.bark, 0.45));
    // the opening bay: three beams and bare planks
    for (const x of [-1.4, 1.4]) seg(-GAP / 2 - 0.2, GAP / 2 + 0.2, x, 0.2, -0.24, -0.07, tint(wood, 0.03));
    const planks: number[] = [];
    for (let z = -1.72; z <= 1.73; z += 0.43) boxSoup(planks, -W / 2, W / 2, profile(z) - 0.07, profile(z) + 0.02, z - 0.18, z + 0.18);
    soup(b, planks, P.hinokiAged);

    // the toll post on the town side: platform, kiosk, a bar across the road and a bench
    b.box(4.6, 0.55, 4.6, brick, { at: [6.0, 0, -26.8] });
    b.box(4.75, 0.1, 4.75, P.limewashOld, { at: [6.0, 0.55, -26.8] });
    b.box(0.6, 0.3, 1.4, P.sikriRed, { at: [3.4, 0, -26.8] });
    b.chhatri(2.5, 3.9, P.sikriRed, { at: [6.0, 0.65, -26.8], domeColor: P.chunam, detailed: false });
    person(b, [6.0, 0.95, -26.8], -Math.PI / 2, { sit: true, cloth: P.limewash, top: P.limewash, head: P.saffron });
    b.loose(() => b.box(0.7, 0.3, 0.5, P.oakDark, { at: [5.2, 0.65, -27.3] }));
    b.cyl(0.1, 1.2, wood, { at: [2.6, 0, -28.0], segs: 6 });
    b.cyl(0.1, 1.2, wood, { at: [-2.6, 0, -28.0], segs: 6 });
    b.beam([2.9, 1.0, -28.0], [-1.0, 3.6, -28.0], 0.11, 0.11, P.sindoor);
    b.box(0.35, 0.35, 0.35, P.rubble, { at: [3.0, 0.75, -28.0] });
    b.loose(() => {
      b.cone(0.12, 0.24, P.windowLit, { at: [4.4, 0.75, -25.0], segs: 5, jitter: false });
      b.light([3.6, 0.05, -25.2], 4, 0xff9a44);
    });
    // spare anchors, rope and beams for the next season
    b.loose(() => {
      for (const x of [-6.6, -5.9, -6.25]) b.log(0.13, 4.6, wood, { at: [x, x === -6.25 ? 0.24 : 0, -26.6], axis: 'z', segs: 6 });
      for (const [x, z] of [[-4.4, -25.4], [-4.5, -26.4]]) {
        b.cyl(0.42, 0.55, P.rushMat, { at: [x, 0, z], segs: 8, rTop: 0.48 });
        b.blob(0.38, P.rubble, { at: [x, 0.55, z], stretch: [1, 0.5, 1], detail: 0 });
      }
    });

    // traffic, keeping its distance
    bullockCart(b, [0.3, profile(7) - 0.0, 7.2], Math.PI, { load: P.limewashOld });
    for (const [z, c] of [[-6.4, P.rushMat], [-10.0, P.limewash]] as const) camel(b, [-0.3, profile(z), z], 0, c);
    person(b, [-0.3, profile(-4.3), -4.3], 0, { cloth: P.limewash, top: P.saffron, head: P.sindoor });
    person(b, [1.0, profile(-14), -14], Math.PI, { cloth: P.sindoor, top: P.sindoor, head: P.sindoor, load: P.terracotta });
    person(b, [-1.0, profile(16), 16], 0, { cloth: P.limewashOld });
    person(b, [-3.4, 0, 25.6], Math.PI, { load: P.thatch });

    // a cargo boat waiting downstream for the bay to open
    boat(b, [7.2, WATER, 5.5], Math.PI, { L: 9, W: 2.4, D: 0.85, draft: 0.3, color: tint(wood, -0.03), bow: 0.9, stern: 0.7, blunt: 0.45, thwarts: 1 });
    b.group({ at: [7.2, WATER, 5.5], rotY: Math.PI }, () => {
      b.loose(() => {
        b.cyl(0.09, 5.2, P.hinokiAged, { at: [0, 0.1, 0.8], segs: 6, rTop: 0.05 });
        b.log(0.16, 3.0, P.limewash, { at: [0, 3.6, 0.95], axis: 'x', segs: 6 });
        for (const z of [-2.2, -1.4, -0.6]) b.box(1.5, 0.55, 0.7, P.limewashOld, { at: [0, 0.08, z] });
      });
      person(b, [0, 0.35, -3.6], 0);
    });
    for (let i = 0; i < 6; i++) ripple(b, b.range(5.2, 8.2), -18 + i * 3.1, b.range(0.8, 1.5), 0.1);
    datePalm(b, 8, [-7.2, 0, -28.4], { seed: 4 });
    for (const [x, z] of [[-7.6, -23.3], [6.8, -23.0], [-6.2, 23.2], [7.6, 23.2]]) reeds(b, x, z);
    b.blob(1.5, P.riverSand, { at: [-6.2, 0, 27.4], stretch: [1.4, 0.2, 1.3], detail: 1 });

    // last, what 1870 changed: the hulls and the rails
    for (const z of BOATS) {
      if (pont) {
        // a closed pontoon: a square iron-bound box with raked ends
        b.extrude([[-4.0, 0.55], [-3.3, -0.4], [3.3, -0.4], [4.0, 0.55]], 1.5, P.cladGrey, { at: [0, WATER, z], jitter: false });
        for (const x of [-2.9, 2.9]) b.box(0.12, 0.08, 1.56, P.iron, { at: [x, WATER + 0.54, z], jitter: false });
      } else {
        // these hulls carry the road: they are the bridge, not traffic
        hull(b, [0, WATER, z], -Math.PI / 2, { L: 9, W: 1.75, D: 0.85, draft: 0.27, color: tint(wood, ((Math.round(z * 7) % 3) - 1) * 0.025), bow: 0.8, stern: 0.55, blunt: 0.3, n: 6, thwarts: 0 });
      }
      b.box(4.4, 0.1, 0.5, tint(wood, -0.05), { at: [0, ON - 0.39, z], jitter: false });
    }
    const posts: number[] = [];
    const lines: number[] = [];
    const X = W / 2 + 0.02;
    for (const k of [-1, 1]) for (let i = 0; i < BOATS.length; i++) {
      const z = BOATS[i];
      boxSoup(posts, k * X - 0.05, k * X + 0.05, ON - 0.3, ON + 1.0, z - 0.05, z + 0.05);
      if (!i) continue;
      const p = BOATS[i - 1];
      for (const h of pont ? [0.95, 0.5] : [0.92, 0.5]) {
        const sag = pont ? DIP * 0.7 : 0.3;
        const at = (t: number): [number, number] => [p + (z - p) * t, ON + h - sag * 4 * t * (1 - t)];
        for (let j = 0; j < 3; j++) ropeBar(lines, k * X, pont ? 0.09 : 0.05, at(j / 3), at((j + 1) / 3));
      }
    }
    soup(b, posts, pont ? P.hinokiAged : wood);
    soup(b, lines, pont ? P.hinokiAged : rope);
  },
};

/** A length of rope or rail from p to q ([z, y]) in the plane x: top and two sides. */
function ropeBar(out: number[], x: number, t: number, p: [number, number], q: [number, number]): void {
  const h = t / 2;
  const [z0, y0] = p;
  const [z1, y1] = q;
  out.push(x - h, y0 + h, z0, x - h, y1 + h, z1, x + h, y1 + h, z1, x - h, y0 + h, z0, x + h, y1 + h, z1, x + h, y0 + h, z0);
  for (const k of [-1, 1]) {
    const a = x + k * h;
    out.push(a, y0 - h, z0, a, y1 - h, z1, a, y1 + h, z1, a, y0 - h, z0, a, y1 + h, z1, a, y0 + h, z0);
  }
}
