/* Theo Thermal: arcade drilling. World units: 360 wide, 26 per game metre, y = 0 at the surface.
   Rocks, sites, finds and hazards live in geology.js. */
{
const $ = i => document.getElementById(i), W = 360, PM = 26, KEY = 'theo-thermal-v1', TAU = Math.PI * 2;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], cl = (v, a, b) => Math.max(a, Math.min(b, v));
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

const { ROCK, SITES, FIND, HAZ, MUD, RANK } = GEO;
for (const s of SITES) s.l = s.l.map(l => ({ ...ROCK[l.r], ...l }));
let SI = 0, SITE = SITES[0], LAY = SITE.l, END = SITE.end;
const setSite = i => { SI = i; SITE = SITES[i]; LAY = SITE.l; END = SITE.end; };
const layerAt = m => { let i = LAY.length - 1; while (i && m < LAY[i].p) i--; return i; };
const real = (m, S = SITE) => { let i = S.l.length - 1; while (i && m < S.l[i].p) i--; const a = S.l[i], b = S.l[i + 1] || { p: S.end, d: S.bot }; return a.d + (b.d - a.d) * cl((m - a.p) / (b.p - a.p), 0, 1); }; // game metres to real depth
const temp = (m, S = SITE) => { const d = real(m, S), q = S.tp || [[0, S.t[0]], [S.bot, S.t[1]]]; let i = 1; while (i < q.length - 1 && d > q[i][0]) i++; const [a, x] = q[i - 1], [b, y] = q[i]; return x + (y - x) * cl((d - a) / (b - a), 0, 1); };
const fmt = m => Math.floor(m).toLocaleString('en');
const UP = [
  { k: 'tank', n: 'Bigger mud tank', t: '+4 seconds of drilling', c: [90, 180, 320, 520] },
  { k: 'bit', n: 'Tougher bit', t: '+1 heart', c: [120, 260, 480, 800] },
  { k: 'mag', n: 'Ember magnet', t: 'Pulls embers from further away', c: [80, 170, 300, 500] },
  { k: 'ham', n: 'Hammer', t: 'Longer hammer, fills faster', c: [100, 220, 380, 600] }
];
const MIS = [ // new jobs go at the end, saves store the position
  { t: 'Drill 60 m deep', r: 60, f: g => g.dep >= 60 }, { t: 'Smash 4 boulders with the hammer', r: 80, f: g => g.smash >= 4 },
  { t: 'Drill 100 m without a scratch', r: 100, f: g => g.clean >= 100 }, { t: 'Get a 20 ember streak', r: 100, f: g => g.best >= 20 },
  { t: 'Drill through 2 anhydrite lenses dry in one hole', r: 120, f: g => g.dry >= 2 }, { t: 'Reach 250 m', r: 140, f: g => g.dep >= 250 },
  { t: 'Seal 2 artesian springs with the hammer', r: 150, f: g => g.seal >= 2 }, { t: 'Bring home 3 finds in one hole', r: 160, f: g => g.finds.length >= 3 },
  { t: 'Reach the basement in Bad Cannstatt', r: 220, f: g => g.site === 0 && g.max >= 400 }, { t: 'Clean a clogged bit by wiggling', r: 120, f: g => g.unball >= 1 },
  { t: 'Hold back a spring or gas with heavy mud', r: 150, f: g => g.held >= 1 }, { t: 'Drill through rock salt with brine', r: 180, f: g => g.brined >= 1 },
  { t: 'Cross 2 faults in one hole', r: 200, f: g => g.faults >= 2 }, { t: 'Reach rock hotter than 100 °C', r: 300, f: g => g.tmax >= 100 },
  { t: 'Tap thermal water 3 times in one hole', r: 350, f: g => g.hot >= 3 }, { t: 'Meet whoever heats Bad Urach', r: 600, f: g => g.why === 'dragon' },
  { t: 'Turn magma into glass (get wet first)', r: 400, f: g => g.glass >= 1 }, { t: 'Reach the lake under Antarctica', r: 500, f: g => SITE.bottom === 'lake' && g.why === 'target' },
  { t: 'Collect 15 stars', r: 600, f: () => allStars() >= 15 }, { t: 'Drill below 9,000 m', r: 800, f: g => g.dep >= 9000 }, { t: 'Finish the deepest hole on Earth', r: 1500, f: g => g.dep >= 12262 }
];
const HB = 'Frau Häberle', SAY = {
  start: [[HB, 'Drilling before eight? I am writing this down.'], ['Theo', 'Glück auf! Going down.'], [HB, 'My cat is looking at you. She is not impressed.'], ['Theo', 'Forward flow, return flow, here we go!']],
  rock: [['Theo', 'That was a boulder. It was not in the report.'], ['Theo', 'Ow. The bit! The good bit!'], ['Theo', 'The core log said “soft clay”!']],
  water: [['Theo', 'Artesian! Everybody up!'], [HB, 'There is a fountain in my begonias.'], ['Theo', 'Free shower. Now stay off the anhydrite!']],
  boom: [[HB, 'The church just went up twelve centimetres.'], [HB, 'My soup is sliding off the table, Theo.'], ['Theo', 'Water plus anhydrite. Nobody tell the insurer.']],
  dry: [['Theo', 'Dry as a permit application.'], ['Theo', 'Anhydrite passed. Nobody breathe out.']],
  ham: [['Theo', 'Hammer time! Literally, it is a down-the-hole hammer.'], ['Theo', 'Out of the way, rock!'], [HB, 'What is that NOISE?']],
  cave: [['Theo', 'Karst! There goes my mud!'], ['Theo', 'Who left a cave here?']],
  gas: [['Theo', 'Kick! Gas in the hole!'], [HB, 'It smells of eggs again, Theo.']], fire: [['Theo', 'Hammer plus gas. Noted.'], [HB, 'My eyebrows were NOT in the permit.']],
  held: [['Theo', 'Heavy mud. Worth every kilo.']], magma: [['Theo', 'HOT! Hot hot hot!'], [HB, 'Is that LAVA in the pipe, Theo?']], glass: [['Theo', 'Splash! Instant obsidian.']], sulf: [['Theo', 'The pipe is stuck in sulfur! Shake it!']],
  ball: [['Theo', 'The bit is a clay ball! Wiggle, wiggle!']], fault: [['Theo', 'Whoa, sideways!'], ['Theo', 'This rock has been through a lot.']],
  salt: [['Theo', 'The hole is dissolving! I should have brought brine.']], brine: [['Theo', 'Salty mud, salty rock. Perfect.']], hot: [['Theo', 'Thermal water! Jackpot!'], [HB, 'Is that a spa? I like spas.']], cas: [['Theo', 'Casing in, cement set. Next time we start here.']],
  mud: [['Theo', 'Mud is low! I need a barrel!']],
  tipH: [['Theo', 'The hammer is full. Tap it!']]
};

/* ---------- save ---------- */
const blank = () => ({ heat: 0, best: 0, cas: 0, from: 0, done: 0, won: 0, runs: 0 });
let sv = { coin: 0, heat: 0, up: { tank: 0, bit: 0, mag: 0, ham: 0 }, finds: [], mis: 0, runs: 0, mute: false, site: 0, mud: 0, seen: {}, st: SITES.map(blank) }; // heat = lifetime total
const num = v => Number.isFinite(v) && v >= 0 ? v : 0;
function load(o) { if (!o) return; for (const k of ['coin', 'heat', 'mis', 'runs']) sv[k] = num(o[k]); sv.mute = !!o.mute; for (const k in sv.up) sv.up[k] = Math.min(4, num(o.up && o.up[k])); sv.finds = FIND.map(f => f.id).filter(i => Array.isArray(o.finds) && o.finds.includes(i));
  if (Array.isArray(o.st)) { sv.st = SITES.map((s, i) => { const b = blank(), q = o.st[i] || {}; for (const k in b) b[k] = num(q[k]); b.cas = Math.min(b.cas, s.cas.length); b.from = Math.min(b.from, b.cas); return b; }); sv.mud = MUD[o.mud] ? o.mud : 0; for (const h of HAZ) sv.seen[h.id] = num(o.seen && o.seen[h.id]); sv.site = open(o.site) ? o.site : 0; }
  else { const a = sv.st[0]; a.heat = sv.heat; const S = SITES[0]; while (a.best < S.end - 1 && real(a.best + 1, S) <= num(o.best)) a.best++; a.cas = a.from = S.cas.filter(p => p <= a.best).length; a.won = num(o.won); a.runs = sv.runs; } // saves from before there were several sites
}
const stars = i => { const q = sv.st[i], w = warm(q.heat, SITES[i]); return (q.done > 0) + (w >= UNLOCK) + (w >= HOMES); }, allStars = () => SITES.reduce((n, _, i) => n + stars(i), 0);
const open = i => !!SITES[i] && (sv.st[i].runs > 0 || allStars() >= SITES[i].need), openSites = () => SITES.map((_, i) => i).filter(open), st = () => sv.st[SI];
const rank = h => { let i = RANK.length - 1; while (h < RANK[i][0]) i--; return i; };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch (e) {} };
const need = (i, S = SITE) => Math.round((80 + i * 26) * S.mul), HOMES = 20, UNLOCK = 10;                       // heat needed for house i
const warm = (h, S = SITE) => { let i = 0; while (i < HOMES && h >= need(i, S)) h -= need(i++, S); return i; };

/* ---------- sound ---------- */
let ac, master, nextNote = 0, step = 0, noiseBuf;
function audio() {
  if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ac = new A(); } catch (e) { return; } master = ac.createGain(); master.gain.value = sv.mute ? 0 : .5; master.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * .6, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
}
function tone(f, len, type, vol, to, at) { if (!ac || sv.mute) return; const t = at || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(master); o.start(t); o.stop(t + len + .02); }
function hiss(len, vol, f, at) { if (!ac || sv.mute) return; const t = at || ac.currentTime, s = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(); s.buffer = noiseBuf; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = .7; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(b).connect(g).connect(master); s.start(t); s.stop(t + len); }
const PENT = [0, 2, 4, 7, 9], hz = n => 261.6 * Math.pow(2, n / 12), scale = i => PENT[i % 5] + 12 * Math.floor(i / 5);
const BASS = [0, 0, 7, 0, -3, -3, 4, -3, -7, -7, 0, -7, -5, -5, 2, 5], LEAD = [0, 4, 7, 9, 7, 4, 2, 4, 0, 4, 9, 12, 9, 7, 4, 2];
function music() { // small polka-ish loop that speeds up with depth
  if (!ac || sv.mute || mode !== 'play' || paused) { nextNote = 0; return; }
  const dt = 60 / (118 + G.m * .08) / 2; if (nextNote < ac.currentTime) nextNote = ac.currentTime + .03;
  while (nextNote < ac.currentTime + .15) { const b = BASS[(step >> 1) % 16], tr = G.li % 3 * 2 - 2;
    if (step % 2 === 0) tone(hz(b + tr - 24), .16, 'triangle', .2, 0, nextNote); else hiss(.04, .05, 6000, nextNote);
    if (step % 8 < 6 && (step >> 5) % 2 === 1 || G.ham > 0) tone(hz(LEAD[step % 16] + tr), .1, 'square', .028, 0, nextNote);
    step++; nextNote += dt / (G.ham > 0 ? 1.5 : 1); }
}

/* ---------- run state ---------- */
let mode = 'home', G = null, paused = false, cam = -300, VH = 640, SC = 1, T = 0, shake = 0, stop = 0, parts = [], pops = [], lit = 0, spring = 0;
const cv = $('c'), keys = {}; let c = cv.getContext('2d');
const withCtx = (x, f) => { const k = c; c = x; f(); c = k; };
function fresh() { const u = sv.up, s = st(), m0 = s.from ? SITE.cas[s.from - 1] : 0, mud = MUD[sv.mud].id, tank = (20 + 4 * u.tank) * (mud === 'brine' ? .85 : 1);
  return { site: SI, kind: mud, m0, cas: s.from, x: 180, y: m0 * PM - 8, tx: 180, vx: 0, m: m0, max: m0, dep: real(m0), tmax: SITE.t[0], clean: 0, li: m0 ? layerAt(m0 + 1) - 1 : -1, hp: 3 + u.bit, hpM: 3 + u.bit, mud: tank, mudM: tank, heat: 0, chain: 0, best: 0, ch: 0, ham: 0, inv: 0, gey: 0, wet: 0, slow: 0, cave: 0, ball: 0, clog: 0, salt: 0, smash: 0, seal: 0, dry: 0, boom: 0, unball: 0, held: 0, brined: 0, faults: 0, hot: 0, glass: 0, tip: {}, finds: [], ents: [], gen: (m0 + 9) * PM, lastMud: m0, lastFind: m0, lastPat: '', trail: m0 ? [[180, -20], [180, m0 * PM - 8]] : [[180, -20]], t: 0, warn: 0, talkT: 0, noHit: true }; }

