/* The daily coach: turns what went wrong lately into today's plan. */
const errOf = v => v && v[0] + v[1] >= 8 ? v[1] / (v[0] + v[1]) : 0;
const barsText = (a, z) => a === z ? `bar ${a + 1}` : `bars ${a + 1} to ${z + 1}`;
/* Remembers, per piece, how often each bar went wrong. Good runs fade old trouble away. */
function noteTrouble(p, R, hands) {
  if (p.sight) return; const t = S.trouble[p.id] || (S.trouble[p.id] = { b: {}, h: hands }); t.h = hands; t.at = Date.now();
  for (const [b, v] of Object.entries(R.bars)) { const x = t.b[b] || [0, 0]; t.b[b] = [+(x[0] * .6 + Math.min(1, v.bad / v.n)).toFixed(3), x[1] + 1]; if (t.b[b][0] < .12) delete t.b[b]; }
  if (!Object.keys(t.b).length) delete S.trouble[p.id];
}
/* What stands out in the recent past. Each finding: {w: weight, t: short focus sentence, item}. */
function findings() {
  const F = [], recent = S.runs.filter(r => PIECES[r.p] && Date.now() - r.at < 14 * 864e5), tempo = recent.filter(r => r.lean != null).slice(-6);
  const tr = Object.entries(S.trouble).filter(([id]) => PIECES[id]).flatMap(([id, t]) => Object.entries(t.b).filter(([, x]) => x[0] >= .3).map(([b, x]) => ({ id, b: +b, s: x[0], n: x[1], h: t.h, at: t.at }))).sort((a, b) => b.s - a.s || b.at - a.at)[0];
  if (tr) { const p = PIECES[tr.id], n = buildPiece(p).bars, a = Math.max(0, tr.b - 1), z = Math.min(n - 1, tr.b + 1); F.push({ w: 3 + tr.s, t: `bar ${tr.b + 1} of ${p.title}`, item: { k: 'Fix', t: `${p.title}, ${barsText(a, z)}`, d: `Bar ${tr.b + 1} keeps going wrong`, min: 4, fix: { id: tr.id, loop: [a, z], hands: tr.h } } }); }
  const keys = Object.entries(S.notes).map(([m, v]) => [+m, errOf(v)]).filter(x => x[1] >= .15).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]);
  const read = Object.entries(S.read).map(([m, v]) => [+m, v[0] + v[1] >= 4 ? v[1] / (v[0] + v[1]) : 0]).filter(x => x[1] >= .25).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]), weak = [...new Set([...keys, ...read])].slice(0, 5);
  if (weak.length) { const nm = [...new Set(weak.map(m => nameOf(m)))]; F.push({ w: 2.6, t: `the note${nm.length > 1 ? 's' : ''} ${nm.join(', ').replace(/, ([^,]*)$/, ' and $1')}`, item: { k: 'Notes', t: `Find ${nm.join(', ').replace(/, ([^,]*)$/, ' and $1')}`, d: 'The notes you miss most', min: 2, drill: 'read', set: 'focus', pool: weak } }); }
  if (tempo.length >= 3) { const lean = Math.round(tempo.reduce((a, r) => a + r.lean, 0) / tempo.length); if (Math.abs(lean) > 45) F.push({ w: 2.4, t: lean < 0 ? 'not rushing' : 'staying on the beat', item: { k: 'Timing', t: 'Tap with the click', d: `You play about ${Math.abs(lean)} ms ${lean < 0 ? 'early' : 'late'}`, min: 3, chap: 'r9' } }); }
  const [r, l] = ['R', 'L'].map(h => errOf(S.hands[h])); if (Math.abs(r - l) > .08) { const h = r > l ? 'R' : 'L', p = Object.values(PIECES).filter(p => !p.sight && !p.raw && best(p.id).length && buildPiece(p).hands.includes(h)).pop(); if (p) F.push({ w: 2, t: `your ${h === 'R' ? 'right' : 'left'} hand`, item: { k: h === 'R' ? 'Right hand' : 'Left hand', t: p.title, d: 'This hand makes more mistakes', min: 3, fix: { id: p.id, hands: h, wait: 1 } } }); }
  const bal = recent.filter(x => x.bal != null).slice(-4); if (bal.length >= 2 && bal.reduce((a, x) => a + x.bal, 0) / bal.length < 2) F.push({ w: 2.2, t: 'letting the melody sing', item: { k: 'Sound', t: 'Melody above the left hand', d: 'Your left hand covers the tune', min: 3, chap: 'v5' } });
  return F.sort((a, b) => b.w - a.w);
}
function plan() {
  const k = dayKey(); if (S.plan.day === k && S.plan.v === 2) return S.plan.items;
  const learned = Object.values(PIECES).filter(p => !p.sight && pieceDone(p)), F = findings(), l = nextLesson(), items = [], goal = S.set.goal;
  const warm = learned.filter(p => p.scale || p.kind === 'exercise').pop(), used = new Set();
  if (warm) { items.push({ k: 'Warm up', t: warm.title, d: 'Loose hands, even sound', piece: warm.id, min: 2 }); used.add(warm.id); }
  if (F[0]) items.push(F[0].item);
  if (l) items.push({ k: warm ? 'New' : 'Lesson', t: l.title, d: l.drill ? 'Reading and recognising' : 'Your next lesson', lesson: l.id, piece: l.piece, min: 6 });
  if (F[1] && goal >= 15) items.push(F[1].item);
  const rc = nextChapter(), sl = SIGHT.find(x => !(S.sight[x.n] && S.sight[x.n].b >= PASS)) || SIGHT[4]; if (!items.some(i => i.drill === 'read')) items.push(rc ? { k: 'Read', t: rc.title, d: 'Next chapter in Notes', chap: rc.id, min: 4 } : { k: 'Read', t: 'A tune you have never seen', d: sl.title, sight: sl.n, min: 2 });
  const due = Object.entries(S.review).filter(([id, r]) => PIECES[id] && r.due <= k && !used.has(id)).sort((a, b) => a[1].due < b[1].due ? -1 : 1)[0]; if (due) items.push({ k: 'Remember', t: PIECES[due[0]].title, d: 'Due for a refresh', piece: due[0], min: 2 });
  const lv = LOUD.find(c => !S.theory[c.id]); if (goal >= 20 && lv && S.lessons.l5) items.push({ k: 'Sound', t: lv.title, d: 'Soft and loud', chap: lv.id, min: 3 });
  if (goal >= 30) items.push({ k: 'Listen', t: 'Copy what you hear', d: 'Train your ear', drill: 'echo', set: 'easy', min: 2 });
  let sum = 0; const fit = items.filter((i, n) => n < 3 || (sum + i.min <= goal + 3) ? (sum += i.min, true) : false);
  S.plan = { day: k, v: 2, items: fit, focus: F.slice(0, 2).map(f => f.t) }; save(); return fit;
}
function coachLine() {
  const it = plan(), left = it.filter(i => !i.done), f = S.plan.focus || [];
  if (!left.length) return 'All done for today. Anything more is a bonus.';
  const m = left.reduce((a, i) => a + (i.min || 2), 0); return f.length ? `Today's focus: ${f.join(', and ')}. About ${m} minutes left.` : S.runs.length < 3 ? `About ${m} minutes. After a few runs, I'll build this plan from your own mistakes.` : `About ${m} minutes left. No weak spots stand out, so keep moving forward.`;
}
function openItem(i) {
  if (i.fix) { const p = PIECES[i.fix.id]; markLater = i; return openPlayer(p.id, i.fix.wait ? { from: 'today', hands: i.fix.hands, mode: 'wait', speed: .7, go: true } : { from: 'today', hands: i.fix.hands, mode: 'tempo', loop: i.fix.loop, speed: .5, train: true, go: true }); }
  if (i.pool) READ.focus = i.pool;
  i.lesson ? openLesson(ALL.find(l => l.id === i.lesson)) : i.chap ? openChapter(i.chap, 'today') : i.sight ? newSight(i.sight, 'today') : i.piece ? openPlayer(i.piece, { from: 'today' }) : openDrill(i.drill, i.set, 'today');
}
let markLater = null;
function markPlan(id) { plan().forEach(i => { if ((i.piece === id && !i.lesson) || i.drill === id || i.lesson === id || i.chap === id || (i.sight && 'sight' + i.sight === id) || (i.fix && i.fix.id === id)) i.done = 1; if (i.lesson && i.piece === id) i.done = 1; }); save(); tellAndroid(); }

