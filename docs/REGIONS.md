# Regions: plan

England was the first region, Italy the second, France the third, the United States the fourth,
China the fifth, Japan the sixth, India the seventh, Egypt the eighth, Israel the ninth and Greece
the tenth.
This is how regions fit into the platform, and the plan for adding more.

## What already works across regions

- **Kinds.** Every lineage has a `kind` (`home`, `workers`, `elite`, `worship`, `power`, `market`,
  `work`, `crossing`, `culture`, `hospitality`, `farm`, `defence`, `transport`, `castle`, `monastery`,
  `office`;
  see `KINDS` in `packages/kit/src/types.ts`).
  Lineage ids and names belong to a region; the kind is shared. It is what lets the library filter by
  type and the compare view put an English family home beside an Italian one.
- **The registry.** `apps/town/src/regions.ts` lists every region on the map (`REGION_LIST`, with
  planned ones) and the loaded ones (`REGIONS`). The library, the single-building viewer and the
  compare view read from `REGIONS`, so a new region's buildings appear in all three as soon as it is
  registered, before its town exists.
- **Cross-pollination.** An influence can name the `region` it came from or went to, and where on
  the globe (`at`). They are listed with their dates under the Ideas button. Once both ends exist, an influence can
  become a link: "Gothic arrives from France" opens France in 1175.

## The site