/* ---------- world generation ---------- */
const add = (t, x, y, o) => { const e = Object.assign({ t, x, y, r: 12, s: Math.random() * 9 }, o); G.ents.push(e); return e; };
function rock(x, y, r) { add('rock', x, y, { r: r || rnd(17, 25), k: LAY[layerAt(y / PM)].b }); }
function pattern() {
  const y = G.gen, m = y / PM, L = layerAt(m), R = LAY[L], hard = m / END;
  if (y / PM - G.lastMud > 64 + SITE.lv * 9) { G.lastMud = m; const x = rnd(60, 300); add('mud', x, y, { r: 17 }); if (m > 60) rock(x + (x > 180 ? -58 : 58), y + 8); G.gen += 90; return; }
  if (m - G.lastFind > 42 && m > 6) { G.lastFind = m; const o = FIND.filter(f => f.in.includes(R.r) && (f.site == null || f.site === SI)), miss = o.filter(f => !sv.finds.includes(f.id)), f = pick(miss.length ? miss : o); if (f) { const x = pick([46, 314]); add('find', x, y + 60, { r: 20, f }); rock(x + (x < 180 ? 62 : -62), y + 62, 18); G.gen += 150; return; } }
  const o = m < 9 ? ['snake'] : [...R.o, ...(R.x || [])], nb = LAY[L + 1], fits = h => !nb || y + h < nb.p * PM; // h keeps wide zones inside their rock
  let p = pick(o); if (p === G.lastPat) p = pick(o); if ((p === 'salt' || p === 'anhy' || p === 'trap') && !fits(260) || (p === 'clay' || p === 'wice') && !fits(140) || p === 'cave' && !fits(240)) p = 'snake'; G.lastPat = p;
  const em = (x, yy) => add('ember', cl(x, 24, 336), yy, { r: 11 });
  if (p === 'snake') { const a = rnd(50, 110), ph = rnd(0, TAU), n = 8 + (hard * 5 | 0); for (let i = 0; i < n; i++) em(180 + Math.sin(ph + i * .5) * a, y + i * 34); G.gen += n * 34 + 40; }
  else if (p === 'zig') { let x = pick([70, 290]); for (let k = 0; k < 2; k++) { const to = 360 - x; for (let i = 0; i < 5; i++) em(x + (to - x) * i / 5, y + k * 190 + i * 38); if (m > 40) rock(x, y + k * 190 + 110); x = to; } G.gen += 410; }
  else if (p === 'gate') { const gap = 128 - hard * 34 - SITE.lv * 4, gx = rnd(80, 280); for (let x = 14; x < 350; x += 42) if (Math.abs(x - gx) > gap / 2 + 14) { rock(x, y + 30, 20); if (R.b !== 'bed') G.ents[G.ents.length - 1].y += rnd(-8, 8); } for (let i = 0; i < 4; i++) em(gx, y - 34 + i * 38); G.gen += 190; }
  else if (p === 'scatter') { let px = 180; for (let i = 0; i < 4; i++) { let x = rnd(40, 320); if (Math.abs(x - px) < 60) x = (x + 150) % 320 + 20; rock(x, y + i * 88, rnd(17, 27)); em(x + (x > 180 ? -64 : 64), y + i * 88); px = x; } G.gen += 390; }
  else if (p === 'pillars') { const s = pick([0, 1]); for (let k = 0; k < 3; k++) { const lf = (k + s) % 2; for (let i = 0; i < 4; i++) rock(lf ? 24 + i * 44 : 336 - i * 44, y + k * 165, 21); em(lf ? 285 : 75, y + k * 165); em(lf ? 285 : 75, y + k * 165 + 36); } G.gen += 500; }
  else if (p === 'water') { const x = rnd(80, 280); add('water', x, y + 40, { r: 0, a: rnd(52, 74), b: 24 }); const s = x > 180 ? -1 : 1; for (let i = 0; i < 4; i++) em(x + s * 108, y + i * 34); G.gen += 200; }
  else if (p === 'anhy') { add('anhy', rnd(80, 280), y + 40, { r: 0, a: rnd(70, 100), b: 26, g: 0 }); for (let i = 0; i < 4; i++) em(rnd(60, 300), y + 100 + i * 32); G.gen += 260; }
  else if (p === 'trap') { const x = rnd(90, 270); add('water', x, y + 30, { r: 0, a: 66, b: 24 }); em(x - 96, y + 30); em(x + 96, y + 30); add('anhy', 360 - x, y + 215, { r: 0, a: 96, b: 26, g: 0 }); G.gen += 350; }
  else if (p === 'cave') { add('cave', 180, y + 150, { r: 0, a: 165, b: 150 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) em(100 + i * 53 + (j % 2) * 20, y + 80 + j * 60); G.gen += 370; }
  else if (p === 'clay' || p === 'wice') { const x = pick([110, 180, 250]); add('clay', x, y + 95, { r: 0, a: 150, b: 95, h: p }); for (let i = 0; i < 6; i++) em(180 + (i % 2 ? 74 : -74), y + 20 + i * 34); G.gen += 260; }
  else if (p === 'salt') { add('salt', 180, y + 120, { r: 0, a: 200, b: 120, band: 1 }); const s = pick([-1, 1]); rock(180 + s * 118, y + 70, 21); rock(180 - s * 118, y + 180, 21); for (let i = 0; i < 6; i++) em(180 + Math.sin(i * .9) * 44, y + 20 + i * 38); G.gen += 330; }
  else if (p === 'gas') { const x = rnd(90, 270), s = x > 180 ? -1 : 1; add('gas', x, y + 60, { r: 0, a: rnd(42, 58), b: 26, ch4: R.ch4, lab: R.gl }); for (let i = 0; i < 4; i++) em(x + s * 104, y + 10 + i * 34); G.gen += 220; }
  else if (p === 'fault') { const s = pick([-1, 1]); add('fault', 180, y + 110, { r: 0, a: 200, b: 110, band: 1, dir: s }); rock(180 + s * 140, y + 95, 20); rock(180 + s * 104, y + 205, 20); for (let i = 0; i < 6; i++) em(180 - s * (20 + i * 10), y + 20 + i * 36); G.gen += 320; }
  else if (p === 'magma' || p === 'sulf') { const x = rnd(85, 275), s = x > 180 ? -1 : 1; add(p, x, y + 50, { r: 0, a: rnd(46, 66), b: 24 }); for (let i = 0; i < 4; i++) em(x + s * 106, y + 6 + i * 34); G.gen += 220; }
  else if (p === 'hot') { const x = rnd(80, 280); add('hot', x, y + 40, { r: 0, a: rnd(44, 60), b: 22 }); rock(cl(x + (x > 180 ? -104 : 104), 24, 336), y + 44, 20); G.gen += 190; }
}

/* ---------- effects ---------- */
function burst(x, y, col, n, v, g) { if (parts.length > 260) return; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(.3, 1) * v; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: rnd(.3, .8), c: col, r: rnd(2, 5), g: g == null ? 300 : g }); } }
const pop = (x, y, t, col, s) => pops.push({ x, y, t, c: col || '#fff', l: 1, s: s || 20 });
const kick = (a, h) => { if (!calm) { shake = Math.max(shake, a); stop = Math.max(stop, h || 0); } };
let talkEnd = 0, banEnd = 0;
function talk(k, force) { if (!force && G.t < G.talkT) return; say(...pick(SAY[k])); }
function say(w, t) { G.talkT = G.t + 5; $('talk').innerHTML = ''; const b = document.createElement('b'); b.textContent = w + ': '; $('talk').append(b, t); $('talk').classList.add('on'); talkEnd = G.t + 3.8; }
function banner(a, b) { $('ban').children[0].textContent = a; $('ban').children[1].textContent = b; $('ban').classList.add('on'); banEnd = G.t + 2.2; }

function hurt(why) { if (G.inv > 0 || G.ham > 0) return; G.hp--; G.inv = 1.3; G.chain = 0; if (G.noHit) { G.noHit = false; } kick(12, .07); hiss(.35, .5, 300); tone(160, .3, 'sawtooth', .2, 50); talk(why, why === 'boom'); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {} if (G.hp <= 0) finish('bit'); }
function hammer() { if (mode !== 'play' || paused || G.ch < 1 || G.gey > 0) return; G.ch = 0; G.ham = 2.6 + .5 * sv.up.ham; kick(8, .05); banner('Hammer!', 'Smash everything'); talk('ham'); tone(90, .5, 'sawtooth', .25, 500); hiss(.5, .4, 900); }

/* ---------- step ---------- */
function casing(g) { const i = g.cas, p = SITE.cas[i]; if (p == null || g.m < p) return; g.cas = i + 1; const s = st(), isNew = s.cas <= i; if (isNew) { s.cas = i + 1; g.newCas = i + 1; }
  g.heat += isNew ? 30 : 10; g.mud = Math.min(g.mudM, g.mud + 5); pop(180, g.y - 70, isNew ? 'Casing set! +30' : 'Casing +10', '#e8edf2', 26); kick(5, .04); for (const n of [0, 1, 2]) tone(420 - n * 60, .18, 'triangle', .2, 0, ac && ac.currentTime + n * .11); if (isNew) talk('cas', true); }
function bitBall(g, dt) { // clay sticks to the bit, moving sideways shakes it off
  const in_ = g.clay; g.clay = 0; const w = Math.min(1, Math.abs(g.vx) / 240); g.ball = cl(g.ball + (in_ ? dt * (g.kind === 'brine' ? .45 : 1.05) : 0) - dt * w * 2 - (g.ham > 0 ? dt * 3 : 0), 0, 1);
  if (g.ball > .75 && !g.clog) { g.clog = 1; pop(g.x, g.y - 50, 'Bit clogged! Wiggle!', '#ffe27a', 24); talk('ball'); tone(120, .3, 'sawtooth', .12, 70); }
  if (g.clog && g.ball < .15) { g.clog = 0; g.unball++; g.heat += 6; pop(g.x, g.y - 46, 'Bit clean! +6', '#fff', 22); burst(g.x, g.y + 14, '#8b7a66', 16, 240); tone(500, .15, 'triangle', .15, 900); } }
