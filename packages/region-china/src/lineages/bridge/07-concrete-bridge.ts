import { P, tint, mix, type Builder, type BuildingDef } from '@ah/kit';
import { BANK, END, FOOT, hump, band, side, boat, canalWalls, steps, soup, boxSoup, type ZY } from './shared';

/** A rickshaw with its puller's shafts toward local +Z: two big wheels, a seat, a folding hood. */
function rickshaw(b: Builder, color: number): void {
  return b.loose(() => {
    b.sym((k) => b.log(0.6, 0.06, P.castIron, { at: [k * 0.55, 0, 0], segs: 10 }));
    b.box(1.0, 0.08, 0.9, color, { at: [0, 0.62, 0.05] });
    b.box(0.95, 0.42, 0.55, color, { at: [0, 0.7, -0.15] });
    b.box(0.95, 0.5, 0.08, color, { at: [0, 1.1, -0.38] });
    b.vault(1.0, 0.6, P.lacquerBlack, { at: [0, 1.25, -0.2], squash: 0.9, segs: 6, axis: 'z' });
    b.sym((k) => b.beam([k * 0.38, 0.65, 0.3], [k * 0.3, 0.75, 2.0], 0.05, 0.05, P.lacquerBrown));
  });
}

/** An electric street lamp on a concrete post: a glass globe on a short iron bracket. */
function lamp(b: Builder, x: number, y: number, z: number, ground: number): void {
  b.box(0.26, 3.4, 0.26, P.concreteWhite, { at: [x, y, z] });
  b.box(0.34, 0.12, 0.34, P.concreteWhite, { at: [x, y + 3.4, z] });
  b.cyl(0.05, 0.4, P.castIron, { at: [x, y + 3.52, z], segs: 5 });
  b.sphere(0.24, P.windowLit, { at: [x, y + 4.12, z], segs: 8 });
  b.cone(0.18, 0.12, P.castIron, { at: [x, y + 4.32, z], segs: 6 });
  b.light([x, ground, z], 5.5, 0xffd9a0);
}

