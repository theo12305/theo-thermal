# Theo Thermal

An arcade drilling game for phone and computer. Steer a dwarf driller through the rock layers of 15 real
and 6 invented boreholes, from a mineral spring in Stuttgart to Mount Everest, and bring up heat for the towns
above. New sites open on a geological world map.

## Install it on your phone

Open **https://theo12305.github.io/theo-thermal/** in Chrome and choose **Install app** (or **Add to Home
screen**) in the menu. It opens full screen with its own icon and works offline after the first visit.
Progress is saved on the phone.

This needs GitHub Pages: in **Settings > Pages**, set **Source** to **GitHub Actions** once. On a free
GitHub plan the repository also has to be public.

## Drill sites

| Site | Modelled on | Depth | Bottom temperature | Stars to open |
| --- | --- | --- | --- | --- |
| Bad Cannstatt | Hofrat-Seyffer-Quelle | 477 m | 28 °C | 0 |
| Böblingen | Borehole B2 | 675 m | 37 °C | 2 |
| Bruchsal | Geothermal well GB2 | 2,542 m | 135 °C | 4 |
| Bad Urach | Research borehole Urach 3 | 4,445 m | 170 °C | 6 |
| Krafla | IDDP-1, Iceland | 2,100 m | 900 °C (magma) | 3 |
| Chicxulub | IODP hole M0077A, Mexico | 1,335 m | 67 °C | 4 |
| Larderello | Venelle-2, Italy | 2,909 m | 500 °C | 5 |
| Lake Vostok | Hole 5G, Antarctica | 3,769 m | -3 °C | 7 |
| Olkaria | OW-703, Kenya | 2,200 m | 330 °C | 8 |
| San Andreas | SAFOD, California | 3,997 m | 115 °C (estimate) | 10 |
| Habanero | Cooper Basin, Australia | 4,421 m | 245 °C | 12 |
| KTB | Main hole, Bavaria | 9,101 m | 265 °C | 14 |
| Songke-2 | Songliao Basin, China | 7,018 m | 241 °C | 17 |
| Bertha Rogers | Oklahoma, USA | 9,583 m | 246 °C | 20 |
| Kola | SG-3, Russia | 12,262 m | 180 °C | 24 |

Six more sites follow after Kola. **These boreholes are invented**, at real places with real rocks. Target depths, most
layer depths and all bottom temperatures are made up or rough estimates.

| Site | What is real there | Invented depth | Stars to open |
| --- | --- | --- | --- |
| Grand Canyon | Layer order and thicknesses of the canyon wall | 2,000 m | 26 |
| Dallol | Salt and potash in the Danakil rift | 3,000 m | 29 |
| Vredefort | Largest known impact crater | 6,000 m | 32 |
| Oman Mantle | Ocean crust and mantle pushed onto land | 9,000 m | 35 |
| Yellowstone | Magma top at about 3.8 km | 3,800 m | 38 |
| Mount Everest | Marine limestone, Yellow Band, schist, gneiss | 16,000 m | 42 |