const seen = id => { sv.seen[id] = (sv.seen[id] || 0) + 1; };
function update(dt) {
  const g = G; g.t += dt;
  if (keys.l) g.tx -= 400 * dt; if (keys.r) g.tx += 400 * dt; g.tx = cl(g.tx, 18, 342);
  const ox = g.x; g.x += cl((g.tx - g.x) * Math.min(1, dt * (g.salt ? 4 : 11 - 5 * g.ball)), -520 * dt, 520 * dt); g.vx += ((g.x - ox) / dt - g.vx) * Math.min(1, dt * 10);
  let v = (185 + 12 * SITE.lv + 150 * cl(g.m / END, 0, 1)) * LAY[layerAt(g.m)].v * (g.kind === 'heavy' ? .93 : 1) * (1 - .5 * g.ball); if (g.slow > 0) { v *= .6; g.slow -= dt; } if (g.cave) v *= 1.55; if (g.ham > 0) { v *= 1.9; g.ham -= dt; if (Math.random() < .5) kick(3); burst(g.x + rnd(-14, 14), g.y + 16, pick(['#ffd23f', '#ff6a2b']), 2, 160); }
  if (g.gey > 0) { v = -330 * g.gey; g.gey -= dt; burst(g.x + rnd(-20, 20), g.y + 26, '#8fe3ff', 3, 220); }
  g.y += v * dt; g.y = Math.max(g.y, g.m0 * PM - 8); g.m = Math.max(0, g.y / PM); g.max = Math.max(g.max, g.m); g.dep = real(g.max); g.tmax = temp(g.max); if (g.noHit) g.clean = g.dep - real(g.m0);
  casing(g); bitBall(g, dt);
  g.inv -= dt; g.wet -= dt; if (g.wet > 0 && Math.random() < .3) parts.push({ x: g.x + rnd(-12, 12), y: g.y - 10, vx: 0, vy: 0, l: .5, c: '#8fe3ff', r: 3, g: 300 });
  const bake = cl((temp(g.m) - 180) / 500, 0, .5); if (bake > 0 && !g.baked) { g.baked = 1; pop(180, g.y - 80, 'Over 180 °C: mud wears out faster', '#ffd9b0', 18); }
  g.mud -= dt * (1 + bake); if (g.mud < 5 && !g.warn) { g.warn = 1; talk('mud', true); } if (g.mud > 8) g.warn = 0;
  const lt = g.trail[g.trail.length - 1]; if (g.gey <= 0 && g.y - lt[1] > 9) g.trail.push([g.x, g.y]);
  const L = layerAt(g.m); if (L > g.li) { g.li = L; banner(LAY[L].n, LAY[L].s); if (L) { tone(hz(scale(L + 3)), .3, 'triangle', .2); tone(hz(scale(L + 5)), .4, 'triangle', .2, 0, ac && ac.currentTime + .12); } }
  if (Math.random() < .4) burst(g.x + rnd(-10, 10), g.y + 14, LAY[L].h, 1, 120);
  while (g.gen < g.y + VH + 200 && g.gen < (END - 14) * PM) pattern();
  g.cave = 0;
  g.salt = 0;
  if (g.t > 3) { if (sv.runs < 4 && g.ch >= 1 && !g.tipH) { g.tipH = 1; talk('tipH', true); } for (const e of g.ents) if (!e.in && !g.tip[e.t] && e.y - e.b > g.y + 40 && e.y - e.b < g.y + 380) { const id = e.h || e.t, h = HAZ.find(h => h.id === id); if (!h || g.t < g.tipT) continue; g.tip[e.t] = 1; if ((sv.seen[id] || 0) < 2) { g.tipT = g.t + 2.6; say('Theo', h.tip); } seen(id); } }
  const mr = 40 + sv.up.mag * 26 + (g.ham > 0 ? 40 : 0);
  for (const e of g.ents) {
    if (e.dead) continue; const dx = e.x - g.x, dy = e.y - g.y, d = Math.hypot(dx, dy);
    if (e.t === 'anhy' && e.g > 0 && e.g < 1) e.g = Math.min(1, e.g + dt * 2.5);
    if (Math.abs(dy) > 220) continue;
    if (e.t === 'ember' || e.t === 'mud' || e.t === 'find') {
      if (e.t === 'ember' && d < mr + 14 && d > 1) { e.x -= dx / d * 420 * dt; e.y -= dy / d * 420 * dt; }
      if (d < e.r + 19) { e.dead = 1;
        if (e.t === 'ember') { g.chain++; g.best = Math.max(g.best, g.chain); const mul = 1 + Math.min(4, Math.floor(g.chain / 8)); g.heat += mul; if (g.ham <= 0) g.ch = Math.min(1, g.ch + 1 / (24 - sv.up.ham * 2)); tone(hz(scale(Math.min(16, g.chain % 24))), .13, 'square', .07); burst(e.x, e.y, '#ffb52e', 5, 130, 0); if (g.chain % 8 === 0 && g.chain <= 32) { pop(g.x, g.y - 46, '×' + (1 + g.chain / 8) + ' streak!', '#ffe27a', 26); tone(hz(24), .25, 'triangle', .15); } }
        else if (e.t === 'mud') { g.mud = Math.min(g.mudM, g.mud + 7); pop(e.x, e.y - 24, 'Mud!', '#bdeeff', 24); tone(130, .2, 'sine', .4, 330); burst(e.x, e.y, '#7a5230', 12, 180); }
        else { g.finds.push(e.f.id); const isNew = !sv.finds.includes(e.f.id) && g.finds.indexOf(e.f.id) === g.finds.length - 1; g.heat += isNew ? 25 : 12; pop(180, g.y - 60, (isNew ? 'New find: ' : '') + e.f.n + '!', '#fff', isNew ? 20 : 22); [0, 4, 7, 12].forEach((n, i) => tone(hz(n + 12), .2, 'triangle', .16, 0, ac && ac.currentTime + i * .07)); burst(e.x, e.y, '#fff4dc', 16, 200); }
      } else if (e.t === 'ember' && dy < -70 && !e.miss && g.gey <= 0) { e.miss = 1; if (Math.abs(dx) < 130) g.chain = Math.max(0, g.chain - 1); }
    } else if (e.t === 'rock') {
      if (d < e.r + 11) { if (g.ham > 0) { e.dead = 1; g.smash++; g.heat += 5; kick(7, .025); hiss(.18, .4, 500); tone(110, .15, 'square', .15, 50); burst(e.x, e.y, LAY[L].h, 14, 280); pop(e.x, e.y, '+5', '#ffe27a'); } else if (g.inv <= 0 && g.gey <= 0) { e.dead = 1; burst(e.x, e.y, LAY[L].k, 14, 240); hurt('rock'); if (mode !== 'play') return; } }
      else if (!e.near && dy < 0 && dy > -30 && Math.abs(dx) < e.r + 22 && g.ham <= 0 && g.inv <= 0) { e.near = 1; g.heat += 2; pop(g.x, g.y - 34, 'Close!', '#fff', 18); tone(900, .08, 'sine', .08, 1400); }
    } else { const q = e.band ? Math.abs(dy) / e.b : Math.hypot(dx / (e.a + 6), dy / (e.b * (1 + (e.g || 0)) + 8));
      if (q < 1) {
        if (e.t === 'clay') { g.clay = 1; e.in = 1; }
        else if (e.t === 'salt') { if (g.kind === 'brine') { if (!e.in) { g.brined++; g.heat += 15; pop(g.x, g.y - 46, 'Brine works! +15', '#fff', 22); talk('brine'); } } else { g.salt = 1; g.tx = cl(g.tx + Math.sin(g.t * 3.2 + e.s) * 210 * dt, 18, 342); if (!e.in) { pop(g.x, g.y - 46, 'Washout!', '#ffe1e6', 24); talk('salt'); } if (Math.random() < .5) burst(g.x + rnd(-24, 24), g.y, '#fff', 1, 90); } e.in = 1; }
        else if (e.t === 'fault') { if (g.gey <= 0) g.tx = cl(g.tx + e.dir * (g.ham > 0 ? 60 : 165) * dt, 18, 342); if (Math.random() < .3) kick(2.5); if (!e.in) { e.in = 1; g.faults++; pop(180, g.y - 50, e.dir > 0 ? 'Fault  ▶▶' : '◀◀  Fault', '#fff', 26); hiss(.5, .35, 220); tone(70, .5, 'sawtooth', .15, 45); talk('fault'); } }
        else if (e.t === 'cave') { g.cave = 1; if (g.ham <= 0) { g.mud -= dt * (g.kind === 'heavy' ? 5 : 2.5); if (Math.random() < .4) burst(g.x, g.y + 10, '#7a5230', 1, 200); } if (!e.in) { e.in = 1; pop(g.x, g.y - 46, 'Losing mud!', '#e8c39a', 22); talk('cave'); tone(500, .7, 'sine', .15, 120); } }
        else if (e.in) continue;
        else if (e.t === 'magma') { e.in = 1; if (g.wet > 0) { g.glass++; e.cold = 1; g.heat += 40; g.wet = 0; pop(e.x, e.y, 'Glass! +40', '#cfe8e0', 30); burst(e.x, e.y, '#2b2f3a', 26, 300); hiss(1, .5, 2500); talk('glass', true); } else { kick(10, .06); hiss(.8, .5, 700); burst(e.x, e.y, '#ff6a2b', 30, 340); if (g.ham <= 0) { pop(g.x, g.y - 50, 'Magma!', '#ffe27a', 32); g.inv = 0; hurt('magma'); if (mode !== 'play') return; } } }
        else if (e.t === 'sulf') { e.in = 1; if (g.ham > 0) { e.dead = 1; g.heat += 12; burst(e.x, e.y, '#f2d53c', 24, 280); pop(e.x, e.y, 'Broken free! +12', '#ffe27a'); } else { g.ball = 1; g.clog = 1; g.slow = 1; g.chain = 0; kick(7, .05); pop(g.x, g.y - 50, 'Stuck! Wiggle!', '#ffe27a', 28); burst(e.x, e.y, '#f2d53c', 18, 200); talk('sulf', true); } }
        else if (e.t === 'hot') { e.in = 1; g.hot++; g.heat += 25; pop(e.x, e.y, 'Thermal water ' + Math.round(temp(e.y / PM)) + ' °C! +25', '#ffe27a', 22); burst(e.x, e.y, '#ffb52e', 22, 260); hiss(.6, .3, 1200); [0, 4, 7].forEach((n, i) => tone(hz(n + 12), .2, 'triangle', .16, 0, ac && ac.currentTime + i * .08)); talk('hot'); }
        else if ((e.t === 'water' || e.t === 'gas') && g.kind === 'heavy' && g.ham <= 0) { e.in = 1; e.sealed = 1; g.held++; g.heat += 8; pop(e.x, e.y, 'Held back! +8', '#fff'); tone(180, .2, 'triangle', .2, 260); talk('held'); }
        else if (e.t === 'gas') { e.in = 1; if (g.gey > 0) continue; const fire = e.ch4 && g.ham > 0; g.ham = 0; g.gey = .75; g.mud = Math.max(1, g.mud - 3); g.chain = 0; kick(10, .06); hiss(.9, .5, 500); pop(g.x, g.y - 50, fire ? 'BOOM!' : (e.lab || (e.ch4 ? 'Gas' : 'CO₂')) + ' kick!', '#fff', 30); burst(e.x, e.y, fire ? '#ff6a2b' : '#dfe8d8', 30, 340); if (fire) { g.inv = 0; hurt('fire'); if (mode !== 'play') return; } else talk('gas', true); }
        else if (e.t === 'water') { e.in = 1; if (g.ham > 0) { g.seal++; e.sealed = 1; g.heat += 12; pop(e.x, e.y, 'Sealed! +12', '#bdeeff'); tone(300, .2, 'triangle', .2, 600); } else if (g.gey <= 0) { g.gey = 1; g.wet = 6; g.mud = Math.max(1, g.mud - 1.5); g.chain = 0; pop(g.x, g.y - 50, 'Artesian spring!', '#bdeeff', 26); kick(9, .06); hiss(.9, .5, 1500); tone(200, .8, 'sine', .25, 700); talk('water', true); } }
        else if (e.t === 'anhy') { e.in = 1; if (g.ham > 0) { e.dead = 1; g.heat += 12; pop(e.x, e.y, 'Crushed! +12', '#fff'); burst(e.x, e.y, '#fff', 24, 280); kick(7); hiss(.25, .4, 700); }
          else if (g.wet > 0) { e.g = .01; g.boom++; pop(180, g.y - 60, 'It swells!', '#fff', 32); burst(e.x, e.y, '#fff', 26, 320); g.slow = .8; hurt('boom'); if (mode !== 'play') return; }
          else { g.dry++; g.slow = .45; g.heat += 8; pop(g.x, g.y - 40, 'Kept it dry +8', '#fff', 19); talk('dry'); tone(700, .12, 'triangle', .12); } }
      } }
  }
  if (g.ents.length > 90) g.ents = g.ents.filter(e => !e.dead && e.y > g.y - 700);
  if (g.m >= END) return finish(SITE.dragon ? 'dragon' : 'target');
  if (g.mud <= 0) finish('mud');
}
function finish(why) {
  if (mode !== 'play') return; const g = G, s = st(), end = why === 'dragon' || why === 'target'; const next0 = openSites(); if (end) { g.heat += s.done ? Math.round(120 * (1 - g.m0 / END)) : 300; s.done++; } if (why === 'dragon') g.finds.push('dra');
  g.why = why; g.warmth = Math.round(Math.min(200, Math.max(0, g.tmax - SITE.t[0]) * .6)); g.total = Math.round((g.heat + (g.max - g.m0) * .35) * SITE.mul + g.warmth - g.boom * 6); g.trail.push([g.x, g.y]);
  const M = sv.mis < MIS.length ? MIS[sv.mis] : null; g.misOk = M && M.f(g) ? M : null; if (g.misOk) { sv.mis++; g.total += M.r; }
  g.total = Math.max(5, g.total); g.w0 = warm(s.heat); g.newF = [...new Set(g.finds)].filter(f => !sv.finds.includes(f)); g.rec = g.max > s.best + 1 && s.runs > 0;
  const k0 = rank(sv.heat); g.stars0 = 0; s.done -= end ? 1 : 0; g.stars0 = stars(SI); s.done += end ? 1 : 0; s.heat += g.total; sv.heat += g.total; sv.coin += g.total; g.rk = rank(sv.heat) > k0 ? rank(sv.heat) : 0; if (g.rk) sv.coin += 50 * g.rk; if (end) s.from = 0; else if (g.newCas) s.from = g.newCas;
  sv.runs++; s.runs++; s.best = Math.max(s.best, Math.floor(g.max)); sv.finds.push(...g.newF); g.w1 = warm(s.heat); g.next = openSites().filter(i => !next0.includes(i)); g.stars = stars(SI) - g.stars0; lit = g.w0; g.win = g.w1 >= HOMES && !s.won; if (g.win) s.won = s.runs; save();
  mode = why === 'dragon' ? 'dragon' : 'stuck'; g.et = 0; g.ham = 0; $('ham').hidden = $('pau').hidden = true; $('talk').classList.remove('on');
  banner(why === 'dragon' ? 'You found the heat source!' : why === 'target' ? 'Target depth!' : why === 'mud' ? 'Out of mud' : 'The bit is gone', why === 'dragon' ? 'So that is where the gradient comes from' : why === 'target' ? SITE.fin || fmt(SITE.bot) + ' m and ' + SITE.t[1] + ' °C. Well done!' : 'Pipes in. Heat up!');
  [7, 4, 0].forEach((n, i) => tone(hz(end ? 12 - n : n), .3, 'triangle', .2, 0, ac && ac.currentTime + i * .13)); if (why === 'dragon') hiss(1.2, .4, 200);
}
function ending(dt) { // camera follows the heat up the borehole, then houses light up
  const g = G; g.et += dt; const hold = mode === 'dragon' ? 3 : 1.1;
  if (mode === 'stuck' || mode === 'dragon') { if (g.et > hold) { mode = 'rise'; g.et = 0; g.c0 = cam; $('hud').hidden = true; $('ban').classList.remove('on'); hiss(1.6, .25, 500); tone(110, 1.8, 'sine', .25, 660); } }
  else if (mode === 'rise') { const D = calm ? .4 : 1.9, k = Math.min(1, g.et / D), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; cam = g.c0 + (homeCam() - g.c0) * e; if (k >= 1) { mode = 'light'; g.et = 0; } }
  else if (mode === 'light') { if (lit < g.w1 && g.et > .28) { g.et = 0; const p = HP[lit]; burst(p.x, p.y - 22, '#ffd23f', 14, 140, 60); tone(hz(scale(lit % 12) + 12), .25, 'triangle', .2); lit++; } if (lit >= g.w1 && g.et > (g.win ? 2.6 : .7)) { mode = 'home'; results(); } if (g.win && Math.random() < .3) burst(rnd(30, 330), rnd(-330, -170), pick(['#ff6a2b', '#ffd23f', '#fff', '#e84a7a']), 12, 170, 60); }
}

/* ---------- drawing ---------- */
const el = (x, y, a, b, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
const poly = (p, col) => { c.fillStyle = col; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); };
const HP = Array.from({ length: HOMES }, (_, i) => { const r = i / 5 | 0, k = i % 5; return { x: [38, 104, 176, 250, 318][k] + (r % 2 ? 16 : -4) + (hash(i, 3) - .5) * 12, y: [-128, -88, -48, -10][r], s: [.62, .74, .86, 1][r], i }; });
const HC = ['#e84a5f', '#f2a03d', '#2a9d8f', '#e76f51', '#4a78c2', '#d1699b', '#8ab045'];
const homeCam = () => -VH * .6;
// scenery per site: [sky, horizon, sun, hills, middle, front, turf] before and after the homes are warm. snow = 1 for cold places
const COLD = ['#4fb3bf', '#ffe3c2', '#fff3d1', '#a9d3d6', '#e2f1ee', '#fdfcf5', '#fff'], WARM = ['#3aa7e0', '#dff5ff', '#ffd23f', '#7cc27a', '#9bd06f', '#7fc158', '#5da53f'], DUSK = ['#51508f', '#f3a978', '#ffd9a0'], DAY = ['#3aa7e0', '#e6f6ff', '#ffd23f'];
const hot_ = (a, b) => ({ a: [...DUSK, ...a], b: [...DAY, ...b] }), LAND = { base: { a: COLD, b: WARM, snow: 1 },
  volcano: { a: COLD, b: ['#3aa7e0', '#dff5ff', '#ffd23f', '#5f6b62', '#8aa56a', '#7fae58', '#5f8f45'], snow: 1 }, antarctic: { a: ['#5b9fc9', '#e9f6fb', '#fff8e0', '#cfe6f0', '#e4f2f8', '#ffffff', '#fff'], b: ['#2f8fd6', '#d8f1ff', '#ffe27a', '#bfe0f0', '#dcf0f8', '#ffffff', '#fff'], snow: 1 },
  taiga: { a: COLD, b: ['#3aa7e0', '#dff5ff', '#ffd23f', '#5d8f73', '#7fae74', '#8dbb63', '#5f9444'], snow: 1 },
  tuscany: { a: COLD, b: ['#3aa7e0', '#fff1d0', '#ffd23f', '#a9b25c', '#c9bd5f', '#a7b64f', '#7f9a3c'], snow: 1 },
  sea: hot_(['#3f7f9c', '#4d94a8', '#c9ab86', '#c9ab86'], ['#2fb5c9', '#5fd0d6', '#f3dfae', '#e6cd92']), savanna: hot_(['#7a5a6a', '#9a7156', '#a8814f', '#a8814f'], ['#8fa06a', '#c9b45c', '#dcc268', '#c4a94c']),
  gold: hot_(['#7a5a6a', '#98704f', '#a88350', '#a88350'], ['#b79a4f', '#d9b95c', '#e6cb72', '#cdae52']), outback: hot_(['#6f3f45', '#934c3a', '#a85a38', '#a85a38'], ['#b5553a', '#d0713f', '#e08a4f', '#c9683a']) };
