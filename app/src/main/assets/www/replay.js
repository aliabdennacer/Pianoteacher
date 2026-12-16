/* Recording what you play, hearing it back, and training the speed of a hard spot. */
function recKey(on, m, vel, t) {
  const r = P && P.run; if (!r || r.demo || !r.g || r.paused) return null; const tempo = r.g.mode === 'tempo', ms = tempo ? t - r.start : t - r.began - r.lost;
  if (!on) { const e = r.open[m]; if (e) { e[2] = ms - e[1]; delete r.open[m]; } return null; }
  if (tempo && ms < (r.gate == null ? r.t0 : r.gate) * r.beatMs - r.g.win) return null;
  const e = [m, ms, 0, vel || 70, tempo ? ms / r.beatMs : r.g.group ? r.g.group.t : r.t1, 1, -1, 0]; if (r.open[m]) r.open[m][2] = ms - r.open[m][1]; r.open[m] = e; r.rec.push(e); return e;
}
/* [key, start ms, length ms, loudness, beat, wrong?, matching note, ms early or late] */
function takeOf(r, o) {
  const n = r.rec.map(e => [...e]); n.sort((a, b) => a[1] - b[1]); let cut = 0, last = n.length ? n[0][1] : 0; const first = r.g.mode === 'wait' ? last : 0;
  for (const e of n) { if (r.g.mode === 'wait') { const gap = e[1] - last; last = e[1]; if (gap > 1500) cut += gap - 1500; e[1] -= cut + first; } e[1] = Math.round(e[1]); e[2] = Math.round(clamp(e[2] || 300, 40, 6000)); e[4] = +e[4].toFixed(3); e[7] = Math.round(e[7]); }
  return Object.assign({ m: r.g.mode, bm: r.beatMs, t0: r.t0, t1: r.t1, at: Date.now(), n }, o);
}
let X = null;
function closeReplay() { if (!X) return; Object.keys(X.on).forEach(m => soundOff(+m)); X.alive = false; X = null; hush(); }
function openReplay(id, take, back) {
  closeReplay(); closePlayer(); audio(); const p = PIECES[id], b = buildPiece(p), saved = S.recs[id], want = b.notes.filter(n => take.h.includes(n.hand) && n.t >= take.t0 - 1e-6 && n.t < take.t1 - 1e-6);
  const right = { m: 'tempo', n: want.map(n => [n.midi, n.t * take.bm, Math.max(90, n.dur * take.bm - 30), 74, n.t, 0, n.id, 0]) }, src = { you: take, right }; if (saved && saved.first && saved.first.at !== take.at && saved.first.h === take.h) src.first = saved.first;
  const me = X = { p, b, take, want, src, k: 'you', ms: 0, sp: 1, play: true, on: {}, last: performance.now(), alive: true, back }; $('#app').className = 'full';
  const day = t => new Date(t).toLocaleDateString('en', { day: 'numeric', month: 'short' });
  $('#app').innerHTML = `<div class="play rep"><header><button class="ib" id="bk" aria-label="Back">${I.back}</button><h2>${esc(p.title)}<small>${take.sc}%, ${{ R: 'right hand', L: 'left hand', RL: 'both hands' }[take.h]}</small></h2><div class="seg" id="sr"><button data-k="you">You</button>${src.first ? `<button data-k="first">Your first run, ${day(src.first.at)}</button>` : ''}<button data-k="right">Correct</button></div><div class="seg" id="rp"><button data-s="0.5">Half speed</button><button data-s="1">Normal</button></div></header>
    <canvas class="main"></canvas><div class="key"><span><i style="background:#5ee0a0"></i>On time</span>${take.m === 'tempo' ? '<span><i style="background:#ffb52e"></i>Early or late</span>' : ''}<span><i style="background:#e5263c"></i>Wrong key</span><span><i class="o"></i>What the music asks</span></div><div class="ctl"><button class="ib" id="r0" aria-label="From the start">${I.again}</button><button class="btn sun big" id="pp"></button><p id="rt" class="mute"></p></div></div>`;
  const cv = $('canvas.main'), T = () => me.src[me.k]; const beatAt = ms => { const q = T(); if (me.k === 'right' || q.m === 'tempo') return ms / (q.bm || take.bm); const n = q.n; let i = 0; while (i < n.length - 1 && n[i + 1][1] <= ms) i++; const a = n[i], z = n[i + 1]; return !a ? take.t0 : !z ? a[4] : a[4] + (z[4] - a[4]) * clamp((ms - a[1]) / Math.max(1, z[1] - a[1]), 0, 1); };
  const msAt = bt => { const q = T(); if (me.k === 'right' || q.m === 'tempo') return bt * (q.bm || take.bm); const e = q.n.find(x => x[4] >= bt - 1e-6); return e ? e[1] - 1 : 0; }, endMs = () => { const n = T().n; return Math.max(...n.map(e => e[1] + e[2]), 0) + 250; };
  const quiet = () => { Object.keys(me.on).forEach(m => soundOff(+m)); me.on = {}; }, ui = () => { $$('#sr button').forEach(x => x.classList.toggle('on', x.dataset.k === me.k)); $$('#rp button').forEach(x => x.classList.toggle('on', +x.dataset.s === me.sp)); slide($('#sr')); slide($('#rp')); $('#pp').innerHTML = me.play ? I.pause + 'Pause' : I.play + 'Play'; $('#rt').textContent = { you: 'This is what you played.', first: 'This is your first full run of this piece.', right: 'This is how it should sound.' }[me.k]; };
  const start = () => me.ms = Math.min(msAt(take.t0), T().n.length ? T().n[0][1] - 120 : 0); start(); ui();
  $('#bk').onclick = () => { closeReplay(); back(); }; $('#pp').onclick = () => { if (!me.play && me.ms >= endMs()) start(); me.play = !me.play; me.last = performance.now(); quiet(); ui(); }; $('#r0').onclick = () => { quiet(); start(); me.play = true; ui(); };
  $$('#sr button').forEach(x => x.onclick = () => { const bt = beatAt(me.ms), end = me.ms >= endMs(); quiet(); me.k = x.dataset.k; me.ms = msAt(bt); if (end) start(); me.play = true; ui(); }); $$('#rp button').forEach(x => x.onclick = () => { me.sp = +x.dataset.s; ui(); });
  let geo; cv.onpointerdown = e => { if (!geo) return; const bt = clamp(geo.b0 + (e.clientX - cv.getBoundingClientRect().left - geo.x0) / geo.pb, take.t0, take.t1); quiet(); me.ms = msAt(bt); };
  const all = want.map(n => n.midi).concat(take.n.map(e => e[0])), lo = Math.min(...all) - 1, hi = Math.max(...all) + 1;
  const loop = now => {
    if (X !== me || !cv.isConnected) return; const q = T(), was = me.ms; if (me.play) me.ms += (now - me.last) * me.sp; me.last = now;
    if (me.play) { for (const m in me.on) if (me.ms >= me.on[m]) { soundOff(+m); delete me.on[m]; } for (const e of q.n) if (e[1] > was && e[1] <= me.ms) { soundOn(e[0], e[3]); me.on[e[0]] = e[1] + e[2]; } if (me.ms > endMs()) { me.play = false; quiet(); ui(); } }
    const { c, w, h } = fit(cv); c.fillStyle = '#1e1215'; c.fillRect(0, 0, w, h); const bt = beatAt(me.ms), span = take.t1 - take.t0, vis = Math.min(span, Math.max(b.barLen, w / 70)), x0 = 60, pb = (w - x0 - 16) / vis, b0 = span <= vis ? take.t0 : clamp(bt - vis * .35, take.t0, take.t1 - vis), X1 = t => x0 + (t - b0) * pb, rh = Math.min(34, (h - 40) / (hi - lo + 1)), top = 30 + (h - 40 - rh * (hi - lo + 1)) / 2, Y = m => top + (hi - m) * rh; geo = { b0, x0, pb };
    c.textAlign = 'right'; for (let m = lo; m <= hi; m++) { if (!isBlack(m)) { c.fillStyle = '#ffffff0a'; c.fillRect(x0, Y(m), w, rh - 1); if (rh > 12 || m % 12 === 0) { c.fillStyle = '#cbb9be'; c.font = '600 13px Figtree'; c.fillText(nameOf(m), x0 - 12, Y(m) + rh / 2 + 4); } } }
    c.save(); c.beginPath(); c.rect(x0 - 2, 0, w, h); c.clip(); c.textAlign = 'left'; for (let i = p.bt ? barIn(p.bt, take.t0) : Math.floor(take.t0 / b.barLen + 1e-6); i <= b.bars && b.barAt(i) <= take.t1 + 1e-6; i++) { const x = X1(b.barAt(i)); c.fillStyle = '#ffffff30'; c.fillRect(x, 0, 1, h); if (b.barAt(i) < take.t1 - 1e-6) { c.fillStyle = '#cbb9be'; c.font = '600 14px Figtree'; c.fillText('Bar ' + (i + 1), x + 6, 18); } }
    for (const n of want) { const x = X1(n.t), ww = Math.max(6, n.dur * pb - 3); if (x > w || x + ww < x0) continue; const now1 = me.k === 'right' && bt >= n.t && bt < n.t + n.dur; c.fillStyle = now1 ? HC[n.hand] : HC[n.hand] + '30'; c.strokeStyle = HC[n.hand]; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x + 1, Y(n.midi) + 1, ww, rh - 3, 5); c.fill(); c.stroke(); }
    if (me.k !== 'right') for (const e of q.n) { const at = q.m === 'tempo' ? e[1] / q.bm : e[4] - (e[5] ? .18 : 0), len = q.m === 'tempo' ? e[2] / q.bm : e[5] ? .16 : Math.min((want.find(n => n.id === e[6]) || { dur: .5 }).dur, e[2] / take.bm), x = X1(at), ww = Math.max(5, len * pb - 3); if (x > w || x + ww < x0) continue; const sound = me.on[e[0]] && me.ms >= e[1] && me.ms < e[1] + e[2]; c.fillStyle = e[5] ? '#e5263c' : Math.abs(e[7]) > 130 ? '#ffb52e' : '#5ee0a0'; c.globalAlpha = me.ms >= e[1] ? 1 : .55; const hh = rh * (sound ? .8 : .5); c.beginPath(); c.roundRect(x, Y(e[0]) + (rh - hh) / 2 - .5, ww, hh, 4); c.fill(); c.globalAlpha = 1; }
    c.fillStyle = '#fff'; c.fillRect(X1(clamp(bt, take.t0, take.t1)) - 1, 0, 3, h); c.restore(); requestAnimationFrame(loop);
  }; requestAnimationFrame(loop);
}

