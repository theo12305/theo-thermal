# Theo Thermal

An arcade drilling game for phone and computer. Steer a dwarf driller through the rock layers of
south-west Germany, catch embers, dodge artesian water, never let anhydrite get wet, and bring up heat
for a snowy village.

## Install it on your phone

Open **https://theo12305.github.io/theo-thermal/** in Chrome and choose **Install app** (or **Add to Home
screen**) in the menu. It opens full screen with its own icon and works offline after the first visit.
Progress is saved on the phone.

This needs GitHub Pages: in **Settings > Pages**, set **Source** to **GitHub Actions** once. On a free
GitHub plan the repository also has to be public.

## Controls

| Phone | Computer | Action |
| --- | --- | --- |
| Drag | Mouse, arrow keys, or A / D | Steer |
| Hammer button | Space | Use the hammer when it is full |
| Back or pause button | Esc or P | Pause |

## Change the game

It is plain HTML and JavaScript with no build step. Run `python3 -m http.server` in this folder and open
http://localhost:8000. Every push to `main` publishes the new version. A new file has to be added to the
`FILES` list in `sw.js` to work offline, and to the copy step in `.github/workflows/pages.yml`.

The fonts are Lilita One and Nunito; their licenses are in `fonts/`.