const land = () => LAND[SITE.land] || LAND.base, snowy = () => land().snow && (spring < .5 || SITE.land === 'antarctic');
const tree = (x, y, h, col) => { c.fillStyle = '#5b3a2a'; c.fillRect(x - 1.5, y - 5, 3, 6); poly([[x - h * .28, y - 4], [x, y - h], [x + h * .28, y - 4]], col); };
const steam = (x, y, s) => { for (let i = 0; i < 4; i++) { const k = (T * .22 + i / 4) % 1; c.globalAlpha = .75 * (1 - k); el(x + k * 26 * s, y - k * 60 * s, (6 + k * 15) * s, (5 + k * 12) * s, '#fff'); } c.globalAlpha = 1; };
function village() {
  const sp = spring, mixc = (a, b) => sp > .5 ? b : a, N = land(), P = sp > .5 ? N.b : N.a, L = SITE.land;
  const g = c.createLinearGradient(0, -VH * .8, 0, -120); g.addColorStop(0, P[0]); g.addColorStop(1, P[1]); c.fillStyle = g; c.fillRect(0, -1400, W, 1400);
  el(288, -300, 30, 30, P[2]);
  if (L === 'antarctic' || L === 'sea' || L === 'plain') { c.fillStyle = P[3]; c.fillRect(0, -196, W, 200); if (L === 'sea') { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; for (let i = 0; i < 7; i++) { const x = (hash(i, 1) * 360 + T * 6) % 380 - 20, y = -188 + i * 9; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 9, y - 4, x + 18, y); c.stroke(); } } }
  else { c.fillStyle = P[3]; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -218); c.bezierCurveTo(60, -272, 120, -250, 170, -204); c.bezierCurveTo(230, -262, 310, -256, 360, -212); c.lineTo(360, 0); c.fill(); }
  if (L === 'alb') { c.fillStyle = mixc('#8fb9bf', '#6fb36c'); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -236); c.lineTo(96, -244); c.lineTo(128, -226); c.lineTo(170, -214); c.lineTo(230, -240); c.lineTo(262, -286); c.lineTo(360, -294); c.lineTo(360, 0); c.fill(); c.fillStyle = mixc('#f4efe2', '#efe6cd'); for (const [x, w, t] of [[0, 100, -238], [262, 98, -290]]) for (let i = 0; i < w; i += 13) c.fillRect(x + i, t + hash(i, x) * 6, 10, 20 + hash(x, i) * 16); poly([[284, -292], [284, -322], [292, -316], [298, -326], [304, -318], [322, -318], [322, -292]], mixc('#8f9aa0', '#a08c74')); }
  if (L === 'vine') { c.strokeStyle = mixc('#8fc0c4', '#5fa85f'); c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(216 + i * 6, -206 + i * 9); c.quadraticCurveTo(290, -244 + i * 12, 360, -196 + i * 11); c.stroke(); } }
  if (L === 'volcano') { poly([[196, -190], [262, -276], [286, -276], [360, -196], [360, -150], [196, -150]], '#4c5058'); poly([[262, -276], [286, -276], [300, -258], [286, -262], [276, -250], [264, -260], [250, -258]], sp > .5 ? '#ff6a2b' : '#fff'); steam(274, -278, 1.2); }
  if (L === 'savanna' || L === 'gold' || L === 'outback') { const m = P[4]; if (L === 'outback') { c.fillStyle = sp > .5 ? '#a8442e' : '#5a3038'; c.beginPath(); c.moveTo(40, -190); c.bezierCurveTo(56, -252, 90, -250, 130, -248); c.bezierCurveTo(170, -250, 184, -240, 196, -190); c.fill(); } if (L === 'gold') { c.strokeStyle = sp > .5 ? '#8a6a30' : '#4f3a44'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -176); c.lineTo(150, -196); c.moveTo(166, -186); c.lineTo(360, -214); c.stroke(); } }
  c.fillStyle = P[4]; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -160); c.bezierCurveTo(90, -196, 190, -160, 360, -178); c.lineTo(360, 0); c.fill();
  if (L === 'savanna') { for (const x of [48, 318]) { c.fillStyle = '#5b3a2a'; c.fillRect(x - 2, -186, 4, 26); el(x, -190, 28, 7, sp > .5 ? '#6f8a3c' : '#4a4a3c'); } steam(120, -170, .9); steam(262, -172, .7); }
  if (L === 'tuscany') { for (const x of [30, 44, 58, 300, 316]) el(x, -188, 4.5, 20, mixc('#6f9a94', '#3f6b3a')); for (const x of [98, 134]) { poly([[x - 15, -160], [x - 9, -206], [x + 9, -206], [x + 15, -160]], '#d9d4cc'); steam(x, -206, .8); } }
  if (L === 'taiga' || L === 'forest') for (let i = 0; i < 26; i++) tree(i * 14.5 + hash(i, 1) * 8, -160 - hash(i, 2) * 14, 24 + hash(i, 3) * 20, mixc(i % 2 ? '#7fb0ac' : '#9ac6c0', i % 2 ? '#3f7a4c' : '#4f8f5a'));
  if (L === 'forest') { c.fillStyle = '#5a6470'; c.fillRect(302, -250, 22, 84); c.fillStyle = '#c9d2da'; c.fillRect(306, -246, 5, 78); c.fillRect(315, -246, 5, 78); }
  c.fillStyle = P[5]; c.beginPath(); c.moveTo(0, 2); c.lineTo(0, -96); c.bezierCurveTo(120, -118, 230, -84, 360, -108); c.lineTo(360, 2); c.fill();
  if (L === 'sea') for (const x of [22, 338]) { c.strokeStyle = '#7a5230'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, -98); c.quadraticCurveTo(x + 4, -124, x + 10, -146); c.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.strokeStyle = sp > .5 ? '#3f8f4a' : '#35584a'; c.beginPath(); c.moveTo(x + 10, -146); c.quadraticCurveTo(x + 10 + Math.cos(a) * 14, -158 + Math.sin(a) * 6, x + 10 + Math.cos(a) * 24, -142 + Math.sin(a) * 9); c.stroke(); } }
  if (L === 'lakes') { el(92, -106, 52, 8, mixc('#a8cfe0', '#4aa3d0')); el(268, -100, 40, 6, mixc('#a8cfe0', '#4aa3d0')); }
  if (L === 'palace') { c.save(); c.translate(100, -150); c.fillStyle = '#f0b95a'; c.fillRect(-52, -26, 104, 30); c.fillRect(-16, -36, 32, 40); poly([[-56, -26], [-46, -42], [46, -42], [56, -26]], '#8c3b22'); poly([[-20, -36], [0, -54], [20, -36]], '#a84a2c'); c.fillStyle = '#fff4dc'; for (let i = -4; i < 5; i++) c.fillRect(i * 11 - 2.5, -19, 5, 10); c.fillRect(-4, -10, 8, 14); c.restore(); }
  // church
  const hv = G && G.boom ? Math.min(12, G.boom * 5) : 0; c.save(); c.translate(206, -132 - hv); c.rotate(hv * .008); c.fillStyle = '#f6ead2'; c.fillRect(-11, -46, 22, 50); c.fillStyle = '#d9c7a5'; c.fillRect(3, -46, 8, 50); poly([[-14, -46], [0, -92], [14, -46]], '#b4483c'); poly([[2, -46], [0, -92], [14, -46]], '#8c2f2a'); el(0, -34, 6, 6, '#fff'); c.strokeStyle = '#2b1a24'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -38); c.lineTo(0, -34); c.lineTo(3, -33); c.stroke(); c.restore();
  for (const p of HP) house(p, p.i < lit);
  // rig
  c.save(); c.translate(180, 2); c.strokeStyle = '#2b1a24'; c.lineWidth = 4; c.beginPath(); c.moveTo(-22, 0); c.lineTo(-5, -84); c.lineTo(5, -84); c.lineTo(22, 0); c.moveTo(-17, -24); c.lineTo(12, -50); c.moveTo(17, -24); c.lineTo(-12, -50); c.stroke(); c.fillStyle = '#ff6a2b'; c.fillRect(-9, -92, 18, 10); c.restore();
  if (snowy()) { c.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const s = 14 + hash(i, 1) * 22, y = -VH * .72 + ((hash(i, 2) * 700 + T * s) % 700); if (y < 0) { c.beginPath(); c.arc((hash(i, 5) * 400 + Math.sin(T + i) * 12) % 370, y, 1.4 + hash(i, 4) * 1.8, 0, TAU); c.fill(); } } }
  else if (sp >= .5) for (let i = 0; i < 40; i++) el(hash(i, 1) * 360, -96 + hash(i, 2) * 94, 2.4, 2.4, HC[i % 7]);
}
function house(p, on) {
  c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s); const w = 40, h = 26, col = on ? HC[p.i % 7] : '#a9bcc6', t = (p.i * 7) % 3;
  c.fillStyle = 'rgba(43,60,90,.14)'; c.beginPath(); c.ellipse(8, 1, 30, 5, 0, 0, TAU); c.fill();
  c.fillStyle = col; c.fillRect(-w / 2, -h, w, h); c.fillStyle = 'rgba(43,26,36,.17)'; c.fillRect(w * .16, -h, w * .34, h);
  if (t) { c.strokeStyle = on ? '#5b2a1b' : '#8297a3'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2, -h / 2); c.moveTo(-w / 2, 0); c.lineTo(-w / 6, -h); c.moveTo(w / 2, 0); c.lineTo(w / 6, -h); c.stroke(); }
  poly([[-w / 2 - 5, -h], [0, -h - 24], [w / 2 + 5, -h]], on ? '#8c3b22' : '#8195a1'); poly([[4, -h], [0, -h - 24], [w / 2 + 5, -h]], on ? '#6d2b18' : '#6f838f');
  if (snowy()) { if (!on) poly([[-w / 2 - 6, -h], [0, -h - 27], [w / 2 + 6, -h], [w / 2 - 2, -h - 3], [6, -h - 14], [-4, -h - 9], [-14, -h - 4]], '#fff'); else poly([[-9, -h - 17], [0, -h - 27], [9, -h - 17], [0, -h - 19]], '#fff'); }
  c.fillStyle = on ? '#6d2b18' : '#6f838f'; c.fillRect(9, -h - 24, 6, 13); c.fillStyle = on ? '#ffe27a' : '#5f7480'; c.fillRect(-13, -h + 6, 9, 9); c.fillRect(5, -h + 6, 9, 9); c.fillStyle = on ? '#5b2a1b' : '#6a7e8a'; c.fillRect(-4, -11, 8, 11);
  if (on) { c.globalAlpha = .75; for (let i = 0; i < 3; i++) { const k = (T * .5 + i / 3 + p.i * .13) % 1; c.globalAlpha = .7 * (1 - k); el(12 + k * 10, -h - 28 - k * 24, 3 + k * 5, 3 + k * 5, '#fff'); } }
  c.restore();
}
// one 54 unit high row of rock. Each rock has its own look: bedding, cross-bedding, pebbles, folds
function texture(L, r, y) {
  const k = L.tx || L.r, line = (x0, a, x1, b, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, a); c.lineTo(x1, b); c.stroke(); };
  const wave = (yy, amp, f, ph, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = -10; x <= 370; x += 20) c.lineTo(x, yy + Math.sin(x * f + ph) * amp); c.stroke(); };
  c.globalAlpha = .5;
  if (k === 'grav' || k === 'rotl') { for (let i = 0; i < 13; i++) { const x = hash(i, r) * 370 - 5, yy = y + hash(r, i + 9) * 54, z = hash(i + 3, r + 5), q = 5 + z * 8, col = z > .5 ? L.k : L.h; if (k === 'grav') { c.fillStyle = col; c.beginPath(); c.ellipse(x, yy, q * 1.3, q * .75, -.35, 0, TAU); c.fill(); } else poly([[x - q, yy + q * .4], [x - q * .3, yy - q * .8], [x + q, yy - q * .3], [x + q * .5, yy + q * .7]], col); } }
  else if (k === 'loess') { for (let i = 0; i < 9; i++) { const z = hash(i, r); el(z * 370, y + hash(r, i) * 54, 1.6 + z * 2, 1.6 + z * 2, i % 2 ? L.k : L.h); } if (hash(r, 77) > .6) el(hash(r, 5) * 340 + 10, y + 26, 11, 7, '#f0dcb0'); }
  else if (k === 'gips' || k === 'leach' || k === 'keup') { const grey = r % 4 === 0; wave(y + 14, 6, .02, r, grey ? L.h : L.k, grey ? 13 : 4); wave(y + 38, 6, .02, r + .3, L.k, 3); if (k !== 'leach' && hash(r, 8) > .35) { c.globalAlpha = .75; const x = hash(r, 2) * 280; line(x, y + 8, x + 74, y + 40, '#f6ece4', 2.6); line(x + 46, y + 28, x + 96, y + 14, '#f6ece4', 1.8); } else if (k === 'leach' && hash(r, 8) > .6) el(hash(r, 2) * 340, y + 26, 13, 6, '#5e2320'); }
  else if (k === 'letten') { wave(y + 8, 2, .03, r, L.k, 7); wave(y + 24, 2, .03, r, L.h, 5); wave(y + 42, 2, .03, r, '#4f4a2a', 3); if (hash(r, 4) > .4) { const x = hash(r, 6) * 330; line(x, y + 34, x + 20, y + 30, '#33301c', 2); line(x + 8, y + 32, x + 14, y + 26, '#33301c', 1.6); } }
  else if (k === 'omk') { for (const q of [0, 27]) { line(0, y + q, W, y + q, L.k, 3.5); for (let i = 0; i < 4; i++) { const x = (i + hash(r + q, i) * .8) * 96; line(x, y + q, x + 3, y + q + 27, L.k, 2); } } if (hash(r, 3) > .5) for (let i = 0; i < 9; i++) el(hash(r, 1) * 280 + hash(i, r) * 60, y + 13 + hash(r, i) * 10, 2.4, 2.4, L.h); }
  else if (k === 'ice') { wave(y + 12, 2, .015, r, L.h, 3); wave(y + 40, 2, .015, r + 1, L.k, 2); for (let i = 0; i < 9; i++) { const z = hash(i, r); el(z * 370, y + hash(r, i) * 54, 1.5 + z * 3, 1.5 + z * 3, '#fff'); } if (hash(r, 31) > .82) { c.globalAlpha = .55; wave(y + 26, 3, .02, r, '#6b6a72', 6); } }
  else if (k === 'lava') { line(0, y, W, y, L.h, 4); for (let i = 0; i < 9; i++) { const x = i * 44 + hash(r, i) * 16 - 8; line(x, y, x + (hash(i, r) - .5) * 10, y + 54, L.k, 3.5); } for (let i = 0; i < 6; i++) el(hash(i, r) * 370, y + 8 + hash(r, i) * 12, 3, 2, L.h); }
  else if (k === 'pillow') { for (let i = 0; i < 7; i++) { const x = i * 60 + (r % 2) * 30 - 10; c.strokeStyle = L.k; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y + 27, 27, 20, 0, 0, TAU); c.stroke(); el(x - 6, y + 20, 12, 6, L.h); } }
  else if (k === 'gran') { for (let i = 0; i < 34; i++) { const z = hash(i, r), q = 2 + z * 4; el(hash(i + 4, r) * 370, y + hash(r, i + 2) * 54, q, q * .8, ['#fff', L.k, L.h, '#3b3436'][i % 4]); } if (hash(r, 12) > .7) line(hash(r, 1) * 300, y, hash(r, 1) * 300 + 60, y + 54, L.h, 5); }
  else if (k === 'suev') { for (let i = 0; i < 15; i++) { const x = hash(i, r) * 370, yy = y + hash(r, i + 9) * 54, z = hash(i + 3, r + 5), q = 4 + z * 11; poly([[x - q, yy + q * .3], [x - q * .2, yy - q * .7], [x + q, yy - q * .2], [x + q * .4, yy + q * .6]], ['#c08f84', '#e8e2cc', '#2f3a34', L.h][i % 4]); } }
  else if (k === 'coal') { wave(y + 6, 1, .02, r, L.h, 3); if (r % 2) { c.globalAlpha = .9; wave(y + 30, 1.5, .02, r, '#1d1b19', 15); c.globalAlpha = .5; } else for (let i = 0; i < 4; i++) wave(y + 18 + i * 9, 1.2, .02, r, L.k, 2); }
  else if (k === 'umk') for (let i = 0; i < 5; i++) wave(y + i * 11, 3, .09 + hash(r, i) * .03, i * 2 + r, i % 2 ? L.h : L.k, 2.6);
  else if (k === 'mmk') { wave(y + 6, 3, .025, r, L.k, 3); for (let i = 0; i < 4; i++) { const z = hash(i + 3, r), q = 5 + z * 8; c.save(); c.translate(hash(i, r) * 370, y + hash(r, i + 9) * 54); c.rotate(z * 1.2); c.fillStyle = z > .5 ? L.h : '#fff'; c.fillRect(-q, -q, q * 2, q * 2); c.restore(); } }
  else if (k === 'bunt' || k === 'schilf') { line(0, y, W, y + 3, L.k, 3); const d = r % 2 ? 1 : -1; for (let i = -1; i < 14; i++) { const x = i * 28 + hash(r, 1) * 20; c.strokeStyle = i % 2 ? L.h : L.k; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x + d * 8, y + 38, x + d * 34, y + 52); c.stroke(); } if (k === 'bunt' && hash(r, 9) > .6) for (let i = 0; i < 6; i++) el(hash(i, r) * 370, y + 48, 5, 3.500, '#f0d9cc'); }
  else if (k === 'gneis') { for (let i = 0; i < 4; i++) { c.strokeStyle = i % 2 ? L.h : L.k; c.lineWidth = i % 2 ? 3 : 6; c.beginPath(); for (let x = -10; x <= 370; x += 18) c.lineTo(x, y + i * 14 + Math.sin(x * .035 + r * .5) * 11 + Math.sin(x * .09 + r) * 4); c.stroke(); } for (let i = 0; i < 4; i++) el(hash(i, r) * 370, y + hash(r, i) * 54, 7, 3.500, '#cdb8c4'); if (hash(r, 12) > .8) line(hash(r, 1) * 300, y - 10, hash(r, 1) * 300 + 70, y + 64, '#efe6ee', 5); }
  else { for (let i = 0; i < 6; i++) wave(y + i * 9, 1.2, .02, r, i % 3 ? L.k : L.h, i % 3 ? 1.6 : 2.4); const z = hash(r, 7); if (z > .5) el(z * 330, y + 28, 17, 8, k === 'lias' ? '#2d333c' : L.k); if (k === 'lias') for (let i = 0; i < 3; i++) el(hash(i, r) * 360, y + hash(r, i) * 54, 2, 2, '#e8c14d'); if (k === 'tert' && z < .4) { c.strokeStyle = '#e9e4d2'; c.lineWidth = 2; c.beginPath(); c.arc(z * 800 + 20, y + 26, 6, 2.8, 6.4); c.stroke(); } }
  c.globalAlpha = 1;
}
const BLOCK = { cobble: ['#8d8071', '#b3a591', '#d5c9b6', 1], chert: ['#3f3a40', '#5f5961', '#8d8791', 0], quartz: ['#b89a94', '#e2cfc9', '#fff', 1], clast: ['#5b3a38', '#85605b', '#b08a82', 0], gneiss: ['#6b6470', '#968d9c', '#c4bccb', 0], septaria: ['#6b6447', '#9a9270', '#c9c29f', 1], basalt: ['#26282e', '#4a4e57', '#8a909c', 0], icechip: ['#5f9fbd', '#c4e6f3', '#fff', 0], bed: ['#5c5560', '#857d8a', '#b3abb8', 0] };
function logStrip() { // drill log on the left: the whole rock column, casing and where the bit is
  const x = 7, w = 9, a = 118, b = VH - 118, h = b - a, at = m => a + h * m / END; c.fillStyle = 'rgba(43,26,36,.6)'; c.fillRect(x - 3, a - 3, w + 6, h + 6);
  for (let i = 0; i < LAY.length; i++) { const y = at(LAY[i].p), e = i + 1 < LAY.length ? at(LAY[i + 1].p) : b; c.fillStyle = LAY[i].c; c.fillRect(x, y, w, e - y); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, y, w, 1); }
  SITE.cas.forEach((p, i) => { c.fillStyle = i < G.cas ? '#fff' : 'rgba(255,255,255,.45)'; c.fillRect(x - 3, at(p) - 1.5, w + 6, 3); });
  const y = at(cl(G.m, 0, END)); poly([[x + w + 1, y], [x + w + 11, y - 6], [x + w + 11, y + 6]], '#ffd23f'); }