Each region also owns the ground its town stands on (`Region.site`, in the region's `site.ts`): the
river, an optional lake (`Site.lake`: a sheet of water over a rectangle, wet wherever the relief
falls below the water level, so the shore is drawn by the relief), the relief, the roads and squares
with the years they appear, the mix of trees, and the incidental scenery of each age (an aqueduct, a railway, street lamps, parked cars). The app turns
that into terrain, streets and woodland; nothing about any one town is written into the app. Field
patterns and street surfaces come from the region's eras.

The region picker switches between built regions, keeping the year where the two stories overlap.
A region joins the app when its town plan (`plots.ts`) has plots in it; until then its buildings
can be written and reviewed in the gallery without appearing anywhere.

When two regions are compared, the timeline is one bar for both: each region's eras are drawn on
their own row, and a year sits at the average of where each region's own bar would put it.

### A river that winds

`Site.river` takes either of two forms. `{ z(x), half }` is a river of one width whose centre line is a function of x
(it can swing, but never turn back). `{ path, ... }` is a river that really winds:

```ts
river: {
  path: [[-620, -190, 8], [-480, -20, 9], [-350, -130, 9], [-300, 80, 11], ...riverPath(() => 78, 8, -90, 150), [245, 140, 10]],
  streams: [
    { path: [[-380, 330, 0.9], [-345, 220, 1.3], [-262, 100, 2.2]], depth: 1.3 },       // a brook, from its spring to where it joins
    { path: [[-420, -40, 5], [-380, 25, 6], [-450, 20, 4]], still: true },                // an oxbow lake
  ],
  islands: [{ at: [-212, 86], length: 62, width: 13 }, { at: [300, 228], length: 30, width: 6, kind: 'bar' }],
  weirs: [{ at: [-120, 78], drop: 0.6 }],
  quays: [{ from: [12, 70], to: [60, 70], side: 'left', since: 1180, style: 'stone' }],
  banks: { slip: 1, mud: 0 },
}
```

- **`path`** is the centre line in the direction of flow, `[x, z, half the width of the water]`. It is smoothed, may
  double back, and runs on straight past both ends. Points half a bend apart are enough; set them closer where the line must
  be exact, as at a bridge. `riverPath(z, half, x0, x1, step)` turns an old `z(x)` into points.
- **The channel shapes itself.** Inside a bend the bank is a low slope of gravel, sand or mud and the water shelves; outside
  it the bank is steep bare earth and the water deep. `banks.slip` 0 makes the even banks of a canal, `banks.mud` adds bare
  mud beside the water (an estuary, a dry season), and the other fields of `banks` are colours.
- **`streams`** are brooks, side channels (both ends in the river) and, with `still`, standing water. A brook finds its
  own fall from the relief. **`islands`** are eyots (earth and turf) or bars (gravel); widen the river there. Above a
  **weir** the water stands higher by `drop`; build the weir itself with `weir(b, river, at)`. **`quays`** are built by
  the engine, for the years they stand, but the bank is steep there in every year.
- **Asking about it.** `riverField(river)` is shared by everyone: `.edge(x, z)` is the distance to the water (negative in
  it), `.along(x, z)` metres along it, `.beside(s, side, e)` a place `e` metres from the water with the angles that
  face it and point downstream, `.line(s0, s1, side, e)` a line beside it. Side +1 is the right bank. In `relief`, use
  `riverField(river).edge(x, z)` where the old form used `Math.abs(z - riverZ(x))`: the valley has to follow the river too.
  The field levels about 28 m of ground beside the water by itself.
- Roads and buildings are not moved out of its way: give each crossing a bridge, and run `tools/site-audit.ts`.

- **A big town on a plain** can spend fewer triangles on its ground: `grain` in the river (1.35 puts the points of the banks
  a third further apart), `site.detail.grow` (1.09 widens the rows of the land's sheet faster) and `site.roadStep` (12 lays
  level roads in long pieces). Look at the banks near afterwards.

The ground and the water are one mesh along the banks, so the water has no gaps or overlaps on any bend. With two brooks, an
oxbow and 1.7 km of river it adds about 0.4 s when the region opens; a region with the old form pays nothing.

### The ground of the town and the fields

Both are drawn from what the region already says (plots, roads, squares, eras), and need no work. They are options of an
era (`env.groundStyle`, `env.fieldStyle`) or of the whole site (`site.groundStyle`, `site.fieldStyle`; the era wins).

- **`groundStyle`**: behind and beside each building lies its own ground: trodden `yard`, `kitchen` garden, `lawn`, `rough`
  grass, `paved` or `dust` (`plots` lists the mix; by default it follows the era's streets). `wear` is the bare earth
  round the walls, `verge` the strip along roads, `paths` the way from door to road, `bounds` the line between plots, `reach`
  how far a plot extends. `strength: 0` turns it all off.
- **`fieldStyle`**: fields have clean edges at any distance. `edge` is what lies between two of them, painted on the
  ground (`balk`, `hedge`, `ditch`, `wall`, `none`), `edgeWidth` its width, `wander` 0 for surveyed land to 1 for old crooked
  land, `furrows` and `headland` the marks of the plough. For hedges that stand up, build `hedge` along
  `FieldPattern.of(era, site).edges(x, z, r)`.

### Pieces of landscape

Functions for `SiteProp.build(b, ground)`, in world metres, deterministic by place and `seed`, following the ground. The
cost of each in triangles is in its comment. They do not stop walkers. Flat ones need fine ground: give the site a
`detailPatches` where they lie outside the town.
A patch may have another cell along x than along z (`step: [x, z]`), and `weld: true` draws those blocks of it that are
level and not dug as one piece.

- **Along a line** (`landscape.ts`): `hedge` (field or `clipped`), `hedgerow`, `stoneWall` (dry or `mortared`), `fence`
  (`rail`, `picket`, `wire`, `board`, `paling`, `wattle`, `iron`, `mesh`, `zigzag`; with `gaps` and a `gate`), `treeRow`.
- **Gardens**: `cottageGarden`, `backGarden` (by `year`), `allotments`, `kitchenGarden`, `parterre` (`knot`, `broderie`, `italian`).
- **Trees**: `orchard`, `vineyard` (`row`, `bush`, `tree`), `copse`, `plantings` (twelve kinds of small tree).
- **Public places**: `park` (by `year`), `gardenPond`, `bandstand`, `playground`, `sportsGround` (eight sports), `cemetery`
  (`churchyard`, `victorian`, `lawn`, `war`), `carPark`, `busStop`, `marketStalls` (`cloth`, `striped`, `gazebo`).
- **The farm**: `haystacks` (`cock`, `rick`, `round`, `stook`, `bales`, `rolls`), `herd` (sheep, cattle, horses, pigs, geese), `ploughland` (furrows, or ridge and furrow).
- **By the water** (`waterside.ts`): `reedBed`, `lilyPads`, `barStones`, `bankTrees`, `towpath`, `quay`, `jetty` (or
  `pontoon`), `landingSteps`, `slipway`, `weir`, `sluice`, `millRace`, `footbridge` (`plank`, `timber`, `stone`, `iron`,
  `modern`), `steppingStones`, `ford`, `riverBoat` (`dugout`, `raft`, `punt`, `rowing`, `barge`, `narrowboat`, `lighter`,
  `launch`, `cruiser`), and `waterLevel(river, x, z)` for the height of the water.

## How a region gets built

The England process, which worked and should be repeated:

1. **Brief.** A `docs/LINEAGES-<region>.md` like England's: the town's premise, the eras, and for
   each lineage its stages with ids and years. Decide here which kinds the region has (a Chinese
   town has no inn lineage in the English sense, but it has a teahouse; an American town's story
   starts late).
2. **Eras and influences** for the region, written first so buildings can cite them.
3. **Buildings.** One author per lineage in parallel, each working against the gallery and the
   building guide. England took ten authors for 109 buildings.
4. **Timing.** Build windows, endings and survivors (`builtUntil`, `end`, `keep`), so no year shows
   anything that could not have stood.
5. **Fact-check.** An independent pass over all card text, era summaries and influences.
6. **Site and town plan.** `site.ts` (river, relief, roads, squares, scenery) and `plots.ts`
   (which lineage stands where, which plots stop rebuilding and survive, which appear late).

## Kit work other traditions will need

The kit was written with European buildings in mind. Gaps, and what has filled them (see "Chinese
roofs and details", "Japanese roofs and details", "Indian domes, towers and details", "Egyptian
and Cairene building", "Levantine stone, vaults and colonies" and "Greek orders, great stones and domes" in
`docs/BUILDING_GUIDE.md`):

- **Curved roofs.** Done for China: `b.curvedRoof` (hip, hip-and-gable, overhanging and flush
  gable, square and polygonal pyramid; sagging slopes, upswept corners, ridge ornaments) and
  `b.eaveSkirt` (pent eaves round a core: pagoda storeys, lower eaves, verandas). Done for Japan with
  options on the same two methods: boarded eaves with rafters, bark edges, tile ribs, bargeboards,
  end tiles and castle fish, the long front slope of a shrine.
- **Thatch.** Done: `b.thatchRoof` (hipped, gabled, with smoke gables, pit houses, thatch cased in
  sheet metal). It should also serve thatch elsewhere in Asia.
- **Bracket sets.** Done: `b.bracketBand`, sets on column lines or evenly spaced, 1 to 3 tiers.
- **Pointed and bulbous domes, minarets.** Done for India: `b.indoDome` (hemispherical, shallow,
  pointed and bulbous, ribbed, on round or octagonal drums with a tile band), `b.minaret` (four
  forms), `b.archway`, `b.arcade` and `b.pishtaq` (corbelled, pointed, four-centred, ogee, cusped and
  round arches). Done for Egypt with options on the same methods: the Fatimid, Mamluk and Ottoman
  minarets, domes carved in zigzags or spirals, keel, stilted and three-lobed arches with striped
  voussoirs, and the stalactite portal; and with `b.ablaq` for striped masonry. All of it should
  serve Israel, where the Mamluks and Ottomans built too.
- **Screens and lattices.** Partly done: `b.lattice` (grid, diamond, upright bars, cracked ice;
  paper, shell, dark or open backing) covers Chinese lattice and shoji. `b.jali` adds stars,
  honeycomb, a diagonal grid and open brickwork, and does for pierced screens in Egypt and Israel.
  `b.mashrabiya` adds the projecting bay and the flat screen of turned wood. Presets for shoji, shop-front bars and plastered
  slot windows were added for Japan.
- **Terraced platforms and stepped pyramids.** Platforms done: `b.terrace` (plain or moulded
  Sumeru base, flights of steps, balustrade). Pyramids done for Egypt: `b.egyptPyramid` (stepped or
  smooth, whole or ruined). A ziggurat or a Mesoamerican temple would still need its stairs.
- **Steps to water.** Done for India: `b.ghatSteps` (a river bank or a stepwell) and `b.tank` (a pool
  stepped on one to four sides). Both should serve the pools and cisterns of Egypt and Israel.
- Also added for China: `b.moonGate`, `b.stepGable` (fire gables), `b.coping`, `b.pillars` and
  `bays()`, and a Chinese palette.
- Also added for Japan: `b.karahafu` and `b.chidori` (gables on porches and roofs), `b.torii`,
  `b.stoneBase` (battered castle and moat walls), `b.plasterWall` and `b.namako`, `b.veranda` and
  `b.raisedFloor`, `b.noren`, the props `stoneLantern`, `pine`, `utilityPole`, `vendingMachine` and
  `keiTruck`, and a Japanese palette. Battered stonework and raised floors have uses in other regions.
- Also added for India: `b.shikhara` (temple towers), `b.bracketPillar`, `b.chhatri`, `b.chhajja`,
  `b.jharokha`, `b.banglaRoof`, `b.vedika` and `b.torana` (stupa railings and gateways), `b.kangura`
  (merlons, straight, round a roof or round a bastion), the props `banyan`, `neem`, `datePalm`, `cow`,
  `bullockCart`, `tonga`, `cycleRickshaw`, `autoRickshaw`, `roofTank`, `handPump`, `charpoy`, `templeFlag`,
  `ashokanPillar` and `kosMinar`, and an Indian palette. The palm, merlons and fort walls travel west.
- Also added for Egypt: `b.batterWall` and `b.cavetto` (leaning walls with the roll and hollow
  cornice), `b.pylon`, `b.egyptColumn` (nine forms), `b.screenWall`, `b.obelisk`, `b.nicheWall`, `b.wavyWall`,
  `b.brickVault`, `b.mudDome`, `b.mudRoof`, `b.malqaf`, `b.pigeonTower`, `b.silo`, the props `flagMast`, `nileBoat`
  (six kinds), `shaduf`, `saqiya`, `waterJars`, `donkey`, `camel`, `buffalo`, `doumPalm`, `sycamoreFig`, `acacia`,
  `tamarisk`, `sphinx`, `colossus`, `satelliteDish`, `tukTuk` and `tipTruck`, and an Egyptian palette. The vaults, mud
  domes, flat log roofs, silos, water jars, donkeys, camels, acacia and tamarisk should serve Israel as they are.
- Also added for Israel: `b.ashlar` (stonework in six manners, with openings and ruins), `b.casemateWall`, `b.chamberGate`,
  `b.rampart`, `b.standingStone`, `b.hornedAltar`, `b.voluteCapital`, `b.pillarRow`, `b.rockFront` (rock-cut doorways),
  `b.cutPits` (cisterns, shafts and cellars) and `b.mikveh`, `b.mosaicFloor`, `b.winePress`, `b.beamPress`, `b.crushBasin`, `b.screwPress`,
  `b.crossVault` and `b.barrelVault`, the square minaret as a form of `b.minaret`, `b.tripleArch`, `b.ironBalcony`, `b.waterTower`, `b.stockade`,
  `b.watchTower`, `b.ribbonWindow`, `b.balconyBand`, `b.stairWindow`, `b.safeRooms`, twenty-four props (olive, carob, oak, citrus, vines, sheep, goats, tents,
  huts, vehicles, solar heaters) and a Levantine palette. The masonry, vaults, mosaics, pits, olives and vines
  should serve any Mediterranean region, and the modern pieces any town of the twentieth century.
- Also added for Greece: `b.cyclopean` (walls of boulders, fitted polygonal blocks and sawn conglomerate), `b.corbelVault`, `b.tholosTomb`,
  `b.megaronHearth`, `b.orderColumn` (Doric by date, Ionic and Corinthian), `b.entablature`, `b.pediment`, `b.tileRoof` (rows of pan and cover
  tiles in two systems, with a cheap form for repeated houses), `b.cavea` (theatre seating), `b.cloisonne` (stone framed in brick), `b.tileDome`,
  `b.sachnisi` and `b.awning`, seven props (trireme, caique, merchant ship, storage jar, potter's kiln, coffee-house set, currant floor) and five
  colours. The orders, tiled roofs, theatre and ships should serve any region of the Greek and Roman world, and the Byzantine pieces the Balkans,
  Turkey and Russia with changes.

These are platform fixes, to be made as the first region that needs them is written.

## Order

Suggested, with reasons. Each is a town followed through time, like England.

| Order | Region | Why here |
|---|---|---|
| built | **Italy**: a city on a river, 750 BC to today | The source of half of what arrives in England: the Roman town, the Renaissance, Palladio, the Baroque. The strongest single comparison, and it needed no new kit primitives. |
| built | **France**: a cathedral city, 300 BC to today | The birthplace of Gothic, and England's nearest neighbour in every century. With Italy it completes the main European exchanges already named in England's influences. It added abbeys, castles and plot-by-plot war damage to the platform. |
| built | **United States**: a town that becomes a city, AD 1000 to today | The other end of England's exports (the Georgian house, the factory) and the source of the steel frame, the suburb and the mall. It added the bank-and-office kind (the lineage of the skyscraper), a canal dug into the ground, plots cleared for good, and a break at the beginning of the story: the Lenape hamlet and the surveyed town share no plots. |
| built | **China**: a walled town on a canal, 600 BC to today | The first tradition that owes nothing to Rome: timber frame, courtyard plan, the roof as the main event. It added the curved roofs, bracket sets, lattices and the other Chinese pieces listed above to the kit, a town that stands on dug canals as much as on streets, and a wall that closes on all four sides. |
| built | **Japan**: a castle town by a lake, 300 BC to today | The timber tradition taken somewhere else: thatch, bark and board roofs beside tile, raised floors, sliding walls, and a town planned in one go by rank. It added the Japanese pieces listed above to the kit, a lake to the site, moats and castle terraces cut into a hill, a town refounded on new ground about 1603, and ruins that are measured from their own ground. |
| built | **India**: a pilgrim town on a river, 600 BC to today | A tradition of stone and brick that begins with post and beam and takes in the arch and the dome: stupa, temple tower, mosque, haveli and bungalow in one town, which moves twice along its river. It added the Indian pieces listed above to the kit, a tool that checks the colliders and decks placed inside groups, and built-up ground that an era can list patch by patch (`env.built`) for a town that is not one round patch. Its three towns stand side by side along the river, each on new ground, and what burnt in 1757 is built up again as it was. |
| built | **Egypt**: a provincial town on the Nile, 3500 BC to today | The longest story, and the first told in mud brick and stone under a sky with no rain: battered walls, the pylon and the column hall, then the dome and the minaret of the eastern Mediterranean. It added the Egyptian pieces listed above to the kit, and to the site a measure of how fertile the ground is (`fertile`), barren ground in three tones (`barren`) on which nothing grows and ruins weather to sand and not to moss, a struck plot that is built up again as it was or cleared (`struck.rebuilt`, `struck.cleared`) and a limit on how long a ruin stands on a plot (`ruinFor`), field colours that an era can set, palms and thorn trees, and a ground colour of its own for each lineage. Its town stays on one mound for five and a half thousand years, between fields that are not built on until the flood ends and a desert edge that keeps the tombs, the forts and the monastery. |
| built | **Israel**: a town at a crossroads of the coastal plain, 3300 BC to today | A land that every power on the road between Egypt and Mesopotamia built in, so that its town is told in cut stone of many manners: the earth rampart and the chambered gate, the rock tomb, the synagogue and the basilica with their mosaics, the caliphs' mosque over its cisterns, Crusader and Ottoman vaults, and then the tiled colony, the stockade farm, the transit camp and the housing estate. With Egypt it carries the story of Islamic building in the eastern Mediterranean, which has no region of its own. It added the Levantine pieces listed above to the kit and needed no change to the engine. Its town moves twice: from a mound above a spring down to the crossroads, and from there to a square of straight streets laid out in 715, which is still its old town; the mound ends as a park and a dig. |
| built | **Greece**: a town between a gulf and a citadel rock, 2700 BC to today | The source of the temple, the porch, the theatre and the orders that Rome, the Renaissance and every classical revival took up, and so the root of much that the other European regions and the United States already show. It is followed for as long after as before: a Roman colony, the small domed churches of Byzantium, a castle held by Franks, Venetians and Ottomans, and a modern town twice rebuilt after earthquakes. It added the Greek pieces listed above to the kit. Its site is the first with a sea, made with the site's `lake` and no new engine code: open water along the north edge of the map, with harbours dug behind the shore. Its town moves four times, from a knoll to a terrace, up onto the rock, down again, and in 1858 to a grid by the sea; the old site ends as a village round a dig. |
| later | **Germany**, **Mesoamerica** | Germany overlaps France and England more than the others. |

A region does not have to be complete to be useful. A first pass with five or six lineages (home,
elite, worship, power, market, work) gives the library and the compare view something to show, and
the rest can follow.
