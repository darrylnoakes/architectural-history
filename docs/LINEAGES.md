# England: lineage briefs

The town is a fictional but typical English market town on a river crossing, followed from about
500 BC to the present. Ten plots each carry a **lineage**: the sequence of buildings of one kind
that stood there. This file is the brief each lineage was built from, kept up to date with the
stage ids and `from` years actually in `packages/region-england/src/lineages/*/index.ts`.

Eras: Iron Age (-500 to 43), Roman (43 to 410), Anglo-Saxon (410 to 1066), Norman (1066 to 1190),
Gothic (1190 to 1485), Tudor and Jacobean (1485 to 1660), Stuart and Georgian (1660 to 1837),
Victorian (1837 to 1901), Edwardian and Interwar (1901 to 1945), Post-war Modern (1945 to 1980),
Contemporary (1980 to 2025).

Residential lineages (home, cottage, merchant) are placed on several plots with different seeds,
so they must vary sensibly with `b.rand()` / `b.pick()`.

## Timing rules

What stands on a plot in any given year has to be something that could really have stood there.
Three things in the data make that so (the logic is `plotSchedule` in `packages/engine/src/time.ts`):

- **`from` and `builtUntil`** bracket the years a type was actually being built. Plots other than
  the principal one lag behind the fashion, but only within that window: a 1930s semi is never
  put up in 1950.
- **`end`** says what happens to a type whose time ran out before anything replaced it. `renew`
  rebuilds it as the next stage (no plot keeps a sunken Saxon hut past about 960); `ruin` leaves
  it standing roofless (every Roman building from about 420, the priory from 1539); `cleared`
  leaves open ground (the playhouse, pulled down in 1644).
- **Disasters.** A plot may be `struck` in a given year (shellfire, a bomb, a fire): whatever
  stood on it is a ruin from then until the plot's next stage, with the plot's own note on its
  card. France uses this for 1915 and 1940; nothing in the lineage changes.
- **Survivors.** A plot may `keep` one building for good, which is how a Wealden hall house or a
  Georgian town house comes to stand among newer neighbours today. Only durable types (those with
  no `end`) can be kept.

## The town plan

`packages/region-england/src/site.ts` is the ground and `plots.ts` says which lineage stands where:
about 250 plots by 2025. World axes: +x east, +z south. The market square is at the origin; the
High Street runs north and south from it (becoming the North Road beyond the church, and London
Road over the bridge), Cross Street east and west, and the river west to east along z = 78. The
castle and then the town hall stand north-west of the square, the church north-east, the works on
the bank below Mill Lane. A knoll with a stone circle rises to the north-west, wind turbines stand
on the hills to the north-east from 2001, and from 1848 a railway viaduct crosses the valley south
of the town, with the station on it. The first 36 plots are the old town and the plots that stand
alone (one of each civic lineage, the station and the engineering works). The old town's lanes have
dates of their own: Church Lane is as old as the shrine it led to; Mill Lane stopped at the works'
yard until Mill End was laid out beyond it in 1850; a cart track ran from Cross Street to the
longhouse while it stood (1150 to 1400); and Row Lane was laid in 1575 along the outside of the
castle moat, filled in that year, past the north end of the Row, which faces the High Street.
Everything after the first 36 plots is new ground, each plot appearing in the year its first
building went up:

- **Before the railway.** Lower Farm (1790), an enclosure farm out in the fields on the south
  bank east of the town, on Farm Lane. The track to it leaves London Road at the foot of the bridge:
  its first stretch became Station Road, which was carried west of London Road for the
  back-to-backs of 1852 and on to West Street in the 1860s.
  It goes on to a model farm and a modern farm, and is still farmed in 2025. (The `farm`
  hero plot is the medieval longhouse west of the square, given up in 1400.)
- **The railway age (1850 to 1914).** Mill End, east of the works: back-to-backs along Mill Lane
  facing the mill, terraces along Cross Street East, and a steam mill on the bank (1870). The
  railway quarter on the south bank between Station Road and the viaduct: terraces along Station
  Road, Albert Street and London Road, in a block closed by East and West Streets, a
  corner pub (1890) and a gasworks by the line (a site prop, 1865 to 2016, with its own lane from
  the corner of West Street and Albert Street). The station (1848)
  stands at the foot of the viaduct just east of London Road, in place of three of its bays, at
  the head of Station Approach, a short street down from Albert Street; it is rebuilt in
  1885, cut to a halt in 1971 and rebuilt again in 2012. The engineering works (1878) stands by the
  viaduct at the end of East Street, which is carried on south to it; it is pulled down in 1997,
  and East Street has stopped at the corner of Foundry Close since. Victorian
  villas and then Arts and Crafts houses along the North Road, the better road out. Terraces along
  Cross Street West.
