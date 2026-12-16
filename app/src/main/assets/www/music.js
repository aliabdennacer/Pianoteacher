/* Songs, exercises and lessons.
   Notation: pitch:beats@fingers, "+" joins a chord, "r" rests, "~" ties the last note on, "|" ends a bar.
   A length stays in force until the next one. */
const PIECES = {};
const add = (id, title, o) => { PIECES[id] = Object.assign({ id, title, ts: [4, 4], key: 'C', bpm: 80, kind: 'exercise', level: 1 }, o); };
const times = (n, s) => Array(n).fill(s).join(' | ');

/* ---------- Stage 1 ---------- */
add('find-c', 'Find every C', { bpm: 60, pos: 0, R: 'C4:2@1 C5:2 | C6:2 C5:2 | C4:2 C5:2 | C6:2 C4:2' });
add('cde', 'Three fingers', { bpm: 66, pos: 1, R: 'C4:1 D4 E4 D4 | C4 D4 E4:2 | E4:1 D4 C4 D4 | E4 D4 C4:2 | C4:1 E4 D4 E4 | C4 E4 C4:2' });
add('five', 'Five fingers, five keys', { bpm: 72, pos: 1, R: 'C4:1 D4 E4 F4 | G4:4 | G4:1 F4 E4 D4 | C4:4 | C4:1 E4 D4 F4 | E4 G4 F4 D4 | E4 D4 C4:2' });
add('buns', 'Hot Cross Buns', { kind: 'song', by: 'Traditional', bpm: 84, pos: 1, R: 'E4:1 D4 C4:2 | E4:1 D4 C4:2 | C4:1 C4 C4 C4 | D4 D4 D4 D4 | E4 D4 C4:2' });
add('mary', 'Mary Had a Little Lamb', { kind: 'song', by: 'Traditional', bpm: 96, pos: 1, R: 'E4:1 D4 C4 D4 | E4 E4 E4:2 | D4:1 D4 D4:2 | E4:1 G4 G4:2 | E4:1 D4 C4 D4 | E4 E4 E4 E4 | D4 D4 E4 D4 | C4:4' });
add('lh-five', 'Left hand wakes up', { bpm: 66, pos: 1, L: 'C3:1 D3 E3 F3 | G3:4 | G3:1 F3 E3 D3 | C3:4 | C3:1 G3 C3 G3 | E3 G3 D3 G3 | F3 D3 E3 D3 | C3:4' });
add('ode1', 'Ode to Joy, first tune', { kind: 'song', by: 'Ludwig van Beethoven', bpm: 92, pos: 1, R: 'E4:1 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4 D4 D4:2 | E4:1 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4 C4 C4:2' });

/* ---------- Stage 2 ---------- */
add('turns', 'Hands take turns', { level: 2, bpm: 72, pos: 1,
  R: 'C4:1 D4 E4 F4 | r:4 | G4:1 F4 E4 D4 | r:4 | C4:1 E4 G4 E4 | r:4 | D4:1 E4 C4:2',
  L: 'r:4 | G3:1 F3 E3 D3 | r:4 | C3:1 D3 E3 F3 | r:4 | G3:1 E3 C3 E3 | r:2 C3:2' });
add('mirror', 'Mirror hands', { level: 2, bpm: 63, pos: 1,
  R: 'C4:1 D4 E4 F4 | G4 F4 E4 D4 | C4:2 E4 | G4 E4 | C4:1 D4 E4 D4 | C4:4',
  L: 'G3:1 F3 E3 D3 | C3 D3 E3 F3 | G3:2 E3 | C3 E3 | G3:1 F3 E3 F3 | G3:4' });
add('parallel', 'Walking together', { level: 2, bpm: 63, pos: 1,
  R: 'C4:1 D4 E4 F4 | G4 F4 E4 D4 | C4:2 E4 | G4:2 E4 | C4:1 D4 E4 D4 | C4:4',
  L: 'C3:1 D3 E3 F3 | G3 F3 E3 D3 | C3:2 E3 | G3:2 E3 | C3:1 D3 E3 D3 | C3:4' });
add('mary2', 'Mary Had a Little Lamb, two hands', { kind: 'song', by: 'Traditional', level: 2, bpm: 92, pos: 1,
  R: PIECES.mary.R, L: 'C3:4 | C3 | G3 | C3 | C3 | C3 | G3 | C3' });
add('twinkle', 'Twinkle, Twinkle, Little Star', { kind: 'song', by: 'Traditional French tune', level: 2, bpm: 88,
  R: 'C4:1@1 C4@1 G4@4 G4@4 | A4@5 A4@5 G4:2@4 | F4:1@3 F4 E4@2 E4 | D4@1 D4@1 C4:2@1 | G4:1@5 G4 F4@4 F4 | E4@3 E4 D4:2@2 | G4:1@5 G4 F4@4 F4 | E4@3 E4 D4:2@2 | C4:1@1 C4 G4@4 G4 | A4@5 A4 G4:2@4 | F4:1@3 F4 E4@2 E4 | D4@1 D4@1 C4:2@1',
  L: 'C3:4@5 | F3:2@2 C3@5 | F3@2 C3@5 | G3@1 C3@5 | C3@5 F3@2 | C3@5 G3@1 | C3@5 F3@2 | C3@5 G3@1 | C3:4@5 | F3:2@2 C3@5 | F3@2 C3@5 | G3@1 C3@5' });
