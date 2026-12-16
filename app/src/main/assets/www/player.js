/* The practice screen: falling notes, sheet music, and listening to every key. */
const VF = window.Vex ? Vex.Flow : null;
const STEP = { wait: 'It waits for you' };
function ladder(p) {
  if (p.ladder) return p.ladder;
  const h = p.hs ? [...p.hs] : buildPiece(p).hands;
  if (p.raw || h.length === 2) { const l = h.length === 2 ? [{ h: 'R', m: 'wait', s: .6, t: 'Right hand, at your own pace' }, { h: 'L', m: 'wait', s: .6, t: 'Left hand, at your own pace' }, { h: 'RL', m: 'wait', s: .6, t: 'Both hands, at your own pace' }] : [{ h: h[0], m: 'wait', s: .6, t: 'At your own pace' }]; return l.concat([{ h: h.join(''), m: 'tempo', s: .6, t: 'In time, slow' }, { h: h.join(''), m: 'tempo', s: 1, t: 'In time, full speed' }]); }
  return [{ h: h[0], m: 'wait', s: .7, t: 'At your own pace' }, { h: h[0], m: 'tempo', s: .7, t: 'In time, slow' }, { h: h[0], m: 'tempo', s: 1, t: 'In time, full speed' }];
}
const PASS = 85, starsOf = x => x >= 95 ? 3 : x >= PASS ? 2 : x >= 70 ? 1 : 0;
const best = id => S.steps[id] || [];
const nextStep = p => { const l = ladder(p), b = best(p.id), i = l.findIndex((_, k) => !(b[k] >= PASS)); return i < 0 ? l.length - 1 : i; };
const pieceDone = p => ladder(p).every((_, k) => best(p.id)[k] >= PASS);

/* ---------- Grading, kept apart from the screen so it can be tested ---------- */
class Grader {
  /* o: {mode, notes (the ones you play), beatMs, offset} */
  constructor(o) {
    Object.assign(this, o); this.wrong = []; this.hits = []; this.early = 0;
    this.groups = []; for (const n of this.notes) { const g = this.groups[this.groups.length - 1]; if (g && Math.abs(g.t - n.t) < 1e-3) g.notes.push(n); else this.groups.push({ t: n.t, notes: [n], got: new Set(), slips: 0 }); }
    this.gi = 0; this.state = new Map(); this.win = Math.min(280, this.beatMs * .48);
  }
  get group() { return this.groups[this.gi]; }
  get done() { return this.mode === 'wait' ? this.gi >= this.groups.length : false; }
  /* Waiting mode: nothing moves on until the right keys are down. */
  pressWait(m, vel) {
    const g = this.group; if (!g) return null;
    const n = g.notes.find(x => x.midi === m && !g.got.has(x.id));
    if (n) { g.got.add(n.id); this.state.set(n.id, 'ok'); this.hits.push({ n, vel, dt: 0 }); const full = g.got.size === g.notes.length; if (full) this.gi++; return { ok: true, n, full }; }
    if (g.notes.some(x => x.midi === m)) return { ok: true, again: true };
    g.slips++; const want = g.notes.filter(x => !g.got.has(x.id)).sort((a, b) => Math.abs(a.midi - m) - Math.abs(b.midi - m))[0];
    this.wrong.push({ want, got: m, bar: want.bar }); return { ok: false, want };
  }
  /* In-time mode: ms is the moment of the press, measured from the first beat. */
  pressTempo(m, ms, vel) {
    ms -= this.offset || 0; let n = null, bd = this.win;
    for (const x of this.notes) { if (x.midi !== m || this.state.has(x.id)) continue; const d = Math.abs(x.t * this.beatMs - ms); if (d <= bd) { bd = d; n = x; } }
    if (n) { const dt = ms - n.t * this.beatMs; this.state.set(n.id, 'ok'); this.hits.push({ n, vel, dt }); return { ok: true, n, dt }; }
    let want = null, wd = this.win * 1.4; for (const x of this.notes) { const s = this.state.get(x.id); if (s === 'ok') continue; const d = Math.abs(x.t * this.beatMs - ms); if (d < wd) { wd = d; want = x; } }
    this.wrong.push({ want, got: m, bar: want ? want.bar : Math.floor(ms / this.beatMs / this.barLen + 1e-6) }); return { ok: false, want };
  }
  sweep(ms) { const out = []; for (const n of this.notes) if (!this.state.has(n.id) && n.t * this.beatMs + this.win + (this.offset || 0) < ms) { this.state.set(n.id, 'miss'); out.push(n); } return out; }
  report() {
    const total = this.notes.length, R = { total, wrong: this.wrong.length, missed: 0, fixes: [], bars: {}, hand: {} };
    const barOf = b => R.bars[b] || (R.bars[b] = { n: 0, bad: 0 });
    let pts = 0;
    if (this.mode === 'wait') {
      for (const g of this.groups) { barOf(g.notes[0].bar).n++; if (g.slips) barOf(g.notes[0].bar).bad++; }
      const clean = this.groups.filter(g => !g.slips).length; R.score = Math.round(100 * clean / this.groups.length); R.missed = this.groups.length - clean;
    } else {
      const hit = new Map(this.hits.map(h => [h.n.id, h]));
      for (const n of this.notes) { const b = barOf(n.bar), h = hit.get(n.id); b.n++; if (!h) { b.bad++; R.missed++; continue; } const d = Math.abs(h.dt); pts += d <= 75 ? 1 : d <= 150 ? .9 : .65; if (d > 150) b.bad += .5; }
      for (const w of this.wrong) if (R.bars[w.bar]) R.bars[w.bar].bad += .5;
      R.score = clamp(Math.round(100 * (pts - this.wrong.length * .5) / total), 0, 100);
      const ds = this.hits.map(h => h.dt).sort((a, b) => a - b); if (ds.length > 3) { R.lean = Math.round(ds[ds.length >> 1]); R.spread = Math.round(ds.map(d => Math.abs(d - R.lean)).sort((a, b) => a - b)[ds.length >> 1]); }
    }
    for (const h of ['R', 'L']) { const ns = this.notes.filter(n => n.hand === h); if (ns.length) R.hand[h] = Math.round(100 * (1 - clamp((this.wrong.filter(w => w.want && w.want.hand === h).length + ns.filter(n => this.state.get(n.id) !== 'ok').length) / ns.length, 0, 1))); }
    const mix = {}; for (const w of this.wrong) if (w.want) { const k = w.want.midi + '>' + w.got; (mix[k] = mix[k] || { want: w.want, got: w.got, n: 0 }).n++; }
    R.mix = Object.values(mix).sort((a, b) => b.n - a.n)[0] || null;
    R.worst = Object.entries(R.bars).filter(([, b]) => b.bad > 0).sort((a, b) => b[1].bad / b[1].n - a[1].bad / a[1].n || b[1].bad - a[1].bad).map(([b]) => +b);
    const vs = this.hits.map(h => h.vel).filter(Boolean); if (vs.length > 7) { const a = vs.reduce((s, v) => s + v, 0) / vs.length; R.uneven = Math.round(Math.sqrt(vs.reduce((s, v) => s + (v - a) ** 2, 0) / vs.length)); }
    const hv = h => { const a = this.hits.filter(x => x.n.hand === h && x.vel).map(x => x.vel); return a.length > 3 ? a.reduce((s, v) => s + v, 0) / a.length : null; }, hr = hv('R'), hl = hv('L'); if (hr != null && hl != null && new Set(vs).size > 1) R.bal = Math.round(hr - hl);
    return R;
  }
}
const rel = (got, want) => { const d = want - got, a = Math.abs(d); if (a === 12) return d > 0 ? 'one octave higher' : 'one octave lower'; if (a > 4) return d > 0 ? 'further right' : 'further left'; return (a === 1 ? 'the very next key' : a + ' keys') + (d > 0 ? ' to the right' : ' to the left') + (a > 1 ? ', counting black keys' : ''); };

