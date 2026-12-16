// Checks every song and lesson: bar lengths, key range, fingering, and that lessons point at real pieces.
const { PIECES, STAGES, buildPiece, parseMidi } = require('../app/src/main/assets/www/music.js');
require('../app/src/main/assets/www/songs.js');
const assert = require('assert'); let bad = 0;
for (const p of Object.values(PIECES)) try {
  const b = buildPiece(p);
  if (b.sheet.R && b.sheet.L) assert.strictEqual(b.sheet.R.bars, b.sheet.L.bars, 'hands have different lengths');
  for (const n of b.notes) assert(n.midi >= 36 && n.midi <= 96, 'outside the 61 keys: ' + n.midi);
  for (const n of b.notes) assert(!b.notes.some(m => m !== n && m.midi === n.midi && m.hand !== n.hand && m.t < n.t + n.dur - 1e-6 && n.t < m.t + m.dur - 1e-6), `both hands on key ${n.midi} in bar ${n.bar + 1}`);
} catch (e) { bad++; console.error(p.id + ': ' + e.message); }
const ids = new Set();
for (const s of STAGES) for (const l of s.lessons) { assert(!ids.has(l.id)); ids.add(l.id); assert(l.drill || PIECES[l.piece], l.id + ' has no piece'); }
// A tiny two-track MIDI file must come back as right and left hand.
const trk = b => [0x4d, 0x54, 0x72, 0x6b, 0, 0, 0, b.length, ...b];
const mid = Uint8Array.from([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, 0, 2, 0, 96, ...trk([0, 0xff, 0x51, 3, 7, 0xa1, 0x20, 0, 0x90, 72, 80, 96, 72, 0, 0, 74, 80, 96, 74, 0, 0, 0xff, 0x2f, 0]), ...trk([0, 0x90, 48, 80, 0x81, 0x40, 0x80, 48, 0, 0, 0xff, 0x2f, 0])]);
const m = parseMidi(mid.buffer, 'Test_song.mid');
assert.deepStrictEqual(m.raw, [[0, 2, 48, 'L'], [0, 1, 72, 'R'], [1, 1, 74, 'R']]); assert.strictEqual(m.bpm, 120); assert.strictEqual(m.title, 'Test song');
// The reading course and the sight-reading generator.
const { CHAPTERS, makeSight } = require('../app/src/main/assets/www/reading.js');
for (const c of CHAPTERS) { assert.strictEqual(c.steps[c.steps.length - 1].s, 'check', c.id); for (const x of c.steps) { for (const q of x.pat ? [x.pat] : x.pats || []) assert.strictEqual(q.reduce((a, b) => a + Math.abs(b), 0), 4, c.id + ' rhythm'); for (const m of x.pool || []) assert(m >= 36 && m <= 96); } }
for (let n = 1; n <= 5; n++) for (let i = 0; i < 400; i++) { const q = makeSight(n), b = buildPiece(q); for (const x of b.notes) assert(x.midi >= 36 && x.midi <= 96); for (const h of b.hands) { const v = b.notes.filter(x => x.hand === h).map(x => x.midi); assert(new Set(v).size > 1, q.id + ' is one note'); } }
console.log(CHAPTERS.length + ' reading chapters and 2000 sight-reading tunes checked');
console.log(Object.keys(PIECES).length + ' pieces and ' + ids.size + ' lessons checked, ' + bad + ' problems');
process.exit(bad ? 1 : 0);