add('saints', 'When the Saints Go Marching In', { kind: 'song', by: 'Traditional', level: 2, bpm: 112, pos: 1,
  R: 'r:1 C4 E4 F4 | G4:4 | r:1 C4 E4 F4 | G4:4 | r:1 C4 E4 F4 | G4:2 E4 | C4 E4 | D4:4 | r:1 E4 E4 D4 | C4:3 C4:1 | E4:2 G4 | F4:2 E4:1 F4 | G4:2 E4 | C4 D4 | C4:4',
  L: 'r:4 | C3:4 | C3 | C3 | C3 | C3 | C3 | G3 | G3 | C3 | C3 | F3 | C3 | G3 | C3' });
add('jingle', 'Jingle Bells, chorus', { kind: 'song', by: 'James Pierpont', level: 2, bpm: 116, pos: 1,
  R: 'E4:1 E4 E4:2 | E4:1 E4 E4:2 | E4:1 G4 C4:1.5 D4:.5 | E4:4 | F4:1 F4 F4:1.5 F4:.5 | F4:1 E4 E4 E4:.5 E4 | E4:1 D4 D4 E4 | D4:2 G4 | E4:1 E4 E4:2 | E4:1 E4 E4:2 | E4:1 G4 C4:1.5 D4:.5 | E4:4 | F4:1 F4 F4:1.5 F4:.5 | F4:1 E4 E4 E4:.5 E4 | G4:1 G4 F4 D4 | C4:4',
  L: 'C3:4 | C3 | C3 | C3 | F3 | C3 | G3 | G3 | C3 | C3 | C3 | C3 | F3 | C3 | G3 | C3' });

/* ---------- Stage 3 ---------- */
add('eighths', 'Two notes per beat', { level: 3, bpm: 66, pos: 1,
  R: 'C4:1 C4:.5 D4 E4:1 E4 | F4:.5 E4 D4 C4 D4:2 | C4:.5 D4 E4 F4 G4:1 G4 | G4:.5 F4 E4 D4 C4:2',
  L: 'C3:2 C3 | F3 G3 | C3 C3 | G3 C3' });
add('jacques', 'Frère Jacques', { kind: 'song', by: 'Traditional French', level: 3, bpm: 96,
  R: 'C4:1@1 D4 E4 C4 | C4 D4 E4 C4 | E4@3 F4 G4:2 | E4:1 F4 G4:2 | G4:.5@4 A4@5 G4 F4@3 E4:1@2 C4@1 | G4:.5@4 A4@5 G4 F4@3 E4:1@2 C4@1 | C4:1@2 G3@1 C4:2@2 | C4:1 G3 C4:2',
  L: 'C3:2@5 G3@1 | C3 G3 | C3 C3 | C3 C3 | C3 C3 | C3 C3 | C3:4 | C3' });
add('ode2', 'Ode to Joy, complete', { kind: 'song', by: 'Ludwig van Beethoven', level: 3, bpm: 100, pos: 1,
  R: 'E4:1 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:1.5 D4:.5 D4:2 | E4:1 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2 | D4:1 D4 E4 C4 | D4 E4:.5 F4 E4:1 C4 | D4 E4:.5 F4 E4:1 D4 | C4 D4 G4:2 | E4:1 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2',
  L: 'C3:4 | G3 | C3 | C3:2 G3 | C3:4 | G3 | C3 | G3:2 C3 | G3 C3 | G3 C3 | G3 C3 | D3 G3 | C3:4 | G3 | C3 | G3:2 C3' });
add('c-rh', 'C major scale, right hand', { level: 3, bpm: 66, scale: 1, R: 'C4:1@1 D4@2 E4@3 F4@1 | G4@2 A4@3 B4@4 C5@5 | C5@5 B4@4 A4@3 G4@2 | F4@1 E4@3 D4@2 C4@1' });
add('c-lh', 'C major scale, left hand', { level: 3, bpm: 66, scale: 1, L: 'C3:1@5 D3@4 E3@3 F3@2 | G3@1 A3@3 B3@2 C4@1 | C4@1 B3@2 A3@3 G3@1 | F3@2 E3@3 D3@4 C3@5' });
add('c-both', 'C major scale, hands together', { level: 3, bpm: 60, scale: 1, R: PIECES['c-rh'].R.replace(/4@/g, '4@'), L: 'C3:1@5 D3@4 E3@3 F3@2 | G3@1 A3@3 B3@2 C4@1 | C4@1 B3@2 A3@3 G3@1 | F3@2 E3@3 D3@4 C3@5' });
PIECES['c-both'].R = 'C5:1@1 D5@2 E5@3 F5@1 | G5@2 A5@3 B5@4 C6@5 | C6@5 B5@4 A5@3 G5@2 | F5@1 E5@3 D5@2 C5@1';
add('g-scale', 'G major scale', { level: 3, bpm: 66, key: 'G', scale: 1, R: 'G4:1@1 A4@2 B4@3 C5@1 | D5@2 E5@3 F#5@4 G5@5 | G5@5 F#5@4 E5@3 D5@2 | C5@1 B4@3 A4@2 G4@1', L: 'G2:1@5 A2@4 B2@3 C3@2 | D3@1 E3@3 F#3@2 G3@1 | G3@1 F#3@2 E3@3 D3@1 | C3@2 B2@3 A2@4 G2@5' });
add('birthday', 'Happy Birthday', { kind: 'song', by: 'Patty and Mildred Hill', level: 3, bpm: 100, ts: [3, 4], key: 'F',
  R: 'r:2 C4:.5@1 C4@1 | D4:1@2 C4@1 F4@4 | E4:2@3 C4:.5@1 C4 | D4:1@2 C4@1 G4@5 | F4:2@4 C4:.5@1 C4 | C5:1@5 A4@3 F4@1 | E4@2 D4@1 Bb4:.5@5 Bb4 | A4:1@4 F4@2 G4@3 | F4:3@2',
  L: 'r:3 | F3 | C3 | C3 | F3 | F3 | Bb2 | F3:2 C3:1 | F3:3' });

