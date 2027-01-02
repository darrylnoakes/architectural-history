import * as THREE from 'three';

/**
 * Shared colour palette (sRGB hex). Named after the real building material so
 * that building code reads like a specification: `b.box(6, 3, 4, P.limewash)`.
 * Tones are deliberately soft and slightly desaturated for the model-town look.
 */
export const P = {
  // --- earth & vegetable materials
  thatch: 0xc9a85c,
  thatchOld: 0x9c8552,
  reed: 0xb8a468,
  turf: 0x7c9a54,
  wattle: 0xb99b6b,
  daub: 0xd8c39a,
  cob: 0xd9b98a,
  mud: 0x8a6f52,
  earth: 0x9b8262,
  // --- timber
  oak: 0x7a5a3a,
  oakDark: 0x4a3626,
  oakSilver: 0xa39a8a,
  timberBlack: 0x2e2a28,
  pine: 0xc79a62,
  larch: 0xb98f6a,
  cedar: 0xa9764f,
  shingle: 0x8d7355,
  weatherboard: 0xe9e4d6,
  // --- renders & plasters
  limewash: 0xf1ead8,
  plaster: 0xe8dcc0,
  ochreWash: 0xe2b86c,
  pinkWash: 0xe3b4a0,
  stucco: 0xeee6d2,
  pebbledash: 0xd6ccb4,
  whiteRender: 0xf4f1ea,
  // --- stone
  limestone: 0xd9cfb4,
  limestoneWarm: 0xdcc48e,
  bathStone: 0xe4cf9c,
  sandstone: 0xc9a377,
  sandstoneRed: 0xb5735a,
  gritstone: 0x8f8672,
  granite: 0x9a9a98,
  flint: 0x6f7378,
  rubble: 0xa89f8c,
  ragstone: 0xb9b4a0,
  marble: 0xeeeae2,
  portland: 0xe9e6dc,
  // --- Italian stones and plasters
  travertine: 0xe6dcc3,
  tufa: 0xb89f76,
  peperino: 0x8d8a80,
  pietraSerena: 0x8a9096,
  pietraForte: 0xb39a6b,
  marbleGreen: 0x3f5a4a,
  marbleRed: 0xa5524a,
  marbleYellow: 0xd9b25f,
  porphyry: 0x6e2f3a,
  intonacoOchre: 0xe3b25c,
  intonacoSienna: 0xc9773f,
  intonacoRose: 0xdc9f86,
  intonacoRed: 0xb4533c,
  intonacoCream: 0xf0dfb4,
  cotto: 0xb86a48,
  coppi: 0xc47a50,
  terracottaPainted: 0xb5402e,
  mudbrick: 0xc2a074,
  cypress: 0x2f4a36,
  olive: 0x8a9a72,
  // --- French stones, renders and roofs
  pierreBlonde: 0xe6dabb,
  craie: 0xeeeadc,
  gresRose: 0xc98f7a,
  meuliere: 0xb99c70,
  torchis: 0xdcc69c,
  enduitGris: 0xd9d4c6,
  briqueNord: 0xa44e39,
  tuilePlate: 0xa55c40,
  ardoise: 0x4c5767,
  zincParis: 0x94a1a9,
  voletGris: 0xaab4b4,
  voletBleu: 0x6f8ea6,
  voletVert: 0x5f8068,
  // --- American bark, stone, boards, roofs and paint
  barkSheet: 0x8a7458,
  barkOld: 0x6f6252,
  rushMat: 0xb9a878,
  fieldstone: 0xa39c8b,
  fieldstoneWarm: 0xb5a586,
  brownstone: 0x7a5646,
  indianaLimestone: 0xd9d3c2,
  hewnLog: 0x8b7257,
  chinking: 0xdbd3c0,
  clapboard: 0xefece2,
  clapboardBuff: 0xd9c9a0,
  clapboardGrey: 0xaeb4b0,
  barnRed: 0x8c3329,
  shutterGreen: 0x2f4a3a,
  cedarShake: 0x8f7960,
  tinRoof: 0x8f989b,
  tinRoofRed: 0x8a4034,
  asphaltShingle: 0x5d5a55,
  aluminiumSiding: 0xdfe3df,
  vinylSiding: 0xe3dccb,
  stainless: 0xc4ccd1,
  porcelainEnamel: 0xf3f2ec,
  rust: 0x8a4b32,
  rustDark: 0x5e3a2c,
  neonRed: 0xe5483c,
  neonBlue: 0x4f9fe0,
  schoolBus: 0xe6a92b,
  // --- Chinese (Jiangnan) earths, plasters, bricks, tiles, timber finishes and stones
  rammedEarth: 0xae9572,
  mudPlaster: 0xc4ad88,
  whitewash: 0xeeede6,
  whitewashAged: 0xd5d2c6,
  greyBrick: 0x8a8d8c,
  greyBrickDark: 0x63676a,
  greyTile: 0x4b5054,
  greyTileLight: 0x6e7479,
  lacquerRed: 0xa13a2c,
  lacquerBrown: 0x5e3a26,
  lacquerBlack: 0x2a2523,
  tungOilWood: 0x9a6e44,
  glazeYellow: 0xd6a536,
  glazeGreen: 0x3f7a55,
  templeYellow: 0xd8a750,
  templeRed: 0x9c3a2e,
  taihuStone: 0xa7a9a4,
  jinshanGranite: 0xb8b2a6,
  wukangStone: 0x8a6a68,
  qingLimestone: 0x8f979a,
  bamboo: 0xa9b06a,
  /** Paper pasted behind lattice: a pane, so some are lit at night (see `Builder.lattice`). */
  paperWindow: 0xece0c2,
  /** Translucent oyster-shell panes of Jiangnan lattice: a pane, lit at night like paper. */
  shellWindow: 0xd9d4c4,
  paddy: 0x86ab4e,
  paddyWater: 0x7fa6a0,
  mulberry: 0x5d8a3e,
  // --- Chinese twentieth century
  brickShikumenRed: 0x9e4f3c,
  shanghaiPlaster: 0xb3ada0,
  cementRender: 0xa9a8a0,
  tileWhite: 0xeef0ee,
  tileMosaic: 0xc9cfc6,
  /** Blue reflective curtain glass of the 1990s: use with `mat: 'glass'` (lit bay by bay at night). */
  glassBlue: 0x3f7fa8,
  sloganRed: 0xc0352b,
  steelRoofBlue: 0x3b679c,
  // --- Japanese roofs, timber, plasters, stone, cloth and paint
  /** Fresh reed or miscanthus thatch (kaya), and the same after twenty years. */
  kayaThatch: 0xb79c66,
  kayaThatchOld: 0x857860,
  /** Cypress-bark roofing (hiwadabuki), dark chocolate brown. */
  hiwada: 0x5c4737,
  /** Thin split shingles (kokerabuki), weathered. */
  kokera: 0x8c7c69,
  /** Smoked grey clay tile, silvery when new, darker and duller with age. */
  ibushiTile: 0x868d92,
  ibushiTileOld: 0x6b7072,
  hinoki: 0xe0c592,
  hinokiAged: 0xa48e70,
  /** Weathered cedar boarding, grey-brown. */
  sugiBoard: 0x8c7865,
  /** Charred cedar boarding. */
  yakisugi: 0x393432,
  keyaki: 0x84654b,
  shikkui: 0xf3f1ea,
  shikkuiAged: 0xdbd7ca,
  kuroShikkui: 0x35363b,
  tsuchikabe: 0xb9996c,
  jurakuWall: 0xc6ab7c,
  /** Iron-oxide red on town-house timber: dull, brownish. */
  bengara: 0x7d4a3c,
  /** Shrine vermilion: orange-red. */
  shuNuri: 0xd05636,
  ishigaki: 0x9d998e,
  ishigakiMoss: 0x868b72,
  /** The dark square tiles of a namako wall (the joints are `shikkui`). */
  namako: 0x565c61,
  tatami: 0xbcb87e,
  /** Paper of shoji screens: a pane, so some are lit at night (see `Builder.lattice`). */
  shojiPaper: 0xf4eedc,
  norenIndigo: 0x2f3f61,
  norenBrown: 0x704c38,
  haniwa: 0xc98b5e,
  fukiishi: 0xa8a69c,
  // --- Japanese twentieth century and landscape
  mortarGrey: 0xb5b1a7,
  totanBlue: 0x4b7596,
  totanRed: 0xa4594c,
  totanRust: 0x875840,
  kawaraBlue: 0x305d90,
  kawaraBrown: 0x6e4434,
  tileBrownMansion: 0x95674d,
  sidingBeige: 0xd8ccb4,
  sidingGrey: 0xa8acac,
  danchiCream: 0xe8e1ca,
  giyofuWhite: 0xf2f0e7,
  giyofuBlue: 0x87abc0,
  vendingRed: 0xc9352d,
  shinkansenWhite: 0xf1f2ec,
  shinkansenBlue: 0x2d5096,
  moss: 0x6e8444,
  rakedGravel: 0xd4d0c5,
  paddyGreen: 0x7eb144,
  paddyStubble: 0xc9b475,
  // --- Indian (Braj and the Doab) stones, plasters, bricks, tile and metal
  /** Sandstone of the Sikri quarries: a deep, dull rose-red, never orange. */
  sikriRed: 0xa25a4c,
  sikriRedDark: 0x7f463e,
  /** The Mathura sculptors' stone: the same red, flecked with cream (seen from any distance, a paler, pinker red). */
  mathuraSpotted: 0xb47464,
  buffSandstone: 0xd6bd92,
  dholpurBeige: 0xdcc8ab,
  makrana: 0xf0f0ed,
  makranaAged: 0xe2dcca,
  /** Burnished lime plaster, and lime wash gone grey and yellow in the rains. */
  chunam: 0xf3ebda,
  limewashOld: 0xd3cab1,
  /** Earth, straw and dung plaster of a Doab village: greyer and paler than `mudPlaster` (China). */
  gobarPlaster: 0xbcaa8d,
  mudWall: 0xa58d6e,
  dungFloor: 0x9d8a6b,
  /** The big flat bricks of the Kushan centuries, the thin ones of the Mughals and the machine-pressed ones of the Raj. */
  kushanBrick: 0xb2684b,
  lakhauri: 0xba7056,
  rajBrick: 0xa34b3a,
  /** Half-round and flat country tile. */
  khaprail: 0x9c6149,
  kiln: 0x8c4a36,
  glazeBlue: 0x2b8fa8,
  glazeTileGreen: 0x3a8c5c,
  glazeTileYellow: 0xe0ac35,
  kalashGold: 0xd8a63c,
  ghatStone: 0xb58a74,
  algaeGreen: 0x66754a,
  // --- Indian cloth, colour and paint
  saffron: 0xe5822e,
  sindoor: 0xc93a24,
  marigold: 0xf0a51e,
  pwdYellow: 0xdfba62,
  distemperPink: 0xe2b3a9,
  distemperGreen: 0xb5cdb0,
  distemperBlue: 0xa9c5d3,
  islamicGreen: 0x23784f,
  // --- Indian twentieth century and after
  terrazzo: 0xc9c0af,
  /** Kota limestone paving: grey-green. */
  kotaStone: 0x8b968c,
  /** Thin slabs of polished red stone hung on concrete. */
  claddingRed: 0x9c4a3c,
  rccGrey: 0xa5a39b,
  cementPatch: 0x8f8d86,
  giSheet: 0xa3abae,
  giSheetRust: 0x926650,
  sintexBlack: 0x25272a,
  tarpBlue: 0x2f6cae,
  acpSilver: 0xc3c9cd,
  /** Reflective glazing of the 1990s and after: use with `mat: 'glass'`. */
  mirrorGlass: 0x5f8590,
  hoardingRed: 0xd0322c,
  hoardingYellow: 0xf2c52c,
  // --- Indian land
  riverSand: 0xd8cbab,
  mustardField: 0xdcc435,
  wheatGreen: 0x84ab4e,
  wheatRipe: 0xd6b45e,
  // --- Egyptian earths and mud brick
  /** Wet Nile mud, and the black silt the flood leaves on the fields. */
  nileMud: 0x6f5d4a,
  floodSilt: 0x51443a,
  /** Bricks of river mud and chopped straw: grey-brown, never the red-brown of baked brick; paler and greyer dried and old. */
  mudBrickEgypt: 0x9e8769,
  mudBrickPale: 0xb9a68a,
  mudPlasterNile: 0xc3af91,
  limewashNile: 0xefe8d9,
  // --- Egyptian stones
  /** Limestone of the Theban hills: warm cream, weathering honey. */
  thebanLimestone: 0xe4d3ac,
  cliffLimestone: 0xdcc2a1,
  /** The sandstone of Gebel el-Silsila, of which nearly every temple south of Dendera is built. */
  silsilaSandstone: 0xccb184,
  silsilaSandstoneDark: 0xab926c,
  aswanGranite: 0xb27b6c,
  greyGranite: 0x7b797c,
  basaltBlack: 0x3d3c3f,
  /** Calcite, translucent and banded: small shrines and paving. */
  egyptianAlabaster: 0xeddfc0,
  gypsumWhite: 0xf3efe4,
  // --- Egyptian paint, metal and plants
  egyptianBlue: 0x376a9a,
  /** Glazed ware, blue-green (`faience` is the white Italian and French kind). */
  faienceBlue: 0x4fa6a2,
  reliefRed: 0xa84c3a,
  reliefYellow: 0xd9a748,
  reliefGreen: 0x52865f,
  giltElectrum: 0xe4c971,
  cedarMast: 0x8b5e42,
  palmLog: 0x8e7659,
  reedMat: 0xc3ac74,
  papyrusGreen: 0x7e9b50,
  linenSail: 0xe9dfc8,
  // --- Roman, Cairene and later Egypt
  romanBrickEgypt: 0xa0705a,
  /** Striped masonry: a soft brick red against pale cream. */
  ablaqRed: 0xb27560,
  ablaqCream: 0xeaddbb,
  cairoLimestone: 0xddcba2,
  stuccoIvory: 0xf0e7d1,
  mashrabiyaWood: 0x573c2a,
  doorTurquoise: 0x44989a,
  hajjBlue: 0x62a1c7,
  khedivalOchre: 0xdcb16b,
  shutterGreenNile: 0x4d745a,
  redBrickInfill: 0xb0705a,
  concreteRaw: 0xaaa69d,
  // --- Egyptian land and water
  desertSand: 0xdcc59c,
  desertGravel: 0xbaaa8f,
  berseemGreen: 0x639c3f,
  caneGreen: 0x80ad45,
  wheatStubble: 0xd0b670,
  cottonField: 0x8a9f69,
  nileWater: 0x728c74,
  nileFlood: 0x8f7152,
  // --- Levantine stones and earths (the hills, the foothills and the coastal plain)
  /** Hard hill limestone: a pale cream-grey that weathers honey and grey, neither yellow nor white. */
  mizziLimestone: 0xcfc3a8,
  /** The softer, whiter building stone of the hills, for dressed and royal work. */
  melekeLimestone: 0xe0d5bc,
  /** The chalky crust over the soft rock of the foothills, and the same rock freshly cut underground. */
  nariChalk: 0xdad2bf,
  chalkCut: 0xebe6d9,
  /** Cemented dune sand of the coast: a brownish, sandy yellow. */
  kurkarSandstone: 0xbfa274,
  /** Stones picked off the fields: grey, lichened, unworked. */
  fieldStone: 0xb0a793,
  basaltGalilee: 0x514e4c,
  /** Sun-dried brick of tell earth: grey-brown. */
  mudBrickCanaan: 0xa38e73,
  mudPlasterLevant: 0xc2b091,
  limePlasterLevant: 0xe8dfcb,
  /** Hydraulic plaster of old cisterns and pools: grey, with a pink cast from crushed pottery. */
  cisternPlaster: 0xb8a9a0,
  terraRossa: 0x96523a,
  hamraSoil: 0xb66a42,
  rendzinaSoil: 0xb6ac99,
  cedarBeam: 0x7c5a41,
  // --- Levantine floors and painted plaster
  mosaicWhite: 0xe5dece,
  mosaicBlack: 0x47433f,
  mosaicRed: 0xa35c49,
  mosaicOchre: 0xc89f5e,
  mosaicBlue: 0x748898,
  frescoRed: 0x984636,
  frescoOchre: 0xd1a256,
  // --- Levantine houses, 1100 to 1920
  /** Lime plaster on vaulted roofs and inside them: a warm white, greyed by rain. */
  vaultPlaster: 0xe0d7c4,
  shutterBlueLevant: 0x6c97aa,
  doorGreenLevant: 0x4f7d6b,
  /** Machine-made interlocking roof tiles shipped from Marseilles: a clear orange-red. */
  marseillesTile: 0xc4623f,
  // --- Levantine twentieth century and after
  silicateBrick: 0xd6d1c4,
  whiteCityPlaster: 0xebe6d9,
  whiteCityCream: 0xe5d9bd,
  /** Sprayed cement plaster of the housing estates of the 1950s: a dull grey-cream. */
  shikunPlaster: 0xcbc3b1,
  /** Thin sawn stone hung on concrete: flat and pale. */
  stoneCladding: 0xdfd3ba,
  tinSheet: 0xa2a6a4,
  asbestosSheet: 0xa7a69e,
  stockadeTimber: 0x997b58,
  khakiCanvas: 0x9b8f67,
  /** Woven black goat hair of a herder's tent. */
  goatHair: 0x37322f,
  /** The dark glass of a solar water heater: never lit at night. */
  solarGlass: 0x27313f,
  // --- Levantine land and plants
  oliveLeaf: 0x7f8c69,
  citrusLeaf: 0x40693a,
  vineLeaf: 0x7a9747,
  winterGrass: 0x87a158,
  summerGrass: 0xcbbb85,
  /** Low thorny scrub of grazed hills: a grey-green. */
  bathaScrub: 0x8a9069,
  wadiGravel: 0xc2b8a5,
  barleyField: 0xd4be83,
  // --- fired clay
  brickRed: 0xa9573f,
  brickOrange: 0xc0714a,
  brickDark: 0x7a3f33,
  brickYellow: 0xd2b574,
  brickBlue: 0x5a5f72,
  brickBuff: 0xcfb58f,
  romanTile: 0xc46f4a,
  tileRed: 0xb5593c,
  tileBrown: 0x8c5a40,
  terracotta: 0xc9744f,
  faience: 0xf2ead6,
  // --- roofing
  slate: 0x5b6470,
  slateBlue: 0x4f5d70,
  stoneSlate: 0x9a927c,
  lead: 0x8e969c,
  copperGreen: 0x7fb5a0,
  zinc: 0x9aa3a8,
  asphalt: 0x4a4a4c,
  // --- metal & glass
  iron: 0x3c4046,
  castIron: 0x2f3438,
  steel: 0x8a949c,
  aluminium: 0xc5ccd0,
  bronze: 0x7d6240,
  gold: 0xd9b04a,
  glass: 0x9ec4d4,
  glassDark: 0x34485a,
  glassGreen: 0x8fbfb0,
  windowDark: 0x2c3540,
  windowLit: 0xf2d98a,
  // --- concrete & modern
  concrete: 0xb9b6ae,
  concreteDark: 0x8e8b84,
  concreteWhite: 0xdedbd2,
  tarmac: 0x4b4d50,
  paving: 0xbcb5a4,
  cobble: 0x8f8a7e,
  cladWhite: 0xf0efea,
  cladGrey: 0x6f757b,
  cladRed: 0xb5443a,
  cladBlue: 0x3f6f9c,
  cladYellow: 0xe0b33c,
  cladGreen: 0x5c8f6a,
  solar: 0x1f2a44,
  // --- paint
  white: 0xf5f3ee,
  cream: 0xefe5c8,
  black: 0x262626,
  doorRed: 0x8f2f2a,
  doorGreen: 0x2f5a44,
  doorBlue: 0x2f466b,
  doorBlack: 0x24262a,
  doorYellow: 0xd8a93a,
  postRed: 0xc23b2e,
  // --- Greek stone, tile and drying grounds
  porosStone: 0xcdb98c, // the soft yellowish limestone of Corinth: temples and most dressed work
  citadelStone: 0x9a958a, // hard grey limestone: cyclopean and polygonal walls, thresholds, castles
  corinthTile: 0xd9c39b, // pale buff fired clay: public roofs, about 670 BC to AD 400
  currantDry: 0x3a2a35, // dried currants
  awningCanvas: 0xb9793f, // faded orange canvas
  // --- landscape
  grass: 0x8fae62,
  grassDry: 0xa8ad6c,
  meadow: 0x9dba68,
  hedge: 0x587a40,
  leaf: 0x6f9a4c,
  leafDark: 0x4d7340,
  leafAutumn: 0xb98f3c,
  bark: 0x6a5240,
  water: 0x6fa7b8,
  sand: 0xdccf9f,
  gravel: 0xb5ad9b,
  chalk: 0xf0eee4,
  soil: 0x6e5740,
  crop: 0xd4c06a,
} as const;

export type PaletteName = keyof typeof P;

const _c = new THREE.Color();
const _d = new THREE.Color();

/** Lighten (amount > 0) or darken (amount < 0) a colour. amount is roughly -1..1 lightness. */
export function tint(color: number, amount: number): number {
  _c.setHex(color, THREE.SRGBColorSpace).offsetHSL(0, 0, amount);
  return _c.getHex(THREE.SRGBColorSpace);
}

/** Blend two colours. t = 0 gives a, t = 1 gives b. */
export function mix(a: number, b: number, t: number): number {
  _c.setHex(a, THREE.SRGBColorSpace);
  _d.setHex(b, THREE.SRGBColorSpace);
  _c.lerp(_d, t);
  return _c.getHex(THREE.SRGBColorSpace);
}