function steel() { // casing already cemented in this hole
  const e = SITE.cas[G.cas - 1]; if (!e || mode === 'rise' || mode === 'light' || mode === 'home') return; const p = G.trail.filter(q => q[1] <= e * PM), path = () => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); }; if (p.length < 2) return; const l = p[p.length - 1];
  c.lineCap = 'butt'; path(); c.strokeStyle = '#b9b4ae'; c.lineWidth = 38; c.stroke(); path(); c.strokeStyle = '#dfe5ea'; c.lineWidth = 28; c.stroke(); path(); c.strokeStyle = '#3c2630'; c.lineWidth = 20; c.stroke(); c.fillStyle = '#dfe5ea'; c.fillRect(l[0] - 22, l[1] - 6, 12, 10); c.fillRect(l[0] + 10, l[1] - 6, 12, 10); }
function ground(y0, y1) {
  for (let i = 0; i < LAY.length; i++) { const L = LAY[i], a = L.p * PM, b = i + 1 < LAY.length ? LAY[i + 1].p * PM : 1e6; if (b < y0 - 40 || a > y1 + 40) continue;
    c.fillStyle = L.c; c.beginPath(); const s = Math.max(a, y0 - 40), e = Math.min(b + 30, y1 + 40);
    if (a > y0 - 40 && i) { c.moveTo(0, a + Math.sin(i) * 9); for (let x = 0; x <= W; x += 20) c.lineTo(x, a + Math.sin(x * .025 + i * 2) * 10); } else { c.moveTo(0, s); c.lineTo(W, s); } c.lineTo(W, e); c.lineTo(0, e); c.fill();
  }
  // texture, fixed to the rock
  for (let r = Math.max(0, Math.floor(y0 / 54) - 1); r < y1 / 54 + 1; r++) texture(LAY[layerAt((r * 54 + 27) / PM)], r, r * 54);
  if (y0 < 30) { c.fillStyle = (spring > .5 ? land().b : land().a)[6]; c.beginPath(); c.moveTo(0, -3); for (let x = 0; x <= W; x += 30) c.quadraticCurveTo(x + 15, 13, x + 30, 5); c.lineTo(W, -3); c.fill(); }
  const heat = cl((temp(y1 / PM) - 60) / 110, 0, 1); if (heat > 0) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(255,90,30,0)'); g.addColorStop(1, `rgba(255,90,30,${heat * .5})`); c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0); }
}
function findArt(id, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 3; c.lineCap = 'round';
  if (id === 'mam') { c.fillStyle = '#c79a62'; c.beginPath(); c.moveTo(-18, -8); c.quadraticCurveTo(0, -20, 18, -8); c.lineTo(14, 13); c.quadraticCurveTo(0, 18, -13, 13); c.fill(); c.strokeStyle = '#fff4dc'; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(i * 6.5, -10); c.lineTo(i * 5.5, 11); c.stroke(); } }
  else if (id === 'gyp') { poly([[-6, 17], [-16, -6], [-7, -19], [2, -4]], '#e8fbff'); poly([[-4, 17], [2, -9], [13, -16], [17, 2]], '#bfe9f2'); poly([[-4, 17], [6, -2], [17, 2]], '#8fcbd9'); }
  else if (id === 'mas') { c.fillStyle = '#fff4dc'; c.beginPath(); c.moveTo(-20, 9); c.quadraticCurveTo(-13, -17, 0, -18); c.quadraticCurveTo(13, -17, 20, 9); c.quadraticCurveTo(0, 17, -20, 9); c.fill(); el(-7, -5, 3.5, 5, '#5a3a2a'); el(7, -5, 3.5, 5, '#5a3a2a'); for (let i = -3; i < 4; i++) poly([[i * 5 - 2, 11], [i * 5 + 2, 11], [i * 5, 18]], '#fff'); }
  else if (id === 'cer') { el(0, 0, 18, 18, '#b98952'); el(3, 3, 14, 14, '#9b6c3a'); c.strokeStyle = '#ffe0ae'; c.beginPath(); for (let a = 0; a < 15; a += .25) { const r = 17 - a * 1.05; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); c.lineWidth = 1.6; for (let a = 0; a < 6.2; a += .52) { c.beginPath(); c.moveTo(Math.cos(a) * 11, Math.sin(a) * 11); c.lineTo(Math.cos(a) * 17, Math.sin(a) * 17); c.stroke(); } }
  else if (id === 'enc') { c.strokeStyle = '#f7dcb0'; c.lineWidth = 4; c.beginPath(); c.moveTo(-5, 19); c.quadraticCurveTo(5, 9, 0, 0); c.stroke(); c.fillStyle = '#f7dcb0'; c.beginPath(); c.moveTo(0, 3); c.bezierCurveTo(-17, -2, -12, -15, -8, -20); c.lineTo(8, -20); c.bezierCurveTo(12, -15, 17, -2, 0, 3); c.fill(); c.strokeStyle = '#b98952'; c.lineWidth = 1.7; for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(i * 2, 0); c.lineTo(i * 5, -19); c.stroke(); } }
  else if (id === 'sal') { poly([[-15, -7], [0, -16], [15, -7], [0, 1]], '#fff'); poly([[-15, -7], [0, 1], [0, 18], [-15, 9]], '#ffe1e6'); poly([[15, -7], [0, 1], [0, 18], [15, 9]], '#eeb3bd'); }
  else if (id === 'chi') { poly([[-20, -14], [16, -18], [20, 13], [-14, 18]], '#d9875f'); el(0, 6, 7, 8, '#6d2412'); for (const [a, b] of [[-8, -7], [-2.5, -11], [3, -10], [8, -5]]) el(a, b, 2.6, 5, '#6d2412'); el(12, 6, 5, 2.6, '#6d2412'); }
  else if (id === 'gar') { const p = []; for (let i = 0; i < 6; i++) p.push([Math.cos(i * TAU / 6) * 17, Math.sin(i * TAU / 6) * 17]); poly(p, '#c2183c'); poly([p[3], p[4], p[5], [0, 0]], '#ef4b6c'); poly([p[0], p[1], [0, 0]], '#86102a'); }
  else if (id === 'obs') { poly([[-14, 14], [-17, -6], [-3, -19], [14, -10], [17, 10], [2, 18]], '#17181d'); poly([[-3, -19], [14, -10], [3, 2]], '#4d5160'); poly([[-17, -6], [-3, -19], [3, 2], [-8, 6]], '#2b2e38'); poly([[-8, -8], [-2, -14], [0, -6]], '#c9d2e0'); }
  else if (id === 'shq') { poly([[-13, 12], [-15, -8], [0, -19], [15, -8], [13, 12], [0, 19]], '#dfe6ea'); c.lineWidth = 1.6; c.strokeStyle = '#7f929e'; for (let i = -3; i < 4; i++) { c.beginPath(); c.moveTo(-12, i * 5 + 4); c.lineTo(12, i * 5 - 5); c.stroke(); } c.strokeStyle = '#a8674f'; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(i * 6 - 3, -13); c.lineTo(i * 6 + 4, 14); c.stroke(); } }
  else if (id === 'bub') { c.fillStyle = '#c9ecf8'; c.beginPath(); c.roundRect(-17, -17, 34, 34, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.5; for (const [x, y, q] of [[-6, -5, 6], [7, 3, 4], [-4, 9, 3], [8, -9, 3]]) { c.beginPath(); c.arc(x, y, q, 0, TAU); c.stroke(); } }
  else if (id === 'gra') { poly([[-17, 4], [-6, -15], [15, -12], [18, 5], [3, 16]], '#3c3f47'); poly([[-6, -15], [15, -12], [2, -2]], '#7d828e'); poly([[-17, 4], [2, -2], [3, 16]], '#565a65'); }
  else if (id === 'fer') { c.fillStyle = '#26231f'; c.beginPath(); c.roundRect(-18, -18, 36, 36, 6); c.fill(); c.strokeStyle = '#d9c48a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-4, 16); c.quadraticCurveTo(-2, 0, 6, -15); c.stroke(); for (let i = 0; i < 6; i++) { const y = 12 - i * 5, x = -3 + i * 1.6, q = 11 - i * 1.5; c.beginPath(); c.moveTo(x - q, y - 5); c.lineTo(x, y); c.lineTo(x + q, y - 5); c.stroke(); } }
  else if (id === 'ser') { poly([[-18, 6], [-10, -14], [8, -17], [18, -2], [10, 15], [-8, 16]], '#3f8a63'); poly([[-10, -14], [8, -17], [2, 0]], '#7fc79b'); c.strokeStyle = '#cfeedd'; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, 6); c.quadraticCurveTo(0, -2, 12, 8); c.stroke(); }
  else if (id === 'mic') { el(0, 0, 18, 18, '#20303a'); el(0, 0, 15, 15, '#9fd0c4'); el(-3, -2, 7, 7, '#4f8f7c'); el(-3, -2, 3, 3, '#cfeedd'); el(7, 6, 3.500, 3.500, '#4f8f7c'); el(6, -7, 2.500, 2.500, '#4f8f7c'); }
  else if (id === 'sul') { poly([[0, -19], [13, -5], [9, 14], [-9, 14], [-13, -5]], '#f2d53c'); poly([[0, -19], [13, -5], [0, 0]], '#fff2a0'); poly([[0, 0], [13, -5], [9, 14]], '#c9a51e'); }
  else if (id === 'tra') { c.fillStyle = '#e3c48e'; c.beginPath(); c.roundRect(-19, -16, 38, 33, 7); c.fill(); c.strokeStyle = '#c79a5a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-18, 9); c.lineTo(18, 5); c.stroke(); c.fillStyle = '#8a6a35'; c.beginPath(); c.moveTo(-12, 9); c.quadraticCurveTo(-10, -12, 13, -12); c.quadraticCurveTo(12, 8, -12, 9); c.fill(); c.strokeStyle = '#e3c48e'; c.beginPath(); c.moveTo(-12, 9); c.lineTo(10, -9); c.stroke(); }
  else if (id === 'sha') { c.fillStyle = '#e9e2d0'; c.beginPath(); c.moveTo(2, 19); c.quadraticCurveTo(-4, 2, -13, -6); c.lineTo(13, -6); c.quadraticCurveTo(8, 6, 2, 19); c.fill(); c.fillStyle = '#8a6d4e'; c.beginPath(); c.moveTo(-16, -5); c.quadraticCurveTo(-14, -19, -5, -15); c.quadraticCurveTo(0, -10, 5, -15); c.quadraticCurveTo(14, -19, 16, -5); c.closePath(); c.fill(); }
  else if (id === 'bel') { c.save(); c.rotate(.7); c.fillStyle = '#a8713c'; c.beginPath(); c.moveTo(0, 22); c.quadraticCurveTo(-7, 10, -7, -20); c.lineTo(7, -20); c.quadraticCurveTo(7, 10, 0, 22); c.fill(); c.fillStyle = '#d9a767'; c.fillRect(-4, -19, 3, 28); el(0, -20, 7, 2.6, '#6d4520'); c.restore(); }
  else if (id === 'amm') { el(0, 0, 19, 19, '#e8c14d'); c.strokeStyle = '#96701a'; c.beginPath(); for (let a = 0; a < 17; a += .25) { const q = 18 - a * 1; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.stroke(); c.lineWidth = 1.5; for (let a = 0; a < 6.2; a += .33) { c.beginPath(); c.moveTo(Math.cos(a) * 13, Math.sin(a) * 13); c.lineTo(Math.cos(a + .1) * 18, Math.sin(a + .1) * 18); c.stroke(); } }
  else if (id === 'ich') { c.fillStyle = '#e6dcc8'; c.beginPath(); c.moveTo(-22, 3); c.quadraticCurveTo(-6, -12, 8, -5); c.lineTo(20, -13); c.lineTo(17, 0); c.lineTo(21, 11); c.lineTo(8, 4); c.quadraticCurveTo(-6, 9, -22, 3); c.fill(); poly([[-2, -9], [5, -19], [7, -6]], '#e6dcc8'); poly([[-6, 5], [-3, 16], [3, 5]], '#e6dcc8'); el(-9, -1, 2.6, 2.6, '#2d333c'); }
  else if (id === 'pla') { c.fillStyle = '#efe2c6'; c.beginPath(); c.moveTo(-14, -16); c.quadraticCurveTo(18, -16, 13, 19); c.quadraticCurveTo(5, 0, -14, 0); c.closePath(); c.fill(); c.strokeStyle = '#b08d5a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, -9); c.quadraticCurveTo(8, -9, 11, 8); c.stroke(); }
  else if (id === 'aga') { ['#7a4a3a', '#e8a06a', '#fff0dc', '#c9584a', '#f4c9a0', '#a8c4d8'].forEach((q, i) => el(i * .4, i * .3, 19 - i * 3, 16 - i * 2.6, q)); }
  else { poly([[0, 19], [-15, -3], [-10, -16], [0, -19], [10, -16], [15, -3]], '#1fa58a'); poly([[0, 19], [0, -19], [10, -16], [15, -3]], '#13806b'); el(-5, -8, 3, 5, '#7ff0d0'); }
  c.restore(); }
function ent(e) {
  const x = e.x, y = e.y;
  if (e.t === 'ember') { const f = 1 + Math.sin(T * 9 + e.s) * .12; c.globalAlpha = .28; el(x, y, 17 * f, 17 * f, '#ffd23f'); c.globalAlpha = 1; c.fillStyle = '#ff6a2b'; c.beginPath(); c.moveTo(x, y - 14 * f); c.quadraticCurveTo(x + 13, y - 1, x + 8, y + 7); c.quadraticCurveTo(x, y + 13, x - 8, y + 7); c.quadraticCurveTo(x - 13, y - 1, x, y - 14 * f); c.fill(); el(x, y + 3, 5, 6, '#ffe27a'); }
  else if (e.t === 'rock') { const B = BLOCK[e.k] || BLOCK.bed, bed = e.k === 'bed', n = bed ? 4 : B[3] ? 14 : 8, p = []; if (bed) { const w = e.r * 1.06, h = e.r * .82, j = i => (hash(i, e.s) - .5) * 5; p.push([x - w, y - h + j(1)], [x + w, y - h + j(2)], [x + w, y + h + j(3)], [x - w, y + h + j(4)]); } else for (let i = 0; i < n; i++) { const a = i / n * TAU + e.s, q = e.r * (B[3] ? .97 + hash(i, e.s) * .06 : .86 + hash(i, e.s) * .26); p.push([x + Math.cos(a) * q, y + Math.sin(a) * q * (B[3] ? .86 : 1)]); }
    poly(p.map(q => [q[0] + 2, q[1] + 4]), 'rgba(43,26,36,.45)'); poly(p, B[0]); c.save(); c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.clip();
    if (bed) { c.fillStyle = B[1]; c.fillRect(x - 30, y - e.r, 60, e.r * 1.15); c.fillStyle = B[2]; c.fillRect(x - 30, y - e.r, 60, 8); } else { el(x - e.r * .3, y - e.r * .38, e.r * .85, e.r * .7, B[1]); el(x - e.r * .4, y - e.r * .55, e.r * .4, e.r * .25, B[2]); }
    if (e.k === 'gneiss') { c.strokeStyle = '#4b4452'; c.lineWidth = 2.5; for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(x - 30, y + i * 9 + 5); c.quadraticCurveTo(x, y + i * 9 - 9, x + 30, y + i * 9 + 5); c.stroke(); } } if (e.k === 'septaria') { c.strokeStyle = '#efe8c8'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(i * 1.7 + e.s) * e.r, y + Math.sin(i * 1.7 + e.s) * e.r); c.stroke(); } } c.restore(); }
  else if (e.t === 'clay') { c.save(); c.globalAlpha = .82; c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, q = .94 + hash(i % 26, e.s) * .1; c.lineTo(x + Math.cos(a) * e.a * q, y + Math.sin(a) * e.b * q); } const w = e.h === 'wice'; c.fillStyle = w ? '#5fa3c4' : '#4a4238'; c.fill(); c.globalAlpha = 1; c.clip(); for (let i = 0; i < 9; i++) { c.strokeStyle = w ? (i % 2 ? '#8cc9e2' : '#4b8caf') : i % 2 ? '#6d6252' : '#383128'; c.lineWidth = 7; c.beginPath(); const yy = y - e.b + i * 25; c.moveTo(x - e.a, yy); c.bezierCurveTo(x - 50, yy + 22, x + 50, yy - 22, x + e.a, yy + 6); c.stroke(); } for (let i = 0; i < 7; i++) el(x + (hash(i, e.s) - .5) * e.a * 1.6, y + (hash(e.s, i) - .5) * e.b * 1.5, 7, 3, 'rgba(255,255,255,.22)'); c.restore(); }
  else if (e.t === 'salt') { const g = c.createLinearGradient(0, y - e.b, 0, y + e.b); g.addColorStop(0, 'rgba(255,240,242,.25)'); g.addColorStop(.15, 'rgba(255,240,242,.92)'); g.addColorStop(.85, 'rgba(250,214,222,.92)'); g.addColorStop(1, 'rgba(250,214,222,.25)'); c.fillStyle = g; c.fillRect(0, y - e.b, W, e.b * 2); for (let i = 0; i < 24; i++) { const z = hash(i, e.s), q = 5 + z * 9; c.save(); c.translate(hash(i, 4 + e.s) * W, y + (hash(e.s, i) - .5) * e.b * 1.8); c.rotate(z * 1.5); c.fillStyle = z > .5 ? '#fff' : '#eeb3bd'; c.fillRect(-q, -q, q * 2, q * 2); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-q, -q, q, q); c.restore(); } }
  else if (e.t === 'fault') { c.save(); c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(i * 30, y - e.b + hash(i, e.s) * 16); for (let i = 12; i >= 0; i--) c.lineTo(i * 30, y + e.b - hash(e.s, i) * 16); c.clip(); c.fillStyle = 'rgba(43,26,36,.5)'; c.fillRect(-20, y - e.b, 400, e.b * 2); c.translate(180, y); c.rotate(e.dir * .62); for (let i = -6; i < 7; i++) { c.strokeStyle = i % 3 ? 'rgba(255,244,220,.3)' : '#e8d9c0'; c.lineWidth = i % 3 ? 3 : 5; c.beginPath(); c.moveTo(-280, i * 32); c.lineTo(280, i * 32 + 8); c.stroke(); } for (let i = 0; i < 26; i++) { const q = 6 + hash(i, e.s) * 9, a = (hash(i, 2 + e.s) - .5) * 440, b = (hash(e.s, i) - .5) * 360; poly([[a - q, b], [a, b - q * .8], [a + q, b + 2], [a + 1, b + q * .7]], i % 2 ? '#8c7f78' : '#5d5250'); } c.restore();
    const k = (T * 1.6) % 1; for (const s of [-1, 0, 1]) { const ax = 180 + s * 110 + e.dir * k * 30, d = e.dir; c.globalAlpha = 1 - k; poly([[ax - d * 9, y - e.b + 22], [ax + d * 9, y - e.b + 32], [ax - d * 9, y - e.b + 42]], '#ffe27a'); } c.globalAlpha = 1; }
  else if (e.t === 'gas') { el(x, y + 3, e.a + 5, e.b + 5, 'rgba(43,26,36,.55)'); el(x, y, e.a, e.b, e.sealed ? '#8e938c' : e.ch4 ? '#b8bf4a' : '#b9d6c4'); if (!e.sealed) for (let i = 0; i < 9; i++) { const k = (T * .55 + hash(i, e.s)) % 1; c.globalAlpha = 1 - k * .8; const q = 3 + hash(i, 3) * 5; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x + (hash(e.s, i) - .5) * e.a * 1.5 + Math.sin(T * 3 + i) * 4, y + 12 - k * 74, q, 0, TAU); c.stroke(); } c.globalAlpha = 1; c.font = '17px "Lilita One",Impact'; c.textAlign = 'center'; c.fillStyle = '#2b1a24'; c.fillText(e.lab || (e.ch4 ? 'GAS' : 'CO₂'), x, y + 6); }
  else if (e.t === 'magma') { const f = 1 + Math.sin(T * 4 + e.s) * .05; if (e.cold) { el(x, y, e.a, e.b, '#1b1d24'); el(x - e.a * .3, y - e.b * .35, e.a * .35, e.b * .22, '#8a94a8'); } else { c.globalAlpha = .35; el(x, y, (e.a + 18) * f, (e.b + 17) * f, '#ff3b1f'); c.globalAlpha = 1; el(x, y, e.a + 4, e.b + 4, '#5a120c'); el(x, y, e.a, e.b, '#e0301a'); el(x, y + 3, e.a * .78, e.b * .66, '#ff8a1f'); el(x + Math.sin(T * 2) * 8, y + 5, e.a * .45, e.b * .34, '#ffe27a'); for (let i = 0; i < 4; i++) { const k = (T * .7 + i / 4) % 1; el(x + (i - 1.5) * 20, y - e.b * .2 - k * 14, 3 * (1 - k) + 1, 3 * (1 - k) + 1, '#ffe27a'); } } }
  else if (e.t === 'sulf') { el(x, y + 3, e.a + 5, e.b + 5, '#5f4d0c'); el(x, y, e.a, e.b, e.in ? '#b59c35' : '#e8c51f'); el(x - e.a * .2, y - e.b * .3, e.a * .55, e.b * .35, e.in ? '#d8c675' : '#fff08a'); c.font = '17px "Lilita One",Impact'; c.textAlign = 'center'; c.fillStyle = '#4a3a08'; c.fillText('S', x, y + 7); }
  else if (e.t === 'hot') { const f = 1 + Math.sin(T * 5) * .06; c.globalAlpha = .3; el(x, y, (e.a + 16) * f, (e.b + 15) * f, '#ffd23f'); c.globalAlpha = 1; el(x, y, e.a, e.b, e.in ? '#8a5a4a' : '#ff7a2b'); if (!e.in) { el(x, y + 2, e.a * .72, e.b * .6, '#ffb52e'); c.strokeStyle = '#fff4dc'; c.lineWidth = 3; for (const s of [-1, 0, 1]) { c.beginPath(); for (let i = 0; i < 7; i++) c.lineTo(x + s * 20 + Math.sin(i * 1.1 + T * 5) * 4, y - e.b + 6 - i * 5); c.stroke(); } } }
  else if (e.t === 'mud') { c.fillStyle = '#1f7fae'; c.beginPath(); c.roundRect(x - 13, y - 17, 26, 34, 5); c.fill(); c.fillStyle = '#6fd3ff'; c.fillRect(x - 13, y - 9, 26, 4); c.fillRect(x - 13, y + 6, 26, 4); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - 9, y - 15, 4, 30); el(x, y - 17, 10, 3, '#7a5230'); }
  else if (e.t === 'find') { c.globalAlpha = .3; el(x, y, 27 + Math.sin(T * 4) * 3, 27 + Math.sin(T * 4) * 3, '#fff'); c.globalAlpha = 1; findArt(e.f.id, x, y, 1.05); }
  else if (e.t === 'cave') { c.save(); c.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, r = .93 + hash(i % 24, e.s) * .12; c.lineTo(x + Math.cos(a) * e.a * r, y + Math.sin(a) * e.b * r); } c.fillStyle = '#26343f'; c.fill(); c.clip(); for (let i = 0; i < 11; i++) { const q = i * 34 + 6, l = 26 + hash(i, e.s + 2) * 46; poly([[q - 12, y - e.b - 5], [q + 12, y - e.b - 5], [q, y - e.b + l + 24]], '#58778b'); poly([[q - 10, y + e.b + 5], [q + 10, y + e.b + 5], [q, y + e.b - l]], '#466173'); } c.restore(); }
  else if (e.t === 'water') { el(x, y + 3, e.a + 6, e.b + 6, '#14506e'); el(x, y, e.a, e.b, e.sealed ? '#9aa3a8' : '#2fa8dc'); if (!e.sealed) { c.save(); c.beginPath(); c.ellipse(x, y, e.a, e.b, 0, 0, TAU); c.clip(); for (let i = 0; i < 6; i++) { const k = (T * .8 + i / 6) % 1; el(x - e.a * .7 + i * e.a * .28, y + e.b - k * e.b * 2, 3, 3, '#d5f6ff'); } c.restore(); c.fillStyle = '#d5f6ff'; for (const s of [-1, 0, 1]) { const b = Math.sin(T * 6) * 3; poly([[x + s * 26 - 7, y - e.b - 10 + b], [x + s * 26, y - e.b - 20 + b], [x + s * 26 + 7, y - e.b - 10 + b]], '#d5f6ff'); } } }
  else { const k = 1 + e.g * .5, a = e.a * (1 + e.g * .25), b = e.b * k; el(x, y + 4, a + 3, b + 3, 'rgba(43,26,36,.35)'); el(x, y, a, b, '#f4efe9'); el(x - a * .2, y - b * .3, a * .62, b * .42, '#fff'); c.strokeStyle = '#cdbfc4'; c.lineWidth = 2; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(x + i * a * .3 - 8, y + 9 * k); c.quadraticCurveTo(x + i * a * .3, y + 2, x + i * a * .3 + 8, y + 9 * k); c.stroke(); } const wide = e.g > 0 || (G.wet > 0 && y > G.y), q = wide ? 5.5 : 3.6; if (wide || !e.in) { el(x - 13, y - 4, q, q, '#2b1a24'); el(x + 13, y - 4, q, q, '#2b1a24'); c.strokeStyle = '#2b1a24'; c.lineWidth = 2.5; c.beginPath(); if (wide) c.arc(x, y + 9, 5, 0, TAU); else { c.moveTo(x - 6, y + 7); c.lineTo(x + 6, y + 7); } c.stroke(); } }
}
function trail(pipes) { const p = G.trail; if (p.length < 2) return; const path = () => { c.beginPath(); p.forEach((q, i) => { if (!i) c.moveTo(q[0], q[1]); else c.lineTo(q[0], q[1]); }); if (!pipes) c.lineTo(G.x, G.y); };
  c.lineJoin = c.lineCap = 'round'; path(); c.strokeStyle = 'rgba(43,26,36,.75)'; c.lineWidth = 30; c.stroke(); path(); c.strokeStyle = pipes ? '#b7a99a' : '#3c2630'; c.lineWidth = 22; c.stroke();
  if (pipes) for (const [o, col] of [[-5, '#2f8fe0'], [5, '#ff4a2b']]) { c.save(); c.translate(o, 0); path(); c.strokeStyle = col; c.lineWidth = 6; c.stroke(); path(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.setLineDash([10, 26]); c.lineDashOffset = (o > 0 ? 1 : -1) * T * 260; c.stroke(); c.restore(); } }
function theo() { const g = G; if (g.inv > 0 && mode === 'play' && Math.floor(T * 14) % 2) return; c.save(); c.translate(g.x, g.y); c.rotate(cl(-g.vx / 900, -.45, .45)); const j = g.ham > 0 ? rnd(-2, 2) : Math.sin(T * 40) * .8; c.translate(j, 0);
  const up = cl((g.gey > 0 ? -.4 : 1), -1, 1);
  if (g.ham > 0) { c.globalAlpha = .5; poly([[-20, 6], [0, -90 - rnd(0, 26)], [20, 6]], '#ff6a2b'); c.globalAlpha = 1; poly([[-12, 4], [0, -62 - rnd(0, 20)], [12, 4]], '#ffd23f'); }
  // drill cone
  poly([[-15, 2], [15, 2], [0, 31]], '#c9ced6'); poly([[3, 2], [15, 2], [0, 31]], '#8d95a3'); c.strokeStyle = '#4c5160'; c.lineWidth = 2.6; for (let i = 0; i < 3; i++) { const k = (i / 3 + T * 3) % 1, y = 2 + k * 27, w = 15 * (1 - k); c.beginPath(); c.moveTo(-w, y); c.lineTo(w, y + 5 * (1 - k)); c.stroke(); }
  if (g.ball > .08) for (let i = 0; i < 7; i++) { const a = i * 2.4, q = g.ball * (5 + hash(i, 1) * 6); el(Math.sin(a) * (11 - i), 5 + i * 3.4, q, q * .85, LAY[layerAt(g.m)].tx === 'ice' ? (i % 2 ? '#a9d8ec' : '#e2f5fc') : g.clog && g.slow > 0 && SITE.lv > 5 ? '#e8c51f' : i % 2 ? '#5a4f42' : '#7a6c5a'); }
  // cab
  c.fillStyle = '#ff6a2b'; c.beginPath(); c.roundRect(-18, -13, 36, 17, 6); c.fill(); c.fillStyle = '#c94712'; c.fillRect(4, -13, 10, 17); el(-10, -4, 3, 3, '#ffe27a');
  // beard, face, helmet
  const b = Math.sin(T * 14) * 3; c.fillStyle = '#d9501e'; c.beginPath(); c.moveTo(-13, -21); c.quadraticCurveTo(-20 - b, -21 - 14 * up, -12 - b, -31 - 8 * up); c.quadraticCurveTo(-4, -12, 0, -9); c.quadraticCurveTo(4, -12, 12 + b, -31 - 8 * up); c.quadraticCurveTo(20 + b, -21 - 14 * up, 13, -21); c.quadraticCurveTo(0, 0, -13, -21); c.fill();
  el(0, -23, 11, 10, '#f7c49b'); c.fillStyle = '#d9501e'; c.beginPath(); c.moveTo(-11, -20); c.quadraticCurveTo(0, -23, 11, -20); c.quadraticCurveTo(8, -8, 0, -7); c.quadraticCurveTo(-8, -8, -11, -20); c.fill(); el(0, -20, 4, 3.4, '#ee9f77');
  const sc = g.inv > .6 || g.gey > 0; for (const s of [-4.6, 4.6]) { el(s, -25, sc ? 3.4 : 2.6, sc ? 3.8 : 2.8, '#fff'); el(s + cl(g.vx / 300, -1, 1), -24.6, 1.5, 1.7, '#2b1a24'); }
  c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(0, -28, 12.5, Math.PI, 0); c.fill(); c.fillStyle = '#e0a91c'; c.beginPath(); c.arc(0, -28, 12.5, -1, 0); c.lineTo(3, -28); c.fill(); c.fillStyle = '#ffd23f'; c.fillRect(-15, -30, 30, 4); el(0, -34, 4, 4, '#fff');
  if (g.wet > 0) { c.fillStyle = '#6fd3ff'; for (const s of [-19, 20]) { c.beginPath(); c.arc(s, -12, 3.4, 0, TAU); c.fill(); } }
  c.restore();
  if (g.wet > 0 && mode === 'play') { c.font = '16px "Lilita One",Impact'; c.textAlign = 'center'; c.fillStyle = '#d5f6ff'; c.fillText('Wet ' + Math.ceil(g.wet), g.x, g.y - 52); } }
function dragon() { const y = END * PM + 150, b = Math.sin(T * 1.6) * 4, wake = mode === 'dragon' || (G && G.why === 'dragon');
  el(180, y + 10, 230, 190, '#7a1f12'); el(180, y + 40, 200, 140, '#ff6a2b'); el(180, y + 90, 210, 90, '#ffd23f');
  c.fillStyle = '#13806b'; c.beginPath(); c.moveTo(40, y + 78); c.bezierCurveTo(20, y - 60 - b, 210, y - 90 - b, 250, y + 20); c.bezierCurveTo(300, y + 60, 340, y + 20, 322, y - 16); c.bezierCurveTo(352, y + 40, 330, y + 96, 250, y + 88); c.fill();
  for (let i = 0; i < 6; i++) { const x = 84 + i * 27; poly([[x - 11, y - 30 - Math.sin(i * .6) * 14 - b], [x + 11, y - 30 - Math.sin(i * .6) * 14 - b], [x + 4, y - 58 - Math.sin(i * .6) * 14 - b]], '#ffb52e'); }
  c.fillStyle = '#1fa58a'; c.beginPath(); c.ellipse(96, y + 46, 58, 36, -.1, 0, TAU); c.fill(); el(60, y + 58, 34, 22, '#2fc4a5'); el(44, y + 50, 3, 4, '#0c5144'); el(62, y + 47, 3, 4, '#0c5144'); poly([[118, y + 18], [136, y - 16], [138, y + 26]], '#fff4dc'); poly([[92, y + 13], [102, y - 18], [112, y + 14]], '#fff4dc');
  if (wake) { el(98, y + 32, 11, 12, '#fff'); el(95, y + 30, 5, 7, '#2b1a24'); c.strokeStyle = '#0c5144'; c.lineWidth = 3; c.beginPath(); c.arc(66, y + 60, 18, .3, 1.8); c.stroke(); } else { c.strokeStyle = '#0c5144'; c.lineWidth = 3; c.beginPath(); c.arc(98, y + 28, 10, .3, 2.8); c.stroke(); c.font = '24px "Lilita One",Impact'; c.fillStyle = '#fff'; c.fillText('z', 40 + b, y - 10); c.fillText('Z', 24, y - 34 + b); } }
function target() { const y = END * PM; if (SITE.bottom) { const m = SITE.bottom === 'magma', f = x => y + 34 + Math.sin(x * .03 + T * (m ? 1.2 : .8)) * 7; for (const [o, col] of m ? [[0, '#5a120c'], [8, '#e0301a'], [40, '#ff8a1f'], [110, '#ffd23f']] : [[0, '#e9f8ff'], [7, '#2f8fc4'], [70, '#1c6a9c'], [170, '#124b73']]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, y + 900); for (let x = 0; x <= W; x += 20) c.lineTo(x, f(x) + o); c.lineTo(W, y + 900); c.fill(); } for (let i = 0; i < 9; i++) { const k = (T * .3 + i / 9) % 1; c.globalAlpha = .7 * (1 - k); el(hash(i, 2) * W, y + 230 - k * 180, 4 + hash(i, 3) * 5, 4 + hash(i, 3) * 5, m ? '#ffe27a' : '#d5f6ff'); } c.globalAlpha = 1; c.font = '22px "Lilita One",Impact'; c.textAlign = 'center'; c.fillStyle = m ? '#5a120c' : '#fff'; c.fillText((m ? 'Magma, ' : 'Lake Vostok, ') + fmt(SITE.bot) + ' m', 180, y + 150); return; }
  const g = c.createLinearGradient(0, y - 60, 0, y + 260); g.addColorStop(0, 'rgba(255,140,40,0)'); g.addColorStop(1, 'rgba(255,140,40,.75)'); c.fillStyle = g; c.fillRect(0, y - 60, W, 900); c.setLineDash([14, 10]); c.strokeStyle = '#ffe27a'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, y + 30); c.lineTo(W, y + 30); c.stroke(); c.setLineDash([]); c.font = '22px "Lilita One",Impact'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('Target ' + fmt(SITE.bot) + ' m, ' + SITE.t[1] + ' °C', 180, y + 62); }
