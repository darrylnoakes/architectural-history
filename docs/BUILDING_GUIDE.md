# Building guide

How to write the procedural buildings that fill a region. Read this, then read the exemplar
`packages/region-england/src/extras/georgian-chapel.ts` and the primitives in
`packages/kit/src/builder.ts` (the doc comment on each method is the API reference). The finished
England lineages in `packages/region-england/src/lineages/` are worked examples of every kind of
building; each region's brief is `docs/LINEAGES.md` (England) or `docs/LINEAGES-<region>.md`.

## What a building is

A building is a `BuildingDef` (see `packages/kit/src/types.ts`): card text for the learner, plus a
`build(b)` function that assembles low-poly geometry with the `Builder`. A **lineage** is one plot
of land and the sequence of buildings that stood on it; each `Stage` says which building replaces
its predecessor and from what year.

The look is a **painted model town**: flat-shaded, simple forms, clear silhouettes, soft material
colours. Detail should be the detail that *identifies the style*: the shape of an arch, the pitch of
a roof, the rhythm of the windows, a jetty, a buttress, a chimney. A viewer who has never studied
architecture should be able to tell two adjacent stages apart at a glance from a drone, and find
the named features up close on foot.

## Conventions

- Units are metres. +Y is up, ground is y = 0. **The front faces +Z.** Centre the building on the
  origin and keep it inside the lineage's `plotSize` (`[width along X, depth along Z]`).
- `at` is always the **centre of a primitive's base**, so pieces stack: walls 3 m high at y 0 take a
  roof `at: [0, 3, 0]`.
- Colours come from the palette `P` (named after real materials). Use `tint(colour, ±0.05)` and
  `mix(a, b, t)` for variations rather than inventing hex values. `mat: 'glass'` gives a glossy
  reflective surface for curtain walls and water; ordinary windows are matte dark panels.
- Wall details (`panel`, `window`, `frame`) sit on a wall *surface*: give the point on the surface
  as `at` (bottom centre of the detail) and the direction the wall faces as `facing`
  (`'+z' | '-z' | '+x' | '-x'` or an angle).
- Be deterministic. Use `b.rand()`, `b.range()`, `b.pick()`, `b.chance()`, never `Math.random()`.
  The same lineage is placed on several plots with different seeds, so use these for honest
  variation (brick tone, door colour, which side the chimney is on, one bay more or less) while
  keeping every seed recognisably the same building type. `b.variant` is 0 on the hero plot.
- Budget: aim for 1,500 to 6,000 triangles per building; the gallery prints the count.
- Walk collisions default to the bounding box. If the building has a courtyard, an open ground
  floor or separate blocks, call `b.collider(w, d, { at })` per solid block instead, or
  `b.noCollide()` for things you can wander through. Do not call both: one declared collider already
  replaces the bounding box, and `b.noCollide()` throws away every collider the build declares.
  Use `b.deck(...)` for walkable raised surfaces. Colliders and decks take positions in the building's
  own frame: unlike `b.light` and `b.dig` they do **not** follow a `b.group()` they are called in, so
  call them outside groups or give them the building's coordinates.
  `cd apps/town && npx tsx tools/collider-audit.ts <region> -v` lists every call made inside a group
  and guesses which are misplaced.