Sources: [NPS rock ages](https://www.nps.gov/articles/000/grcatime-numeric-ages.htm) and Wikipedia (Grand Canyon),
[Frontiers in Earth Science 2023](https://www.frontiersin.org/articles/10.3389/feart.2023.1250702/full) (Dallol), Wikipedia (Vredefort),
[Oman Drilling Project, hole CM1](https://confit.atlas.jp/guide/event/jpgu2018/subject/SCG54-P08/date) (Oman),
[Rice University 2025](https://news.rice.edu/news/2025/inside-yellowstones-fiery-heart-rice-researchers-map-volatile-rich-cap-offering-clues) (Yellowstone),
[Eos](https://eos.org/features/how-to-build-the-worlds-highest-mountain) (Everest).

Depths are real metres, but thin layers are stretched and thick ones squeezed so that each can be played.
The rock layers at Urach down to the Buntsandstein follow the published log. Many layer boundaries at the
other sites, surface temperatures, and the exact order of the lowest layers at Böblingen, are rounded
estimates. The towns and their homes are part of the game, not of the real projects.

Each site has three stars: reach the target, warm 10 homes, warm all 20. Stars open new sites. Casing points
let the next hole start deeper, for 30% less pay. The drilling problems below: artesian water, swelling anhydrite, lost
circulation in karst, bit balling in clay, salt washout, gas kicks, faults, sticky warm ice, magma, liquid
sulfur and (the good one) thermal water. Above 180 °C the drilling mud wears out faster.

Sources: [Stuttgart mineral water](https://baedertmp.stuttgart.de/fileadmin/pdf/156895.pdf),
[geothermal energy in Stuttgart](https://bosscon.de/downloads/AfU_2005-01_Geothermie.pdf),
[Urach boreholes, LGRB](https://produkte.lgrb-bw.de/docPool/c616_data.pdf),
[Urach 3 temperatures](https://pangea.stanford.edu/ERE/pdf/IGAstandard/ISS/2003Germany/III/2_1.ten.pdf),
[Bruchsal wells](https://geothermal-energy-journal.springeropen.com/articles/10.1186/s40517-020-00179-4),
[borehole damage cases](https://docplayer.org/52079406-Schadensfallanalyse-von-erdwaermesondenbohrungen-in-baden-wuerttemberg.html).

Sources for the world sites: Krafla: [IDDP-1, GRC](https://publications.mygeoenergynow.org/grc/1034801.pdf).
Chicxulub: [IODP Proceedings 364](https://publications.iodp.org/proceedings/364/101/364_101.html). Larderello:
World Geothermal Congress 2020, paper 14106. Lake Vostok: Annals of Glaciology papers on hole 5G. Olkaria:
GRÓ Geothermal Training Programme reports. San Andreas: USGS and Williams et al. 2004. Habanero: Soma et al.,
Stanford Geothermal Workshop 2004, and the ARENA field development plan. KTB: Erzinger, geothermal school in
Turkey 2003. Songke-2: China Geology and related papers on well SK-2. Bertha Rogers:
[AOGHS](https://aoghs.org/technology/anadarko-basin-depth). Kola: Gorbatsevich 2010 and Wikipedia.

## What players learn about the rocks

`rocks.js` holds a rounded age and a short text on how it formed for every layer. The rock you are in is always shown
while drilling, and the field book lists all layers of the site. Ages follow the geological time scale. Sources for
single sites: Vostok ice ages from [USGS OFR 02-266](https://pubs.usgs.gov/of/2002/ofr02-266/pdf/ofr02-266.pdf), the
Shahezi beds from [EGU21-6969](https://meetingorganizer.copernicus.org/EGU21/EGU21-6969.html), Kola from Gorbatsevich
2010, the Chicxulub granite from [this dating study](https://eprints.gla.ac.uk/241254), the San Andreas arkose from
[this study](https://digitalcommons.usu.edu/geology_facpub/87). The others are general knowledge, rounded, and not
checked against a source for each layer.

## World map

`map/world.webp` shows geological provinces and plate boundaries, simplified and recoloured from Hasterok et
al. 2022, *New Maps of Global Geological Provinces and Tectonic Plates*
([data](https://doi.org/10.5281/zenodo.5093930), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
Coastlines are from Natural Earth (public domain). It is a Miller projection; `place()` in `game.js` puts the
pins on it from each site's longitude and latitude.

## Every hole is different

At each casing point you pick one of three bonuses that last for this hole only. Holes come with a condition,
such as an old pipe or a night shift. A site with three stars opens five contract levels, each harder and
better paid. Hard rock blunts the bit, wild steering makes a crooked hole that drags, salt can grab the pipe,
walls crumble below about 2,500 m, and the hammer can set off small earthquakes in fault zones. Deeper down,
gas and water are hidden: watch for the bubbles and drops above them. Conditions (`COND`) and bonuses (`BOON`)
are lists in `geology.js`; saves store conditions by position.

## Balance

The heat exchanger goes in by itself after drilling. A straight hole multiplies the heat by 0.7 to 1.5 (`straightPay`
in `game.js`). Four drilling muds (`MUD`) each suit different rock: brine for salt and clay, heavy mud for water and
gas, polymer mud for hard rock, bentonite for the rest. `FITS` holds the best one per site, measured with a simulated
player. All upgrades cost the same per level (`COST`). Upgrades that were removed are listed in `OLD` and refunded.

## Towns

Each of the 21 towns has its own homes (`HOUSE` in `game.js`), landmarks and life. People, newspapers and headlines are
invented and live in `towns.js`. Tap a house on the start screen to hear them. The field book collects postcards. Coins buy four buildings per town, and the
temperature you reach decides which ones: bath from 25 °C, greenhouse from 40 °C, heating or cooling plant from
70 °C, power plant from 120 °C. Swelling anhydrite, earthquakes and gas kicks crack homes or spoil the mood, and
the mood changes your pay. Town facts come from
[USGS](https://earthquake.usgs.gov/learn/parkfield/town.html) (Parkfield),
[GFZ](https://www.gfz.de/en/section/geomechanics-and-scientific-drilling/infrastructure/ktb-deep-crustal-lab) (KTB),
[Landsvirkjun](https://landsvirkjun.com/powerstations/krafla) (Krafla),
[KenGen](https://geothermalspa.kengen.co.ke/) (Olkaria) and Wikipedia. The drawings are simplified, and the
number of homes is invented.

## Sound

The game makes every sound itself, without recordings: grinding that fits the rock and the state of the bit,
echo that grows with depth, a warning sound for each danger, a background for each town, and music that turns
darker on the way down. The note button switches only the music off.

## Controls

| Phone | Computer | Action |
| --- | --- | --- |
| Drag | Mouse, arrow keys, or A / D | Steer |
| Hammer button | Space | Use the hammer when it is full |
| Back or pause button | Esc or P | Pause |

## Change the game

Rocks, sites, finds and drilling problems are lists in `geology.js`; the game itself is `game.js`. It is plain HTML and JavaScript with no build step. Run `python3 -m http.server` in this folder and open
http://localhost:8000. Every push to `main` publishes the new version, and open apps
reload themselves when no hole is being drilled. Raise `VERSION` and edit `NEWS` in `game.js` to show players what is new. New sites go at the end of the list, because saved progress is stored by position. A new file has to be added to the
`FILES` list in `sw.js` to work offline, and to the copy step in `.github/workflows/pages.yml`.

The fonts are Lilita One and Nunito; their licenses are in `fonts/`.