/* ---------- Sheet music ---------- */
function engrave(el, p) {
  if (p.sc) return scoreSheet(el, p);
  const b = buildPiece(p); if (!VF || !b.sheet) return null;
  el.innerHTML = ''; const R = new VF.Renderer(el, VF.Renderer.Backends.SVG), hs = ['R', 'L'].filter(h => b.sheet[h]), two = hs.length === 2;
  const DU = { 4: 'w', 3: 'hd', 2: 'h', 1.5: 'qd', 1: 'q', .75: '8d', .5: '8', .25: '16' }, H = two ? 236 : 130; R.resize(10, H); const ctx = R.getContext();
  const xs = [], els = {}, ties = [], prev = {}; let x = 14;
  for (let bar = 0; bar < b.bars; bar++) {
    const st = {}, vo = [], beams = [], made = [];
    for (const h of hs) {
      const clef = h === 'R' ? 'treble' : 'bass', its = b.sheet[h].items.filter(i => i.bar === bar);
      const empty = its.every(i => i.rest);
      const ns = (empty ? [{ rest: 1, dur: b.barLen, t: bar * b.barLen, whole: 1 }] : its).map(i => {
        const d = i.whole ? 'w' : DU[i.dur], n = new VF.StaveNote({ clef, keys: i.rest ? [h === 'R' ? 'b/4' : 'd/3'] : i.names.map(s => s.replace(/(\d)/, '/$1').toLowerCase()), duration: d.replace('d', '') + (i.rest ? 'r' : ''), dots: d.includes('d') ? 1 : 0, auto_stem: true, align_center: !!i.whole });
        if (d.includes('d')) VF.Dot.buildAndAttach([n], { all: true }); made.push({ n, i, h }); return n; });
      const v = new VF.Voice({ num_beats: p.ts[0], beat_value: p.ts[1] }).setMode(VF.Voice.Mode.SOFT).addTickables(ns); vo.push(v);
      if (!empty) { try { VF.Accidental.applyAccidentals([v], p.key); } catch (e) { } beams.push(...VF.Beam.generateBeams(ns.filter((_, k) => !its[k].rest || 1), { groups: [p.ts[1] === 8 ? new VF.Fraction(3, 8) : new VF.Fraction(1, 4)] })); }
      const s = st[h] = new VF.Stave(x, h === 'R' ? 10 : two ? 112 : 10, 10); if (!bar) s.addClef(clef).addKeySignature(p.key).addTimeSignature(p.ts.join('/')); 
    }
    const f = new VF.Formatter(); vo.forEach(v => f.joinVoices([v])); const need = f.preCalculateMinTotalWidth(vo);
    const start = Math.max(...hs.map(h => st[h].getNoteStartX())), w = Math.max(90, need * 1.25 + 30) + (start - x);
    for (const h of hs) { st[h].setWidth(w); st[h].setNoteStartX(start); st[h].setContext(ctx).draw(); }
    if (two && !bar) { new VF.StaveConnector(st.R, st.L).setType('brace').setContext(ctx).draw(); new VF.StaveConnector(st.R, st.L).setType('singleLeft').setContext(ctx).draw(); }
    f.format(vo, w - (start - x) - 24); hs.forEach((h, k) => vo[k].draw(ctx, st[h])); beams.forEach(q => q.setContext(ctx).draw());
    for (const m of made) { if (m.i.tie && prev[m.h]) ties.push([prev[m.h], m.n]); if (!m.i.rest) prev[m.h] = m.n; if (m.i.whole) { xs.push([m.i.t, start + 8]); continue; } xs.push([m.i.t, m.n.getAbsoluteX() + 6]); if (!m.i.rest) (els[m.h + m.i.t.toFixed(3)] = els[m.h + m.i.t.toFixed(3)] || []).push(m.n.getSVGElement()); }
    x += w;
  }
  for (const [a, z] of ties) { const ix = a.getKeys().map((_, k) => k); new VF.StaveTie({ first_note: a, last_note: z, first_indices: ix, last_indices: ix }).setContext(ctx).draw(); }
  xs.push([b.bars * b.barLen, x]); xs.sort((a, c) => a[0] - c[0]); const pts = xs.filter((q, i) => !i || q[0] > xs[i - 1][0] + 1e-4);
  R.resize(x + 20, H);
  return { h: H, at: t => { let i = 0; while (i < pts.length - 2 && pts[i + 1][0] <= t) i++; const [a, b] = [pts[i], pts[i + 1]]; return a[1] + (b[1] - a[1]) * clamp((t - a[0]) / (b[0] - a[0]), t < 0 ? -3 : 0, 1); }, tint: (n, c) => { for (const e of els[n.hand + n.t.toFixed(3)] || []) if (e) for (const q of e.querySelectorAll('path')) { q.setAttribute('fill', c); q.setAttribute('stroke', c); } } };
}

