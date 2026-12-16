/* Saved progress, sound, the connection to the piano, and the drawn keyboard. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayAdd = n => { const d = new Date(); d.setDate(d.getDate() + n); return dayKey(d); };
const N = window.Native || null;
/* Older tablets: their browser engine may not know rounded rectangles yet. */
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { const [a, b, c, d] = Array.isArray(r) ? r : [r, r, r, r]; this.moveTo(x + a, y); this.lineTo(x + w - b, y); this.quadraticCurveTo(x + w, y, x + w, y + b); this.lineTo(x + w, y + h - c); this.quadraticCurveTo(x + w, y + h, x + w - c, y + h); this.lineTo(x + d, y + h); this.quadraticCurveTo(x, y + h, x, y + h - d); this.lineTo(x, y + a); this.quadraticCurveTo(x, y, x + a, y); this.closePath(); };

/* ---------- Progress ---------- */
const FRESH = { v: 1, days: {}, steps: {}, runs: [], notes: {}, hands: { R: [0, 0], L: [0, 0] }, read: {}, lessons: {}, review: {}, drills: {}, plan: {}, songs: [], theory: {}, sight: {}, recs: {}, trouble: {}, vel: null, parts: {},
  set: { goal: 15, names: 'abc', sound: 'auto', click: true, fingers: true, letters: true, sheet: true, other: true, offset: 0, motion: true, chime: true, autopause: true, remind: false, remindAt: '20:00', asked: false } };
let S = JSON.parse(JSON.stringify(FRESH));
function adopt(o) { if (!o || o.v !== 1) return false; S = Object.assign(JSON.parse(JSON.stringify(FRESH)), o); S.set = Object.assign({}, FRESH.set, o.set); for (const p of S.songs) PIECES[p.id] = Object.assign({}, p); return true; }
try { adopt(JSON.parse((N ? N.load() : localStorage.getItem('piano')) || 'null')); } catch (e) { console.warn('progress not read', e); }
let saveT = 0;
function saveNow() { clearTimeout(saveT); saveT = 0; const j = JSON.stringify(S); try { N ? N.save(j) : localStorage.setItem('piano', j); if (window.tellAndroidSafe) tellAndroidSafe(); } catch (e) { toast('Progress could not be saved.'); } }
const save = () => { if (!saveT) saveT = setTimeout(saveNow, 800); };
const today = () => S.days[dayKey()] || (S.days[dayKey()] = { ms: 0, n: 0 });
let lastPlay = 0;
function countPractice(t) { const d = today(); if (lastPlay && t > lastPlay) { const gap = t - lastPlay; if (gap < 20000) { const g = S.set.goal * 60000, was = d.ms; d.ms += gap; if (was < g && d.ms >= g) { toast(`Daily goal reached: ${S.set.goal} minutes.`); confetti(70); } } } lastPlay = t; d.n++; save(); }
const mins = k => Math.round(((S.days[k] || {}).ms || 0) / 60000);
function streak() { let n = 0, i = mins(dayKey()) >= 1 ? 0 : -1; while (mins(dayAdd(i)) >= 1) { n++; i--; } return n; }

/* ---------- Names ---------- */
const ABC = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], DO = ['Do', 'Do#', 'Ré', 'Ré#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'];
const FLAT = { 1: ['D♭', 'Ré♭'], 3: ['E♭', 'Mi♭'], 6: ['G♭', 'Sol♭'], 8: ['A♭', 'La♭'], 10: ['B♭', 'Si♭'] };
const nameOf = (m, key) => { const i = S.set.names === 'do' ? 1 : 0; return /^(F|Bb|Eb)$/.test(key) && FLAT[m % 12] ? FLAT[m % 12][i] : (i ? DO : ABC)[m % 12].replace('#', '♯'); };
const isBlack = m => [1, 3, 6, 8, 10].includes(m % 12);

