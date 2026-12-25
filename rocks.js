/* What the player can learn about each rock. HOW = how a kind of rock forms. AGES = one line per site in the order of
   GEO.SITES, one entry per layer: 'age' or ['age', kind], when the kind is not the usual one for that rock.
   Ages are rounded. M = million years, B = billion years. */
const HOW = {
  loess: ['Wind-blown dust', 'Ice Age storms carried this dust from bare plains and dropped it here. It makes very good farmland.'],
  sand: ['Loose sand', 'Rivers and wind wear rock down to grains. Buried deep enough, this sand can turn to sandstone.'],
  grav: ['River gravel', 'A river rolled these stones until they were round. The faster the water, the bigger the stones it can carry.'],
  sst: ['Sandstone', 'Old sand, glued together by minerals. Water can flow through the gaps between the grains.'],
  marl: ['Marl', 'A mix of clay and lime from plains that flooded and dried out again. The red colour is rust: iron that met air.'],
  letten: ['Thin mixed beds', 'Clay, sand, dolomite and a little coal in thin layers. They show how the coast moved back and forth.'],
  lime: ['Limestone', 'Shells and lime mud from a warm, shallow sea. Rainwater slowly dissolves it, so caves grow in it. That is called karst.'],
  evap: ['Salt rocks', 'A shallow sea dried up. First gypsum settles out, then rock salt, and the bitter potash salts last.'],
  rubble: ['Red rubble', 'When mountains rise, rain tears them down again. The rubble collects in basins, and iron paints it red.'],
  gneis: ['Gneiss', 'Rock that was squeezed and heated deep in the crust until its minerals lined up in bands. It changed without melting.'],
  clay: ['Clay and mudstone', 'The finest mud sinks only in calm water. Clay keeps water out, so it often seals the rock below.'],
  shale: ['Black shale', 'Mud from water without oxygen. Dead plankton did not rot there. With heat and time it can turn into oil and gas.'],
  ice: ['Ice', 'Snow, squeezed by the snow above it. The air bubbles are tiny samples of the air from the time it fell.'],
  wice: ['Warm ice', 'The Earth warms the ice sheet from below. Near the melting point the ice gets soft and its crystals grow large.'],
  lakeice: ['Frozen lake water', 'This ice never fell as snow. Water from the hidden lake froze onto the bottom of the ice sheet.'],
  lava: ['Basalt', 'Runny lava from the mantle that cooled fast at the surface. Most of the ocean floor is made of it.'],
  hyal: ['Glassy breccia', 'Lava that met ice or water shattered into splinters of glass. It tells us that a glacier was here.'],
  dyke: ['Dykes and sills', 'Magma that pushed into cracks and froze there. It cooled slowly enough to grow small crystals.'],
  contact: ['Baked rock', 'Magma close by cooks the rock around it. New, very hard minerals grow in the heat.'],
  ash: ['Ash and tuff', 'Hot volcanic ash fell or raced down the slopes and was pressed into stone. That stone is called tuff.'],
  trach: ['Trachyte', 'Thick, pale lava, common where a continent is torn apart. Its cracks can hold steam.'],
  suev: ['Impact breccia', 'A mix of broken rock and drops of glass. It forms only when an asteroid hits.'],
  melt: ['Impact melt', 'The hit of an asteroid melts rock in seconds. Afterwards it freezes into a dark, hard sheet.'],
  gran: ['Granite', 'Magma that cooled slowly, kilometres down. It had time to grow crystals that you can see: quartz, feldspar and mica.'],
  phyl: ['Slate and schist', 'Old sea mud, pressed and heated under mountains. Tiny mica flakes line up, so it splits into shiny sheets.'],
  flysch: ['Flysch', 'Layers of sand and mud from avalanches under the sea, in front of growing mountains.'],
  green: ['Greenish old basalt', 'Old lava, changed by heat and hot water. New minerals such as chlorite and hornblende make it green to black.'],
  coal: ['Coal beds', 'Swamp plants that sank into mud before they could rot. Time and pressure turned them into coal and gas.'],
  red: ['Red beds', 'Sand and mud from rivers and dry plains. Red means that the iron in it rusted in the air.'],
  deep: ['Old sea floor', 'Lime and mud from a sea long before the dinosaurs, buried kilometres deep.'],
  fault: ['Fault rock', 'Two blocks of crust slide past each other here and grind the rock to rubble and clay. Water loves such cracks.'],
  marble: ['Marble', 'Limestone that was heated and pressed until its crystals grew new. Here, old sea floor.'],
  gabbro: ['Gabbro', 'The same magma as basalt, but cooled slowly far below. That is why its crystals are big.'],
  mantle: ['Mantle rock', 'Most of the Earth is made of rock like this. It is full of green olivine, and you hardly ever see it at the surface.'],
  sinter: ['Geyser stone', 'Hot springs carry dissolved silica. When the water cools, the silica stays behind as white crust.'],
  rhyo: ['Rhyolite', 'Very thick lava, rich in silica. If it cools too fast for crystals, it becomes black glass: obsidian.'],
  fric: ['Friction glass', 'The crust jerked so fast that rock melted by friction and froze at once. Its long name is pseudotachylite.']
};
const KIND = { schilf: 'sst', gips: 'marl', leach: 'marl', keup: 'marl', omk: 'lime', umk: 'lime', mmk: 'evap', bunt: 'sst', rotl: 'rubble', tert: 'clay', dogg: 'clay', lias: 'shale', dol: 'dyke', pyro: 'ash' }; // usual kind for a rock of GEO.ROCK, if it has another name
const AGES = [
  ['Ice Age', '237 M', '240 M', '242 M', '244 M', '246 M', '250 M', '290 M', 'over 320 M'],                                              // Bad Cannstatt
  ['Ice Age', '233 M', '237 M', '240 M', '242 M', '244 M', '246 M', '250 M', '290 M', 'over 320 M'],                                      // Böblingen
  ['Ice Age', '45 to 5 M', '190 M', '230 M', '243 M', '250 M', ['260 M', 'rubble']],                                                      // Bruchsal
  ['Ice Age', '170 M', '190 M', '230 M', '240 M', '242 M', '244 M', '246 M', '250 M', '300 M', 'over 320 M'],                             // Bad Urach
  ['under 100,000 years', 'Ice Age', 'Ice Age', 'Ice Age', 'baked today'],                                                                // Krafla
  ['under 50 M', '66 to 50 M', '66 M', '66 M', '334 M'],                                                                                  // Chicxulub
  ['over 50 M', '220 M', 'over 250 M', 'over 250 M', 'baked lately'],                                                          // Larderello
  ['up to a few 1,000 years', 'up to 140,000 years', '140,000 to 300,000 years', '300,000 to 420,000 years', 'over 420,000 years', ['refrozen later', 'lakeice']], // Lake Vostok
  ['youngest: 180 years', 'Ice Age', 'Ice Age', 'about 1 to 2 M', 'about 2 M'],                                                          // Olkaria
  [['the last few M', 'sand'], 'about 100 M', '65 to 50 M', ['old, crushed again', 'fault'], 'over 66 M', ['moving today', 'fault'], 'over 66 M'], // San Andreas
  [['Ice Age', 'sand'], 'about 110 M', '200 to 140 M', '300 to 250 M', 'about 320 M'],                                                    // Habanero
  ['squeezed 380 M ago', 'about 480 M', 'squeezed 380 M ago', ['broken often', 'fault'], 'about 480 M', ['broken often', 'fault'], 'squeezed 380 M ago'], // KTB
  ['Ice Age', 'about 90 M', 'about 100 M', 'about 105 M', '118 to 111 M', ['over 118 M', 'ash']],                                         // Songke-2
  ['270 M', ['300 M', 'rubble'], '310 M', ['over 330 M', 'deep'], ['480 M', 'lime']],                                                   // Bertha Rogers
  ['about 1.9 B', 'about 2 B', 'over 2 B', ['over 2 B', 'fault'], 'up to 2.4 B', '2.9 to 2.8 B'],                                         // Kola
  ['270 M', '275 M', ['315 to 280 M', 'red'], '340 M', ['506 M', 'clay'], '508 M', ['1,750 M', 'phyl']],                                  // Grand Canyon
  ['the last 130,000 years', 'the last 130,000 years', 'Ice Age', 'under 25 M', 'a few M', ['still hot today', 'dyke']],                  // Dallol
  ['young', 'over 3 B', ['2 B', 'fric'], 'over 3 B', ['2 B', 'suev'], 'over 3 B'],                                                        // Vredefort
  [['95 M', 'lava'], '95 M', ['95 M', 'gabbro'], ['95 M', 'mantle'], ['95 M and older', 'mantle'], 'over 95 M'],                          // Oman Mantle
  [['under 15,000 years', 'sinter'], ['170,000 to 70,000 years', 'rhyo'], '630,000 years', ['up to 2.1 M', 'ash'], 'under 2.1 M', 'half melted today'], // Yellowstone
  ['a few years', '470 M', ['about 500 M', 'marble'], 'about 500 M', 'about 20 M', 'baked 25 M ago', ['moving today', 'fault']]          // Mount Everest
];
for (const [i, S] of GEO.SITES.entries()) S.l.forEach((l, k) => { const q = [].concat(AGES[i][k]); l.age = q[0].replace(/ M\b/g, ' million years').replace(/ B\b/g, ' billion years'); l.how = HOW[q[1] || KIND[l.r] || l.r]; });