/* ---------- The screen ---------- */
let P = null;
function openPlayer(id, opt = {}) {
  closePlayer(); const p = PIECES[id]; if (!p) return go('songs'); if (p.sc && !p.raw) return loadScore(p, () => openPlayer(id, opt)); const b = buildPiece(p), L = ladder(p), si = opt.step ?? nextStep(p);
  P = { p, b, L, si, loop: opt.loop || null, speed: opt.speed || L[si].s, hands: opt.hands || L[si].h, mode: opt.mode || L[si].m, from: opt.from || 'songs', lesson: opt.lesson, part: opt.part ?? null, only: opt.only ?? false, train: opt.train ? { goal: opt.goal || 1, n: 0, low: 0, best: 0 } : null, run: null, flash: {}, alive: true };
  $('#app').className = 'full';
  $('#app').innerHTML = `<div class="play ${P.only ? 'only' : ''}"><header>
    <button class="ib" id="bk" aria-label="Back">${I.back}</button><h2>${esc(p.title)}<small>${esc(p.by || 'Exercise')}</small></h2>
    ${b.hands.length > 1 ? `<div class="seg" id="hs"><button data-h="L">Left</button><button data-h="RL">Both</button><button data-h="R">Right</button></div>` : ''}
    <div class="seg" id="ms"><button data-m="wait">Waits for you</button><button data-m="tempo">In time</button></div>
    <div class="seg"><button id="sl" aria-label="Slower">−</button><span class="spd" id="sp"></span><button id="fa" aria-label="Faster">+</button></div>
    ${b.sheet ? `<button class="ib ${P.only ? 'on' : ''}" id="on" aria-label="Sheet music only">${I.sheet}</button>` : ''}<button class="ib" id="lp" aria-label="Repeat some bars">${I.loop}</button><button class="ib" id="ck" aria-label="Metronome">${I.click}</button>
    <button class="ib" id="ls" aria-label="Listen">${I.ear}</button><button class="ib" id="rs" aria-label="Start again">${I.again}</button><button class="ib go" id="pz" aria-label="Pause">${I.pause}</button></header><i class="prog"></i><div class="trn"></div>
    ${b.sheet && (S.set.sheet || P.only) ? '<div class="sheet"><div class="in"></div></div>' : ''}
    <canvas class="main"></canvas><div class="say"></div><div id="ov"></div></div>`;
  P.cv = $('canvas.main'); P.paper = $('.sheet'); P.sheet = $('.sheet .in') ? engrave($('.sheet .in'), p) : null;
  $('#pz').onclick = () => pause(); P.cv.addEventListener('pointerdown', e => { if (P && e.clientY - P.cv.getBoundingClientRect().top < P.ky) pause(); });
  $('#bk').onclick = () => leave(); $('#rs').onclick = () => begin(); if ($('#on')) $('#on').onclick = () => openPlayer(id, { step: P.si, speed: P.speed, hands: P.hands, mode: P.mode, loop: P.loop, part: P.part, from: P.from, lesson: P.lesson, only: !P.only, train: !!P.train, go: !!P.run && !P.run.demo }); $('#ls').onclick = () => P.run && P.run.demo ? intro() : begin(true); $('#lp').onclick = pickLoop;
  $('#ck').onclick = () => { S.set.click = !S.set.click; save(); chrome(); };
  $$('#hs button').forEach(x => x.onclick = () => { P.hands = x.dataset.h; begin(); }); $$('#ms button').forEach(x => x.onclick = () => { P.mode = x.dataset.m; begin(); });
  const spd = d => { P.speed = clamp(Math.round((P.speed + d) * 20) / 20, .3, 1.5); begin(); }; $('#sl').onclick = () => spd(-.1); $('#fa').onclick = () => spd(.1);
  touchKeys(P.cv, () => P.K && { K: P.K, y: P.ky, h: P.kh });
  ears.add(onKey); chrome(); frame(); opt.go ? begin() : intro();
}
function closePlayer() { if (!P) return; stopRun(); P.alive = false; ears.delete(onKey); P = null; }
function leave() { logTraining(); const { from, lesson } = P; closePlayer(); go(from, lesson); }
function stopRun() { FX.clear(); if (P && P.run) { P.run.auto.forEach(a => a.on && soundOff(a.n.midi)); P.run = null; } hush(); }
function chrome() { $$('#hs button').forEach(x => x.classList.toggle('on', x.dataset.h === P.hands)); $$('#ms button').forEach(x => x.classList.toggle('on', x.dataset.m === P.mode)); $('#sp').textContent = Math.round(P.speed * 100) + '%'; $('#lp').classList.toggle('on', !!P.loop); $('#ck').classList.toggle('on', S.set.click); $('#ls').classList.toggle('on', !!(P.run && P.run.demo)); $('#pz').disabled = !P.run; slide($('#hs')); slide($('#ms')); }
function say(t, bad) { const e = $('.say'); if (!e) return; e.textContent = t; e.className = 'say on' + (bad ? ' bad' : ''); clearTimeout(P.sayT); P.sayT = setTimeout(() => e.className = 'say', bad ? 2600 : 1300); }