/* ---------- Stage 4 ---------- */
add('triads', 'Three chords that run the world', { level: 4, bpm: 60,
  R: 'C4+E4+G4:2@135 C4+E4+G4 | F4+A4+C5 F4+A4+C5 | G4+B4+D5 G4+B4+D5 | C4+E4+G4:4', L: 'C3:4@5 | F3@2 | G3@1 | C3@5' });
add('inversions', 'Smooth chord changes', { level: 4, bpm: 63,
  R: 'C4+E4+G4:4@135 | C4+F4+A4@135 | C4+E4+G4@135 | B3+D4+G4@125 | C4+E4+G4@135 | C4+F4+A4@135 | B3+D4+G4@125 | C4+E4+G4@135', L: 'C3:4@5 | F3@2 | C3 | G3@1 | C3 | F3 | G3 | C3' });
add('progression', 'The four-chord song', { level: 4, bpm: 76, kind: 'song', by: 'Pop progression C, G, Am, F',
  R: 'C4+E4+G4:1@135 C4+E4+G4 C4+E4+G4 C4+E4+G4 | B3+D4+G4@125 B3+D4+G4 B3+D4+G4 B3+D4+G4 | C4+E4+A4@125 C4+E4+A4 C4+E4+A4 C4+E4+A4 | C4+F4+A4@135 C4+F4+A4 C4+F4+A4 C4+F4+A4 | C4+E4+G4 C4+E4+G4 C4+E4+G4 C4+E4+G4 | B3+D4+G4 B3+D4+G4 B3+D4+G4 B3+D4+G4 | C4+F4+A4 C4+F4+A4 B3+D4+G4 B3+D4+G4 | C4+E4+G4:4',
  L: 'C3:4 | G2 | A2 | F2 | C3 | G2 | F2:2 G2 | C3:4' });
add('broken', 'Broken chords', { level: 4, bpm: 60,
  L: 'C3:.5@5 G3@2 C4@1 G3 C3 G3 C4 G3 | G2@5 D3@2 G3@1 D3 G2 D3 G3 D3 | A2@5 E3@2 A3@1 E3 A2 E3 A3 E3 | F2@5 C3@2 F3@1 C3 F2 C3 F3 C3 | C3 G3 C4 G3 C3:2',
  R: 'E4:4@3 | D4@2 | C4@1 | C4@1 | E4@3' });
add('grace', 'Amazing Grace', { kind: 'song', by: 'Traditional hymn', level: 4, bpm: 84, ts: [3, 4], key: 'G',
  R: 'r:2 D4:1@1 | G4:2@2 B4:.5@4 G4@2 | B4:2@4 A4:1@3 | G4:2@2 E4:1@1 | D4:2@1 D4:1 | G4:2@2 B4:.5@4 G4@2 | B4:2@4 A4:1@3 | D5:3@5 | ~:2 B4:1@3 | D5:1.5@5 B4:.5@3 D5@5 B4@3 | G4:2@1 D4:1@1 | E4:1.5@1 G4:.5@3 G4 E4@1 | D4:2@1 D4:1 | G4:2@2 B4:.5@4 G4@2 | B4:2@4 A4:1@3 | G4:3@2',
  L: 'r:3 | G2+B2+D3@531 | G2+B2+D3 | C3+E3+G3 | G2+B2+D3 | G2+B2+D3 | G2+B2+D3 | D3+F#3+A3 | D3+F#3+A3 | G2+B2+D3 | G2+B2+D3 | C3+E3+G3 | G2+B2+D3 | G2+B2+D3 | D3+F#3+A3 | G2+B2+D3' });
add('green', 'Greensleeves', { kind: 'song', by: 'Traditional English', level: 4, bpm: 100, ts: [3, 4],
  R: 'r:2 A4:1 | C5:2 D5:1 | E5:1.5 F5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:2 A4:1 | A4:1.5 G#4:.5 A4:1 | B4:2 G#4:1 | E4:2 A4:1 | C5:2 D5:1 | E5:1.5 F5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:1.5 B4:.5 A4:1 | G#4:1.5 F#4:.5 G#4:1 | A4:3 | A4:3',
  L: 'r:3 | A2:1@5 E3@2 A3@1 | A2 E3 A3 | G2@5 D3@2 G3@1 | G2 D3 G3 | F2@5 C3@2 F3@1 | F2 C3 F3 | E2@5 B2@2 E3@1 | E2 B2 E3 | A2 E3 A3 | A2 E3 A3 | G2 D3 G3 | G2 D3 G3 | A2 E3 A3 | E2 B2 E3 | A2 E3 A3 | A2:3' });
