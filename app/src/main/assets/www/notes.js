/* The Notes section: a map from staff to keys, reading chapters, and sight reading. */
const dia = m => { const i = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][m % 12]; return (Math.floor(m / 12) - 1) * 7 + i; };
const ORD = ['first', 'second', 'third', 'fourth', 'fifth'];
function whereIs(m, clef) {
  const k = dia(m) - (clef === 'treble' ? 30 : 18), c = clef === 'treble' ? 'treble' : 'bass';
  if (k === -1) return `Just below the ${c} staff`; if (k === 9) return `Just above the ${c} staff`;
  if (k < 0 || k > 8) return m === 60 ? `On its own short line ${clef === 'treble' ? 'below the treble' : 'above the bass'} staff` : `${k % 2 ? 'Next to' : 'On'} a ledger line ${k < 0 ? 'below' : 'above'} the ${c} staff`;
  return k % 2 ? `In the ${ORD[(k - 1) / 2]} space of the ${c} staff` : `On the ${ORD[k / 2]} line of the ${c} staff`;
}
const fullName = m => isBlack(m) ? `${nameOf(m)} or ${nameOf(m, 'F') !== nameOf(m) ? nameOf(m, 'F') : ''}` : nameOf(m);
const tip = { 0: 'just left of the two black keys', 2: 'between the two black keys', 4: 'just right of the two black keys', 5: 'just left of the three black keys', 7: 'between the first and second of the three black keys', 9: 'between the second and third of the three black keys', 11: 'just right of the three black keys', 1: 'the left one of the two black keys', 3: 'the right one of the two black keys', 6: 'the left one of the three black keys', 8: 'the middle one of the three black keys', 10: 'the right one of the three black keys' };