- If the inside is the point (a theatre's auditorium, the machine in a mill), build it, and leave the
  roof or a corner off only `if (b.cutaway)`. In the townscape that is false and the building must
  be whole; it is true when the building is selected or shown on its own (the gallery shows the
  open form; add `&cutaway=0` to its URL for the closed one). Everything outside the cut must be
  the same in both.
- When one building replaces another on a plot, the town compares the two models piece by piece
  (each `b.box`, `b.gable`, `b.add` and so on is a piece). Pieces that are exactly where they were
  stay put, pieces that are gone shrink away and new ones grow in their place. So when a stage is
  the same building altered (a choir added to a nave, a town hall built on to a belfry), build the
  surviving parts with the same code and the same numbers in both stages, from a shared function,
  and the change happens in place. A stage that is a different building needs no care: nothing
  matches and the whole of it is replaced. Random position jitter stops a piece matching; the small
  random lightness of colours does not. From `apps/town`, `npx tsx tools/morph-report.ts <region> <lineage>` lists how
  much each stage keeps of the one before, and from the repo root `node tools/morph-shot.mjs`
  captures a change in the town in slow motion.
- Scenery must not stand on what is built on the plots. After laying out or moving a wall, or moving
  a plot near one, run `npx tsx tools/prop-clearance.ts <region>` from `apps/town`: it lists every
  place where a solid site prop and a plot's building share ground in the same years. Only the
  joins that are meant (a gate plot's own wall stubs) should be left.
- Nor may two plots' buildings stand on the same ground in the same years, or a building on a
  street. After laying out or moving plots, or changing a model's footprint, run
  `npx tsx tools/plot-clearance.ts <region>` from `apps/town`: it lists every pair of plots whose
  buildings share ground while both stand, and every building that reaches onto a carriageway.
  Bridges cross their roads' ends and are listed too; nothing else should be.
- Those two tools look only at what stands more than 0.3 m high, so they cannot see a field laid
  across a street, a house built in a paddy, or a canal that stops in the middle of a block. After
  laying out or changing a site's water, streets or scenery, run
  `npx tsx tools/site-audit.ts <region>` from `apps/town`. For every year in which anything changes
  it draws everything that stands, flat or tall, into a plan: buildings with their yards, site
  props, the woodland, dug water, the river, walls, railways, and the streets at the width of their
  era. It lists what shares ground and should not: building on building, a building or its yard on
  a carriageway or deep in a pavement, anything in water, a street or a railway crossing water with
  no bridge, a street through a wall with no gate, trees growing in a wall or on the tracks, a plot
  with its front far from any street, a plot on a slope, and street furniture gone astray: a lamp
  post, pole or street tree in a carriageway, in water or under a building's eaves, or a street lamp
  standing where no street has been laid yet. Given a directory
  (`… <region> - <dir>`, or a comma list of years in place of `-`) it also writes the plans as
  PNGs with every clash in red. Look at the plans as well as the list: a canal that joins nothing is
  not a clash, but it is plain on the plan.
- Much of what the audit finds is meant: a gate stands across its street, a bridge on its river.
  Each region lists those in `packages/region-<id>/site-audit.allow`, one to a line with the
  largest area allowed and the reason, so the audit of a finished region prints nothing.
  `pnpm audit:sites` runs every region and fails if anything is left; run it before you push a
  change to a site, its plots or a building's footprint. A new finding is either fixed or, if it
  is right, added to the list with a reason a reader would accept.
- A road is a `main` street, a `lane`, a `highway` or a `path`. Streets take the surface, width and
  pavements of their era, so a lane laid as a cart track in 1750 is a kerbed tarmac street by 1960.
  That is right for a street the town grows round and wrong for a farm track, a towpath or the path
  to a footbridge: make those a `path`, which is never kerbed (trodden earth until roads are tarred,
  a narrow tarred strip after). Where a track does become a street, end the path that year
  (`until`) and begin a lane on the same line.
- A new stage in a lineage changes every plot of that lineage that does not `keep` an older one:
  such a plot adopts the stage, and a stage without `builtUntil` also changes the dates of the one
  before it. Before adding a stage, save `npx tsx tools/plot-schedule.ts <region>` (from
  `apps/town`), which prints what stands on every plot and when; afterwards compare. Give the plots
  that should not change a `skip` for the new stage, until only the plots meant to change differ.
- The town can be seen at night, and the palette decides what a model does then. Anything painted
  `P.windowLit`, `P.neonRed` or `P.neonBlue` is a light and shines; of the panes painted
  `P.windowDark` or `P.glassDark` about four in ten have a light on behind them (each separate pane
  in a piece is lit or dark as a whole, and the same building is always lit the same way); a wall of
  `mat: 'glass'` in a glass colour is lit bay by bay. So paint glazing with those colours and not
  with a tint or a hex value of your own, and paint with `P.windowLit` only what is a light: a
  lantern, a marquee's bulbs, a lit sign. `glow: true` makes a piece of any other colour shine;
  `glow: false` keeps one dark (the windows of a parked car). A lamp also throws a pool of light on
  the ground: `b.light(at, radius, colour)`, as the kit's `lamp` does. How brightly windows burn
  follows the year (firelight, gas, electricity), so nothing needs to be dated in the model.
  `node tools/shot.mjs … --night` shows a building after dark.
- A small dated alteration that does not make a new building (a drawbridge replaced by a fixed
  bridge, a road surfaced with asphalt, lettering removed) is a revision, not a stage: list
  `revisions: [{ year, note }]` on the definition and ask `b.since(year)` in `build`. The card keeps
  its title and text and gains the note from that year; in the town only the altered pieces change.
  Build the pieces a revision touches last and with `jitter: false`, so nothing else shifts. Two or
  three revisions at most. `tools/shot.mjs … --year=1950` shows a model as it stood in a year.
- A ditch, a moat or a sunken yard is dug out of the ground itself, never painted on it:
  `b.dig(outline, depth, { slope, color, open })` lowers the ground inside an outline of (x, z)
  points, and `b.trench(x0, x1, z0, z1, depth, { slope, color })` is the straight case, a ditch
  along X with both ends open. The town's terrain, the viewer, the lineage street and the gallery
  all reshape their ground to match, and walkers go down into it. Rules:
  - Build whatever stands in or beside the hollow down to `-depth` (a bridge's trestles, the foot
    of a wall, an island outwork), and give a bridge over it a `b.deck(...)` so it can be walked.
  - The ground cannot make a vertical face. It changes height over `slope` metres (default 1.5,
    and not much less than 1.5 can be shown in the town). An earth ditch simply uses that slope. A
    ditch with walled sides carries its outline about 2 m behind the face of the wall, and the
    model draws the wall down to the bottom and something (a path, a coping, a strip of turf) over
    the 2 m behind it.
  - Edges listed in `open` have no slope: use them where one cut carries on into the next (edge
    i runs from point i to point i + 1). Two cuts that only touch along sloped edges leave a ridge
    between them.
  - A road stops at the edge of a cut and the model's own bridge or causeway carries it over, so
    a hollow across a road must have one. Nothing may be dug across a road that has no bridge.
  - `dig` follows `b.group` moves and turns. `color` paints the bottom.

Useful helpers: `b.beam(p0, p1, w, h, colour)` for any bar between two points (rafters, braces,
struts, cables, railings), `b.lathe(profile, colour, { start, sweep })` for part of a turn (an apse,
a bow front), `b.sym((side) => …)` for mirrored pairs, `b.group({ at, rotY }, () => …)` for a
moved or rotated sub-assembly, `spread(n, a, b)` and `linspace(n, a, b)` for evenly spaced items.
For shapes the primitives do not cover, `b.extrude(points, depth, …)` (any silhouette) and
`b.lathe(profile, …)` (anything turned) go a long way, and `b.add(threeGeometry, colour)` takes
any THREE geometry (region packages depend on `three`, so `import * as THREE from 'three'` works).
Write local helper functions freely inside your lineage folder.

## Chinese roofs and details

The kit has a set of primitives for Chinese building (they live in `packages/kit/src/chinese.ts`
and are called like the rest: `b.curvedRoof(...)`). Read the China exemplar
`packages/region-china/src/extras/jiangnan-hall.ts` first, then the test pieces in
`packages/region-china/src/extras/kit-demo.ts` (`roof-forms-demo`, `pagoda-demo`,
`garden-wall-demo`), which use every option worth knowing.

Build a hall in the order the carpenter did: `terrace`, `pillars`, the beams on the column tops
(`box`), `bracketBand` on the beams, `curvedRoof` on the brackets; then the walls and the `lattice`,
which carry nothing. `bays([3.6, 4.6, 3.6])` turns bay widths into column lines centred on 0
(`[-5.9, -2.3, 2.3, 5.9]`); use the same lines for the columns, the brackets and the doors.

### The curved roof

`b.curvedRoof(w, d, h, colour, o)`. `w` × `d` is the rectangle of the **column (or wall) lines**,
not of the eaves, and `at` is the level the slopes start from: the top of the bracket band, or of
the walls. The roof rises `h` from there to the ridge, and the eaves reach `overhang` further out
(and drop a little below `at`). Forms (`form`):

- `'xieshan'` (default): hip-and-gable. Hipped slopes below, a gable set back from the end above
  (`gableAt`, default 0.42 of the rise, sets where; `verge` is the overhang past the gable; `wall`
  colours the gable). The roof of temple halls, gate towers and official halls.
- `'hip'` (wudian): four slopes. `ridgeLen` lengthens the main ridge.
- `'xuanshan'`: a gable whose roof overhangs the ends by `verge`. `wall` colours the gable infill.
- `'yingshan'`: a flush gable. The ends are walls `gableT` thick that rise just through the tiles,
  painted `wall`. The ordinary Jiangnan house; add `stepGable` walls for fire gables.
- `'pyramid'` (cuanjian): pavilions. `sides: 4` covers w × d; `sides: 6` or `8` is a regular
  polygon with `w` across the flats. `finial` sets the height of the knob on top (0 for none).

The shape: `sag` sinks the slope below a straight line, steep at the ridge and flat at the eave
(the "raise and fold"); `upturn` raises the eave corners by that many metres, and the whole eave
curves up to them over `sweep` (a fraction of the shorter half-side: 1 curves the whole eave, 0.4
only the outer part, steeply); `reach` is how far up the slope the lift is felt (fraction of the
rise; default 0.15); `flare` pushes the corners out in plan (default half the upturn); `horn` is
the spur the hip ridges end in at an upswept corner (default 0.4 × upturn). `thick` is the tile
thickness, `segs` the rows per slope (default 4). Ridges: `ridgeH`, `ridgeW`, `ridgeColor`,
`ridgeEnds` (`'curl'` Jiangnan upturned ends, `'owl'` the chiwei of Tang and Song, `'dragon'` the
chiwen of Ming and Qing, `'none'`), and `hips: false` to leave the hip and verge ridges off.

```ts
b.curvedRoof(11.8, 9.6, 3.4, P.greyTile, {
  at: [0, roofY, 0], form: 'xieshan', overhang: 1.3, sag: 0.42, upturn: 1.3, sweep: 0.5,
  ridgeColor: P.greyTileLight, ridgeEnds: 'curl', wall: P.whitewash,
});
```

Settings by period (for d of 6 to 10 m; scale `overhang` and `upturn` with the building):

| | h (rise) | sag | upturn | sweep | reach | overhang | ridge ends |
|---|---|---|---|---|---|---|---|
| Han (tomb models) | 0.25 to 0.3 × d | 0 | 0 | | | 0.8 to 1.2 | `'none'` |
| Tang | about 0.2 × d (Foguang Temple is about 1:4.8) | 0.15 to 0.25 | 0.3 to 0.5 | 1 | 0.4 | 2 to 3 | `'owl'` |
| Song, Jiangnan | about 0.3 × d | 0.3 | 0.8 to 1.0 | 0.6 | 0.15 | 1.2 to 1.6 | `'owl'` or `'curl'` |
| Ming and Qing, Jiangnan | 0.33 to 0.36 × d | 0.4 to 0.5 | 1.0 to 1.6 | 0.4 to 0.55 | 0.15 | 1.0 to 1.4 | `'curl'` (`'dragon'` on big temples) |
| Ming and Qing house | 0.3 to 0.35 × d | 0.35 | 0 to 0.3 | | | 0.5 to 0.8 | `'none'` or `'curl'` |

These are model settings that give the right look, not measurements; check the real building when
there is one. Hip roofs (`'hip'`) are rare outside palaces and the biggest temples; ordinary houses
have gables (rank rules: see the region brief).

### Eave skirts

`b.eaveSkirt(w, d, depth, h, colour, o)`: a pent roof projecting `depth` from the faces of a core
and falling `h`, curved like the roof (same `sag`, `upturn`, `sweep`, `reach`, `flare`, `horn`,
`thick`, `segs`, `ridgeColor`, `hips`). The core is a w × d rectangle, or a regular polygon with
`sides` (w across the flats). `only: ['+z']` builds the front only (a veranda, a canal arcade), and
corners between two chosen sides are mitred and rise. `at` is the centre of the core at the height
of the skirt's **eave edge**; the skirt meets the core `h` higher. Uses: each storey of a pagoda,
the lower eave of a double-eaved hall, a veranda round a hall.

```ts
b.eaveSkirt(wf, wf, 1.6, 1.1, P.greyTile, { at: [0, y, 0], sides: 8, sag: 0.35, upturn: 0.7 });
```

### Bracket sets

`b.bracketBand(w, d, colour, o)`: dougong standing on the beams of a w × d rectangle of column lines
(or a ring of `sides`), each set projecting outward: a bearing block, `tiers` (1 to 3) of crossed
arms stepping out, a flat plate under them (`plate`) and a beam along the top for the eave
(`beam`). `size` (the width of the block) scales everything; `projection` is how far the top tier
reaches. Sets are spread evenly at about `spacing`, or, better for a hall, give the column lines
`xs` and `zs` (from `bays`): a set then stands on every column with `perBay` more between. Corner
sets project diagonally (`corners`). `bracketBandHeight(o)` gives the band's height, so the roof
can sit on it; `height` forces one. `only` chooses sides.

```ts
const bracket = { size: 0.28, tiers: 2, xs, zs, perBay: 1 };
b.bracketBand(W, D, timber, { at: [0, bandY, 0], ...bracket });
const roofY = bandY + bracketBandHeight(bracket);
```

| | size | tiers | sets between columns | band height |
|---|---|---|---|---|
| Tang | 0.5 to 0.6 | 3 | 1 | 0.4 to 0.5 of the column height |
| Song | 0.35 to 0.45 | 2 or 3 | 1 or 2 | about a third |
| Ming and Qing | 0.2 to 0.3 | 2 | 2 to 4 (Jiangnan 1 or 2) | a small band |
| ordinary houses | none: rank rules forbade them | | | |

### Lattice, moon gates and copings

`b.lattice(w, h, frameColour, o)`: a lattice window or door leaf on a wall surface, placed like
`window` (`at` the bottom centre on the surface, `facing`). `pattern`: `'grid'`, `'diamond'`,
`'bars'` (plain upright bars, the Tang window) or `'ice'` (cracked ice; `seed` varies it, and
leaves with the same seed match). `cells: [across, up]` sets the density. `backing`:
`P.paperWindow` (default), `P.shellWindow` (oyster shell), `P.windowDark` (a dark void, for a
blind window or an open door seen into), or `null` to see through (garden "leak windows").
`lower: 0.35` makes a door leaf with a boarded lower part; `shape: 'circle'` makes a round window
`w` across. Paper and shell panes behave like `P.windowDark` at night: each leaf's pane is lit or
dark as a whole, about four in ten lit. Window glass only arrives in the late nineteenth century.

`b.moonGate(w, h, t, colour, o)`: a wall `w` long, `h` high, `t` thick, standing on `at`, facing
`facing`, with an opening: `shape` `'round'` (default; cut flat by the ground to leave a threshold
unless `sill` is given), `'octagon'` or `'vase'` (`openH` sets its height), `open` its width.
`surround` (a colour) frames the opening in stone or brick; `coping` (a colour) caps the wall.

`b.coping(len, w, colour, o)`: a tiled cap on a wall top `len` long (along X) and `w` thick, with
turned-up ends (`curl: false` for none) and a ridge in `ridge` colour. `at` is the middle of the
wall top.

### Fire gables

`b.stepGable(d, eaveH, ridgeH, colour, o)`: the gable wall of a Jiangnan house that rises above its
roof as a fire break. `d` is the depth of the house (front wall to back wall), `eaveH` and `ridgeH`
the heights of its eaves and ridge above `at`; the wall's face looks along `facing` (`'+x'` for the
right-hand end). `form: 'horse'` (default) is the stepped "horse-head" wall: `steps` 3 or 5
levels, each with a tiled coping and an upturned end; `form: 'guanyin'` is the curved "Guanyin's
hood". `rise` is how far it stands above the roof, `t` its thickness, `coping` the tile colour,
`extend` how far it runs past the front and back walls to close the eave ends (default 0.45).
Give it the same `sag` as the roof.

```ts
b.curvedRoof(10, 6, 2.6, P.greyTile, { at: [0, 3.6, 0], form: 'yingshan', ridgeEnds: 'none', wall: P.whitewash });
b.stepGable(6, 3.6, 6.2, P.whitewash, { at: [4.85, 0, 0], facing: '+x', steps: 5 });
```

### Terraces and columns

`b.terrace(w, d, h, colour, o)`: a platform standing on the ground (plots are not levelled, so the
ground stays flat around it): `profile: 'plain'` (a box with a paved top, `top` colour) or
`'sumeru'` (the moulded base with a deep waist, for temples). `stairs` lists sides (`'+z'`) or
`{ side, w, at }` (`at` offsets the flight to the right as seen from outside); the flights stand
outside the w × d footprint and have sloping side stones. `balustrade` (a colour) puts a stone
railing round the edge, open at the stairs. The top is made walkable.

`b.pillars(xs, zs, r, h, colour, o)`: round timber columns at every crossing of the lines `xs` and
`zs`, each on a stone drum (`base` colour, default `P.jinshanGranite`; `baseH`), or
`only: 'perimeter'`. `at` is the floor level.

### Palette

Earth, plaster and stone: `rammedEarth`, `mudPlaster`, `whitewash`, `whitewashAged`, `greyBrick`,
`greyBrickDark`, `taihuStone`, `jinshanGranite`, `wukangStone`, `qingLimestone`. Roofs: `greyTile`,
`greyTileLight` (ridges), `glazeYellow`, `glazeGreen`. Timber and paint: `lacquerRed`,
`lacquerBrown` (the dark chestnut of Jiangnan), `lacquerBlack`, `tungOilWood`, `templeYellow`,
`templeRed`. Windows: `paperWindow`, `shellWindow`. Land: `bamboo`, `paddy`, `paddyWater`,
`mulberry`. Twentieth century: `brickShikumenRed`, `shanghaiPlaster`, `cementRender`, `tileWhite`,
`tileMosaic`, `glassBlue` (with `mat: 'glass'`, lit bay by bay at night), `sloganRed`,
`steelRoofBlue`.

### Triangle costs

| use | triangles |
|---|---|
| `curvedRoof` hip-and-gable, hall 12 × 10 m, default `segs` | about 580 |
| `curvedRoof` hip / overhanging gable / flush gable | about 550 / 480 / 420 |
| `curvedRoof` pyramid, 4 / 6 / 8 sides | about 530 / 430 / 560 |
| `eaveSkirt` octagon, or a rectangle all round | about 500 |
| `eaveSkirt` one side | about 120 |
| `bracketBand`, each set of 1 / 2 / 3 tiers | 24 / 38 / 52, plus about 20 a side |
| `bracketBand` round a three-bay hall, one set between columns | about 1,150 |
| `lattice` leaf 0.6 × 1.8: bars / grid / ice / diamond | 70 / 115 / 195 / 205 |
| `lattice` door leaf with boarded lower part | about 140 |
| `moonGate` with surround and coping | 170 to 370 |
| `stepGable` horse-head 3 / 5 levels, Guanyin | 260 / 400 / 280 |
| `terrace` plain with a flight / Sumeru with two flights and a balustrade | 100 / 780 |
| `pillars`, each column with its base | 40 |

The bracket band is the expensive part: a ring of sets on a hall costs as much as two roofs, and
a pagoda with a band at every storey quickly passes 10,000. On a small building, or a building
seen mostly from the front, set fewer sets (`perBay: 1`, or `only: ['+z']`).

### Pitfalls

- The roof's `w` and `d` are the column lines. The eaves reach `overhang` plus `flare` beyond
  them, so a 12 m hall with a 1.3 m overhang and a 1.3 m upturn is over 15 m wide: check the plot.
- The overhang drops below `at` (more with less `sag`), so it hides the top of the walls and the
  bracket band from above; that is right, but keep windows and lattice below the beams.
- The roof is a single surface seen from both sides: from below you see the underside of the tiles.
  Do not add a ceiling box at eave level; it would show through the overhang.
- Under a polygonal roof or skirt the sides are across the flats and a flat faces +Z. A matching
  `cyl` needs `segs: N`, `rotY: Math.PI / N` and radius `(w / 2) / Math.cos(Math.PI / N)`; a square
  box under a hexagonal roof pokes its corners through.
- `eaveSkirt`'s `at` is its eave edge: the skirt meets the core `h` higher, so start the next
  storey's wall a little below that.
- A `reach` above `gableAt` on a hip-and-gable leaves a step at the foot of the gable.
- With `stepGable`, use a `'yingshan'` roof with `ridgeEnds: 'none'` (ornaments would poke through
  the fire wall) and set the fire wall 2 or 3 cm proud of the roof's own gable wall, or the two
  faces flicker.
- `lattice` stands about 8 cm proud of the surface at `at`. Leaves in an open frame need no wall
  behind them; a backing of `null` is see-through.
- Corners that rise need `upturn`; a gable roof's ends rise too if you give it one, which is right
  for a slight lift on a Jiangnan house and wrong for anything big.
- No upturned roofs on twentieth-century buildings except deliberate revival (the region brief).

## Japanese roofs and details

Japanese pieces live in `packages/kit/src/japanese.ts` (methods of `b`) and
`packages/kit/src/japanese-props.ts` (functions that take `b`, like `tree`). Tiled, bark and shingle
roofs are `b.curvedRoof` with the extra options below; `eaveSkirt`, `lattice`, `coping`, `pillars`,
`bays` and `bracketBand` serve as they do for China. Read the exemplar
`packages/region-japan/src/extras/shoin-house.ts` first, then the test pieces in
`packages/region-japan/src/extras/kit-demo.ts` (`roof-forms-demo`, `shrine-demo`, `castle-demo`,
`street-demo`), which use every method here.

A Japanese house is set out from its **floor**, not from a platform: posts on separate stones, a raised
board floor (`raisedFloor`, `veranda`), sliding screens up to a lintel about 1.8 m above the floor,
plaster above, and a deep quiet roof. Only temples stand on a stone platform (`terrace`).

### Tile, bark and board roofs

What makes `b.curvedRoof` read as Japanese and not Chinese: a small `upturn` (0.15 or less on a
house) with `sweep: 1`, so the whole eave bends a little and no corner flicks up; a deep `overhang`;
a big gable (`gableAt` 0.2 to 0.3) set in under a wide `verge` (0.7 to 1.0); `ridgeEnds: 'oni'`.
New options, for `curvedRoof` and (marked *) `eaveSkirt`:

- `soffit`* (a colour) boards the underside of the eaves, or plasters it (`P.shikkui`, castles and
  storehouses). `rafters`* is the spacing of rafters under it, and needs `soffit`.
- `drop`: how far the eave edge falls below `at`. Deep eaves need it, or they hang over the windows.
- `ribs`* (spacing, 0.5 to 0.9) and `ribColor`*: raised rows of round cover tiles, for temples and
  castles. Houses with the later one-piece pantile have none.
- `edge`* (0.15 to 0.4) and `edgeColor`*: the thick rounded edge of cypress bark or shingle.
- `mukuri`* (0.05 to 0.2, in place of `sag`): a slope that bulges slightly, for town houses.
- `barge` (a colour), `bargeH`, `gegyo`: bargeboards and the pendant at the peak. `gableGrid` (a
  colour): the timber lattice over the gable.
- `ridgeForm: 'noshi'`: a tall ridge of stacked tiles. `ridgeEnds: 'oni'` (end tiles) or `'shachi'`
  (the fish of a castle); `ridgeEndColor`.
- `front` (`'xuanshan'` only): the front slope runs this much further out, over the steps of a
  shrine (nagare-zukuri).

`curvedRoofHeight(d, h, z, roofOptions)` gives the height of the slope above the roof's `at`, at `z`
from the ridge line. Use it to set a dormer on a slope or a post under an eave (take off about
0.35 for tile, boarding and rafters, or `edge` plus 0.15 for bark).

```ts
b.curvedRoof(12, 8, 3.5, P.ibushiTile, {
  at: [0, plate, 0], overhang: 1.9, drop: 0.6, sag: 0.26, upturn: 0.12, sweep: 1, gableAt: 0.26, verge: 0.85,
  ridgeEnds: 'oni', ridgeForm: 'noshi', ridgeColor: P.ibushiTileOld,
  soffit: P.hinokiAged, rafters: 0.6, barge: P.hinokiAged, gableGrid: P.hinokiAged, wall: P.shikkui,
});
```

### Thatch

`b.thatchRoof(w, d, h, colour, o)`: `w` × `d` is the wall line, `at` the wall top, `h` the rise to the
ridge; the thatch adds `thick` (0.3 to 0.9) on top. `form`: `'yosemune'` (hipped, the default),
`'kirizuma'` (gabled), `'irimoya'` (hipped, with a smoke gable at each end of the ridge) or `'tent'`,
a pit house whose thatch reaches the ground: there `at` is the ground, `w` × `d` the foot and `h` the
whole height; `w` = `d` with `round: w / 2` makes it circular. `door`, `smoke` (the little roof over
the smoke hole) and `bank` (an earth bank's colour) belong to the tent.

`ridge`: `'bamboo'`, `'boards'` (held by crossed timbers), `'chigi'` (a shrine: crossed finials and
billets), `'box'` or `'none'`. `cut: 'sloped'` undercuts the eave. `skirt: { only: ['+z'] }` adds a
tiled lower roof. `cased: true` is the old thatch boxed in sheet metal: give the sheet's colour.

```ts
b.thatchRoof(11, 6.6, 4.2, P.kayaThatchOld, { at: [0, 2.7, 0], thick: 0.7, skirt: { only: ['+z'] } });
b.thatchRoof(6.6, 5.4, 4.2, P.kayaThatch, { form: 'tent', thick: 0.35, bank: P.earth });
```

### Settings by period and type

| | roof | settings |
|---|---|---|
| Yayoi and Kofun pit house | `thatchRoof` `'tent'` | 5 to 7 m across, h 3.5 to 4.5, thick 0.3 to 0.4 |
| Yayoi and Kofun raised store | `raisedFloor` with `guards`, `thatchRoof` `'kirizuma'` | h 0.6 × d, verge 0.8 to 1.0, thick 0.35 to 0.45, sag 0, ridge `'chigi'` or `'boards'` |
| Asuka and Nara temple | `curvedRoof` tile, `'xieshan'` or `'hip'`, on a `terrace` | h 0.25 to 0.3 × d, sag 0.2, upturn 0.3, sweep 1, overhang 2 to 3, drop 0.8, ribs 0.6; `bracketBand` below |
| Heian hall and shrine | `curvedRoof` bark | edge 0.25 to 0.35, h 0.4 × d, sag 0.3, upturn 0.1, `hips: false`, soffit and rafters |
| nagare shrine | `curvedRoof` bark, `'xuanshan'` | as above; h 0.6 to 0.7 × d, `front` 1.5 to 2.5, verge 0.9 |
| medieval town house | no method needed: `gable` in `P.kokera` or `P.sugiBoard`, thin `box` battens along it, small stones on them | pitch about 0.35, thick 0.08 |
| castle turret and keep | `curvedRoof` and `eaveSkirt` tile | sag 0.22, upturn 0.14, sweep 0.8, `soffit: P.shikkui`, no rafters, `'shachi'` on the top roof only |
| reception hall | `curvedRoof` tile, or bark with edge 0.2 | the example above |
| Edo town house | `curvedRoof` tile, `'xuanshan'` | h 0.27 × d, mukuri 0.08, overhang 0.75, verge 0.3, no ribs, ridgeH 0.3; `eaveSkirt` over the shop front |
| farmhouse | `thatchRoof` `'yosemune'` or `'irimoya'` | h 0.6 to 0.7 × d, thick 0.6 to 0.8, overhang 0.8 |
| farmhouse after about 1960 | the same roof, same h, `cased: true` | `P.totanRed`, `P.totanBlue` or `P.totanRust` |

These are model settings that give the right look, not measurements; check the real building when
there is one.

### Gables on porches and roofs

`b.karahafu(w, d, h, colour, o)` is the undulating gable and `b.chidori(w, d, h, colour, o)` the
triangular one. `at` is the centre of the w × d plan at eave level, and the front looks along `facing`.
Both take `barge`, `gegyo`, `wall` (infill; null for open), `soffit`, `ridge`, and `edge` for bark.
`karahafu` can stand on `posts: { h, color, r, pairs }`, which go **down** from `at`: a porch of head
height 2.7 is `at: [x, 2.7, z]` with `posts: { h: 2.7 }`. On a roof, make `d` long enough for the back to
run into the slope, and set the eaves just above the eave of the roof it stands on.

```ts
b.karahafu(4.3, 3.0, 0.85, P.ibushiTile, { at: [x, 2.7, z], posts: { h: 2.7, color: timber } });
b.chidori(3.4, 2.2, 1.35, P.ibushiTile, { at: [4, y, 0], facing: '+x', barge: P.shikkui });
```

The karahafu belongs to the elite and to temples and shrines from the medieval period on, and was
restricted by rank under the Edo shogunate; public bath houses took it up much later.

### Shrine gates and castle stonework

`b.torii(w, h, colour, o)`: `w` between post centres, `h` to the top. `style`: `'shinmei'` (plain and
straight), `'myojin'` (curved lintel, default) or `'ryobu'` (with small supporting posts). `cap` and
`base` are colours: `P.black` on a `P.shuNuri` torii. `tablet` is a blank plaque.

`b.stoneBase(w, d, h, colour, o)`: `w` × `d` is the **top**, `at` the foot, so the building on it starts at
`at` + `h`. The foot stands out further by `batter` (default 0.36 × h) on each side;
`stoneBaseFoot(w, d, h, o)` returns the foot's width and depth for checking the plot. `style`:
`'nozura'` (undressed stone, the sixteenth century), `'uchikomi'` (about 1600 on, default) or
`'kirikomi'` (squared and close-fitted, from the 1620s). `only: ['+z']` is a moat or terrace wall.
`curve` sets how hollow the slope is, `moss` greens some stones.

`b.plasterWall(len, h, o)`: a wall along X with a stone footing and a coping (`cap`: `'tile'`, `'board'`,
`'thatch'` or `'none'`). `loopholes: 'mixed'` alternates slots with squares, triangles and circles;
`boards` (a colour) puts black boarding on the lower part; `namako` is a fraction of the height;
`lines` draws the white lines of a high-ranking temple's wall; `gate: { w, at, leaves }` makes a roofed
opening. `b.namako(w, h, colour, { facing })` puts the same pattern on any surface, for storehouses.

```ts
b.stoneBase(9, 8, 4.5, P.ishigaki, { moss: P.ishigakiMoss });
b.plasterWall(20, 2.1, { loopholes: 'mixed', boards: P.yakisugi });
```

### Floors, screens and curtains

`b.raisedFloor(w, d, h, colour, o)`: a board floor on posts, its top at `h`. Low, `square`, with `stones`
for a house; tall, with `guards` (rat guards) and `ladder: { side }` for a store or shrine. `postsTo`
carries the outer posts on up to the roof.

`b.veranda(w, d, depth, colour, o)`: the engawa along the sides in `only` of a w × d building, floor at
`h`; `rail` (a colour) adds a railing and `steps: [{ side, at, w, kind }]` a stone or timber steps. Set it
5 cm or so below the floor inside.

`b.lattice` has presets that set the pattern, cells and backing: `preset: 'shoji'` (paper screens; add
`lower: 0.16` for a boarded foot), `'koshi'` (the fine upright bars of a shop front) and `'mushiko'`
(the plastered slots of a low upper storey, frame in `P.shikkui`). Build sliding screens two leaves to
a bay, one 5 cm in front of the other.

`b.noren(w, h, colour, o)`: a split shop curtain with an abstract `crest` (`'ring'`, `'diamond'`, `'bars'`,
`'dot'`, `'none'`), never writing. `out: 0.5` leans the foot forward: the long sun-screen.

### Props

`stoneLantern(b, 'kasuga' | 'yukimi', at, { lit })`, `pine(b, h, at, { seed, rotY })` (a trained garden pine;
use `tree` for woods), `utilityPole(b, 'concrete' | 'timber', at, rotY, { transformer, wires, lamp })`,
`vendingMachine(b, colour, at, rotY)` (lit at night) and `keiTruck(b, colour, at, rotY, { load })`. The last
three are for the later twentieth century on (timber poles from about 1900).

### Palette

Roofs: `kayaThatch`, `kayaThatchOld`, `hiwada` (cypress bark), `kokera` (shingle), `ibushiTile`,
`ibushiTileOld`, `kawaraBlue`, `kawaraBrown`, `totanBlue`, `totanRed`, `totanRust`. Timber: `hinoki`,
`hinokiAged`, `sugiBoard`, `yakisugi` (charred), `keyaki`, `bengara` (red ochre stain), `shuNuri`
(vermilion). Walls: `shikkui`, `shikkuiAged`, `kuroShikkui`, `tsuchikabe`, `jurakuWall`, `namako`.
Stone and ground: `ishigaki`, `ishigakiMoss`, `fukiishi`, `haniwa`, `moss`, `rakedGravel`, `paddyGreen`,
`paddyStubble`. Interiors and cloth: `tatami`, `shojiPaper`, `norenIndigo`, `norenBrown`. Modern:
`giyofuWhite`, `giyofuBlue`, `mortarGrey`, `danchiCream`, `tileBrownMansion`, `sidingBeige`,
`sidingGrey`, `vendingRed`, `shinkansenWhite`, `shinkansenBlue`.

### Triangle costs

| use | triangles |
|---|---|
| `curvedRoof` hip-and-gable 12 × 8 m, `'oni'` only | about 740 |
| the same with soffit, bargeboards and noshi ridge / and rafters at 0.6 / and gable lattice | 1,130 / 1,860 / 2,160 |
| the same again with ribs at 0.6 | 3,630 |
| bark hip-and-gable 8 × 7 m with soffit / nagare shrine roof with rafters at 0.4 | 1,390 / 1,890 |
| town house gable 7.4 × 9 m, plain / with soffit and rafters | 650 / 1,030 |
| `thatchRoof` hipped / gabled / smoke gables / tent / cased | 330 / 230 / 450 to 500 / 340 / 230 |
| `karahafu` / with posts; `chidori` / with lattice | 370 / 500; 240 / 300 |
| `torii` shinmei / myojin / ryobu | 80 / 470 / 590 |
| `stoneBase` 9 × 8 × 4.5 m nozura / uchikomi / kirikomi; a moat wall 20 × 3 m | 520 / 820 / 980; 200 |
| `plasterWall` 20 m plain / with loopholes and boards; 12 m with a gate | 50 / 440; 500 |
| `namako` on both faces of a 6 m wall | about 320 |
| `veranda` on three sides of 12 × 8 m / with rail | 450 / 770 |
| `raisedFloor` 12 × 8 m on low posts / granary with guards and ladder | 770 / 660 |
| `lattice` shoji leaf / koshi 2.4 m / mushiko 1.5 m; `noren` | 125 / 195 / 90; 55 |
| `stoneLantern`; `pine`; `utilityPole` timber / concrete with everything; `vendingMachine`; `keiTruck` | 155 to 190; under 150; 110 / 480; 170; 240 |

Ribs and rafters are the expensive part. Give a building one of them, or space them at 0.8 to 1.0, unless
it is the main thing in view. The exemplar, with rafters and fourteen paper screens, is 7,460.

### Pitfalls

- Without `drop`, an eave carried 1.5 m or more past the wall follows the slope down and hides the
  screens. Set `drop` to about 0.3 × `overhang`.
- `upturn` 0.2 with `sweep` 0.4 already looks Chinese. Spread the lift (`sweep: 1`) before raising it.
- `P.keyaki` looks orange in the sun on a bargeboard; `P.hinokiAged` and `P.sugiBoard` are quieter.
- A stone base's plan is its top. The foot of a 5 m base is 3.6 m wider overall: check the plot.
- White lattice on a white wall (`gableGrid` or `'mushiko'` in shade) nearly vanishes at a distance: that is
  right for a castle, but do not spend triangles on many.
- `torii`, lanterns and poles do not block a walker by themselves, but a building's default collider is its
  bounding box. A precinct needs `b.collider` round the hall or `b.noCollide()`.
- `rafters` without `soffit` does nothing, and `front` works only on `'xuanshan'`.
- Never write characters, real crests or brand names on a noren, tablet or machine.

## Indian domes, towers and details

Indian pieces live in `packages/kit/src/indian.ts` (methods of `b`) and
`packages/kit/src/indian-props.ts` (functions that take `b`, like `tree`). Read the exemplar
`packages/region-india/src/extras/sandstone-pavilion.ts` first, then the test pieces in
`packages/region-india/src/extras/kit-demo.ts` (`dome-forms-demo`, `stupa-demo`, `temple-demo`,
`mosque-demo`, `ghat-demo`, `street-demo`), which use every method here.

Settle first **how the building spans an opening**. Posts, brackets and flat stone beams are the older
way, and temples, houses and pavilions kept it; true arches and domes arrive with the Delhi Sultanate,
from about 1200. A round arch on a temple of 900 is wrong however good it looks. Bays of stone
beams are 2 to 3 m wide.

### Domes

`b.indoDome(r, colour, o)`: `at` is the foot of the drum (or of the dome, if it has none). `profile`:

- `'hemisphere'`: stupas and the plainest early domes.
- `'shallow'`: a low saucer, for the roofs of Sultanate mosques.
- `'pointed'` (default): Sultanate and Lodi tombs, Akbar's time.
- `'bulb'`: from about 1630. `swell` is how far it goes out beyond the drum: 0.08 to 0.14 under Shah
  Jahan, 0.2 to 0.28 in the 1700s and after. Past 0.3 it turns into a cartoon.

`rise` changes the height (a multiple of r). `drum` is a height or `{ h, sides: 8, r, color }`; `band` and
`band2` put a tile band round it; `ribs: 20` makes the gadrooned dome of the 1700s; `lotus` is the collar
of petals under the finial. `finial`: `'kalash'` (pots, default), `'lotus-spike'` (the taller Mughal
one), `'crescent'` (**modern mosques only**), `'harmika'` (the railed box and parasols of a stupa;
`parasols: 1` on the earliest) or `'none'`. `indoDomeHeight(r, o, true)` gives the full height.

```ts
b.indoDome(3.2, P.limewashOld, { at: [0, 6, 0], drum: { h: 1.5, sides: 8 }, band: P.glazeBlue, lotus: P.sikriRed });
b.indoDome(2.9, P.makrana, { at: [0, 6, 0], profile: 'bulb', swell: 0.12, drum: { h: 2 }, finial: 'lotus-spike' });
```

### Temple towers

`b.shikhara(w, h, colour, o)`: `w` is the width of the plan, h the height to the foot of the pot (about
2 × w; the pot adds roughly 0.15 w). The default form `'latina'` is the curved Nagara spire: faces that
stand nearly upright and turn in fast near the top, a flat ribbed cushion (amalaka) on a neck, and a
pot. `ratha: 2` gives the faces two offsets, `wall: 3` carries the same plan down as the walls of the
sanctum (h then counts from the top of the wall), `antefix` is the arched gable over the porch, and
`shekhari: 1` or `2` adds leaning half-spires. `smooth: true` is the twentieth-century version.
`form: 'phamsana'` is the stepped pyramid over a porch or hall (`d` if it is not square).

`b.bracketPillar(w, h, colour, o)` stands one pillar, or one at every crossing of `xs` and `zs`. `section`:
`'square'`, `'octagon'`, `'mixed'` (square, eight-sided, round: temples) or `'baluster'` (Shah Jahan).
`arms` and `reach` set the bracket capital; `low: true` is the cheap form for the inside of a hall.

```ts
b.shikhara(4.6, 9.2, P.buffSandstone, { ratha: 2, wall: { h: 3.4 }, antefix: true });
b.bracketPillar(0.36, 2.75, P.buffSandstone, { xs: [-1.5, 1.5], zs: [4, 6.5], section: 'mixed' });
b.shikhara(4.1, 2.7, P.buffSandstone, { form: 'phamsana', d: 3.9, at: [0, 3.1, 5.2] });
templeFlag(b, 3.2, [0.35, 11, 0]);
```

A Gupta temple needs no tower: a plain square cell, a flat slab, and four pillars in front.

### Arches and portals

`b.archway(w, h, colour, o)` is a slab of wall with one opening, `b.arcade(len, h, n, colour, o)` one with
n. `shape`: `'corbel'`, `'pointed'`, `'ogee'`, `'four-centred'` (default), `'cusped'`, `'round'`, `'segmental'`
or `'flat'`. `open` and `openH` set the opening, `t` the thickness, `sill` raises it into a window.
`frame`, `spandrel`, `surround` and `boss` dress the face. `blind` fills the arch part-way back, `back`
puts a sheet behind it. `piers` for an arcade: `'plain'`, `'column'`, `'coupled'`, `'baluster'`,
`'coupled-baluster'` or `'round'`.

`b.pishtaq(w, h, d, colour, o)` is the tall framed portal: a niche with a half-dome (`recessForm: 'flat'`
for a plain one), its own doorway and window, `band` with abstract `bandMarks` for an inscription
(**never real letters**), corner `shafts`, `kangura`, `kiosks`. `door: { through: true }` makes a gate.

```ts
b.arcade(12, 3.6, 4, P.makrana, { shape: 'cusped', piers: 'baluster', frame: true, spandrel: P.makranaAged });
b.pishtaq(6.4, 8.4, 3, P.sikriRed, { band: P.makrana, bandMarks: P.slate, shafts: true, kangura: true });
```

### Kiosks, eaves, balconies and curved roofs

`b.chhatri(w, h, colour, o)`: a domed kiosk w across, h to the foot of its finial (about 1.6 × w).
`sides` 4, 6 or 8; any dome `profile`; `roof: 'bangla'` or `'pyramid'`; `arches: 'cusped'` for a cenotaph. Below
2.4 m wide it is drawn simply; `detailed` overrides that.

`b.chhajja(len, depth, colour, o)`: the sloping stone eave. `at` is the line where it meets the wall, and
the brackets hang below. Give `d` to wrap it round a box, and `only` for some of the sides.
`bracketForm: 'strut'` is the slanting brace; `concrete: true` the flat slab over a modern window.

`b.jharokha(w, h, colour, o)`: a balcony window; `at` is the middle of its floor, on the wall. `roof`:
`'bangla'` (default), `'dome'` or `'flat'`. `jali` fills the openings with screens.

`b.banglaRoof(w, d, h, colour, o)`: the roof with drooping eaves and a bowed ridge, w along the ridge;
`at` is a level wall top and the method fills in the wall under the curve. `form: 'do-chala'` has two
slopes. From Bengal; at Agra and Delhi from about 1630.

```ts
b.chhatri(1.5, 2.45, P.sikriRed, { domeColor: P.chunam });
b.chhajja(12.5, 1.35, P.sikriRed, { at: [0, 5.2, 0], d: 7.7, spacing: 1.2, bracketH: 0.4 });
b.jharokha(2.5, 2.3, P.buffSandstone, { at: [0, 4, 3] });
```

### Minarets

`b.minaret(r, h, colour, o)`, r at the foot, h without the finial. `form`: `'tapered'` (the great fluted
tower of the first sultans, with bracketed balconies), `'turret'` (the solid tapering buttress at the
corner of a Tughluq mosque), `'mughal'` (default: slender, a kiosk on top; `bands` for two colours) or
`'modern'` (thin concrete, a small bulb and crescent, `speakers`).

### Screens, railings and merlons

`b.jali(w, h, colour, o)`: `pattern` `'star'`, `'hex'`, `'diagonal'` or `'brick'` (the open brickwork of concrete
houses). `backing: null` lets you see through; the default is a dark sheet that may light up at night.
Cells grow with the screen, so a big one costs the same as a small one; set `cell` to keep them fine.

`b.vedika(len, h, colour, o)`: the stupa railing; `radius` bends it into a ring with `gaps` at given angles.
`b.torana(w, h, colour, o)`: the gateway, `w` between post centres; `timber: true` for the earlier wooden one.

`b.kangura(len, h, colour, o)`: a row of merlons, `form` `'pointed'`, `'rounded'` or `'stepped'`. `d` runs it round a
roof, `radius` round a bastion.

```ts
b.vedika(0, 2, P.mathuraSpotted, { radius: 10.6, gaps: [0, Math.PI / 2, Math.PI, 1.5 * Math.PI], gapW: 2.5 });
b.torana(2.85, 6.4, P.mathuraSpotted, { at: [0, 0, 11.6] });
```

### Steps, tanks and stepwells

`b.ghatSteps(w, drop, o)`: a flight going down towards `facing` from `at`, the middle of its top edge.
`ghatRun(drop, o)` gives how far out it reaches. Every tread is walkable. The three cases:

- **On the river bank.** The ground already falls away: set `at` at the top of the bank and `drop` to pass
  below the water (level −1.2, so 2 to 3). No `dig` is needed if the bank is lower than the steps all
  the way; add `dig: true` where the steps are cut into it. `sheet` draws water only for a gallery piece
  with no river. `burj: true` puts a bastion at each end, or give their places: `burj: [-7, 7]`.
- **A tank.** `b.tank(w, d, depth, o)` does everything: the cut, a paved margin, the steps on `sides`, plain
  walls on the others, water, `burjR` for corner bastions. The paving reaches `margin` (2 m) beyond
  w × d on every side, and this must fit the plot. A tank on a raised platform is not dug: make it
  from four low walls and a thin box of `P.water`.
- **A stepwell.** `ghatSteps` with a steep step, `walls` and `dig: true`; then build the well beyond the foot
  (`z` from `ghatRun`), its own side and end walls going down to −drop, and give `sheet` its length.

```ts
b.ghatSteps(20, 2.6, { burj: true, every: 6, landing: 1.8 });
b.tank(13, 13, 3.2, { burjR: 1.5, water: 2 });
b.ghatSteps(3.6, 5.6, { riser: 0.22, tread: 0.3, walls: { t: 0.7, h: 0.7 }, dig: true, sheet: 4.4, water: 4.9 });
```

The ground is a coarse grid and can only slope, so a cut is never a clean edge. The methods start the
slope behind the masonry and pave over it. If you call `b.dig` yourself, do the same.

### Fort walls

There is no method for a fort; three pieces make one. The wall is `stoneBase` in squared stone with a
slight batter, the bastions are tapering cylinders, and `kangura` runs along both:

```ts
const L = 30, H = 8, r = 3.2;
b.stoneBase(L, 4, H, P.sikriRed, { style: 'kirikomi', batter: 0.12, stone: 1.6, only: ['+z', '-z'] });
b.kangura(L, 1.5, P.sikriRed, { at: [0, H, 1.75], t: 0.5 });
b.box(L, 0.25, 0.2, tint(P.sikriRed, 0.05), { at: [0, H - 0.55, 2.05] }); // string course
for (const x of [-L / 2, 0, L / 2]) {
  b.cyl(r * 1.18, H + 0.6, P.sikriRed, { at: [x, 0, 2], rTop: r, segs: 20 });
  b.kangura(0, 1.5, P.sikriRed, { at: [x, H + 0.6, 2], radius: r });
}
```

For rubble and plaster use a plain box in place of `stoneBase`: the drawn stones are most of the cost.

### Settings by period and type

| | methods | settings |
|---|---|---|
| Mauryan to Kushan stupa | `indoDome`, `vedika`, `torana`, `ashokanPillar` | `'hemisphere'`, low wide drum, `'harmika'`; railing in timber first, then stone; brick mostly plastered |
| Gupta temple | boxes, `bracketPillar` `'mixed'` | flat roof, 4 to 5 m cell, porch of four pillars; no arch |
| Pratihara temple | `shikhara` `'latina'`, `'phamsana'` porch | h 1.8 to 2.2 × w, `ratha: 1` or `2`, `antefix`; everything in stone, no gilding |
| first mosques | `bracketPillar` `'mixed'`, `archway` | reused temple pillars, two short ones end to end; screen of `'corbel'` arches cut to an `'ogee'` outline |
| Tughluq | `archway`, `indoDome` `'shallow'`, `minaret` `'turret'` | battered rubble, thick plaster, plain; little colour |
| Lodi | `indoDome` `'pointed'`, `chhatri` | eight-sided drum, tile `band`, `kangura`, lotus in red stone; `'ogee'` or `'pointed'` arches |
| Akbar | `bracketPillar`, `chhajja`, `chhatri`, `pishtaq` | red stone, `'four-centred'`; brackets and arches together |
| Shah Jahan | `arcade` `'cusped'` `'baluster'`, `indoDome` `'bulb'`, `banglaRoof` | white marble, or red with white `bands`; swell 0.08 to 0.14 |
| 1700s | `jharokha`, `indoDome` with `ribs`, `banglaRoof` | small brick and stucco (`P.lakhauri`, `P.chunam`), swell 0.2 to 0.28, `'cusped'` everywhere |
| colonial classical | the European methods, `arcade` `'round'` | lime-washed, `P.pwdYellow`, deep verandas, flat roofs |
| Indo-Saracenic | `arcade` `'cusped'` or `'ogee'`, `chhatri`, `chhajja` | brick with stone trim, on a European plan and with regular floors |
| concrete, 1950s to 1980s | `chhajja` with `concrete`, `jali` `'brick'` | `P.rccGrey`, distemper colours; `roofTank` only from about 1985 |
| today | `shikhara` `smooth`, `minaret` `'modern'` | `P.mirrorGlass`, `P.acpSilver`, hoardings without writing |

These are model settings that give the right look, not measurements; check the real building when
there is one.

### Props

`banyan(b, h, at, { platform: 'round' | 'square' })`, `neem(b, h, at)`, `datePalm(b, h, at)`, `cow(b, at, rotY, { lying })`,
`bullockCart(b, at, rotY, { load, team })`, `tonga(b, at, rotY)`, `cycleRickshaw(b, at, rotY)` (from about 1940),
`autoRickshaw(b, at, rotY, { color, top })` (from about 1960; green below for gas after about 2000),
`roofTank(b, at, { r, stand })` (from about 1985), `handPump(b, at, rotY)` (the deep-bore type from about 1978),
`charpoy(b, at, rotY, { up })`, `templeFlag(b, h, at)`, `ashokanPillar(b, h, at, { beast })` and
`kosMinar(b, at)`. Vehicles, animals and carts face local +Z.

### Palette

Stone: `P.sikriRed`, `sikriRedDark`, `mathuraSpotted`, `buffSandstone`, `dholpurBeige`, `makrana` (white marble),
`makranaAged`, `kotaStone`, `ghatStone`. Plaster and earth: `chunam` (fine lime), `limewash`, `limewashOld`, `mudWall`,
`gobarPlaster` (mud and dung), `dungFloor`. Brick and tile: `kushanBrick`, `lakhauri` (the small Mughal brick),
`rajBrick`, `khaprail`, `glazeBlue`, `glazeTileGreen`, `glazeTileYellow` (`glazeGreen` and `glazeYellow` are the Chinese
roof glazes). Paint: `pwdYellow`, `distemperPink`, `distemperGreen`, `distemperBlue`, `islamicGreen`, `saffron`, `sindoor`,
`marigold`, `kalashGold`. Modern: `rccGrey`, `cementPatch`, `terrazzo`, `claddingRed`, `giSheet`, `giSheetRust`, `sintexBlack`,
`tarpBlue`, `acpSilver`, `mirrorGlass`, `hoardingRed`, `hoardingYellow`. Land: `riverSand`, `mustardField`, `wheatGreen`,
`wheatRipe`, `algaeGreen`.

### Triangle costs

| piece | triangles |
|---|---|
| `indoDome` kiosk size / r 1.5 / r 3 / r 5 | about 90 / 500 / 950 / 1,500 |
| the same, r 2.6 with 20 ribs / stupa with harmika | 2,550 / 1,400 |
| `shikhara` latina / `ratha: 2` with walls / with `shekhari` 1 / 2 | 1,900 / 4,500 / 7,900 / 10,900 |
| `shikhara` 1.2 m wide / `smooth` with walls / `'phamsana'` | 1,000 / 2,000 / 430 |
| `archway` plain / framed; `arcade` of 5, plain / cusped and coupled | 100 / 190; 430 / 1,800 |
| `pishtaq` plain / with everything | 540 / 1,800 |
| `chhatri` 4 sides / 8 sides / detailed, 3 m | 255 / 355 / 1,550 to 1,800 |
| `chhajja` 10 m / round a 12 × 8 m box / concrete | 250 / 1,060 / 10 |
| `jharokha`; `banglaRoof` 5 m | 1,340; 800 |
| `minaret` tapered / turret / mughal / with bands / modern | 1,670 / 370 / 980 / 1,370 / 670 |
| `jali` star / hex / diagonal / brick, 2 × 8 m | 270 / 330 / 90 / 490 |
| `vedika` 10 m / ring of r 10; `torana` stone / timber | 370 / 1,600; 1,090 / 110 |
| `kangura` 10 m at h 0.6 / 1.2 | 330 / 270 |
| `ghatSteps` 20 m / `tank` 12 m | 270 / 500 |
| the fort wall above, 30 m with three bastions | 3,100 |
| `bracketPillar` / `low` / baluster | 150 / 65 / 270 |
| `banyan`, `neem`, `datePalm`, `cow` | 1,000, 180, 200, 105 |
| `bullockCart`, `tonga`, `cycleRickshaw`, `autoRickshaw` | 650, 470, 330, 390 |

A rich building passes 6,000 quickly. Save in this order: `ratha: 1` on a spire,
no `shekhari`, `segs` on a dome, `spacing` on merlons and brackets, `low` pillars, a plain chhatri in place of a detailed one.

### Pitfalls

- The recess of a `pishtaq` is real. Set the portal far enough forward that its back clears the wall,
  roof and merlons of the hall behind, or they show inside the niche.
- `P.windowDark` behind an arch glows as one big sheet on some nights. For an open hall give `back` a dark
  tint of the wall, or leave it out; keep window colours for real windows.
- Brackets under a `chhajja` need something behind them. Between pillars there is only the beam: make
  `bracketH` no taller than it.
- `kangura` with `d` measures to the outer face, like the wall it stands on; without `d` it is centred on its line.
- `jali` with `backing: null` is made of flat bars: good from the front, thin at a slant. `deep: true` cures it at
  about three times the cost.
- `shikhara` with `shekhari` is 1.4 × w across, walls and all. Leave room on the platform.
- Do not put gilt on early finials: they were stone. Gilding suits Mughal and later work.
- No figures of deities and no writing, on temples, mosques or shop signs: a niche, a colour or a plain
  panel stands for them.

## Egyptian and Cairene building

The kit's fifth set of additions, for a town in Upper Egypt from about 3500 BC to today. The methods are
in `packages/kit/src/egyptian.ts`, the props in `egyptian-props.ts`. The Cairene minarets, domes, portals
and merlons are options of the Indian methods. Read the exemplar
`packages/region-egypt/src/extras/birth-house.ts` first, then look at the pieces in `kit-demo.ts` beside it
(`column-forms-demo`, `pylon-demo`, `tomb-forms-demo`, `mud-brick-demo`, `cairene-demo`, `river-demo`, `street-demo`).

Settle first who the building is for. For three thousand years stone was for the gods and the dead, and the living,
kings included, had river mud. A private house in stone is a fault. So is an arch in stone,
a fired brick or lime mortar before the Romans.

### Battered walls and the hollow cornice

`b.batterWall(w, h, d, colour, o)` is the body of a tower, shrine, mastaba or gate. w and d are measured at the
**foot**, and h **leaves out** the cornice, which stands on top. `batter` is the lean, in metres per
metre: one figure, or `{ front, back, side }` (a temple wall leans outside and is upright inside).
Use 0.08 to 0.12 for stone temples, 0.03 to 0.05 for mud houses, 0.15 to 0.2 for mastabas.

- `torus: true` runs the roll down the corners and along the top. `cavetto: true` or a height adds the hollow
  cornice, with `leaves` as a list of colours to paint it and `cavettoOnly` for some sides only.
- `door: { w, h, x, color, reveal, frame, cavetto, disc, through }` cuts a real opening, with raised jambs
  and its own small cornice. `through` makes it a gate.
- `panels: [{ side, at: [x, y], w, h, color, grid }]` is relief as flat colour. `bands` run round the block.
  `courses` draws the masonry joints. `top` rounds the upper edge, for a brick mastaba.

`batterTop(w, h, d, o)` returns `{ w, d, y }`: the size of the top and its height with the cornice. Use it to
set anything on the wall.

`b.cavetto(len, h, colour, o)` is the cornice alone, roll and all. Straight, `at` is the foot of the cornice on the
wall face. With `d` it goes round a box len × d, and `at` is the centre of the wall top. `disc: { w }` is the
winged disc, as a lozenge and a spot. `lid: false` leaves the middle open and gives an inner face, for a
cornice that stands round a flat roof like a parapet.

```ts
const wall = { batter: 0.09, torus: true, cavetto: 0.8, leaves: [P.egyptianBlue, P.silsilaSandstone, P.reliefRed, P.silsilaSandstone] };
b.batterWall(6.2, 7, 10.4, P.silsilaSandstone, { ...wall, door: { w: 1.3, h: 2.9, color: P.cedarMast, disc: true } });
const top = batterTop(6.2, 7, 10.4, wall);
b.cavetto(10.6, 0.95, P.silsilaSandstone, { at: [0, 7.3, 0], d: 16, lid: false });
```

### Pylons, obelisks and statues

`b.pylon(w, h, d, colour, o)`: two leaning towers and a lower gate between them. Here h is the height **in all**.
`masts` (0, 2, 4 or 8) stands flagstaffs in grooves, higher than the towers (`mastH`), with `pennants`. `relief` is a list of
colours for flat panels between them. `gate: { w, h, color, leaf, disc }`. `torus: false` and no masts make the little
pylon of a tomb chapel; `parapet` a fortified gate. `collide: true` makes the towers solid and leaves the gate free.

`b.obelisk(h, colour, { tip, marks, plinthColor })` is h high with its plinth. `marks` is a column of plain strokes, never
writing. The props `sphinx(b, len, at, rotY, { head: 'cloth' | 'ram', band })` and
`colossus(b, h, at, rotY, { pose: 'seated' | 'standing' })` are blocks without faces, and should stay so.

```ts
b.pylon(20, 10, 4, P.silsilaSandstone, { masts: 4, leaves, relief: [P.reliefYellow, P.reliefRed], gate: { disc: true } });
b.sym((s) => sphinx(b, 3.4, [s * 2.6, 0, 7], 0));
```

### Columns and screen walls

`b.egyptColumn(r, h, colour, o)`: h runs from the floor to the underside of the beam, with base and abacus. `xs` and `zs`
repeat it as in `b.pillars`, `only: 'perimeter'` keeps the edge. `form`:

| form | what it is | when |
|---|---|---|
| `'square'` | a plain pier | Old Kingdom on; courts of Ramesside temples |
| `'polygonal'` | `sides` 8 or 16 | rock tombs of the Middle Kingdom; early New Kingdom |
| `'lotus'` | a closed bud on a bundled shaft | Old and Middle Kingdom, tombs |
| `'palm'` | nine or so fronds curling out | Old Kingdom on, and again under the Ptolemies |
| `'papyrus-bud'` (default) | a closed bud, broad below the neck | the usual temple column, New Kingdom above all |
| `'papyrus-open'` | a wide bell | the middle aisle of a columned hall |
| `'tent-pole'` | a bell upside down | rare: one hall of Thutmose III at Karnak |
| `'hathor'` | a square block over a flared band | Middle Kingdom to Roman; her face is left out |
| `'composite'` | mixed plants in tiers, five of them | Late Period, and the rule under Ptolemies and Romans |

`capColor`, `capColor2`, `bands` (the ties under the capital), `shaftBand` and `abacusColor` are the paint. `variety` picks one of
the five composite capitals. In a grid it counts on, so to have pairs across the axis place the columns yourself with `b.sym`.
`low: true` serves the back rows of a hall.

`b.screenWall(len, h, colour, o)`: the half-height wall between the columns of a Ptolemaic or Roman front. Give the
column centres as `xs`, and `gap` a little under the shaft's radius. `door: true` puts a doorway with a broken lintel in the
middle bay, `doorH` high. The blocks along the top stand for the row of cobras.

```ts
b.egyptColumn(0.46, 5.4, stone, { xs: [-1.6, 1.6], form: 'composite', variety: 2, capColor: P.reliefGreen });
b.screenWall(0, 2.5, stone, { xs: [-4.8, -1.6, 1.6, 4.8], gap: 0.39, door: true, panel: [P.egyptianBlue, stone] });
```

### Tombs and pyramids

`b.egyptPyramid(w, h, colour, o)`: `form: 'stepped'` with `steps`, or `'smooth'` with a `capstone` colour and a `niche`. `ruin` from 0 to 1 robs it.
(`b.pyramid` is the plain pyramid roof of the older kit, and has no such options.) A royal pyramid is about 0.64 as high
as it is wide; the brick ones over New Kingdom chapels are as high as wide or more.

`b.nicheWall(len, h, colour, o)`: the brick wall of tall recesses, straight or round a block with `d`. `pitch` is the
distance between niches, `niche: 'simple'` halves the cost, `paint` colours the recesses. For the first dynasties, and for
the later false doors that copy it.

```ts
b.nicheWall(17, 3.8, P.mudPlasterNile, { d: 8.5, paint: [P.reliefRed, P.reliefYellow] });
b.egyptPyramid(10, 6.6, P.thebanLimestone, { form: 'stepped', steps: 3 });
```

A rock tomb has no method. Make the cliff from three `batterWall` blocks, two at the sides and one over the opening,
all with the same front lean, and put two `'polygonal'` columns and a dark door inside.

### Mud brick

- `b.wavyWall(len, h, thick, colour, o)`: a temple's enclosure wall, in sections whose courses sag and swell in turn.
  `gate: { at, w, h, stone }` stands a stone gate in it; without `stone` it leaves a gap. `ruin`, `low`, `collide`.
- `b.brickVault(w, len, h, colour, o)`: a barrel along Z (`axis: 'x'` turns it), w over all and h over its `walls`.
  `profile` `'parabolic'` (the leaning-ring vault built without centring, default), `'round'` or `'pointed'`. `n` sets several side by
  side, `front` and `back` are `'open'`, `'wall'`, `'door'` or `'window'`, `rings` shows some of the rings.
- `b.mudDome(w, h, colour, o)`: a cube with its dome. `zone` is how the square turns round: `'octagon'`, `'horns'` (the Fatimid tombs of
  Aswan), `'stepped'` or `'none'`. `opening` `{ sides, shape, w, h, through }`. `mudDomeHeight(w, h, o)` gives the full height.
- `b.mudRoof(w, d, colour, o)`: the flat roof of palm logs and mud with its parapet; `at` is the wall top.
- `b.malqaf(w, h, colour, { facing, kind })`: a wind catcher, `'scoop'` or the low `'vent'` of a New Kingdom house. Its mouth goes to the
  **north** of the plot, where the wind comes from.
- `b.silo(r, h, colour, { form: 'beehive' | 'bin' })`, `b.pigeonTower(r, h, colour, { form, cluster, top, bands })`.

```ts
b.brickVault(3.4, 10, 3.4, P.mudBrickEgypt, { n: 4, walls: 1.1, rings: 6, front: { kind: 'door', w: 0.9, h: 1.9 } });
b.batterWall(7, 9.5, 7, P.mudPlasterNile, { batter: 0.035, door: { w: 1, h: 2.1, frame: P.thebanLimestone } });
b.mudRoof(6.3, 6.3, P.mudPlasterNile, { at: [0, 9.5, 0], parapet: 0.6 });
```

### Cairene masonry, domes and minarets

- `b.ablaq(w, h, colourA, colourB, o)`: striped courses, `course` high (0.42 by default; under 0.3 it shimmers from the air). `d` stripes a whole box.
  `open: { w, h, shape }` leaves an opening with striped stones round it.
- `b.archway` and `b.arcade` take the shapes `'keel'` (Fatimid), `'stilted'` and `'trefoil'`, and `surround2` as the second colour of
  striped voussoirs.
- `b.pishtaq` with `recessForm: 'stalactite'` or `'trefoil'` is a Mamluk portal, square and shallow, with `tiers`, `hood`,
  `benches`, and the `stripes` colour every other `course`.
- `b.kangura` has the forms `'trefoil'` (Mamluk lily cresting) and `'rounded-egyptian'`.
- `b.indoDome` with `carve: 'chevron'` or `'spiral'` is a carved stone dome (`carve2` for a second colour); `profile: 'pointed'`, `rise` about 1.4 on a drum. For the corner
  pieces stack two or three eight-sided `b.cyl` of falling radius under the drum.
- `b.minaret(r, h, colour, { form })`: `'fatimid'` (square base, tapering round shaft, domed lantern: the minaret of
  Upper Egypt), `'mamluk'` (square, eight-sided and round stages, stone balconies, an open pavilion and a bulb) and
  `'ottoman'` (the pencil, which is rare in the Said). Here r is **half the width of the square base**. `baseColor`, `baseH`
  and `stripes` are for these three.
- `b.mashrabiya(w, h, d, colour, o)`: a bay of turned wood standing d out from the wall, on brackets; `at` is the middle of
  its floor on the wall. `d` 0 is a flat screen. `pattern` `'bobbin'` or `'diagonal'`, `jar: true` for the cooling niche.

```ts
b.minaret(2.1, 27, P.cairoLimestone, { form: 'mamluk', stripes: P.ablaqRed, bands: P.ablaqCream });
b.pishtaq(5.4, 10.4, 2.4, P.cairoLimestone, { recessForm: 'stalactite', open: 2.9, openH: 8, recess: 1.3, stripes: P.ablaqRed, benches: P.marble });
b.kangura(5.4, 0.95, P.cairoLimestone, { at: [0, 10.4, 0], d: 2.4, form: 'trefoil' });
b.mashrabiya(2.6, 2.7, 1, P.mashrabiyaWood, { at: [-2, 4.2, 3.2], jar: true });
```

**A sabil-kuttab** (public fountain with a schoolroom above) has no method, since it is a corner made of pieces the kit has:

1. an `ablaq` cube, 4 to 6 m wide, on the corner of a larger building or alone;
2. on each street side an `archway` applied to the face, with a dark `back`, a bronze `b.lattice` in front of it and a marble step;
3. over a string course a loggia of thin columns: `b.arcade` with `piers: 'round'` on the same two sides, plain walls on
   the others, and a low screen between the columns;
4. a wide wooden `b.chhajja` under a flat roof.

`cairene-demo` has one built this way.

### Pieces from other traditions

| piece | use here | settings |
|---|---|---|
| `b.indoDome` | domes of mosques and shrines | `'hemisphere'` or `'pointed'`; plaster or `carve`; never `'bulb'` with a swell |
| `b.archway`, `b.arcade` | every arch from the Romans on | `'round'` Roman and Coptic, `'keel'` Fatimid, `'pointed'` Mamluk, `'segmental'` 1800s |
| `b.jali` | stucco window grilles | `'star'`, `'hex'`; `P.stuccoIvory` |
| `b.lattice` | iron and bronze grilles, balcony rails | `'grid'`, `'bars'`, `backing: null` |
| `b.chhajja` | timber eaves of a fountain or house | no `concrete`; `P.mashrabiyaWood` |
| `b.stoneBase` | quays and Roman fort walls | low `batter`, squared stone |
| `b.ghatSteps`, `b.tank` | river stairs, a temple's sacred lake | plain walls; steps on one side or at the corners |
| `b.thatchRoof` | reed huts of the first villages | reed colours, low |
| `b.terrace` | temple and house platforms | plain, not the moulded Sumeru base |
| the European classical orders | Roman, Greek-built and khedivial fronts | plastered, flat roofs |

### Settings by period and type

| | methods | settings |
|---|---|---|
| Naqada village | low boxes and cylinders, `thatchRoof` | `P.wattle`, `P.reedMat`, `P.nileMud`; low, rounded, no fired anything |
| Early Dynastic tomb or palace | `nicheWall` | compound niches, `paint` in red and yellow, matting colours |
| Old Kingdom mastaba | `batterWall` with `top` | batter 0.15 to 0.2, fine limestone or plastered brick, two false doors on the east |
| provincial step pyramid | `egyptPyramid` `'stepped'` | three steps, about 18 m wide in life, rough local stone |
| Middle Kingdom portico | `egyptColumn` `'polygonal'`, `batterWall` | rock or limestone, 8 or 16 sides, little colour |
| New Kingdom temple | `pylon`, `egyptColumn` `'papyrus-bud'`, `obelisk` | batter 0.1, `masts` 2 to 8, court, columned hall, all flat-roofed and painted |
| New Kingdom house | `batterWall`, `mudRoof`, `malqaf` `'vent'` | limewashed mud brick, raised middle room, stone only for the door frame |
| New Kingdom tomb chapel | small `pylon`, `egyptPyramid` `'smooth'` | limewash, `torus: false`, steep pyramid with a `niche` |
| Late Period | `wavyWall`, tower houses in `batterWall` | wall 7 to 12 m thick in life; houses of three storeys on small plots |
| Ptolemaic and Roman temple | `screenWall`, `egyptColumn` `'composite'`, `batterWall` | tall abacus, five capitals, colour in flat bands |
| Roman fort, bath | `stoneBase`, `brickVault` `'round'`, `mudDome` | `P.romanBrickEgypt`, now with lime mortar and real arches |
| basilica, domed church | `arcade` `'round'`, `mudDome` | reused columns, high small windows, blank outside; `zone: 'octagon'` |
| first mosque | `arcade`, `mudRoof` | mud brick, palm-trunk or reused columns round a court, no tower or a stump of one |
| Fatimid | `minaret` `'fatimid'`, `mudDome` `'horns'`, `archway` `'keel'` | mud and fired brick, plaster, stars and keels |
| Mamluk | `pishtaq` `'stalactite'`, `ablaq`, `minaret` `'mamluk'`, `indoDome` `carve` | stone; stripes on front, portal and base only |
| Ottoman | `mashrabiya`, `minaret` `'ottoman'` or a local one | stone below, plaster above, bays on corbels |
| 1800s plastered range | European windows, shutters, a timber balcony | `P.khedivalOchre`, `P.stuccoIvory`, `P.shutterGreenNile` |
| early 1900s | verandas; `arcade` `'keel'` or `'stilted'` on a European plan | plastered, `ablaq` painted on, regular floors |
| today | boxes for a concrete frame | `P.concreteRaw`, `P.redBrickInfill`, only the front rendered, bars left standing on the roof |

These are model settings that give the right look, not measurements; check the real building when there is one.

### Props

- **Boats.** `nileBoat(b, kind, at, rotY, o)`: `at` is on the water surface, bow to local +Z. `'papyrus'` (5 m, any century to the
  Romans), `'wooden'` (13 m, Pharaonic, square sail), `'lateen'` (a 9 m felucca, from the early Middle Ages; the cargo gyassa is
  `{ len: 18, masts: 2 }`), `'dahabiya'` (26 m, 1800s), `'steamer'` (42 m, from about 1870), `'cruise'` (70 m, from the 1970s). `sail: false`
  furls or strikes the sail, `load` is a cargo colour.
- **Water.** `shaduf(b, at, rotY)` from the New Kingdom. `saqiya(b, at, rotY, { iron, ox })` from the Ptolemies; `iron: true` for about 1900 on.
  `waterJars(b, at, rotY, { kind: 'zir' | 'ballas', n, roof })`: the stand of big jars by the road, or a stack of carrying jars.
- **Animals.** `donkey(b, at, rotY, { panniers })` always; `camel(b, at, rotY, { kneeling, load })` hardly before the
  Ptolemies; `buffalo(b, at, rotY, { lying })` from the Middle Ages.
- **Trees.** `doumPalm(b, h, at)`, `sycamoreFig(b, h, at)`, `acacia(b, h, at)`, `tamarisk(b, h, at)`, each with `seed`.
- **Monuments.** `flagMast(b, h, at, { pennants })`, `sphinx`, `colossus`, `tipTruck(b, at, rotY, { n, track })` (a light railway for spoil or cane, from the 1880s).
- **Today.** `tukTuk(b, at, rotY)` (from about 2005), `satelliteDish(b, at, rotY, { r })` (from the 1990s).
- **From other regions:** `datePalm` in every century, `cow`, `handPump` and `roofTank` (late 1900s), `utilityPole` `'concrete'`, `car`.
  Not `banyan`, `neem`, `bullockCart` or `autoRickshaw`.

### Palette

Earth: `P.nileMud`, `floodSilt`, `mudBrickEgypt`, `mudBrickPale`, `mudPlasterNile`, `limewashNile`. Stone: `thebanLimestone`,
`cliffLimestone`, `silsilaSandstone`, `silsilaSandstoneDark`, `aswanGranite`, `greyGranite`, `basaltBlack`, `egyptianAlabaster`, `gypsumWhite`,
`cairoLimestone`. Paint: `egyptianBlue`, `faienceBlue` (`faience` is an older name for another colour), `reliefRed`,
`reliefYellow`, `reliefGreen`, `giltElectrum`. Timber and fibre: `cedarMast`, `palmLog`, `reedMat`, `papyrusGreen`, `linenSail`,
`mashrabiyaWood`. Later building: `romanBrickEgypt`, `ablaqRed`, `ablaqCream`, `stuccoIvory`, `doorTurquoise`, `hajjBlue`, `khedivalOchre`,
`shutterGreenNile`, `redBrickInfill`, `concreteRaw`. Land and water: `desertSand`, `desertGravel`, `berseemGreen`, `caneGreen`, `wheatStubble`,
`cottonField`, `nileWater`, `nileFlood`.

Under this strong sun reds come out hotter than their figures. Keep brick dull, and paint only bands and panels.

### Triangle costs

| piece | triangles |
|---|---|
| `batterWall` plain / roll, cornice and door / fully painted | 10 / 260 / 1,530 |
| `cavetto` 10 m with leaves | 230 |
| `pylon` small plain / 2 masts / 30 × 14 m, 4 masts, painted | 510 / 720 / 2,500 |
| `egyptColumn` plant forms / polygonal / tent-pole / square / `low` | 220 to 370 / 130 / 110 / 12 / 50 to 80 |
| `screenWall` 12 m, five bays, painted / plainer bay | 1,550 / 150 |
| `obelisk` plain / with marks; `sphinx`; `colossus` | 30 / 190; 180 to 230; 240 to 260 |
| `egyptPyramid` stepped / smooth / ruined | 42 / 28 / 340 to 420 |
| `nicheWall` 14 × 7 m block / 8 m simple | 430 / 44 |
| `wavyWall` 46 m with gate / 27 m `low` | 1,280 / 230 |
| `brickVault` one / four with rings | 60 to 270 / 1,630 |
| `mudDome`; `mudRoof`; `malqaf` | 410 to 620; 160; 30 to 70 |
| `pigeonTower` one / cluster of 3 / `low`; `silo` | 470 / 1,100 / 60; 140 to 210 |
| `minaret` fatimid / mamluk / ottoman | 1,660 / 2,490 / 590 to 880 |
| `pishtaq` stalactite and striped / trefoil | 760 / 420 |
| `ablaq` box with arch; `kangura` trefoil round 5.6 × 2.2 m | 135; 1,120 |
| `mashrabiya` with jar / diagonal / flat screen | 660 / 380 / 220 |
| `indoDome` with `carve` | 1,860 |
| boats: papyrus, wooden, felucca, gyassa | 310, 220, 170, 230 |
| boats: dahabiya, steamer, cruise | 470, 1,050, 720 |
| `donkey`, `camel`, `buffalo` | 160 to 200, 230 to 290, 200 |
| `doumPalm`, `sycamoreFig`, `acacia`, `tamarisk` | 300, 550, 490, 130 |
| `shaduf`, `saqiya`, jar stand, stack of jars | 120, 980, 370, 400 |
| `tukTuk`, `satelliteDish`, `tipTruck` two on a track | 390, 50, 660 |
| the birth house | 12,200 |

Painted leaves and the blocks of screen walls are most of what a Ptolemaic front costs. Save in this order: no `leaves` on the sides nobody sees
(`cavettoOnly`, or a plain cornice there), wider `leafW`, `frieze: false` on the back, `low` columns in the inner rows.

### Pitfalls

- `h` leaves out the cornice in `batterWall`, and includes it in `pylon`, `cavetto` and `screenWall`. Use `batterTop`.
- A leaning wall has moved in by batter × height. A window or beam set at the foot's depth floats in front of it higher up: put it at
  `d / 2 - batter * y`.
- A cornice looks like a slab if it is too low or the wall too plain: at least 0.09 of the wall's height, and always with its roll.
- Leaves under about 0.15 m wide shimmer from the air. So do stripes under 0.3 m. The defaults keep clear of both.
- Bays in stone are 2.5 to 3.5 m from centre to centre. Wider ones look like concrete.
- Columns are fat: r about a tenth of the height, or a little less, and close together. Thin ones look Greek.
- `mudRoof` and `brickVault` draw no walls beneath them beyond `walls`. `silo` and `pigeonTower` are solid and need no floor.
- `mashrabiya` and dark openings use `P.windowDark` and some light up at night. Give tomb and temple doors a dark tint
  of the wall or a door colour, which stays dark. So does `glow: false`.
- An `archway` applied to a solid wall must stand clear of it: its `back` lies t / 2 behind `at`, so put `at` a little more than
  t / 2 in front of the wall face, or the wall (and its stripes) shows in the opening.
- Do not stripe a whole mosque. Stripes on the front, the portal and the lowest stage of the minaret are enough.
- A `'mamluk'` minaret under about 20 m loses its proportions; use `'fatimid'`, which is right for the south in any case.
- `ruin` changes with the seed. Look at two or three seeds before you settle its amount.
- Boats have no hull below the water. Do not stand one on a slip or a beach.
- No figures, faces or writing, on walls, statues or shop signs. That holds for Hathor, for sphinxes and for Quranic bands: a plain band of
  colour stands for them.

## Levantine stone, vaults and colonies

The kit's sixth set of additions, for a town in the foothills between the coast and Jerusalem from about
3300 BC to today. The methods are in `packages/kit/src/levantine.ts`, the props in `levantine-props.ts`. The square
minaret is a form of `b.minaret`. Read the exemplar `packages/region-israel/src/extras/four-room-house.ts` first, then
look at the pieces in `kit-demo.ts` beside it (`gate-demo`, `high-place-demo`, `masonry-demo`, `press-demo`, `vault-demo`,
`colony-demo`).

Settle two things first: what it is built of, and how we know. Before the Romans a house is field stone below and mud
brick above under a flat earth roof, and nothing above ground is arched, apart from a few brick gates of about
1750 BC. Squared stone belongs to the crown in the Iron Age, and to temples and the rich until much later. The stone house
under a cross vault, which everybody thinks of as ancient, begins about 1100 AD.

### Masonry

`b.ashlar(w, h, d, colour, o)` is a block of wall laid in stones, w × d at the foot and h high. **`d: 0` is only the skin**, to
lay on the face of something you already have (`at` is the middle of its foot, `facing` turns it). `manner`:

| manner | what it is | when |
|---|---|---|
| `'rubble'` | field stones with small stones in the gaps | every age; houses, footings, terraces |
| `'header-stretcher'` | long and short blocks in turn, flat faces | royal building of the Iron Age, about 900 to 600 BC |
| `'drafted'`, `boss: 'fine'` | a sunk margin round a flat raised face | Herod's time |
| `'drafted'`, `boss: 'rough'` | the same with the middle left rough | Hasmonean, then again Crusader |
| `'tooled'` | small courses with a bulging face ("tubza") | public buildings of 1920 to 1948, better houses from 1880 |
| `'block'` (default) | plain large courses | Roman to Ottoman |
| `'plain'` | no joints | plaster, or to save triangles |

- `openings: [{ side, x, sill, w, h, shape, color, reveal, through, surround }]` are real recesses. The stones stop at them. `x` runs to
  the right as seen from outside. `color: null` leaves one open, `through` cuts through the wall.
- `upper: { from, color }` changes to mud brick or plaster above that height: footing and wall in one call.
- `course` and `stone` set the size. `stones` (260) is the most that are drawn: on a bigger wall they grow, so a
  long rubble wall wants to be cut into lengths, or given a higher `stones`.
- `only: ['+z', '-x']` lays stones on the sides that are seen and leaves the rest plain. `ruin` breaks the top.
- `stripes` colours every other course, joints and all. Use it instead of `b.ablaq` where both stones should show joints, and
  `b.ablaq` for cheap flat stripes or striped voussoirs. Do not lay one over the other.

```ts
b.ashlar(9, 4, 7, P.fieldStone, { manner: 'rubble', upper: { from: 1, color: P.mudPlasterLevant }, openings: [{ w: 1, h: 1.9 }] });
b.ashlar(12, 6, 0, P.melekeLimestone, { at: [0, 0, 5.01], manner: 'drafted', course: 1 });
```

The same settings (`manner`, `course`, `stone`, `boss`, `stones`, `stripes`, `joint`, `seed`) work on `casemateWall`, `chamberGate`, `crossVault` and `barrelVault`.
The vaults are plain unless you give a `manner`.

### Walls, gates and ramparts

- `b.casemateWall(len, h, colour, o)` runs along X with the enemy at +Z. `form` `'casemate'` (default: two walls with rooms
  between, `t` over all, `bay` long, `doors: true` or a list of rooms), `'solid'`, or `'offset'` (a solid wall that steps
  out and in by `step`). `brick: { from, color }`, `parapet` `'plain'`, `'merlons'` or `'none'`, `ruin`. The ends are square: let one run half a
  metre into a gate or tower. `roof: false` shows the rooms.
- `b.chamberGate(w, d, h, colour, o)`: a passage (`passage` 4.2 wide, `passageH` 3.6) between `chambers` 2, 4 or 6 rooms, counted on both sides together.
  `towers`, `jamb` (the colour of the squared stone at the pier ends), `benches`, `drain`, `outer` (a gatehouse in front), `ruin`. For
  the Middle Bronze Age: `head: 'arch'`, `slabs: true`, brick almost to the ground, `towers: false`.
- `b.rampart(len, h, o)`: an earth bank, its outer slope at +Z. `at` is the middle of the **flat top's width**, at ground level. `angle` 25 to 40, `top` its width, `plaster`,
  `footing`, `strata` for the layers at a cut end, and `radius`, `start`, `sweep` for a ring. `rampartRun(h, o)` returns `{ out, back }`, how far it
  reaches on each side. `b.batterWall` and `b.stoneBase` lean far less and are for masonry, not earth.

```ts
b.rampart(40, 5, { top: 7, angle: 32 });
b.casemateWall(40, 5, P.fieldStone, { at: [0, 5, 0], t: 4.5, brick: { from: 1.6, color: P.mudBrickCanaan }, parapet: 'merlons' });
b.chamberGate(17, 18, 6.5, P.fieldStone, { chambers: 6, ruin: 0.8, jamb: P.melekeLimestone });
```

### High places, capitals and pillars

- `b.standingStone(h, colour, { form: 'pillar' | 'slab', head: 'round' | 'flat' | 'point', lean, seed })`. Give each its own `seed`.
- `b.hornedAltar(w, colour, { form: 'court' | 'incense' })`. The large one is built of blocks, the small one is a single stone about 0.3 m wide.
- `b.voluteCapital(w, colour, { pier, pilaster, relief })`: with `pier` it stands on a square pier of that height and `at` is the pier's foot. Royal
  buildings of the ninth to seventh centuries BC only.
- `b.pillarRow(len, h, colour, { axis, n, size, between, gaps, lintel })`: the stone posts of a four-room house or storehouse. `between` is `'wall'`,
  `'troughs'` or `'none'`, and `gaps` lists the spaces left free to walk through.

### Rock-cut fronts, pits and ritual baths

`b.rockFront(w, h, colour, o)` is a quarried face with an uneven top and a body behind it. `door` is `'plain'`, `'frame'`, `'porch'` or `'arch'`, or
`{ kind, x, w, h, over }`, or a list of them, or `false`. A porch takes `over` `'gable'` or `'frieze'`. Put two or three side by side with different seeds for a cliff.
`court: { w, d, depth }` sinks a forecourt with steps. It only suits level ground, since the hole follows the slope and the paving
does not: on a hillside leave it out and raise two `b.ashlar` walls beside the door.

`b.cutPits(pits, o)` makes any hole with upright sides. It calls `b.dig` for you, draws the walls, floor, steps and water, and covers the
sloping edge of the dig with a margin of paving or bare rock (`margin`, at least 1.8 m).

```ts
b.cutPits([{ w: 4, d: 6, depth: 3, water: 1.2, color: P.cisternPlaster, steps: { side: '+z', w: 1.2 } }], { rough: false, paving: P.mizziLimestone });
```

| what | how |
|---|---|
| cistern | one pit, `round` or square, `closed: !b.cutaway` with a small `mouth`, and `cisternHead` over it. In the town only the mouth shows; looked at closely it is open |
| cave or underground press | one pit 3 to 4 m deep, `color: P.chalkCut`, `closed: !b.cutaway`, with steps; stand the `beamPress` on its floor in a group at y = -depth |
| tunnel or shaft of a water system | a deep narrow pit for the shaft and a long one for the tunnel, meeting. Leave out the shared wall with `skip` |
| ritual bath | `b.mikveh(w, d, depth, o)` |
| stepped public pool | `b.tank`, as in India |

A dig opens the ground from above: nothing can be hollowed out sideways under standing ground. So a tunnel is an open
trench in the cutaway and closed in the town. Water drawn by these methods has its own surface, given as a depth below the ground. The
flat water of a town canal, at y = -1.2, does not enter into it. If you call `b.dig` yourself, set the walls 0.05 m inside the outline and pave over the slope.

`b.mikveh(w, d, depth, { divider, water, cover })`: steps across the full width from the +Z end. `cover` is `'vault'`, `'flat'` or `'none'`. They become common about 100 BC.

### Floors and presses

`b.mosaicFloor(w, d, o)` is a thin panel, 0.05 m above `at`. `field` is `'plain'`, `'grid'`, `'scales'`, `'medallions'`, `'panels'`, `'wheel'` or
`'carpet'`; `borders` lists `'line'`, `'twist'`, `'wave'` and `'meander'` from the outside in. Colours are `ground` and `colors`. No figures and no
letters: say on the card what the medallions held.

- `b.winePress(w, d, o)`: `form: 'rock'` (3 to 5 m, any age) or `'built'` (up to 14 m, Byzantine), with the vats at +Z. `floor` is a plaster colour or a mosaic field;
  `press` adds the socket of a screw, `vats` 1 or 2, `bins` the small compartments.
- `b.beamPress({ len, weights, wall })` (Iron Age to 1900), `b.crushBasin(r)` (from the Hellenistic period),
  `b.screwPress({ kind: 'timber' | 'iron' })` (Roman on; iron after about 1870).

### Vaults

`b.crossVault(w, d, h, colour, o)`: **w and d are one bay, from the middle of one wall to the middle of the next**, so the outside is one wall
thickness `t` bigger. h is the height of the flat roof. `crossVaultSize(w, d, h, o)` returns `{ w, d, roof, xs, zs, spring }` for whatever stands on it or beside it.

- `bays: [nx, nz]`, or lists of widths for a nave between narrower aisles: `[[3, 6, 3], 3]`.
- `arch` `'pointed'` or `'round'`, `spring` its height, `rib` for ribs under it, `cluster` for half-columns on the piers.
- `sides: { '+z': 'open' }`, or `{ kind: 'door', w, h, shape }`, or a list with one entry to a bay, left to right as seen from outside.
  Kinds: `'open'`, `'wall'`, `'door'`, `'window'`, `'none'` (to join another range).
- `roof: 'domed'` is the village roof, a shallow swelling over each bay. `'flat'` has a `parapet`, `'none'` shows the back of the vault.
- `ruin`, and `open` to take the roof off some bays or all.

`b.barrelVault(w, len, h, colour, o)` runs along Z. `lights` are square holes in the crown, `shops` rows of them down the sides, `front` and `back` the ends. Use `b.brickVault` for
Roman and Byzantine brick or for several small barrels in a row.

```ts
b.crossVault(4.6, 4.6, 4.4, P.mizziLimestone, { bays: [2, 1], roof: 'domed', manner: 'block' });                                  // a house
b.crossVault(4.4, 4.4, 5.6, P.mizziLimestone, { bays: [3, 1], sides: { '+z': 'open', '-z': 'wall' }, roof: 'flat' });             // a porch
b.crossVault(6, 5, 10, P.melekeLimestone, { bays: [2, 3], cluster: true, rib: 0.2, manner: 'drafted', sides: { '+z': 'open' } });  // a church
b.barrelVault(4.4, 18, 5.6, P.mizziLimestone, { bays: 4, lights: 0.8, shops: { d: 2.4 } });                                       // a market street
b.minaret(3, 27, P.mizziLimestone, { form: 'square', storeys: 5 });                                                             // the White Tower
```

In `b.minaret`, `form: 'square'` takes `storeys`, `buttress` and `niches`, and r is half the width of the shaft.

### Colonies and the modern town

- `b.tripleArch(w, h, colour, { shape, balcony, shutters, doors })`: the window of a central-hall house. The wall behind it can stay
  whole: the group stands about 0.2 m out from it. `b.ironBalcony(w, d, colour, o)` is the balcony alone.
- The red pyramid roof is the ordinary `b.hip` or `b.pyramid` in `P.marseillesTile`, 25 to 30 degrees, with a 0.4 m overhang.
- `b.waterTower(h, colour, { form })`: `'stone'` about 1900, `'legs'` 1920 to 1950, `'mushroom'` from 1960.
- `b.stockade(w, d, h, { posts, gate, wire })` and `b.watchTower(h, o)`: 1936 to 1939, stockade 3 to 3.5 m high, tower about 12 m. The searchlight shines at night.
- `b.ribbonWindow(len, h, { pane, hood, turn })`, `b.balconyBand(len, depth, colour, { round, slot, rail })`, `b.stairWindow(w, h, o)` lie on a wall as `b.window` does.
  Stilts are `b.pillars` under a raised box.
- `b.safeRooms(w, d, colour, { floors, storey })`: a stack of concrete rooms added to an older block, after 1992.

### Pieces from other traditions

| piece | use here | settings |
|---|---|---|
| `b.mudRoof` | every flat earth roof to about 1900 | `logs` is how far the ends show, in metres |
| `b.batterWall`, `b.mudDome`, `b.silo` | granaries, brick towers | Egyptian colours replaced by `P.mudBrickCanaan` |
| `b.archway`, `b.arcade` | arches from the Romans on | `'round'` to 700, `'pointed'` after |
| `b.indoDome` | shrines, mosques, soap-works | `'hemisphere'`, plaster, on an eight-sided drum |
| `b.ablaq`, `b.pishtaq`, `b.kangura` | Mamluk fronts | red and cream, `recessForm: 'stalactite'` |
| `b.jali`, `b.mashrabiya` | window grilles, projecting windows | few: this was a country town |
| the classical orders | temples, synagogues, basilicas | local limestone, Corinthian, shafts often plain |
| `b.tank`, `b.ghatSteps` | public pools | plain walls |
| `column` in pairs, `b.colonnade` | colonnaded street | Roman and Byzantine only |

### Settings by period and type

| | methods | settings |
|---|---|---|
| Early Bronze broad room | `ashlar` `'rubble'` with `upper`, `mudRoof` | door in the **long** side, floor a step down, a bench round the walls |
| Early Bronze town wall | `casemateWall` `'solid'` | 3 to 8 m thick in life, `brick`, half-round towers from `b.cyl` |
| Middle Bronze ramparts and gate | `rampart`, `chamberGate` | `angle` 30, plastered; `chambers: 6`, `head: 'arch'`, `slabs` |
| Middle Bronze tower temple | `ashlar` `'rubble'`, d large | walls 3 to 5 m thick, two front towers, `standingStone` before the door |
| four-room house | see the exemplar | 10 × 12 m, stone to 1 m, brick above |
| Iron Age wall and gate | `casemateWall`, `chamberGate` | walls 4 to 5 m over all; 6, then 4, then 2 chambers is only a rough order |
| pillared storehouse | `pillarRow` twice, `ashlar` | three long aisles, `between: 'troughs'`; some scholars say stables |
| royal building | `ashlar` `'header-stretcher'`, `voluteCapital` | pilasters and piers, flat lintels |
| Hellenistic and Herodian house | `ashlar`, `mudRoof`, `mikveh` | courtyard, painted plaster `P.frescoRed`, `P.frescoOchre` |
| tomb of 100 BC to 70 AD | `rockFront`, `rollingStone`, `ossuary` | plain square door for most; porch for the rich. Round closing stones were rare |
| Roman town | the classical orders, `mosaicFloor`, `milestone` | `'panels'` or `'plain'`; `ashlar` `'block'` |
| Byzantine church, synagogue | basilica of thin walls, `b.gable` in timber and tile | `mosaicFloor` `'medallions'`, or `'wheel'` in a synagogue. **No stone vaults over the nave** |
| Byzantine press | `winePress` `'built'`, `beamPress`, `screwPress` | large, mosaic or plaster, two vats |
| early Islamic mosque and house | `b.arcade` `'pointed'`, `mosaicFloor` `'carpet'`, `cutPits` | open court, slightly pointed arches, cistern on piers |
| Crusader church and castle | `crossVault`, `barrelVault` | `'pointed'`, `cluster`, `ashlar` `'drafted'` `'rough'` for castles, fine blocks for churches |
| Mamluk bridge, khan, shrine, minaret | `b.archway`, `crossVault` `'open'` round a court, `b.indoDome`, `minaret` `'square'` | pointed arches, few stripes |
| Ottoman house | `crossVault` 1 to 6 bays, `roof: 'domed'` | `t` 0.9 to 1.2, small windows, outside stair |
| soap works, khan, market | `crossVault` in long ranges, `barrelVault` with `shops` | round arches from about 1800 |
| central-hall house, 1870 to 1925 | `tripleArch`, `ironBalcony`, `ashlar` `'tooled'` or `'block'` | red pyramid roof, shutters |
| colony | plastered boxes with `b.gable`, `waterTower` `'stone'` | `P.marseillesTile`, one storey, a yard behind |
| kibbutz, stockade | `stockade`, `watchTower`, `waterTower` `'legs'`, `tent` | huts in a double row |
| International Style | `ribbonWindow`, `balconyBand`, `stairWindow` | `P.whiteCityPlaster`, two to four storeys, stilts from about 1934 |
| transit camp | `tent` `'ridge'`, `tinHut` | strict rows, bare earth |
| public housing | long boxes, `b.pillars`, `solarHeater` | `P.shikunPlaster`, small windows, four storeys |
| towers of today | the modern slab pieces, `balconyBand` | `P.stoneCladding`; new blocks have the safe room inside, so no `safeRooms` |

### Props

Plants: `oliveTree(b, h, at, { ancient, seed })`, `carob`, `oakTree`, `citrusTree(…, { fruit })`, `eucalyptus`, `pricklyPear(b, h, at, { w })`,
`vineRow(b, len, at, rotY, { trellis })`. `h` is the height. Prickly pear and eucalyptus are newcomers (after about 1550 and 1880).

Animals and the farm: `sheep`, `goat` (`{ grazing }`), `tabun({ r, lit })`, `threshingFloor(b, r, at, { heap })`, `roofRoller`, `cisternHead({ r, h, trough, lid })`.
Stone: `milestone`, `rollingStone(b, r, at, rotY)`, `ossuary`, `sarcophagus({ garland })`.
Huts and vehicles: `tent({ kind: 'goat-hair' | 'ridge' })`, `tinHut({ roof })`, `coach({ horses })`, `bus({ modern })`, `tractor({ cab })`, `jeep({ top })`,
`solarHeater({ upright })`.

From earlier regions, unchanged: `pine`, `datePalm`, `acacia`, `tamarisk`, `donkey`, `camel`, `cow`, `saqiya`, `waterJars`, `roofTank`, `satelliteDish`,
`utilityPole`, `car`.

### Palette

Stone: `mizziLimestone` (the everyday hard limestone), `melekeLimestone` (finer and paler), `nariChalk`, `chalkCut` (underground), `kurkarSandstone` (coast), `fieldStone`,
`basaltGalilee`. Earth and brick: `mudBrickCanaan`, `mudPlasterLevant`, `terraRossa`, `hamraSoil`, `rendzinaSoil`, `wadiGravel`. Plaster: `limePlasterLevant`, `cisternPlaster`,
`vaultPlaster`, `frescoRed`, `frescoOchre`. Mosaic: `mosaicWhite`, `mosaicBlack`, `mosaicRed`, `mosaicOchre`, `mosaicBlue`. Timber and cloth: `cedarBeam`,
`stockadeTimber`, `khakiCanvas`, `goatHair`. After 1870: `marseillesTile`, `shutterBlueLevant`, `doorGreenLevant`, `silicateBrick`, `whiteCityPlaster`,
`whiteCityCream`, `shikunPlaster`, `stoneCladding`, `tinSheet`, `asbestosSheet`, `solarGlass`. Growing things: `oliveLeaf`, `citrusLeaf`, `vineLeaf`, `winterGrass`,
`summerGrass`, `bathaScrub`, `barleyField`.

`P.fieldStone` is not `P.fieldstone`, which is the older New England colour. The lower-case one type-checks too.

### Triangle costs

| piece | triangles |
|---|---|
| `ashlar`, a face 8 × 4 m: `'header-stretcher'`, `'drafted'`, `'block'` | 130, 170, 190 |
| the same: `'drafted'` rough, `'tooled'`, `'rubble'` | 530, 860, 900 |
| `ashlar` box 8 × 6 × 4 m in rubble; with `upper` from 1 m | 1,270; 820 |
| `casemateWall`, 20 m | 1,800 to 2,100 |
| `chamberGate` with towers; as a ruin | about 7,000; 4,200 |
| `rampart`, 20 m; with `masonry: 'plain'` | 480; 80 |
| `standingStone`, `hornedAltar`, `voluteCapital`, `pillarRow` of six | 75, 110 to 125, 650, 130 |
| `rockFront` plain or framed; with a porch | 150 to 200; 430 |
| `cutPits`, one pit; `mikveh` open, vaulted | 90; 100, 300 |
| `mosaicFloor` 5 × 6.4 m: most fields; `'medallions'`; `'scales'` | 150 to 380; 490; 1,560 |
| `winePress` in rock; built, 9 × 11 m with mosaic | 150; 930 |
| `beamPress`, `crushBasin`, `screwPress` | 1,050, 230, 690 to 780 |
| `crossVault`, one bay; with `manner: 'block'` | 520; 1,170 |
| `crossVault` 3 × 3; 2 × 6 with ribs | 2,150; 2,820 |
| `barrelVault` 14 m; 16 m with shops | 650; 830 |
| square minaret, 26 m | 2,270 |
| `tripleArch` with balcony and shutters; `ironBalcony` 3 m | 1,160; 360 |
| `waterTower` `'legs'`, `'mushroom'`; `'stone'` | 690, 630; 2,900 |
| `stockade` 28 × 24 m; `watchTower` | 1,910; 780 |
| `ribbonWindow` 5 m, `balconyBand`, `stairWindow`, `safeRooms` of eight floors | 100, 95, 230, 340 |
| trees; `citrusTree`, `vineRow` 10 m | 200 to 340; 110 to 120 |
| `sheep`, `goat`, `tinHut`, `tabun`, `cisternHead` | about 100 each |
| `bus`, `jeep`, `tractor`, `coach` | 490, 550, 660, 760 |
| `solarHeater` | 26 |
| the four-room house, complete | about 4,900 |

### Pitfalls

- **Rubble is the dearest wall.** Lay it with `only` on the faces that are seen, use `upper` so it stops at a metre, and lower `stones`. From the air 120 to 170 on a side look the same as 260.
- **Walls that share a plane.** Two blocks of wall whose faces are in one plane show a seam, since each has its own slight tint. Give them the same colour with
  `jitter: false`, and let them meet, not overlap: overlapping faces flicker.
- **The size of a vault.** `crossVault(5, 5, …)` with `t: 0.9` is 5.9 m outside. Ask `crossVaultSize`.
- **A bay too low for its arch.** The arch rises at least half the span, so h must be more than that plus the springing. A 6 m bay needs a roof at about 6 m, or a lower `spring`.
- **Panes in front of stones.** Rough manners stand up to 0.07 m proud of the wall. Use `openings` rather than laying a flat window on the face; for a `b.window` on such a wall move it out 0.1 m.
- **Digging.** A pit follows the ground of the town, the paving round it is flat: keep pits off steep plots. Keep 2 m free round each for the margin, and never dig under another plot.
- **Night.** Openings filled with `P.windowDark` may light up. For a ruin, a tomb or a storeroom give the opening another dark colour, or `null`.
- **Mosaics.** Do not lay a floor and a mosaic at the same height. The panel is already 0.05 m thick: set it on the floor, not in it.
- **Merlons and arches on early walls** are guesses. Nothing of the tops of these walls survives here; say so on the card.

## Roads, junctions and bridges

`packages/kit/src/roadworks.ts` turns centre lines into engineered roads: curves, a vertical profile,
lanes and markings, banks and cuttings, bridges with piers and abutments, whole junctions, signs,
lamps, railways and traffic. Use it for anything bigger than a street of the site (`site.roads`): main
roads out of town, by-passes, motorways, flyovers, railways. Everything is in world metres, +x east
and +z south.

A plan is written once, outside the site, and used for the model, the land under it and the trees:

```ts
import { roadworks, ROADS, SIGNS } from '@ah/kit';

const roads = roadworks({ side: 'right', age: '1950s', american: true, seed: 7 }, (w) => {
  const main = w.road([[-560, 30], [0, 0], [560, 20]], { style: 'expressway', radius: 1500 });
  const cross = w.road([[40, -520], [0, 0], [-30, 520]], { style: 'expressway', over: [main], radius: 1500 });
  w.clover(main, cross);
});

// in the site
relief: roads.level((x, z) => hills(x, z)),              // takes the bumps out of the land under the roads
clearings: [...roads.clearings(), ...others],            // no trees or fields on them
detailPatches: [...roads.patches({ within: [0, 0, 400] })], // a finer land mesh, needed beside cuttings
props: [roads.prop('interchange', 1955), roads.trafficProp('cars-1955', 1955, 1975)],
```

Keep the traffic in a prop of its own: the road can then stay while the cars change with the age
(`roads.trafficProp(id, since, until, { age: 'modern', gap: 70 })`). Inside another prop call
`roads.build(b, ground)` and `roads.traffic(b, ground)`. Print `roads.problems(relief)` while you
write a plan. It names slips that are too steep, roads that do not meet, and bridges without clearance
or room for a pier. It should be empty.

`side` is `'left'` for England, India and Japan. Lay every junction out in the same way for both; slip
lanes, stop lines, signs and cars are turned round for you.

### Roads

`w.road(points, options)` returns a `Way`. The points are corners, rounded to `radius` (default 300 m;
one number or one for each corner). `style` is a name from `ROADS` or a copy with changes
(`{ ...ROADS.avenue, lanes: 3 }`):

| Use | Styles |
| --- | --- |
| 1930s | `dual1935` (planted median), `parkway` (United States), `countryOld` |
| 1950s-60s | `expressway` (pale slabs, grass median), `autostrada` |
| Modern | `motorway`, `motorwayUK` (3 lanes), `interstate`, `freeway`, `expresswayJP`, `highwayIN` |
| In town | `elevated`, `flyover`, `avenue`, `street4`, `street` |
| Other | `country`, `slip`, `slip2`, `ring` |

Options:

- `over: [way]` climbs over and bridges it; `under: [way]` goes below and digs the land away;
  `level: [way]` crosses on the level. Lay the lower road first, whichever it is.
- `from` / `to`: begin or end at another way, with rounded corners. `join: 'start' | 'end' | 'both'`:
  come down to the height and width of a street of the site at that end. Give the street's own point.
- `hold: [[x, z, y]]` fixes heights, `grade` the steepest climb, `clear` the headroom (default 5.3 m).
- `viaduct: 4` stands on piers wherever it is more than 4 m up; `viaduct: [[x, z], [x, z]]` between two places.
- `sides: 'wall'` in the style gives upright walls in place of banks, above the land or below it.

**Rivers, streets and railways that are already there** are marked with `w.keep(points, halfWidth, { y, clear })`.
Put the keep in `over`: the bridge clears it and no pier stands in it.

```ts
const river = w.keep([[-60, -300], [-40, 0], [-80, 300]], 16, { y: -0.5, clear: 7 });
const e = w.road([[-460, 90], [60, -60], [460, -30]], { style: 'elevated', radius: 260, over: [river], viaduct: 4 });
w.soundWall(e, 1, 420, 640);     // right side, from 420 m to 640 m along it
```

### Junctions

Bridge the two roads first (`over`), then call the junction. Distances along a way are in metres from its start.

```ts
// Diamond: the minor road over (or under) the main one, signals or stop lines at the ends of the slips
const minor = w.road([[-30, -330], [30, 330]], { style: 'street4', over: [main] });
w.diamond(main, minor, { control: 'signals' });

// Full cloverleaf: four loops and four outer ramps. Needs about 400 m each way. Loops are 45 to 75 m in radius
w.clover(main, cross, { radius: 55 });

// Partial cloverleaf: two loops, two straight slips
w.parclo(main, minor, { radius: 50 });

// Trumpet: a road that ends at the motorway, usually with a toll plaza. The line runs from far off to just past the motorway
const toll = w.trumpet(main, [[30, 560], [10, 200], [0, -140]]);
if (toll) w.tollPlaza(toll, [20, 380], { booths: 4 });

// Roundabout over a motorway (Britain): two bridges and four slips. Each arm ends at the middle
w.ringOver(main, [[[-40, -330], [0, 0]], [[60, 330], [0, 0]]]);

// Roundabout on the level (France, Britain)
w.roundabout(0, 0, [[[-170, 10], [0, 0]], [[20, -170], [0, 0]], [[170, -30], [0, 0]]], { radius: 20, island: 'garden' });

// Crossroads on the level: corners, turning lanes, crossings with refuges, stop lines, signals
const a = w.road([[-230, 0], [230, 10]], { style: 'avenue', join: 'both' });
const b = w.road([[-10, -200], [10, 200]], { style: 'street4', level: [a], join: 'both' });
w.crossroads(a, b, { corner: 10, control: 'signals' });
// a side street that ends there
w.crossroads(a, w.road([[130, 5], [140, 190]], { style: 'street', from: a }), { control: 'stop' });

// Flyover along the middle of a street, over the crossings in the list (India, Egypt). Call it after the crossroads.
// The street needs 4 lanes each way: two go up
const s = w.road([[-380, 0], [380, 0]], { style: { ...ROADS.avenue, lanes: 4, median: 1.6 } });
const t = w.road([[-10, -200], [10, 200]], { style: 'street4', level: [s] });
w.crossroads(s, t);
w.flyover(s, [t]);
```

### Railways

```ts
const rail = w.track([[-420, 30], [0, 0], [420, 50]], { tracks: 2, wires: true });
w.road([[-150, -220], [-130, 220]], { style: 'country', over: [rail] });
w.levelCrossing(rail, w.road([[120, -200], [150, 220]], { style: 'country', level: [rail] }));
```

### Signs, lamps and the rest

Places are a distance along the way or a point `[x, z]` beside it; `dir` is 1 for traffic that runs the
way the points do, -1 for the other carriageway.

- `w.gantry(way, where, dir, { exit: true })`: signs over the lanes. `w.verge(way, where, dir, { w, h })`:
  a sign on posts; `look: { color: SIGNS.brown }` for sights and services. Panels have bars for text, no words.
- `w.lamps(way, { every: 40, where: 'median', age: '1960' })`, `w.markers(way, { every: 50, phones: 400 })`,
  `w.soundWall(way, side, from, to, { h: 3 })`.
- The colour of direction signs is `signs` in the options: `SIGNS.blue` (default) or `SIGNS.green`
  (United States, Italy, Switzerland, Japan, Greece).

### Triangle costs

Measured in the demos, whole, with furniture. Traffic is extra, 90 to 150 for each vehicle.

| Assembly | Triangles | Assembly | Triangles |
| --- | --- | --- | --- |
| Cloverleaf, 1.1 km each way | 22,900 | Crossroads and a side street | 5,000 |
| Trumpet with toll plaza | 17,100 | Roundabout, four arms | 4,600 |
| Roundabout over a motorway | 16,200 | Flyover, 760 m of street | 8,500 |
| Parclo | 13,300 | Elevated road, 950 m | 9,800 |
| Diamond | 11,200 | Motorway in a cutting, one bridge | 4,700 |

### Pitfalls

- **Without `level(relief)`** each bump in the land becomes a little cutting or bank. Pass the levelled relief on as `site.relief`, so that the model and the land agree.
- **Cuttings need a fine mesh.** The land is dug away for them; at a coarse step its edge is ragged. Use `patches`.
- **Short minor roads are steep.** To climb 7 m at 5 % and round off both ends takes about 200 m on each side of the bridge.
- **Two roads at less than about 60 degrees** make long bridges and tight junctions. Turn one of them with an extra point before the crossing.
- **Do not build a cloverleaf or a motorway before its time.** The first cloverleaf is of 1929 (New Jersey), the first autostrada of 1924, the first British motorway of 1958.

See them all at `gallery.html?roadworks=<name>`: `motorway`, `diamond`, `clover`, `parclo`, `trumpet`,
`ring`, `roundabout`, `signals`, `flyover`, `elevated`, `cutting`, `underpass`, `railway`, `parkway`
(`&traffic=0` leaves out the cars). The plans are in `apps/town/src/roadworks-demo.ts`.

## Greek orders, great stones and domes

The kit's seventh set of additions, for a town on the Gulf of Corinth from about 3000 BC to today. The
methods are in `packages/kit/src/greek.ts`, the props in `greek-props.ts`. Look at the pieces in
`packages/region-greece/src/extras/kit-demo.ts` first: `great-stones-demo`, `tholos-demo`, `megaron-hearth-demo`,
`orders-demo`, `temple-corner-demo`, `tile-roof-demo`, `cavea-demo`, `byzantine-demo`, `street-demo`, `ships-demo` and
`yard-demo`. For squared stone, rubble, vaults, presses, olives and vines use the Levantine pieces above.

Settle two things first: the date, and whether it was painted. An order changes shape every century, and a column of
440 BC on a temple of 540 BC is a plain mistake. A Greek temple of soft stone was coated in white stucco, and the frieze was blue and red.

### Great stones

`b.cyclopean(w, h, d, colour, o)` is used like `b.ashlar`: a block of wall w × d and h high, or with `d: 0` only the skin.

| `manner` | what it is | when |
|---|---|---|
| `'cyclopean'` (default) | rough boulders to 2 m with small stones wedged between them | about 1400 to 1200 BC |
| `'polygonal'` | many-sided blocks fitted closely, no small stones | about 700 to 300 BC |
| `'coursed'` | sawn blocks of conglomerate in level courses | gates and tombs, about 1350 to 1200 BC |

- `openings: [{ side, x, sill, w, h, reveal, color, through, shape, lintel, relief, jambs }]`. `shape: 'flat'` (default) has a single
  great lintel over it. `lintel: { h, over, color }` sets its size, `false` leaves it out. `relief: true` adds the empty triangle that keeps the weight off
  the lintel, and `relief: { h, fill }` closes it with a slab of that colour. `jambs: true` stands a single block at each
  side. `shape: 'corbel'` is an opening whose sides lean in to a point, with no lintel.
- `stone` and `course` set the size, `stones` (110) the most to draw on the piece: on a bigger wall they grow, so cut a long wall
  into lengths. `only` lists the sides laid in stones. `ruin` from 0 to 1 breaks the top. Give each length its own `seed`.

```ts
b.cyclopean(12, 6, 5, P.citadelStone, { only: ['+z', '-x'], seed: 3 });
b.cyclopean(9, 6, 3, P.citadelStone, { manner: 'coursed', openings: [{ w: 2.6, h: 2.8, relief: { fill: P.porosStone }, jambs: true, through: true, color: null }] });
```

`b.corbelVault(w, len, h, colour, o)` is a passage along Z closed by courses that step inwards. w and h are the clear width and the height to the
point. It has no arch stones, and must not be given any. `t` is the thickness of the sides, `over` the stone above the point,
`spring` the height at which the sides begin to lean, `steps` their number. `manner` lays the outside in one of the three ways above. `back: 'wall'`
closes the far end. `cut: '+x'` leaves off that side to look in. **`body: false` draws only the lining**, to go through a wall or a bridge that has a `'corbel'` opening of the same size:

```ts
b.cyclopean(9, 5, 3, P.citadelStone, { openings: [{ w: 2.4, h: 3.6, shape: 'corbel', color: null, through: true }] });
b.corbelVault(2.4, 3, 3.6, P.citadelStone, { body: false });
```

### Tomb and hearth

`b.tholosTomb(r, h, colour, o)`: `at` is the middle of the chamber floor, r and h its radius and height inside, the entrance at +Z.
`dromos: { len, w }`, `door: { w, h, deep }`, `front` the height of the face over the door, `relief` a colour for the slab in the triangle,
`columns` a colour for half-columns, `mound: { r, h }`, `earth`. Closed, it is a mound and a doorway, with nothing inside.
**Pass `open: b.cutaway`**: it takes a slice out of the +X side and draws the rings of stone within. The largest tombs are about r 7.2 and h 13.2.
It reaches r × 1.8 at the back and sides, and at the front about r × 1.5 plus the length of the passage.

`b.megaronHearth(r, o)`: r is 1.6 to 2 in a palace. The four columns stand `spacing` apart and `h` is their height.
`columns: [[x, z], …]` places them yourself, and `hearth: false` leaves out the hearth, for a porch. The columns are narrower at the foot, as
in paintings: no wooden one survives. Colours: `shaft`, `cap`, `plaster`, `flame`.

### Columns

`b.orderColumn(r, h, colour, o)`: r is the radius at the foot of the shaft, h the full height with base and capital. Take r from the height:
`orderSize(h, { order, age })` returns `{ r, top, abacus, cap, entablature }`.

| `order`, `age` | height in lower diameters | look |
|---|---|---|
| `'doric'`, `'archaic'` | about 4.2 | thick shaft with a strong taper, wide flat capital: about 600 to 500 BC |
| `'doric'`, `'classical'` (default) | about 5.5 | steeper, narrower capital: about 480 to 330 BC |
| `'doric'`, `'hellenistic'` | about 6.8 | thin shaft, small straight capital: stoas after 330 BC |
| `'ionic'` | about 9 | moulded base, two rolls on the capital |
| `'corinthian'` | about 10 | moulded base, two rows of leaves, hollowed slab. Rare before the Romans |

- **A Greek Doric column has no base.** It stands on the top step. `plinth: true` adds a square slab under the other two, for Roman work.
- `detail`: `'normal'` has twelve flat sides, shaded in turn to suggest flutes. `'low'` has eight, for second rows and long stoas. `'high'` cuts
  the flutes, 20 on a Doric shaft and 24 on the others: keep it for one or two columns that are looked at closely. `flutes: false` is a smooth shaft.
- `drums` shades the shaft in bands. A monolith (default) suits the temple of about 540 BC at Corinth and Roman marble.
- `broken: 3` snaps it off at that height, with no capital. `capital: false` is a bare shaft. `entasis` is the swelling, as a share of r.
  Sources disagree about how much the early shafts at Corinth swell: do not make a point of it on the card.

### Entablature, pediment and roof

`b.entablature(xs, h, colour, o)` is given the **centres of the columns**. `at` is the level of the tops of the capitals, h the whole height. With `zs` as well it
goes round the rectangle, and `only` picks sides. Without `zs` it is a run facing +Z. `t` is the thickness of the beam: use twice `top` from `orderSize`.

- `order: 'doric'` puts a triglyph over each column and `between` more in each gap (it chooses 1 on a temple, 2 or 3 on a wide stoa). Those at the ends
  stand at the corner, so space the end columns a little closer. Pegs and sloping slabs are suggested.
- `order: 'ionic'` has three bands and a row of small blocks. It also serves Corinthian columns.
- `paint` colours the triglyphs, slabs, band and metopes. It is blue and red unless you change it. **Pass `paint: false` for a ruin, and for anything after about AD 400.**
- `parts: ['architrave']` leaves only the beam, as over the old columns at Corinth. `detail: 'low'` leaves out the small parts.
- `entablatureSize(h, { order })` returns `{ architrave, frieze, cornice, out }`. `out` is how far the cornice stands out from the beam.

`b.pediment(w, h, colour, o)`: `at` is the middle of its foot, on the plane of the sunk field. w is the width over the cornice, h the rise. `ornaments` `'palmette'` or
`'disc'` puts plain shapes on the peak and corners, `ledge: true` a level cornice under it when there is no entablature. `pitchRise(span, degrees)` turns a pitch into a rise: temples have 12 to 15 degrees.

`b.tileRoof(w, d, h, colour, o)` is measured like `b.gable`: w × d is the rectangle of the walls, h the rise. `form` `'gable'`, `'hip'` or `'shed'`.
`system: 'corinthian'` (default) has flat pans and angled covers, `'laconian'` curved ones. `ridge` turns a gable, `ridgeLen` sets the ridge of a hip,
`high` the high side of a shed. `overhang`, `wall` (colour of the end triangles, or `false` where a pediment stands), `antefixes` (`true` or a list of
sides), `cover`, `rows` (the most rows of covers, 130). **`detail: 'low'` is for repeated houses**: a plain roof with at most eight ridges to a slope.

To put the front of a temple together:

```ts
const h = 5.7, s = orderSize(h), xs = [-6.6, -3.96, -1.32, 1.32, 3.96, 6.6], zs = [-3.96, -1.32, 1.32, 3.96], e = s.entablature, E = entablatureSize(e), t = s.top * 2;
for (const x of xs) for (const z of zs) if (Math.abs(x) > 6 || Math.abs(z) > 3) b.orderColumn(s.r, h, P.porosStone, { at: [x, 0, z], drums: 6 });
b.entablature(xs, e, P.porosStone, { at: [0, h, 0], zs, t });
const w = 13.2 + t + E.out * 2, d = 7.92 + t + E.out * 2, rise = pitchRise(w, 14), top = h + e;   // over the cornice
b.pediment(w, rise, P.porosStone, { at: [0, top, d / 2 - 0.5], out: 0.5, ornaments: 'palmette' });
b.pediment(w, rise, P.porosStone, { at: [0, top, -d / 2 + 0.5], facing: '-z', out: 0.5, ornaments: 'palmette' });
b.tileRoof(w, d - 1, rise, P.corinthTile, { at: [0, top, 0], ridge: 'z', overhang: 0.06, wall: false, antefixes: true });
```

### Theatre

`b.cavea(r, rows, colour, o)`: `at` is the middle of the round floor, r the radius of the first row, the open side at +Z. `arc` is 200 degrees: a Greek theatre is
more than a half-circle, a Roman one 180. `wedges` (12), `rowD` and `rowH` (0.76 and 0.36 m). `upper` is the number of rows above the cross-aisle, with twice as many stairs, and `aisle` its width.
`walls` is the colour of the end walls or `false`. `bank: { w, color }` is the earth behind, `bank: false` where a hill is there. `ruin` robs the seats and shows the earth.
`steps` (28) is the most that are drawn: each then stands for two or three rows, so a card must give the real number. `collide: true` makes the seats solid and leaves the floor free.
`caveaSize(r, rows, o)` returns `{ h, r, aisle: { r, y } }`. The stage building is yours to make.

### Byzantine walls and domes

`b.cloisonne(w, h, d, colour, o)` is another wall used like `b.ashlar`, with `d: 0` for a skin: squared stones, each framed in thin brick. `base` is the
height of the large reused blocks at the foot, `crosses: true` sets crosses of big slabs in it. `dogtooth: [3.1, 4.7]` gives the heights of the courses of bricks
set cornerwise (one under the top unless you say, `[]` for none). Openings take `lights: 1`, `2` or `3`. `bowls` is a list of colours for glazed
bowls set in a row, about 1100 on. `gable` raises the front and back into gables. `brick`, `course`, `stone`, `stones` (260), `ruin`, `only`, `seed`.

`b.tileDome(r, h, colour, o)`: r is measured to the middle of a side and h to the corners, where the eaves are lowest. The eaves rise in a small arch over each of the
eight sides, about 950 on. `eaves: 'flat'` for a plain or later one, `column: false` without the marble colonnettes, `window: { w, h }` or `false`, `rise`, `tile`,
`finial: 'cross'`. `tileDomeHeight(r, h, o)` is the height of its top. Stand it on a square of masonry or on the crossing of two `b.tileRoof`.

```ts
b.cloisonne(8, 5, 5, P.porosStone, { base: 1.3, crosses: true, dogtooth: [3.1, 4.75], openings: [{ w: 1.2, h: 2.4 }, { x: 2.7, sill: 1.5, w: 1.1, h: 1.5, lights: 2 }] });
b.tileDome(1.7, 2.4, P.brickOrange, { at: [0, 5, 0], finial: 'cross' });
```

### The street

- `b.sachnisi(w, h, out, colour, o)`: the upper room carried out over the street, about 1750 to 1900. `at` is the middle of its **floor, on the wall**. `support` `'curved'`
  (default), `'straight'`, `'brackets'` or `'none'`, `drop` how far down the wall the struts begin. `kind` `'sash'` or `'shutters'`, `windows` and `sideWindows` their
  number. `roof` is the colour of its own small roof, or `false` where the main eaves cover it. The wall behind can stay whole.
- `b.awning(w, out, colour, o)`: `at` is the middle of its top edge on the wall. `drop`, `valance`, `stripe` for a second colour, `arm`. Shopfronts have them from about 1880.

### Pieces from other traditions

| piece | use here | settings |
|---|---|---|
| `b.ashlar` | poros blocks, rubble with brick above, castle walls | `'block'` in `P.porosStone`; `'rubble'` with `upper`; `'rough'` boss for Frankish work |
| `b.brickVault`, `b.crossVault`, `b.barrelVault` | Roman baths, cisterns, castle rooms | `'round'` before the Franks |
| `b.colonnade`, `b.column` | plain posts and distant rows | `orderColumn` with `detail: 'low'` for an order |
| `b.gable`, `b.hip` | roofs seen only from far off | `tileRoof` with `detail: 'low'` where the eaves are near |
| `b.mosaicFloor`, `b.mudRoof`, `b.winePress`, `b.beamPress` | Roman and early Christian floors, Bronze Age roofs, farms | as in the Levantine section |
| `b.ironBalcony`, `b.balconyBand`, `b.pillars`, `solarHeater` | neoclassical houses, blocks of flats | as there |

### Settings by period and type

| | methods | settings |
|---|---|---|
| Bronze Age citadel, 1300 BC | `cyclopean`, `corbelVault` | walls 5 m thick and more; `'coursed'` with `relief` and `jambs` only at the gate |
| Bronze Age hall | `ashlar` `'rubble'` with `upper`, `megaronHearth` | porch, anteroom, hall with the hearth; flat earth roof |
| beehive tomb | `tholosTomb` | `open: b.cutaway`; `columns` and a coloured `relief` only for the richest |
| first tiled temple, about 670 BC | plain walls, `tileRoof` `'hip'` | no stone columns or triglyphs yet |
| temple of about 540 BC | `orderColumn` `'archaic'`, `entablature` | monoliths, 6 × 15, stucco over poros |
| classical temple | the same, `'classical'`, `drums` | 6 × 11 to 6 × 13, `paint` left on |
| stoa | Doric outside, Ionic inside, `tileRoof` | `'hellenistic'`, `between: 2`, `detail: 'low'` for the inner row |
| theatre, about 300 BC | `cavea` | `upper` only for a large one |
| Roman forum and temple | `orderColumn` `'corinthian'`, `plinth`, `entablature` `'ionic'` | marble, smooth or fluted; a high base with steps only at the front |
| early Christian basilica | reused `orderColumn`, `tileRoof` | `paint: false`, timber roof |
| Middle Byzantine church, 950 to 1200 | `cloisonne`, `tileDome`, `tileRoof` `'laconian'` | small: a dome of 2 to 3 m radius at the most |
| Ottoman house | rubble below, `sachnisi`, `tileRoof` `'hip'` | wide eaves, `kind: 'sash'` for the rich |
| neoclassical house, 1834 to 1920 | plaster, `pediment` with `ledge`, `tileRoof` with `antefixes` | `P.terracotta` ornaments, `detail: 'low'` |
| coffee house and shop | `awning`, `kafeneioSet` | chairs outside |

### Props

- `trireme(b, at, rotY, { slip, oars, mast })`: 37 × 5.5 m, bow at +Z. Afloat, y 0 is the water and the keel is 1.2 m below. `slip: true` stands the keel on y 0
  with the oars ashore. The mast is down unless you ask. Modelled on the reconstruction Olympias: no trireme has been found.
- `roundship(b, at, rotY, { len, sail })`: a merchant ship about 18 m long under one square sail. `caique(b, at, rotY, { len, masts, sail, engine, beached, cargo, color, trim })`:
  12 to 18 m. `engine: true` from the 1920s, `cargo` is the colour of jars on deck. Oars and hulls go below the water: on dry land use `slip` or `beached`.
- `pithos(b, at, rotY, { h, sunk, lying, lid })`: a storage jar. `sunk` buries it to the shoulder, `lying` lays it on its side, as in a grave.
- `updraughtKiln(b, at, rotY, { d, form: 'round' | 'rect', state: 'whole' | 'open' | 'ruin', lit })`: 1.5 to 5 m, stoked from +Z. Potters' kilns are round and 1.5 to 2.5 m across, tile kilns `'rect'` and large.
- `kafeneioSet(b, at, rotY, { chairs, square, top, seed })`. `currantFloor(b, w, d, at, rotY, { strip, covers, fresh })`: 1830 on.

### Palette

`porosStone` (the soft yellow limestone of Corinth), `citadelStone` (hard grey limestone), `corinthTile` (pale buff tiles, about 670 BC to AD 400), `currantDry`, `awningCanvas`.
Of the older colours: `marble`, `terracotta`, `coppi` (later curved tiles), `brickOrange`, `stucco`, `limewash`, `frescoRed`, `egyptianBlue`, `terraRossa`, `bathaScrub`.

### Triangle costs

| piece | triangles |
|---|---|
| `cyclopean`, a face 8 × 4 m: boulders, polygonal, coursed | 540, 300, 60 |
| the same: block 9 × 4.5 × 3 m in boulders on four sides; 40 × 8 × 6 m | 2,080; 2,920 |
| `corbelVault`; cut open; `body: false`; outside in boulders | 230; 120; 170; 2,060 |
| `tholosTomb`; open | 1,020; 1,610 |
| `megaronHearth` with four columns; one column | 670; 120 |
| `orderColumn` Doric: `'low'`, `'normal'`, `'high'`; `'normal'` in drums | 44, 108, 530; 130 |
| Ionic; Corinthian, the same three | 94, 202, 1,100; 80, 204, 1,020 |
| `entablature` Doric, 6 columns in a run; round 6 × 15; the same `'low'` | 310; 2,020; 280 |
| each triglyph, with its pegs and slabs | about 25 |
| `entablature` Doric over 71 columns of a stoa; `'low'` | 3,430; 330 |
| `entablature` Ionic, a run of 4; `'low'` | 340; 44 |
| `pediment`; with ornaments | 41; 140 to 180 |
| `tileRoof` 8 × 6 m `'low'`: gable, hip, shed | 108, 164, 54 |
| the same at `'normal'`: corinthian; laconian | 190, 330, 110; 400, 690, 220 |
| `tileRoof` on a temple 22 × 54 m; with antefixes; on a stoa 165 × 25 m with them | 780; 1,170; 1,570 |
| `cavea`, 20 rows; 34 and 21 rows | 3,060; 4,840 |
| `cloisonne`, a face 8 × 4 m with a window; a block 8 × 5 × 5 m | 560; 1,040 |
| `tileDome`; `eaves: 'flat'`, `column: false` | 1,540; 1,220 |
| `sachnisi`; straight struts and shutters; no struts, no roof | 270; 210; 110 |
| `awning`; striped | 40; 90 |
| `trireme`; on a slip | 1,160; 950 |
| `roundship`; `caique`; with cargo | 330; 200 to 240; 410 |
| `pithos`; `sunk` | 210; 70 |
| `updraughtKiln` | 100 to 250 |
| `kafeneioSet` with two chairs; with four | 180; 280 |
| `currantFloor` 10 × 9 m; 30 × 20 m | 120; 440 |

### Pitfalls

- **Boulders are the dearest wall.** Lay them with `only` on the sides that are seen, and use a plain `b.box` inside. A thick wall
  built against a bank needs one side.
- **Small stones stand out.** Boulders reach up to 0.22 m from the face of the wall. Keep doors, steps and signs that much clear.
- **Width over the cornice.** A pediment and roof fit the cornice, not the columns: add `t` and twice `out`, as in the example.
- **A roof under a pediment.** End the roof short of the front, with `wall: false`, or its last tiles poke through the raking cornice.
- **Column centres.** `xs` and `zs` are centres in the space of the `b.entablature` call. The end triglyphs move to the corner by themselves.
- **Second rows.** The columns inside a stoa or behind a front are never looked at: `detail: 'low'` halves the cost of a long building.
- **Long stoas.** An entablature over 71 columns costs 3,400. Draw the front with `only: ['+z']` and leave out the back, which was a wall, or use `'low'`.
- **Corbelling is not arching.** No keystone and no wedge-shaped stones before the Hellenistic period: use `corbelVault`, not `b.archway`.
- **The mound of a tomb** covers its chamber closely. A smaller `mound` than the default lets the stone show through.
- **Collision.** `corbelVault`, `tholosTomb` and `cavea` take `collide: true`. For the rest set your own `b.collider`, as with the other pieces.

## Accuracy

This is a learning tool. Dates, terms and claims on the card must be right for **the region**:
what was true of Florence in 1450 was not true of York.

- Model the *typical* building of its type and decade, not a fantasy version. Proportions matter
  more than ornament: storey heights, roof pitch (thatch is steep, about 50°; slate can be 30°;
  lead is nearly flat), window size and spacing.
- Where the brief names a landmark cameo, model it on that building and credit it in `modelledOn`.
- `summary`: two to four plain sentences. Say what it is, why it looks the way it does (materials,
  technology, money, who built it), and what changed from the stage before. No purple prose.
- `lookFor`: three to five features a beginner can find on the model, each with the correct term
  as `label`, a one-sentence `note`, and an `at` anchor placed on or just outside that feature
  (the gallery shows anchors as pink dots; check they sit where they should).
- `influences`: ids from the region's `influences.ts` where one clearly applies. Leave it out
  rather than cite a loose fit.
- Writing style: British spelling, no em dashes, no exclamation marks, no "iconic".

## Files

```
packages/region-<region>/src/lineages/<lineage>/
  index.ts            default export: the Lineage (id, name, role, plotSize, stages)
  01-<building>.ts    one file per building, exporting a BuildingDef
  02-<building>.ts
  shared.ts           optional local helpers
```

## Preview loop

Start the dev server with `pnpm dev` (http://127.0.0.1:5173).

```
node tools/shot.mjs <lineage> <buildingId> [views]   # default views: iso,front
node tools/shot.mjs <lineage> <buildingId> iso,back,eye,top,side
node tools/shot.mjs <lineage> all                     # every stage
node tools/shot.mjs <lineage> row                     # the whole lineage side by side
node tools/shot.mjs italy/<lineage> <buildingId>      # a lineage of another region
node tools/shot.mjs <lineage> <buildingId> iso --closed      # the closed form of a building with a cut-away
node tools/shot.mjs <lineage> <buildingId> iso --variant=1   # as built on a plot other than the main one
```

PNGs land in `shots/<lineage>/` (or `shots/<region>/<lineage>/`). The tool queues itself: at most
three screenshots run at a time however many people are calling it, so a shot can take a minute
when the machine is busy. If an image comes back blank or shows an error from someone else's
file, run it again. **Open them and look.** Check against this list:

1. Does it read instantly as the building type and period? Would it be confused with its neighbours
   in the lineage?
2. Is anything floating, sunk, inside-out, z-fighting, or missing a face? Are roofs seated on walls?
3. Do windows and doors sit on the wall surfaces and face outward? Is the back as finished as the front?
4. Is the scale right against the 1.7 m figure? Doors about 2 m, storeys 2.4 to 4 m.
5. Are the pink feature anchors on the features they name?
6. Does it fit the white plot outline?

Iterate until each building passes, then shoot the `row` and check the lineage tells its story:
the sequence should show clear, legible change from stage to stage.

Type-check with `pnpm typecheck`.

The dev server reloads the gallery whenever any source file is saved, which spoils a screenshot in
progress. If several people or agents are editing at once, run a second server with reloading off
(`NO_HMR=1 pnpm --filter @ah/town exec vite --port 5174`) and point the tool at it:
`GALLERY_URL=http://127.0.0.1:5174 node tools/shot.mjs …`. It still reads every file fresh on each
shot.

## Timing

A lineage's `index.ts` lists its stages. Besides `from`, a stage can say when its type stopped
being built (`builtUntil`) and what became of it if nothing replaced it in time (`end`: renewed,
ruined or cleared; a renewal can have a `spread`, the years over which the plots are rebuilt one by
one instead of all at once). Ruins need no modelling: any building can be shown as its own ruin. The rules
are set out under "Timing rules" in `docs/LINEAGES.md`.

## What a ruin keeps

The town shows an abandoned building as a model of its own, made from the pieces of the building that
stood there (`packages/kit/src/ruin.ts`). Nothing needs to be drawn for it. The kit reads the model
and does this:

- **Walls become walls with a thickness.** A solid box drawn as the body of a house becomes four
  walls round an open floor. A panel against another is its facing. The upright faces are found in
  whatever way they were drawn (boxes, outlines, bags of triangles).
- **Windows and doors become holes.** Glass, dark panels, shutters and door leaves on the face of a
  wall are cut through it. Frames and sills break with the wall round them.
- **The top breaks as the material breaks.** Stone and concrete in steps, brick course by course, mud
  brick to a soft ridge; a timber house leaves posts, sills and its hearth. The kind comes from
  `materials` in the building's definition, first things first, so list the walls before the roof.
- **What lies on top goes**: roofs, upstairs floors, rafters. Columns snap, some stand, and a beam
  stays only where two supports under it still do. Nothing is left touching nothing: whatever has no
  way down to the ground is taken out.
- **What fell is there**: a bank of rubble inside and along the foot of the walls, loose blocks,
  column drums, tiles and charred timbers, coloured as the walls they came from.
- **It ages.** A fresh wreck for 14 years, a roofless shell to 90, broken walls to 420, then low
  stumps and mounds (`RUIN_AGES`). Grass, bushes and ivy take a wet country's ruins; sand drifts into
  a dry one's (`barren` on the site).
- A low broad solid on the ground (a platform, a podium, a flight of steps: at most 1.7 m high and
  2.5 m or more both ways) is solid ground. It is not broken down, nor is the next one lying on it,
  and what stands on it is measured from its top. Walls on a slope follow the slope.

Three things the builder cannot guess, and you must say:

- **What is solid ground though it is tall.** The builder cannot tell a crag from the body of a
  house: both are big blocks. Wrap in `b.solid(() => { … })` living rock, cliffs and crags, earth
  (banks, mounds, ramparts, embankments, ramps), filled podia, platforms and terraces taller than
  1.7 m, quays and moles, dams, the solid base of a keep. It is never broken down, and what stands
  on it falls into stumps on top of it. Never wrap the walls of anything with rooms in it: they
  would stand for ever.
  Where a wall is drawn among solid ground (the parapet on a bank, the railing round a terrace),
  wrap the wall in `b.fabric(() => { … })` inside the `b.solid`: it breaks down as walls do and
  stands on the solid ground beside it. Outside `b.solid` it changes nothing.

- **What is carried off.** Wrap it in `b.loose(() => { … })`: every person and animal; goods and
  movable furniture (jars, sacks, bales, barrels, trestle stalls, benches that can be lifted, tools,
  ladders); cloth and paper (awnings, tents, washing, flags, hanging signs, lanterns); vehicles and
  boats; smoke, steam and fire. It is gone from the ruin, whole. Without this the ruin keeps its
  shoppers for a century, cut off at the knee.
- **What outlasts the building.** Wrap it in `b.lasting(() => { … })`: living plants (trees, hedges,
  vines, crops in the plot) and stone markers in the open air (gravestones, steles, obelisks, stone
  lanterns, statues out of doors). It stands whole in the ruin and is not weathered, as long as it
  stands on the ground or on solid ground: a tree on a roof terrace goes with the roof, and a tree on
  a crag goes too unless the crag is marked solid.

Everything else is fabric and needs no mark: walls, roofs, floors, doors, stairs, ovens, troughs,
built counters and benches, fences, wells, paving, fixed machinery. When unsure, leave it as fabric.

All three return what the function returns, so the whole body of a helper can be wrapped:

```ts
function porter(b: Builder, at: Vec3) {
  return b.loose(() => {
    b.cyl(0.2, 1.3, P.doorBlue, { at, rTop: 0.16, segs: 6 });
    b.sphere(0.15, 0xe0b89a, { at: [at[0], at[1] + 1.45, at[2]], segs: 6 });
  });
}
```

Mark the helper that draws, not each call to it. `b.tree`, `b.figure` and the kit's own animals,
vehicles, boats and trees are marked already. Where the two are nested, loose wins: a shrub in a tub
on a cart goes with the cart. A helper that writes triangles into a bag makes no piece of its own;
the mark goes round the call that empties the bag, so keep loose things in a bag of their own.

See any building as its ruin with `--ruin` (`--ruin=dry` for a dry country) in `tools/shot.mjs`, and
say how old the ruin is with `--years=N`; in the gallery, `&ruin=1&years=200`. From `apps/town`,
`npx tsx tools/ruin-report.ts <region> [lineage] [building] [--all]` makes every ruin at four ages,
compares its triangles with the building's, and lists lumps that hang in the air, rubble that spills
beyond the building, and ruins that cost far more than the building did.