- **Between the wars.** Haig Avenue, the council's cottages off the North Road (1921 to 1938);
  four of the six Mill Lane back-to-back blocks rebuilt as council cottages in the slum clearances;
  semis in ribbons along every main road out (Cross Street West, the North Road, London Road beyond
  the viaduct, Cross Street East); a roadhouse pub on the road east (1934); the Art Deco factory on
  the river (1933); a white Modernist villa on the hill road north (1936).
- **After the war.** Prefabs on Victory Road, south of the river at the west end of the town
  (1946 to 1948), replaced by a low-rise council estate in 1975; council houses on Ashfield Road
  beside it (1949 to 1960); private bungalows on Coronation Avenue, Row Lane carried on
  west behind the town hall (1955 to 1961); the private estates of Beech Drive, Larch Close and
  Rowan Way (1962 to 1973); the council's estate road with a tower block, a parade of shops (the
  precinct stage) and an estate pub; a second tower where the worst of Mill End stood (1967), and another block of Mill
  End cleared in 1964 for a car park; the riverside industrial estate of 1960s sheds downstream;
  and in 1972 the by-pass, a four-lane `highway` round the north of the town from Cross Street West
  to Cross Street East, passing well clear of the knoll and meeting the road east beside the
  roadhouse. Then the estate houses of Kestrel Close, Heron Close and Wren Close off Cross Street
  West (1979 to 1993); four industrial units on Northfield Road, inside the by-pass to the north
  (1982 to 1990); and outside it, on Northgate, the road that leaves the North Road just beyond the
  by-pass junction, a superstore (1985) and a retail park (1995).
- **Since 1990.** Housing association homes along the rest of Victory Road (1991 to 2003);
  the town houses of Foundry Close on the site of the engineering works (1999 to 2006); a
  distribution centre on Depot Road, off Cross Street East just inside the by-pass (2005);
  low-energy houses in Orchard Close, Willow Close and Meadow Way and on gap sites; flats on the old coal yard (2016), on
  the Mill End car park (2018) and where the estate's second tower came down (2020); one of the
  1960s sheds rebuilt as a maker space (2017); an architect's glass house on the hill road north,
  beyond the Modernist villa and across the road from the back of the superstore (2004).

Most new plots keep the building they were built as: a terrace of 1870 is still a terrace of 1870.
The prefabs do not (built to last ten years, they stand for nearly thirty, as many did), nor does the engineering works.
The hills begin 215 m from the centre only to the south, where the viaduct runs from hillside to
hillside, and 140 m further out everywhere else, which leaves the town level ground to grow on;
the ground has been levelled where the engineering works and Foundry Close, and the superstore and
retail park, reach the foot of the hills. The viaduct is a site prop in two lengths, which stop at
the station plot's ends: the plot lays the three bays between them. The two piers where they meet
are stouter than the rest, with a pilaster up each face and a capped pier in each parapet, so that
the joins between the prop and the plot lie inside them.