/* ---------- Sound: through the piano itself when connected, otherwise from the tablet ---------- */
let ac = null, comp = null;
function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); comp = ac.createDynamicsCompressor(); comp.connect(ac.destination); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; }
const voices = {}; const sent = new Set(); let pianoName = '';
const viaPiano = () => N && pianoName && S.set.sound !== 'tablet';
function synthOn(m, v) {
  const c = audio(); if (!c) return; synthOff(m);
  const t = c.currentTime, f = 440 * 2 ** ((m - 69) / 12), g = c.createGain(), lp = c.createBiquadFilter(), len = clamp(5 - (m - 36) / 18, 1.2, 5);
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f * (3 + v / 18)), t); lp.frequency.exponentialRampToValueAtTime(Math.min(4000, f * 2.2), t + len * .5);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.26 * v / 100, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + len);
  lp.connect(g); g.connect(comp);
  const os = [[1, 1], [2.001, .42], [3.004, .2], [4.01, .1], [5.02, .05]].map(([r, a]) => { const o = c.createOscillator(), x = c.createGain(); o.frequency.value = f * r; x.gain.value = a; o.connect(x); x.connect(lp); o.start(t); o.stop(t + len); return o; });
  voices[m] = { g, os };
}
function synthOff(m) { const v = voices[m]; if (!v) return; delete voices[m]; const t = ac.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, .07); v.os.forEach(o => { try { o.stop(t + .5); } catch (e) { } }); }
function soundOn(m, v = 74) { if (viaPiano()) { N.send(0x90, m, v); sent.add(m); } else synthOn(m, v); }
function soundOff(m) { if (sent.has(m)) { sent.delete(m); if (N) N.send(0x80, m, 0); } synthOff(m); }
function hush() { [...sent].forEach(soundOff); Object.keys(voices).forEach(m => synthOff(+m)); }
function click(strong, when) { const c = audio(); if (!c) return; const t = Math.max(c.currentTime, when || 0), o = c.createOscillator(), g = c.createGain(); o.frequency.value = strong ? 1760 : 1175; g.gain.setValueAtTime(.3, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + .06); }

/* ---------- Keys coming in ---------- */
const held = new Map(), ears = new Set();
function keyIn(on, m, vel, t, src) {
  if (on) { held.set(m, t); countPractice(t); } else held.delete(m);
  for (const f of [...ears]) f(on, m, vel, t, src);
}
window.midiIn = (st, m, v, age) => keyIn(st === 0x90, m, v, performance.now() - (age || 0), 'midi');
window.midiState = n => { const was = pianoName; pianoName = n; held.clear(); if (n !== was) { toast(n ? n + ' is connected. Press any key.' : 'Piano disconnected.'); document.dispatchEvent(new Event('piano')); } };
if (N) pianoName = N.midiName();
else if (navigator.requestMIDIAccess) navigator.requestMIDIAccess().then(a => { const go = () => { let n = ''; a.inputs.forEach(i => { n = n || i.name; i.onmidimessage = e => { const [s, d, v] = e.data, k = s & 240; if (k === 144 || k === 128) keyIn(k === 144 && v > 0, d, v, e.timeStamp, 'midi'); }; }); if (n !== pianoName) midiState(n); }; a.onstatechange = go; go(); }, () => { });
/* Typing A to K on a computer keyboard plays middle C upwards, handy for testing. */
const TYPE = 'awsedftgyhujkolp';
addEventListener('keydown', e => { const i = TYPE.indexOf(e.key); if (i >= 0 && !e.repeat && !/INPUT/.test(e.target.tagName)) { soundOn(60 + i); keyIn(true, 60 + i, 80, performance.now(), 'type'); } });
addEventListener('keyup', e => { const i = TYPE.indexOf(e.key); if (i >= 0) { soundOff(60 + i); keyIn(false, 60 + i, 0, performance.now(), 'type'); } });