function draw() {
  c.setTransform(SC, 0, 0, SC, 0, 0); let sx = 0, sy = 0; if (shake > .3) { sx = rnd(-shake, shake) * .6; sy = rnd(-shake, shake) * .6; } c.translate(sx, sy - cam);
  const y0 = cam - 12, y1 = cam + VH + 12; if (y0 < 0) village(); if (y1 > -10) { c.save(); c.beginPath(); c.rect(-20, 0, 400, y1 + 40); c.clip(); ground(Math.max(0, y0), y1); c.restore(); }
  if (G) { const vis = e => !e.dead && e.y > y0 - 180 && e.y < y1 + 180; for (const e of G.ents) if ((e.t === 'cave' || e.t === 'clay' || e.band) && vis(e)) ent(e); if (y1 > (END - 12) * PM) SITE.dragon ? dragon() : target(); trail(mode !== 'play' && mode !== 'stuck' && mode !== 'dragon'); steel(); for (const e of G.ents) if (e.t !== 'cave' && e.t !== 'clay' && !e.band && vis(e)) ent(e); if (mode === 'play' || mode === 'stuck' || mode === 'dragon') theo(); }
  else mole();
  for (const p of parts) { c.globalAlpha = cl(p.l * 2, 0, 1); c.fillStyle = p.c; c.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); } c.globalAlpha = 1;
  c.textAlign = 'center'; c.lineJoin = 'round'; for (const p of pops) { c.globalAlpha = cl(p.l * 2, 0, 1); c.font = p.s + 'px "Lilita One",Impact,sans-serif'; const w = c.measureText(p.t).width / 2 + 6, x = w > 176 ? 180 : cl(p.x, w, 360 - w); c.strokeStyle = '#2b1a24'; c.lineWidth = 5; c.strokeText(p.t, x, p.y); c.fillStyle = p.c; c.fillText(p.t, x, p.y); } c.globalAlpha = 1;
  if (G && (mode === 'play' || mode === 'stuck' || mode === 'dragon')) { c.setTransform(SC, 0, 0, SC, 0, 0); logStrip(); }
}
function mole() { const y = 56 + Math.sin(T * 1.4) * 2; el(268, y + 8, 46, 30, '#8a5f2c'); el(268, y, 22, 24, '#4a3a4a'); el(262, y + 6, 6, 5, '#ff9fae'); el(258, y - 5, 2, 2, '#fff'); el(269, y - 5, 2, 2, '#fff'); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(268, y - 12, 17, Math.PI, 0); c.fill(); c.fillRect(248, y - 14, 40, 4); el(250, y + 18, 9, 5, '#ff9fae'); el(286, y + 18, 9, 5, '#ff9fae'); for (let i = 0; i < 5; i++) ent({ t: 'ember', x: 60 + i * 34, y: 58 + Math.sin(i) * 14, s: i }); }

