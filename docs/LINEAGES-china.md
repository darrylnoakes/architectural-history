# China: lineage briefs

The town is a fictional but typical prefectural town of **Jiangnan**, the wet, rich country south of
the lower Yangtze round Lake Tai, standing on the **Grand Canal** (think of Suzhou above all, with
Wuxi, Changzhou, Jiaxing and Huzhou, the water towns Zhouzhuang, Tongli, Wuzhen and Nanxun, and
glances at Nanjing, Hangzhou, Ningbo and Shanghai). It is never named. It is followed from about
600 BC to the present: a village of houses on piles among the rice paddies of the kingdom of Wu; a
walled city with gates by land and by water (Suzhou's is traditionally founded in **514 BC**); the seat
of a Qin and Han commandery; a refuge for northern aristocrats and a place of Buddhist temples under
the Southern Dynasties; a canal port once the Sui cut the Jiangnan section of the Grand Canal in
**610**; a Tang city of walled wards; the commercial city of the Song whose wards dissolve into streets
of shops, **burnt by the Jin army in 1130**, rebuilt, and engraved on stone as **the Pingjiang map of
1229**; Mongol rule, under which its wall is pulled down and in 1351 rebuilt; the Ming and Qing city of
silk, scholars, gardens, white walls and black tiles; the catastrophe of the **Taiping war (the city
held from June 1860 to December 1863)**; treaty-port influence from Shanghai (lane houses, steam
filatures, mission colleges, the railway of **1906**); the Republic, and the Japanese bombing and
occupation of **1937**; the People's Republic (work units, workers' villages, **the wall pulled down
from 1958, temples shut in 1966**); reform from 1978 (township factories, farmers' new houses, white
tile and blue glass, an industrial park in 1994); and the tower city of today with its high-speed
station, its new district and its restored old streets.

What every lineage should show, and what makes China different from the European and American
regions:

- **The first tradition that owes nothing to Rome.** A timber frame on a raised platform, walls that
  carry nothing, the courtyard as the unit of plan, the roof as the main event, and the whole thing
  facing south on an axis. A bigger building is more bays and more courtyards, not more storeys. Bays
  (jian) are counted between columns across the front, and there is almost always an odd number.
- **Continuity by rebuilding.** Timber burns and rots: almost no ordinary building in Jiangnan is
  older than the Ming, but each rebuilding repeats the type. A temple "founded in 503" stands in halls
  of the 1880s. Say so on the cards. What survives from early times is brick and stone: pagodas,
  bridges, walls, a handful of timber halls. For anything older we work from excavation, tomb models,
  paintings and the Song building manual (the Yingzao Fashi, 1103): say which.
- **Rank is built in.** Sumptuary law (Tang, Song, and most strictly the Ming code, finally fixed in
  the 1390s) set how many bays a house could have, what roof, whether bracket sets and painted colour
  were allowed. A commoner's house: three bays, no brackets, no painted decoration. The hip roof
  (wudian) belonged to the emperor and the highest temples (and, in many places, to the hall of
  Confucius); the hip-and-gable (xieshan) to temple halls, gate towers and offices; everyone else had
  plain gables. So Jiangnan wealth hides behind blank white walls and spends itself inside: on carved
  brick gate-towers, lattice and gardens.
- **Jiangnan, not Beijing.** White lime-washed walls, small dark grey tiles, dark chestnut or black
  timber, grey brick, granite; gable walls rising above the roof as fire breaks, stepped or curved;
  strongly upswept roof corners; small skywells (tianjing) rather than broad northern courtyards;
  canals behind the houses, with steps down to the water, and steep stone bridges. No red walls and
  yellow tiles except where the type really had them (temple walls washed ochre yellow, the red of a
  Confucian temple's gates and columns).
- **The breaks are political and recent.** 1130 (the Jin sack), 1860 to 1863 (the Taiping war: much
  of the city burnt, the countryside emptied and resettled), 1937 (bombing and occupation), 1949 to
  1976 (nationalisation, the wall demolished, religion and the "four olds" attacked), and from the
  1990s demolition by prosperity on a scale none of the other regions saw. Tell it plainly, with
  dates, and without editorialising in either direction.
- **Ideas flow both ways.** Buddhism and the stupa arrive from India by way of Central Asia; Chinese
  timber building goes out to Korea and Japan; the garden and "chinoiserie" to eighteenth-century
  Europe; treaty-port Shanghai brings brick terraces, steam mills and Art Deco; Soviet planning comes
  in the 1950s; and from 2000 Chinese high-speed rail and tower building go out to the world
  (`influences`).
- **Jiangnan materials.** Rammed earth and mud plaster for the earliest walls (`P.rammedEarth`,
  `P.mudPlaster`); thatch and reed (`P.thatch`, `P.reed`) and split bamboo (`P.bamboo`); whitewashed
  brick, fresh and stained (`P.whitewash`, `P.whitewashAged`); grey brick (`P.greyBrick`,
  `P.greyBrickDark`) and small grey roof tiles (`P.greyTile`, with `P.greyTileLight` for the pale
  ridges and for weathered roofs); timber oiled with tung oil (`P.tungOilWood`) or lacquered red,
  brown or black (`P.lacquerRed`, `P.lacquerBrown`, `P.lacquerBlack`); paper and oyster-shell windows
  (`P.paperWindow`, `P.shellWindow`); glazed tiles for the few who were allowed them (`P.glazeYellow`,
  `P.glazeGreen`); ochre-yellow temple walls and the red of temple and Confucian-temple gates
  (`P.templeYellow`, `P.templeRed`); Lake Tai rock for gardens (`P.taihuStone`); purplish Wukang stone,
  grey limestone and Jinshan granite for bridges, steps and paving (`P.wukangStone`, `P.qingLimestone`,
  `P.jinshanGranite`); for the treaty-port years Shanghai red brick and plaster (`P.brickShikumenRed`,
  `P.shanghaiPlaster`), with the existing `P.brickRed`, `P.glass`, `P.windowDark` and `P.castIron`;
  for the twentieth century cement render (`P.cementRender`), `P.concrete`, white ceramic tile and
  mosaic (`P.tileWhite`, `P.tileMosaic`), blue mirror glass (`P.glassBlue`), blue steel roof sheet
  (`P.steelRoofBlue`) and the red of slogans and stars (`P.sloganRed`); in the country the paddies,
  their water and the mulberry dykes (`P.paddy`, `P.paddyWater`, `P.mulberry`). All of these are in
  `packages/kit/src/palette.ts`.
- **The kit's Chinese pieces.** Curved roofs (hip, hip-and-gable, gable, pyramid; sagging slopes,
  upswept corners, ridge ornaments) are `b.curvedRoof`; a ring of pent roof round a square or
  polygonal core (pagoda storeys, lower eaves, verandas) is `b.eaveSkirt`; a row of bracket sets is
  `b.bracketBand`; a pierced screen or lattice window is `b.lattice`; a wall with a round or shaped
  opening is `b.moonGate`; a stepped or curved gable wall with tiled copings is `b.stepGable`; a
  platform with steps and balustrade is `b.terrace`. Their options are documented in
  `docs/BUILDING_GUIDE.md`, "Chinese roofs and details", and in the doc comments in
  `packages/kit/src/chinese.ts` (the kit author was still finishing them when this brief was written):
  read them there and do not guess signatures.

Eras (see `packages/region-china/src/eras.ts`): Wu and Yue (600 BC to 221 BC), Qin and Han (221 BC to
AD 220), The Six Dynasties (220 to 589), Sui and Tang (589 to 907), Wuyue and Song (907 to 1276), Yuan
(1276 to 1368), Ming (1368 to 1645), Qing (1645 to 1850), Taiping War and Treaty Ports (1850 to 1912),
The Republic (1912 to 1949), The Mao Era (1949 to 1978), Reform and Opening (1978 to 2000),
Contemporary (2000 to 2025). The boundaries are Jiangnan's: the Mongols took the region in 1275 and
1276 (the Song held out elsewhere to 1279), and the Qing in 1645 (Beijing fell in 1644).

## Rules learned from the other regions (read these)

- **Dates must be right for Jiangnan.** A type's `from` is when a town of this size in this region
  would first plausibly have one, not when the capital or the north had it. If a year in the tables
  is wrong, correct it (keeping the order) and say so in your report. Anything marked *(verify)* is
  from memory or from sources that disagree: check it before it goes on a card, or hedge it on the
  card.
- **Cameos are credited honestly.** `modelledOn` names the real building, place and date only where
  you are sure; say what is taken from it and what is generic. Many survivors of early types are in
  the north (Shanxi, Henan) or known only from tomb models, paintings, the Yingzao Fashi or the
  Pingjiang map: say which, and say it is not Jiangnan. Do not describe a real building wrongly to
  make it fit. Prefer Jiangnan cameos (Suzhou, Ningbo, Hangzhou, the water towns).
- **Period tells.** Han: straight roofs with no upturn, round tile-ends, earth walls, bracket arms
  only on towers and the grandest halls. Roof curves and upturned corners arrive between the Southern
  Dynasties and the Tang. Tang: big, simple bracket sets (a third to a half of the column height), a
  low roof pitch, very deep eaves, straight-barred windows, red-brown timber and white plaster.
  Song: slenderer and steeper, lattice doors and windows, and in the south strongly upswept corners.
  Ming and Qing: brackets shrink to a decorative band (and are absent on ordinary houses), roofs are
  steep, walls are brick, gables rise above the roof. Window glass only from the late nineteenth
  century; before that paper, or panes of translucent oyster shell in Jiangnan.
- **Sumptuary rank.** No bracket sets, no hip or hip-and-gable roofs, no glazed or yellow tiles and
  no painted polychrome on common houses. Count bays.
- **Nothing from the wrong region.** No Beijing courtyard-house features (the grey single-storey
  quadrangle, the festooned "hanging flower" gate), no Forbidden City red and yellow, no Fujian
  earth roundhouses (tulou), no arcaded shop streets of Guangdong (qilou), no Huizhou forms unless
  credited as such. No tourist clichés: no dragons everywhere, no red lanterns on everything, no
  curved roofs on twentieth-century buildings except deliberate revival (the 1920s to 1955 and the
  restorations).
- **Signs.** Chinese characters cannot be modelled legibly. A signboard or plaque is a panel with a
  few abstract gilded or black strokes; never fake characters, and never Latin letters except where
  they really were (the mission college, the railway station's bilingual name-board, a 1930s cinema,
  modern brands, which stay generic). Slogans of the Mao era are red bands with white or yellow
  strokes.