/* ---------- Drawn keyboard ---------- */
function keyMap(lo, hi, w) {
  while (isBlack(lo)) lo--; while (isBlack(hi)) hi++;
  const whites = []; for (let m = lo; m <= hi; m++) if (!isBlack(m)) whites.push(m);
  const ww = w / whites.length, x = {};
  whites.forEach((m, i) => x[m] = { x: i * ww, w: ww });
  for (let m = lo; m <= hi; m++) if (isBlack(m)) { const b = ww * .6, shift = { 1: -.1, 3: .1, 6: -.12, 8: 0, 10: .12 }[m % 12] * ww; x[m] = { x: x[m - 1].x + ww - b / 2 + shift, w: b }; }
  return { lo, hi, ww, x, whites };
}
function drawKeys(c, K, y, h, o = {}) {
  const col = o.color || (() => null), lab = o.label || (() => ''), W = K.whites.length * K.ww;
  c.fillStyle = '#1e1215'; c.fillRect(0, y, W, h); c.fillStyle = '#b01636'; c.fillRect(0, y - 5, W, 6);
  for (const m of K.whites) {
    const f = col(m), k = f && f.dx ? { x: K.x[m].x + f.dx, w: K.x[m].w } : K.x[m], dn = f && f.down ? 3 : 0;
    c.fillStyle = f ? f.c : '#fff'; c.beginPath(); c.roundRect(k.x + .75, y, k.w - 1.5, h - 5 + dn, [0, 0, 6, 6]); c.fill();
    if (!dn) { c.fillStyle = '#0000001f'; c.beginPath(); c.roundRect(k.x + .75, y + h - 11, k.w - 1.5, 6, [0, 0, 6, 6]); c.fill(); }
    const t = lab(m); if (t) { c.fillStyle = f ? '#1e1215' : '#8d7b80'; c.font = `700 ${clamp(k.w * .36, 11, 22)}px Gabarito`; c.textAlign = 'center'; c.fillText(t, k.x + k.w / 2, y + h - 20 + dn); }
  }
  for (let m = K.lo; m <= K.hi; m++) if (isBlack(m)) {
    const f = col(m), k = f && f.dx ? { x: K.x[m].x + f.dx, w: K.x[m].w } : K.x[m], bh = h * .62 + (f && f.down ? 3 : 0);
    c.fillStyle = '#1e1215'; c.beginPath(); c.roundRect(k.x, y, k.w, bh, [0, 0, 5, 5]); c.fill();
    c.fillStyle = f ? f.c : '#4a3a3f'; c.beginPath(); c.roundRect(k.x + k.w * .14, y, k.w * .72, bh - k.w * .22, [0, 0, 4, 4]); c.fill();
  }
}
function fit(cv) { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return { c, w: r.width, h: r.height }; }
function keyAt(K, x, y, h) { for (let m = K.lo; m <= K.hi; m++) if (isBlack(m) && y < h * .62 && x >= K.x[m].x && x < K.x[m].x + K.x[m].w) return m; return K.whites.find(m => x >= K.x[m].x && x < K.x[m].x + K.ww); }
/* Lets fingers play a drawn keyboard. geo() gives {K, y, h}. */
function touchKeys(cv, geo) {
  const on = {}, up = e => { const m = on[e.pointerId]; if (m != null) { delete on[e.pointerId]; soundOff(m); keyIn(false, m, 0, performance.now(), 'touch'); } };
  cv.onpointerdown = e => { const r = cv.getBoundingClientRect(), g = geo(); if (!g) return; const y = e.clientY - r.top - g.y; if (y < 0) return; const m = keyAt(g.K, e.clientX - r.left, y, g.h); if (m == null) return; on[e.pointerId] = m; soundOn(m); keyIn(true, m, 80, performance.now(), 'touch'); };
  cv.onpointerup = cv.onpointercancel = cv.onpointerleave = up;
}
const mixWhite = (h, a) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * a + 255 * (1 - a)).toString(16).padStart(2, '0')).join('');
/* A keyboard that lights up live. */
function liveKeys(cv, lo, hi, mark, wave) {
  let K, run = true, g; const born = performance.now(), pulse = () => .72 + .28 * Math.sin((performance.now() - born) / 260);
  const draw = () => { if (!run || !cv.isConnected) return; g = fit(cv); const L = g.w < 600 && hi - lo > 40 ? 48 : lo, H = g.w < 600 && hi - lo > 40 ? 84 : hi; K = keyMap(L, H, g.w); const m = mark ? mark() : {}, age = performance.now() - born, wv = k => { if (!wave || !motion() || age > 1500) return null; const d = age / 1000 * 1.25 - (k - lo) / (hi - lo); return d > 0 && d < .16 ? { c: d < .08 ? '#ffb52e' : '#ffd98f', down: 1 } : null; }; drawKeys(g.c, K, 5, g.h - 5, { color: k => held.has(k) ? { c: m[k] ? '#5ee0a0' : '#ffb52e', down: 1 } : m[k] ? { c: motion() ? mixWhite(m[k], pulse()) : m[k] } : wv(k), label: k => m[k] || (S.set.letters && k % 12 === 0) ? nameOf(k) : '' }); requestAnimationFrame(draw); };
  touchKeys(cv, () => K && { K, y: 5, h: g.h - 5 }); draw(); return () => run = false;
}
let toastT; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 3200); }
