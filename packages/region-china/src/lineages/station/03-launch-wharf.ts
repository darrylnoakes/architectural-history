import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { BOLLARDS, CANAL, HX, QUAY_STONE, bollards, boxes, canalBoat, canalQuay, clock, flag, quaySteps, rickshaw, strokes } from './shared';

/*
 * The treaty-port wharf of 1896 on the old quay (the canal behind, its face at z = -6): a customs
 * house of grey brick in the Western manner on the west, a godown on the east, and in the water a
 * timber pontoon reached by a gangway, where a steam launch waits with the passenger boats it tows
 * to Shanghai. The street is at +Z.
 */

/** The customs house. */
const CX = -11.0;
const CZ = 2.2;
const CW = 13.0;
const CD = 8.6;
const STOREY = 3.9;
const PLINTH = 0.5;
const EAVE = PLINTH + STOREY * 2;
/** The godown. */
const GX = 10.5;
const GZ = 1.4;
const GW = 15.0;
const GD = 9.0;
const GE = 5.2;
/** The pontoon. */
const PX = 1.5;
const PZ = -8.4;
const PL = 14.0;
const PD = 2.4;

function customsHouse(b: Builder, brick: number): void {
  const trim = P.whitewash;
  const z1 = CZ + CD / 2;
  const z0 = CZ - CD / 2;
  b.box(CW + 0.3, PLINTH, CD + 0.3, P.jinshanGranite, { at: [CX, 0, CZ] });
  b.box(CW, EAVE - PLINTH, CD, brick, { at: [CX, PLINTH, CZ] });
  // a white string course at the floor and a cornice at the eaves, quoins at the corners
  b.box(CW + 0.12, 0.2, CD + 0.12, trim, { at: [CX, PLINTH + STOREY - 0.1, CZ], jitter: false });
  b.box(CW + 0.3, 0.35, CD + 0.3, trim, { at: [CX, EAVE - 0.35, CZ], jitter: false });
  const quoins: [number, number, number, number, number, number][] = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let y = PLINTH + 0.2; y < EAVE - 0.6; y += 0.7) quoins.push([CX + sx * (CW / 2 - 0.2), y, CZ + sz * (CD / 2 - 0.2), 0.48, 0.32, 0.48]);
  boxes(b, quoins, tint(brick, 0.12));
  b.hip(CW + 0.8, CD + 0.8, 2.6, P.greyTile, { at: [CX, EAVE, CZ] });
  b.chimney(0.6, 1.8, 0.6, brick, { at: [CX - 3.5, EAVE + 0.8, CZ] });
  b.chimney(0.6, 1.8, 0.6, brick, { at: [CX + 3.5, EAVE + 0.8, CZ] });
  // tall sash windows under shallow arches, five bays front and back, two at each end
  const sash = { frame: P.white, bars: [2, 3] as [number, number], border: 0.09, shape: 'segmental' as const };
  for (const [z, f] of [[z1, '+z'], [z0, '-z']] as const) {
    for (let i = 0; i < 5; i++) {
      const x = CX - CW / 2 + 1.3 + i * ((CW - 2.6) / 4);
      for (const k of [0, 1]) {
        const y = PLINTH + k * STOREY + 0.75;
        if (k === 0 && i === 2 && f === '+z') continue;
        b.window(1.05, 2.1, { at: [x, y, z], facing: f, ...sash });
      }
    }
  }
  for (const [x, f] of [[CX + CW / 2, '+x'], [CX - CW / 2, '-x']] as const) {
    for (const zz of [-1.7, 1.7]) for (const k of [0, 1]) b.window(1.05, 2.1, { at: [x, PLINTH + k * STOREY + 0.75, CZ + zz], facing: f, ...sash });
  }
  // the entrance: a porch on two columns with a balcony over it, steps up, double doors
  b.panel(1.7, 2.7, P.lacquerBlack, { at: [CX, PLINTH, z1], facing: '+z', shape: 'segmental', depth: 0.08 });
  b.box(3.4, 0.25, 2.0, trim, { at: [CX, PLINTH + 3.0, z1 + 1.0] });
  b.sym((s) => b.column(0.17, 3.0, trim, { at: [CX + s * 1.5, PLINTH, z1 + 1.8], order: 'tuscan' }));
  b.stairs(3.0, PLINTH, 1.2, 3, P.jinshanGranite, { at: [CX, 0, z1 + 2.4] });
  b.box(3.4, PLINTH, 1.7, P.jinshanGranite, { at: [CX, 0, z1 + 0.95] });
  const rail: [number, number, number, number, number, number][] = [[CX, PLINTH + 3.25, z1 + 1.92, 3.4, 0.9, 0.08]];
  for (const s of [-1, 1]) rail.push([CX + s * 1.66, PLINTH + 3.25, z1 + 1.0, 0.08, 0.9, 1.9]);
  boxes(b, rail, P.castIron);
  b.window(1.05, 2.4, { at: [CX, PLINTH + STOREY + 0.45, z1], facing: '+z', ...sash, bars: [2, 4] });
  // a clock in the pediment-like gable over the door, and a board with the office's name
  clock(b, 0.9, [CX, EAVE - 1.25, z1 + 0.02], { facing: '+z' });
  b.box(2.8, 0.55, 0.08, P.lacquerBlack, { at: [CX, PLINTH + 3.3, z1 + 0.04] });
  strokes(b, 2.4, 0.45, P.gold, { at: [CX, PLINTH + 3.35, z1 + 0.1], facing: '+z', n: 4 });
  b.collider(CW, CD, { at: [CX, 0, CZ] });
}

