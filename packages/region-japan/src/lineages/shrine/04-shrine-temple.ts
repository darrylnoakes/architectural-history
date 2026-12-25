import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, basin, bellTower, buddhistHall, fence, gravel, holyGround, honden, lantern, openHall, plainRoof, romon, sideShrine, tahoto } from './shared';

const HZ = -17.4;

export const shrineTemple: BuildingDef = {
  id: 'shrine-temple',
  name: 'Shrine and temple together',
  style: 'Kamakura and Muromachi, gods with buddhas',
  date: '1308',
  summary:
    'For a thousand years most people saw no need to choose between gods and buddhas. The local god was explained as a form taken by a buddha to help the people here, so the two share one precinct: beside the shrine stand a Buddhist hall, a small pagoda and a bell, and monks read scriptures to the god. ' +
    'The main hall has been renewed in the flowing form with a finer hand. Its best work is in the frog-leg struts, carved with leaves and flowers. ' +
    'In 1571 Oda Nobunaga’s army burnt the great shrine of Hiyoshi with the temples of Mount Hiei. Many village shrines have a tradition of being burnt in those years, not all of it certain; this one is imagined among them.',
  materials: ['cypress', 'cypress bark', 'reed thatch', 'white plaster', 'boards held down with stones'],
  modelledOn:
    'The main hall after the west hall of Namura Shrine, Ryuo, Shiga, raised in 1308, with a thought of Osasahara Shrine, Yasu (1414), for the wealth of carving; the vermilion here is generic. The thatched gate recalls the later one at Namura. The Buddhist buildings are of ordinary types.',
  lookFor: [
    { label: 'Frog-leg strut (kaerumata)', note: 'A block with spread legs between two beams, once a plain wedge, now cut through and filled with carved leaves. Dated ones help to date a hall.', at: [0, 3.75, HZ + 4.3] },
    { label: 'Many-treasure pagoda (tahoto)', note: 'Square below and round above, with a white plaster dome between: a form of the esoteric sects, found only in Japan.', at: [-13.5, 5.6, 10.6] },
    { label: 'Buddhist hall', note: 'It held the image of the buddha of whom the god was thought to be a form.', at: [-11.4, 2.6, -0.6] },
    { label: 'Bell', note: 'A temple bell in a shrine: a sign of how closely the two were joined. The order of 1868 that parted them named bells among the things to be taken away.', at: [-13.5, 2.6, 19.6] },
    { label: 'Two-storey gate (romon)', note: 'It looks like two storeys but has one roof; the upper one is mostly show. Guardians sit behind the bars.', at: [2.6, 5.3, 20] },
  ],
  influences: ['wayo'],
  build(b) {
    holyGround(b);
    const wood = P.hinokiAged;
    const red = mix(P.shuNuri, P.bengara, 0.25);

    gravel(b, 0, 22.6, 3.6, 14.4, P.gravel);
    gravel(b, 0, 4, 9, 21, mix(P.gravel, P.earth, 0.25), 0.05);
    gravel(b, -8, 7, 8, 2.2, mix(P.gravel, P.earth, 0.25), 0.045);

    honden(b, {
      at: [0, 0, HZ], W: 5.8, D: 3.2, xs: [-2.9, -0.95, 0.95, 2.9], floor: 1.3, wallH: 2.35, rise: 2.3, front: 2.0, kohai: [-1.4, 1.4], steps: 2.2,
      timber: red, wall: P.shikkui, door: tint(P.hinokiAged, -0.12), rail: red, paint: [P.cladGreen, P.shikkui, P.gold],
    });
    fence(b, [[[-1.2, -11.4], [-6, -11.4], [-6, -21.2], [6, -21.2], [6, -11.4], [1.2, -11.4]]], 1.4, wood, { gap: 0.2, cap: P.sugiBoard });
    sideShrine(b, [9.3, 0, -14.6], red, { wall: P.shikkui });
    sideShrine(b, [12.9, 0, -14.6], wood);

    // the open worship hall, five bays of plain posts
    openHall(b, {
      at: [0, 0, -4.2], xs: [-4.2, -2.1, 0, 2.1, 4.2], zs: [-2.1, 2.1], floor: 0.6, h: 2.6, timber: wood, steps: ['+z', '-z'], rail: wood,
      roof: (at, w, d) => plainRoof(b, { at, w, d, rise: 2.1, overhang: 1.2, edge: 0.22, color: P.hiwada, under: wood, gable: wood, gableAt: 0.28, verge: 0.55, ridge: P.ibushiTileOld }),
    });
    b.collider(8.8, 4.6, { at: [0, 0, -4.2] });

    // ---- the buddhas' side
    buddhistHall(b, { at: [-13, 0, -4], timber: wood, wall: P.shikkuiAged, roof: 'bark' });
    tahoto(b, { at: [-13.5, 0, 8.5], timber: red, wall: P.shikkui, bark: true });
    bellTower(b, { at: [-13.5, 0, 19], timber: wood, roof: P.kokera });

    // ---- the priests' house: board roof held by poles and stones, a veranda, a brushwood fence
    b.group({ at: [13.4, 0, -1.2] }, () => {
      const W = 5.4, D = 9, H = 2.5;
      b.box(W, 0.16, D, wood, { at: [0, 0.34, 0], ...Q });
      b.box(W - 0.1, H - 0.5, D - 0.1, P.tsuchikabe, { at: [0, 0.5, 0] });
      for (const z of [-4.5, -2.25, 0, 2.25, 4.5]) b.sym((s) => b.box(0.16, H, 0.16, wood, { at: [(s * W) / 2, 0, z] }));
      b.sym((s) => b.box(0.18, 0.18, D + 0.2, wood, { at: [(s * W) / 2, H - 0.18, 0] }));
      for (const z of [-3.4, -1.1, 1.1]) b.panel(1.9, 1.7, z === -1.1 ? P.shojiPaper : P.sugiBoard, { at: [-W / 2 + 0.03, 0.55, z], facing: '-x', depth: 0.05 });
      b.panel(1.2, 1.9, P.windowDark, { at: [-W / 2 + 0.03, 0.5, 3.4], facing: '-x', depth: 0.05, glow: false });
      b.panel(1.6, 0.7, P.sugiBoard, { at: [0, 1.4, D / 2 - 0.03], facing: '+z', depth: 0.05 });
      b.panel(1.6, 0.7, P.sugiBoard, { at: [W / 2 - 0.03, 1.4, -1], facing: '+x', depth: 0.05 });
      b.box(0.9, 0.08, 6.6, wood, { at: [-W / 2 - 0.45, 0.42, -1.1] });
      for (const z of [-4.2, -1.1, 2]) b.box(0.1, 0.42, 0.1, wood, { at: [-W / 2 - 0.82, 0, z] });
      b.gable(W, D, 1.35, P.kokera, { at: [0, H, 0], ridge: 'z', overhang: 0.8, thick: 0.1, wall: P.tsuchikabe });
      b.box(0.35, 0.12, D + 1.5, P.sugiBoard, { at: [0, H + 1.42, 0] });
      // poles along the slope with stones on them
      for (const u of [0.35, 0.72]) b.sym((s) => {
        const x = s * u * (W / 2 + 0.7), y = H + 1.35 * (1 - (u * (W / 2 + 0.7)) / (W / 2)) + 0.13;
        b.box(0.09, 0.08, D + 1.4, P.hinokiAged, { at: [x, y, 0] });
        for (let i = 0; i < 4; i++) b.box(0.3, 0.17, 0.26, P.ishigaki, { at: [x, y + 0.05, -4.2 + i * 2.8], rotY: i });
      });
    });
    b.collider(5.8, 9.2, { at: [13.4, 0, -1.2] });

    romon(b, { at: [0, 0, 18], timber: wood, wall: P.shikkuiAged, rail: wood, roof: 'thatch', bars: P.sugiBoard });
    // the torii with little steadying posts belongs to the shrines that shared their ground with buddhas
    b.torii(4.0, 5.2, P.shuNuri, { at: [0, 0, 26], style: 'ryobu', cap: P.black, base: P.black, r: 0.24 });
    lantern(b, 2.6, -8.8, 2.2, true);
    basin(b, [6.8, 0, 22.6], wood);
    // stupa stones and a row of small stone buddhas by the pagoda
    for (let i = 0; i < 5; i++) {
      b.box(0.34, 0.5, 0.2, P.ishigakiMoss, { at: [-17.4, 0, 12.8 + i * 0.6] });
      b.sphere(0.13, P.ishigakiMoss, { at: [-17.4, 0.6, 12.8 + i * 0.6], segs: 6 });
    }
  },
};