add('canon', 'Canon in D', { kind: 'song', by: 'Johann Pachelbel, arranged', level: 4, bpm: 72, key: 'D',
  R: 'F#5:2 E5 | D5 C#5 | B4 A4 | B4 C#5 | D5 C#5 | B4 A4 | G4 F#4 | G4 E4 | D5:1 F#5 A5 G5 | F#5 D5 F#5 E5 | D5 B4 D5 A4 | G4 B4 A4 G4 | F#4:4',
  L: 'D3:2 A2 | B2 F#2 | G2 D2 | G2 A2 | D3 A2 | B2 F#2 | G2 D2 | G2 A2 | D3 A2 | B2 F#2 | G2 D2 | G2 A2 | D2:4' });

/* ---------- Stage 5 ---------- */
add('am-scale', 'A harmonic minor scale', { level: 5, bpm: 72, scale: 1, R: 'A4:.5@1 B4@2 C5@3 D5@1 E5@2 F5@3 G#5@4 A5@5 | A5 G#5@4 F5@3 E5@2 D5@1 C5@3 B4@2 A4@1 | A4:4', L: 'A2:.5@5 B2@4 C3@3 D3@2 E3@1 F3@3 G#3@2 A3@1 | A3 G#3@2 F3@3 E3@1 D3@2 C3@3 B2@4 A2@5 | A2:4' });
add('alberti', 'Sonata in C, K. 545, opening', { kind: 'song', by: 'Wolfgang Amadeus Mozart, ornament simplified', level: 5, bpm: 104,
  R: 'C5:2 E5:1 G5 | B4:1.5 C5:.25 D5 C5:2 | A5:2 G5:1 C6 | G5:1 F5:.5 E5:.25 F5 E5:2',
  L: 'C4:.5@5 G4@1 E4@3 G4@1 C4 G4 E4 G4 | D4@5 G4@1 F4@2 G4 C4@5 G4 E4@3 G4 | C4@5 A4@1 F4@3 A4 C4 G4@1 E4@3 G4 | B3@5 G4@1 D4@3 G4 C4@5 G4 E4@3 G4' });
add('minuet', 'Minuet in G', { kind: 'song', by: 'Christian Petzold', level: 5, bpm: 112, ts: [3, 4], key: 'G',
  R: 'D5:1@5 G4:.5@1 A4@2 B4@3 C5@4 | D5:1@5 G4@1 G4@1 | E5@3 C5:.5@1 D5@2 E5@3 F#5@4 | G5:1@5 G4@1 G4 | C5@4 D5:.5@5 C5@4 B4@3 A4@2 | B4:1@3 C5:.5@4 B4@3 A4@2 G4@1 | F#4:1@2 G4:.5@1 A4@2 B4@3 G4@1 | A4:3@2 | D5:1@5 G4:.5@1 A4@2 B4@3 C5@4 | D5:1@5 G4@1 G4@1 | E5@3 C5:.5@1 D5@2 E5@3 F#5@4 | G5:1@5 G4@1 G4 | C5@4 D5:.5@5 C5@4 B4@3 A4@2 | B4:1@3 C5:.5@4 B4@3 A4@2 G4@1 | A4:1@2 B4:.5@3 A4@2 G4@1 F#4@2 | G4:3@1',
  L: 'G3+B3+D4:2 A3:1 | B3:3 | C4 | B3 | A3 | G3 | D4:1 B3 G3 | D4 D3:.5 C4 B3 A3 | B3:2 A3:1 | G3 B3 G3 | C4:3 | B3:1 C4:.5 B3 A3 G3 | A3:2 F#3:1 | G3:2 B3:1 | C4 D4 D3 | G3:2 G2:1' });
add('elise', 'Für Elise, opening', { kind: 'song', by: 'Ludwig van Beethoven', level: 5, bpm: 66, ts: [3, 8],
  R: 'r:1 E5:.25@5 D#5@4 | E5@5 D#5@4 E5@5 B4@2 D5@4 C5@3 | A4:.5@1 r:.25 C4@1 E4@2 A4@4 | B4:.5@5 r:.25 E4@1 G#4@3 B4@4 | C5:.5@5 r:.25 E4@1 E5@5 D#5@4 | E5@5 D#5@4 E5@5 B4@2 D5@4 C5@3 | A4:.5@1 r:.25 C4@1 E4@2 A4@4 | B4:.5@5 r:.25 E4@1 C5@3 B4@2 | A4:1.5@1',
  L: 'r:1.5 | r | A2:.25@5 E3@2 A3@1 r r:.5 | E2:.25@5 E3@2 G#3@1 r r:.5 | A2:.25@5 E3@2 A3@1 r r:.5 | r:1.5 | A2:.25@5 E3@2 A3@1 r r:.5 | E2:.25@5 E3@2 G#3@1 r r:.5 | A2:.25@5 E3@2 A3@1 r r:.5' });
{
  const chords = ['C4 E4 G4 C5 E5', 'C4 D4 A4 D5 F5', 'B3 D4 G4 D5 F5', 'C4 E4 G4 C5 E5', 'C4 E4 A4 E5 A5', 'C4 D4 F#4 A4 D5', 'B3 D4 G4 D5 G5', 'B3 C4 E4 G4 C5', 'A3 C4 E4 G4 C5', 'D3 A3 D4 F#4 C5', 'G3 B3 D4 G4 B4'].map(c => c.split(' '));
  add('prelude', 'Prelude in C, BWV 846, first page', { kind: 'song', by: 'Johann Sebastian Bach', level: 5, bpm: 66,
    R: chords.map(c => times(2, `r:.5 ${c[2]}:.25 ${c[3]} ${c[4]} ${c[2]} ${c[3]} ${c[4]}`).replace(/\|/g, '')).join(' | ') + ' | C4+E4+G4+C5:4',
    L: chords.map(c => times(2, `${c[0]}:.25 ${c[1]} r:.5 r:1`).replace(/\|/g, '')).join(' | ') + ' | C3:4' });
}
add('gymno', 'Gymnopédie No. 1, opening', { kind: 'song', by: 'Erik Satie', level: 5, bpm: 72, ts: [3, 4], key: 'D',
  R: 'r:3 | r | r | r | r:1 F#5 A5 | G5 F#5 C#5 | B4 C#5 D5 | A4:3 | F#4 | ~ | ~ | ~',
  L: times(4, 'G2:1 B3+D4+F#4:2 | D2:1 A3+C#4+F#4:2') + ' | ' + times(2, 'G2:1 B3+D4:2 | D2:1 A3+C#4:2') });

