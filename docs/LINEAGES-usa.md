# United States: lineage briefs

The town is a fictional but typical small city of eastern Pennsylvania, in the Lehigh Valley, where
a river comes down out of the anthracite country to join the Delaware (think of Bethlehem, Easton,
Allentown and Catasauqua, with glances at Reading, Lancaster and Philadelphia), followed from about
AD 1000 to the present. For seven centuries it is a Lenape hamlet of bark houses by a ford. In 1737
the land is taken by the Walking Purchase; from 1741 a town is surveyed on a grid round a central
square and settled by German-speaking farmers and craftsmen, Scots-Irish and English Quakers. It
becomes a county seat, hears the Declaration read from its courthouse steps, gets a turnpike and a
covered bridge, **a canal in 1829, an anthracite iron furnace in 1840, a railroad in 1855 and a
steel works**, fills with immigrants from central and southern Europe, puts up skyscrapers of its
own steel, spreads along its highways after 1945, clears part of its centre for parking, **loses its
blast furnaces in 1995** and has to decide what to do with them.

What every lineage should show, and what makes the United States different from the European
regions:

- **The break is at the beginning.** The Lenape are dispossessed and the town is laid out fresh;
  nothing is built on what was there. In the town plan the Lenape stages stand on ground of their
  own by the river and are gone by 1742; the colonial stages begin on new plots. Do not write as if
  the settlers found empty land, or as if the Lenape vanished: they were pushed west, and their
  nations live today in Oklahoma, Wisconsin and Ontario. Call them the Lenape (or Delaware where a
  historical name needs it). No tipis, totem poles, feather bonnets or palisades: none belong here.
  Hedge what archaeology does not know.
- **Everything is imported, then changed.** Almost every form arrives from Europe (in settlers'
  heads, in pattern books, later through the École des Beaux-Arts and the refugees of the 1930s) and
  is rebuilt in wood, faster, cheaper and larger. Say where an idea came from and what America did
  to it. From about 1880 the traffic turns: the steel frame, the skyscraper, the suburb, the
  shopping mall, the motel and the strip go out to the world (`influences`).
- **Speed, wood and the car.** Cheap land, sawn timber and nails: buildings are replaced after a
  generation, and a plot can go from a log house to ten storeys of steel in 150 years. Demolition is
  by prosperity, not by war, and almost nothing is restored before the 1970s. After 1920 the car
  remakes the town: the new stages of most lineages stand on new ground at the edge (the strip, the
  subdivision, the mall), and the town plan clears some downtown plots for parking in the 1960s.
- **Many builders, no one authority.** No cathedral, no castle, no town wall. Each congregation
  builds its own church; the tallest building belongs to a power company.
- **Pennsylvania materials.** Hewn log with pale chinking (`P.hewnLog`, `P.chinking`); grey-brown
  fieldstone (`P.fieldstone`, `P.fieldstoneWarm`); red brick (`P.brickRed`), in the eighteenth
  century laid in Flemish bond; white-painted boards (`P.clapboard`, also `clapboardBuff`,
  `clapboardGrey`) with dark green shutters (`P.shutterGreen`); wood shingles (`P.cedarShake`), then
  slate from the quarries in the north of the county from the 1840s (`P.slate`), standing-seam tin
  (`P.tinRoof`, `P.tinRoofRed`) and after 1920 asphalt shingles (`P.asphaltShingle`); brownstone
  (`P.brownstone`), then Indiana limestone (`P.indianaLimestone`) and terracotta for the tall
  buildings; barn red (`P.barnRed`); aluminium and vinyl siding after 1950 (`P.aluminiumSiding`,
  `P.vinylSiding`); stainless steel and porcelain enamel on the roadside (`P.stainless`,
  `P.porcelainEnamel`); rust on what the mills left (`P.rust`, `P.rustDark`). Bark houses use
  `P.barkSheet`, `P.barkOld` and `P.rushMat`.

Eras (see `packages/region-usa/src/eras.ts`): Lenapehoking (1000 to 1630), Between Two Worlds
(1630 to 1737), Colonial (1737 to 1783), The Federal Period (1783 to 1825), The Canal Age (1825 to
1855), The Railroad Age (1855 to 1876), The Gilded Age (1876 to 1900), The City of Steel (1900 to
1929), Depression and War (1929 to 1945), The Postwar Boom (1945 to 1973), After the Mills (1973 to
2000), Contemporary (2000 to 2025).

## Rules learned from England, Italy and France (read these)

- **Dates must be right for eastern Pennsylvania.** A type's `from` is when a town of this size in
  this valley would first plausibly have one, not when the first example was built in New York or
  Chicago. If a year in the tables is wrong, correct it (keeping the order) and say so in your
  report. Anything in a table marked *(verify)* is from memory: check it before it goes on a card.
- **Cameos are credited honestly.** `modelledOn` names the real building, place, architect and date
  only where you are sure; say what is taken from it and what is generic. Do not describe a real
  building wrongly to make it fit. Many cameos here are local (Bethlehem, Easton, Allentown,
  Catasauqua, Mauch Chunk, Philadelphia): prefer them.
- **Nothing anachronistic on the model.** Window panes tell the date: twelve-over-twelve or
  nine-over-nine small panes before about 1790, six-over-six to about 1850, two-over-two to about
  1890, one-over-one after (use `bars`). No front porches before about 1800 (a pent eave or a door
  hood instead); porches everywhere from the 1840s. Sawn "gingerbread" from the 1850s. Mansard
  roofs 1857 to about 1885. Cast-iron shopfronts 1850 to 1890. Passenger elevators and anything
  over five storeys from the 1880s at the earliest here; steel frames from about 1900. Electric
  light from the 1880s, neon from the late 1920s. Cars from about 1908; detached garages on the
  alley from the 1910s; attached garages after 1945. Poles and wires along the street from the
  1880s (the site draws those).