function godown(b: Builder, timber: number): void {
  const wall = P.whitewashAged;
  b.box(GW + 0.2, 0.6, GD + 0.2, P.greyBrickDark, { at: [GX, 0, GZ] });
  b.box(GW, GE - 0.6, GD, wall, { at: [GX, 0.6, GZ] });
  b.gable(GW, GD, 2.6, P.greyTile, { at: [GX, GE, GZ], ridge: 'x', overhang: 0.5, wall });
  // big sliding plank doors to the quay and the street, small barred windows high up
  for (const [z, f] of [[GZ + GD / 2, '+z'], [GZ - GD / 2, '-z']] as const) {
    for (const x of [GX - 3.6, GX + 3.6]) {
      b.panel(2.8, 3.0, timber, { at: [x, 0.6, z], facing: f, depth: 0.12 });
      b.box(3.4, 0.12, 0.2, P.castIron, { at: [x, 3.6, z + (f === '+z' ? 0.12 : -0.12)] });
    }
    for (const x of [GX - 6.4, GX, GX + 6.4]) b.window(0.8, 0.7, { at: [x, 3.6, z], facing: f, frame: P.greyBrickDark, bars: [3, 1], border: 0.06 });
  }
  for (const [x, f] of [[GX + GW / 2, '+x'], [GX - GW / 2, '-x']] as const) b.window(0.8, 0.8, { at: [x, 3.7, GZ], facing: f, frame: P.greyBrickDark, bars: [3, 1], border: 0.06 });
  // a painted name along the side, in abstract strokes
  strokes(b, 6.0, 0.9, P.lacquerBlack, { at: [GX, GE - 1.0, GZ + GD / 2 + 0.01], facing: '+z', n: 5 });
  b.collider(GW, GD, { at: [GX, 0, GZ] });
  // bales of silk and cotton and crates by the quay doors
  const bales: [number, number, number, number, number, number][] = [];
  for (let i = 0; i < 6; i++) bales.push([GX - 6.6 + i * 1.0, 0, -4.4, 0.9, 0.8, 0.9]);
  for (let i = 0; i < 4; i++) bales.push([GX - 6.1 + i * 1.0, 0.8, -4.4, 0.9, 0.75, 0.9]);
  b.loose(() => { boxes(b, bales, mix(P.cream, P.reed, 0.35)); });
}