/* ---------- The course ---------- */
const D = (type, opt) => Object.assign({ drill: type }, opt);
const STAGES = [
  { n: 1, title: 'First notes', when: 'About weeks 1 to 4', can: 'Play simple tunes with each hand and find any white key.', lessons: [
    { id: 'l1', title: 'Sit down and find C', piece: 'find-c', cards: [
      ['Sit so your arms feel heavy', 'Sit in the middle of the keyboard, on the front half of the chair. Your elbows should be level with the keys or slightly higher. Drop your shoulders.'],
      ['Curve your fingers', 'Let your hand hang at your side, then bring it to the keys without changing its shape. That relaxed curve is your playing shape. Press with the fingertip, not the flat finger.'],
      ['Find C', 'Look at the black keys. They come in groups of two and three. The white key just left of every group of two is C. The C nearest the middle of your Casio is called middle C.', [60, 72, 84, 48, 36]]] },
    { id: 'l2', title: 'Finger numbers: C, D, E', piece: 'cde', cards: [
      ['Every finger has a number', 'Thumb is 1, index 2, middle 3, ring 4, little finger 5. It is the same in both hands. The numbers on the falling notes tell you which finger to use.'],
      ['Three keys, three fingers', 'Put your right thumb on middle C. Finger 2 rests on D and finger 3 on E. Keep them touching the keys, even when they are not playing.', [60, 62, 64]]] },
    { id: 'l3', title: 'All five fingers', piece: 'five', cards: [
      ['The C position', 'Add F with finger 4 and G with finger 5. Your hand does not move at all: five fingers, five keys.', [60, 62, 64, 65, 67]],
      ['Long and short', 'A long falling bar means hold the key down until the bar ends. In the sheet music a black note with a stem lasts one beat, a hollow one lasts two, and a hollow one with no stem lasts four.']] },
    { id: 'l4', title: 'Your first song', piece: 'buns', cards: [
      ['Connect the notes', 'Let go of one key exactly as you press the next one, like walking. Pianists call this legato, and it is what makes a melody sing.']] },
    { id: 'l5', title: 'Mary Had a Little Lamb', piece: 'mary', cards: [
      ['Look ahead', 'Keep your eyes on the screen, not on your hands. Your fingers already know where the five keys are. Try to see the next note before you finish this one.']] },
    { id: 'l6', title: 'The left hand wakes up', piece: 'lh-five', cards: [
      ['The left hand is a mirror', 'Put your left little finger (5) on the C below middle C. Now the thumb sits on G. Going up the keyboard, the finger numbers count down: 5, 4, 3, 2, 1.', [48, 50, 52, 53, 55]],
      ['It will feel weaker', 'That is normal for everyone, also for left-handed people. Play slowly and make every note the same loudness.']] },
    { id: 'l7', title: 'Read five notes', drill: 'read', set: 'treble5', cards: [
      ['The staff is a ladder', 'Five lines, and each line and each space is one white key. One step up on the staff is one white key to the right.'],
      ['Two anchors', 'The curly treble clef circles the line for G. Middle C sits on its own short line below the staff. Find those two and count from them.', [60, 67]]] },
    { id: 'l8', title: 'Ode to Joy', piece: 'ode1', cards: [
      ['Repeat without stiffness', 'When a note repeats, let the key come up before you press again, but stay in touch with it. Keep your wrist loose, like a small bounce.']] }] },
  { n: 2, title: 'Two hands', when: 'About months 2 and 3', can: 'Play a melody with one hand while the other holds the harmony.', lessons: [
    { id: 'l9', title: 'Hands take turns', piece: 'turns', cards: [
      ['Pass the tune across', 'Both hands rest in C position. Only one plays at a time. Listen for the moment of handover: there should be no gap.', [48, 50, 52, 53, 55, 60, 62, 64, 65, 67]]] },
    { id: 'l10', title: 'Mirror hands', piece: 'mirror', cards: [
      ['Same fingers, opposite directions', 'Both hands move outward and inward together, so both use matching finger numbers. This is the easiest way to start playing two notes at once.']] },
    { id: 'l11', title: 'Melody with a held note', piece: 'mary2', cards: [
      ['Two jobs at once', 'The left hand holds one long note while the right hand moves. Learn each hand until it is boring, then join them very slowly.']] },
    { id: 'l12', title: 'Read the bass clef', drill: 'read', set: 'bass5', cards: [
      ['The left hand has its own clef', 'The two dots of the bass clef sit around the line for F. The top space is G and the second space from the bottom is C.', [48, 53, 55]]] },
    { id: 'l13', title: 'Twinkle, Twinkle', piece: 'twinkle', cards: [
      ['The hand can move', 'This tune needs six notes, so the right hand stretches and shifts. Follow the finger numbers closely: a good fingering you repeat is what makes playing automatic.']] },
    { id: 'l14', title: 'When the Saints', piece: 'saints', cards: [
      ['Rests are music too', 'The tune starts on beat two. Count "one" silently, then play. In the sheet music the small zigzag sign is one beat of silence.']] },
    { id: 'l15', title: 'Walking together', piece: 'parallel', cards: [
      ['Now the fingers disagree', 'Both hands move the same way, so the left thumb plays with the right little finger. It is harder than mirror hands. Go slowly and it will click within a few days.']] },
    { id: 'l16', title: 'Jingle Bells', piece: 'jingle', cards: [
      ['A long note and a quick one', 'In bar 3 one note lasts a beat and a half and the next only half a beat. Say "long, quick" as you play. Use Listen first to get the feel.']] }] },
  { n: 3, title: 'Rhythm and scales', when: 'About months 3 to 5', can: 'Keep a steady beat, cross the thumb under, and leave the C position.', lessons: [
    { id: 'l17', title: 'Two notes per beat', piece: 'eighths', cards: [
      ['Count "one and two and"', 'Eighth notes come in pairs joined by a beam. Tap your foot on the numbers and play on both the numbers and the "ands".']] },
    { id: 'l18', title: 'Frère Jacques', piece: 'jacques', cards: [['Even eighths', 'Bars 5 and 6 are the test. Play the four quick notes with equal length and loudness, then loop just those two bars until they are easy.']] },
    { id: 'l19', title: 'Ode to Joy, complete', piece: 'ode2', cards: [['Learn in sections', 'This piece has four lines and three of them are nearly the same. Work on the different one, bars 9 to 12, first. Pianists always start with the hard part.']] },
    { id: 'l20', title: 'Thumb under: C scale, right', piece: 'c-rh', cards: [
      ['Eight notes, five fingers', 'After finger 3 on E, the thumb passes under the hand to F. Start moving the thumb as soon as finger 2 plays. Keep the wrist level and let the arm glide.', [60, 62, 64, 65, 67, 69, 71, 72]]] },
    { id: 'l21', title: 'Finger over: C scale, left', piece: 'c-lh', cards: [['Cross over the thumb', 'The left hand plays 5, 4, 3, 2, 1, then finger 3 crosses over the thumb to A. Coming down, the thumb passes under.', [48, 50, 52, 53, 55, 57, 59, 60]]] },
    { id: 'l22', title: 'C scale, both hands', piece: 'c-both', cards: [['The thumbs cross at different moments', 'Right crosses after note 3, left after note 5. Practise each hand until you can talk while playing it, then join them at half speed.']] },
    { id: 'l23', title: 'Read the whole treble staff', drill: 'read', set: 'treble', cards: [['See shapes, not letters', 'Line to the next line is a skip, called a third. Line to the next space is a step. Good readers see the distance between notes instead of naming each one.']] },
    { id: 'l24', title: 'G major and the first sharp', piece: 'g-scale', cards: [['Meet F sharp', 'A sharp (#) means the very next key to the right. The sign at the start of the staff says every F in the piece is F sharp.', [66, 78]]] },
    { id: 'l25', title: 'Happy Birthday', piece: 'birthday', cards: [['Three beats in a bar', 'Count "one two three", leaning gently on the one. There is one flat, B flat: the black key just left of B.', [70]]] }] },
  { n: 4, title: 'Chords', when: 'About months 5 to 9', can: 'Play chords in both hands and accompany most pop songs.', lessons: [
    { id: 'l26', title: 'Three main chords', piece: 'triads', cards: [
      ['Play one, skip one', 'A basic chord is three notes: play a key, skip one, play one, skip one, play one. Starting on C gives C major.', [60, 64, 67]],
      ['Press together', 'All three keys go down at the same instant. Drop the weight of your arm into them instead of pushing with your fingers.']] },
    { id: 'l27', title: 'Name that chord', drill: 'chord', set: 'basic', cards: [['Major and minor', 'Minor sounds darker. The only change is the middle note, one key lower. Compare C major with C minor.', [60, 63, 67]]] },
    { id: 'l28', title: 'Smooth chord changes', piece: 'inversions', cards: [['Do not jump, rearrange', 'The notes of a chord can be in any order. Pick the order closest to where your hand already is. F major can be C, F, A, so one finger stays still.', [60, 65, 69]]] },
    { id: 'l29', title: 'The four-chord song', piece: 'progression', cards: [['Hundreds of pop songs', 'C, G, A minor, F. Learn this loop well and you can accompany a huge number of songs. Keep the pulse steady, even if a chord goes wrong.']] },
    { id: 'l30', title: 'Broken chords', piece: 'broken', cards: [['Roll the wrist', 'Play the notes of the chord one after another. Let the wrist draw a small circle so the fingers do not do all the work.']] },
    { id: 'l31', title: 'Amazing Grace', piece: 'grace', cards: [['Melody on top', 'The left-hand chords should be quieter than the tune. Think of a singer and a guitar: which one do people listen to?']] },
    { id: 'l32', title: 'Greensleeves', piece: 'green', cards: [['One phrase, one breath', 'Each four-bar phrase rises and then relaxes. Play a little louder towards the top and softer at the end.']] },
    { id: 'l33', title: 'Canon in D', piece: 'canon', cards: [['The left hand repeats', 'The same eight bass notes go round and round. Memorise them first, then you can give the right hand all your attention.']] }] },
  { n: 5, title: 'Real piano pieces', when: 'About months 9 to 18', can: 'Play well-known classical pieces with control and expression.', lessons: [
    { id: 'l34', title: 'A minor scale', piece: 'am-scale', cards: [['The romantic scale', 'A harmonic minor has a raised G sharp, which gives it that wide, dramatic step from F.', [69, 71, 72, 74, 76, 77, 80, 81]]] },
    { id: 'l35', title: 'Für Elise', piece: 'elise', cards: [['Pass the line between hands', 'The left hand starts a wave and the right hand finishes it. It should sound like one hand. Play softly and never rush the E and D sharp.']] },
    { id: 'l36', title: 'Minuet in G', piece: 'minuet', cards: [['Two melodies at once', 'The left hand has its own tune here. Practise singing one hand while you play the other.']] },
    { id: 'l37', title: 'More chords, faster', drill: 'chord', set: 'more', cards: [['Chords with black keys', 'D, E and A major each have a black key in the middle. Notice how your hand shape changes.', [62, 66, 69]]] },
    { id: 'l38', title: 'Bach Prelude in C', piece: 'prelude', cards: [['See the chord inside', 'Every bar is one chord, rolled. Press the five notes together first to learn the shape, then play the pattern.']] },
    { id: 'l39', title: 'Gymnopédie No. 1', piece: 'gymno', cards: [['Play almost nothing', 'This is about sound. Very slow, very soft. The left hand jumps from a low note to a chord, so move early and land quietly. A sustain pedal helps a lot here.']] },
    { id: 'l40', title: 'Mozart Sonata in C', piece: 'alberti', cards: [['A quiet engine', 'The rocking left-hand pattern is called an Alberti bass. Keep it light and even, with the melody clearly above it.']] }] }
];
const ROAD = [
  ['Years 2 to 3', 'Early intermediate', ['Burgmüller, 25 Easy Studies, Op. 100', 'Clementi, Sonatina in C, Op. 36 No. 1', 'Schumann, Album for the Young, Op. 68', 'All major and minor scales, two octaves']],
  ['Years 3 to 5', 'Intermediate', ['Bach, Two-Part Inventions', 'Chopin, Prelude in E minor, Op. 28 No. 4', 'Für Elise, the complete piece', 'Sonatinas, seventh chords, playing from lead sheets']],
  ['Years 5 to 8', 'Advanced', ['Chopin, Nocturne in E flat, Op. 9 No. 2', 'Beethoven, "Pathétique" Sonata, second movement', 'Debussy, Clair de Lune', 'Playing for people regularly']],
  ['Years 8 and on', 'Professional', ['Full recital programmes or a working band repertoire', 'Fluent sight-reading, improvising and accompanying', 'Conservatory study or paid playing']]
];

