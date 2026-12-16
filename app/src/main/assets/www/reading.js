/* The reading course: chapters made of small steps, and a generator for fresh sight-reading music.
   Steps: see (look and tap), play (find the key), name (pick the letter), next (play the second note),
   hold (note lengths), tap (rhythm), touch (smooth or short), check (ten questions to finish). */
const CHAPTERS = [
  { id: 'r1', title: 'The seven names', sub: 'Letters on the keyboard', steps: [
    { s: 'see', t: 'Only seven names', d: 'White keys are called C, D, E, F, G, A, B. After B the names start again at C. So once you know seven keys, you know them all.', keys: [60, 62, 64, 65, 67, 69, 71] },
    { s: 'see', t: 'The black keys are your map', d: 'C is just left of the two black keys. F is just left of the three black keys. Find those two and the rest falls into place.', keys: [60, 65] },
    { s: 'play', t: 'Find the key', by: 'name', pool: [60, 62, 64, 65, 67, 69, 71], any: 1, n: 8 },
    { s: 'check', by: 'name', pool: [60, 62, 64, 65, 67, 69, 71], any: 1 }] },
  { id: 'r2', title: 'How the staff works', sub: 'Lines, spaces, up and down', steps: [
    { s: 'see', t: 'Five lines, four spaces', d: 'Notes sit on a line or in a space between two lines. Tap the notes: the first sits on a line, the second in a space.', clef: 'treble', notes: [67, 69] },
    { s: 'see', t: 'Up on the page is right on the piano', d: 'Every move from a line to the next space is one white key. Tap along the ladder and watch the keys.', clef: 'treble', notes: [60, 62, 64, 65, 67, 69, 71, 72] },
    { s: 'see', t: 'Two staffs, two hands', d: 'Piano music uses two staffs. The upper one, with the treble clef, is mostly your right hand. The lower one, with the bass clef, is mostly your left hand. Middle C sits between them.', clef: 'treble', notes: [60], keys: [60] },
    { s: 'next', t: 'One step up or down', d: 'The first note is named. Play the second one.', pairs: [[60, 62], [64, 65], [67, 65], [62, 64], [65, 64], [64, 62]] },
    { s: 'check', kind: 'next', pairs: [[60, 62], [62, 64], [64, 65], [65, 67], [67, 65], [65, 64], [64, 62], [62, 60], [67, 69], [69, 67]] }] },
  { id: 'r3', title: 'Treble clef landmarks', sub: 'Three notes you never forget', steps: [
    { s: 'see', t: 'Learn three, work out the rest', d: 'Middle C has its own short line below the staff. G sits on the second line, where the treble clef curls. High C sits in the third space.', clef: 'treble', notes: [60, 67, 72], names: 1 },
    { s: 'play', t: 'Play the landmark', clef: 'treble', pool: [60, 67, 72], n: 8 },
    { s: 'next', t: 'One step from a landmark', d: 'The first note is named. The second is its neighbour.', pairs: [[60, 62], [67, 69], [67, 65], [72, 71], [72, 74], [67, 69]] },
    { s: 'check', clef: 'treble', pool: [60, 62, 65, 67, 69, 71, 72] }] },
  { id: 'r4', title: 'Treble spaces', sub: 'F, A, C, E', steps: [
    { s: 'see', t: 'The spaces spell FACE', d: 'From the bottom up, the four spaces are F, A, C, E. They spell the word "face".', clef: 'treble', notes: [65, 69, 72, 76], names: 1 },
    { s: 'name', t: 'Which note is it?', clef: 'treble', pool: [65, 69, 72, 76], n: 6 },
    { s: 'play', t: 'Now play it', clef: 'treble', pool: [65, 69, 72, 76], n: 8 },
    { s: 'check', clef: 'treble', pool: [60, 65, 67, 69, 72, 76] }] },
  { id: 'r5', title: 'Treble lines', sub: 'E, G, B, D, F', steps: [
    { s: 'see', t: 'Every Good Boy Does Fine', d: 'From the bottom up, the five lines are E, G, B, D, F. The sentence helps at first. Later you will recognise them at sight.', clef: 'treble', notes: [64, 67, 71, 74, 77], names: 1 },
    { s: 'name', t: 'Which note is it?', clef: 'treble', pool: [64, 67, 71, 74, 77], n: 6 },
    { s: 'play', t: 'Now play it', clef: 'treble', pool: [64, 67, 71, 74, 77], n: 8 },
    { s: 'check', clef: 'treble', pool: [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77] }] },
  { id: 'r6', title: 'Bass clef landmarks', sub: 'The left hand starts here', steps: [
    { s: 'see', t: 'Three anchors again', d: 'The two dots of the bass clef hug the line for F. Low C sits in the second space. Middle C has its own short line, this time above the staff.', clef: 'bass', notes: [48, 53, 60], names: 1 },
    { s: 'play', t: 'Play the landmark', clef: 'bass', pool: [48, 53, 60], n: 8 },
    { s: 'next', t: 'One step from a landmark', d: 'The first note is named. Play the second.', clef: 'bass', pairs: [[48, 50], [53, 55], [53, 52], [60, 59], [48, 47], [53, 55]] },
    { s: 'check', clef: 'bass', pool: [47, 48, 50, 52, 53, 55, 60] }] },
  { id: 'r7', title: 'Bass spaces and lines', sub: 'The whole lower staff', steps: [
    { s: 'see', t: 'Spaces: A, C, E, G', d: '"All Cows Eat Grass", from the bottom up.', clef: 'bass', notes: [45, 48, 52, 55], names: 1 },
    { s: 'play', t: 'Play the spaces', clef: 'bass', pool: [45, 48, 52, 55], n: 6 },
    { s: 'see', t: 'Lines: G, B, D, F, A', d: '"Good Boys Do Fine Always", from the bottom up.', clef: 'bass', notes: [43, 47, 50, 53, 57], names: 1 },
    { s: 'play', t: 'Play the lines', clef: 'bass', pool: [43, 47, 50, 53, 57], n: 6 },
    { s: 'check', clef: 'bass', pool: [43, 45, 47, 48, 50, 52, 53, 55, 57, 60] }] },
  { id: 'r8', title: 'How long notes last', sub: 'Whole, half, quarter', steps: [
    { s: 'see', t: 'The shape tells the length', d: 'A quarter note is filled in and lasts 1 beat. A half note is hollow with a stem and lasts 2. A whole note is hollow with no stem and lasts 4.', clef: 'treble', notes: [{ m: 67, d: 'q', l: '1 beat' }, { m: 67, d: 'h', l: '2 beats' }, { m: 67, d: 'w', l: '4 beats' }] },
    { s: 'hold', t: 'Press and hold', d: 'Press any key and keep it down for exactly the right number of beats. The count starts when you press.', list: [4, 2, 1, 2, 4] },
    { s: 'see', t: 'A dot adds half', d: 'A dot after a note makes it half as long again. So a dotted half note lasts 3 beats: 2 plus 1.', clef: 'treble', notes: [{ m: 67, d: 'h', l: '2 beats' }, { m: 67, d: 'hd', l: '3 beats' }] },
    { s: 'hold', t: 'With the dot', list: [3, 2, 3], d: 'Hold each one for its full length.' },
    { s: 'check', kind: 'hold', list: [2, 4, 1, 3, 2, 1] }] },
  { id: 'r9', title: 'Rhythm and rests', sub: 'Counting what you see', steps: [
    { s: 'see', t: 'Two in one beat', d: 'Eighth notes last half a beat. Two of them are joined by a beam. Count "one and two and".', clef: 'treble', notes: [{ m: 67, d: 'q', l: 'one' }, { m: 67, d: '8', l: 'two' }, { m: 67, d: '8', l: 'and' }, { m: 67, d: 'q', l: 'three' }] },
    { s: 'tap', t: 'Tap this rhythm', pat: [1, 1, 1, 1] }, { s: 'tap', t: 'Tap this rhythm', pat: [1, .5, .5, 1, 1] },
    { s: 'see', t: 'Silence is written too', d: 'This sign is a quarter rest: one beat of silence. Keep counting through it, and do not play.', clef: 'treble', notes: [{ m: 67, d: 'q', l: 'one' }, { r: 1, d: 'q', l: 'rest' }, { m: 67, d: 'q', l: 'three' }, { m: 67, d: 'q', l: 'four' }] },
    { s: 'tap', t: 'Watch the rest', pat: [1, -1, 1, 1] }, { s: 'tap', t: 'Long and short', pat: [2, .5, .5, 1] },
    { s: 'check', kind: 'tap', pats: [[1, 1, .5, .5, 1], [.5, .5, 1, -1, 1], [1.5, .5, 1, 1]] }] },
  { id: 'r10', title: 'Smooth or short', sub: 'How to touch the keys', steps: [
    { s: 'see', t: 'Legato: joined together', d: 'A curved line over or under the notes means legato. Let go of one key at the moment the next goes down, with no silence between them.', clef: 'treble', notes: [60, 62, 64, 65, 67], slur: 1 },
    { s: 'touch', t: 'Play these five notes smoothly', kind: 'legato' },
    { s: 'see', t: 'Staccato: short and light', d: 'A dot above or below a note means staccato. Touch the key and leave at once, as if it were hot. Do not confuse it with the dot beside a note, which makes it longer.', clef: 'treble', notes: [60, 62, 64, 65, 67], stac: 1 },
    { s: 'touch', t: 'Play these five notes short', kind: 'staccato' },
    { s: 'check', kind: 'touch', kinds: ['legato', 'staccato', 'legato'] }] },
  { id: 'r11', title: 'Sharps and flats', sub: 'Reading the black keys', steps: [
    { s: 'see', t: 'Sharp: next key to the right', d: 'A sharp sign before a note moves it one key to the right. That is usually a black key. The sign counts until the end of the bar.', clef: 'treble', notes: [65, { m: 66 }, 67, { m: 68 }], names: 1 },
    { s: 'play', t: 'Play the sharps', clef: 'treble', pool: [61, 63, 66, 68, 70], n: 6 },
    { s: 'see', t: 'Flat: next key to the left', d: 'A flat sign moves the note one key to the left. B flat and A sharp are the same black key with two names.', clef: 'treble', notes: [71, { m: 70, f: 1 }, 64, { m: 63, f: 1 }], names: 1 },
    { s: 'play', t: 'Play the flats', clef: 'treble', pool: [61, 63, 66, 68, 70], flat: 1, n: 6 },
    { s: 'check', clef: 'treble', pool: [61, 63, 66, 68, 70, 65, 67, 71], flat: 2 }] },
  { id: 'r12', title: 'Reading by distance', sub: 'How fast readers do it', steps: [
    { s: 'see', t: 'Steps and skips', d: 'Line to the next space is a step: the next white key. Line to the next line is a skip: miss one white key. Line, skip a line, line is five fingers wide.', clef: 'treble', notes: [{ m: 64, l: 'start' }, { m: 65, l: 'step' }, { m: 64, l: 'start' }, { m: 67, l: 'skip' }, { m: 64, l: 'start' }, { m: 71, l: 'five' }] },
    { s: 'next', t: 'Judge the distance', d: 'Do not name the second note. Just measure how far it is.', pairs: [[60, 64], [64, 67], [67, 64], [65, 69], [67, 60], [64, 71], [72, 69]] },
    { s: 'next', t: 'The same in the bass clef', d: 'Distances look identical in every clef.', clef: 'bass', pairs: [[48, 52], [52, 55], [55, 52], [48, 55], [53, 50], [57, 53]] },
    { s: 'check', kind: 'next', pairs: [[60, 64], [65, 69], [67, 64], [64, 71], [72, 69], [67, 60], [62, 65], [71, 74], [69, 65], [74, 67]] }] },
  { id: 'r13', title: 'Above and below the staff', sub: 'Ledger lines', steps: [
    { s: 'see', t: 'The ladder goes on', d: 'Notes that do not fit get their own short lines, called ledger lines. The pattern of lines and spaces simply continues.', clef: 'treble', notes: [57, 59, 60, 79, 81, 83, 84], names: 1 },
    { s: 'play', t: 'High and low', clef: 'treble', pool: [57, 59, 60, 79, 81, 83, 84], n: 8 },
    { s: 'see', t: 'In the bass clef', d: 'Below the staff you find E, D and the lowest C on your piano.', clef: 'bass', notes: [36, 38, 40, 41, 60, 62], names: 1 },
    { s: 'play', t: 'High and low', clef: 'bass', pool: [36, 38, 40, 41, 60, 62], n: 8 },
    { s: 'check', clef: 'both', pool: [36, 40, 41, 43, 57, 59, 60, 79, 81, 84] }] }
];
const SIGHT = [
  { n: 1, title: 'Right hand, five notes', d: 'Quarter and half notes from C to G' }, { n: 2, title: 'Left hand, five notes', d: 'The same in the bass clef' },
  { n: 3, title: 'Hands take turns', d: 'Both clefs, one hand at a time' }, { n: 4, title: 'Both hands', d: 'Skips and eighth notes over long notes' }, { n: 5, title: 'New position', d: 'G major with F sharp, three beats in a bar' }];