/** The timber pontoon on its piles, and the gangway down to it from the quay. */
function pontoon(b: Builder, timber: number): void {
  const wl = CANAL.water;
  const top = wl + 0.55;
  b.box(PL, 0.9, PD, tint(timber, -0.15), { at: [PX, wl - 0.35, PZ] });
  b.box(PL + 0.1, 0.08, PD + 0.1, tint(timber, 0.08), { at: [PX, top - 0.08, PZ] });
  b.deck(PL, PD, top, { at: [PX, 0, PZ] });
  // piles that hold it, standing from the bed
  const piles: [number, number, number, number, number, number][] = [];
  for (const x of [PX - PL / 2 + 0.3, PX, PX + PL / 2 - 0.3]) for (const s of [-1, 1]) piles.push([x, -CANAL.depth, PZ + s * (PD / 2 + 0.2), 0.3, CANAL.depth + top + 1.2, 0.3]);
  boxes(b, piles, P.oakDark);
  // a railing along the outer edge, open where the launch lies
  const rail: [number, number, number, number, number, number][] = [];
  for (const x of [PX - PL / 2 + 0.1, PX - PL / 2 + 2.0, PX + PL / 2 - 2.0, PX + PL / 2 - 0.1]) rail.push([x, top, PZ + PD / 2 - 0.1, 0.08, 0.95, 0.08]);
  rail.push([PX - PL / 2 + 1.05, top + 0.9, PZ + PD / 2 - 0.1, 1.9, 0.07, 0.07], [PX + PL / 2 - 1.05, top + 0.9, PZ + PD / 2 - 0.1, 1.9, 0.07, 0.07]);
  boxes(b, rail, timber);
  // the gangway: a hinged ramp with hand rails from the quay coping to the pontoon
  const gx = PX - 3.0;
  const z0 = CANAL.face + 0.4;
  const z1 = PZ + PD / 2 - 0.3;
  b.beam([gx, 0.08, z0], [gx, top + 0.05, z1], 1.4, 0.1, tint(timber, 0.05));
  b.sym((s) => b.beam([gx + s * 0.68, 1.0, z0], [gx + s * 0.68, top + 0.95, z1], 0.06, 0.06, timber));
  // a small booking office on the pontoon
  b.box(2.2, 2.3, 1.8, mix(P.whitewash, P.cream, 0.4), { at: [PX + 4.5, top, PZ] });
  b.gable(2.2, 1.8, 0.6, P.greyTile, { at: [PX + 4.5, top + 2.3, PZ], ridge: 'x', overhang: 0.25 });
  b.window(0.9, 0.8, { at: [PX + 4.5, top + 1.0, PZ + 0.9], facing: '+z', frame: P.white, bars: [2, 1] });
}

/** A small steam launch (xiaolunchuan) facing +X, lying beside the pontoon. */
function launch(b: Builder, x: number, z: number): void {
  return b.loose(() => {
    const wl = CANAL.water;
    b.group({ at: [x, 0, z] }, () => {
      const L = 12.0;
      const h = L / 2;
      b.extrude([[-h, wl + 0.6], [-h + 0.4, wl - 0.6], [h - 2.2, wl - 0.6], [h, wl + 0.9], [h - 0.3, wl + 1.0], [-h + 0.1, wl + 0.8]], 2.4, P.black);
      b.box(L - 1.2, 0.07, 2.42, P.doorRed, { at: [-0.2, wl + 0.05, 0], jitter: false });
      b.box(L - 1.6, 0.1, 2.2, tint(P.oak, 0.1), { at: [-0.4, wl + 0.72, 0] });
      // the long white deckhouse with its row of windows, an awning over the after deck
      b.box(6.4, 1.6, 1.9, P.whitewash, { at: [-0.9, wl + 0.8, 0] });
      b.box(6.8, 0.1, 2.2, P.greyTileLight, { at: [-0.9, wl + 2.4, 0] });
      const panes: [number, number, number, number, number, number][] = [];
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) panes.push([-3.35 + i * 1.05, wl + 1.45, s * 0.98, 0.55, 0.5, 0.06]);
      boxes(b, panes, P.windowDark);
      b.box(1.6, 1.5, 1.7, P.whitewash, { at: [2.9, wl + 0.8, 0] }); // wheelhouse
      b.box(1.8, 0.1, 1.9, P.greyTileLight, { at: [2.9, wl + 2.3, 0] });
      b.panel(1.0, 0.5, P.windowDark, { at: [3.7, wl + 1.6, 0], facing: '+x', depth: 0.03 });
      // the funnel, black with a red band, and its steam whistle
      b.cyl(0.32, 2.6, P.black, { at: [1.6, wl + 2.4, 0], segs: 8 });
      b.cyl(0.33, 0.4, P.doorRed, { at: [1.6, wl + 4.0, 0], segs: 8 });
      b.box(0.1, 0.5, 0.1, P.gold, { at: [1.95, wl + 2.4, 0] });
      b.cyl(0.05, 4.2, P.oakDark, { at: [h - 1.0, wl + 0.8, 0], segs: 5 });
      // the towing hook at the stern
      b.box(0.5, 0.5, 0.5, P.castIron, { at: [-h + 0.5, wl + 0.75, 0] });
    });
  });
}