/* ---------- Pause ---------- */
const LOWEST = 36; // the far-left key of a 61-key piano doubles as a pause button
function pause(why) {
  const r = P && P.run; if (!r || r.paused || r.end) return; const now = performance.now();
  for (const m in r.open) recKey(false, +m, 0, now); r.paused = now; r.auto.forEach(a => { if (a.on) { a.on = false; a.done = true; soundOff(a.n.midi); } }); hush(); $('.say').className = 'say';
  const b = P.b, bar = clamp(P.p.bt ? barIn(P.p.bt, Math.max(r.t, r.t0)) : Math.floor(Math.max(r.t, r.t0) / b.barLen + 1e-6), 0, b.bars - 1), pct = clamp((r.t - r.t0) / (r.t1 - r.t0), 0, 1), low = !b.notes.some(n => n.midi === LOWEST), tempo = r.g && r.g.mode === 'tempo';
  $('#ov').innerHTML = `<div class="start"><div class="pz"><div class="pzi">${I.pause}</div><h2 style="font-size:34px">Paused</h2><p class="mute">${why ? esc(why) + ' ' : ''}Bar ${bar + 1} of ${b.bars}.${tempo ? ' You get a count-in before the music continues.' : ''}${low ? ' The lowest key on your piano continues too.' : ''}</p>
    <div class="bar" style="margin:0"><i style="width:${pct * 100}%"></i></div>
    <button class="btn big" id="go">${I.play}Continue</button><div class="acts"><button class="btn line" id="pa">Start again</button>${r.demo ? '' : '<button class="btn line" id="ps">Start again, slower</button>'}<button class="btn line" id="pl">Other steps</button><button class="btn line" id="px">Leave</button></div></div></div>`;
  $('#go').onclick = resume; $('#pa').onclick = () => begin(r.demo); if ($('#ps')) $('#ps').onclick = () => { P.speed = clamp(Math.round((P.speed - .1) * 20) / 20, .3, 1.5); begin(); }; $('#pl').onclick = intro; $('#px').onclick = leave;
}
function resume() {
  const r = P && P.run; if (!r || !r.paused) return; const now = performance.now(); r.lost += now - r.paused; r.paused = 0; r.last = now; r.idle = 0; $('#ov').innerHTML = ''; audio();
  if (r.g && r.g.mode === 'wait') return;
  // In time: go back a full bar's worth of beats and count in, without grading anything twice.
  const back = r.demo ? 0 : r.lead; r.gate = r.demo ? null : Math.max(r.t, r.gate || r.t0, r.t0); const from = r.demo ? r.t : r.gate;
  r.start = now + 150 - (from - back) * r.beatMs; r.t = from - back; r.clickAt = Math.ceil((from - back) / r.beatLen - 1e-6);
}
const togglePause = () => P && P.run && (P.run.paused ? resume() : pause());
addEventListener('keydown', e => { if (e.code === 'Space' && P && P.run) { e.preventDefault(); togglePause(); } });

function intro() {
  stopRun(); if (P.train) { logTraining(); P.train = null; P.loop = P.part != null ? partsOf(P.p)[P.part] : null; const s = P.L[P.si]; Object.assign(P, { hands: s.h, mode: s.m, speed: s.s }); } const bs = P.part != null ? P.L.map((_, i) => i < partDone(P.p, P.loop[0]) ? 100 : null) : best(P.p.id); chrome();
  $('#ov').innerHTML = `<div class="start"><div><h2 style="font-size:30px">${esc(P.p.title)}</h2><p class="mute">Work down the list. ${PASS}% or more ticks a step off.${partsOf(P.p).length ? ' This one is long, so learn it part by part.' : ''}</p>${partChips()}
    <div class="steps">${P.L.map((s, i) => `<button data-i="${i}" class="${i === P.si ? 'on' : ''}"><b>${s.t}</b>${bs[i] != null ? `<span class="${bs[i] >= PASS ? 'ok' : 'mute'}">${bs[i] >= PASS ? '✓ ' : ''}${P.part != null ? 'Done' : bs[i] + '%'}</span>` : ''}</button>`).join('')}</div>
    <div class="acts"><button class="btn big" id="st">Start</button><button class="btn big line" id="li">Listen first</button>${P.p.sight ? '' : '<button class="btn big line" id="tr">Speed training</button>'}</div>${S.recs[P.p.id] ? '<button class="btn line" id="lr">Hear your last run</button>' : ''}</div></div>`;
  if ($('#tr')) $('#tr').onclick = () => pickLoop(); if ($('#lr')) $('#lr').onclick = () => { const id = P.p.id, o = { from: P.from, part: P.part, loop: P.loop, lesson: P.lesson, only: P.only }; openReplay(id, S.recs[id].last, () => openPlayer(id, o)); };
  $$('.steps button').forEach(x => x.onclick = () => { P.si = +x.dataset.i; const s = P.L[P.si]; Object.assign(P, { hands: s.h, mode: s.m, speed: s.s }); if (P.part == null) P.loop = null; intro(); }); wireParts();
  $('#st').onclick = () => begin(); $('#li').onclick = () => begin(true);
}
function pickLoop() {
  stopRun(); const n = P.b.bars; let [a, z] = P.loop || [0, Math.min(3, n - 1)];
  const d = () => { $('#ov').innerHTML = `<div class="start"><div><h2 style="font-size:30px">Repeat some bars</h2><p class="mute">Small pieces, many times, is how pianists fix hard spots. Speed training starts slowly and gets 5% faster after every clean pass, up to full speed. This piece has ${n} bars.</p>
    ${[['From bar', a, 'a'], ['To bar', z, 'z']].map(([t, v, k]) => `<div class="row"><span>${t}</span><div class="seg"><button data-k="${k}" data-d="-1" aria-label="Less">−</button><span class="spd" style="color:var(--ink)">${v + 1}</span><button data-k="${k}" data-d="1" aria-label="More">+</button></div></div>`).join('')}
    <div class="acts"><button class="btn big" id="lt">Speed training</button><button class="btn big line" id="lo">Just repeat</button><button class="btn big line" id="al">Whole piece</button></div></div></div>`;
    $$('#ov .seg button').forEach(x => x.onclick = () => { const v = +x.dataset.d; if (x.dataset.k === 'a') { a = clamp(a + v, 0, n - 1); z = Math.max(a, z); } else { z = clamp(z + v, 0, n - 1); a = Math.min(a, z); } d(); });
    $('#lo').onclick = () => { P.loop = [a, z]; P.part = null; P.train = null; begin(); }; $('#al').onclick = () => { P.loop = null; P.part = null; P.train = null; intro(); }; $('#lt').onclick = () => { P.loop = [a, z]; P.part = null; P.train = { goal: 1, n: 0, low: 0, best: 0 }; P.mode = 'tempo'; P.speed = .5; begin(); }; }; d();
}