- **One building that grows is one model that grows.** Where the brief says a stage is the same
  building as another, build it once in `shared.ts` with options, with the same code and the same
  numbers, so it stays exactly where it was and only the new parts change in the town. A stage that
  is the same building altered in a small way is a `revisions` entry, not a stage.
- **Interiors: `b.cutaway`.** If the inside is the point (a timber frame, a loom, a stage, a
  station hall), model it, but leave the roof or a wall off only `if (b.cutaway)`. In the townscape
  that is false and the building must be complete. Everything outside the cut must be identical in
  both forms. For a timber hall the cut-away is often the best card there is: the column grid, the
  beams stacked on beams (tailiang), the bracket sets.
- **Stages that are really different buildings.** Many later stages stand on plots of their own. The
  brief marks them **(stands alone)**. Such a stage builds only itself, finished on all four sides,
  with nothing left over from the stage before. Where a size is given after the mark, the town plan
  gives that stage a plot of that size and it may fill it (the gallery will say it exceeds the
  lineage's plot; that is expected). Each lineage paragraph says which stages stand on new ground
  outside the walls.
- **Orientation.** Chinese buildings face south. The front of every model is +Z, and the town
  planner turns the axial compounds (temple, yamen, school, mansion, houses) to face south wherever a
  street allows (rotY 0). Build the compound so: gate at +Z, the main hall behind, the most private
  rooms at -Z.
- **Text and model must agree.** Every `lookFor` item names something that is really on the model,
  by its correct term, with its anchor on it. Hedge what you are not sure of.
- **Budget.** Aim for 1,500 to 6,000 triangles; set pieces to about 9,000; the Ming mansion and
  garden, the Ming yamen and the Qing water gate may reach about 12,000. Curved roofs cost several
  times a straight one (every slope is a sweep of strips), and lattices and bracket bands cost more
  than anything else: use the kit's options for coarser curves and sparser lattice on small or
  distant roofs, put lattice only where it is seen, and merge rows of identical tiles, posts or
  brackets into one piece. A plain grey roof slope is a better use of triangles than modelled tile
  rows.
- **Words.** Pinyin without tone marks for Chinese terms, glossed in English at first use; the
  characters may follow once in brackets for the key term of a card, only if certain. Dynasty names
  and reign dates accurate (Liang, not "Liang dynasty of China"; "the Kangxi emperor", not "Emperor
  Kangxi" as a name). British spelling, metric, no em dashes, no exclamation marks, no "iconic".
- **People and politics.** Plain, dated, sourced where it matters; no praise or blame beyond what
  happened to the buildings and the people in them. The Taiping were rebels who founded a
  "Heavenly Kingdom"; the Qing retook the city with foreign-officered troops; the Japanese army
  occupied it; the People's Republic nationalised and demolished. Say what happened.
- **Boats, carts, rickshaws, bicycles.** Cheap local models, right for the decade: sampans and
  covered boats on every canal, sedan chairs and wheelbarrows before 1900, rickshaws from the 1890s,
  bicycles from the 1930s and everywhere 1960 to 1995, electric scooters after 2005. Kit `car` only
  after about 1930 and sparingly before 1995.

## Timing: each author sets it

In `index.ts` each stage carries, where they apply (see "Timing rules" in `docs/LINEAGES.md`):

- `builtUntil`: the last year the type was still being newly built, if well before the next stage.
- `end`: what became of the type if it did not simply last until replaced. Use `renewedBy(year)` from
  `packages/region-china/src/ends.ts` for flimsy or timber types that were always rebuilt in the newer
  manner (houses on piles, Han and Tang timber buildings, straw huts), `renewedBy(year, years)` where many
  plots share the type, so that they are rebuilt one after another over those years, the named ends where the brief
  gives them, or a custom `{ year, fate: 'ruin' | 'cleared', note }` for a datable event of your own.
  Durable types that could still stand today get no `end`.
- The named ends in `ends.ts`: `huichang` (845, ruin: the suppression of Buddhism), `jinSack` (1130,
  ruin: the Jin army burns the city), `yuanRazing` (1276, cleared: the Mongols have the walls pulled
  down), `taipingWar` (1860, ruin: the city taken and burnt; held to December 1863), `bombing1937`
  (1937, ruin: Japanese bombing before the occupation of 19 November), `wallDemolished` (1958,
  cleared: the town wall pulled down), `culturalRevolution` (1966, ruin: temples, shrines and
  ancestral halls closed and wrecked).
- A ruined or cleared plot stays so **until the plot's next stage**. So give a stage a named `end`
  only where the next stage follows within a generation (the Tang ward market ruined in 1130 and the
  Song shop street of 1135; the Wuyue wall cleared in 1276 and the wall of 1351). Where a disaster
  struck some buildings of a type and not others (1860, 1937), leave the `end` off and let the town
  planner strike chosen plots (`Plot.struck`), using the named end's year and note; tell the planner
  in your report which of your stages a struck plot should rebuild as.

---

## The town plan

`packages/region-china/src/site.ts` is the ground and the scenery, `plots.ts` says which lineage
stands where, and `town-walls.ts` draws the wall circuit. Shared numbers live in
`src/town/plan.ts`; the water, the streets, the bridges, the fields, the scenery and the fine ground
have their own files beside it (`water.ts`, `roads.ts`, `bridges.ts`, `fields.ts`, `scenery.ts`,
`ground.ts`). Outside the walls: `river.ts`, `works.ts` (sluices, the channel of 1986), `highway.ts`
(the roads of the motor age), `railway.ts`, `country.ts` (suburbs, villages, ponds, woods, rows of
trees, yards) with its cheap models in `small.ts` and its houses in `houses.ts` (five fronts of each
kind, with backs and sides), `villages.ts` (where the villages are and their trodden ground),
`shore.ts` (steps, landings, reeds and earth banks), `lamps.ts`, and `taken.ts`, which knows what
ground is taken in which years. `paving.ts` lays the flags between street and house walls from 1050,
and until 1912 a middle course of slabs in the chief streets. World axes:
+x east, +z south. The ground is flat at y = 0 and all water stands at y = -1.2 (`WATER_Y` in
`apps/town/src/world/land.ts`, which the buildings' own canals use too); every channel is dug
2.4 m.

**The walled city.** The wall's centre line runs x -200 to 200 and z -243.5 to 223.5 (400 by
467 m, longer north to south). Gates: west (-200, -96), the hero with its water gate; east
(200, 79); north (-64, -243.5); south (54, 223.5); a gap cut through the north wall in 1931 at
(45, -243.5); the east gate rebuilt in 2012 at (200, -105). The moat is 30 m wide all round, 14 m
outside the wall. Along the south the moat is the Grand Canal, which comes down the west side
(x -328 to -298) from the north, turns east along the south moat and leaves to the east (z 237.5
to 267.5). Inside, a ring canal (9 m) runs inside each side wall and inside the north and south
walls (the one inside the south wall is 8 m, z 201.5 to 209.5, so that the back of the south gate
stands on its bank, as the north gate's does on its canal, and not in the water). The main canal
runs west to east at z 0 and is the first `stream` of the site's river (half-width 8, stone
quays from 1050); the six bridge plots stand on it at the street crossings and outside the walls.
Lesser canals run behind the rows of houses. Three run the whole width of the town: the two inside
the north and south walls (z -225 and 205.5) and the one behind the market (z 55). The others are
branches that come in from the ring canals and stop at a street, because the yamen, the temples and
the great houses stand across their lines further in: the one at z -65 comes in from both sides and
stops at the north-gate and south-gate streets either side of the yamen's block; those at z -145
(both sides) and z 128 (west side) are one block long. A dead-end branch is a *bang*, and Suzhou
has many. Each ends at the street in a landing: a timber staging at first, stone steps from the
Song. Every piece of water joins the rest.
North-south streets: x -145, -55 (the north gate street), 45 (the south gate street) and 135. East-west
streets: the two canal banks (z -25 and 22), N2 (z -105, from the west gate to the Ming garden), S2
(z 88, the market street to the east gate) and lanes at z -185 and 167. Houses stand in rows back
to back on the lesser canals, 15 m apart.

**When the streets were laid** (`roads.ts`; a street is not drawn before there is something for it
to reach, and none comes down to water before there is a bridge to carry it over). The village
has the path along the north bank and a footpath in front of its two farms on the south bank. The
first city (-514) has both banks, x -145 and x -55 from end to end, N2 from the west gate as far
as x 45, S2, and x 45 south of the main canal and north of it only from the bank to N2, past the
landing at the head of the canal at z -65. The pile bridges of the three streets over the main
canal are of 500 BC (the bridge lineage's first stage), so the few metres from each bank street to
its bridge (the `-bridgehead` pieces) are of 500 BC too. In AD 100 a lane is laid up x 135 from the
north bank to the gate of the Han manor, with a timber bridge over the canal at z -65, and N2 is
carried on from x 45 to the manor; in 250 N2 is laid east of x 135 for the loom shed. The wards of
610 lay the rest: x 45 and x 135 north of N2, x 135 south of S2, and the lanes at z -185 and 167.
x 135 has no bridge over the main canal until 1130 (`bridge-east`), and its stretch from the south
bank to S2 and its bridge over the canal at z 55 are of that year. The suburb's street (x -270)
is of 610 north of the main canal, stopping short of the bank, and crosses it in 835
(`bridge-suburb`).

**Where things stand.** The yamen in the middle north of the main canal (-5, -59.7; the People's
Committee's compound of 1955 is half as deep as the old yamen's plot and stands in the middle of it,
so a site prop, `forecourt-committee`, paves the way from the bank street to its gate); the temple
and the pagoda north-west (-121, -140.5 and -84, -121.5), the later temple and pagoda in the
south-west; the guild theatre (-33.5, -129.5); the Confucian temple and academy south-east
(68, 136.5) beside the merchant's mansion (110.5, 116.5); the market and the inns along both banks
of the canal south of the main canal, with the hero market at the central crossing (-38.2, 39.5);
the Ming garden north-east (103.5, -100.5) with the museum of 2006 north of it (105, -156.5; a Kunqu
pavilion stands there from 1580 until it is cleared for the museum), the museum's garden court
against the old garden's back wall, as the Suzhou Museum lies beside the Humble Administrator's
Garden; the weaving bureau and the dye works north-east (64.5 and 157, -127.5). Outside the
west gate the suburb street (x -270) and the wharves and the customs house on the Grand Canal
(x -286). North of the moat: the station road (z -334, laid in 1904 for the railway works and the
first filature), the railway (z -360; one track in 1906), the
station (-55, -350.5), the filatures and the straw huts (z about -300). Further north from the
1950s: the north road (x 0, 1953, over the tracks by a level crossing with its booms and keeper's
hut, closed in 1997: then a footbridge, and the flyover of the avenue at x 320 for the traffic), the state silk factory, the workers' villages and their club along lanes at z -400 and
-470; the high-speed station (0, -590) on its viaduct from 2011, the north road carried on to its
front. East of the moat: farms along a path on the moat's bank (x 255). In the first city it runs
from the east gate's road south past the one farm there; from AD 100, with the Han farms, north to
the main canal and on past the farms beyond it, the two banks joined by a ferry (a staging on each
bank and a sampan, 100 to 1966); from 610 south to the Grand Canal and over its sluice to the farm
road. The motor road takes the path's line north of the main canal in 1906 and south of it with
the bridge of 1966. The east gate's road ran on east into the country until the lake
was dug across it in 2007, and the west gate's ran on west until the Grand Canal was dug across it
in 610 (from then it stops at the wharves, until the bridge of 1100 and the road to the lake). The farms go about 2008. The mission college (1903), then from the 1990s the new
district: the industrial park (z -275), the coach station, the towers, the civic centre and its
square (2008), the mall, the arts centre, the new temple and the lake (470 to 620, 85 to 185).
South of the Grand Canal the farms, which stay.

**Through time.** A village on the creek from -600; the earth wall and moat in -514, with the
ring canals and the main lesser canals; the Grand Canal and the Tang wards in 610; stone banks
from 1050 (moat 1351); the Jin sack of 1130 strikes about a quarter of the houses then standing
inside the walls; no wall from 1276 to 1351 (the Yuan); the densest years are the Ming and Qing; the
Taiping war of 1860 strikes about a third of the houses and two shops (one in the suburb), and ends the
scholar's retreat (the Taiping king's palace is built on its site); the bombing of 1937
strikes the market crossing and a shop, an inn, the yamen and a filature. In 1958 the wall comes down:
the north, east and south gates go (`until: 1958`) and boulevards are laid on the wall line, but a
stretch either side of the west gate is kept and the gate stands. Gates and wall are rebuilt on
the east side in 2012. Farms are cleared about 2006 to 2008. Inside the moat nothing built after
1990 is taller than about 24 m.

**Open ground.** The wall takes in far more land than the first town needs, and what is not yet
built on is farmed (`fields.ts`). The ground between the streets and the canals is cut into small
fields; each is a paddy from the year it is reclaimed (the bands nearest the main canal first, the
rest by 300 BC) until the Tang, a kitchen garden from 700 until the wall comes down, and a few trees
after 1958 on the little never built on. A field goes in the year the first plot that touches it is
built: the file works that out from `plots.ts` and the lineages, so a new or moved plot clears its
own ground. Fields stop 2 m short of every street and canal line.

**The country.** The river comes from the lake side in the west, round the south of the town (z about
400) and away to the east, with almost no fall: mud and reeds, no gravel. The city canal is taken off
it at a sluice at x -714 (timber from 1100, concrete from 1965) and comes back to it in the east. Until
the polders are laid out (to about 600) the plain is marsh and copses; then large diked fields (Tang),
small paddies with narrow balks (Song to 1949), strips squared up by the communes. Colours are those
of summer rice, with flooded and ripe fields between them; nothing is farmed in the suburb, between
the ramps, in the district or in a wood (`fertile`). From about 1560 fish ponds lie west of the Grand
Canal between raised dykes planted with mulberry, which go in the 1950s and 1960s; some ponds stay.
Fifteen villages look south in two rows, with a camphor at each end and bamboo behind: thatch, then
white walls and tile, plain two-storey boxes from the 1980s, villas from about 2003. The suburb strip
between moat and Grand Canal has huts from 640, shop rows from 1030, is burnt in 1860 and rebuilt
from 1867 (kept north of the canal, flats south of it from 1989). Tea grows on the hills in the
south-west from the Tang; rows of slim redwoods (*Metasequoia*) line canals and country roads from
about 1970. Every lot is asked for from `taken.ts` and given for as long as nothing else takes its
ground, and groups of houses are rebuilt in parts some years apart, so no year changes much at once.

**Roads of the motor age (`highway.ts`).** Traffic keeps right, one plan for each age. 1935 the motor
road on the line of the station road; 1986 the numbered national highway on the same line, its yellow
middle line; 1996 the expressway west of the town, four lanes, its one junction a trumpet so that one
toll plaza takes everyone; 1997 the avenue at x 320 with a flyover over highway and railway; 2004 the
elevated ring, six lanes, with a diamond at the avenue; 2006 the expressway made eight lanes wide. The
line follows the Shanghai to Nanjing expressway (1996, widened 2006). The years of the ring (Suzhou's
own is of 2014), of the avenue and of the motor road of 1935 are a typical choice without a source.

Lamps of the highways have years of their own (`lamps-highway-*`: sodium, LED from 2018) and stand on
the ring, the avenue, the ramps, the toll plaza and the junction, not on the open expressway. Edge
lines are solid, as on Chinese roads. Noise walls stand where the expressway passes the two villages
and where the ring passes the workers' flats: typical for the date, no source for this very road.

**Yards and edges.** `yards()` in `country.ts` fills what lies between the houses with what the age had
there: vegetable beds, pens, ricks, nets, cloth on lines, then bicycle sheds, garages, courts with
parking, hoardings. Each place has its list of ages; a yard takes only ground that is still free. Canals
are walled with steps and boats inside the town and have earth banks with reeds and willows outside
it; the canal of the new district has stone quays from 2007.

**Railways (`railway.ts`).** One track in 1906 with a passing loop at the station; the second in 1959
to the west and in 1976 to the east; overhead wires from 1 July 2006. The high-speed line (2011) is on
a viaduct: 4.6 m up at the station (the station's model), climbing 2 in 100 to 11 m to clear the
expressway and the avenue.

**The Grand Canal** passed through the south moat until 1986, when a new channel took the barges south
of the town: here a cut from the south-west corner to the river, with a gate at its head. From then
the moat has only tour boats.

**Woods and street furniture.** The engine plants no trees here (`trees: []`): every tree is a cheap
model of the site's own, placed by `country.ts` and `scenery.ts` on ground that `taken.ts` says is
free in all its years. The ground is darker only under trees that stand in that age (`woodFloor`). Buildings that overrun their plots are in its `OVERSIZE` table: add a line for
any new one. Street lamps are electric from the start (`lamps.ts`): bulbs on timber poles from 1912,
mercury on concrete poles from about 1958, sodium on steel masts from about 1985, LED from about 2012.
Lamps, poles, parked cars, bicycles and boards (`scenery.ts`) follow three rules the audit cannot
check, because it does not see a thin post and expects furniture on streets: nothing stands along
a street before that street is laid or after it has gone (so each street's lamps and trees are a
prop of the street's own year); posts stand on the pavement and boards behind it; nothing is
parked or planted in the mouth of a side street, on a crossing, or over a canal a street bridges.
The public wells stand in the corners of the crossings, on the street, from 907 (while the wards
are walled a crossing is the blank corner of two ward walls, and each house has its own well) until
the streets are widened for wheels in 1912.

**The wards (`town/wards.ts`).** From 610 to 907 the blocks that hold houses are walled wards
(fang). A ward is one block of the grid: its lane is the east-west street its houses face; its long
walls of rammed earth stand on the back lines of the rows (the canal bank, where a canal is dug);
its short walls stand along the north-south streets, with the ward's gate across the lane in each.
So the north-south streets and the bridges are the streets outside the wards, and every lane can be
shut. The yamen, the temple and the aristocrat's villa close their wards with their own compound
walls, and the villa's gate opens on the street outside, as rank allowed. The blocks beside the west
wall are closed on that side by the canal inside the wall. Thirteen wards: four on the north bank
street (the main canal closes their south side), four on the west gate road, one on the back lane
north of the temple, three on the east gate road and one on the back lane south of it. The walls
are a site prop and not part of the house, so they are continuous and stand before a ward's last
house is built; they come down when the Song era begins and the houses are left open to the canals
behind. Each ward's walls are solid to a walker: the way in is through a gate. Evidence: the
excavated wards of Chang'an and its small two-gate wards; that Jiangnan wards were bounded by
canals is an inference from Suzhou's sixty Tang wards in its canal grid. Nothing survives above
ground.

**Checking the plan.** `cd apps/town && npx tsx tools/site-audit.ts china - <dir>` draws the plan of
a spread of years as PNGs and lists every place where a building, a field, a tree, water or a
street lies on another, and every plot with no street at its front. Run it after moving a plot, a
street or a channel: it should end `nothing in N years`. What is meant is written down, with the
reason, in `packages/region-china/site-audit.allow`, by group and with the largest area allowed:
house steps going down into the canal behind (3 m²), the end house of a row standing in the canal
inside the west wall, gates standing across their streets, riverside farms that face the water,
buildings that front on their own forecourt or on the lake, the level crossing. A line there that
no longer matches anything is reported as stale and should be removed.

**How the wall is drawn.** `town-walls.ts` is its own circuit rather than the kit's
`wallCircuit` (which closes on a river): each side is drawn in its own frame from corner to gate to
corner, broken at the main canal (the wall ends at z -20 and 20 on the east and west sides, where
the canal passes between the bridge plots), with corner towers and end towers. Each age has its
own phase: earth (-514), Han (-200), brick (922), none 1276 to 1351, Yuan and Ming (1351), Qing
(1662), Qing with the 1931 gap, the stretch kept from 1958, the stretch rebuilt in 2012.

**Water and ground, for whoever edits it.** The river, the main canal, a brook and a cut-off bend are
the site's `river` (`river.ts`). All other water is dug by props (`water.ts`): each channel is a rectangle 2.4 m deep, open at every edge
where it meets other water and closed at the head of a dead-end branch, with a
water sheet at y -1.2 (kept clear of the river's own ribbon, which spans z -11.5 to 11.5) and, from
its stone year, a bank wall and coping along every edge that is not a plot's own canal side. The
ground is fine only where it has to be (`ground.ts`). Everything dug is in detail patches, and a patch's rim is never dug. So the moat, the ring
canals, the city's canals and the Grand Canal beside the city, being one body of water, lie in a
single patch (x -330.7 to 252.5, z -308.1 to 277.7), which is drawn in cells of 2.5 m where other
patches use 1.5 (its water is all square to the axes and edged with quays, and at 1.5 m it alone
was 300,000 triangles). The Grand Canal leaves that patch in two
places, and a stone sluice stands over each seam, 610 onwards; the channel of 1986 in a third, under
its gate. Patch edges must sit on the main sheet's grid lines: `grid.ts` works them out. The city's
patch is drawn with `weld`, which draws undug blocks of it as single level pieces.

---

## home: "Courtyard House"

`plotSize: [14, 32]`, kind `home`. One ordinary townsman's household: farmer, boatman, shopkeeper,
weaver, clerk; and after 1949 the many families who share what one family had. Jiangnan houses are
narrow and deep, a row of halls and skywells one behind another (each a jin, "a step in"), so the plot
is deep: front (+Z) on the street, the back (-Z) often on a canal, with steps down to the water.
Several plots stand side by side in a row sharing side walls: leave the side walls blank and vary
honestly with the seed (one bay more or less, a storey more, which side the fire lane is on). Keep
the early stages well inside the plot. The two last stages **stand alone** on new ground outside
the walls (the walk-up to the north or east, the tower in the new district); every other stage is
inside the walls.

| from | id | building |
|---|---|---|
| -600 | `ganlan-house` | A Wu farming family's house raised on piles (ganlan): a timber floor about 1.5 m up on round posts, one room about 8 × 5 m under a steep thatched gable roof whose ridge poles cross at the ends, walls of split bamboo and reed mats plastered with mud, a notched-log ladder, pigs and hens underneath, a dugout at the ditch, a strip of paddy. Evidence: the excavated posts and joints of Hemudu (about 5000 BC) and later lower-Yangtze sites, and a bronze house model from a Warring States tomb at Shaoxing *(verify)*. `end: renewedBy(-100)` |
| -150 | `han-house` | A Han townsman's house as the pottery models in southern Han tombs show it: a timber frame filled with earth and plastered, a straight tiled gable roof with round end-tiles and no upturn, an L-shaped plan of two ranges round a small yard behind a walled gate, a raised granary or loft in one corner, a well. No brackets (only towers and great halls had them). Say on the card that it is built from tomb models and that no Han house stands. `end: renewedBy(650)` |
| 700 | `ward-house` | A Tang house inside one of the walled wards (fang): a three-bay hall facing south across a yard behind a gate-room, red-brown timber and white plaster, a low-pitched tiled roof with deep eaves and a first slight lift at the corners, straight-barred windows, no brackets; a kitchen shed and vegetable beds behind, running back to the ward's wall (which the town builds, see "The wards"). Evidence: Dunhuang murals, Tang regulations (commoners' halls of three bays and four rafter spans), excavated Chang'an; nothing in Jiangnan. `end: renewedBy(1100)` |
| 1135 | `canal-house` | A Song shop-house rebuilt after the Jin sack of 1130: a one-bay or two-bay front of removable boards opening the shop to the street, a second storey under a steeper roof with upswept corners, lattice doors, a skywell, the family hall behind, and at the back stone steps down to the canal (a hebu) with a moored boat. Evidence: the Pingjiang map (1229) for the canals behind the houses; the Qingming scroll (Kaifeng, early twelfth century: say so) for the shopfronts. `builtUntil: 1270`, `end: renewedBy(1480)` |
| 1450 | `skywell-house` | The Ming house: three bays (the sumptuary limit), the front hall single-storey and the rear range two storeys round a small skywell, grey brick walls whitewashed, flush gables, small dark tiles, dark timber, paper and oyster-shell windows, a plain doorway in a blank wall with a black-lacquered door; no brackets, no paint. About 11 × 24 m. Cameo: the Ming halls that survive in the villages of Dongshan on Lake Tai, such as the Mingshan Hall (late Ming or early Qing); the better-known Ming houses of Huizhou differ (horse-head gables, carved lattice galleries) and are not the model. Durable |
| 1742 | `courtyard-house` | The Qing house of a well-off family, three or four courts deep on one axis: a gate-room on the street, a sedan-chair hall, the main hall facing a carved brick gate-tower (menlou) across its skywell, the two-storey women's quarters behind; a narrow side fire lane (bilong) along one side; walls up to 7 m with stepped or curved gables (`b.stepGable`). Cameo: the Shen Hall, Zhouzhuang (built 1742 by Shen Benren: seven courts and five gate-towers), much reduced. Revision (1956): divided among many families: lean-to kitchens of brick and asbestos sheet in the skywells, coal stoves, washing on bamboo poles, bicycles in the gate-room (the "big mixed courtyard", dazayuan); write the lean-tos in `shared.ts` so the rebuilt house can use them too. Durable |
| 1870 | `rebuilt-house` | Rebuilt after the Taiping war, on plots the planner strikes in 1860: one court where there had been three, a two-storey front range with a plain boarded front, reused bricks of mixed tone under the whitewash, a plain doorway with no carved gate-tower, some ground left as a vegetable garden. Families returning or newcomers from elsewhere rebuild cheaply. `builtUntil: 1895`. Revision (1956): the same lean-tos as `courtyard-house`. Durable |
| 1996 | `walk-up` | **(stands alone, 32 × 14)** Commodity housing after the housing reforms of the 1990s (the allocation of flats by the work unit ends in 1998): a six-storey walk-up of two stair entries on a concrete frame, white tile or pale render, steel security grilles caging every window and balcony, air-conditioner boxes, a pitched grey "hat" roof, common on Suzhou blocks of the time, bicycle sheds and a gatehouse to the estate (xiaoqu). Outside the walls |
| 2012 | `tower` | **(stands alone, 30 × 30)** A thirty-storey residential tower in a gated compound in the new district: shear-wall concrete faced in beige render or stone-like panels, bay windows and glass balconies, a crown of fins, a lobby of polished stone; at its foot a gatehouse and a landscaped garden with a token pavilion. About 90 m: keep it cheap (one merged mesh per facade band) |

## lane: "Lane and Block"

`plotSize: [26, 18]`, kind `workers`. Rooms built in rows to rent or to allot, for those who had no
house of their own: tenants, weavers, mill hands, and after 1949 everyone the work unit housed. A row
of several small dwellings facing the lane (+Z). The Song and Ming rows and the lane houses are inside
the walls; the straw huts stand outside by the railway; the last three stages **stand alone** on new
ground (the workers' village and work-unit block to the north and west, the resettlement estate at
the edge of the new district to the east).

| from | id | building |
|---|---|---|
| 1135 | `rental-row` | A Song row of rented rooms along a lane: four one-bay units of one storey under one tiled roof, timber and plaster, board doors and lattice windows, a shared well and a drain. In the Song cities the state (through an office of houses for rent) and temples and rich families let rooms to the poor *(verify the Jiangnan evidence)*. `end: renewedBy(1500)` |
| 1550 | `weavers-row` | A Ming weavers' row in the east of the city, where the journeymen gathered each morning to be hired: one-bay, two-storey timber fronts with removable boards below and a lattice gallery above, a tall loom room behind; the back over the canal, the upper floor projecting on timber brackets, steps down to the water. Dig the canal strip along the back (`b.trench`). In 1601 the weavers of Suzhou rose against a new tax on looms (the riot led by Ge Cheng). Durable |
| 1922 | `shikumen-lane` | A lane (lilong) in the Shanghai manner: a row of two-storey brick houses each with a stone-framed door (shikumen) under a moulded pediment, a small front court behind a high wall, a kitchen and a rear room (tingzijian) behind, red and grey brick in bands; an entrance arch to the lane with a name plaque (abstract strokes). Shanghai built them from the 1870s; Suzhou has a few lanes of the 1920s and 1930s *(verify a named one)*. Durable |
| 1934 | `straw-huts` | The shanties of migrant mill hands, many from the poor north of the province (Subei): low huts of bamboo frames and reed mats, a few made of upturned boats, packed along a canal bank by the mills, with a stove of mud brick and a plank walk. Outside the walls by the railway. `end: { year: 1958, fate: 'cleared', note }` (cleared for the workers' villages) |
| 1953 | `workers-village` | **(stands alone, 44 × 24)** A workers' new village: two or three blocks of three storeys in grey or red brick under pitched tile roofs, set among trees, with shared kitchens and lavatories on each floor at first, a laundry yard and a notice board. Cameo: Caoyang New Village, Shanghai (begun 1951), the first and the model |
| 1975 | `work-unit-block` | **(stands alone, 44 × 14)** A factory's housing block inside its compound wall: five storeys of brick with precast concrete floors, an open gallery along the front serving every flat, coal stoves and washing on the galleries, a flat roof, a slogan in red along the end wall, bicycle sheds |
| 2006 | `resettlement-estate` | **(stands alone, 44 × 30)** A resettlement estate for villagers whose land was taken for the development zone: two identical six-storey blocks with pale render and red or grey pitched roofs, shops in the ground floor along the road, garages used as workshops, laundry on poles, a gate and a guard. Built in thousands round every Jiangnan town |

## mansion: "Mansion and Garden"

`plotSize: [44, 50]`, kind `elite`. The richest household in town, and where it put its money: the
halls on the axis to the east, the garden beside them to the west, all behind blank white walls.
Front (+Z) on the street. The Ming mansion and garden is the set piece. The Republican villa and the
villa estate **stand alone** outside the walls (the villa by the station road, the estate in the new
district by a lake).

| from | id | building |
|---|---|---|
| 100 | `han-manor` | A Han landowner's walled manor as the tomb models show it: a gate with a tiled roof, a hall and side ranges round a court, and at one corner a watchtower of three storeys with bracket arms carrying its eaves and a balcony at the top; straight tiled roofs. Most such models are from tombs in the Central Plain and Guangdong: say so. `end: renewedBy(350)` |
| 380 | `aristocrat-villa` | An Eastern Jin aristocrat from the north settled in the south: low halls with verandas round a court, eaves beginning to curve, and a garden of bamboo, a pond and upright rocks. Little is known: the first recorded private garden of Suzhou, Gu Pijiang's, of the fourth century, was praised for its bamboo and rocks *(verify)*. Hedge everything. `end: renewedBy(700)` |
| 1045 | `scholar-retreat` | A Song scholar's retreat: a three-bay hall with lattice doors and a steeper roof with upswept corners, a small court, and a garden of water round a mound with an open pavilion. Cameo: the Canglang Pavilion, Suzhou, made by the poet Su Shunqin from an old Wuyue garden in 1044 or 1045 *(verify)*; the present one is a Qing rebuilding. (The Master of the Nets Garden began as Shi Zhengzhi's Hall of Ten Thousand Volumes after he retired in the 1170s; the often quoted "1140" is too early, as he passed his examinations in 1151.) Durable |
| 1530 | `ming-garden` | The set piece (up to about 12,000 triangles). The halls on the axis: gate-room, sedan hall, main hall, two-storey rear; the garden to the west: a pond with an irregular stone edge, a "mountain" of Lake Tai rock with a path through it, a waterside pavilion, a two-storey belvedere, a covered walk with lattice windows in the wall, a moon gate, a zigzag bridge, bamboo and a pine. Cameo: the Humble Administrator's Garden, Suzhou (begun about 1509 for the retired censor Wang Xianchen; Wen Zhengming painted it in 1533), much reduced. Revisions (1952): taken over, restored and opened as a public park, as most Suzhou gardens were in the 1950s; (1997): listed as World Heritage with three other Suzhou gardens (five more in 2000). Durable |
| 1770 | `merchant-mansion` | A Qing merchant's house of five courts with little garden: carved brick gate-towers facing each hall, two-storey ranges joined by a gallery all round the rear court (a "running-horse" gallery), tall gable walls, a small stage for family theatricals, a side garden with a rockery. Cameo: the house half of the Master of the Nets Garden, rebuilt by Song Zongyuan from about 1765. `builtUntil: 1850` |
| 1899 | `western-wing` | A silk magnate's house: Chinese halls in front, and behind them a two-storey Western house of red brick with deep verandas, tall glazed French windows, cast-iron balconies, coloured floor tiles. Window glass appears here for the first time in the lineage. Cameo: the Zhang Shiming house, Nanxun (1899 to 1906), whose fortune was in silk and salt |
| 1930 | `garden-villa` | **(stands alone, 36 × 36)** A Republican villa for a banker or official: two storeys of brick and render, a hipped roof of red machine tiles, steel windows, a veranda on round columns, a lawn, a rockery and a garage. Generic |
| 2010 | `new-chinese-villa` | **(stands alone, 30 × 30)** A "new Chinese style" villa: two storeys of white render, flat-pitched grey roofs with thin projecting eaves, screens of grey aluminium in a lattice pattern, glass to the floor, a walled garden with a pond and a single rock; in a gated estate by a lake. Generic; the style descends from Pei's Suzhou Museum (`influences: new-chinese-style`) |

## temple: "Buddhist Temple"

`plotSize: [40, 64]`, kind `worship`. A sacred site rebuilt again and again on the same axis: the
entrance (+Z) faces south, the main hall stands on its platform in the middle, the more private halls
behind. Most stages replace the one before on the same plot; the new temple of 2007 **stands alone**
on new ground outside the town (by a lake to the east). The pagoda belongs to the next lineage and
stands on its own plot beside this one: do not model it here.

| from | id | building |
|---|---|---|
| -200 | `she-altar` | Before Buddhism: the earth-god altar of the neighbourhood (she), a square mound of rammed earth under an old tree, a small tiled shrine and a stone. `end: renewedBy(330)` |
| 330 | `house-temple` | A house given to be a temple, as many in the south were (several Suzhou temples claim such a founding in the third or fourth century; treat the claims as tradition): a house's gate and hall, the hall now with an image on an altar, a few monks' rooms round the court, a bronze bell on a frame. Eaves just beginning to curve. `end: renewedBy(520)` |
| 520 | `liang-temple` | A temple under Emperor Wu of Liang (r. 502 to 549), when the poet Du Mu could later speak of "four hundred and eighty temples of the Southern Dynasties": a courtyard closed by covered galleries, an image hall with a hip-and-gable roof and curved eaves, red columns and white walls. No such temple survives in China; Hōryū-ji in Japan (rebuilt about 700) is the nearest standing picture of the type: say so. `end: renewedBy(780)` |
| 780 | `tang-hall` | A Tang hall of five bays on a stone-faced platform: bracket sets about half the column height, eaves projecting four metres, a low-pitched hip-and-gable roof with tall ridge-end ornaments (chiwei), red-ochre columns and white walls, straight-barred windows. Nothing of the Tang stands in Jiangnan; the type is known from the few surviving Tang timber halls, among them Nanchan Temple (782) and the East Hall of Foguang Temple (857) at Wutai, Shanxi: say so. The card mentions the Huichang suppression of 845 (the planner may strike a plot with `huichang`). `builtUntil: 900`. `b.cutaway` to show the frame |
| 1013 | `song-hall` | A Song hall three bays square: slender bracket sets, a steeper hip-and-gable roof with strongly upswept corners, columns of lobed ("melon") section, lattice doors. Cameo: the main hall of Baoguo Temple, Ningbo (1013), the oldest timber building in Jiangnan; build it as built, single-eaved. Revision (1684): a lower eave and outer aisle added round three sides, as at Baoguo (`b.eaveSkirt`). Also cite the Sanqing Hall of the Xuanmiao Daoist temple, Suzhou (1179), the largest Song timber hall south of the Yangtze. Durable |
| 1420 | `ming-temple` | The Ming temple, a set piece: a gate hall with two guardian figures, bell and drum towers either side of the first court, the main hall (Mahavira hall) on a platform with a double-eaved hip-and-gable roof and a band of small bracket sets, ochre-yellow walls along the street (`P.templeYellow`), a dharma hall behind, an incense burner, two ginkgos. `end: taipingWar` (ruin, 1860) |
| 1880 | `rebuilt-temple` | Rebuilt after the Taiping war, often grander than before: steep roofs with the sharply raised Jiangnan corners, ochre walls with a few large abstract strokes (the name of the Buddha), lattice fronts, a white-and-ochre screen wall at the gate. Cameo: Xiyuan Temple, Suzhou, burnt in 1860 and rebuilt in the Tongzhi and Guangxu reigns; Hanshan Temple, Suzhou (rebuilt 1906 to 1911). Revisions (1966): closed, the images taken out, used as a workshop, slogans painted over the ochre; (1980): reopened and repainted. Durable |
| 2007 | `new-temple` | **(stands alone, 60 × 80)** A new temple on a new site: a huge axis of halls in reinforced concrete painted to look like timber, bronze-coloured roof tiles, white marble balustrades on a terrace, a wide forecourt for coaches. Cameo: Chongyuan Temple, Suzhou, rebuilt on a new site and opened in 2007 *(verify)* |

## pagoda: "Pagoda"

`plotSize: [26, 26]`, kind `monastery`. The Indian stupa turned into a Chinese tower, beside the
temple. Seen from everywhere: finish all four sides, and keep it the tallest thing in town until the
1980s. **The brick-and-timber pagoda of 961, the bare core of 1550 and the Qing galleries of 1900 are
one building**: write its brick core once in `shared.ts`, and let the timber eaves and balconies come
and go round it. The steel pagoda of 2002 stands on a different pagoda plot, one that the planner
strikes in 1924 when its bare core collapses (as Leifeng did) and that skips `qing-galleries`; it is
not on new ground. The hero pagoda plot keeps `qing-galleries`.

| from | id | building |
|---|---|---|
| 250 | `stupa-tower` | The stupa meets the Chinese tower: a square timber tower of three storeys on a platform, each with its own tiled eave, crowned by a mast with nine bronze discs; images inside on the ground floor. Evidence: the temple built by Ze Rong at Xuzhou in the 190s (described in the Sanguozhi) and Han pottery towers. The tradition that Sun Quan built a pagoda at Suzhou's Ruiguang Temple in 247 is a legend: say so. `end: renewedBy(520)` |
| 520 | `timber-pagoda` | A five-storey square timber pagoda about 35 m high, each storey set in from the one below, deep eaves on bracket sets, a central mast running up through it to a spire of discs. None survives in China (the nine-storey Yongning pagoda at Luoyang, of 516, burnt in 534); the five-storey pagoda of Hōryū-ji, Japan, shows the type. `end: renewedBy(700)` |
| 700 | `tang-brick-pagoda` | A Tang square brick pagoda of seven storeys: flat eaves corbelled out in courses of brick, pilasters and bracket arms drawn in brick on the faces, a small arched opening on each side, a plain finial. Known from the Big Wild Goose Pagoda (rebuilt 704) and the Small Wild Goose Pagoda (about 709), Xi'an: none survives in Jiangnan. `end: renewedBy(961)` |
| 961 | `brick-timber-pagoda` | The Jiangnan pagoda (shared): an octagonal brick tower of seven storeys about 45 m high with a stair inside, brick bracket sets and columns drawn on every face, and round each storey a timber eave and a balcony on brackets (`b.eaveSkirt`), a tall iron spire. Cameos: the Yunyan Pagoda on Tiger Hill, Suzhou (finished 961 under Wuyue, now leaning and without its timber), and the Ruiguang Pagoda, Suzhou (1004 to 1030); Leifeng (975, Hangzhou) and the Beisi Pagoda (rebuilt in the Southern Song *(verify)*) were of the same kind. Up to about 9,000 triangles. Durable |
| 1550 | `bare-core` | The same tower with its timber burnt away: the brick core bare, with the holes where the joists of the balconies went, plants in the cracks, the spire bent. Leifeng's timber burnt in the Jiajing reign (usually dated 1555; traditionally the work of Japanese pirates), and Yunyan has stood bare for centuries. Revision (1957): iron bands and repairs to stop the lean *(verify for Yunyan)*. Durable |
| 1900 | `qing-galleries` | The same core given new timber eaves and galleries in the Qing manner: more eaves than storeys, steeper and more upswept, red-painted balustrades. Cameo: the Liuhe Pagoda, Hangzhou, whose Song brick core (1165) received its present thirteen timber eaves in 1900. Durable |
| 2002 | `steel-pagoda` | A pagoda rebuilt over the ruin of the one that fell: an octagonal tower of five storeys on a steel frame clad in bronze-coloured copper sheet, with lifts, a glass floor over the excavated base, floodlit. Cameo: Leifeng Pagoda, Hangzhou (collapsed 25 September 1924, rebuilt 2002) |

## yamen: "Yamen"

`plotSize: [44, 60]`, kind `power`. Where the state governed the town from: always a compound facing
south on its axis, behind a screen wall and a gate, with halls one behind another. Give explicit
colliders and leave courts and gates walkable. The Ming yamen is the set piece. The Taiping palace
**stands alone** inside the walls (on garden ground, north-east); the civic centre **stands alone**
in the new district.

| from | id | building |
|---|---|---|
| -514 | `wu-hall` | The hall of the king of Wu on a rammed-earth platform about 3 m high: a timber hall with a steep thatched or early-tiled roof, a stair up the front, a walled enclosure. Evidence: the walled Spring and Autumn city excavated at Mudu, west of Suzhou, from 2009 *(verify)*, and northern palace sites. Hedge everything. `end: renewedBy(-200)` |
| -221 | `commandery-office` | The seat of Kuaiji commandery (later Wu commandery) under the Qin and Han: a walled compound entered between a pair of gate towers (que), a hall on a platform, side ranges, straight tiled roofs with round end-tiles. Evidence: Han tomb reliefs and paintings. `end: renewedBy(600)` |
| 620 | `inner-city-gate` | The Tang prefecture in the inner city (zicheng): a gate tower of five bays on a brick-faced earth base pierced by a gate passage, big bracket sets, a low hip-and-gable roof; behind it the prefect's hall. `end: jinSack` (ruin, 1130) |
| 1135 | `song-yamen` | The Pingjiang prefecture rebuilt after 1130 as the Pingjiang map shows it: the inner-city wall and gate, halls in a row on the axis with side ranges, a pavilion and pond behind. From 1356 it was the palace of the rebel Zhang Shicheng, and it burnt when Zhu Yuanzhang took the city in 1367: `end: { year: 1367, fate: 'ruin', note }` |
| 1370 | `ming-yamen` | The set piece (up to about 12,000 triangles): the Ming county or prefectural yamen to the standard plan: a screen wall across the street, a three-bay gate with drum and plaques, a ceremonial gate, a long court with the six offices along its sides, the great hall where the magistrate judged, a second hall, the magistrate's residence behind, the gaol to the south-west; hip-and-gable roofs on the gates and halls, little colour. No yamen survives in Jiangnan: the best-preserved county yamen is at Neixiang, Henan (mostly rebuilt in the 1890s), and the Huozhou prefectural office, Shanxi, keeps a Yuan hall: say so |
| 1860 | `taiping-palace` | **(stands alone, 44 × 60)** The palace of a Taiping prince: a gate with painted beams, halls in a row, walls painted with landscapes and birds (Taiping painting avoided human figures *(verify)*), built in haste on a garden beside it. Cameo: the palace of the Loyal King, Li Xiucheng (Zhong Wang Fu), Suzhou (1860 to 1863), which Li Hongzhang took over after 1863 and which became a guild hall in 1872. Durable |
| 1930 | `revival-office` | The county government of the Nationalist years: two storeys of reinforced concrete with a hip-and-gable roof of grey or green glazed tiles, concrete columns painted red, brackets cast in concrete, steel windows, a flagpole in a forecourt. Cameo: the Mayor's Building of the Shanghai Civic Centre (Dong Dayou, 1933), much reduced. A plot may be struck in 1937 (`bombing1937`) |
| 1955 | `peoples-committee` | **(stands alone, 44 × 30)** The People's Committee building: three storeys of brick rendered grey, symmetrical, with a central entrance bay, a flat roof behind a parapet carrying a red star, tall windows, a forecourt with a flagpole. (the local People's Governments of 1949 became People's Committees in 1955). Built just as the "big roof" was condemned as waste (1955): no curved roof |
| 2008 | `civic-centre` | **(stands alone, 80 × 60)** A civic centre facing a vast square in the new district: a long block of glass and pale stone with a central atrium and a projecting canopy, a flagpole and fountains on the square. Generic |

## market: "Market Street"

`plotSize: [26, 22]`, kind `market`. Where the town buys and sells. From the Song on, shop-houses stand
in a row on a street, front (+Z) on the street, side walls blank, often a canal behind. The mall
**stands alone** in the new district; everything else is inside the walls or (the Ming arcade) on
the canal outside the west gate.

| from | id | building |
|---|---|---|
| 50 | `han-market` | A walled Han market (shi): a gate in a high earth wall, rows of stalls (lie) under straight tiled roofs, and in the middle a two-storey market tower with a drum and a flag that opened and closed the market. Evidence: stamped tomb bricks from Sichuan (Xindu and Pengxian) showing such markets: say so, and that nothing of the kind is known in Jiangnan. `end: renewedBy(600)` |
| 700 | `ward-market` | A corner of the Tang official market: a row of shops by trade (hang) along an inner street, a gate of the market ward with a drum: the market opened at noon to 300 beats of a drum and closed before sunset to 300 strokes of a gong (the Tang Liudian), and the evening drum shut the ward gates; low tiled buildings with deep eaves, red-brown timber and white walls. Known from Chang'an's East and West Markets: say so. `end: jinSack` (ruin, 1130) |
| 1135 | `shop-street` | The Song street of open shops rebuilt after 1130: a row of two-storey shop-houses opening straight onto the street, awnings on poles, cloth banners, a signboard on a post, tables out front; the canal behind. Evidence: the Pingjiang map; the Qingming scroll (Kaifeng: say so). `end: renewedBy(1500)` |
| 1520 | `canal-arcade` | Ming shop-houses along a canal: removable shutter boards across the whole front, living rooms above, and on the water side a covered walkway (langpeng) under a lean-to roof on posts, with steps down to the boats. Cameo: the covered canal walks of Xitang and Nanxun *(verify their dates)*. Durable |
| 1760 | `pawnshop` | A Qing pawnshop beside a silk shop: the pawnshop a tall blank box of whitewashed brick eight metres high with small barred windows near the top, a high counter behind a screen, a storehouse tower behind like a keep; the silk shop beside it with a lattice front and a hanging sign. Generic. Durable |
| 1925 | `republican-block` | A three-storey shop block on a street widened for rickshaws and buses: brick and concrete, a Western parapet with a pediment and the date, tall steel windows, a shopfront of glass and boards, signboards with abstract strokes. Not an arcaded qilou: those belong to the far south. Cameo: Guanqian Street, Suzhou, widened in the late 1920s *(verify)*. A plot may be struck in 1937 (`bombing1937`) |
| 1956 | `state-store` | The state department store: four storeys, symmetrical, rendered, with big plate-glass windows, a red star and a slogan band along the parapet, bicycles in racks outside. Revision (1988): the front faced in white tile with blue glass and a neon sign |
| 2010 | `mall` | **(stands alone, 70 × 60)** A mall in the new district: a box of glass and metal panels with an LED wall across one corner, an atrium inside (`b.cutaway`), a cinema on top, a plaza with scooters and a car park ramp |

## silk: "Silk Works"

`plotSize: [36, 26]`, kind `work`. Jiangnan's great trade, from the household loom to the industrial
park. Front (+Z) on the street; the dye works needs water and digs its canal strip at the back. The
first four stages are inside the walls; the last five **stand alone** on new ground (the filature by
the railway north of the moat, the state factory to the north-west, the township workshop among the
fields, the park factory in the new district); the creative park is the state factory reused.

| from | id | building |
|---|---|---|
| 250 | `loom-shed` | A household's sericulture: a thatched timber shed with a treadle loom and racks of round bamboo trays of silkworms, mulberry trees outside, a reeling pot over a stove. Silk was then a northern speciality and Jiangnan a minor producer: say so. `end: renewedBy(800)` |
| 1145 | `drawloom-house` | A Song weaving household: a house whose loom room has a raised roof to take a drawloom about four metres tall, with the drawboy sitting on top working the pattern cords while the weaver sits below. Evidence: the Gengzhi tu (pictures of tilling and weaving) presented by Lou Shou about 1145, known from later copies. `b.cutaway` to show the loom. `end: renewedBy(1450)` |
| 1400 | `weaving-bureau` | The imperial weaving bureau: rows of loom sheds round courts behind an official gate with plaques, an office hall, dye vats and storehouses, all under plain grey roofs. The Ming had a dyeing and weaving bureau in Suzhou *(verify the founding year)*; the Qing Suzhou Weaving Bureau, from the 1640s, made silk for the court. `builtUntil: 1700`. Durable |
| 1720 | `dye-works` | A Qing dye works on the canal: vats sunk in the floor of an open shed, tall drying frames of bamboo hung with lengths of coloured cloth, a boat landing. Suzhou's calendering shops, where men rocked huge stones to press cloth glossy, worked mostly cotton: if you add one, say so. Durable |
| 1904 | `filature` | **(stands alone, 50 × 36)** A steam filature: a long single-storey brick reeling hall lit by a clerestory, a boiler house and a tall brick chimney, a cocoon warehouse of two or three storeys with ventilated drying floors. The first filature in Wuxi opened in 1904 *(verify: Yuchang)*; cameo: the Yongtai Filature, Wuxi, now part of the China Silk Industry Museum *(verify)*. Many were bombed or closed in 1937 |
| 1958 | `state-silk-factory` | **(stands alone, 50 × 40)** A state silk factory of the work-unit years (shared with `creative-park`): saw-tooth north-light weaving sheds, a three-storey office block, a water tower, a gate with a slogan arch and a red star, bicycle sheds, the compound wall |
| 1985 | `township-workshop` | **(stands alone, 36 × 26)** A township enterprise among the fields: a two-storey block of brick and concrete with steel windows and its name painted on the front, a yard of bales and drums, a small boiler chimney, a truck |
| 1998 | `park-factory` | **(stands alone, 60 × 40)** A standard factory in the industrial park (begun 1994): a steel portal frame clad in blue steel sheet (`P.steelRoofBlue`), a two-storey glass office at the front, loading docks with trucks, a car park and a flagpole with three flags |
| 2012 | `creative-park` | The state factory of 1958 reused as a creative park: the sheds painted, glass inserted in the gable ends, cafés and studios, the slogan arch kept as decoration. **The same building as `state-silk-factory`** (share it with a `reused` flag) |

## bridge: "Canal Bridge"

`plotSize: [16, 40]`, kind `crossing`, `river: [-8, 8]`. **The street runs along Z through the
origin; the canal runs along X between z = -8 and z = +8.** Banks at y = 0, water at y = -1.2, bed
about y = -2.4, the canal sides faced in stone from the Song on. A deck must meet the street (y = 0)
at z = ±18; call `b.noCollide()` and `b.deck(...)` as the other regions' bridges do. Boats must pass
under the arches: Jiangnan arch bridges are steep, with steps up and down, and their crowns stand
four to seven metres above the water. The stone dates a Suzhou bridge: purplish Wukang stone in the
Song and Yuan, grey limestone (qingshi) in the Ming, granite (Jinshan stone) in the Qing *(verify;
this is the usual rule of thumb in Suzhou bridge studies)*. Most stages replace the one before on
the same crossing; the double-curved arch **stands alone** on a road crossing outside the walls.

| from | id | building |
|---|---|---|
| -500 | `pile-bridge` | Log beams laid on pairs of piles driven into the canal bed, a deck of split logs and earth, no railing; a dugout tied up beside it. `end: renewedBy(620)` |
| 620 | `red-railed-bridge` | A Tang timber beam bridge on stone piers, with railings painted red: Bai Juyi, prefect of Suzhou in 825 to 826, wrote of the city's "three hundred and ninety red-railed bridges". A slight hump for boats, timber deck. `end: renewedBy(1100)` |
| 1050 | `stone-beam-bridge` | A Song stone beam bridge: long slabs of purplish Wukang stone on piers of the same stone, two or three spans, low stone railings with posts, steps where the deck rises. Durable |
| 1250 | `song-arch-bridge` | A Southern Song stone arch: one segmental arch of thin Wukang stone voussoirs, the roadway rising and falling in steps, low solid parapets. Durable |
| 1500 | `three-arch-bridge` | A Ming bridge of three semicircular arches in grey limestone, the middle one highest, stepped approaches, stone railings, a small shrine or carved lion at the ends. Durable |
| 1750 | `granite-arch-bridge` | The Qing high single arch in granite: a semicircular arch about 10 m across, its crown about 7 m above the water, long stepped approaches, couplets cut on the arch stones (abstract strokes), vines in the joints. Cameo: the arch bridges of Tongli and Zhouzhuang; Wumen Bridge on the Grand Canal at Suzhou (1872) *(verify)*. Durable |
| 1930 | `concrete-bridge` | The arch replaced by a flat reinforced-concrete bridge for rickshaws, carts and buses: a gentle ramp, a beam deck on two piers, concrete railings with panels, electric lamp posts. Suzhou flattened bridges on its new roads in this way *(verify a named one)* |
| 1966 | `double-curved-arch` | **(stands alone)** A double-curved arch bridge for lorries: concrete arch ribs with small vaults between them (curved both along and across the span), open spandrel arches, a flat road deck and plain railings. The type was devised in Wuxi county in 1964 and built all over China in the following years because it needed little steel *(verify)* |
| 2008 | `heritage-arch` | A concrete bridge in the old manner, built when the old town was restored: a hump arch faced in granite, stone railings, lights set in the arch. The heritage restorations of the 2000s |

## school: "Temple of Confucius and School"

`plotSize: [40, 56]`, kind `culture`. Learning as the road to office: the temple to Confucius and the
government school in one compound, the temple on the axis (facing south, +Z), the school beside or
behind it. The mission college, the 1950s teaching block and the museum **stand alone** (the college
outside the east wall, the block on new ground to the north, the museum inside the walls in the
north-east).

| from | id | building |
|---|---|---|
| 700 | `county-school` | A Tang school and shrine of Confucius (from 630 every prefecture and county was ordered to have one): a walled court, a small hall with the image of Confucius, a lecture hall, rooms for students; Tang carpentry, little colour. `end: renewedBy(1035)` |
| 1035 | `temple-and-school` | The prefectural school founded by Fan Zhongyan in 1035 (he gave land he had meant for his own house): the first "temple and school in one" (miaoxue), the temple to the left (east) and the school to the right (west); a semicircular pool (panchi) with a bridge, the lattice-star gate (lingxing men), the hall of Confucius on a platform, the lecture hall. Burnt in 1130 and rebuilt from 1141: say so on the card. Durable |
| 1474 | `great-completion-hall` | The Ming hall of Confucius (Dacheng dian) rebuilt in 1474 *(verify)*: seven bays, red columns, a double-eaved roof (hip or hip-and-gable *(verify which)*), a broad terrace, old ginkgos; in front a stone memorial archway (paifang) to the town's examination graduates. Revisions (1966): the statues smashed and the halls used as a store; (1985): restored, the stone tablets gathered in it as a museum of inscribed steles (as at Suzhou). Durable |
| 1713 | `academy` | A Qing academy (shuyuan) in the grounds of the school: lecture halls round courts, a two-storey library tower, a small pagoda-like tower to the god of literature (Kuixing), students' rooms. Cameo: the Ziyang Academy, founded in 1713 in the Suzhou prefectural school by the governor Zhang Boxing. Revision (1904): the examinations are being abolished (1905) and the academy becomes a modern normal school: a blackboard, desks in rows, a flagpole |
| 1903 | `mission-college` | **(stands alone, 40 × 36)** A mission college building: three storeys of red brick with a clock tower, round-arched windows, a hipped roof, a veranda, a name-board in English and abstract strokes. Cameo: the main building of Soochow University, Suzhou (begun 1901, finished 1903; named Allen Hall for the founder Young John Allen after his death in 1907) |
| 1954 | `big-roof-block` | **(stands alone, 44 × 24)** A teaching block of the first Five-Year Plan: three storeys of brick, symmetrical, with a big Chinese hip-and-gable roof of grey tile over the centre and lower roofs on the wings, concrete brackets, steel windows. The "national form" that was condemned as waste in 1955, so most blocks after it have flat roofs: say so |
| 2006 | `museum` | **(stands alone, 50 × 50)** A museum in white walls and grey stone lines: white rendered volumes edged in dark grey stone, faceted roofs of glass and steel screened by lattice, a pool with a stone bridge and a "mountain" of split stone slabs against a white wall. Cameo: Suzhou Museum (I. M. Pei, 2006), reduced. `influences: new-chinese-style` |

## inn: "Wine Shop, Teahouse and Hotel"

`plotSize: [24, 22]`, kind `hospitality`. Drink, talk and a bed for the night. Front (+Z) on the
street or the canal. The hotel tower **stands alone** outside the walls; the boutique hotel is made
of old houses inside them (a different plot from the hotel of 1925); every other stage replaces the
one before.

| from | id | building |
|---|---|---|
| -100 | `han-lodge` | A Han lodging house for travellers and officials on the road: a walled court with a gate, a hall, rooms along one side, a stable, straight tiled roofs. Hedge: known from texts and tomb paintings. `end: renewedBy(700)` |
| 780 | `wine-shop` | A Tang wine shop by the water: a low tiled building with a counter open to the street, jars of wine, benches, and a long blue-and-white cloth flag on a pole; Du Mu's line on Jiangnan spring, "wine flags in the wind by the water villages and hill walls", is the picture. `end: renewedBy(1100)` |
| 1140 | `wine-tower` | A Song wine tower (jiulou): two storeys with balconies of lattice, and in front a festive gateway of poles lashed together and hung with coloured cloth and lanterns (caimen huanmen). Evidence: the Qingming scroll (Kaifeng) and the accounts of Hangzhou's wine towers in the Mengliang lu. `end: renewedBy(1500)` |
| 1700 | `teahouse` | A Qing teahouse on the canal: an open hall of lattice fronts on two storeys, square tables and benches, a raised platform at one end where a storyteller and a musician perform pingtan (Suzhou storytelling to the lute), stoves and kettles by the door, boats tied below. Durable |
| 1925 | `hotel` | A Republican hotel for travellers off the train: three storeys of brick and render in a Western manner, a porch, tall glazed windows, a roof garden, a name-board in abstract strokes. Generic. A plot may be struck in 1937 (`bombing1937`) |
| 1956 | `guesthouse` | A state guesthouse in a walled garden for visiting officials and delegations: two-storey blocks of grey brick with tile roofs and verandas, a lawn, pines, a drive. Generic |
| 1996 | `hotel-tower` | **(stands alone, 36 × 36)** A joint-venture hotel tower of the 1990s: twenty storeys of white tile and blue reflective glass, a round revolving restaurant on top, a porte-cochère, flags of many nations. Outside the walls |
| 2014 | `boutique-hotel` | Old courtyard houses joined into a boutique hotel: whitewashed walls repaired, glass inserted in the old lattice frames, a skywell roofed in glass, a café on the canal steps, steel-framed windows in a new rear range. The restoration of the old town for tourism |

## stage: "Stage and Theatre"

`plotSize: [36, 36]`, kind `culture`. Performance, from the Song pleasure ground to the arts centre.
Use `b.cutaway` wherever the stage or auditorium is the point. The proscenium stage and the cinema
are inside the walls; the workers' club **stands alone** to the north; the arts centre **stands
alone** in the new district.

| from | id | building |
|---|---|---|
| 1140 | `goulan` | A Song pleasure-ground theatre (goulan, inside a washe): a railed booth with a raised stage at one end, a backstage room, tiered benches round three sides, all under a timber roof, banners at the entrance. Known from texts on Kaifeng and Hangzhou (Hangzhou had more than twenty washe): say so. `end: renewedBy(1300)` |
| 1300 | `temple-stage` | A Yuan stage in a temple court facing the god's hall: a square timber pavilion on a stone base about 1.5 m high, open on three sides, a great hip-and-gable roof on four corner columns with big brackets. The survivors are in southern Shanxi (the Niuwang Temple stage, Linfen, 1283, rebuilt 1321 *(verify)*): say so. Durable |
| 1580 | `kunqu-pavilion` | A garden stage for Kunqu, the refined opera reformed by Wei Liangfu at Kunshan in the mid-sixteenth century: a pavilion with upswept eaves set over water, so the singing carries across the pond to a viewing hall. Generic. Durable |
| 1765 | `guild-theatre` | A guild-hall theatre: the stage projecting into a court with a richly carved and gilded coffered ceiling (a spiral dome of brackets, a "caisson"), two-storey galleries round the court for the guests, the guild's hall behind. Cameo: the Quanjin Guild Hall, Suzhou (the Shanxi merchants' guild, founded 1765 outside the Chang Gate, burnt 1860, rebuilt on its present site from 1879), now the Kunqu museum. Durable |
| 1915 | `new-stage` | A "new stage" theatre in the Shanghai manner: a brick front with a pediment and electric lights, a proscenium arch instead of the thrust stage, a horseshoe of balconies, painted scenery. Shanghai's New Stage (1908) was the first: say so |
| 1932 | `art-deco-cinema` | An Art Deco cinema: a stepped tower over the entrance with vertical fins, a canopy, posters, a name in Latin letters and abstract strokes, the plain auditorium box behind. Revision (1966): only films approved for the time, slogans across the front |
| 1953 | `workers-club` | **(stands alone, 40 × 36)** A workers' cultural palace: a symmetrical brick building with a columned portico, a red star, an auditorium with a stage for meetings and shows, reading rooms. Generic |
| 2007 | `arts-centre` | **(stands alone, 60 × 50)** An arts centre by the lake in the new district: a long low building under a sweeping metal roof, glass walls, a grand theatre and cinemas inside. Cameo: the Suzhou Culture and Arts Centre (2007) *(verify)* |

## wall: "Walls and Gates"

`plotSize: [40, 28]`, kind `defence`. A gate plot: a land gate and a water gate side by side through
the town wall, the hero being the west gate. **The road runs along Z through x = -9 and passes through
the land gate; the canal runs along Z with its centre at x = +10, 8 m wide (x = +6 to +14), water at
y = -1.2, bed at y = -2.4, and passes through the water gate; the wall runs along X with its centre
line at z = -2**, cut off at the plot edges, and outside the town is +Z. The moat lies beyond the
plot's +Z edge (the site digs it). Leave the land gateway walkable (colliders either side) and dig
the canal through the whole plot. **Also write `curtain.ts`**, exactly as in
`packages/region-italy/src/lineages/walls/curtain.ts` (same exports: `WallStage`, `curtain`,
`corner`, `terminal`, `CURTAIN`): the town's wall circuit is drawn from these pieces, and your gate
stages build their own wall stubs by calling `curtain`, so plot and circuit always match. Under
about 30 triangles per metre. The Yuan gate and the Qing gate are one gateway (share the masonry);
the gate cut in 1931 and the gate rebuilt in 2012 **stand alone** on other gate plots. The planner
ends the demolished gate plots with `until: 1958`; the hero keeps the Qing gate.

| from | id | building |
|---|---|---|
| -514 | `earth-wall` | The wall of Wu: rammed earth in visible layers, about 8 m high and wider at the foot, a timber gate-house over the land gate, and beside it a water gate: a timber frame over the canal closed by a lowered grid. Suzhou's wall is traditionally laid out in 514 BC by Wu Zixu for King Helü, with eight land gates and eight water gates. Durable |
| -200 | `han-gate` | The Han and later wall: the earth wall faced and capped with tile, a two-storey timber gate tower on the gate, straight roofs to the Tang and curved after. Hedge: known from northern sites and pictures. Durable |
| 922 | `brick-wall` | The wall first faced in brick under Wuyue (922): grey brick over the earth core, crenellations, a gate tower of three bays, the water gate in brick with a timber grille. The Pingjiang map (1229) shows the gates of the rebuilt Song city: use it for the layout. `end: yuanRazing` (cleared, 1276) |
| 1351 | `yuan-gate` | The wall rebuilt in 1351 as Mongol rule collapsed (shared with `qing-gate`): brick on a stone footing, the land gate with an enclosed barbican (wengcheng) in front of it, and beside it a water gate of two arched gates one behind the other with a chamber between, each closed by a gate lowered in grooves. Cameo: the Pan Gate, Suzhou, the only surviving gate that keeps land and water gates together (rebuilt 1351, much repaired since). Durable |
| 1662 | `qing-gate` | The set piece (up to about 12,000 triangles): the same gateway after the Qing rebuilding of the 1660s (most of Suzhou's surviving wall dates from about 1662): the wall raised and recased, a two-storey gate tower with a hip-and-gable roof over the land gate, crenellations with arrow slits, drains, a ramp up to the wall walk. Revision (1986): restored as a historic monument, the gate tower rebuilt *(verify the date for Pan Gate)*. Durable |
| 1931 | `cut-gate` | **(stands alone)** A new gate cut through the wall for a motor road: a wide round arch in a plain or Roman-classical frame of concrete and brick, no tower, the old wall either side. Cameo: the Jin Gate, Suzhou (begun 1922, finished 1931). Its plot ends in 1958 |
| 2012 | `rebuilt-gate` | **(stands alone)** A gate and a stretch of wall rebuilt in the 2010s on a plot cleared in 1958: new grey brick on a concrete core, a gate tower in the Qing manner, a wall walk with lamps, a park along the moat. Cameo: the rebuilt wall at Xiang Gate, Suzhou *(verify the date)* |

## station: "Wharf and Station"

`plotSize: [40, 24]`, kind `transport`. How the town reaches the world: first by the canal, then by
the railway, the bus and the high-speed line. The street front is +Z. The canal stages need water
at the back: **the canal runs along X with its near bank at z = -6** (water at y = -1.2), as the
other regions' works plots do with their river. The wharf is outside the west gate on the Grand
Canal; the customs barrier further out on the canal; every stage from 1906 **stands alone** on new
ground (the railway station north of the moat, the coach station on the ring road, the high-speed
station far to the north).

| from | id | building |
|---|---|---|
| 610 | `canal-wharf` | The Grand Canal wharf once the Jiangnan section is cut (610): a stone-faced quay with steps, a long tiled granary on stilts for the tax grain, a weighing shed, grain boats moored. `end: renewedBy(1100)` |
| 1429 | `customs-barrier` | A Ming customs station on the canal (chaoguan), where every boat stopped to pay toll: an office hall on the bank, a gate tower, a chain or boom across the water, a tollkeepers' boat. Cameo: Hushu Pass, north-west of Suzhou (established 1429 *(verify)*). Durable |
| 1896 | `launch-wharf` | The treaty-port wharf (Suzhou was opened to foreign trade under the Treaty of Shimonoseki, 1895, and its customs began work in 1896): a customs house of grey brick with Western windows and a flagpole, a timber pontoon for the steam launches that towed strings of passenger boats to Shanghai, a godown. Durable |
| 1906 | `railway-station` | **(stands alone, 46 × 26)** The station of the Shanghai to Nanjing railway (Shanghai to Suzhou opened in 1906, the whole line in 1908; built with British loans): a long single-storey building of brick with a veranda along the platform, arched windows, a clock, the bilingual name-board, low platforms and a British-built tank locomotive. A plot may be struck in 1937 (`bombing1937`) |
| 1982 | `rebuilt-station` | **(stands alone, 46 × 26)** The station begun in 1976 and opened on 1 June 1982 (as Suzhou's was): a symmetrical two-storey block of rendered brick with a central clock tower, a large slogan in red along the roof, a red star, a wide forecourt with bicycles and a bus. Generic |
| 1994 | `coach-station` | **(stands alone, 46 × 30)** A long-distance coach station: white tile and blue glass, a canopy over the bays, coaches, a ticket hall, a clock and a neon sign |
| 2011 | `high-speed-station` | **(stands alone, 90 × 50)** A high-speed station far from the old town: a vast hall under one long-span roof on tree-like steel columns, glass walls, the elevated platforms behind, a white train, a plaza and a ramp for taxis. Cameo: Suzhou North, on the Beijing to Shanghai line (2011), reduced; the Shanghai to Nanjing intercity line opened in 2010. Keep it cheap: big simple surfaces |

## farm: "Rice and Mulberry Farm"

`plotSize: [34, 30]`, kind `farm`. The paddy fields and mulberry dykes that fed and clothed the town.
Front (+Z) faces the path or the canal. Farms are outside the walls, to the south and east. The
commune buildings **stand alone** on a plot of their own; the planner clears the farm plots of the
new district for good about 2008 (`until`), and some resettled families go to `lane`'s estate.

| from | id | building |
|---|---|---|
| -600 | `pile-farm` | A Wu rice farm: a house on piles like `home`'s first stage, a granary raised on four posts with rat guards, a small field of paddy divided by low earth banks, a dugout on the ditch, a water buffalo. `end: renewedBy(-100)` |
| 100 | `han-farmstead` | A Han farmstead as the tomb models show it: a walled yard with a house, a pigsty with the privy above it, a well-head with a pulley frame, a raised granary, ducks; straight tiled and thatched roofs. `end: renewedBy(850)` |
| 880 | `polder-farm` | A polder farm on reclaimed lake land: a thatched house on a raised bank, the field inside a dyke, a square-pallet chain pump worked by treadles or a buffalo lifting water over the dyke, a curved-beam plough. The plough is described by Lu Guimeng of Suzhou in his Classic of the Plough (about 880). `end: renewedBy(1550)` |
| 1550 | `mulberry-farm` | A Ming silk-farming household: a two-storey house of whitewashed brick under a grey tile roof with a silkworm loft upstairs, mulberry trees in rows on the dykes, a fish pond, a boat landing, racks of bamboo trays drying in the sun. `end: taipingWar` (ruin, 1860) |
| 1866 | `resettled-farm` | The land after the war, resettled by migrants from elsewhere (from Henan, Hubei and southern Zhejiang): a straw hut of bamboo and reed beside the ruined walls of the old house, fields half reclaimed, a borrowed buffalo. Revision (1895): a small brick house built against the old walls. Durable |
| 1958 | `commune` | **(stands alone, 44 × 36)** A production brigade of the people's commune: a brigade office with a loudspeaker, a collective granary, a threshing floor of concrete, a pumping station on the canal with a diesel or electric pump, a slogan wall in red, the canteen of 1958 to 1961 |
| 1984 | `new-farmhouse` | The farmer's new house after the land went back to households (the household responsibility system, from 1978 to about 1984): two storeys of brick and concrete, flat roof with a parapet, a balcony across the front, steel windows, whitewashed or cement-rendered walls, a threshing yard and a hand tractor |
| 1997 | `villa-farmhouse` | **(stands alone)** The rich farmer's "villa" of the township-enterprise years: three storeys faced in white tile, blue mirror glass, a pitched roof of glazed tile with a steel finial or a ball on top, columns at the door, a gate with lions. Many were cleared about 2008 for the development zone (the planner's `until`) |
