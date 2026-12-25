# Theo Thermal

An arcade drilling game for phone and computer. Steer a dwarf driller through the real rock layers of
south-west Germany and bring up heat for four snowy towns.

## Install it on your phone

Open **https://theo12305.github.io/theo-thermal/** in Chrome and choose **Install app** (or **Add to Home
screen**) in the menu. It opens full screen with its own icon and works offline after the first visit.
Progress is saved on the phone.

This needs GitHub Pages: in **Settings > Pages**, set **Source** to **GitHub Actions** once. On a free
GitHub plan the repository also has to be public.

## Drill sites

| Site | Modelled on | Depth | Bottom temperature |
| --- | --- | --- | --- |
| Bad Cannstatt | Hofrat-Seyffer-Quelle | 477 m | 28 °C |
| Böblingen | Borehole B2 | 675 m | 37 °C |
| Bruchsal | Geothermal well GB2 | 2,542 m | 135 °C |
| Bad Urach | Research borehole Urach 3 | 4,445 m | 170 °C |

Depths are real metres, but thin layers are stretched and thick ones squeezed so that each can be played.
The rock layers at Urach down to the Buntsandstein follow the published log. Layer boundaries at the other
sites, and the exact order of the lowest layers at Böblingen, are rounded estimates.

Reach a site's target depth and warm 10 homes to open the next one. Casing points let the next hole start
deeper. Eight drilling problems wait below: artesian water, swelling anhydrite, lost circulation in karst,
bit balling in clay, salt washout, gas kicks, faults and (the good one) thermal water.

Sources: [Stuttgart mineral water](https://baedertmp.stuttgart.de/fileadmin/pdf/156895.pdf),
[geothermal energy in Stuttgart](https://bosscon.de/downloads/AfU_2005-01_Geothermie.pdf),
[Urach boreholes, LGRB](https://produkte.lgrb-bw.de/docPool/c616_data.pdf),
[Urach 3 temperatures](https://pangea.stanford.edu/ERE/pdf/IGAstandard/ISS/2003Germany/III/2_1.ten.pdf),
[Bruchsal wells](https://geothermal-energy-journal.springeropen.com/articles/10.1186/s40517-020-00179-4),
[borehole damage cases](https://docplayer.org/52079406-Schadensfallanalyse-von-erdwaermesondenbohrungen-in-baden-wuerttemberg.html).

## Controls

| Phone | Computer | Action |
| --- | --- | --- |
| Drag | Mouse, arrow keys, or A / D | Steer |
| Hammer button | Space | Use the hammer when it is full |
| Back or pause button | Esc or P | Pause |

## Change the game

Rocks, sites, finds and drilling problems are lists in `geology.js`; the game itself is `game.js`. It is plain HTML and JavaScript with no build step. Run `python3 -m http.server` in this folder and open
http://localhost:8000. Every push to `main` publishes the new version. A new file has to be added to the
`FILES` list in `sw.js` to work offline, and to the copy step in `.github/workflows/pages.yml`.

The fonts are Lilita One and Nunito; their licenses are in `fonts/`.