export const concreteBridge: BuildingDef = {
  id: 'concrete-bridge',
  name: 'Reinforced-concrete beam bridge',
  style: 'Republican',
  date: 'c. 1930',
  summary:
    'When the town widened its main streets for rickshaws, carts and the first buses, the steep stone arch, impassable to wheels, was pulled down and replaced by a flat bridge of reinforced concrete: a deck of beams and slab on two piers of concrete columns, rising only in a gentle ramp. ' +
    'Concrete railings with panels line pavements either side of the carriageway, and electric lamps on posts light the crossing at night. ' +
    'Suzhou altered bridges on its new roads in this way; local histories record, for example, that Dusheng Bridge at the head of Shantang Street was given a concrete deck in the Republican years and made flat in the 1960s. ' +
    'Boats now pass under a low, level soffit.',
  materials: ['reinforced concrete', 'cement render', 'cast-iron lamp brackets', 'stone canal walls (older)'],
  modelledOn: 'Generic: the concrete bridges of Suzhou’s new roads of the 1920s and 1930s',
  lookFor: [
    { label: 'Concrete beams', note: 'Reinforced-concrete beams, steel bars cast inside concrete, span from pier to pier and carry a flat slab.', at: [-3.3, 0.5, -5.6] },
    { label: 'Column pier', note: 'Each pier is a row of concrete columns under a cross beam, so the water flows between them.', at: [3.6, -0.4, -3.8] },
    { label: 'Panelled railing', note: 'Cast concrete panels with openings, between square posts.', at: [4.3, 2.3, 1.5] },
    { label: 'Electric lamp', note: 'Electric street lighting reached the town early in the twentieth century; the globes are lit at night.', at: [4.13, 6.6, -7.2] },
    { label: 'Rickshaw', note: 'Rickshaws, pulled by a man running between the shafts, were the town’s taxis by the early twentieth century; the flat bridge was built for wheels.', at: [-1.6, 2.6, 4.6] },
  ],
  build(b) {
    b.noCollide();
    const crown = 1.55;
    const f = hump(crown);
    const W = 8.4;
    b.deck(W - 0.6, 2 * END, crown, { yEnds: 0 });
    const conc = P.concrete;
    const render = mix(P.concrete, P.cementRender, 0.5);
    const piers = [-3.8, 3.8];
    const slab = 0.25;
    const beamD = 0.55;
    canalWalls(b);

    // piers: a footing, four columns and a cross beam
    for (const z of piers) {
      b.box(W + 0.6, 0.6, 1.2, tint(conc, -0.06), { at: [0, FOOT, z] });
      const capY = f(z) - slab - beamD - 0.45;
      for (const x of [-3.3, -1.1, 1.1, 3.3]) b.box(0.5, capY - FOOT - 0.6, 0.5, conc, { at: [x, FOOT + 0.6, z] });
      b.box(W + 0.4, 0.45, 0.7, conc, { at: [0, capY, z] });
    }
    // abutments at the canal walls, and the fill of the approaches between wing walls
    const AB = BANK - 0.05;
    for (const k of [-1, 1]) {
      const z = k * (AB - 0.5);
      b.box(W + 0.6, f(z) - slab - beamD - FOOT, 1.0, render, { at: [0, FOOT, z] });
      const za = k > 0 ? AB - 1.0 : -END;
      const zb = k > 0 ? END : -(AB - 1.0);
      band(b, 0, W, za, zb, () => -0.3, (z2) => f(z2) - slab, render, 10);
    }
    // the beams, span by span
    const sup = [-(AB - 0.5), ...piers, AB - 0.5];
    for (let i = 0; i < sup.length - 1; i++) {
      const za = sup[i] - 0.3;
      const zb = sup[i + 1] + 0.3;
      for (const x of [-3.3, -1.65, 0, 1.65, 3.3]) {
        b.beam([x, f(za) - slab - beamD / 2, za], [x, f(zb) - slab - beamD / 2, zb], 0.32, beamD, tint(conc, 0.02));
      }
    }
    // slab, carriageway, kerbed pavements and the fascia beams on the faces
    band(b, 0, W, -END, END, (z) => f(z) - slab, (z) => f(z) - 0.06, conc, 30);
    band(b, 0, W - 2.8, -END, END, (z) => f(z) - 0.08, (z) => f(z) + 0.01, mix(P.asphalt, P.concrete, 0.25), 30);
    b.sym((k) => {
      band(b, k * (W / 2 - 0.7), 1.4, -END, END, (z) => f(z) - 0.08, (z) => f(z) + 0.14, tint(conc, 0.06), 30);
      band(b, k * (W / 2 + 0.06), 0.12, -(AB + 0.4), AB + 0.4, (z) => f(z) - slab - 0.5, (z) => f(z) + 0.15, tint(render, 0.04), 16);
    });

    // railings: square posts, a capping rail and cast panels with openings
    const zR = END - 0.5;
    const posts = steps(14, -zR, zR);
    b.sym((k) => {
      const x = k * (W / 2 - 0.12);
      band(b, x, 0.24, -zR, zR, (z) => f(z) + 0.95, (z) => f(z) + 1.08, tint(conc, 0.08), 28);
      const ps: number[] = [];
      for (const z of posts) boxSoup(ps, x - 0.15, x + 0.15, f(z) + 0.1, f(z) + 1.18, z - 0.15, z + 0.15);
      soup(b, ps, tint(conc, 0.1));
      for (let i = 0; i < posts.length - 1; i++) {
        const za = posts[i] + 0.15;
        const zb = posts[i + 1] - 0.15;
        const pts: ZY[] = [[za, f(za) + 0.14], [zb, f(zb) + 0.14], [zb, f(zb) + 0.95], [za, f(za) + 0.95]];
        const hole: ZY[] = [[za + 0.25, f(za + 0.25) + 0.38], [zb - 0.25, f(zb - 0.25) + 0.38], [zb - 0.25, f(zb - 0.25) + 0.78], [za + 0.25, f(za + 0.25) + 0.78]];
        side(b, pts, 0.1, render, x, { holes: [hole] });
      }
      // electric lamps on the posts at the ends of the river spans
      for (const z of [-7.2, 7.2]) lamp(b, x + k * 0.05, f(z) + 1.18, z, f(z));
    });

    // a rickshaw on the bridge, a covered boat beneath
    b.group({ at: [-1.6, f(4.6), 4.6], rotY: Math.PI }, () => rickshaw(b, P.lacquerBlack));
    boat(b, 'covered', [-2.2, 0, 0.4]);
    b.tree(7.5, { kind: 'round', at: [-5.0, 0, -14.0] });
    b.tree(7.0, { kind: 'round', at: [5.0, 0, 14.4] });
  },
};
