import { P, lamp, tint, type BuildingDef } from '@ah/kit';
import { CB, awning, barrel, castIronBlock, hitchingPost, horse, letters, sidewalk } from './shared';

export const castIronBlock1868: BuildingDef = {
  id: 'cast-iron-block',
  name: 'Commercial block with a cast-iron front',
  style: 'Italianate commercial',
  date: '1868',
  summary:
    'The railroad arrives in 1855 and the town grows rich on coal and iron. A merchant pulls down the old store and puts up a three-storey block of brick: two shops on the street, offices and rooms to let on the floor above, and a hall for a lodge at the top. ' +
    'The shopfront is cast iron, chosen from a foundry’s catalogue and shipped by rail in pieces. Slender iron columns carry the brick wall above, so the front can be almost all plate glass, much of it still imported from Europe. ' +
    'Over the windows are cast-iron hoods, and along the top a deep sheet-metal cornice on paired brackets carries the owner’s name and the year of building.',
  materials: ['red brick', 'cast iron', 'plate glass', 'galvanised sheet-iron cornice', 'tin roof'],
  lookFor: [
    { label: 'Cast-iron columns', note: 'Thin iron columns, ordered from a catalogue, carry the brick wall above so that the shopfront can be nearly all glass.', at: [-3.3, 2.4, 8.45] },
    { label: 'Recessed entrance', note: 'Each shop door is set back between glass side windows: more glass to show the goods, and shelter for the customer.', at: [6.0, 1.6, 7.6] },
    { label: 'Window hoods', note: 'Cast-iron hoods over the windows, painted to look like carved stone at a fraction of the cost.', at: [-6.9, 8.2, 8.7] },
    { label: 'Bracketed cornice', note: 'A deep cornice on paired brackets, with the owner’s name on the panel above and the year on the frieze below.', at: [0, 14.0, 9.1] },
    { label: 'Lodge hall', note: 'The tall round-arched windows light a hall rented to a lodge; the three linked rings are the sign of the Odd Fellows.', at: [1.4, 11.0, 8.6] },
  ],
  modelledOn: 'The cast-iron shopfronts and window hoods that New York foundries sold by catalogue, such as Daniel D. Badger’s Architectural Iron Works (catalogue of 1865); the block itself is a typical one, not a particular building',
  influences: ['cast-iron-front'],
  build(b) {
    const { Z1, G } = CB;
    castIronBlock(b, false);

    // ---- the sidewalk of bluestone flags, the street of dirt beyond
    sidewalk(b, 29.6, 3.4, [0, 0, Z1 + 1.7], tint(P.granite, 0.08), P.granite, 0.12);
    for (let x = -14; x < 14.6; x += 2.8) b.box(0.04, 0.014, 3.2, tint(P.granite, -0.04), { at: [x, 0.12, Z1 + 1.6], jitter: false });

    // ---- striped canvas awnings let down over the display windows, the shop names on the lintel
    awning(b, 9.6, [-6.0, G - 0.6, Z1], P.cream, P.doorGreen, 1.8, 0.75);
    awning(b, 9.6, [6.0, G - 0.6, Z1], P.cream, P.cladRed, 1.8, 0.75);
    letters(b, 10, 0.34, P.gold, [-6.0, G - 0.46, Z1 + 0.06]);
    letters(b, 9, 0.34, P.gold, [6.0, G - 0.46, Z1 + 0.06]);

    // ---- the street: hitching posts, a gas lamp, a horse and delivery wagon, barrels at the door
    for (const x of [-11.5, -3.2, 3.2]) hitchingPost(b, [x, 0.12, Z1 + 3.0], 0, 0, P.castIron);
    lamp(b, 'gas', [10.4, 0.12, Z1 + 3.0], 0);
    b.loose(() => {
      b.group({ at: [-8.6, 0, Z1 + 4.6] }, () => {
        horse(b, [3.0, 0, 0], 0, tint(P.oak, -0.05), undefined, true);
        b.box(2.8, 0.6, 1.3, P.doorBlack, { at: [0, 0.75, 0] });
        b.box(0.5, 0.9, 1.2, P.doorBlack, { at: [-0.7, 1.35, 0] });
        for (const [x, r] of [[-0.9, 0.55], [0.9, 0.45]] as [number, number][]) for (const s of [-1, 1]) b.log(r, 0.06, P.barnRed, { at: [x, 0, s * 0.72], axis: 'z', segs: 10 });
        for (const s of [-1, 1]) b.beam([1.3, 0.75, s * 0.32], [2.6, 1.1, s * 0.32], 0.06, 0.06, P.oak);
        barrel(b, [0.6, 1.35, 0.25], 0.65);
        b.box(0.6, 0.4, 0.5, P.pine, { at: [0.0, 1.35, -0.2] });
      });
    });
    for (const [x, z] of [[9.2, Z1 + 0.6], [9.8, Z1 + 0.5]] as [number, number][]) barrel(b, [x, 0.12, z], 0.8);
    b.loose(() => {
      b.box(0.7, 0.5, 0.5, P.pine, { at: [-2.4, 0.12, Z1 + 0.5] });
    });
  },
};