/* ---------- Turning notation into notes ---------- */
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midiOf = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); if (!m) throw Error('Bad note ' + n); return PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };
function parseHand(src, barLen, hand, pos) {
  const items = []; let t = 0, len = 1, bar = 0;
  for (const b of src.split('|')) {
    const start = t;
    for (const tok of b.trim().split(/\s+/)) {
      const m = /^([^:@]+)(?::([\d.]+))?(?:@(\d+))?$/.exec(tok); if (!m) throw Error('Bad token ' + tok);
      if (m[2]) len = +m[2];
      const rest = m[1] === 'r', tie = m[1] === '~', last = items.filter(i => !i.rest).pop();
      const names = rest ? [] : tie ? last.names : m[1].split('+');
      const keys = names.map(midiOf);
      let fingers = m[3] ? [...m[3]].map(Number) : [];
      if (!fingers.length && pos && !rest && !tie) fingers = keys.map(k => { const i = [0, 2, 4, 5, 7].indexOf(k % 12); return i < 0 ? 0 : hand === 'R' ? i + 1 : 5 - i; });
      items.push({ t, dur: len, names, keys, fingers, rest, tie, bar, hand }); t += len;
    }
    if (Math.abs(t - start - barLen) > 1e-6) throw Error(`Bar ${bar + 1} (${hand}) has ${t - start} beats, expected ${barLen}`);
    bar++;
  }
  return { items, bars: bar, end: t };
}
const barIn = (bt, t) => { let a = 0, z = bt.length - 2; while (a < z) { const m = (a + z + 1) >> 1; if (bt[m] <= t + 1e-6) a = m; else z = m - 1; } return a; };
function buildPiece(p) {
  if (p.built) return p.built;
  const barLen = p.ts[0] * 4 / p.ts[1];
  if (p.raw) { const end = Math.max(...p.raw.map(n => n[0] + n[1])); return p.built = { notes: p.raw.map((n, id) => ({ id, t: n[0], dur: n[1], midi: n[2], hand: n[3], bar: p.bt ? barIn(p.bt, n[0]) : Math.floor(n[0] / barLen + 1e-6) })), barLen, bars: p.bt ? p.bt.length - 1 : Math.ceil(end / barLen - 1e-6), barAt: i => p.bt ? p.bt[Math.min(i, p.bt.length - 1)] : i * barLen, hands: ['R', 'L'].filter(h => p.raw.some(n => n[3] === h)), sheet: p.sc ? { engraved: 1 } : null }; }
  const sheet = {}, notes = []; let bars = 0;
  for (const h of ['R', 'L']) if (p[h]) {
    const r = sheet[h] = parseHand(p[h], barLen, h, p.pos); bars = Math.max(bars, r.bars); let open = [];
    for (const i of r.items) {
      if (i.rest) { open = []; continue; }
      if (i.tie) { open.forEach(n => n.dur += i.dur); continue; }
      open = i.keys.map((k, x) => ({ t: i.t, dur: i.dur, midi: k, hand: h, bar: i.bar, finger: i.fingers[x] || 0 })); notes.push(...open);
    }
  }
  notes.sort((a, b) => a.t - b.t || a.midi - b.midi).forEach((n, i) => n.id = i);
  return p.built = { notes, barLen, bars, barAt: i => i * barLen, hands: ['R', 'L'].filter(h => p[h]), sheet };
}