/* ---------- The map: every note stands above its own key ---------- */
function noteMap(cv, info) {
  let run = true, g, K, geo, sel = 60, at = 0; const vx = VF && new VF.CanvasContext(cv.getContext('2d'));
  const choose = m => { sel = m; at = performance.now(); const cl = m >= 60 ? 'treble' : 'bass'; info.innerHTML = `<b>${esc(fullName(m))}</b><span>${m === 60 ? 'Middle C. On its own short line between the two staffs' : whereIs(m, cl)}${isBlack(m) ? ', with a sharp or flat sign' : ''}. On the piano it is ${tip[m % 12]}.</span>`; };
  const ear = (on, m) => { if (on && m >= 36 && m <= 96) choose(m); }; ears.add(ear);
  const draw = () => {
    if (!cv.isConnected || !run) { ears.delete(ear); return; }
    g = fit(cv); const { c, w, h } = g, small = w < 700; K = keyMap(small ? 41 : 36, small ? 72 : 96, w); const kh = Math.min(120, h * .3), y0 = h - kh, now = performance.now(), hiD = Math.max(39, dia(K.hi)), loD = Math.min(17, dia(K.lo));
    const sp = Math.min((y0 - 20) / ((hiD - loD) / 2 + 1.4), 20, K.ww * .68), half = sp / 2, mid = (y0 - (hiD - loD) * half) / 2 + (hiD - 28) * half, yOf = m => m >= 60 ? mid - (dia(m) - 28) * half : mid + (28 - dia(m)) * half; geo = { K, y0, kh, yOf, half };
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1e1215'; c.lineWidth = 1.4;
    for (const d of [30, 32, 34, 36, 38, 18, 20, 22, 24, 26]) { const y = mid - (d - 28) * half; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    if (VF) { c.fillStyle = c.strokeStyle = '#1e1215'; const pt = sp * 3; try { VF.Glyph.renderGlyph(vx, 8, mid - 4 * half, pt * 1.02, 'gClef'); VF.Glyph.renderGlyph(vx, 8, mid + 4 * half, pt * 1.02, 'fClef'); } catch (e) { } }
    const show = m => { const b = isBlack(m), base = b ? m - 1 : m, x = K.x[base].x + K.ww / 2, y = yOf(base), on = held.has(m) || sel === m, pop = motion() && sel === m && now - at < 260 ? 1 + .5 * (1 - (now - at) / 260) : 1, col = m >= 60 ? HC.R : HC.L;
      if (on) { c.fillStyle = col + '55'; c.fillRect(x - K.ww / 2 + 2, 0, K.ww - 4, y0); }
      const d = dia(base); c.strokeStyle = '#1e1215'; c.lineWidth = 1.4; for (let q = 28; q >= d && m < 61 && m > 59; q -= 2) line(x, mid); if (d > 38) for (let q = 40; q <= d; q += 2) line(x, mid - (q - 28) * half); if (d < 18) for (let q = 16; q >= d; q -= 2) line(x, mid - (q - 28) * half);
      c.save(); c.translate(x, y); c.scale(pop, pop); c.rotate(-.3); c.fillStyle = on ? col : '#1e1215'; c.beginPath(); c.ellipse(0, 0, sp * .72, sp * .54, 0, 0, 7); c.fill(); c.restore();
      if (S.set.letters && sp > 11) { c.fillStyle = on ? '#1e1215' : '#fff'; c.font = `700 ${Math.round(sp * (S.set.names === 'do' ? .55 : .82))}px Gabarito`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nameOf(base).replace('♯', ''), x, y + .5); c.textBaseline = 'alphabetic'; }
      if (b) { c.fillStyle = '#1e1215'; c.font = `700 ${sp * 1.3}px Figtree`; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText('♯', x - sp * .85, y); c.textBaseline = 'alphabetic'; } };
    const line = (x, y) => { c.beginPath(); c.moveTo(x - sp * 1.15, y); c.lineTo(x + sp * 1.15, y); c.stroke(); };
    const blk = new Set([...held.keys(), sel].filter(m => isBlack(m) && m >= K.lo && m <= K.hi)); for (const m of K.whites) if (!blk.has(m + 1)) show(m); blk.forEach(show);
    drawKeys(c, K, y0, kh, { color: m => held.has(m) || m === sel ? { c: m >= 60 ? HC.R : HC.L, down: held.has(m) } : null, label: m => S.set.letters || m % 12 === 0 ? nameOf(m) : '' });
    requestAnimationFrame(draw);
  };
  touchKeys(cv, () => geo && { K: geo.K, y: geo.y0, h: geo.kh });
  cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (!geo || y >= geo.y0) return; const m = geo.K.whites.find(q => x >= geo.K.x[q].x && x < geo.K.x[q].x + geo.K.ww); if (m != null) { choose(m); soundOn(m, 76); setTimeout(() => soundOff(m), 600); } });
  choose(60); draw(); return () => { run = false; ears.delete(ear); };
}