export const launchWharf: BuildingDef = {
  id: 'launch-wharf',
  name: 'Customs house and steam-launch wharf',
  style: 'Treaty port',
  date: '1896',
  summary:
    'After its defeat by Japan the Qing government opened Suzhou and Hangzhou to foreign trade under the Treaty of Shimonoseki (1895), and in 1896 a customs office of the Chinese Maritime Customs, run under foreign commissioners, began work on the canal outside Suzhou. ' +
    'Treaty-port wharves like this one took the old canal trade into the age of steam: small steam launches towed strings of passenger boats and cargo boats along the canals to Shanghai, a journey of a day or a night. ' +
    'The customs house is built in the Western manner of Shanghai, in grey brick with tall sash windows of glass under shallow arches and a hipped roof; the warehouse beside it (a godown) keeps the silk and cotton bales waiting for the boats. The Sui quay is still in use.',
  materials: ['grey brick', 'granite', 'grey clay tiles', 'window glass', 'cast iron', 'timber pontoon'],
  modelledOn:
    'The treaty-port customs houses and launch wharves of Suzhou and Hangzhou in the late 1890s, in general terms; not a particular building',
  influences: ['treaty-ports'],
  lookFor: [
    { label: 'Customs house', note: 'Grey brick in a Western manner, with quoins, a cornice and a porch on columns: the look that came to the canal towns from Shanghai.', at: [CX - 4.5, EAVE + 1.0, CZ + CD / 2 + 0.4] },
    { label: 'Sash windows', note: 'Tall windows of glass panes in sliding frames under shallow arches: window glass becomes common in the town with the treaty ports.', at: [CX + 3.0, PLINTH + STOREY + 1.8, CZ + CD / 2 + 0.2] },
    { label: 'Steam launch', note: 'A small steamer with a tall funnel that towed strings of boats; the passengers rode in the boats behind.', at: [3.2, 2.2, -10.85] },
    { label: 'Pontoon and gangway', note: 'A timber landing stage that rises and falls with the water, reached from the quay by a hinged gangway.', at: [PX - 3.0, 0.3, PZ + 1.2] },
    { label: 'Godown', note: 'A warehouse (the treaty-port word for one) with sliding doors on the street and on the quay, for silk and cotton bales.', at: [GX + 4.0, 3.0, GZ + GD / 2 + 0.2] },
  ],
  build(b) {
    const brick = b.pick([P.greyBrick, tint(P.greyBrick, 0.04)]);
    const timber = mix(P.oak, P.oakDark, 0.4);

    // the old quay, kept
    canalQuay(b, QUAY_STONE);
    quaySteps(b, -11.0, -1, QUAY_STONE);
    quaySteps(b, 9.0, 1, QUAY_STONE);
    bollards(b, BOLLARDS, QUAY_STONE);

    // the yard, paved in granite setts, between the street and the quay
    b.box(HX * 2, 0.03, 15.6, mix(P.jinshanGranite, P.greyBrick, 0.4), { at: [0, 0, 3.8], jitter: false });

    customsHouse(b, brick);
    godown(b, timber);
    pontoon(b, timber);
    launch(b, 2.2, -10.85);
    // the passenger boats it tows, covered against the weather, tied up astern
    canalBoat(b, [-10.3, -10.6], 9.5, 2.6, { cabin: P.lacquerBlack, oar: false });
    canalBoat(b, [-17.6, -10.6], 4.6, 2.3, { cabin: P.lacquerBlack, oar: false });
    b.loose(() => { b.beam([-3.4, CANAL.water + 0.9, -10.85], [-5.6, CANAL.water + 0.8, -10.6], 0.04, 0.04, P.rushMat); });
    b.loose(() => { b.beam([-15.0, CANAL.water + 0.8, -10.6], [-15.4, CANAL.water + 0.8, -10.6], 0.04, 0.04, P.rushMat); });

    // the flagpole before the customs house
    flag(b, [CX + 5.2, 0, CZ + CD / 2 + 2.6], 10.0, P.glazeYellow, { w: 2.2, d: 1.5, mast: P.white });
    b.loose(() => { b.box(0.6, 0.5, 0.04, P.doorBlue, { at: [CX + 5.2 + 1.1, 10.0 - 1.15, CZ + CD / 2 + 2.62] }); });
    // rickshaws waiting at the street and people coming off the boats
    rickshaw(b, [-2.5, 0.03, 9.0], 0.3);
    rickshaw(b, [-0.8, 0.03, 9.4], -0.2);
    for (const [x, z] of [[PX - 1.0, PZ], [PX - 3.0, -4.6], [-3.6, -2.0], [-6.0, 8.0], [GX - 4.6, -4.6]] as const) {
      const y = z < CANAL.face ? CANAL.water + 0.55 : 0.03;
      b.figure({ at: [x, y, z], color: b.pick([P.doorBlue, P.lacquerBlack, mix(P.cream, P.reed, 0.3)]) });
    }
    b.tree(8, { kind: 'round', at: [1.5, 0, 7.0] });
  },
};