/* ---------- loop ---------- */
function hud() { const g = G; $('dep').textContent = fmt(real(g.m)) + ' m'; $('tmp').textContent = Math.round(temp(g.m)) + ' °C'; $('ht').textContent = Math.round(g.heat) + ' heat'; const h = '♥'.repeat(Math.max(0, g.hp)) + '♡'.repeat(Math.max(0, g.hpM - g.hp)); if ($('hp').textContent !== h) $('hp').textContent = h; const b = $('mud').children[0]; b.style.width = cl(g.mud / g.mudM * 100, 0, 100) + '%'; b.style.background = g.mud < 5 ? '#ff4a5a' : '#6fd3ff'; $('ham').style.setProperty('--p', g.ham > 0 ? 100 : g.ch * 100); $('ham').classList.toggle('r', g.ch >= 1); if (g.t > talkEnd) $('talk').classList.remove('on'); if (g.t > banEnd && mode === 'play') $('ban').classList.remove('on'); }
function tick(dt) {
  T += dt; shake *= Math.pow(.002, dt);
  if (stop > 0) { stop -= dt; return; }
  if (mode === 'play') { update(dt); const lead = VH * (G.gey > 0 ? .5 : .34); cam += (G.y - lead - cam) * Math.min(1, dt * 9); hud(); }
  else if (mode !== 'home') { ending(dt); if (mode === 'stuck' || mode === 'dragon') { const ty = mode === 'dragon' ? END * PM + 120 - VH * .55 : G.y - VH * .34; cam += (ty - cam) * Math.min(1, dt * 4); } }
  else cam += (homeCam() - cam) * Math.min(1, dt * 6);
  spring += ((lit >= HOMES ? 1 : 0) - spring) * Math.min(1, dt * 1.5);
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.l -= dt; } parts = parts.filter(p => p.l > 0); for (const p of pops) { p.y -= (mode === 'play' && G.gey <= 0 ? -120 : 30) * dt; p.l -= dt * .9; } pops = pops.filter(p => p.l > 0);
}
let last = 0; function frame(t) { const dt = Math.min(.034, (t - last) / 1000 || 0); last = t; if (!paused) tick(dt); music(); draw(); requestAnimationFrame(frame); }
function fit() { const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || !h) return; cv.width = w * d; cv.height = h * d; SC = w * d / W; VH = h / w * W; if (mode === 'home') cam = homeCam(); }
const ro = new ResizeObserver(fit); ro.observe(cv);

/* ---------- screens ---------- */
const town = () => SITE.town || SITE.n;
function home() { mode = 'home'; const s = st(); $('home').hidden = false; $('hud').hidden = $('pau').hidden = true; const w = warm(s.heat); lit = w; let h = s.heat; for (let i = 0; i < w; i++) h -= need(i);
  $('hs').textContent = w >= HOMES ? `All 20 homes in ${town()} are ${SITE.hot ? 'lit' : 'warm'}. It took ${s.won || s.runs} borehole${(s.won || s.runs) === 1 ? '' : 's'}${SITE.hot ? '.' : ', and spring came early.'}` : s.runs ? `${w} of 20 homes in ${town()} are ${SITE.hot ? 'lit' : 'warm'}. The next one needs ${need(w) - Math.floor(h)} more heat.` : SITE.hot ? `The lights are out in ${town()}. Drill for heat and power all 20 homes.` : `It is freezing in ${town()}. Drill for heat and warm all 20 homes.`;
  const k = rank(sv.heat), a = RANK[k], b = RANK[k + 1]; $('rk').firstChild.textContent = a[1] + (b ? `, ${fmt(b[0] - sv.heat)} heat to ${b[1]}` : ''); $('rk').querySelector('i').style.width = (b ? (sv.heat - a[0]) / (b[0] - a[0]) * 100 : 100) + '%';
  $('ms').textContent = (sv.mis < MIS.length ? `Job: ${MIS[sv.mis].t} (+${MIS[sv.mis].r})` : 'Every job is done. Now drill for fun.') + (s.best ? ` · Deepest: ${fmt(real(s.best))} m` : ' · Drag to steer');
  $('go').textContent = s.from ? `Drill on from ${fmt(real(SITE.cas[s.from - 1]))} m` : 'Start drilling'; $('sh').textContent = sv.coin ? `Workshop: ${fmt(sv.coin)}` : 'Workshop'; $('wm').textContent = openSites().some(i => !sv.st[i].runs && i !== SI) ? 'Map: new site!' : `World map ★${allStars()}`; }
