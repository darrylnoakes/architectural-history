import { P, linspace, pine, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { EMBER, ground, hoop, smoke, tub, worker } from './shared';

/*
 * A sake brewery, about 1780. On the street: the brewer's town house (left), a plastered wall and a
 * gate (right). Behind: the great fermenting storehouse, 24 m long, and the lower kettle house. The
 * cut-away takes off the storehouse's roof and the upper part of its front wall. Revision of 1900: a
 * brick chimney.
 */

const HOUSE = { x: -10.4, w: 15.6, z1: 12.2, d: 8, h: 4.5 };
const KURA = { x: -6.6, w: 24, z: -7.6, d: 9, h: 6.3 };
const KETTLE = { x: 11.6, w: 10, z: -7.4, d: 8.6, h: 4.3 };

export const brewery: BuildingDef = {
  id: 'brewery',
  name: 'Sake brewery',
  style: 'Edo merchant’s brewery',
  date: 'c. 1780',
  summary:
    'Rice, turned into money: a brewer bought in the rice of the plain and sold it as sake. His house stands on the street, and behind it is a long, high storehouse with thick walls of earth and white plaster, which keep out fire and hold the cold that slow brewing needs. ' +
    'The work was done in winter, by gangs of men from farming villages, some of them in the snow country to the north, whose own fields lay idle. ' +
    'The rice was steamed over a great kettle, fermented for about a month in cedar tubs taller than a man, and pressed in cloth bags under a beam hung with stones. ' +
    'The other trade of the district was weaving: silk crepe (hama-chirimen) was begun round Nagahama in the 1750s.',
  materials: ['timber frame', 'thick earth walls with lime plaster', 'charred cedar boards', 'grey pantiles', 'cedar tubs hooped with bamboo'],
  modelledOn:
    'Generic, after the breweries of the Omi plain, several of which still brew in storehouses of the Edo and Meiji periods. The brewing follows Edo-period pictures of the work',
  influences: ['pantile'],
  revisions: [
    { year: 1900, note: 'A square brick chimney now draws the kettle’s fire, which burns coal. For the next sixty years such chimneys mark the breweries of the old towns from a distance.' },
  ],
  lookFor: [
    { label: 'Cedar ball (sugidama)', note: 'A ball of cedar sprigs hung under the eave when the new sake is ready. It goes up green and turns brown over the year.', at: [-6.4, 2.6, 13.3] },
    { label: 'Storehouse (kura)', note: 'Walls of earth a foot thick on a timber frame, plastered white, with few and small openings; the charred boards below take the splashing rain.', at: [-14, 5, -2.9] },
    { label: 'Fermenting tubs', note: 'The mash is built up in stages in tubs about two metres high, and worked with long paddles from the staging.', at: [-10.6, 2.3, -6.0] },
    { label: 'Press (fune)', note: 'Bags of mash are piled in the box and squeezed by a long beam, weighted at its far end with stones.', at: [1.6, 2.2, -7.2] },
    { label: 'Kettle house', note: 'Rice is steamed at dawn in a slatted tub over an iron kettle; the steam leaves by the louver on the ridge.', at: [10, 1.8, -2.8] },
  ],
  build(b) {
    const wood = b.pick([P.bengara, tint(P.bengara, -0.04)]);
    const tile = P.ibushiTile;
    const ridgeC = P.ibushiTileOld;
    const brick = b.since(1900);
    ground(b, [[-19.4, 13.7], [-19.4, -13.4], [19.4, -13.4], [19.4, 13.7]], tint(P.earth, 0.08));
    const roof = (x: number, y: number, z: number, w: number, d: number, h: number, wall: number, o?: { soffit?: number; mukuri?: number }): void => {
      b.curvedRoof(w, d, h, tile, { at: [x, y, z], form: 'xuanshan', ridge: 'x', mukuri: o?.mukuri ?? 0.05, overhang: 0.75, verge: 0.4, thick: 0.13, ridgeEnds: 'oni', ridgeH: 0.4, ridgeW: 0.28, ridgeColor: ridgeC, wall, soffit: o?.soffit, segs: 3 });
    };

    // ---- the house on the street
    const h = HOUSE;
    const hz = h.z1 - h.d / 2;
    const f = h.z1;
    b.box(h.w, h.h, h.d, P.jurakuWall, { at: [h.x, 0, hz] });
    b.box(h.w - 0.02, 1.35, 0.1, P.shikkui, { at: [h.x, 3.1, f] });
    roof(h.x, h.h, hz, h.w, h.d, 2.2, P.jurakuWall, { mukuri: 0.08, soffit: P.sugiBoard });
    b.eaveSkirt(h.w, h.d, 1.1, 0.45, tile, { at: [h.x, 2.7, hz], only: ['+z'], sag: 0, thick: 0.1, soffit: P.sugiBoard });
    for (const x of linspace(4, -5.8, 5.8)) b.lattice(1.7, 0.6, P.shikkui, { at: [h.x + x, 3.45, f + 0.05], facing: '+z', preset: 'mushiko' });
    b.box(h.w, 0.2, 0.18, wood, { at: [h.x, 2.42, f + 0.04] });
    b.box(h.w, 0.16, 0.3, P.ishigaki, { at: [h.x, 0, f + 0.04] });
    const door = h.x + 4;
    for (const x of [-7.7, -5.2, -2.7, -0.2, 2.5, 5.4, 7.7]) b.box(0.16, 2.5, 0.2, wood, { at: [h.x + x, 0, f + 0.04] });
    for (const x of [-6.45, -3.95, -1.45, 1.15]) {
      b.lattice(2.25, 1.7, wood, { at: [h.x + x, 0.68, f + 0.05], facing: '+z', preset: 'koshi' });
      b.box(2.25, 0.5, 0.1, wood, { at: [h.x + x, 0.17, f + 0.05] });
    }
    b.box(2.75, 2.25, 0.06, P.black, { at: [door, 0.16, f + 0.02], jitter: false });
    b.loose(() => b.noren(2.6, 0.8, P.norenIndigo, { at: [door, 1.6, f + 0.16], facing: '+z', crest: 'ring' }));
    b.lattice(1.9, 2.2, wood, { at: [h.x + 6.55, 0.17, f + 0.05], facing: '+z', preset: 'shoji', cells: [4, 6] });
    // the cedar ball under the eave
    b.box(0.03, 0.25, 0.03, P.oakDark, { at: [door, 2.65, f + 0.95], jitter: false });
    b.blob(0.34, 0x6d6a3c, { at: [door, 2.34, f + 0.95], detail: 1 });
    // the back of the house, and its garden side
    for (const x of [-5.6, -3.7]) b.lattice(1.8, 1.8, wood, { at: [h.x + x, 0.5, f - h.d - 0.03], facing: '-z', preset: 'shoji', cells: [3, 4] });
    b.panel(1.6, 2.1, P.oakDark, { at: [door, 0, f - h.d], facing: '-z' });
    b.veranda(5, 0.2, 1.0, P.hinokiAged, { at: [h.x - 4.6, 0, f - h.d + 0.1], only: ['-z'], h: 0.45 });
    b.panel(1.4, 0.8, P.windowDark, { at: [h.x + 1, 3.2, f - h.d], facing: '-z' });
    for (const x of linspace(6, -h.w / 2 + 0.1, h.w / 2 - 0.1)) b.box(0.15, h.h, 0.1, wood, { at: [h.x + x, 0, f - h.d - 0.02] });

    // ---- the plastered street wall and the cart gate
    b.plasterWall(21.4, 2.4, { at: [8.3, 0, f], boards: P.yakisugi, boardsTo: 0.45, t: 0.35, gate: { w: 3.2, at: 1.4, h: 2.7, leaves: false, color: P.oakDark } });
    for (const x of [-19.2, 19.1]) b.box(0.25, 2.2, 25.4, P.tsuchikabe, { at: [x, 0, -0.6] });
    for (const x of [-19.2, 19.1]) b.box(0.55, 0.14, 25.6, ridgeC, { at: [x, 2.2, -0.6] });
    b.box(38.3, 2.2, 0.25, P.tsuchikabe, { at: [0, 0, -13.2] });
    b.box(38.6, 0.14, 0.55, ridgeC, { at: [0, 2.2, -13.2] });

    // ---- the fermenting storehouse
    const k = KURA;
    const kf = k.z + k.d / 2;
    const kb = k.z - k.d / 2;
    const T = 0.35;
    const lo = 2.4;
    const white = P.shikkui;
    b.box(k.w, 0.08, k.d, tint(P.earth, -0.06), { at: [k.x, 0.03, k.z] });
    b.box(k.w, k.h, T, white, { at: [k.x, 0, kb + T / 2] });
    b.sym((s) => b.box(T, k.h, k.d - T * 2, white, { at: [k.x + s * (k.w / 2 - T / 2), 0, k.z] }));
    b.box(k.w + 0.14, lo, 0.1, P.yakisugi, { at: [k.x, 0, kb - 0.03] });
    b.sym((s) => b.box(0.1, lo, k.d + 0.1, P.yakisugi, { at: [k.x + s * (k.w / 2 + 0.03), 0, k.z] }));
    // the front, with the wide doorway; its upper part goes in the cut-away
    const dx = k.x + 3;
    const front = (x0: number, x1: number): void => {
      b.box(x1 - x0, 1.1, T, white, { at: [(x0 + x1) / 2, 0, kf - T / 2] });
      b.box(x1 - x0, 1.1, 0.1, P.yakisugi, { at: [(x0 + x1) / 2, 0, kf + 0.03] });
    };
    front(k.x - k.w / 2, dx - 1.2);
    front(dx + 1.2, k.x + k.w / 2);
    for (const x of linspace(5, k.x - 9, k.x + 9)) {
      b.panel(0.75, 0.85, P.windowDark, { at: [x, 4.4, kb], facing: '-z' });
      b.box(1.0, 0.1, 0.4, ridgeC, { at: [x, 5.35, kb - 0.15] });
    }
    b.sym((s) => b.panel(0.8, 0.9, P.windowDark, { at: [k.x + s * k.w / 2, 5.0, k.z], facing: s > 0 ? '+x' : '-x', depth: 0.09 }));
    // inside: two rows of tubs, the staging between them, the frame
    for (const x of linspace(6, k.x - 10.4, k.x + 0.4)) {
      for (const z of [k.z - 2.7, k.z + 1.4]) tub(b, 0.98, 1.95, [x, 0.1, z], { fill: tint(P.cream, -0.02), color: tint(P.hinokiAged, 0.06), hoops: z < k.z ? [0.7] : undefined });
    }
    b.box(12.4, 0.1, 1.5, P.sugiBoard, { at: [k.x - 5, 1.35, k.z - 0.65] });
    for (const x of linspace(6, k.x - 11, k.x + 1)) for (const z of [-1.3, 0]) b.box(0.12, 1.35, 0.12, P.oakDark, { at: [x, 0, k.z + z] });
    for (const [x, z, r] of [[k.x - 8.2, k.z - 0.8, Math.PI], [k.x - 3.6, k.z - 0.5, 0]] as [number, number, number][]) {
      worker(b, [x, 1.45, z], r, P.norenIndigo, { bow: 0.12 });
      b.beam([x, 2.6, z + (r ? -0.3 : 0.3)], [x + 0.2, 2.0, z + (r ? -1.7 : 1.5)], 0.05, 0.05, P.bamboo);
    }
    for (const x of linspace(5, k.x - 9, k.x + 9)) {
      b.box(0.24, k.h, 0.24, P.oakDark, { at: [x, 0, kb + 0.55] });
      b.beam([x, k.h - 0.1, kb + 0.4], [x, k.h - 0.1, kf - 0.4], 0.24, 0.3, P.oakDark);
    }
    // the press: a box of bags under a long beam hung with stones
    const px = k.x + 9.2;
    b.box(2.6, 1.1, 1.2, P.hinokiAged, { at: [px - 1, 0.1, k.z + 0.4] });
    b.loose(() => { b.box(2.2, 0.3, 0.9, P.cream, { at: [px - 1, 1.2, k.z + 0.4] }); });
    b.box(1.5, 0.35, 0.5, P.oakDark, { at: [px - 1, 1.5, k.z + 0.4] });
    b.sym((s) => b.box(0.3, 2.6, 0.25, P.oakDark, { at: [px + 1.2, 0, k.z + 0.4 + s * 0.4] }));
    b.beam([px + 1.6, 2.15, k.z + 0.4], [px - 5.0, 1.72, k.z + 0.4], 0.34, 0.36, P.keyaki);
    for (const [i, x] of [-3.4, -4.0, -4.6].entries()) {
      b.box(0.05, 0.75, 0.05, P.reed, { at: [px + x, 1.05, k.z + 0.4] });
      b.blob(0.32, P.ishigaki, { at: [px + x, 0.85 - i * 0.05, k.z + 0.4], stretch: [0.9, 1.1, 1], detail: 0 });
    }
    tub(b, 0.55, 0.7, [px - 2.7, 0.08, k.z + 1.5], { fill: P.cream, segs: 9 });
    worker(b, [px - 0.8, 0.08, k.z + 1.7], Math.PI, P.wattle, { bow: 0.2 });

    // ---- the kettle house: a big doorway, an iron kettle on a clay hearth, a louver on the ridge
    const s = KETTLE;
    const sf = s.z + s.d / 2;
    b.box(s.w, s.h, T, P.shikkuiAged, { at: [s.x, 0, s.z - s.d / 2 + T / 2] });
    b.sym((q) => b.box(T, s.h, s.d, P.shikkuiAged, { at: [s.x + q * (s.w / 2 - T / 2), 0, s.z] }));
    b.sym((q) => b.box(2.2, s.h, T, P.shikkuiAged, { at: [s.x + q * (s.w / 2 - 1.1), 0, sf - T / 2] }));
    b.box(s.w - 4.4, 1.1, T, P.shikkuiAged, { at: [s.x, s.h - 1.1, sf - T / 2] });
    b.sym((q) => b.box(0.1, 1.9, s.d + 0.1, P.yakisugi, { at: [s.x + q * (s.w / 2 + 0.03), 0, s.z] }));
    b.sym((q) => b.box(2.2, 1.9, 0.1, P.yakisugi, { at: [s.x + q * (s.w / 2 - 1.1), 0, sf + 0.03] }));
    b.box(s.w, 1.9, 0.1, P.yakisugi, { at: [s.x, 0, s.z - s.d / 2 - 0.03] });
    b.panel(1.5, 0.8, P.windowDark, { at: [s.x, 2.6, s.z - s.d / 2], facing: '-z' });
    b.box(s.w, 0.05, s.d, tint(P.earth, -0.06), { at: [s.x, 0.03, s.z] });
    const hx = s.x - 1.2;
    const kz = sf - 1.9;
    b.box(2.7, 0.95, 2.2, P.daub, { at: [hx, 0.05, kz] });
    b.panel(0.6, 0.55, EMBER, { at: [hx, 0.1, kz + 1.1], facing: '+z', shape: 'round', glow: true });
    b.light([hx, 0, sf + 0.3], 3.5, 0xff9a4a);
    b.cyl(0.95, 0.15, P.iron, { at: [hx, 1.0, kz], segs: 10 });
    tub(b, 0.8, 0.95, [hx, 1.12, kz], { fill: P.white, color: P.hinokiAged });
    worker(b, [hx + 1.9, 0.05, kz + 0.9], -2.0, P.norenIndigo);
    roof(s.x, s.h, s.z, s.w, s.d, 2.3, P.shikkuiAged);
    const ry = s.h + 2.25;
    b.box(2.6, 0.75, 1.3, P.oakDark, { at: [hx, ry, s.z] });
    b.gable(3.1, 1.9, 0.5, tile, { at: [hx, ry + 0.75, s.z], thick: 0.1, wall: P.oakDark });
    if (!brick) smoke(b, [hx + 0.4, ry + 1.2, s.z], 0.5, 0xe2e0da, 4);

    // ---- the yard: tubs scoured and turned up to dry, a well, casks, a pine
    const tubDown = (x: number, z: number, r: number, hh: number): void => {
      return b.loose(() => {
        b.cyl(r, hh, tint(P.hinokiAged, 0.06), { at: [x, 0.03, z], rTop: r * 0.9, segs: 12 });
        for (const q of [0.15, 0.55, 0.85]) hoop(b, r * (1 - 0.1 * q) + 0.03, 0.09, [x, hh * q, z]);
      });
    };
    tubDown(0.6, 1.5, 0.98, 1.95);
    tubDown(3.0, 1.9, 0.98, 1.95);
    tubDown(1.7, 3.8, 0.75, 1.1);
    b.loose(() => {
      b.group({ at: [5.6, 1.0, 1.2], rot: [0, 0, Math.PI / 2], rotY: 0.35 }, () => {
        b.cyl(0.9, 1.9, tint(P.hinokiAged, 0.06), { rTop: 1.0, segs: 12 });
        for (const q of [0.2, 0.6, 0.9]) hoop(b, 0.93 + 0.1 * q, 0.09, [0, 1.9 * q, 0]);
        b.cyl(0.9, 0.02, P.oakDark, { at: [0, 1.9, 0], segs: 12, jitter: false });
      });
    });
    worker(b, [4.0, 0, 0.6], 1.2, P.wattle, { bow: 0.3 });
    const cask = (at: Vec3): void => {
      return b.loose(() => {
        b.cyl(0.3, 0.55, P.reed, { at, segs: 8, rTop: 0.33 });
        hoop(b, 0.35, 0.07, [at[0], at[1] + 0.25, at[2]], P.oakDark, 8);
      });
    };
    for (let i = 0; i < 4; i++) cask([15.4 + i * 0.7, 0.03, f - 1.3]);
    for (let i = 0; i < 3; i++) cask([15.75 + i * 0.7, 0.6, f - 1.3]);
    for (let i = 0; i < 2; i++) cask([16.1 + i * 0.7, 1.17, f - 1.3]);
    const wx = 12.6, wz = 3.4;
    b.box(1.4, 0.8, 1.4, P.ishigaki, { at: [wx, 0, wz] });
    b.box(1.0, 0.03, 1.0, P.black, { at: [wx, 0.8, wz], jitter: false });
    b.sym((q) => b.box(0.14, 2.5, 0.14, P.oakDark, { at: [wx + q * 0.95, 0, wz] }));
    b.gable(2.6, 2.0, 0.6, tile, { at: [wx, 2.5, wz], thick: 0.1, wall: P.oakDark });
    pine(b, 4.6, [-16.6, 0, 0.9], { seed: 3 });
    b.tree(1.1, { at: [-13.6, 0, 1.2], kind: 'bush' });
    b.tree(0.9, { at: [-11.8, 0, 0.4], kind: 'bush' });

    b.collider(h.w, h.d, { at: [h.x, 0, hz] });
    b.collider(k.w, k.d, { at: [k.x, 0, k.z] });
    b.collider(s.w, s.d, { at: [s.x, 0, s.z] });
    b.collider(9.6, 0.4, { at: [2.6, 0, f] });
    b.collider(7.4, 0.4, { at: [15.2, 0, f] });

    // ---- the front wall and roof of the storehouse (off in the cut-away)
    if (!b.cutaway) {
      b.box(k.w, k.h - 2.6, T, white, { at: [k.x, 2.6, kf - T / 2] });
      for (const [x0, x1] of [[k.x - k.w / 2, dx - 1.2], [dx + 1.2, k.x + k.w / 2]]) {
        b.box(x1 - x0, 1.5, T, white, { at: [(x0 + x1) / 2, 1.1, kf - T / 2] });
        b.box(x1 - x0, lo - 1.1, 0.1, P.yakisugi, { at: [(x0 + x1) / 2, 1.1, kf + 0.03] });
      }
      b.box(2.4, 2.6, 0.12, P.oakDark, { at: [dx, 0, kf - 0.25] });
      for (const x of [k.x - 9, k.x - 4.5, k.x + 7.5]) {
        b.panel(0.75, 0.85, P.windowDark, { at: [x, 4.4, kf], facing: '+z' });
        b.box(1.0, 0.1, 0.4, ridgeC, { at: [x, 5.35, kf + 0.15] });
      }
      roof(k.x, k.h, k.z, k.w, k.d, 2.7, white);
    }

    // ---- 1900: the chimney
    if (brick) {
      const cx = 17.0, cz = -1.6;
      b.box(1.7, 1.2, 1.7, P.brickRed, { at: [cx, 0, cz], jitter: false });
      b.cyl(0.92, 13, P.brickRed, { at: [cx, 1.2, cz], rTop: 0.62, segs: 4, rotY: Math.PI / 4, jitter: false });
      b.box(1.1, 0.35, 1.1, tint(P.brickRed, -0.08), { at: [cx, 14.0, cz], jitter: false });
      for (const y of [5, 9]) b.box(1.3 - (y - 1.2) * 0.033 + 0.06, 0.12, 1.3 - (y - 1.2) * 0.033 + 0.06, P.iron, { at: [cx, y, cz], jitter: false });
      smoke(b, [cx, 14.4, cz], 0.55, 0xa8a5a0, 5, -1);
    }
  },
};