The site also says where no woodland grows beyond what the engine clears for itself (`clearings`:
the knoll, the line of the viaduct and its embankments, the gasholder, and the superstore, the
retail park and the distribution centre, which are far bigger than their lineages' plots), and where
the ground outside the middle of the town is meshed finely (`detailPatches`: Lower Farm's pond, and
the North Road where it climbs out of the hollow beside the levelled ground). What the site audit
(`apps/town/tools/site-audit.ts`) finds here that is meant is listed, with the reason, in
`packages/region-england/site-audit.allow`.

---

## home: "The Family Home"

`plotSize: [14, 18]`. The house of an ordinary, middling family: a farmer, then a craftsman or
shopkeeper, then a clerk. Front (+Z) faces the street. Where houses of the type were attached,
build what stands on the plot honestly (a pair of semis, two or three houses of a terrace with
"ours" marked by a brighter door); leave a small yard or garden where typical.

| from | id | building |
|---|---|---|
| -500 | `roundhouse` | Iron Age roundhouse: wattle-and-daub ring wall, steep conical thatch, porch facing south-east |
| 80 | `roman-strip-house` | Romano-British strip house: long narrow shop-and-dwelling, gable end to the street with an open shop front, tile roof |
| 450 | `saxon-grubenhaus` | Early Saxon sunken-featured building (Grubenhaus) with a small post-built house beside it; thatch to the ground |
| 880 | `late-saxon-house` | Timber town house on a burh plot, the type built from late Saxon times until about 1200: plank-walled, thatched, gable end to the street, yard with workshop, well and pits |
| 1250 | `cruck-house` | Cruck-framed house: pairs of great curved timbers from ground to ridge, wattle panels, thatch |
| 1420 | `wealden-hall-house` | Wealden hall house: open hall in the centre, jettied bays each end under one hipped roof |
| 1560 | `tudor-jettied-house` | Tudor town house: close-studded frame, jettied upper floor, big brick chimney stack, glazed mullioned windows |
| 1720 | `georgian-townhouse` | Georgian town house: red brick, sash windows shrinking upward, doorcase with fanlight, parapet |
| 1860 | `victorian-terrace` | Victorian terraced house: bay window, polychrome brick bands, slate roof, chimney pots, back extension |
| 1934 | `interwar-semi` | 1930s semi-detached: two-storey bow windows, mock-Tudor gable, pebbledash, hipped roof, garage |
| 1954 | `fifties-bungalow` | **(stands alone)** A private bungalow of the 1950s, the first houses built for sale once building licences ended in November 1954: one storey under a hipped roof of concrete tiles, brick below and roughcast above, a square bay, steel windows with horizontal bars, a flat concrete canopy over the door, a prefabricated concrete garage, a privet hedge and a low front wall. `builtUntil` 1962 |
| 1962 | `sixties-house` | 1960s modern house (Span-style): mono-pitch or flat roof, tile-hanging or timber panels, picture windows, carport |
| 1978 | `eighties-estate-house` | **(stands alone)** A developer's detached house on a cul-de-sac, in the neo-vernacular the Essex Design Guide (1973) made the rule: brick with a tile-hung or mock-timbered front gable, small-paned windows, an integral garage with an up-and-over door, a porch on posts, an open-plan front lawn with no fence and a block-paved drive. `builtUntil` 1996 |
| 1998 | `noughties-townhouse` | **(stands alone)** Three-storey town houses in a short terrace on a brownfield site, at the densities that planning guidance PPG3 (2000) asked for: narrow fronts, a garage or kitchen at street level, the living room above behind a Juliet balcony, brick with panels of render and timber boarding, a shallow roof with small gables, bin and cycle stores, no front garden. `builtUntil` 2010 |
| 2012 | `eco-house` | Contemporary low-energy house: timber cladding, asymmetric roof with solar panels, triple-glazed tall windows, heat pump |

## cottage: "The Row"

`plotSize: [26, 14]`. Homes of labourers and the poor: the same people who built everything else.
Mostly a row of several small dwellings facing the street (+Z). This lineage shows how the cheapest
housing changed, and ends by going up.

| from | id | building |
|---|---|---|
| -500 | `small-roundhouses` | Two or three small roundhouses with a pen and a raised granary |
| 100 | `roman-workers-row` | Row of simple timber-and-clay Roman town cottages or workshops with thatch or tile |
| 450 | `saxon-huts` | Cluster of small Saxon post-built huts with a fenced toft |
| 1100 | `cob-cottages` | Pair of one-room cob cottages with thatch, no chimneys |
| 1350 | `medieval-cottage-row` | Row of small timber-framed one-up cottages built to rent (Spon Street type) |
| 1600 | `tudor-almshouses` | Almshouse row: a charitable foundation in brick or timber frame with tall chimneys and a central gable or plaque |
| 1770 | `weavers-cottages` | Three-storey weavers' cottages with long "weavers' windows" lighting the top-floor loomshop |
| 1850 | `back-to-backs` | Victorian back-to-back terrace: one room per floor, tunnel entry to a court with shared privies and wash-house, corner shop |
| 1921 | `council-cottages` | "Homes fit for heroes": cottage-style council houses in blocks of four with gardens (Tudor Walters standard) |
| 1946 | `prefab-bungalows` | **(stands alone)** Temporary bungalows of the Temporary Housing Programme (Act of 1944; about 156,000 built by 1949): two or three factory-made prefabs on concrete slabs, each in its own garden with a shed. Model the Arcon Mark V: a steel frame clad in corrugated asbestos-cement sheet, a shallow curved-eaved roof, a central door and steel windows wrapping the corners. Meant to last ten years, so not durable: `builtUntil` 1949, `end` renewed by about 1970. Cameo: the Arcon Mark V at the Avoncroft Museum; the Excalibur Estate, Catford |
| 1949 | `postwar-council-houses` | **(stands alone)** Council houses of the Bevan and Macmillan years: a terrace of four plain brick houses in the manner of the new towns, with a shallow roof of concrete tiles, metal windows, flat concrete door canopies, a passage through the middle to the back gardens, and long gardens with a shed and a washing line. Built to the generous Dudley Report standards (1944), cut back to the smaller "People's House" from 1951. `builtUntil` 1961 |
| 1966 | `tower-block` | System-built tower block of flats, about 14 storeys, with balconies and a podium. Cameo: Balfron/Trellick Tower spirit, simplified |
| 1975 | `low-rise-estate` | **(stands alone)** Low-rise, high-density council housing, built in reaction against the towers after Ronan Point (1968): two and three storeys of dark brick houses and maisonettes stepping round a paved court, monopitch roofs, stained timber, small walled yards, a pedestrian way through and the cars kept at the edge. `builtUntil` 1982. Cameo: the low-rise estates of the 1970s (Lillington Gardens, Pimlico, for the brick; the housing of the later new towns) |
| 1990 | `housing-association-homes` | **(stands alone)** After the Right to Buy (1980) and the Housing Act of 1988 councils all but stopped building, and new social housing came from housing associations: a short terrace of small two-storey brick starter homes with shallow front gables, porch canopies on brackets, white plastic windows, a shared parking court in front and close-boarded fences behind. `builtUntil` 2008 |
| 2014 | `apartment-block` | Contemporary mid-rise apartments, 5 or 6 storeys: brick and metal cladding, inset balconies, ground-floor shop, roof terrace |

## merchant: "The Big House"

`plotSize: [20, 24]`. The home of the richest household in town: where new fashions arrive first.

| from | id | building |
|---|---|---|
| -500 | `great-roundhouse` | A large roundhouse compound: big house, ancillary hut, fenced yard |
| 120 | `roman-townhouse` | Roman courtyard town house (domus): wings round a colonnaded garden, tiled roofs, one heated room with a flue |
| 650 | `saxon-thegns-hall` | Thegn's timber hall with a detached bower, plank walls, shingled roof |
| 1150 | `norman-stone-house` | Norman stone town house: living hall on the first floor over a storage undercroft, round-arched two-light windows. Cameo: Jew's House, Lincoln |
| 1330 | `merchants-hall` | Medieval merchant's house: stone-vaulted shop and undercroft to the street, timber hall behind |
| 1500 | `tudor-merchants-house` | Wealthy Tudor merchant's house: three jettied storeys, carved bargeboards, oriel windows, decorative framing |
| 1630 | `jacobean-brick-house` | Jacobean brick house with shaped "Dutch" gables, mullion-and-transom windows, strapwork porch |
| 1700 | `queen-anne-house` | Queen Anne house: seven bays of red brick, hipped roof with dormers, modillion cornice, shell-hood door, tall chimneys |
| 1790 | `regency-villa` | Late Georgian / Regency villa: stucco, shallow slate roof with deep eaves, bow front, iron balcony, Greek Doric porch |
| 1865 | `victorian-villa` | High Victorian villa, Italianate or Gothic: asymmetric, tower or turret, bays, ornate bargeboards, conservatory |
| 1905 | `arts-and-crafts-house` | Arts and Crafts house: roughcast walls, sweeping tiled roof, battered buttresses, long bands of small windows. Cameo: Voysey |
| 1936 | `modernist-villa` | White Modernist villa: flat roof, ribbon windows, curved stair tower, roof terrace. Cameo: High and Over / Joldwynds type |
| 1998 | `glass-house` | Contemporary architect's house: glass and steel or timber box, frameless glazing, flat sedum roof, courtyard |

## worship: "The Church"

`plotSize: [26, 46]`. The sacred site. Long axis is Z: **the west end (tower, main door) is at +Z and
the east end (altar) at -Z.** The story here is persistence: once the stone church exists it is
never replaced, only enlarged and altered, so later stages should visibly keep earlier fabric
(the Norman nave and doorway survive inside the Gothic church; the Perpendicular tower outlasts all).

| from | id | building |
|---|---|---|
| -500 | `iron-age-shrine` | Small rectangular timber shrine in a ditched and fenced sacred enclosure, with carved posts |
| 120 | `romano-celtic-temple` | Romano-Celtic temple: tall square cella with a lower lean-to ambulatory all round, within a walled precinct |
| 410 | `ruined-temple` | The temple roofless and collapsing, half-robbed, with a few early graves |
| 680 | `saxon-church` | Anglo-Saxon church: very tall narrow nave, small square chancel, tiny windows, long-and-short quoins, pilaster strips. Cameo: Escomb / Bradwell |
| 1120 | `norman-church` | Norman church: nave, chancel with apse, squat west tower, round-arched windows, chevron doorway, flat buttresses |
| 1240 | `early-english-church` | Early English Gothic: aisles added, lancet windows, steep roofs, buttresses, a broach spire on the tower |
| 1340 | `decorated-church` | Decorated Gothic: wider aisles with traceried windows, a big east window, south porch, taller spire |
| 1470 | `perpendicular-church` | Perpendicular "wool church": clerestory, low-pitched lead roofs behind battlements, huge windows, tall west tower with pinnacles (spire gone) |
| 1868 | `victorian-restoration` | Victorian restoration: steep new roofs, a vestry, a lychgate, a clock on the tower, churchyard yews and gravestones |

## power: "The Seat of Power"

`plotSize: [44, 44]`. Whoever rules the town lives or governs here. Front (+Z) faces the town.
Large and complex: use `collider()` per block and `deck()` for the motte.

| from | id | building |
|---|---|---|
| -500 | `chieftains-enclosure` | Hillfort-style enclosure: bank, ditch and palisade with a timber gate, the chief's great roundhouse and four-post granaries inside |
| 75 | `forum-basilica` | Roman forum and basilica: colonnaded courtyard with an aisled hall across the back, pedimented entrance |
| 600 | `saxon-great-hall` | Saxon lord's great hall: long timber hall with bowed walls, buttress posts, shingled roof, carved gables, within a fence. Cameo: Yeavering |
| 1068 | `motte-and-bailey` | Norman motte-and-bailey: timber tower on an earth mound, palisaded bailey with hall and stables, timber gatehouse and bridge |
| 1130 | `stone-keep` | Square stone keep with corner turrets, forebuilding and battlements on the site, stone curtain wall. Cameo: Rochester / Hedingham |
| 1290 | `edwardian-castle` | Castle enlarged: twin-towered gatehouse, round corner towers, curtain wall with wall-walk, great hall in the bailey |
| 1575 | `elizabethan-manor` | Castle abandoned; an Elizabethan manor replaces it: E-plan, brick, huge mullioned windows, tall chimneys, a fragment of ruined castle wall kept in the garden |
| 1735 | `palladian-hall` | Palladian town hall / shire hall: rusticated base, giant portico with pediment, Venetian window, hipped roof and cupola |
| 1874 | `gothic-revival-town-hall` | Victorian Gothic Revival town hall: polychrome brick and stone, pointed arcades, steep roofs, tall clock tower. Cameo: Manchester Town Hall, reduced |
| 1967 | `brutalist-civic-centre` | Brutalist civic centre: board-marked concrete office slab on pilotis, a drum-shaped council chamber, raised plaza |
| 2008 | `civic-hub` | Contemporary civic hub and library: glazed atrium, timber fins, green roof, the 1874 clock tower retained beside it |

## market: "The Market"

`plotSize: [22, 18]`. An island in the middle of the market square, seen from all sides, so every
face matters. Trade is why the town exists.

| from | id | building |
|---|---|---|
| -500 | `trading-ground` | Open ground with four-post granaries, storage pits and a few hurdle stalls |
| 90 | `roman-macellum` | Roman market building: row of shops (tabernae) behind a colonnaded portico, tiled roof |
| 750 | `saxon-market` | Open market: timber stalls and a wooden preaching cross on a stepped base |
| 1200 | `norman-market-cross` | Tall stone market cross on steps, with thatched stalls and a set of stocks (the age of market charters) |
| 1480 | `gothic-buttercross` | Gothic market cross: open octagonal stone shelter with pointed arches, buttresses, pinnacles and a central lantern. Cameo: Chichester / Malmesbury |
| 1590 | `tudor-market-hall` | Timber-framed market hall raised on oak posts: open trading floor below, town chamber above. Cameo: Ledbury |
| 1750 | `georgian-market-house` | Georgian market house: stone arcade below, assembly room with pediment and cupola above. Cameo: Abingdon |
| 1865 | `victorian-market-hall` | Victorian covered market: cast-iron and glass roof behind a polychrome brick front with a big arched entrance |
| 1932 | `art-deco-store` | Art Deco department store: faience-tiled front, long bands of metal windows, rounded corner, fin sign, flat roof |
| 1964 | `shopping-precinct` | Post-war shopping precinct: two-storey concrete range with a canopy, upper walkway, mosaic panel, clock |
| 1984 | `superstore` | **(stands alone, footprint up to 60 by 50)** The edge-of-town superstore of the 1980s in the "Essex barn" manner: a vast single-storey shed dressed as a group of barns, under big pitched roofs of red tile with gables and a clock turret over the entrance, brick walls, a glazed lobby with trolley bays, a petrol station and part of a car park of several hundred spaces |
| 1993 | `retail-park` | **(stands alone, footprint up to 60 by 44)** A retail park: a row of three "sheds" of steel portal frames clad in profiled metal, each with a glazed entrance under a big coloured sign gable (do-it-yourself, carpets, electricals: invent the names), a shared walkway canopy, service yards behind and a car park in front. Built until national guidance (PPG6, 1996) turned back to town centres |
| 2005 | `market-pavilion` | Contemporary market pavilion: timber-and-glass hall with a sweeping roof, open stalls spilling into the square |

## work: "The Works"

`plotSize: [36, 22]`. Where the town makes things. Front (+Z) faces the lane; **the river runs along
the back: its near bank is at local z = -11** (water at y = -1.2), so waterwheels, wharves and
loading doors go on the -Z side.

| from | id | building |
|---|---|---|
| -500 | `iron-age-smithy` | Open-sided smithy with a bowl furnace, a pottery clamp kiln and a weaving hut with an upright loom |
| 100 | `roman-granary-and-kiln` | Roman buttressed granary (horreum) on a raised floor, with an updraught pottery kiln and a workshop |
| 800 | `saxon-watermill` | Small Saxon watermill with a horizontal or undershot wheel, timber sluice, thatched roof. Cameo: Tamworth |
| 1090 | `norman-watermill` | Norman manorial watermill: stone base, timber upper, undershot wheel, mill race (Domesday counted about 6,000) |
| 1320 | `tithe-barn` | Great medieval tithe barn: stone, buttressed, immense tiled roof, two tall cart porches, with the mill beside it |
| 1590 | `fulling-mill` | Tudor cloth works: fulling mill with waterwheel, timber-framed workshop, tenter frames for drying cloth |
| 1785 | `arkwright-mill` | Water-powered cotton mill: plain five-storey brick box with rows of small windows, bell cupola, wheel house. Cameo: Cromford / Masson |
| 1870 | `victorian-mill` | Steam mill: larger, iron-framed, engine house and boiler house, a very tall chimney, north-light weaving sheds |
| 1933 | `art-deco-factory` | Art Deco "by-pass" factory: long white front, central tower, strip windows, coloured faience bands. Cameo: Hoover Building |
| 1965 | `sixties-factory` | Post-war factory: saw-tooth north-light roof, curtain-walled office block, loading bays |
| 2016 | `timber-workspace` | Contemporary maker space and studios in mass timber: saw-tooth solar roof echoing the old sheds, big glazing, riverside terrace |

## crossing: "The River Crossing"

`plotSize: [14, 30]`. **The road runs along Z (through the origin); the river flows along X between
z = -8 and z = +8.** Banks are at y = 0, the water surface at y = -1.2, the bed at about y = -2.2.
A bridge deck must meet the road (y = 0) at z = ±13 and may hump in between. Call
`b.noCollide()` and `b.deck(width, 26, crownY, { yEnds: 0 })` so walkers can cross.
Width grows with traffic: 3 m in the Middle Ages to 9 m for cars.

| from | id | building |
|---|---|---|
| -500 | `ford` | Ford with stepping stones, a hurdle causeway on the banks and a dugout canoe |
| 120 | `roman-timber-bridge` | Roman bridge: timber trestle deck on squared stone piers with cutwaters |
| 420 | `ruined-piers` | The bridge fallen: broken stone piers in the stream, and a rope ferry |
| 950 | `saxon-plank-bridge` | Saxon timber bridge on pile trestles with a plank deck and rails |
| 1210 | `medieval-stone-bridge` | Medieval stone bridge: pointed arches, triangular cutwaters with pedestrian refuges, a small bridge chapel. Cameo: Wakefield / St Ives |
| 1800 | `iron-bridge` | Cast-iron arch bridge: one span of five ribs with ring-and-ogee spandrels, stone abutments. Cameo: the Iron Bridge, Coalbrookdale |
| 1885 | `victorian-truss-bridge` | Wrought-iron lattice truss bridge on stone piers with ornate lamp standards, wide enough for a tram |
| 1936 | `concrete-arch-bridge` | Reinforced-concrete arch bridge with open spandrels, Art Deco pylons and lamps |
| 2001 | `millennium-footbridge` | The 1936 road bridge kept, with a new steel cable-stayed footbridge beside it (the plot is too narrow for a tilting arch like Gateshead's) |

## culture: "Leisure and Learning"

`plotSize: [34, 30]`. Where the town goes to wash, pray, be entertained and show off. The most
varied lineage, with several landmark cameos.

| from | id | building |
|---|---|---|
| -500 | `round-barrow` | A Bronze Age round barrow on the common, already ancient: grassy mound with a ring ditch and a standing stone |
| 110 | `roman-baths` | Roman public baths: barrel-vaulted hot rooms, apse, furnace stoke-hole, colonnaded exercise yard |
| 430 | `ruined-baths` | The baths in ruin: broken vaults, fallen columns, trees growing through |
| 1140 | `priory` | Small priory: church, cloister with an arcade, chapter house and dormitory range round a square garth. Dissolved 1539 and left in ruins |
| 1599 | `playhouse` | The priory quarried away; a polygonal timber playhouse with a thatched gallery roof and open yard stands by its ruined arch. Pulled down 1644, the ground then open until 1771. Cameo: the Globe |
| 1771 | `assembly-rooms` | Georgian assembly rooms: Palladian block with portico, tall ballroom windows, flanking wings. Cameo: Bath / York Assembly Rooms |
| 1870 | `crystal-palace` | Iron-and-glass exhibition hall and winter garden: modular bays, barrel-vaulted transept. Cameo: the Crystal Palace |
| 1936 | `art-deco-cinema` | Art Deco cinema: cream faience, rounded corner, tall fin tower, canopy. Cameo: Odeon |
| 1972 | `brutalist-arts-centre` | Brutalist arts centre and theatre: stacked concrete terraces, two fly towers. Cameo: National Theatre |
| 2010 | `concert-hall` | Contemporary concert hall: curved glass and steel shell over the halls. Cameo: Sage Gateshead |

## inn: "The Inn"

`plotSize: [22, 22]`. Hospitality on the square: the most English of building types.

| from | id | building |
|---|---|---|
| -500 | `feasting-house` | A communal roundhouse with an outdoor cooking pit and drying racks |
| 70 | `roman-mansio` | Roman mansio (official inn): rooms round a small courtyard, stable range, tiled roofs |
| 700 | `saxon-alehouse` | Saxon alehouse: timber hut with an ale-stake (a pole with a bush) to show brewing |
| 1100 | `norman-alehouse` | Larger thatched alehouse with a brewhouse lean-to |
| 1400 | `galleried-inn` | Medieval galleried coaching inn: timber-framed ranges round a courtyard with open galleries, carriage arch. Cameo: the George Inn, Southwark / the New Inn, Gloucester |
| 1735 | `georgian-coaching-inn` | Georgian coaching inn: brick front, sash windows, big carriage arch to the yard, stables, a swinging sign |
| 1890 | `victorian-pub` | Victorian gin-palace pub: glazed tiles, etched windows, big lamps, corner entrance, elaborate gables |
| 1934 | `roadhouse-pub` | 1930s "improved" pub in brewers' Tudor: half-timbered gables, tall chimneys, car park |
| 1968 | `estate-pub` | 1960s estate pub: flat-roofed brick box, fascia sign, picture windows |
| 2012 | `gastropub` | The pub rebuilt and reworked as a gastropub and microbrewery: glazed extension, terrace, visible brewing tanks |

## farm: "The Farm"

A peasant holding at the edge of the town fields: the rural building the town plots never had. The
longhouse (`plotSize` [14, 18]) is given up after the Black Death and the ground cleared. The later
farms **stand alone** on a plot of their own out in the fields, a farmstead of up to 46 by 38 m
with the house at the front (+Z) and the yard behind; write them in `extras/` beside the longhouse
and build the house and the barn that survive from a shared function, so that each stage alters the
farm in place.

| from | id | building |
|---|---|---|
| 1150 | `longhouse` | Peasant longhouse: low cob walls, people at one end and cattle at the other, thatch, smoke gablet, no chimney |
| 1790 | `enclosure-farm` | A farm built out in its own new fields after the parish was enclosed by Act of Parliament: a square Georgian farmhouse of brick (three bays, sash windows, a hipped roof) with its back to a yard of a threshing barn with tall cart doors, an open-fronted cart shed, a stable and shelter sheds for cattle round a fold yard; a pond, and hawthorn hedges round a rickyard. `builtUntil` 1840 |
| 1862 | `model-farm` | "High farming": the same farm improved by its landlord on a planned layout. The house and the threshing barn are kept; ranges of brick and slate now close the yard, part of it roofed over as a covered cattle yard, and an engine house with a tall chimney drives the barn machinery by steam. Built until the farming depression that began in the 1870s. `builtUntil` 1878 |
| 1968 | `modern-farm` | The farm today: the house and the old barn kept, beside wide-span portal-frame sheds of steel and fibre-cement sheet with spaced boarding, a grain store with round steel bins, a tall blue glass-lined silo, a concrete yard, a stack of big bales and a tractor. A revision (2011) puts solar panels on the big shed and turns the old barn into a house |

## chapel: "The Chapel"

`plotSize: [12, 18]`. A one-off rather than a lineage: it appears once and stays.

| from | id | building |
|---|---|---|
| 1790 | `georgian-chapel` | Nonconformist chapel: a plain brick preaching box with a pedimented front and round-headed windows |

## station: "The Station"

`plotSize: [42, 24]`, kind `transport`. The railway crosses the valley on a brick viaduct 15 m
high, so this is a high-level station: the building stands at street level at the foot of the
arches and the platform is up beside the track. The street front is +Z. **The plot lays its own
three bays of the viaduct** and the site's viaduct stops at the plot's edges, so the bays must be
exactly these in every stage, built by one shared function with `jitter: false`:
`b.archWall(42, 15, 5.2, P.brickDark, { at: [0, 0, -9.4], openings: 3, openW: 10.4, openH: 12.6, shape: 'round' })`;
a deck `b.box(42, 0.5, 6, P.sandstone, { at: [0, 15, -9.4] })`; the south parapet
`b.box(42, 0.9, 0.3, P.brickDark, { at: [0, 15.5, -12.2] })` (the north one, at z = -6.6, wherever
there is no platform); and two rails `b.box(42, 0.12, 0.14, P.iron, …)` at y = 15.5, z = -10.15 and
-8.65. One track, so one platform, on the north (town) side, carried beside the viaduct from about
z = -6.8 forward on its own brackets, columns or arches, at y = 16.4. Give stairs and platform a
`b.deck`. A train stands at the platform in each stage.

| from | id | building |
|---|---|---|
| 1848 | `viaduct-station` | The first station, opened with the line: a small booking office of brick with stone dressings in the Tudor manner the early companies liked, at the foot of the viaduct; a roofed timber stair up to a short timber platform bracketed off the arches, with a plain waiting shelter and a signal; a cab yard in front. `builtUntil` 1865 |
| 1885 | `victorian-station` | Rebuilt as traffic grew: a longer building of red and yellow brick with a glazed awning over the pavement, a stair tower, and the platform widened on iron columns and roofed by a ridge-and-furrow canopy on cast-iron columns with a sawtooth timber valance; a signal box at the platform end, enamel signs, gas lamps, a tank engine and two short coaches. `builtUntil` 1910 |
| 1971 | `pay-train-halt` | After the Beeching report (1963) the line survived but the station was stripped to a halt: the staff withdrawn (tickets are sold on the "pay train"), the Victorian building and canopy pulled down, leaving a bare platform with a glazed bus shelter, concrete lamp posts, the double-arrow sign of 1965 and an open stair; the yard a car park; a diesel railcar. `builtUntil` 1985 |
| 2012 | `station-today` | Passengers have doubled since the mid-1990s and the station is rebuilt for step-free access: a lift tower and stair in glass and steel, a light canopy of steel and timber, ticket machines and departure screens, a cycle store and a bus stop, the arches below let as workshops and a café; a modern diesel unit |

## factory: "The Factory"

`plotSize: [40, 28]`, kind `work`. Works that never needed the river: on steam and then mains
electricity, beside the railway and then the by-pass. A second workplace lineage beside "The
Works", which keeps its river wall. No stage has a river side: all four sides are dry ground and
the street front is +Z.

| from | id | building |
|---|---|---|
| 1878 | `engineering-works` | A foundry and engineering works by the railway: on the street a two-storey office and pattern shop of brick with round-arched windows, the firm's name in a painted band and a gateway under a works clock; behind, an erecting shop with a high gabled bay for the travelling crane, a lower saw-tooth (north-light) roof, a foundry cupola stack and a square brick chimney; castings in the yard. `builtUntil` 1912 |
| 1982 | `industrial-units` | **(stands alone)** A terrace of small "nursery" units on an industrial estate, built on spec by the council and the development agencies for new small firms as the old works closed: a steel portal frame, a low brick plinth, profiled steel cladding in brown or blue, each unit with a roller shutter and an office door, a number board, forecourt parking, vans and a skip. `builtUntil` 2000 |
| 2004 | `distribution-centre` | **(stands alone, footprint up to 64 by 44)** A "big box" by the by-pass: one end of a vast shed of white and grey composite panels under a shallow curved roof, a row of dock doors with lorries backed on to them, a glazed two-storey office at one corner, a yard of trailers, a security fence and a gatehouse |