- **One building that grows is one model that grows.** Where the brief says a building survives
  into later stages, build it once in `shared.ts` with options, with the same code and the same
  numbers, so it stays exactly where it was and only the new parts change in the town. A stage that
  is the same building altered in a small way is a `revisions` entry, not a stage.
- **Interiors: `b.cutaway`.** If the inside is the point (an auditorium, a truss, a machine, a
  mall's court), model it, but leave the roof or a wall off only `if (b.cutaway)`. In the townscape
  that is false and the building must be complete. Everything outside the cut must be identical in
  both forms.
- **Stages that are really different buildings.** Most later stages here stand on plots of their
  own. The brief marks them **(stands alone)**. Such a stage builds only itself, finished on all
  four sides, with nothing left over from the stage before. Where a size is given after the mark,
  the town plan gives that stage a plot of that size and it may fill it (the gallery will say it
  exceeds the lineage's plot; that is expected).
- **Text and model must agree.** Every `lookFor` item names something that is really on the model,
  by its correct term, with its anchor on it. Hedge what you are not sure of.
- **Budget.** Aim for 1,500 to 6,000 triangles; the largest set pieces may reach about 9,000 (the
  blast furnaces and the Art Deco tower about 12,000). Clapboards, shingles, railings, balusters,
  shutters and rows of identical windows are what blow the budget: write cheap local helpers (one
  merged mesh for a wall of windows) and thin them out on faces that are rarely seen.
- **Words.** British spelling for ordinary words (storey, colour, centre, aluminium), as in the
  rest of the app; American names for American things (row house, store, railroad, depot, elevator,
  sidewalk, apartment, gas station, downtown, mall, movie theater), and proper names as they are
  spelt. No em dashes, no exclamation marks, no "iconic". Metric on the cards; give feet as well
  only where the number is famous.
- **Parked cars** come from the kit: `car(b, 'thirties' | 'sixties' | 'modern', colour, at, rotY)`.
  Use them sparingly and only from the right decade; anything older or odder (a wagon, a Model T, a
  tail-finned sedan, a truck) is yours to model cheaply.

## Timing: each author sets it

In `index.ts` each stage carries, where they apply (see "Timing rules" in `docs/LINEAGES.md`):

- `builtUntil`: the last year the type was still being newly built, if well before the next stage.
- `end`: what became of the type if it did not simply last until replaced. Use `dispossession` from
  `packages/region-usa/src/ends.ts` for every Lenape stage (cleared, 1742), `renewedBy(year)` for
  flimsy types that were always rebuilt (cabins, the first log buildings), or a custom
  `{ year, fate: 'ruin' | 'cleared', note }` for a datable event (the briefs name them). Durable
  types that could still stand today get no `end`.

---

## The town plan

`packages/region-usa/src/site.ts` puts the town together from `src/town/*.ts`, and `plots.ts` says
which lineage stands where. World axes: +x east, +z south. Center Square is at the origin, with the
courthouse in the middle of it.

- `plan.ts`: the winding river with its two islands and the brook off the mountain, the lie of the
  land (South Mountain with its notch, College Hill, the farmland, the level ridge on the northern
  horizon), and the lines of everything that is set out from a line: railroad, canal, highways.
- `roads.ts`: the streets with their years. Two paths older than the town, William Penn's kind of plat
  (1742), the second grid laid along the railroad and turning with it below the works, the streetcar
  suburb, the curving subdivisions.
- `highway.ts`: the showpiece. The turnpike is a numbered highway from 1926 and a divided four-lane
  road from 1955; the Interstate (1958, under the Act of 1956) passes north and east of the town with
  no crossing on the level: a full cloverleaf with the numbered highway, a diamond at North Road,
  bridges over the branch railroad, the river, the river road and the main line. It is four lanes with
  11 m of median between them at first, and white broken lines only; yellow center lines and solid edge
  lines follow in 1973 (the national manual of 1971); sound walls in 1982; six lanes in 1994, the third
  built in the old median, with a concrete barrier. Signs on the numbered highway are black on white
  until 1982, those on the Interstate green from the start, with exit numbers from 1973. The lamps are
  props of their own (`highway-columns-*`): mercury, then sodium from 1976, LED from 2012. All of it is laid out with the
  kit's `roadworks`, whose `problems()` must stay empty. The river bridge itself is the plot
  `highway-bridge`. Inside the fence of the right of way nothing is ploughed (`beyondFence`, `fertile`).
- `commercial.ts`: the street wall of downtown. From about 1866 to 1895 the blocks round the square and
  along Main, Market and Front Street fill with brick commercial blocks wall to wall, of seven kinds;
  their shopfronts are redone about 1931, 1956 (metal slipcovers) and 1999; some are pulled down for
  parking lots from 1960 on, and a few of those gaps are built up again after 2012. Yards, sheds, fire
  escapes and later parking lie behind. `WALLS` gives the real extent of the plots they stand against.
- `railway.ts`, `canal.ts`, `run.ts`, `riverside.ts`: the main line of 1855 with its depot, yard and
  trains, the branch of 1903 (a trail from 2013); the canal of 1829 from its dam to the lock, dry from
  the flood of 1942 and filled again as a park in 1978; the run in the woods under the house of 1937;
  boats, and the floodwall built after the flood of 1955.
- `blocks.ts`: some six hundred plain houses, shops and barns between the plots, each in its own lot with
  a year and the fashion of that year. A lot goes when the town takes its ground for something else.
- `places.ts`: burial ground, gas works, ball field, golf course, airfield, high school with its lit
  football field, mall, big-box store, office park, scrapyard, and the parking lots.
- `country.ts`: the woods of 1741 and the years they were cleared tract by tract, with stumps and worm
  fences after them; the mountain felled for the furnaces and grown over again by the 1930s (`woodFloor` paints the litter under the trees); hedgerows,
  orchards, outlying farms, the power line.
- `streets.ts`: the square, wires, trolleys, wagons, parked cars by decade; lamps (gas 1856 from the works
  of 1855, electric bulbs 1893, globes 1914, cobra heads 1958); the elms of 1895, lost street by street
  in 1956 and 1969, and the maples planted after them.
- `taken.ts` is the register of ground that is taken and when. Everything scattered over the land asks it
  first, so a plot can be moved without a house or a tree ending up inside it. `small.ts` has the cheap
  models (a house 90 to 190 triangles, a car 42, a tree 26 to 50).

The Lenape hamlet stands on the river terrace by the ford and is cleared in 1742; the square and Market
Street are staked out across its ground that year, the first log house of 1741 having gone up beside the
old path. In the woods to the north-west a run comes down from a spring in the farmland, passes under the
branch railroad in a stone culvert, falls over the ledge that the house of 1937 is built on and, sixty
metres below it, goes to ground in a sink. The site digs the run above and below the house's lot (and
across it before 1937) to meet the reach that the house digs for itself.

---

## home: "The Family Home"

`plotSize: [16, 20]`, kind `home`. An ordinary, middling household: farmer, craftsman, shopkeeper,
clerk, steel company foreman, office worker. Front (+Z) on the street. The row house stands in a row
sharing side walls: build the two or three houses that fit the plot, with "ours" marked by a
brighter door, leave the outer side walls blank and do not mirror the layout between seeds. Keep the
early stages well inside the plot (a yard is part of the picture); the last two may fill it.

| from | id | building |
|---|---|---|
| 1000 | `wigwam` | A Lenape family's house: an oval frame of bent saplings covered with overlapping sheets of chestnut or elm bark held down by outer poles, a smoke hole, a mat over the door; outside, a hearth, a mortar hollowed from a stump, a drying rack and a small garden. Revision (1660): a brass kettle and an iron axe at the door, traded up from the Delaware. `end: dispossession` |
| 1741 | `log-house` | A settler's house of hewn logs, a storey and a half: squared logs notched at the corners (V or dovetail), pale chinking, a big central chimney of stone (the German plan of kitchen, stove room and chamber round it), a steep shingled roof, small shuttered windows; a worm fence of split rails and a kitchen garden. `end: renewedBy(1800)` or thereabouts |
| 1768 | `stone-house` | The Pennsylvania stone house: two storeys of fieldstone, a pent eave across the front between the storeys and a hood over the door, small-paned sash windows with panelled shutters, chimneys in the gable ends, a cellar door. Cameo: the houses of Germantown (Grumblethorpe, 1744) *(verify)* |
| 1805 | `federal-row-house` | A brick row house: two and a half storeys in a row, marble steps and lintels, a fanlight over the door, six-over-six sash, panelled shutters below and louvred above, a dormer, an alley door to the yard. Cameo: the rows of Society Hill, Philadelphia |
| 1842 | `greek-revival-house` | A frame house turned gable end to the street like a small temple: a wide frieze board, pilasters at the corners, a pediment with an attic window, a door with sidelights and a transom, a small porch on square columns; white, with green shutters. (Commoner to the north and west; in Pennsylvania towns the same taste was often brick. Say so.) |
| 1868 | `italianate-house` | A bracketed house: a tall brick or frame cube under a low hipped roof with deep eaves on paired brackets, tall narrow two-over-two windows under hoods, double doors, a front porch with chamfered posts, a bay window at the side |
| 1890 | `queen-anne-house` | A balloon-framed Queen Anne house: a front gable and a side gable, a round corner turret, a wraparound porch with turned posts and a spindle frieze, clapboards below and patterned shingles above, three or four paint colours, a stained-glass stair window |
| 1911 | `foursquare` | An American Foursquare ordered from a catalogue: a two-storey box under a hipped roof with one dormer, a full-width porch on thick piers, four rooms to a floor; delivered by rail as a kit. A small garage on the alley. Cameo: the Sears Modern Homes (1908 to 1940) |
| 1921 | `bungalow` | A Craftsman bungalow: a storey and a half under one broad low roof that sweeps down over the porch, tapered posts on brick piers, exposed rafter ends, a wide dormer, grouped windows. `builtUntil` about 1932 |
| 1952 | `levittowner` | **(stands alone)** A Levitt house: one storey on a concrete slab with heating pipes in it, no cellar, a carport, a picture window, a kitchen at the front, asbestos-cement shingles in pastel colours, a young tree and a lawn. Cameo: the "Levittowner", Levittown, Pennsylvania (1952) *(verify the model names and features)* |
| 1966 | `split-level` | **(stands alone)** A split-level: three floors staggered half a storey apart, the garage under the bedrooms, a picture window, brick veneer below and aluminium siding above, a driveway and a wide lawn |
| 1998 | `mcmansion` | **(stands alone)** A builder's "colonial" of the boom years, twice the size of anything before it: a roof broken into many gables, a two-storey entrance with an arched window, a stone-veneer front on vinyl-sided walls, a three-car garage facing the street, few windows at the sides |
| 2018 | `modern-farmhouse` | **(stands alone)** The house of the 2010s: white board-and-batten in fibre cement, black window frames, a metal porch roof, simple gables, solar panels, a car charger; the garage back on an alley again |

## row: "The Row"

`plotSize: [26, 16]`, kind `workers`. Where those who did the heavy work lived. Mostly a row of
several small dwellings facing the street (+Z).

| from | id | building |
|---|---|---|
| 1745 | `log-cabins` | Two or three one-room cabins of round or roughly hewn logs with saddle-notched corners, chimneys of sticks and clay, roofs of long shingles held down by weight poles, one door, no glass: the shelter of labourers, newcomers and servants working off the cost of their passage (redemptioners). A cabin is what you build first; a log house (see `home`) is what you build to stay. `end: renewedBy(1810)` |
| 1808 | `alley-houses` | "Trinity" houses in a back court: three rooms one above another joined by a winding stair, brick, hardly four metres square, in a short row facing a paved court with a pump and a privy. The big-city form, from Philadelphia. Cameo: Elfreth's Alley and Bladen's Court, Philadelphia |
| 1842 | `company-houses` | The iron company's row beside the furnace: plain stone or brick double houses two rooms deep, shared chimneys, gardens and privies behind, a pump in the street. Cameo: the Crane Iron Company's houses, Catasauqua (1840s) *(verify)* |
| 1888 | `row-houses` | A block of two-storey brick row houses put up by the dozen by a speculative builder for mill hands, many newly come from Hungary, Slovakia, Poland and Italy: each under five metres wide, a wooden front porch, a pressed-metal cornice, a corner store with a canted entrance at the end, an alley behind. Revision (1948): painted and artificial-stone fronts, aluminum awnings, porches each to its owner's taste. Cameo: South Bethlehem |
| 1918 | `war-housing` | Housing built by the federal government for war workers: short rows and pairs in brick and stucco round a green, slate roofs, small-paned windows, the planning of the English garden suburb. Cameo: Pembroke Village, Bethlehem (United States Housing Corporation, 1918) *(verify)*; Yorkship Village, Camden |
| 1939 | `public-housing` | New Deal public housing: flat-roofed brick walk-up blocks of two and three storeys set in open courts, steel casement windows, concrete door canopies, drying yards and a playground. Cameo: the Carl Mackley Houses, Philadelphia (Stonorov and Kastner, 1935) |
| 1955 | `trailer-court` | A trailer park: three or four factory-built mobile homes of ribbed aluminium, ten feet wide, on blocks with skirting, awnings and gas bottles, a row of mailboxes and a sign |
| 1972 | `garden-apartments` | A suburban apartment complex: three-storey walk-up blocks with a false mansard of shingles, balconies, air conditioners through the wall, a parking lot and a dumpster |
| 2019 | `five-over-one` | A "five-over-one": five storeys of timber frame over a concrete ground floor of shops and parking, the walls broken into panels of brick veneer, fibre cement and metal in several colours, a roof deck |

## mansion: "The Mansion"

`plotSize: [26, 28]`, kind `elite`. The largest household in the place: where new fashions arrive
first. The first stage is not a rich man's house, and its card must say so: the Lenape had no such
class; it is the house of the largest household, several related families.

| from | id | building |
|---|---|---|
| 1000 | `longhouse` | A Lenape longhouse: a frame of saplings arched over and covered with sheets of bark, fifteen to twenty metres long with rounded ends, a row of hearths down the middle with smoke holes above, sleeping benches along the walls, storage pits; several families related through the mothers. Smaller than the Iroquois longhouse and with no palisade. Councils meet here. `b.cutaway`. `end: dispossession` |
| 1768 | `georgian-mansion` | A five-bay Georgian house of fieldstone: a centre door under a pediment, twelve-over-twelve sash, a modillion cornice, dormers, a kitchen wing. Cameo: the George Taylor House, Catasauqua (1768); Trout Hall, Allentown (1770) |
| 1803 | `federal-mansion` | A Federal house of brick: an elliptical fanlight and sidelights, slender columns, a three-part window above the door, a low hipped roof behind a balustrade, a bowed oval room on the garden side. Cameo: Lemon Hill, Philadelphia (1800) *(verify)* |
| 1836 | `greek-revival-mansion` | A house as a Greek temple: a white portico of giant columns the full width and height of the front, a pediment, long windows to the floor. Cameo: Andalusia, Bucks County (Thomas U. Walter for Nicholas Biddle, 1834 to 1836) |
| 1861 | `italianate-villa` | A coal and railroad fortune's villa: three storeys with deep bracketed eaves, a cupola (belvedere) on the roof, tall round-headed windows, ornate verandas of cast iron or sawn wood. Cameo: the Asa Packer Mansion, Mauch Chunk (1861) |
| 1897 | `beaux-arts-mansion` | A steel master's town palace in limestone: a symmetrical front on a rusticated base, paired columns, balustrades, a porte-cochère, a conservatory and a carriage house. Cameo: the houses of Horace Trumbauer round Philadelphia |
| 1914 | `colonial-revival-mansion` | America looks back: the Georgian house of 1768 rebuilt in brick, half as big again, with a sun porch at one end, a porte-cochère at the other, dormers, and a garage with a chauffeur's flat |
| 1937 | `organic-house` | **(stands alone)** A weekend house in the manner of Frank Lloyd Wright: trays of buff concrete cantilevered out from a core of rough stone over a stream, bands of red-framed glass, no attic and no cellar. Dig the stream. Cameo: Fallingwater, Mill Run, Pennsylvania (1935 to 1937), much reduced |
| 1964 | `postmodern-house` | **(stands alone)** A small house with a big front: one wide gable split down the middle, a chimney that is too large, a ribbon window on one side and a square one on the other, an arch drawn in mouldings over the door, pale green stucco. Cameo: the Vanna Venturi House, Chestnut Hill, Philadelphia (Robert Venturi, 1962 to 1964) |
| 2012 | `glass-pavilion-house` | **(stands alone)** An architect's house of today: flat roofs, glass from floor to ceiling, cedar and dark steel, a wall of local stone, a lap pool |

## church: "The Churches"

`plotSize: [26, 40]`, kind `worship`. Long axis is Z: **the entrance front is at +Z**. The story is
not one church growing but many congregations, each building in its own manner on its own lot. The
log church is replaced by the steepled church on the main plot; every other stage **stands alone**
and survives.

| from | id | building |
|---|---|---|
| 1745 | `log-church` | A plain log meeting house shared in turn by the Lutheran and Reformed congregations (a union church): no tower, a few shuttered windows, a churchyard with fieldstone markers. `end: renewedBy(1806)` |
| 1768 | `meeting-house` | **(stands alone)** A Quaker meeting house: a plain two-storey stone box with two front doors under hoods, for the men's and women's sides, no steeple, no ornament; horse sheds, a mounting block and a burial ground of low stones. Cameo: Buckingham Friends Meeting House, Lahaska (1768), the model for the doubled plan |
| 1806 | `steepled-church` | A Federal church of stuccoed stone: round-headed windows, a tower rising at the front in stages to a belfry and a small dome, the type James Gibbs's books carried across the Atlantic. The stucco, the round-headed windows and the domed round belfry are from Central Moravian Church, Bethlehem (1803 to 1806), whose belfry sits on the middle of its roof; the front tower is the commoner arrangement (Holy Trinity Lutheran, Lancaster) |
| 1867 | `gothic-revival-church` | **(stands alone)** An Episcopal church built for an iron or railroad fortune: grey stone with red trim, a battlemented corner tower with a stair turret, a steep slate roof in coloured bands, lancets and a rose. Cameo: St Mark's, Mauch Chunk (Richard Upjohn, 1867 to 1869) |
| 1906 | `onion-domed-church` | **(stands alone)** The church of the mill hands from the Carpathians: yellow brick, a twin-towered front, onion domes of gilt or green copper with three-barred crosses. Cameo: the Greek Catholic and Orthodox churches of the Pennsylvania steel and coal towns |
| 1959 | `modern-synagogue` | **(stands alone)** A synagogue as a mountain of light: a translucent pyramid of glass and plastic hung from a steel tripod over a hexagonal concrete base. Cameo: Beth Sholom Synagogue, Elkins Park, Pennsylvania (Frank Lloyd Wright, 1954 to 1959), reduced |
| 1996 | `megachurch` | **(stands alone, up to 44 × 50)** A church planned like a shopping centre: a windowless auditorium for thousands with a stage and screens, a glazed lobby, a token cross on a mast, and a parking lot larger than the building. `b.cutaway` |

## courthouse: "The Courthouse"

`plotSize: [44, 44]`, kind `power`. Who governs, and from where. Give explicit colliders and leave
squares, steps and porticoes walkable. The stockade and the colonial courthouse stand in the middle
of Center Square (seen from all sides; the front is +Z). **The courthouse of 1839 and its
enlargement of 1871 are one building** on a plot of its own facing the square (share it).

| from | id | building |
|---|---|---|
| 1756 | `frontier-stockade` | The square stockaded in the French and Indian War: a palisade of upright logs with a firing step and loopholes, blockhouses at two corners, a well, a swivel gun. Cameo: Fort Allen on the Lehigh, built by Benjamin Franklin in January 1756 *(verify the dimensions he gives)* |
| 1766 | `colonial-courthouse` | The county courthouse in the middle of the square: a two-storey Georgian building of brick or limestone with a cupola and bell, the courtroom below; beside it a pillory and a whipping post. The Declaration of Independence is read from its steps in July 1776. Cameo: the colonial courthouse of York, Pennsylvania (1754); Easton's of 1765. Carries a custom `end`: pulled down in 1862, the square left open for a monument |
| 1839 | `greek-revival-courthouse` | A new courthouse beside the square: a temple front of Ionic columns and a pediment, a cupola, brick stuccoed to look like stone |
| 1871 | `victorian-courthouse` | The same courthouse enlarged: the portico kept, wings with mansard roofs added on both sides and a tall clock tower in place of the cupola. Cameo: the old Lehigh County Courthouse, Allentown, enlarged in the 1860s and again later *(verify)* |
| 1908 | `city-hall` | **(stands alone)** City Hall after the Chicago fair: a white classical palace with a columned entrance, a dome or clock tower, broad steps and a flagpole |
| 1934 | `federal-building` | **(stands alone)** The United States Post Office and Courthouse, built with New Deal money: limestone, flat fluted piers with no capitals, bronze doors and grilles, eagles, a mural in the lobby |
| 1967 | `civic-center` | **(stands alone)** Urban renewal's answer: a city hall slab, a public library and a round council chamber set on a paved plaza where old blocks stood. Cameo: the City Center, Bethlehem (1967) *(verify)* |

## mainstreet: "Main Street"

`plotSize: [30, 24]`, kind `market`. Where the town buys and sells. The store stages stand in a row
on Main Street, front (+Z) on the sidewalk, side walls blank.

| from | id | building |
|---|---|---|
| 1705 | `trading-post` | A fur trader's log storehouse near the Lenape hamlet: a heavy door, a shuttered counter, deerskins stretched on frames, bales and kegs, pack horses. Hedge it: traders are recorded in the valley from the early eighteenth century, but not this post. Carries a custom `end`: cleared in 1742 |
| 1755 | `market-house` | The market house in the middle of the street: an open shed on brick piers under a long roof, where farmers sell from stalls twice a week, with a small head house and cupola at one end for the fire engine. Seen from all sides; colliders on the piers only. Cameo: the New Market and Head House, Philadelphia (1745 and 1804) |
| 1800 | `general-store` | A general store: small-paned shop windows, a counter and shelves, a pent roof on posts over the sidewalk, hitching posts and barrels, the post office in a corner and the family upstairs |
| 1868 | `cast-iron-block` | A three-storey commercial block: a shopfront of thin cast-iron columns and plate glass, brick above with cast-iron window hoods, a deep bracketed cornice of pressed metal with the owner's name and the date, awnings, a lodge hall on the top floor. Cameo: the cast-iron fronts sold by catalogue from New York |
| 1889 | `market-hall` | **(stands alone)** A farmers' market house in brick Romanesque: two corner towers, round-arched doors, a great hipped roof with dormers over the stalls. `b.cutaway`. Cameo: Central Market, Lancaster (1889) |
| 1904 | `department-store` | A department store: five or six storeys on a steel frame, show windows under a marquee, terracotta and limestone above, flags, a light court with galleries inside (`b.cutaway`). Cameo: Wanamaker's, Philadelphia (Daniel Burnham, 1902 to 1911), much reduced; Hess's, Allentown |
| 1957 | `shopping-center` | **(stands alone, up to 46 × 36)** A shopping center on the highway: a supermarket with a glass front and a tall pylon sign, a row of shops under one flat canopy, all set back behind their parking lot |
| 1976 | `shopping-mall` | **(stands alone, up to 60 × 50)** An enclosed mall: the blank boxes of two department stores joined by a skylit concourse with a fountain and planters (`b.cutaway`), entrances under canopies, parking all round. Revision (2019): an anchor store closed and its signs taken down. Cameo: Southdale, Minnesota (Victor Gruen, 1956); the Lehigh Valley Mall (1976), very much reduced |
| 2014 | `main-street-today` | The cast-iron block restored, with apartments upstairs, a coffee shop below, a brick sidewalk and street trees. **The same building as `cast-iron-block`** (share the geometry with a `restored` flag) |

## office: "The Bank and the Tower"

`plotSize: [24, 26]`, kind `office`. Where money is kept and business done; the lineage of the
skyscraper. Front (+Z) on the street; the towers are seen from everywhere, so finish all four sides.

| from | id | building |
|---|---|---|
| 1834 | `temple-bank` | A bank dressed as a Greek temple: a marble front of Doric columns under a pediment, no windows to the street, a vaulted banking room lit from the sides. Cameo: the Second Bank of the United States, Philadelphia (William Strickland, 1818 to 1824), reduced to a country bank |
| 1878 | `victorian-bank` | A bank that wants to be noticed: red brick and stone in strong stripes, squat columns, an oversized arch, heavy brackets and a pattern of coloured tile. Cameo: the banks of Frank Furness in Philadelphia (the Centennial National Bank, 1876) |
| 1903 | `tall-office-building` | The town's first tall building, eight or ten storeys on a steel frame: a base with the bank's arched windows, a shaft of brick piers with the windows set back between them, a top with a deep cornice, an elevator. Cameo: Adler and Sullivan's Wainwright Building, St Louis (1891); the Land Title Building, Philadelphia (Burnham, 1898) |
| 1928 | `art-deco-tower` | A power company's Art Deco tower, twenty-three storeys stepped back as they rise, brick piers and dark spandrels running the whole height, limestone reliefs at the base, a crown lit at night. Cameo: the PPL Building, Allentown (Helmle, Corbett and Harrison, 1926 to 1928), about 98 m |
| 1972 | `corporate-tower` | **(stands alone, up to 40 × 40)** The steel company's headquarters in a park at the edge of town: twenty-one storeys of dark steel and glass on a cross-shaped plan, made so to give more corner offices. Carries a custom `end`: empty after the bankruptcy and brought down with explosives in 2019. Cameo: Martin Tower, Bethlehem (1969 to 1972) |
| 2015 | `glass-office` | **(stands alone)** Offices return downtown under a state tax scheme: eight or ten storeys of clear glass with fins and a planted roof, restaurants on the sidewalk. Cameo: the new office buildings of Allentown's Hamilton Street (from 2014) |

## works: "The Works"

`plotSize: [40, 26]`, kind `work`, `river: [-29, -13]`. Front (+Z) faces the street; **the river
runs along the back, its near bank at local z = -13** (water at y = -1.2; the plot is on the north bank
facing north, so downstream is -X), so weirs, wheels and
quays go at the back and may project a few metres over the water. Only the stages to 1840 use the
river; the later ones stand elsewhere and **must keep everything in front of z = -13**.

| from | id | building |
|---|---|---|
| 1000 | `fish-weir` | A Lenape fishing place: a V of stones and stakes across the shallows pointing downstream with a basket trap at its point, for the shad that run up the river each spring; drying and smoking racks, dugout canoes of tulip tree, nets, a bark shelter. `end: dispossession` |
| 1743 | `grist-mill` | The first thing a settlement needs: a timber and stone grist mill with a waterwheel on a race, and a sawmill shed with an up-and-down saw beside it. `end: renewedBy` about 1765 |
| 1762 | `waterworks` | A stone waterworks and tannery of the German kind: thick limestone walls, steep roofs with kicked eaves, small windows under brick arches; an undershot wheel drives pumps that force spring water uphill to the town in wooden pipes. Cameo: the Waterworks (1762) and Tannery (1761), Bethlehem |
| 1840 | `iron-furnace` | An anthracite iron furnace: a tall tapering stone stack with arched openings at its foot, a casting house with pig beds in sand, a bridge from the bank to the furnace top for charging, hot-blast ovens, an engine house and its chimney, heaps of coal, ore and limestone, a coal boat at the quay. Cameo: the Lehigh Crane Iron Works, Catasauqua (David Thomas, 1840); Lock Ridge Furnace, Alburtis (1868), which survives |
| 1886 | `silk-mill` | **(stands alone)** A silk mill: a long four-storey brick block of segment-headed windows in rows, a stair and water-tank tower, a corbelled cornice, an engine and boiler house with a chimney. Cameo: the Adelaide Silk Mill, Allentown (1881) |
| 1907 | `blast-furnaces` | **(stands alone, up to 60 × 40)** The steel works: a blast furnace seventy metres high with its ring of pipes, a row of domed hot-blast stoves, a skip hoist climbing to the top, a dust catcher, a cast house, the ore trestle. Revision (1995): the last cast is made on 18 November 1995 and the works stand cold, complete but with an empty yard (a revision, not a ruin: the furnaces were never pulled down). Cameo: the blast furnaces of Bethlehem Steel |
| 1917 | `daylight-factory` | **(stands alone)** A concrete factory that is all window: five storeys of exposed concrete frame filled with steel sash, mushroom columns inside, stair and tank towers, a painted sign on the parapet, a siding and loading dock. Cameo: Albert Kahn's factories for Packard and Ford in Detroit |
| 2011 | `steel-stacks` | The blast furnaces kept as a monument, rusted and lit at night, with a glass arts centre in front, an outdoor stage and a public walkway along the old ore trestle. **The same structure as `blast-furnaces`** (share it). Cameo: SteelStacks, Bethlehem (2011) and the Hoover-Mason Trestle (2015) |
| 2016 | `fulfilment-center` | **(stands alone, up to 60 × 44)** One corner of a warehouse for online orders: tilt-up concrete panels with a coloured stripe, a row of truck docks with trailers backed in, a small glass office, a sprinkler tank and a guard hut |

## crossing: "The Crossing"

`plotSize: [16, 40]`, kind `crossing`, `river: [-12, 12]`. **The road runs along Z through the
origin; the river flows along X between z = -12 and z = +12.** Banks at y = 0, water at y = -1.2,
bed about y = -2.4. A deck must meet the road (y = 0) at z = ±17. Call `b.noCollide()` and
`b.deck(width, 34, crownY, { yEnds: 0 })` (the ford and the ferry have no deck).

| from | id | building |
|---|---|---|
| 1000 | `lenape-ford` | The ford where the path crosses: a gravel bar and riffle, a line of stepping stones, dugout canoes drawn up on the bank. `end: dispossession` is **not** used here: the ford stays in use until the ferry |
| 1739 | `rope-ferry` | A ferry: a flat-bottomed scow big enough for a wagon, worked across on a rope stretched from bank to bank, a landing ramp on each side, a ferry house and a bell to call the ferryman. Cameo: David Martin's ferry at the Forks of the Delaware (1739) |
| 1806 | `covered-bridge` | A covered bridge: timber arch-trusses on stone piers, boarded and roofed to keep the timbers dry, a portal at each end and a toll house. `b.cutaway` to show the truss. Cameo: Timothy Palmer's bridge over the Delaware at Easton (1806), which stood until 1895 |
| 1896 | `steel-bridge` | A steel bridge wide enough for the trolley: a cantilever truss shaped to look like a suspension bridge, with chains of eyebars slung over tall towers with finials, ornamental portals and sidewalks. Cameo: the Northampton Street Bridge, Easton (James Madison Porter III, 1896) |
| 1903 | `railroad-bridge` | **(stands alone)** A branch railroad's bridge: a riveted steel through truss on stone piers carrying a single track (along Z, at x = 0, meeting the open line at y = 0 at z = ±17). Revision (2013): the line long abandoned, the rails are lifted and the bridge given a timber deck and railings for walkers and cyclists, a rail trail |
| 1958 | `highway-bridge` | **(stands alone)** The Interstate's bridge over the river, twin decks of steel plate girders on plain concrete piers, two lanes each way. Revisions (1973): edge lines; (1994): six lanes with a concrete barrier between. No ornament of any kind, and say why |

## culture: "Leisure and Learning"

`plotSize: [40, 36]`, kind `culture`. Where the town is taught and entertained. Every stage
**stands alone** on a lot of its own. Use `b.cutaway` wherever the auditorium or hall is the point.

| from | id | building |
|---|---|---|
| 1810 | `eight-square-school` | An octagonal one-room schoolhouse of stone under an eight-sided shingled roof with the stove chimney at its point, desks round the walls; a yard, a privy and a woodpile. Cameo: the eight-square schoolhouses of the Delaware valley (Wrightstown, 1802; Diamond Rock, 1818) *(verify)* |
| 1868 | `old-main` | The college's first building, the "Old Main" every American college has: a long High Victorian Gothic hall in stone with a central tower, pointed windows and a steep patterned slate roof. Cameo: Packer Hall, Lehigh University (Edward Tuckerman Potter, 1868) |
| 1881 | `opera-house` | The town's "opera house": a brick front with tall arched windows, shops on the ground floor and the hall upstairs, with a horseshoe balcony, a proscenium and a painted curtain; plays, lectures, minstrel shows and vaudeville more than opera. Cameo: the Mauch Chunk Opera House (1881) |
| 1904 | `public-library` | A public library given by Andrew Carnegie: a small classical temple up a flight of steps, a columned entrance between lamp standards, tall reading-room windows either side, the delivery desk in the middle. Cameo: the Easton Public Library (1903) |
| 1909 | `ballpark` | **(up to 56 × 56)** A minor-league ballpark: a wooden grandstand with a roof on posts wrapped round home plate, open bleachers, the infield diamond, a fence painted with advertisements, a scoreboard and a flagpole |
| 1927 | `movie-palace` | A movie palace: a tall vertical sign and a marquee edged with bulbs over the sidewalk, a ticket booth, a front of cream terracotta, and behind it the big plain brick box of the auditorium with its balcony, proscenium and organ. Generic; the State Theatre, Easton (a vaudeville house rebuilt as a movie palace in 1925 to 1927 behind an older granite bank front) is the local example |
| 1948 | `drive-in` | **(up to 60 × 60)** A drive-in movie theater: a screen tower, ramps in a fan so every car tilts up towards it, speaker posts, a projection booth and snack bar in the middle, a ticket booth and a neon sign at the road. Cameo: Shankweiler's Drive-In, Orefield (1934), the oldest still open |
| 2014 | `arena` | **(up to 60 × 50)** A hockey arena built downtown to bring people back: glass and brick fronts with shops on the sidewalk, a big screen at the corner, the seating bowl inside. Cameo: the PPL Center, Allentown (2014), reduced |

## tavern: "The Tavern"

`plotSize: [24, 24]`, kind `hospitality`. Food, drink and a bed. Courtyard types: one collider per
range, arch and yard walkable.

| from | id | building |
|---|---|---|
| 1758 | `colonial-tavern` | A stone inn on the King's road: two storeys of limestone under a broad roof, a signboard on a post, a stable yard with a pump and trough; from 1763 the stage wagon to Philadelphia leaves from its door. Cameo: the Sun Inn, Bethlehem (1758) |
| 1815 | `turnpike-inn` | A wagon stand on the turnpike: a long brick inn with a two-storey porch across the whole front, a wagon yard with a Conestoga wagon (boat-shaped, blue body, red wheels, white cover), a big stable, a ballroom upstairs |
| 1873 | `railroad-hotel` | The hotel by the depot: four storeys of brick under a mansard roof with dormers and iron cresting, a veranda the width of the front, sample rooms for commercial travellers, an omnibus to meet the trains |
| 1895 | `corner-saloon` | A corner saloon tied to a brewery: the door on the corner under a turret, a long bar, a pressed-tin ceiling, a side "ladies' entrance", rooms above. Revisions: Prohibition (1920: the signs come down and the blinds stay drawn); Repeal (1933: a neon beer sign) |
| 1941 | `diner` | **(stands alone)** A stainless-steel diner built in a New Jersey factory and brought by truck: long and narrow like a railroad car, rounded corners, bands of coloured enamel, glass block, a neon sign on the roof, a kitchen in a block behind. Cameo: the diners of Jerry O'Mahony and Kullman |
| 1956 | `motel` | **(stands alone, up to 40 × 34)** A motel: two storeys of rooms in an L, every door on an outside gallery with a car parked below it, an office under a canopy, a kidney-shaped pool, and a sign with a star and an arrow bigger than the office |
| 1962 | `hamburger-stand` | **(stands alone)** A walk-up hamburger stand: red and white tile, a slanted roof with two yellow parabolic arches through it lit by neon, glass all round, no seats inside. Cameo: Stanley Meston's stand for McDonald's (1953) |
| 2013 | `brewpub` | The corner saloon restored as a small brewery: steel tanks behind the windows, a beer garden with strings of lights. **The same building as `corner-saloon`** (share the geometry with a `restored` flag) |

## depot: "The Depot"

`plotSize: [40, 24]`, kind `transport`. Every stage stands on a plot of its own except that the
station of 1889 replaces the depot of 1855. The street front is +Z.

For the two railroad stages the tracks run along X behind the building at the same places as the
stations of Italy and France (read `packages/region-france/src/lineages/gare/shared.ts` and lay the
same track: two tracks at z = -8.5 and -10.75, which the open line will join). American platforms
are low, hardly above the rails.

For the canal lock, **the canal runs along X through the plot with its centre line at z = -3.5**,
twelve metres wide at the top where it leaves the plot at x = ±20 (the site carries it on from
there). Upstream is +X: water at y = -0.3, bed at y = -1.8. Downstream is -X: water at y = -1.2,
bed at y = -2.4 (the lock lets boats down into the slack water of the river). The towpath is on the
-Z side, the lock house on the street side. Dig the canal with `b.dig` or `b.trench` (see the
rules for walled hollows in the building guide).

| from | id | building |
|---|---|---|
| 1829 | `canal-lock` | A lock of the coal canal: a stone chamber with timber mitre gates and balance beams, a lock-keeper's stone house, snubbing posts, a coal boat in the chamber and a pair of mules on the towpath. Revision (1932): the canal closed to through traffic, the gates left open and the boat gone *(verify the date for the Lehigh)* . Cameo: the Lehigh Canal (Josiah White and Erskine Hazard, 1829) |
| 1855 | `railroad-depot` | The first depot, passengers and freight under one roof: board-and-batten walls, a wide roof on big brackets all round, the agent's bay window, a freight door and platform, and at the platform a wood-framed coach behind a 4-4-0 locomotive with a tall stack and a cowcatcher |
| 1889 | `victorian-station` | A passenger station in brick and brownstone: a great hipped slate roof sweeping down over the platforms on brackets, a clock tower, a porte-cochère, baggage wagons, and a "camelback" locomotive with its cab astride the boiler, built to burn anthracite. Revisions: the last passenger train (1961); reused as offices and a restaurant (1985) *(verify a plausible local date)*. Cameo: the stations Frank Furness built for the Reading and other Pennsylvania lines |
| 1937 | `gas-station` | **(stands alone)** A gas station as a streamlined white box: porcelain-enamel panels with coloured stripes, an office with a corner window, two service bays, a canopy over pumps with glass globes, a tall sign. Cameo: Walter Dorwin Teague's standard station for Texaco (1937) |
| 1950 | `airport-terminal` | **(stands alone, up to 50 × 40)** A small-city air terminal: a low brick and glass building with a control cab on the roof and an observation deck, a twin-engined airliner on the apron, baggage carts, a wind sock. Cameo: the terminal of 1950 at Allentown-Bethlehem-Easton Airport *(verify)* |

## farm: "The Farm"

`plotSize: [34, 30]`, kind `farm`. The farm at the edge of the town. Front (+Z) faces the lane.

| from | id | building |
|---|---|---|
| 1000 | `three-sisters-garden` | A Lenape garden in a clearing: low mounds planted with maize, beans climbing it and squash between, a platform where children sit to scare the birds, bark-lined storage pits, a drying rack. Maize reached this valley around or after AD 1000 and how much the Lenape relied on it is debated: hedge. `end: dispossession` |
| 1745 | `settlers-farm` | A farm cut out of the forest: a log house, a log barn of two pens with a threshing floor between them, a worm fence, an outdoor bake oven, and a field of rye among stumps and girdled dead trees. `end: renewedBy(1800)` or thereabouts |
| 1795 | `bank-barn-farm` | The Pennsylvania German farm: a stone farmhouse, and a great barn built into a bank so that wagons drive in at the upper level, with stone gable ends and a timber forebay overhanging the stable doors on the sunny side; a springhouse, a smokehouse, a four-square garden. Revisions: painted stars ("hex signs") on the forebay (1850); a wooden silo (1905). Cameo: the forebay barns of Berks, Lehigh and Lancaster counties |
| 1925 | `dairy-farm` | **(stands alone)** A dairy farm for the city's milk: a gambrel-roofed barn framed in sawn planks with a hay hood, metal ventilators on the ridge and a row of small stable windows, a concrete silo, a milk house, a corn crib, a tractor |