/* ---------- Reading a MIDI file ---------- */
function parseMidi(buf, name) {
  const d = new Uint8Array(buf); let p = 0;
  const u = n => { let v = 0; while (n--) v = v * 256 + d[p++]; return v; }, tag = () => String.fromCharCode(d[p++], d[p++], d[p++], d[p++]);
  const vlq = () => { let v = 0, b; do { b = d[p++]; v = v * 128 + (b & 127); } while (b & 128 && p < d.length); return v; };
  if (tag() !== 'MThd') throw Error('This is not a MIDI file.');
  const hl = u(4), next = p + hl; u(2); const nt = u(2), div = u(2); p = next;
  if (div & 0x8000) throw Error('This MIDI file uses video timing, which is not supported.');
  let bpm = 0, ts = null; const tracks = [];
  for (let k = 0; k < nt && p < d.length; k++) {
    const id = tag(), len = u(4), end = p + len; if (id !== 'MTrk') { p = end; continue; }
    const notes = [], open = {}; let t = 0, st = 0;
    while (p < end) {
      t += vlq(); if (d[p] & 128) st = d[p++];
      if (st === 255) { const ty = d[p++], l = vlq(), s = p; if (ty === 81 && !bpm) bpm = Math.round(6e7 / (d[s] * 65536 + d[s + 1] * 256 + d[s + 2])); if (ty === 88 && !ts) ts = [d[s], 2 ** d[s + 1]]; p = s + l; continue; }
      if (st === 240 || st === 247) { p += vlq(); continue; }
      const kind = st & 240, a = d[p++], b = kind === 192 || kind === 208 ? 0 : d[p++], ch = st & 15, key = ch * 128 + a;
      if (ch === 9 || (kind !== 144 && kind !== 128)) continue;
      if (open[key]) { const n = open[key]; n[1] = (t - n[0] * div) / div; delete open[key]; }
      if (kind === 144 && b) { const n = [t / div, .25, a]; open[key] = n; notes.push(n); }
    }
    p = end; if (notes.length) tracks.push(notes);
  }
  if (!tracks.length) throw Error('There are no piano notes in this file.');
  const avg = t => t.reduce((s, n) => s + n[2], 0) / t.length, q = x => Math.round(x * 12) / 12;
  let hands;
  if (tracks.length === 2) { const [a, b] = tracks; hands = avg(a) >= avg(b) ? [[a, 'R'], [b, 'L']] : [[b, 'R'], [a, 'L']]; }
  const all = hands ? hands.flatMap(([t, h]) => t.map(n => [...n, h])) : tracks.flat().map(n => [...n, n[2] >= 60 ? 'R' : 'L']);
  const seen = new Set(), raw = all.map(([t, du, m, h]) => { while (m < 36) m += 12; while (m > 96) m -= 12; return [q(t), Math.max(1 / 6, q(du)), m, h]; })
    .sort((a, b) => a[0] - b[0] || a[2] - b[2]).filter(n => { const k = n[0] + ':' + n[2]; return !seen.has(k) && seen.add(k); });
  ts = ts || [4, 4]; const bl = ts[0] * 4 / ts[1], skip = Math.floor(raw[0][0] / bl + 1e-6) * bl; raw.forEach(n => n[0] = +(n[0] - skip).toFixed(4));
  return { title: name.replace(/\.midi?$/i, '').replace(/[_-]+/g, ' ').slice(0, 60), bpm: bpm || 90, ts, key: 'C', kind: 'song', by: 'Your MIDI file', level: 0, raw };
}
if (typeof module !== 'undefined') module.exports = { PIECES, STAGES, buildPiece, parseMidi, add };