function begin(demo) {
  stopRun(); audio(); $('#ov').innerHTML = ''; $('.say').className = 'say';
  const { b, p } = P, [a, z] = P.loop || [0, b.bars - 1], t0 = b.barAt(a), t1 = b.barAt(z + 1), inR = b.notes.filter(n => n.t >= t0 - 1e-6 && n.t < t1 - 1e-6);
  const mine = demo ? [] : inR.filter(n => P.hands.includes(n.hand)); if (!demo && !mine.length) { toast('There are no notes for that hand in these bars.'); P.run = null; intro(); return; }
  const beatMs = 60000 / (p.bpm * P.speed), auto = inR.filter(n => demo ? P.hands.includes(n.hand) : S.set.other && !P.hands.includes(n.hand)).map(n => ({ n }));
  const g = demo ? null : new Grader({ mode: P.mode, notes: mine, beatMs, offset: S.set.offset, barLen: b.barLen });
  const lead = demo ? 1 : P.mode === 'tempo' ? b.barLen > 4 ? 3 : Math.max(b.barLen, 2) : 0, beatLen = p.ts[1] === 8 ? .5 : 1;
  P.run = { demo, g, auto, t0, t1, beatMs, beatLen, lead, start: performance.now() + 150 + (t0 === 0 ? 0 : 0) + lead * beatMs - t0 * beatMs, t: t0 - lead, last: performance.now(), clickAt: Math.round((t0 - lead) / beatLen), began: performance.now(), combo: 0, top: 0, idle: 0, gate: null, rec: [], open: {}, lost: 0 };
  const T = P.train; $('.trn').innerHTML = T && !demo ? `<b>Speed training</b><span>${P.loop ? P.loop[0] === P.loop[1] ? `Bar ${P.loop[0] + 1}` : `Bars ${P.loop[0] + 1} to ${P.loop[1] + 1}` : 'Whole piece'}</span><div class="bar"><i style="width:${100 * clamp((P.speed - .3) / .7, 0, 1)}%"></i></div><b>${Math.round(P.speed * 100)}%</b>` : '';
  P.flash = {}; if (P.sheet) b.notes.forEach(n => P.sheet.tint(n, P.hands.includes(n.hand) ? '#1e1215' : '#b9aaae')); chrome();
}
function onKey(on, m, vel, t) {
  const r = P && P.run; if (!r) return; if (!on) return recKey(false, m, 0, t); if (m === LOWEST && !P.b.notes.some(n => n.midi === LOWEST)) return togglePause(); if (!r.g || r.paused) return; const e = recKey(true, m, vel, t); const g = r.g; let x; r.idle = 0;
  if (g.mode === 'wait') x = g.pressWait(m, vel); else { const ms = t - r.start; if (ms < (r.gate == null ? r.t0 : r.gate) * r.beatMs - g.win) return; x = g.pressTempo(m, ms, vel); }
  if (e && x && x.ok) { e[5] = 0; if (x.n) { e[6] = x.n.id; e[7] = x.dt || 0; } }
  if (!x || x.again) return;
  const st = S.notes[x.ok ? m : x.want ? x.want.midi : m] || (S.notes[x.ok ? m : x.want ? x.want.midi : m] = [0, 0]);
  const k = P.K && P.K.x[m], kx = k ? k.x + k.w / 2 : 0;
  if (x.ok) { r.combo++; r.popAt = t; r.top = Math.max(r.top, r.combo); const mile = [10, 25, 50, 100, 200].includes(r.combo); if (k) { FX.hit(kx, P.ky, HC[x.n.hand], mile); if (g.mode === 'tempo') { const d = Math.abs(x.dt); FX.word(kx, P.ky, d <= 75 ? 'Perfect' : d <= 130 ? 'Good' : x.dt < 0 ? 'Early' : 'Late', d <= 75 ? '#5ee0a0' : d <= 130 ? '#fff' : '#ffb52e'); } }
    st[0]++; S.hands[x.n.hand][0]++; P.flash[m] = { c: '#5ee0a0', till: t + 350 }; if (P.sheet) P.sheet.tint(x.n, '#1f8a5b'); if (g.mode === 'tempo' && !motion() && Math.abs(x.dt) > 130) say(x.dt < 0 ? 'A little early' : 'A little late'); else if (g.mode === 'wait' && P.slip) { say('Yes, that is it'); P.slip = false; } }
  else { r.combo = 0; FX.wrong(); st[1]++; P.flash[m] = { c: '#e5263c', till: t + 700, shake: t }; if (x.want) { S.hands[x.want.hand][1]++; if (P.sheet) P.sheet.tint(x.want, '#e5263c'); P.slip = true; say(`That was ${nameOf(m, P.p.key)}. You need ${nameOf(x.want.midi, P.p.key)}, ${rel(m, x.want.midi)}.`, true); } }
}
function frame() {
  if (!P || !P.alive) return; const now = performance.now(), r = P.run;
  if (r && !r.paused) {
    if (r.g && r.g.mode === 'wait') {
      const tgt = r.g.group ? r.g.group.t : r.t1; r.t = Math.min(tgt, r.t + (now - r.last) / r.beatMs * (tgt - r.t > 1.2 ? 2.2 : 1)); if (r.g.group && tgt < r.t) r.t = tgt;
      if (r.g.done && (r.end = r.end || now) && now - r.end > 700) { finish(); return requestAnimationFrame(frame); }
    } else {
      r.t = (now - r.start) / r.beatMs;
      if (r.g && r.g.sweep(now - r.start).length) { const miss = r.g.notes.filter(n => r.g.state.get(n.id) === 'miss' && !n.seen); r.combo = 0; r.idle += new Set(miss.map(n => n.t)).size; miss.forEach(n => { if (P.sheet) P.sheet.tint(n, '#e5263c'); const s = S.notes[n.midi] || (S.notes[n.midi] = [0, 0]); s[1]++; S.hands[n.hand][1]++; n.seen = 1; }); }
      if (S.set.autopause && r.idle >= 5 && r.g.notes.length > 5) { r.idle = 0; pause('You stopped playing, so I stopped too.'); return requestAnimationFrame(frame); }
      const ahead = r.clickAt * r.beatLen * r.beatMs + r.start - now; if (ahead < 90) { const pre = r.clickAt * r.beatLen < (r.gate == null ? r.t0 : r.gate) - 1e-6; if ((S.set.click || pre) && !r.demo && r.clickAt * r.beatLen < r.t1 && ahead > -200 && ac) { const per = Math.round(P.b.barLen / r.beatLen); click(((r.clickAt % per) + per) % per === 0, ac.currentTime + Math.max(0, ahead) / 1000); } r.clickAt++; }
      if (r.t > r.t1 + .4) { if (r.demo) { r.auto.forEach(a => a.on && soundOff(a.n.midi)); intro(); } else if (P.train) trainPass(); else finish(); return requestAnimationFrame(frame); }
    }
    for (const a of r.auto) { if (!a.done && !a.on && r.t >= a.n.t - 1e-4) { a.on = true; a.at = now; soundOn(a.n.midi, r.demo ? 76 : 52); } if (a.on && !a.done && (r.g && r.g.mode === 'wait' ? now - a.at > a.n.dur * r.beatMs : r.t >= a.n.t + a.n.dur - .04)) { a.done = true; a.on = false; soundOff(a.n.midi); } }
    r.last = now;
  }
  paint(now); requestAnimationFrame(frame);
}
const HC = { R: '#ffb52e', L: '#4db8e8', V: '#b9a3c9' };
function paint(now) {
  const { c, w, h } = fit(P.cv); if (!w || !h) return; const { b, p } = P, r = P.run;
  if (!P.K || P.kw !== w) { let lo = Math.min(...b.notes.map(n => n.midi)) - 2, hi = Math.max(...b.notes.map(n => n.midi)) + 2; while (hi - lo < (w < 600 ? 19 : 28)) { lo--; hi++; } lo = Math.max(36, lo); hi = Math.min(96, hi); P.K = keyMap(lo, hi, w); P.kw = w; }
  const K = P.K, kh = P.kh = P.only ? Math.max(70, h - 64) : clamp(h * .4, 96, 190), y0 = P.ky = h - kh, t = r ? r.t : P.loop ? b.barAt(P.loop[0]) : 0, ppb = clamp(y0 / 4.2, 46, 110) * (p.ts[1] === 8 ? 2 : 1), sk = P.hands;
  $('.play').style.setProperty('--kh', kh + 'px');
  c.fillStyle = '#1e1215'; c.fillRect(0, 0, w, h);
  const hint = !P.only || (r && (r.demo || (r.g && r.g.mode === 'wait' && r.g.group && r.g.group.slips)));
  for (const m of K.whites) if (m % 12 === 0 || m % 12 === 5) { c.fillStyle = '#ffffff12'; c.fillRect(K.x[m].x, 0, 1, y0); }
  for (let i = Math.max(0, p.bt ? barIn(p.bt, Math.max(0, t)) : Math.floor(t / b.barLen)); i <= b.bars; i++) { const y = y0 - (b.barAt(i) - t) * ppb; if (y < 0 || P.only) break; if (y > y0) continue; c.fillStyle = '#ffffff24'; c.fillRect(0, y, w, 1); c.fillStyle = '#cbb9be'; c.font = '600 14px Figtree'; c.textAlign = 'left'; if (i < b.bars) c.fillText('Bar ' + (i + 1), 8, y - 6); }
  c.save(); c.beginPath(); c.rect(0, 0, w, y0); c.clip();
  const now2 = {};
  for (const n of b.notes) {
    const y = y0 - (n.t - t) * ppb, ht = Math.max(12, n.dur * ppb - 4); if (y < 0) break; const st = r && r.g && r.g.state.get(n.id), act = sk.includes(n.hand);
    const isNow = r && (r.g && r.g.mode === 'wait' ? r.g.group && r.g.group.t === n.t && act && !st : t >= n.t && t < n.t + n.dur);
    if (isNow) now2[n.midi] = act || !r.g ? HC[n.hand] : '#8d7b80';
    if (y - ht > y0 || P.only) continue; if (r && r.loopOut) continue;
    const k = K.x[n.midi]; if (!k) continue; const bw = isBlack(n.midi) ? k.w : k.w * .8, x = k.x + (k.w - bw) / 2;
    c.globalAlpha = !act ? .28 : P.loop && (n.bar < P.loop[0] || n.bar > P.loop[1]) ? .2 : 1; c.fillStyle = st === 'ok' ? '#5ee0a0' : st === 'miss' ? '#e5263c' : HC[n.hand]; c.beginPath(); c.roundRect(x, y - ht, bw, ht, Math.min(9, bw / 3)); c.fill();
    const fs = clamp(bw * .42, 11, 22); if (ht > fs + 4) { c.fillStyle = '#1e1215'; c.font = `800 ${fs}px Gabarito`; c.textAlign = 'center'; const tx = S.set.fingers && n.finger ? n.finger : S.set.letters ? nameOf(n.midi, p.key) : ''; c.fillText(tx, x + bw / 2, y - 7); }
    c.globalAlpha = 1;
  }
  c.restore();
  for (const [m, at] of held) { const k = K.x[m], f = P.flash[m]; if (k && r && !(f && f.shake)) FX.beam(c, k.x, k.w, y0, hint && now2[m] && now2[m] !== '#8d7b80' ? now2[m] : '#5ee0a0', now - at); }
  drawKeys(c, K, y0, kh, { label: m => S.set.letters && (K.ww > 30 || m % 12 === 0) ? nameOf(m, p.key) : '', color: m => { const f = P.flash[m]; if (f && f.till > now) return { c: f.c, down: held.has(m), dx: f.shake && motion() && now - f.shake < 320 ? Math.sin((now - f.shake) / 22) * 5 * (1 - (now - f.shake) / 320) : 0 }; if (now2[m] && hint) return { c: now2[m], down: held.has(m) || (r && r.demo) }; return held.has(m) ? { c: '#e9dfe2', down: 1 } : null; } });
  FX.paint(c, now, w, y0);
  if (r && r.combo >= 5 && !P.only) { const a = now - r.popAt, z = motion() && a < 220 ? 1 + .35 * (1 - a / 220) : 1; c.save(); c.translate(w - 24, 52); c.scale(z, z); c.textAlign = 'right'; c.fillStyle = r.combo >= 25 ? '#ffb52e' : '#fff'; c.font = '800 46px Gabarito'; c.fillText(r.combo, 0, 0); c.restore(); c.fillStyle = '#cbb9be'; c.textAlign = 'right'; c.font = '600 15px Figtree'; c.fillText('in a row', w - 24, 74); }
  const gate = r ? (r.gate == null ? r.t0 : r.gate) : 0;
  if (r && !r.paused && r.g && r.g.mode === 'tempo' && t < gate - 1e-6) { const per = Math.round(r.lead / r.beatLen), q = (t - gate + r.lead) / r.beatLen, f = clamp(q - Math.floor(q), 0, 1), z = motion() ? 1.35 - .35 * Math.min(1, f * 5) : 1; c.save(); c.translate(w / 2, y0 * .5); c.scale(z, z); c.globalAlpha = motion() ? 1 - f * .6 : 1; c.fillStyle = '#fff'; c.font = `800 ${P.only ? 46 : clamp(y0 * .5, 60, 150)}px Gabarito`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(clamp(Math.floor(q) + 1, 1, per), 0, 0); c.restore(); }
  $('.prog').style.transform = `scaleX(${r ? clamp((t - r.t0) / (r.t1 - r.t0), 0, 1) : 0})`;
  if (P.sheet && P.sheet.paint) P.sheet.paint(r ? r.t : P.loop ? b.barAt(P.loop[0]) : 0, P.only); else if (P.sheet) { const box = $('.sheet'), s = Math.min(P.only ? 1.7 : 1.15, box.clientHeight / P.sheet.h); $('.sheet .in').style.transform = `translate(${box.clientWidth * .22 - P.sheet.at(r ? r.t : 0) * s}px,${(box.clientHeight - P.sheet.h * s) / 2}px) scale(${s})`; }
}