/* Makes a fresh, singable tune: mostly steps, a few skips, ending at home. */
function makeSight(n, rnd = Math.random) {
  const pick = a => a[Math.floor(rnd() * a.length)], L = { n: 'C3 D3 E3 F3 G3'.split(' ') }, R = 'C4 D4 E4 F4 G4'.split(' '), G = 'G4 A4 B4 C5 D5 E5 F#5 G5'.split(' ');
  const cells = n === 5 ? [[1, 1, 1], [2, 1], [1, .5, .5, 1], [3]] : n === 4 ? [[1, 1, 1, 1], [1, 1, 2], [.5, .5, 1, 2], [1, .5, .5, 1, 1]] : [[1, 1, 1, 1], [1, 1, 2], [2, 2], [2, 1, 1]], bars = n === 3 ? 8 : n < 3 ? 4 : 6;
  const tune = (set, count, home) => { let i = home ? 0 : pick([0, 2, 4]); const out = []; for (let b = 0; b < count; b++) { const last = b === count - 1, cell = last ? (n === 5 ? [1, 1, 1] : [1, 1, 2]) : pick(cells.filter(c => c.length > 1)); out.push(cell.map((len, k) => { if (last && k === cell.length - 1) i = 0; else if (last && k === cell.length - 2) i = 1; else { const j = pick(n > 3 ? [-2, -1, -1, 1, 1, 2, 0] : [-1, -1, 1, 1, 0, 2, -2]); i = i + j < 0 || i + j >= set.length ? i - j : i + j; i = Math.max(0, Math.min(set.length - 1, i)); } return set[i] + ':' + len; }).join(' ')); } return out; };
  const len = n === 5 ? 3 : 4, rest = 'r:' + len, o = { ts: [len, 4], key: n === 5 ? 'G' : 'C', bpm: n < 3 ? 72 : 66, kind: 'sight', sight: n, level: 0, by: 'Sight reading', pos: n < 5 ? 1 : 0, only: 1 };
  if (n === 1) o.R = tune(R, bars, 1).join(' | '); else if (n === 2) o.L = tune(L.n, bars, 1).join(' | ');
  else if (n === 3) { const a = tune(R, bars), b = tune(L.n, bars); o.R = a.map((x, i) => i % 4 < 2 ? x : rest).join(' | '); o.L = b.map((x, i) => i % 4 < 2 ? rest : x).join(' | '); }
  else if (n === 4) { const a = tune(R, bars, 1); o.R = a.join(' | '); o.L = a.map((_, i) => (i === bars - 1 ? 'C3' : i === bars - 2 ? 'G3' : pick(['C3', 'G3', 'F3', 'E3'])) + ':4').join(' | '); }
  else { const a = tune(G, bars, 1); o.R = a.join(' | '); o.L = a.map((_, i) => (i === bars - 1 ? 'G3' : i === bars - 2 ? 'D3' : pick(['G3', 'D3', 'C3', 'B2'])) + ':3').join(' | '); }
  const h = n === 1 ? 'R' : n === 2 ? 'L' : 'RL'; o.ladder = [{ h, m: 'wait', s: .6, t: 'At your own pace' }, { h, m: 'tempo', s: .7, t: 'In time' }];
  return Object.assign(o, { id: 'sight' + n, title: 'Sight reading: ' + SIGHT[n - 1].title.toLowerCase() });
}
if (typeof module !== 'undefined') module.exports = { CHAPTERS, SIGHT, makeSight };
