/* Theo Thermal: the geology. Drill sites, rocks, finds and drilling problems. Edit here, game.js picks it up.

   A layer has r = rock (see ROCK), d = real depth of its top in metres, p = where it starts in the game
   (thin layers are stretched and thick ones squeezed so that each can be played), n = name, s = one line.
   Real end depths and temperatures: Hofrat-Seyffer-Quelle (Stuttgart), Boeblingen B2, Bruchsal GB2, Urach 3.
   The Urach Mesozoic follows the published borehole log. Boundaries at the other sites are rounded estimates. */
const GEO = {
  // c, k, h = main, dark and light colour. v = drilling speed. b = what blocks the way. o = what can turn up.
  ROCK: {
    loess:  { c: '#d9a45b', k: '#c48c44', h: '#e8bd7c', v: 1.05, b: 'cobble', o: ['snake', 'snake', 'scatter'] },
    grav:   { c: '#c9a56e', k: '#a98650', h: '#e6cfa0', v: 1.05, b: 'cobble', o: ['snake', 'scatter', 'scatter', 'water'] },
    schilf: { c: '#9a8a5a', k: '#7d6f45', h: '#bdae7c', v: 1, b: 'bed', o: ['snake', 'gate', 'water', 'zig'] },
    gips:   { c: '#b4483c', k: '#96352f', h: '#8fa08a', v: 1, b: 'bed', o: ['anhy', 'anhy', 'trap', 'clay', 'water', 'snake', 'gate'] },
    leach:  { c: '#b4483c', k: '#96352f', h: '#8fa08a', v: 1.05, b: 'bed', o: ['snake', 'clay', 'gate', 'water', 'zig'] },
    keup:   { c: '#a9564a', k: '#874038', h: '#93a58f', v: 1, b: 'bed', o: ['snake', 'clay', 'clay', 'gate', 'anhy', 'water'] },
    letten: { c: '#8a7c43', k: '#6f6333', h: '#b3a45e', v: 1, b: 'bed', o: ['snake', 'clay', 'water', 'gate', 'zig'] },
    omk:    { c: '#6f8fa3', k: '#54748a', h: '#9fbac9', v: .97, b: 'bed', o: ['cave', 'cave', 'water', 'water', 'gate', 'snake'] },
    mmk:    { c: '#d6a3a3', k: '#b87f83', h: '#f3dcda', v: 1.05, b: 'chert', o: ['salt', 'salt', 'anhy', 'trap', 'pillars', 'snake'] },
    umk:    { c: '#7f8f8d', k: '#62726f', h: '#aebcb6', v: .97, b: 'bed', o: ['snake', 'gate', 'zig', 'pillars'] },
    bunt:   { c: '#a63a24', k: '#842a14', h: '#d06a45', v: .93, b: 'quartz', o: ['scatter', 'pillars', 'water', 'snake', 'fault'] },
    rotl:   { c: '#7d2f2b', k: '#5e1f1f', h: '#b06050', v: .93, b: 'clast', o: ['scatter', 'pillars', 'fault', 'snake', 'zig'] },
    gneis:  { c: '#56485f', k: '#3b2f45', h: '#8d7c95', v: .9, b: 'gneiss', o: ['scatter', 'pillars', 'fault', 'fault', 'hot', 'snake'] },
    tert:   { c: '#7d8a78', k: '#63705f', h: '#a5b09c', v: 1.08, b: 'septaria', o: ['clay', 'clay', 'fault', 'gas', 'gas', 'snake', 'scatter', 'zig'] },
    dogg:   { c: '#6b5f58', k: '#524841', h: '#95877b', v: 1.05, b: 'bed', o: ['clay', 'clay', 'snake', 'gate', 'zig'] },
    lias:   { c: '#4d5560', k: '#383f4a', h: '#78828f', v: 1.05, b: 'bed', o: ['clay', 'gas', 'snake', 'scatter', 'gate'] }
  },
  // cas = casing points and end = target, both in game metres; bot = real target depth; t = [surface, bottom] in degrees C
  SITES: [
    { n: 'Bad Cannstatt', sub: 'Stuttgart, mineral springs', end: 420, bot: 477, t: [10, 28], mul: 1, cas: [95, 305],
      about: 'Mineral water under pressure, karst and natural CO₂. Modelled on the Hofrat Seyffer spring: 477 m deep, about 28 °C at the bottom.',
      l: [
        { r: 'grav', d: 0, p: 0, n: 'Neckar gravel', s: 'River cobbles and spring limestone' },
        { r: 'leach', d: 12, p: 14, n: 'Gipskeuper', s: 'Red marl. The gypsum up here is already dissolved' },
        { r: 'letten', d: 34, p: 60, n: 'Lettenkeuper', s: 'Thin beds from an old swamp. It seals the water below' },
        { r: 'omk', d: 54, p: 95, n: 'Upper Muschelkalk', s: 'Karst limestone full of mineral water. Hold on!', x: ['gas'] },
        { r: 'mmk', d: 134, p: 190, n: 'Middle Muschelkalk', s: 'Salt and anhydrite. Keep it dry' },
        { r: 'umk', d: 200, p: 265, n: 'Lower Muschelkalk', s: 'Wavy limestone from a stormy sea floor' },
        { r: 'bunt', d: 245, p: 305, n: 'Buntsandstein', s: 'Desert river sandstone with quartz pebbles' },
        { r: 'rotl', d: 440, p: 375, n: 'Rotliegend', s: 'Red rubble from a vanished mountain range' },
        { r: 'gneis', d: 470, p: 400, n: 'Crystalline basement', s: 'The old crust. Nearly there!' } ] },
    { n: 'Böblingen', sub: 'Gipskeuper country', end: 480, bot: 675, t: [9, 37], mul: 1.15, cas: [195, 365],
      about: 'A thick Gipskeuper with real anhydrite. Leaking heat probes here lifted houses by up to about half a metre. The B2 borehole found basement at 675 m and 37 °C.',
      l: [
        { r: 'loess', d: 0, p: 0, n: 'Loess loam', s: 'Ice Age dust. The mole lives here' },
        { r: 'schilf', d: 6, p: 10, n: 'Schilfsandstein', s: 'Sand from a Triassic river delta' },
        { r: 'gips', d: 25, p: 40, n: 'Gipskeuper', s: 'Red marl with anhydrite. Stay dry!' },
        { r: 'letten', d: 125, p: 165, n: 'Lettenkeuper', s: 'Old swamp. Very big salamanders' },
        { r: 'omk', d: 145, p: 195, n: 'Upper Muschelkalk', s: 'Caves and fractures. Mud disappears here' },
        { r: 'mmk', d: 225, p: 270, n: 'Middle Muschelkalk', s: 'Rock salt. Bring brine and a pretzel' },
        { r: 'umk', d: 285, p: 335, n: 'Lower Muschelkalk', s: 'Wavy limestone from a stormy sea floor' },
        { r: 'bunt', d: 330, p: 365, n: 'Buntsandstein', s: 'Desert river sandstone with quartz pebbles' },
        { r: 'rotl', d: 590, p: 435, n: 'Rotliegend', s: 'Red rubble from a vanished mountain range' },
        { r: 'gneis', d: 668, p: 462, n: 'Crystalline basement', s: 'The old crust. Nearly there!' } ] },
    { n: 'Bruchsal', sub: 'Upper Rhine Graben', end: 560, bot: 2542, t: [11, 135], mul: 1.4, cas: [250, 385],
      about: 'The crust is torn open here and the heat is close. Faults, gas and salty water at 135 °C. Modelled on the Bruchsal geothermal plant, 2,542 m deep.',
      l: [
        { r: 'grav', d: 0, p: 0, n: 'Rhine gravel', s: 'Alpine cobbles, delivered by the river' },
        { r: 'tert', d: 60, p: 40, n: 'Tertiary graben fill', s: 'Over a kilometre of sticky marl, cut by faults' },
        { r: 'lias', d: 1650, p: 250, n: 'Jurassic', s: 'Black shale. It smells of oil' },
        { r: 'keup', d: 1800, p: 290, n: 'Keuper', s: 'Colourful marl, now 1,800 m down' },
        { r: 'omk', d: 2030, p: 335, n: 'Muschelkalk', s: 'Fractured limestone. Watch your mud' },
        { r: 'bunt', d: 2150, p: 385, n: 'Buntsandstein', s: 'Hot water in the cracks. This is why we came', x: ['hot', 'hot', 'fault'] },
        { r: 'rotl', d: 2440, p: 490, n: 'Upper Permian', s: 'Broken red rubble with the hottest water', x: ['hot', 'hot'] } ] },
    { n: 'Bad Urach', sub: 'Swabian Alb', end: 640, bot: 4445, t: [9, 170], mul: 1.7, cas: [140, 330, 450], dragon: 1,
      about: 'Unusually hot ground beside an extinct volcano field. The Urach 3 research borehole reached 4,445 m and 170 °C. Nobody has explained all of the heat.',
      l: [
        { r: 'grav', d: 0, p: 0, n: 'Valley gravel', s: 'Limestone rubble from the Alb cliffs' },
        { r: 'dogg', d: 13, p: 16, n: 'Middle Jurassic', s: 'Dark, sticky clay. Keep the bit clean' },
        { r: 'lias', d: 288, p: 90, n: 'Lower Jurassic', s: 'Black shale and sea monsters' },
        { r: 'keup', d: 395, p: 140, n: 'Keuper', s: 'Red and green marl. Dinosaurs above, anhydrite below' },
        { r: 'letten', d: 653, p: 200, n: 'Lettenkeuper', s: 'Old swamp. Very big salamanders' },
        { r: 'omk', d: 668, p: 220, n: 'Upper Muschelkalk', s: 'Thermal water for the spa. Do not spill it', x: ['hot', 'gas'] },
        { r: 'mmk', d: 743, p: 270, n: 'Middle Muschelkalk', s: 'Salt and anhydrite. Keep it dry' },
        { r: 'umk', d: 800, p: 305, n: 'Lower Muschelkalk', s: 'Wavy limestone from a stormy sea floor' },
        { r: 'bunt', d: 841, p: 330, n: 'Buntsandstein', s: 'Only about 50 m thick here' },
        { r: 'rotl', d: 896, p: 365, n: 'Permian and Carboniferous', s: 'A hidden basin, 700 m of red rubble' },
        { r: 'gneis', d: 1602, p: 450, n: 'Gneiss', s: 'Hot, hard and folded. It smells of smoke' } ] }
  ],
  FIND: [ // in = rocks it turns up in
    { id: 'mam', in: ['grav', 'loess'], w: 'river gravel and loess', n: 'Mammoth tooth', t: 'Ice Age river gravels around Stuttgart really do hold these.' },
    { id: 'tra', in: ['grav'], site: 0, w: 'gravel of Bad Cannstatt', n: 'Leaf in travertine', t: 'Mineral springs coated Ice Age leaves with limestone in Bad Cannstatt.' },
    { id: 'sha', in: ['tert'], w: 'Tertiary graben fill', n: 'Shark tooth', t: 'The Upper Rhine Graben was an arm of the sea about 30 million years ago.' },
    { id: 'bel', in: ['dogg', 'lias'], w: 'Jurassic', n: 'Belemnite', t: 'The hard inner tip of a squid-like animal. Once taken for thunderbolts.' },
    { id: 'amm', in: ['dogg', 'lias'], w: 'Jurassic', n: 'Golden ammonite', t: 'In dark Jurassic clay, shells are often replaced by pyrite.' },
    { id: 'ich', in: ['lias'], w: 'Lower Jurassic', n: 'Ichthyosaur', t: 'Holzmaden, near Bad Urach, is world famous for these marine reptiles.' },
    { id: 'pla', in: ['keup'], w: 'Keuper', n: 'Plateosaurus claw', t: 'This early dinosaur is known from many skeletons found at Trossingen.' },
    { id: 'gyp', in: ['gips', 'leach', 'keup'], w: 'Gipskeuper', n: 'Gypsum crystal', t: 'Anhydrite plus water makes gypsum, and up to about 60% more volume.' },
    { id: 'mas', in: ['letten'], w: 'Lettenkeuper', n: 'Mastodonsaurus skull', t: 'An amphibian several metres long. A famous skeleton came from Kupferzell.' },
    { id: 'cer', in: ['omk'], w: 'Upper Muschelkalk', n: 'Ceratite', t: 'An ammonoid with wavy sutures, used to date the Upper Muschelkalk.' },
    { id: 'enc', in: ['omk'], w: 'Upper Muschelkalk', n: 'Sea lily', t: 'Encrinus liliiformis. An animal related to starfish, dressed as a flower.' },
    { id: 'sal', in: ['mmk'], w: 'Middle Muschelkalk', n: 'Salt cube', t: 'Rock salt from this layer is mined near Heilbronn.' },
    { id: 'chi', in: ['bunt'], w: 'Buntsandstein', n: 'Chirotherium track', t: 'A “hand beast” footprint. The thumb is really the outer toe.' },
    { id: 'aga', in: ['rotl'], w: 'Rotliegend', n: 'Agate', t: 'Silica filled gas bubbles in Permian lava, band by band.' },
    { id: 'gar', in: ['gneis'], w: 'basement', n: 'Garnet', t: 'Grew deep in the crust, under high pressure and heat.' },
    { id: 'dra', in: [], w: 'very, very deep under Bad Urach', n: 'Dragon scale', t: 'Explains the Urach heat anomaly. Peer review pending.' }
  ],
  HAZ: [ // drilling problems. tip = what Theo shouts the first times
    { id: 'water', n: 'Artesian water', tip: 'Blue is water under pressure. Go around, hammer it, or bring heavy mud!', t: 'Water sealed under tight rock shoots up the hole. The springs of Bad Cannstatt and Berg deliver more than 500 litres per second. Heavy mud holds it back.' },
    { id: 'anhy', n: 'Swelling anhydrite', tip: 'White is anhydrite. Fine when dry. Never touch it wet!', t: 'With water it turns to gypsum and swells for years. In Böblingen and Staufen, leaking boreholes lifted houses by tens of centimetres.' },
    { id: 'cave', n: 'Lost circulation', tip: 'Karst cave! The mud runs away in there. Get through fast!', t: 'In karst the drilling mud vanishes into caves and cracks, and cuttings no longer come up. Heavy mud makes it worse.' },
    { id: 'clay', n: 'Bit balling', tip: 'Sticky clay! Wiggle left and right to clean the bit!', t: 'Wet clay cakes onto the bit until it only polishes the rock. Salty mud makes clay less sticky.' },
    { id: 'salt', n: 'Salt washout', tip: 'Rock salt! Without brine the hole washes out and the bit wanders.', t: 'Fresh mud dissolves rock salt and the hole gets far too wide. Drillers switch to mud that is already full of salt.' },
    { id: 'gas', n: 'Gas kick', tip: 'Bubbles! Gas ahead. Do NOT hammer it. Heavy mud holds it down.', t: 'Gas pushes the mud out of the hole, which lets in even more gas. In Cannstatt it is CO₂ from deep in the crust. In graben marl and black shale it can burn.' },
    { id: 'fault', n: 'Fault zone', tip: 'A fault! Broken rock pushes the bit sideways. Steer against it!', t: 'The rock was torn and shifted here. At Bruchsal single steps measure 20 to 350 m. Bad for a straight hole, good for hot water.' },
    { id: 'hot', n: 'Thermal water', tip: 'Orange is hot water in cracks. That one we want!', t: 'What geothermal drillers hope for. At Bruchsal it is 135 °C at 2,542 m and carries about 130 g of salt per litre.' }
  ],
  MUD: [
    { id: 'bent', n: 'Bentonite', t: 'Full tank. No special powers.' },
    { id: 'brine', n: 'Salt brine', t: 'Safe in rock salt, and clay sticks less. Tank 15% smaller.' },
    { id: 'heavy', n: 'Heavy mud', t: 'Holds back water and gas. Slower, and caves swallow twice as much.' }
  ],
  RANK: [[0, 'Trainee'], [400, 'Rig hand'], [1200, 'Driller'], [3000, 'Shift leader'], [6500, 'Drilling engineer'], [12000, 'Chief geologist'], [20000, 'Legend of the deep']]
};