/* ---------- Afterwards ---------- */
function coach(R, c) {
  const f = [], nm = m => nameOf(m, c.key);
  if (R.worst.length && R.score < 97 && c.bars > 3) { const b = R.worst[0], a = clamp(b - 1, 0, c.bars - 1), z = clamp(b + 1, 0, c.bars - 1); f.push({ t: `Bar ${b + 1} needs the most work`, d: c.tempo ? `Repeat bars ${a + 1} to ${z + 1} slowly. The app raises the speed each time you play them cleanly.` : `Repeat bars ${a + 1} to ${z + 1} a little slower until you get them right three times in a row.`, loop: [a, z] }); }
  if (R.mix && (R.mix.n > 1 || R.wrong < 4)) f.push({ t: `You played ${nm(R.mix.got)} where the music has ${nm(R.mix.want.midi)}${R.mix.n > 1 ? `, ${R.mix.n} times` : ''}`, d: `The right key is ${rel(R.mix.got, R.mix.want.midi)}.${R.mix.want.finger ? ` Use finger ${R.mix.want.finger} of your ${R.mix.want.hand === 'R' ? 'right' : 'left'} hand.` : ''}` });
  if (R.lean != null && Math.abs(R.lean) > 45) f.push(R.lean < 0 ? { t: 'You are rushing', d: `Most notes came about ${-R.lean} ms early. Breathe out, and let the click happen before you move.` } : { t: 'You are a little behind the beat', d: `Most notes came about ${R.lean} ms late. Look further ahead and prepare each finger early. If you feel exactly on the click, adjust the timing in Settings.` });
  else if (R.spread > 55) f.push({ t: 'The beat is uneven', d: 'Some notes are early and others late. Count out loud while you play, at a slower speed.' });
  if (R.hand.R != null && R.hand.L != null && Math.abs(R.hand.R - R.hand.L) > 12) { const h = R.hand.R < R.hand.L ? 'R' : 'L'; f.push({ t: `Your ${h === 'R' ? 'right' : 'left'} hand needs more time`, d: `Right hand ${R.hand.R}% correct, left hand ${R.hand.L}%. Practise the weaker hand alone.`, hand: h }); }
  if (R.bal != null && R.bal < 2 && R.score >= 70) f.push({ t: 'Your left hand covers the melody', d: 'Both hands are equally loud, or the left is louder. Keep the left hand light and close to the keys.', go: 'v5' });
  if (c.scale && R.uneven > 13) f.push({ t: 'Some fingers are louder than others', d: 'In a scale every note should have the same weight. Watch for the thumb, which is naturally heavy.', go: 'v4' });
  if (!f.length) f.push({ t: R.score >= 95 ? 'Clean and steady' : 'Good work', d: 'Nothing stood out as a problem. Move on to the next step.' });
  return f.slice(0, 4);
}
function finish() {
  const { p, b, si, L, run, loop, hands, mode, speed, from, lesson, train, only } = P; const take = takeOf(run, { h: hands, lp: loop ? 1 : 0, sc: 0 }); const R = run.g.report(), fx = coach(R, { key: p.key, bars: b.bars, scale: p.scale, tempo: mode === 'tempo' }), s = L[si];
  b.notes.forEach(n => delete n.seen);
  take.sc = R.score; if (!loop && !p.sight && take.n.length < 1500 && take.n.length) { const o = S.recs[p.id]; S.recs[p.id] = { first: o ? o.first : take, last: take }; } if (p.sight) { const o = S.sight[p.sight] || { c: 0, b: 0 }; S.sight[p.sight] = { c: o.c + 1, b: Math.max(o.b, R.score) }; markPlan('sight' + p.sight); }
  noteTrouble(p, R, hands);
  const counts = !loop && hands === s.h && mode === s.m && speed >= s.s - .001, old = best(p.id)[si], wasDone = pieceDone(p);
  if (counts) { (S.steps[p.id] = S.steps[p.id] || [])[si] = Math.max(old || 0, R.score); }
  const top = run.top; S.runs.push({ p: p.id, at: Date.now(), sc: R.score, h: hands, m: mode, sp: speed, lp: loop ? 1 : 0, lean: R.lean, tr: train ? 1 : 0, bal: R.bal }); if (S.runs.length > 600) S.runs.splice(0, S.runs.length - 600);
  const isDone = pieceDone(p); if (isDone && !p.sight && !loop && hands.length === b.hands.length) { const v = S.review[p.id]; if (!wasDone || !v) S.review[p.id] = { iv: 1, due: dayAdd(1) }; else if (v.due <= dayKey()) { const iv = R.score >= PASS ? Math.min(60, v.iv * 2 + 1) : 1; S.review[p.id] = { iv, due: dayAdd(iv) }; } }
  const pOK = P.part != null && loop && hands === s.h && mode === s.m && speed >= s.s - .001 && R.score >= PASS, part = P.part, Pt = partsOf(p); if (pOK) { const o = S.parts[p.id] = S.parts[p.id] || {}; o[loop[0]] = Math.max(o[loop[0]] || 0, si + 1); }
  const pNext = pOK ? si < L.length - 1 ? { part, loop, step: si + 1, t: L[si + 1].t.toLowerCase() } : Pt[part + 1] ? { part: part + 1, loop: Pt[part + 1], step: Math.min(partDone(p, Pt[part + 1][0]), L.length - 1), t: `bars ${Pt[part + 1][0] + 1} to ${Pt[part + 1][1] + 1}` } : { part: null, loop: null, step: nextStep(p), t: 'the whole piece' } : null;
  if (lesson && isDone) S.lessons[lesson] = S.lessons[lesson] || dayKey();
  markPlan(p.id); saveNow(); closePlayer();
  const again = o => openPlayer(p.id, Object.assign({ step: si, from, lesson, only, go: true }, o)), ns = nextStep(p), up = counts && R.score >= PASS && ns !== si, over = isDone && counts && R.score >= PASS;
  const show = noParty => {
  view = 'result'; $('#app').className = 'full';
  $('#app').innerHTML = `<main><div class="res"><aside><span class="num">${R.score}%</span>${bigStars(starsOf(R.score))}<p>${mode === 'wait' ? `${R.total} notes, ${R.wrong} wrong key${R.wrong === 1 ? '' : 's'}` : `${R.total - R.missed} of ${R.total} notes in time, ${R.wrong} wrong key${R.wrong === 1 ? '' : 's'}`}</p>${top >= 10 ? `<p>Longest run: ${top} in a row</p>` : ''}${old != null && counts ? `<p>${R.score > old ? `Your best so far. It was ${old}%.` : `Your best is ${Math.max(old, R.score)}%.`}</p>` : ''}</aside>
    <section><div><h1>${train ? 'Full speed reached' : p.sight && R.score >= PASS ? 'Well read' : over ? 'Piece learned' : up ? 'Step complete' : R.score >= PASS ? 'Well played' : R.score >= 60 ? 'Getting there' : 'Slow it down'}</h1><p class="mute">${esc(p.title)}, ${loop ? loop[0] === loop[1] ? `bar ${loop[0] + 1}` : `bars ${loop[0] + 1} to ${loop[1] + 1}` : hands === s.h && mode === s.m ? s.t.toLowerCase() : `${{ R: 'right hand', L: 'left hand', RL: 'both hands' }[hands]}, ${mode === 'wait' ? 'at your own pace' : 'in time'}`} at ${Math.round(speed * 100)}%</p></div>
    <div class="fix">${fx.map((f, i) => `<div><p><b>${esc(f.t)}</b>${esc(f.d)}</p>${f.loop || f.hand || f.go ? `<button class="btn line" data-f="${i}">${f.loop ? 'Fix it' : 'Practise it'}</button>` : ''}</div>`).join('')}</div>
    <div class="acts">${pNext ? `<button class="btn big" id="pn">Next: ${esc(pNext.t)}</button>` : ''}${p.sight ? `<button class="btn big" id="nt">New tune</button>` : ''}${p.sight || pNext || part != null ? '' : over ? `<button class="btn big" id="nx">${lesson ? 'Continue' : 'Done'}</button>` : up ? `<button class="btn big" id="nx">Next: ${esc(L[ns].t.toLowerCase())}</button>` : loop ? `<button class="btn big" id="nx">Back to the whole piece</button>` : ''}<button class="btn big ${over || up || pNext || (loop && part == null) || p.sight ? 'line' : ''}" id="ag">Play again</button>${take.n.length ? '<button class="btn big line" id="hr">Hear your run</button>' : ''}<button class="btn big line" id="ex">Finish</button></div></section></div></main>`;
  if (!noParty) celebrate(starsOf(R.score), up || over || train || (pNext && si === L.length - 1));
  if ($('#pn')) $('#pn').onclick = () => openPlayer(p.id, { step: pNext.step, part: pNext.part, loop: pNext.loop, from, go: true });
  if ($('#nt')) $('#nt').onclick = () => newSight(p.sight, from); if ($('#hr')) $('#hr').onclick = () => openReplay(p.id, take, () => show(true));
  $$('[data-f]').forEach(x => x.onclick = () => { const f = fx[x.dataset.f]; if (f.go) return openChapter(f.go, from === 'path' ? 'path' : 'drills'); again(f.loop && mode === 'tempo' ? { loop: f.loop, train: true, speed: clamp(Math.round((speed - .2) * 20) / 20, .4, .9), hands, mode } : f.loop ? { loop: f.loop, speed: clamp(speed - .15, .4, 1), hands, mode } : { hands: f.hand, mode: 'wait', speed, loop }); });
  $('#ag').onclick = () => again({ loop, part, speed, hands, mode }); $('#ex').onclick = () => go(from === 'lesson' ? 'path' : from);
  if ($('#nx')) $('#nx').onclick = () => over ? (lesson ? go('today') : go(from)) : up ? openPlayer(p.id, { step: ns, from, lesson, go: true }) : openPlayer(p.id, { step: si, from, lesson });
  }; show();
}