/* ---------- Small pieces of engraved music ---------- */
function figure(el, o) {
  el.innerHTML = ''; if (!VF) { el.textContent = (o.notes || []).map(n => nameOf(n.m || n)).join('  '); return; }
  const ns = o.notes.map(n => typeof n === 'number' ? { m: n } : n), gap = o.gap || clamp(560 / ns.length, 46, 74), W = Math.max(190, 74 + ns.length * gap), R = new VF.Renderer(el, VF.Renderer.Backends.SVG), c = R.getContext(); R.resize(W, 172);
  const s = new VF.Stave(6, 34, W - 12).addClef(o.clef).setContext(c); s.draw();
  const key = n => n.r ? (o.clef === 'treble' ? 'b/4' : 'd/3') : n.f ? ['db', 'eb', 'gb', 'ab', 'bb'][[1, 3, 6, 8, 10].indexOf(n.m % 12)] + '/' + (Math.floor(n.m / 12) - 1) : ABC[n.m % 12].toLowerCase() + '/' + (Math.floor(n.m / 12) - 1);
  const vs = ns.map(n => { const d = n.d || 'w', v = new VF.StaveNote({ clef: o.clef, keys: [key(n)], duration: d.replace('d', '') + (n.r ? 'r' : ''), dots: d.length > 1 && d.endsWith('d') ? 1 : 0, auto_stem: true }); if (d.length > 1 && d.endsWith('d')) VF.Dot.buildAndAttach([v], { all: true }); if (!n.r && isBlack(n.m)) v.addModifier(new VF.Accidental(n.f ? 'b' : '#')); if (o.stac) v.addModifier(new VF.Articulation('a.').setPosition(3)); if (n.c) v.setStyle({ fillStyle: n.c, strokeStyle: n.c }); return v; });
  const v = new VF.Voice({ num_beats: 4, beat_value: 4 }).setMode(VF.Voice.Mode.SOFT).addTickables(vs), bm = VF.Beam.generateBeams(vs.filter((_, i) => ns[i].d === '8')); new VF.Formatter().joinVoices([v]).format([v], Math.max(40, W - 100)); v.draw(c, s); bm.forEach(b => b.setContext(c).draw());
  if (o.slur) new VF.Curve(vs[0], vs[vs.length - 1], { cps: [{ x: 0, y: 22 }, { x: 0, y: 22 }] }).setContext(c).draw();
  const svg = $('svg', el); svg.setAttribute('viewBox', `0 42 ${W} ${ns.some(n => n.l) || o.names ? 124 : 102}`); svg.style.width = `min(${Math.round(W * (o.scale || 1.5))}px,100%)`; svg.removeAttribute('width'); svg.removeAttribute('height'); svg.style.height = 'auto';
  ns.forEach((n, i) => { const x = vs[i].getAbsoluteX() + 8, t = n.l || (o.names ? (n.f ? nameOf(n.m, 'F') : nameOf(n.m)) : ''); if (t) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'text'); e.setAttribute('x', x); e.setAttribute('y', 157); e.setAttribute('class', 'fl'); e.textContent = t; svg.append(e); }
    if (!n.r && o.tap) { const b = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); for (const [k, q] of Object.entries({ x: x - gap / 2, y: 0, width: gap, height: 172, class: 'hitb' })) b.setAttribute(k, q); b.onclick = () => o.tap(n.m, vs[i].getSVGElement(), n); svg.append(b); } });
}

/* ---------- The section ---------- */
const chDone = c => !!S.theory[c.id], nextChapter = () => CHAPTERS.find(c => !chDone(c));
SIGHT.forEach(x => { PIECES['sight' + x.n] = makeSight(x.n); });
function newSight(n, from) { const id = 'sight' + n; delete S.steps[id]; PIECES[id] = makeSight(n); openPlayer(id, { from: from || 'notes', only: true }); }
V.notes = () => {
  const nx = nextChapter(), d = CHAPTERS.filter(chDone).length, rd = [['treble5', 'Right hand, five notes'], ['bass5', 'Left hand, five notes'], ['both5', 'Both clefs, five notes each'], ['treble', 'The whole treble staff'], ['bass', 'The whole bass staff']];
  return `<section class="nmap"><div class="nh"><h1>Notes</h1><p id="ninfo" aria-live="polite"></p></div><canvas id="map" aria-label="Every note on the staff above its own key"></canvas></section>
  <div class="page"><section><div class="head" style="margin-bottom:14px"><h2>Learn to read, step by step</h2><small>${d} of ${CHAPTERS.length} chapters</small></div><div class="lessons">${CHAPTERS.map((c, i) => `<button class="lesson ${chDone(c) ? 'done' : c === nx ? 'next' : ''}" data-ch="${c.id}"><span class="dot">${chDone(c) ? '✓' : i + 1}</span><span><b>${c.title}</b><small>${c.sub}</small></span></button>`).join('')}</div></section>
  <section><h2>Read real music</h2><p class="mute" style="margin:4px 0 14px">A new tune every time, with only the sheet music on screen. This is how pianists learn to play something they have never seen.</p><div class="lessons">${SIGHT.map(x => { const r = S.sight[x.n]; return `<button class="lesson" data-sight="${x.n}"><span class="dot">${x.n}</span><span><b>${x.title}</b><small>${r ? `${r.c} played, best ${r.b}%` : x.d}</small></span></button>`; }).join('')}</div></section>
  <section><h2>Quick note drills</h2><p class="mute" style="margin:4px 0 14px">Twenty notes, about two minutes. The ones you find hard come back more often.</p><div class="lessons">${rd.map(([s, t]) => { const r = S.drills['read' + s]; return `<button class="lesson" data-drill="read" data-set="${s}"><span class="dot">${r ? r.b : '·'}</span><span><b>${t}</b><small>${r ? `Best ${r.b} of 20${r.ms ? `, ${(r.ms / 1000).toFixed(1)} s per note` : ''}` : 'Not tried yet'}</small></span></button>`; }).join('')}</div></section></div>`;
};
AFTER.notes = () => { stopLive = noteMap($('#map'), $('#ninfo')); $$('[data-ch]').forEach(b => b.onclick = () => openChapter(b.dataset.ch)); $$('[data-sight]').forEach(b => b.onclick = () => newSight(+b.dataset.sight)); };