/* ---------- Speed training: the same bars again and again, 5% faster after each clean pass ---------- */
function trainPass() {
  const T = P.train, R = P.run.g.report(), was = P.speed; P.b.notes.forEach(n => delete n.seen); T.n++; T.best = Math.max(T.best, R.score >= 90 ? was : 0);
  if (R.score >= 90 && was >= T.goal - .001) { T.done = true; return finish(); }
  let msg; if (R.score >= 90) { P.speed = Math.min(T.goal, Math.round((was + .05) * 100) / 100); T.low = 0; msg = `Clean. Now ${Math.round(P.speed * 100)}%`; }
  else { T.low++; const b = R.worst[0]; if (T.low >= 2 && was > .4) { P.speed = Math.max(.4, Math.round((was - .05) * 100) / 100); T.low = 0; msg = `Let's ease off to ${Math.round(P.speed * 100)}%`; } else msg = `${R.score}%. Same speed again${b != null ? `, watch bar ${b + 1}` : ''}`; }
  begin(); if (R.score >= 90) { chime(Math.min(2, T.n - 1)); if (P.K) for (let i = 1; i < 6; i++) FX.hit(P.kw * i / 6, P.ky, i % 2 ? '#ffb52e' : '#5ee0a0', true); } clearTimeout(P.sayT); const e = $('.say'); e.textContent = msg; e.className = 'say on'; P.sayT = setTimeout(() => e.className = 'say', 2600);
}
function logTraining() { const T = P && P.train; if (T && T.n && !T.done) { S.runs.push({ p: P.p.id, at: Date.now(), sc: T.best ? 90 : 70, h: P.hands, m: 'tempo', sp: T.best || P.speed, lp: P.loop ? 1 : 0, tr: 1 }); save(); } }