/* ---------- Widget and reminder text on the Android side ---------- */
function tellAndroid() {
  if (!N || !N.status) return; let last = 0; while (last > -400 && mins(dayAdd(last)) < 1) last--; const l = nextLesson(), it = S.plan.day === dayKey() ? S.plan.items.filter(i => !i.done) : [];
  try { N.status(JSON.stringify({ day: last > -400 ? dayAdd(last) : '', streak: streak(), min: last > -400 ? mins(dayAdd(last)) : 0, goal: S.set.goal, next: it[0] ? it[0].t : l ? l.title : 'A piece you love' })); } catch (e) { }
}

/* ---------- Loudness lessons, using the chapter screens ---------- */
const LOUD = [
  { id: 'v1', title: 'Find your soft and loud', sub: 'The app learns your touch', steps: [
    { s: 'see', t: 'Speed makes loudness', d: 'A piano gets louder when the key goes down faster, not when you push harder at the bottom. Soft notes come from a slow, controlled press.' },
    { s: 'cal', t: 'Show me your softest and loudest' }, { s: 'vel', t: 'Hit the target', list: ['p', 'f', 'p', 'f'] }, { s: 'check', kind: 'vel', list: ['p', 'f', 'f', 'p', 'f', 'p'] }] },
  { id: 'v2', title: 'Three levels', sub: 'Piano, mezzo forte, forte', steps: [
    { s: 'see', t: 'The letters in the music', d: 'p means piano, soft. f means forte, loud. mf means mezzo forte, in between, like normal speaking.' }, { s: 'vel', t: 'Hit the target', list: ['p', 'mf', 'f', 'mf', 'p'] }, { s: 'check', kind: 'vel', list: ['mf', 'p', 'f', 'mf', 'f', 'p'] }] },
  { id: 'v3', title: 'Growing and fading', sub: 'Crescendo and diminuendo', steps: [
    { s: 'see', t: 'One long change', d: 'Crescendo means gradually louder, diminuendo gradually softer. Start further away than you think: to grow, begin very softly.' }, { s: 'shape', t: 'Grow from C to G', kind: 'up' }, { s: 'shape', t: 'Fade from G to C', kind: 'down' }, { s: 'check', kind: 'shape', kinds: ['up', 'down', 'up'] }] },
  { id: 'v4', title: 'Every finger equal', sub: 'An even scale', steps: [
    { s: 'see', t: 'Weak fingers, strong thumb', d: 'The thumb is heavy and the ring finger is weak. Play so a listener could not tell which finger is which.' }, { s: 'shape', t: 'Five notes, one loudness', kind: 'flat' }, { s: 'check', kind: 'shape', kinds: ['flat', 'flat', 'flat'] }] },
  { id: 'v5', title: 'Let the melody sing', sub: 'Right hand above the left', steps: [
    { s: 'see', t: 'One hand speaks, one whispers', d: 'Lean slightly towards the right hand. The left hand stays close to the keys and hardly moves. This alone makes simple pieces sound professional.' }, { s: 'voice', t: 'Both keys together, right hand louder', n: 4 }, { s: 'check', kind: 'voice', n: 5 }] }
];
const VN = { p: 'Soft', mf: 'Medium', f: 'Loud' }, velPos = v => { const c = S.vel || { p: 45, f: 100 }; return clamp((v - c.p) / Math.max(12, c.f - c.p), -.15, 1.15); }, bandOf = v => { const x = velPos(v); return x < .36 ? 'p' : x > .68 ? 'f' : 'mf'; };
const meter = (n, want) => `<div class="lm">${[...Array(n)].map((_, i) => `<div>${want && want[i] ? `<u class="${want[i]}"></u>` : ''}<b></b></div>`).join('')}</div>`;
const setBar = (i, v, ok) => { const b = $$('.lm b')[i]; if (b) { b.style.height = clamp(12 + velPos(v) * 76, 6, 100) + '%'; b.className = ok == null ? '' : ok ? 'ok' : 'bad'; } };
const sameTouch = []; function flatPiano(v) { sameTouch.push(v); if (sameTouch.length > 14) sameTouch.shift(); return sameTouch.length >= 10 && new Set(sameTouch).size === 1; }
const FLATMSG = 'Every key arrives with the same loudness. Turn on touch response on your piano, or use the piano instead of the screen.';
Object.assign(QK, {
  cal(st, R, frame, ans) { const g = [[], []]; frame(st.t, 'Press any key: four times as softly as you can, then four times strongly.', meter(8) + FL); flash('Softly, four times', ''); C0.on = (on, m, t, v) => { if (!on) return; const k = g[0].length < 4 ? 0 : 1; g[k].push(v); const all = [...g[0], ...g[1]]; $$('.lm b')[all.length - 1].style.height = clamp(v / 127 * 100, 5, 100) + '%'; if (g[0].length === 4 && !g[1].length) flash('Now strongly, four times', ''); if (g[1].length === 4) { const md = a => [...a].sort((x, y) => x - y)[1] * .5 + [...a].sort((x, y) => x - y)[2] * .5, p = md(g[0]), f = md(g[1]); if (f - p < 14) { g[0] = []; g[1] = []; $$('.lm b').forEach(b => b.style.height = 0); flash(new Set(all).size === 1 ? FLATMSG : 'The two were nearly the same. Make the soft ones much slower. Softly, four times', 'bad'); } else { S.vel = { p, f }; save(); flash('Got it. I know your touch now', 'ok'); ans(true, 1000); } } }; },
  vel(st, R, frame, ans) { const w = st.list[R.n]; frame(st.s === 'check' ? `Question ${R.n + 1} of ${st.list.length}` : st.t, '', `<span class="num dyn">${w}</span>${meter(1, [w])}${FL}`); flash(`${VN[w]}: press any key`, ''); C0.on = (on, m, t, v) => { if (!on) return; const b = bandOf(v), ok = b === w; setBar(0, v, ok); if (ok) { flash(`Yes, ${VN[w].toLowerCase()}`, 'ok'); ans(true, 800); } else { flash(flatPiano(v) ? FLATMSG : `That was ${VN[b].toLowerCase()}. ${velPos(v) > { p: .2, mf: .5, f: .8 }[w] ? 'Let the key go down more slowly.' : 'Move faster into the key.'}`, 'bad'); ans(false); } }; },
  shape(st, R, frame, ans) {
    const k = st.kinds ? st.kinds[R.n] : st.kind, up = [60, 62, 64, 65, 67], want = k === 'down' ? [...up].reverse() : up; frame(st.s === 'check' ? { up: 'Grow from C to G', down: 'Fade from G to C', flat: 'Five notes, one loudness' }[k] : st.t, '', `<div class="shape ${k}">${meter(5)}</div>${FL}`); flash(want.map(m => nameOf(m)).join(', '), ''); let vs = [];
    C0.on = (on, m, t, v) => { if (!on) return; if (m !== want[vs.length]) { if (vs.length || m !== want[0]) flash(`Start again from ${nameOf(want[0])}: ${want.map(x => nameOf(x)).join(', ')}`, 'bad'); vs = []; $$('.lm b').forEach(b => { b.style.height = 0; b.className = ''; }); if (m !== want[0]) return; } if (!vs.length) $$('.lm b').forEach(b => { b.style.height = 0; b.className = ''; }); vs.push(v); setBar(vs.length - 1, v); if (vs.length < 5) return;
      const x = vs.map(velPos), dir = k === 'down' ? -1 : 1; let ok, msg; if (k === 'flat') { const a = x.reduce((s, q) => s + q, 0) / 5, off = x.map(q => Math.abs(q - a)), bad = off.indexOf(Math.max(...off)); ok = off[bad] < .17; msg = `${nameOf(want[bad])} was ${x[bad] > a ? 'louder' : 'softer'} than the rest.`; } else { const tot = (x[4] - x[0]) * dir, back = x.slice(1).findIndex((q, i) => (q - x[i]) * dir < -.1); ok = tot > .35 && back < 0; msg = tot <= .35 ? `The change was too small. ${k === 'up' ? 'Start softer' : 'Start louder'}.` : `${nameOf(want[back + 1])} went the wrong way. Make each step small and steady.`; }
      $$('.lm b').forEach(b => b.className = ok ? 'ok' : 'bad'); if (ok) { flash(k === 'flat' ? 'Beautifully even' : 'A lovely curve', 'ok'); ans(true, 1100); } else { flash(flatPiano(v) ? FLATMSG : msg + ' Try again.', 'bad'); ans(false); } vs = []; };
  },
  voice(st, R, frame, ans) {
    const ps = [[48, 64], [53, 69], [55, 71], [48, 67], [52, 72]][R.n % 5]; frame(st.s === 'check' ? `Question ${R.n + 1} of ${st.n}` : st.t, '', `<div class="vo">${meter(2)}<p><span>Left</span><span>Right</span></p></div>${FL}`); flash(`Left ${nameOf(ps[0])} and right ${nameOf(ps[1])}, together`, ''); C0.marks = { [ps[0]]: HC.L, [ps[1]]: HC.R }; let got = {};
    C0.on = (on, m, t, v) => { if (!on || !ps.includes(m)) return; got[m] = [v, t]; const [a, b] = ps.map(q => got[q]); if (!a || !b) return; if (Math.abs(a[1] - b[1]) > 250) { got = { [m]: got[m] }; return; } const d = velPos(b[0]) - velPos(a[0]), ok = d > .18; setBar(0, a[0], ok); setBar(1, b[0], ok); got = {}; if (ok) { flash('The melody sings', 'ok'); ans(true, 900); } else { flash(flatPiano(v) ? FLATMSG : d > 0 ? 'Almost. Make the left hand softer still.' : 'The left hand is louder. Let it barely touch the key.', 'bad'); ans(false); } };
  }
});
