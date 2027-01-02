import { P, colossus, datePalm, sycamoreFig, tint, type BuildingDef } from '@ah/kit';
import { Tri, Village, paint, relief, reliefOf } from './shared';

export const pillarTemple: BuildingDef = {
  id: 'pillar-temple',
  name: 'Limestone temple with a pillared front',
  style: 'Middle Kingdom',
  date: 'c. 1950 BC',
  summary:
    'The god has a stone house at last. Kings of the twelfth dynasty come from the south, and they rebuild the brick shrines of its towns in fine limestone. ' +
    'It is still small and very plain: six square pillars, a hall, and three chapels side by side for the god and his companions. ' +
    'Two ideas from older buildings are now fixed in stone and will stay to the end, the roll that runs along every edge like a binding rope, and the hollow cornice like a row of bending palm leaves. ' +
    'Around it everything else, priests’ houses and the yard wall, remains mud brick.',
  materials: ['limestone', 'mineral paints on relief', 'cedar doors', 'mud brick for the houses and the wall'],
  modelledOn:
    'No temple of this kind stands complete in the district. Carved blocks of Senwosret I (about 1956 to 1911 BC) come from Koptos, and he and Senwosret III also built at Tod and Medamud near Thebes. The three chapels behind a pillared front follow the small temple at Medinet Madi in the Fayum, built under Amenemhat III and IV, but wider, and with square pillars in place of its two papyrus columns.',
  lookFor: [
    { label: 'Square pillars', note: 'Plain piers without a capital. The Middle Kingdom loved them, and also cut their corners off to make eight and sixteen sides.', at: [5.0, 3.0, 11.0] },
    { label: 'Hollow cornice (cavetto)', note: 'The wall ends in a curve that swings out to a flat edge. In brick and reed times this was probably a fringe of palm or reed tops.', at: [-6, 6.0, 11.0] },
    { label: 'Roll moulding (torus)', note: 'A round bar down each corner and under the cornice, like the tied bundle of reeds at the edge of a mat wall.', at: [9.8, 3.0, 11.1] },
    { label: 'Three chapels', note: 'Three narrow rooms with a door each, for three gods or three images of one. The roof is left off here to show them.', at: [0, 3.2, -9.5] },
    { label: 'Painted relief', note: 'Every wall was carved in very low relief and then painted. The panels here stand for the scenes of king and god.', at: [10.1, 3.0, -3.0] },
  ],
  build(b) {
    const s = P.thebanLimestone, pale = tint(s, 0.03), H = 5.3, bt = 0.06;
    const rel = reliefOf({ ...paint('new'), stone: s, pale });
    // ---- the temple, 20 x 26 m (z -15 to 11): four walls, leaning outside and upright within
    const zc = -2, D = 26, W = 20, t = 1.5;
    const side = { batter: { front: bt }, torus: false };
    b.box(W + 1.2, 0.18, D + 1.2, pale, { at: [0, 0, zc] });
    b.sym((k) => {
      b.batterWall(D, H, t, s, { at: [k * (W / 2 - t / 2), 0, zc], rotY: (k * Math.PI) / 2, batter: { front: bt, side: bt } });
      relief(b, (x, y, o) => [k * (W / 2 - bt * y + o), y, zc - k * x], 22, 0.9, 4.6, 13, 3, rel);
      // the rolls down the four corners
      for (const z of [zc - D / 2, zc + D / 2]) b.beam([k * W / 2, 0, z], [k * (W / 2 - bt * H), H, z - Math.sign(z - zc) * bt * H], 0.26, 0.26, pale);
    });
    b.batterWall(W - 2 * t, H, t, s, { at: [0, 0, zc - D / 2 + t / 2], rotY: Math.PI, ...side });
    relief(b, (x, y, o) => [-x, y, zc - D / 2 + bt * y - o], 15.5, 0.9, 4.6, 9, 3, rel);
    // ---- the front: six square pillars under one beam, a shady porch, then the wall with the door
    const zp = zc + D / 2 - 0.8;
    b.egyptColumn(0.5, H - 0.75, pale, { at: [0, 0.1, zp], xs: [-7, -4.3, -1.55, 1.55, 4.3, 7], form: 'square', bands: [P.reliefRed] });
    b.box(W - 2 * t + 0.1, 0.65, 1.1, s, { at: [0, H - 0.65, zp] });
    b.batterWall(W - 2 * t, H, 1.2, s, { at: [0, 0, 5.6], batter: 0, door: { w: 1.7, h: 3.4, color: P.cedarMast, frame: pale, through: true } });
    b.sym((k) => { relief(b, (x, y, o) => [k * 5 + x, y, 6.2 + o], 6, 0.9, 4.1, 4, 3, rel); b.box(0.12, 3.2, 0.85, P.cedarMast, { at: [k * 0.85, 0, 4.7], jitter: false }); });
    const top = W - 2 * bt * H, topD = D - 2 * bt * H;
    b.cavetto(top, 0.75, s, { at: [0, H, zc], d: topD, lid: false, leaves: [P.egyptianBlue, pale, P.reliefRed, pale], leafW: 0.8, disc: { w: 2.6, color: P.reliefYellow, spot: P.reliefRed }, low: true });
    // the roof of the porch is always on; behind it the slabs are left off when the building is shown open
    b.box(top - 0.8, 0.3, 5.4, pale, { at: [0, H, 7.95] });
    if (!b.cutaway) b.box(top - 0.8, 0.3, 19.6, pale, { at: [0, H, -4.55] });
    else {
      b.batterWall(W - 2 * t, 4.7, 0.9, s, { at: [0, 0, -4.6], batter: 0 });
      const T = new Tri();
      for (const x of [-5.6, 0, 5.6]) T.quad([x - 0.75, 0.15, -4.12], [x + 0.75, 0.15, -4.12], [x + 0.75, 3, -4.12], [x - 0.75, 3, -4.12]);
      T.put(b, tint(P.cedarMast, -0.06), { jitter: false });
      b.sym((k) => b.box(0.9, 4.7, 8.6, s, { at: [k * 2.8, 0, -9.3] }));
      b.egyptColumn(0.42, 4.7, pale, { at: [0, 0.15, 0.4], xs: [-5.2, -1.9, 1.9, 5.2], form: 'polygonal', sides: 8, shaftBand: P.reliefYellow });
      for (const x of [-5.6, 0, 5.6]) { b.box(1.3, 1, 1.3, P.aswanGranite, { at: [x, 0.15, -11.2] }); b.loose(() => b.box(0.9, 1.5, 0.9, x ? P.cedarMast : P.giltElectrum, { at: [x, 1.15, -11.2] })); }
    }
    // ---- a paved way and two seated kings, blocks without faces
    b.box(3, 0.1, 13, tint(s, -0.02), { at: [0, 0, 17.6] });
    b.sym((k) => colossus(b, 3.4, [k * 3.4, 0, 13.6], 0, { color: P.thebanLimestone, band: P.reliefYellow }));
    // ---- the yard: a mud-brick wall 44 x 52 m, its gate on the axis, and the priests' houses
    const X = 22, Z0 = -21, Z1 = 25, mud = P.mudPlasterNile;
    b.sym((k) => {
      b.batterWall(Z1 - Z0, 3.4, 1.5, mud, { at: [k * X, 0, (Z0 + Z1) / 2], rotY: Math.PI / 2, batter: 0.06, top: 0.2 });
      b.batterWall(X - 2.2, 3.4, 1.5, mud, { at: [k * (X + 3.6) / 2, 0, Z1], batter: 0.06, top: 0.2 });
      b.batterWall(1.7, 4.4, 2.2, s, { at: [k * 2.2, 0, Z1], batter: { front: 0.04, back: 0.04 } });
    });
    b.box(6, 0.7, 2.0, s, { at: [0, 4.0, Z1] });
    b.cavetto(6.1, 0.65, s, { at: [0, 4.7, Z1], d: 2.0 });
    b.batterWall(X * 2 + 1.5, 3.4, 1.5, mud, { at: [0, 0, Z0], batter: 0.06, top: 0.2 });
    const V = new Village(b), a = Math.PI / 2, lime = P.limewashNile;
    for (const [z, h, c] of [[-14.5, 2.8, mud], [-8, 2.9, lime], [-1.5, 2.8, mud], [5, 2.9, lime]] as const) {
      V.room(-18.6, 0, z, 5.4, 5, h, a, c, { win: 2 });
      V.wall(-16, z + 3, -13.2, z + 3, 0, 1.5, mud);
    }
    V.wall(-13.2, 8, -13.2, 1.2, 0, 1.5, mud).wall(-13.2, -0.2, -13.2, -11.6, 0, 1.5, mud);
    V.oven(-14.4, 0, 6.6, a).oven(-14.4, 0, -6.8, a).stack(-14.6, 0, -0.6, 1.2);
    V.room(17.6, 0, 16.8, 7, 5, 3, -a, mud, { win: 1 });
    V.put();
    b.silo(1.4, 3.3, mud, { at: [17, 0, 8.6], rotY: -1.2 });
    b.silo(1.4, 3.3, mud, { at: [17, 0, 4.8], rotY: -1.2 });
    sycamoreFig(b, 7.6, [16.4, 0, -4.6], { seed: 6 });
    datePalm(b, 9.5, [17.4, 0, -14.6], { seed: 2 });
    datePalm(b, 8, [-16.8, 0, 16.6], { seed: 9 });
    // ---- night: a lamp by the door
    b.loose(() => b.sym((k) => b.box(0.24, 0.3, 0.24, P.reliefYellow, { at: [k * 1.35, 1.6, 6.45], glow: true, jitter: false })));
    b.light([0, 0.2, 7.4], 4.4, 0xffb066);
    // ---- walkers
    b.sym((k) => {
      b.collider(t, D, { at: [k * (W / 2 - t / 2), 0, zc] }).collider(1.5, Z1 - Z0, { at: [k * X, 0, 2] }).collider(X - 1.4, 1.8, { at: [k * (X + 1.4) / 2, 0, Z1] });
      b.collider(7.6, 1.2, { at: [k * 4.7, 0, 5.6] }).collider(1.6, 2, { at: [k * 3.4, 0, 13.6] });
    });
    b.collider(17, 13, { at: [0, 0, -8.5] }).collider(45, 1.5, { at: [0, 0, Z0] }).collider(5, 24, { at: [-18.6, 0, -5] }).collider(5, 7, { at: [17.6, 0, 16.8] }).collider(2.8, 6.6, { at: [17, 0, 6.7] });
  },
};