/* ---------- A chapter ---------- */
let C0 = null;
function endChapter() { if (!C0) return; ears.delete(C0.ear); C0.timers.forEach(clearTimeout); cancelAnimationFrame(C0.raf); C0 = null; }
function openChapter(id, from = 'notes') {
  closePlayer(); endDrill(); endChapter(); if (stopLive) { stopLive(); stopLive = null; } audio(); view = 'chapter';
  const ch = [...CHAPTERS, ...LOUD].find(c => c.id === id), me = C0 = { ch, i: 0, from, timers: [], marks: {}, on: null }; me.ear = (on, m, v, t) => C0 === me && me.on && me.on(on, m, t, v); ears.add(me.ear);
  $('#app').className = 'full'; $('#app').innerHTML = `<div class="drill chap"><header><button class="ib" id="bk" aria-label="Back">${I.back}</button><div class="bar" style="flex:1;margin:0"><i id="pb" style="width:0"></i></div><b>${esc(ch.title)}</b></header><div class="q"></div><canvas id="live"></canvas></div>`;
  $('#bk').onclick = () => go(from); stopLive = liveKeys($('#live'), 36, 96, () => me.marks); chStep();
}
const cLater = (f, ms) => { const c = C0; c.timers.push(setTimeout(() => C0 === c && f(), ms)); };
const pickNew = (pool, last) => { const a = pool.length > 1 ? pool.filter(x => x !== last) : pool; return a[Math.random() * a.length | 0]; };
function chStep() {
  const c = C0, st = c.ch.steps[c.i]; c.on = null; c.marks = {}; $('#pb').style.width = 100 * c.i / c.ch.steps.length + '%'; if (!st) return;
  const next = () => { c.i++; chStep(); }, q = $('.q');
  const frame = (t, d, mid, acts) => { q.innerHTML = `<div class="cs"><h2>${esc(t)}</h2>${d ? `<p>${esc(d)}</p>` : ''}${mid}</div><div class="acts">${c.i ? '<button class="btn big line" id="pv">Back</button>' : ''}${acts || ''}</div>`; if ($('#pv')) $('#pv').onclick = () => { c.i--; chStep(); }; if ($('#nx')) $('#nx').onclick = next; };
  if (st.s === 'see') {
    frame(st.t, st.d, st.notes ? '<div class="fig"></div>' : '', '<button class="btn big" id="nx">Next</button>'); (st.keys || []).forEach(k => c.marks[k] = '#ffb52e');
    if (st.notes) { const tap = (m, e, n) => { soundOn(m, 76); const ms = { h: 1500, hd: 2250, w: st.notes.some(x => x.d) ? 3000 : 700, 8: 350 }[n.d || 'w'] || 750; cLater(() => soundOff(m), ms); c.marks = { [m]: m >= 60 ? HC.R : HC.L }; tint(e, '#e5263c'); cLater(() => tint(e, '#1e1215'), Math.min(ms, 900)); }; figure($('.fig'), { clef: st.clef, notes: st.notes, names: st.names, slur: st.slur, stac: st.stac, tap }); }
    c.on = (on, m) => { if (on && st.notes) { const i = st.notes.findIndex(n => (n.m || n) === m); if (i >= 0) { const es = $$('.fig .vf-stavenote'); if (es[i]) { tint(es[i], '#1f8a5b'); cLater(() => tint(es[i], '#1e1215'), 700); } } } };
    return;
  }
  // Everything else is a list of questions.
  const kind = st.s === 'check' ? st.kind || 'mix' : st.s, total = st.s === 'check' ? (kind === 'hold' ? st.list.length : kind === 'tap' ? st.pats.length : kind === 'touch' || kind === 'shape' ? st.kinds.length : kind === 'vel' ? st.list.length : kind === 'voice' ? st.n : 10) : kind === 'cal' || kind === 'shape' ? 1 : kind === 'next' ? st.pairs.length : kind === 'hold' || kind === 'vel' ? st.list.length : kind === 'tap' || kind === 'touch' ? 1 : st.n;
  const R = { n: 0, ok: 0, last: null }; const test = st.s === 'check';
  const done = () => { if (!test) return next(); const need = Math.ceil(total * .8), pass = R.ok >= need; const first = pass && !S.theory[c.ch.id]; if (pass) { S.theory[c.ch.id] = { at: dayKey(), b: Math.max(R.ok / total, (S.theory[c.ch.id] || {}).b || 0) }; markPlan(c.ch.id); } saveNow(); chEnd(R.ok, total, pass, first); };
  const ask = () => { if (R.n >= total) return done(); $('#pb').style.width = 100 * (c.i + R.n / total) / c.ch.steps.length + '%'; R.slip = false; c.marks = {}; c.on = null; QK[kind === 'mix' ? (st.by || Math.random() < .7 ? 'play' : 'name') : kind](st, R, frame, ans); };
  const ans = (good, wait = 420) => { if (good) { if (!R.slip) R.ok++; R.n++; c.on = null; cLater(ask, wait); } else R.slip = true; }; ask();
}
const tint = (e, c) => { if (e) for (const p of e.querySelectorAll('path')) { p.setAttribute('fill', c); p.setAttribute('stroke', c); } };
const FL = '<div class="flash"></div>';
const QK = {
  play(st, R, frame, ans) {
    const c = C0, pool = st.pool, w = R.last = pickNew(pool, R.last), cl = st.clef === 'both' ? (w >= 60 ? 'treble' : 'bass') : st.clef, f = st.flat === 1 || (st.flat === 2 && Math.random() < .5);
    frame(st.s === 'check' ? `Question ${R.n + 1} of 10` : st.t, '', st.by ? `<span class="num">${nameOf(w)}</span>${FL}` : `<div class="fig"></div>${FL}`); if (!st.by) figure($('.fig'), { clef: cl, notes: [{ m: w, f: f && isBlack(w) }], scale: 2 }); flash(st.by ? 'Press this key, in any octave' : 'Play this note', '');
    C0.want = w; const t0 = performance.now(), label = m => nameOf(m, f ? 'F' : '');
    c.on = (on, m, t) => { if (!on) return; const good = st.any ? m % 12 === w % 12 : m === w; if (!st.by) { const r = S.read[w] || (S.read[w] = [0, 0, 0]); if (!R.slip) { r[good ? 0 : 1]++; if (good) r[2] = r[2] ? r[2] * .7 + (t - t0) * .3 : t - t0; } save(); }
      if (good) { flash(`Yes, ${label(w)}`, 'ok'); if (!st.by) tint($('.fig .vf-stavenote'), '#1f8a5b'); ans(true); } else { const oct = m % 12 === w % 12; flash(oct ? `Right letter, wrong octave. Go ${rel(m, w).replace('octave higher', 'octave up').replace('octave lower', 'octave down')}.` : `That was ${nameOf(m)}. ${st.by ? `${nameOf(w)} is ${tip[w % 12]}.` : `This is ${label(w)}. ${whereIs(isBlack(w) ? (f ? w + 1 : w - 1) : w, cl)}.`}`, 'bad'); c.marks = { [w]: '#ffb52e' }; ans(false); } };
  },
  name(st, R, frame, ans) {
    const w = R.last = pickNew(st.pool, R.last), cl = st.clef === 'both' ? (w >= 60 ? 'treble' : 'bass') : st.clef; if (isBlack(w)) return QK.play(Object.assign({}, st, { pool: [w] }), R, frame, ans);
    frame(st.s === 'check' ? `Question ${R.n + 1} of 10` : st.t, '', `<div class="fig"></div>${FL}<div class="letters">${[60, 62, 64, 65, 67, 69, 71].map(m => `<button class="btn line" data-m="${m % 12}">${nameOf(m)}</button>`).join('')}</div>`); figure($('.fig'), { clef: cl, notes: [w], scale: 2 }); flash('Tap its name, or play it', ''); C0.want = w; let shut = false;
    const go1 = pc => { if (shut) return; if (pc === w % 12) { shut = true; flash(`Yes, ${nameOf(w)}`, 'ok'); tint($('.fig .vf-stavenote'), '#1f8a5b'); ans(true); } else { flash(`Not ${nameOf(60 + pc)}. ${whereIs(w, cl)}: that is ${nameOf(w)}.`, 'bad'); ans(false); } };
    $$('.letters button').forEach(b => b.onclick = () => { if (+b.dataset.m === w % 12) { soundOn(w, 76); setTimeout(() => soundOff(w), 400); } go1(+b.dataset.m); }); C0.on = (on, m) => on && go1(m % 12);
  },
  next(st, R, frame, ans) {
    const [a, b] = st.pairs[R.n], cl = st.clef || 'treble', n = Math.abs(dia(b) - dia(a)); frame(st.s === 'check' ? `Question ${R.n + 1} of 10` : st.t, st.d, `<div class="fig"></div>${FL}`); figure($('.fig'), { clef: cl, notes: [{ m: a, l: nameOf(a) }, { m: b, l: '?' }], scale: 2, gap: 70 }); C0.marks = { [a]: '#b9dff5' }; flash('Play the second note', '');
    C0.on = (on, m) => { if (!on || m === a) return; if (m === b) { flash(`Yes, ${nameOf(b)}: ${n === 1 ? 'a step' : n === 2 ? 'a skip' : n + 1 + ' fingers wide'} ${b > a ? 'up' : 'down'}`, 'ok'); tint($$('.fig .vf-stavenote')[1], '#1f8a5b'); ans(true, 700); } else { flash(`That was ${nameOf(m)}. Go ${n} white key${n > 1 ? 's' : ''} ${b > a ? 'right' : 'left'} from ${nameOf(a)}.`, 'bad'); C0.marks = { [a]: '#b9dff5', [b]: '#ffb52e' }; ans(false); } };
  },
  hold(st, R, frame, ans) {
    const c = C0, d = st.list[R.n], nm = { 4: 'Whole note', 3: 'Dotted half note', 2: 'Half note', 1: 'Quarter note' }[d], bt = 60000 / 66; frame(st.s === 'check' ? `Hold ${R.n + 1} of ${st.list.length}` : st.t, st.d, `<div class="holdr"><div class="fig"></div><div class="hb">${Array(d).fill('<i><b></b></i>').join('')}</div></div>${FL}`);
    figure($('.fig'), { clef: 'treble', notes: [{ m: 67, d: { 4: 'w', 3: 'hd', 2: 'h', 1: 'q' }[d] }], scale: 1.3 }); flash(`${nm}: press a key and hold for ${d} beat${d > 1 ? 's' : ''}`, ''); let k = null, t0 = 0, n = 0;
    const tick = () => { if (C0 !== c || k == null) return; const x = (performance.now() - t0) / bt; if (x >= n && n < d + 1) { click(n === 0, 0); n++; } $$('.hb b').forEach((b, i) => b.style.transform = `scaleX(${clamp(x - i, 0, 1)})`); if (x > d + .12) $('.hb').classList.add('over'); c.raf = requestAnimationFrame(tick); };
    c.on = (on, m, t) => { if (on && k == null) { k = m; t0 = t; n = 0; $('.hb').classList.remove('over'); flash('Hold', ''); tick(); } else if (!on && m === k) { k = null; const x = (t - t0) / bt, off = x - d; if (Math.abs(off) <= .38) { flash(`Yes, ${d} beat${d > 1 ? 's' : ''}`, 'ok'); ans(true, 900); } else { flash(off < 0 ? `Too short: about ${x.toFixed(1)} beats. Wait for all ${d === 1 ? 'of the box' : d + ' boxes'} to fill.` : `Too long: about ${x.toFixed(1)} beats. Let go when the last box is full.`, 'bad'); ans(false); } } };
  },
  tap(st, R, frame, ans) {
    const c = C0, pat = st.pats ? st.pats[R.n] : st.pat, bt = 60000 / 72, nts = [], on = []; let x = 0; for (const p of pat) { if (p > 0) on.push(x); nts.push({ m: 67, r: p < 0 ? 1 : 0, d: { 1: 'q', .5: '8', 2: 'h', 1.5: 'qd' }[Math.abs(p)], l: x % 1 ? 'and' : String(x + 1) }); x += Math.abs(p); }
    frame(st.s === 'check' ? `Rhythm ${R.n + 1} of ${st.pats.length}` : st.t, '', `<div class="fig"></div><div class="beats">${[1, 2, 3, 4].map(n => `<i>${n}</i>`).join('')}</div>${FL}`, '<button class="btn big" id="gt">Start the count</button>'); figure($('.fig'), { clef: 'treble', notes: nts, scale: 1.8 }); flash('Four clicks to count in, then tap it on any one key', '');
    const go1 = () => { $('#gt').disabled = true; const t0 = performance.now() + 250, hits = []; let n = 0; flash('Count in', ''); $$('.fig .vf-stavenote').forEach(e => tint(e, '#1e1215'));
      const tick = () => { if (C0 !== c) return; const b = (performance.now() - t0) / bt; if (n < 8 && b >= n) { click(n % 4 === 0, 0); $$('.beats i').forEach((e, i) => e.className = i === n % 4 ? (n < 4 ? 'in' : 'on') : ''); if (n === 4) flash('Now', ''); n++; } if (b < 8.2) c.raf = requestAnimationFrame(tick); else end(); };
      c.on = (dn, m, t) => { if (dn) hits.push((t - (S.set.offset || 0) - t0) / bt - 4); };
      const end = () => { c.on = null; $$('.beats i').forEach(e => e.className = ''); const us = hits.filter(h => h > -.4), used = new Set(); let good = 0, es = $$('.fig .vf-stavenote'), k = 0; const late = []; nts.forEach((q, i) => { if (q.r) return; const w = on[k++]; let bi = -1, bd = .24; us.forEach((h, j) => { if (!used.has(j) && Math.abs(h - w) < bd) { bd = Math.abs(h - w); bi = j; } }); if (bi >= 0) { used.add(bi); good++; late.push(us[bi] - w); tint(es[i], '#1f8a5b'); } else tint(es[i], '#e5263c'); });
        const extra = us.length - used.size, av = late.length ? late.reduce((a, b) => a + b, 0) / late.length : 0; if (good === on.length && !extra) { flash('Right on the beat', 'ok'); ans(true, 1100); } else { flash(!us.length ? 'I did not hear any taps. Try again.' : `${good} of ${on.length} on time${extra ? `, ${extra} extra` : ''}.${Math.abs(av) > .12 ? av > 0 ? ' You are tapping late.' : ' You are tapping early.' : ''} Count out loud and try again.`, 'bad'); ans(false); $('#gt').disabled = false; } }; tick(); };
    $('#gt').onclick = go1;
  },
  touch(st, R, frame, ans) {
    const c = C0, k = st.kinds ? st.kinds[R.n] : st.kind, want = [60, 62, 64, 65, 67], leg = k === 'legato'; frame(st.s === 'check' ? (leg ? 'Play it smoothly' : 'Play it short') : st.t, '', `<div class="fig"></div>${FL}`); figure($('.fig'), { clef: 'treble', notes: want.map(m => ({ m, d: 'q' })), slur: leg, stac: !leg, scale: 1.8 }); flash(leg ? 'Legato: no gaps between the notes' : 'Staccato: touch each key and leave', '');
    let dn = [], up = []; const reset = () => { dn = []; up = []; };
    c.on = (on, m, t) => { if (on) { if (m !== want[dn.length]) { if (dn.length || m !== want[0]) flash(`Start again from ${nameOf(60)}: ${want.map(x => nameOf(x)).join(', ')}`, 'bad'); reset(); if (m === want[0]) dn.push(t); $$('.fig .vf-stavenote').forEach(e => tint(e, '#1e1215')); return; } dn.push(t); } else { const i = want.indexOf(m); if (i >= 0 && i < dn.length && up[i] == null) up[i] = t; }
      if (dn.length === 5 && up.filter(x => x != null).length === 5) { const es = $$('.fig .vf-stavenote'); let bad = 0; for (let i = 0; i < 5; i++) { const len = up[i] - dn[i], gap = i < 4 ? dn[i + 1] - up[i] : 0, ok = leg ? i === 4 || (gap < 70 && gap > -220) : len < 230; if (!ok) bad++; tint(es[i], ok ? '#1f8a5b' : '#e5263c'); }
        if (!bad) { flash(leg ? 'Smooth, like one breath' : 'Light and short', 'ok'); ans(true, 1100); } else { flash(leg ? `${bad} note${bad > 1 ? 's' : ''} not joined. Keep the old key down until the new one sounds.` : `${bad} note${bad > 1 ? 's' : ''} too long. Think of bouncing off the key.`, 'bad'); ans(false); } reset(); } };
  }
};
function chEnd(ok, total, pass, first) {
  const { ch, from } = C0, set = LOUD.includes(ch) ? LOUD : CHAPTERS, loud = set === LOUD, i = set.indexOf(ch), nx = set[i + 1]; endChapter(); if (stopLive) { stopLive(); stopLive = null; } const st = pass ? ok === total ? 3 : 2 : ok / total >= .6 ? 1 : 0;
  $('#app').innerHTML = `<main><div class="res"><aside><span class="num">${ok}</span><p>of ${total} right first time</p>${bigStars(st)}</aside><section><h1>${pass ? loud ? 'Lesson done' : 'Chapter done' : 'Almost there'}</h1><p>${esc(ch.title)}${pass ? (nx ? `. Next: ${esc(nx.title.toLowerCase())}` : loud ? '. Now use it: play a song you know and let the melody sing.' : '. You can read everything in the course now. Keep it fresh with sight reading.') : `. You need ${Math.ceil(total * .8)} right first time. Go through it once more, slowly.`}</p><div class="acts"><button class="btn big" id="nx">${pass ? nx ? loud ? 'Next lesson' : 'Next chapter' : loud ? 'Pick a song' : 'Read real music' : 'Try again'}</button><button class="btn big line" id="ex">Finish</button></div></section></div></main>`;
  celebrate(st, first); $('#nx').onclick = () => !pass ? openChapter(ch.id, from) : nx ? openChapter(nx.id, from) : loud ? go('songs') : newSight(1, from); $('#ex').onclick = () => go(from);
}