function plan() { ctxFn = plan; const s = st(), opt = [0, ...SITE.cas.slice(0, s.cas).map((_, i) => i + 1)];
  sheet(`<h2>${SITE.n}</h2><p class="n">${SITE.sub}. Target ${fmt(SITE.bot)} m, ${SITE.t[1]} °C.</p><h3>Start from</h3><div class="ch">${opt.map(i => `<button data-f="${i}" aria-pressed="${s.from === i}">${i ? 'Casing at ' + fmt(real(SITE.cas[i - 1])) + ' m' : 'Surface'}</button>`).join('')}</div>${s.cas < SITE.cas.length ? `<p class="n">Drill to ${fmt(real(SITE.cas[s.cas]))} m to cement the next casing and start from there.</p>` : ''}
  <h3>Drilling mud</h3><div class="ch">${MUD.map((m, i) => `<button data-m="${i}" aria-pressed="${sv.mud === i}">${m.n}</button>`).join('')}</div><p class="n">${MUD[sv.mud].t}</p><div class="r"><button class="b" data-a="go">Drill</button><button class="b s" data-a="x">Close</button></div>`);
  }
function column(q, S) { const x = q.getContext('2d'), H = q.height, w = q.width; S.l.forEach((l, i) => { const a = l.p / S.end * H, e = (S.l[i + 1] ? S.l[i + 1].p : S.end) / S.end * H; x.fillStyle = l.c; x.fillRect(0, a, w, e - a); x.fillStyle = 'rgba(255,255,255,.4)'; x.fillRect(0, a, w, 1.5); }); }
/* ---------- world map ---------- */
const MAP = { w: 2400, h: 1522, top: 83.6, low: -84 }, mil = a => 1.25 * Math.log(Math.tan(Math.PI / 4 + .4 * a * Math.PI / 180)); // Miller projection, same as map/world.webp
const place = ([lo, la]) => [(lo + 180) / 360, (mil(MAP.top) - mil(la)) / (mil(MAP.top) - mil(MAP.low))];
let zoom = 1500, sel = 0;
const minZoom = () => Math.max(900, Math.ceil(($('mi').clientHeight - 80) * MAP.w / MAP.h)); // smallest zoom that still fills the screen
function drawMap(keep) { zoom = Math.max(zoom, minZoom()); const b = $('mb'), m = $('mi'), cx = keep ? (m.scrollLeft + m.clientWidth / 2) / b.offsetWidth : 0, cy = keep ? (m.scrollTop + m.clientHeight / 2) / b.offsetHeight : 0, H = zoom * MAP.h / MAP.w; b.style.width = zoom + 'px'; b.style.height = H + 'px';
  let svg = '', pins = ''; SITES.forEach((q, i) => { const [u, v] = place(q.at), x = u * zoom, y = v * H, px = x + q.pin[0], py = y + q.pin[1], o = open(i), n = stars(i), neu = o && !sv.st[i].runs; svg += `<path d="M${x} ${y}L${px} ${py}"/><circle cx="${x}" cy="${y}" r="4"/>`; pins += `<button data-p="${i}" class="${o ? neu ? 'new' : 'on' : 'no'}" aria-pressed="${i === sel}" style="left:${px}px;top:${py}px"><b>${q.n}</b><i>${o ? neu ? 'New!' : '★'.repeat(n) + '☆'.repeat(3 - n) : '★ ' + q.need}</i></button>`; });
  $('mo').innerHTML = `<svg width="${zoom}" height="${H}">${svg}</svg>${pins}`; if (keep) { m.scrollLeft = cx * zoom - m.clientWidth / 2; m.scrollTop = cy * H - m.clientHeight / 2; } }
function center(i) { const m = $('mi'), q = SITES[i], [u, v] = place(q.at), H = zoom * MAP.h / MAP.w; m.scrollLeft = u * zoom + q.pin[0] / 2 - m.clientWidth / 2; m.scrollTop = 70 + v * H + q.pin[1] / 2 - m.clientHeight / 2; }
function card() { const q = SITES[sel], o = open(sel), z = sv.st[sel], n = stars(sel), w = warm(z.heat, q), left = q.need - allStars();
  $('mc').innerHTML = `<div class="mh"><canvas width="28" height="190"></canvas><div><h2>${q.n}</h2><p class="n">${q.sub} · <b>${fmt(q.bot)} m, ${q.t[1]} °C</b></p><p>${q.about}</p>${o ? `<p class="go"><span class="${z.done ? 'y' : ''}">★ Reach the target</span><span class="${w >= UNLOCK ? 'y' : ''}">★ ${q.hot ? 'Light' : 'Warm'} ${UNLOCK} homes</span><span class="${w >= HOMES ? 'y' : ''}">★ All ${HOMES} homes</span></p>` : `<p class="n"><b>Locked.</b> Collect ${left} more ${left > 1 ? 'stars' : 'star'} to drill here.</p>`}</div></div><div class="r"><button class="b" data-g="1" ${o ? '' : 'disabled'}>${o ? (sel === SI ? 'Drill here' : 'Go to ' + q.n) : 'Locked'}</button><button class="b s" data-g="0">Close</button></div>`; column($('mc').querySelector('canvas'), q); }
function map() { audio(); $('pan').hidden = true; sel = SI; $('map').hidden = false; $('ms2').textContent = `★ ${allStars()} of ${SITES.length * 3}`; card(); drawMap(); center(sel); }
$('mo').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sel = +b.dataset.p; for (const q of $('mo').querySelectorAll('button')) q.setAttribute('aria-pressed', q === b); card(); });
$('mc').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('map').hidden = true; if (b.dataset.g === '1') { sv.site = sel; setSite(sel); spring = 0; save(); G = null; home(); plan(); } else { G = null; home(); } });
$('zi').onclick = () => { zoom = Math.min(3600, zoom * 1.5); drawMap(true); }; $('zo').onclick = () => { zoom = Math.max(minZoom(), zoom / 1.5); drawMap(true); }; $('le').onclick = () => { $('lg').hidden = !$('lg').hidden; };

// The phone's back button pauses a run instead of closing the app.
const guardBack = () => { try { if (history.state !== 'run') history.pushState('run', ''); } catch (e) {} };
addEventListener('popstate', () => { if (!paused) pauseMenu(); });
function start() { guardBack(); audio(); $('pan').hidden = true; $('home').hidden = true; $('hud').hidden = false; $('ham').hidden = $('pau').hidden = false; G = fresh(); parts = []; pops = []; mode = 'play'; paused = false; $('ban').classList.remove('on'); hud(); talk('start', true); if (sv.runs === 0) { G.li = 0; banner('Drag to steer', 'Catch embers, dodge hard rock'); banEnd = 3; } tone(196, .5, 'sawtooth', .15, 392); }
function shopHTML() { return UP.map((u, i) => { const l = sv.up[u.k], max = l >= 4; return `<button data-u="${i}" ${max || sv.coin < u.c[l] ? 'disabled' : ''}><b>${u.n}</b>${u.t}<br><em>${max ? 'Fully upgraded' : u.c[l] + ' coins'}</em> · level ${l}/4</button>`; }).join(''); }
const sheet = h => { $('pb').innerHTML = h; $('pan').hidden = false; const b = $('pb').querySelector('.b'); b && b.focus({ preventScroll: true }); $('pb').scrollTop = 0; };
let ctxFn = null;
function shop() { ctxFn = shop; sheet(`<h2>Workshop</h2><p>You have <b>${sv.coin} coins</b>. Every bit of heat you deliver pays one.</p><div class="up">${shopHTML()}</div><div class="r"><button class="b" data-a="go">Drill</button><button class="b s" data-a="x">Close</button></div>`); }
function results() { home(); ctxFn = results; const g = G; if (!g) return; const nw = g.w1 - g.w0; sheet(`<h2>${g.win ? SITE.hot ? 'Every home has power!' : 'The whole village is warm!' : g.why === 'dragon' ? 'You petted the dragon' : g.why === 'target' ? 'Target depth reached!' : nw ? `${nw} more ${nw > 1 ? 'homes are' : 'home is'} ${SITE.hot ? 'lit' : 'warm'}` : 'Good hole!'}</h2>${g.win ? `<p>All 20 homes in ${town()}, in ${st().won} borehole${st().won === 1 ? '' : 's'}. Frau Häberle has withdrawn her complaint.</p>` : ''}<div class="sum"><div><b>${fmt(g.dep)} m</b><span>${g.rec ? 'New record!' : Math.round(g.tmax) + ' °C down there'}</span></div><div><b>+${g.total}</b><span>heat and coins</span></div><div><b>${g.best}</b><span>best streak</span></div></div>${g.stars > 0 ? `<p class="st"><b>${'★'.repeat(g.stars)}</b> New ${g.stars > 1 ? 'stars' : 'star'} for ${SITE.n}! You have ${allStars()}.</p>` : ''}${g.next.length ? `<p><b>New on the world map: ${g.next.map(i => SITES[i].n).join(', ')}.</b></p>` : ''}${g.rk ? `<p><b>Promoted to ${RANK[g.rk][1]}!</b> Bonus: ${50 * g.rk} coins.</p>` : ''}${g.newCas ? `<p>Casing cemented at ${fmt(real(SITE.cas[g.newCas - 1]))} m. ${g.why === 'target' || g.why === 'dragon' ? 'You can pick it as a start under Start and mud.' : 'The next hole continues from there.'}</p>` : ''}${g.misOk ? `<p>Job done: ${g.misOk.t}, +${g.misOk.r}.</p>` : ''}${g.boom ? `<p>The church rose ${g.boom * 12} cm. Repairs cost ${g.boom * 6}.</p>` : ''}${g.newF.length ? `<p>New in your collection: ${g.newF.map(i => FIND.find(f => f.id === i).n).join(', ')}.</p>` : ''}<h3 style="margin-top:14px;font-size:20px">Workshop: ${sv.coin} coins</h3><div class="up">${shopHTML()}</div><div class="r"><button class="b" data-a="go">Drill again</button><button class="b s" data-a="${g.next.length ? 'map' : 'x'}">${g.next.length ? 'World map' : 'Village'}</button></div>`); }
function finds() { ctxFn = finds; sheet(`<h2>Field book</h2><h3>Finds: ${sv.finds.length} of ${FIND.length}</h3><div class="fi">${FIND.map(f => { const h = sv.finds.includes(f.id); return `<div><canvas width="140" height="120" data-f="${h ? f.id : ''}"></canvas><b>${h ? f.n : 'Not found yet'}</b>${h ? f.t : 'Look in: ' + f.w}</div>`; }).join('')}</div><h3>Drilling problems: ${HAZ.filter(h => sv.seen[h.id]).length} of ${HAZ.length}</h3>${HAZ.map(h => `<p><b>${sv.seen[h.id] ? h.n : 'Not met yet'}</b>${sv.seen[h.id] ? '<br>' + h.t : ''}</p>`).join('')}<p>Wet anhydrite is no joke. In Staufen im Breisgau, geothermal drilling in 2007 let water reach it, and parts of the old town rose by tens of centimetres.</p><div class="r"><button class="b" data-a="x">Close</button></div>`);
  for (const q of $('pb').querySelectorAll('canvas')) { const x = q.getContext('2d'); if (q.dataset.f) withCtx(x, () => findArt(q.dataset.f, 70, 60, 2.5)); else { x.fillStyle = '#dcc79c'; x.font = '64px "Lilita One",Impact'; x.textAlign = 'center'; x.fillText('?', 70, 82); } } }
function pauseMenu() { if (mode !== 'play') return; paused = true; ctxFn = null; sheet(`<h2>Paused</h2><p>${sv.mis < MIS.length ? 'Job: ' + MIS[sv.mis].t : ''}</p><p><b>Blue:</b> water under pressure. Leaves you wet for 6 seconds.<br><b>White with a face:</b> anhydrite. Fine dry, terrible wet.<br><b>Bubbles:</b> gas. Never use the hammer there.<br><b>Dark clay:</b> clogs the bit. Wiggle to clean it.<br><b>Pink salt:</b> bring brine. <b>Arrows:</b> a fault, steer against it.<br><b>Orange:</b> thermal water, grab it!<br><b>Red glow:</b> magma. Get wet first and it turns to glass.<br><b>Hammer:</b> fills with embers. Smashes rock and seals water.</p><p>Arrow keys and space work too.</p><div class="r"><button class="b" data-a="res">Keep drilling</button></div>`); }
$('go').onclick = start; $('si').onclick = () => { audio(); plan(); }; $('wm').onclick = map; $('sh').onclick = () => { audio(); shop(); }; $('mu').onclick = () => { audio(); finds(); }; $('pau').onclick = pauseMenu;
$('ham').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); hammer(); });
$('pb').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.f || b.dataset.m) { const d = b.dataset, y = $('pb').scrollTop; if (d.f) st().from = +d.f; if (d.m) sv.mud = +d.m; save(); G = null; home(); plan(); $('pb').scrollTop = y; } else if (b.dataset.u) { const u = UP[b.dataset.u], l = sv.up[u.k]; if (l < 4 && sv.coin >= u.c[l]) { sv.coin -= u.c[l]; sv.up[u.k]++; save(); [0, 7, 12].forEach((n, i) => tone(hz(n), .15, 'square', .08, 0, ac && ac.currentTime + i * .06)); home(); ctxFn && ctxFn(); } } else if (b.dataset.a === 'go') start(); else if (b.dataset.a === 'map') { G = null; home(); map(); } else if (b.dataset.a === 'res') { guardBack(); $('pan').hidden = true; paused = false; } else { $('pan').hidden = true; G = null; home(); } });
const mute = () => { $('wv').style.display = sv.mute ? 'none' : ''; if (master) master.gain.value = sv.mute ? 0 : .5; }; $('snd').onclick = () => { sv.mute = !sv.mute; audio(); mute(); save(); };
let drag = null; const sx = e => (e.clientX - cv.getBoundingClientRect().left) / cv.clientWidth * W;
cv.addEventListener('pointerdown', e => { if (mode !== 'play') return; drag = { id: e.pointerId, x: sx(e), t: G.tx }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
cv.addEventListener('pointermove', e => { if (mode !== 'play' || paused) return; if (e.pointerType === 'mouse') { G.tx = cl(sx(e), 18, 342); return; } if (drag && drag.id === e.pointerId) { const n = drag.t + (sx(e) - drag.x) * 1.35; G.tx = cl(n, 18, 342); if (n !== G.tx) { drag.t = G.tx; drag.x = sx(e); } } });
const up = e => { if (drag && drag.id === e.pointerId) drag = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = 1; else if (e.key === 'ArrowRight' || e.key === 'd') keys.r = 1; else if (e.key === ' ' && mode === 'play') { e.preventDefault(); if (!e.repeat) hammer(); } else if ((e.key === 'Escape' || e.key === 'p') && mode === 'play') { if (paused) { $('pan').hidden = true; paused = false; } else pauseMenu(); } else return; });
addEventListener('keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = 0; if (e.key === 'ArrowRight' || e.key === 'd') keys.r = 0; });
document.addEventListener('visibilitychange', () => { if (document.hidden && !paused) pauseMenu(); });
const boot = d => { if (d && d.sv) load(d.sv); else try { load(JSON.parse(localStorage.getItem(KEY))); } catch (e) {} setSite(sv.site); mute(); home(); fit(); requestAnimationFrame(frame); };
window.theoTest = { get G() { return G; }, get mode() { return mode; }, sv, start, tick, hammer, home, UP, warm, plan, finds, setSite, SITES, open, map, allStars, stars }; // used by the balance test
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ sv })); hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
}
