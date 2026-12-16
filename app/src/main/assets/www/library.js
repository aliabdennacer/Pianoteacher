/* The full score library. The list loads with the app; each score loads only when it is opened.
   scores/index.js calls LIBRARY([...]) and scores/<id>.js calls SCORE(id, {...}). */
const LIB = [], SC = {};
function LIBRARY(rows) {
  for (const [id, title, by, level, bars, bpm, n, d, key, hs, part, kind] of rows) { const p = { id, title, by, level, nb: bars, bpm, ts: [n, d], key: key || 'C', hs, part: part || '', kind: 'song', cat: 'library', sc: 1, set: kind || '' }; LIB.push(p); PIECES[id] = p; }
}
function SCORE(id, s) { SC[id] = s; }
const barsOf = p => p.sc ? p.nb : buildPiece(p).bars;
function loadScore(p, then) {
  if (SC[p.id]) { unpack(p); return then(); } const e = document.createElement('script'); e.src = `scores/${p.id}.js`;
  e.onload = () => { if (!SC[p.id]) return toast('That score could not be opened.'); unpack(p); then(); }; e.onerror = () => toast('That score could not be opened.'); document.body.append(e);
}
/* notes: [time gap since the last note ×1000, length ×1000, key, hand (0 right, 1 left, 2 other part)] flattened */
function unpack(p) {
  if (p.raw) return; const s = SC[p.id], a = s.n, raw = []; let t = 0; for (let i = 0; i < a.length; i += 4) { t += a[i]; raw.push([t / 1000, a[i + 1] / 1000, a[i + 2], 'RLV'[a[i + 3]]]); }
  p.raw = raw; p.bt = s.b.map(x => x / 1000); p.built = null;
}

/* ---------- Drawing an engraved score on a canvas, only the part in view ---------- */
const GP = new Map(), glyphPath = d => { let p = GP.get(d); if (!p) GP.set(d, p = new Path2D(d)); return p; };
function scoreSheet(box, p) {
  const s = SC[p.id]; box.parentNode.classList.add('cv'); box.innerHTML = ''; const cv = document.createElement('canvas'); cv.className = 'sc'; box.parentNode.append(cv); box.remove();
  const B = 24, cells = new Map(), put = (x0, x1, it) => { for (let c = Math.floor(x0 / B); c <= Math.floor(x1 / B); c++) { let a = cells.get(c); if (!a) cells.set(c, a = []); a.push(it); } }, long = [], col = {}; let uid = 0;
  for (let i = 0; i < s.u.length; i += 3) put(s.u[i + 1] - 4, s.u[i + 1] + 4, { k: 0, g: s.u[i], x: s.u[i + 1], y: s.u[i + 2], id: uid++ });
  s.h.forEach((a, n) => { for (let i = 0; i < a.length; i += 3) put(a[i + 1] - 2, a[i + 1] + 3, { k: 0, g: a[i], x: a[i + 1], y: a[i + 2], n, id: uid++ }); });
  for (let i = 0; i < s.r.length; i += 4) { const it = { k: 1, x: s.r[i], y: s.r[i + 1], w: s.r[i + 2], h: s.r[i + 3], id: uid++ }; it.w > 120 ? long.push(it) : put(it.x, it.x + it.w, it); }
  for (const [d, sw, fl] of s.f) { const xs = (d.match(/-?[\d.]+(?: -?[\d.]+)/g) || []).map(q => parseFloat(q)); put(Math.min(...xs), Math.max(...xs), { k: 2, p: new Path2D(d), sw, fl, id: uid++ }); }
  for (const [x, y, z, st, t] of s.t) put(x - 2, x + t.length * z * .6 + 2, { k: 3, x, y, z, st, t, id: uid++ });
  const X = s.x, at = t => { let lo = 0, hi = X.length / 2 - 1; while (lo < hi - 1) { const m = (lo + hi) >> 1; X[m * 2] / 1000 <= t ? lo = m : hi = m; } const a = X[lo * 2] / 1000, z = X[hi * 2] / 1000; return hi === lo || z <= a ? X[lo * 2 + 1] : X[lo * 2 + 1] + (X[hi * 2 + 1] - X[lo * 2 + 1]) * clamp((t - a) / (z - a), t < 0 ? -2 : 0, 1); };
  return {
    canvas: cv, h: s.s[1], at, tint: (n, c) => { col[n.id] = c === '#1e1215' ? null : c; },
    paint(t, only) {
      const { c, w, h } = fit(cv); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); if (!w || !h) return; const z = Math.min(only ? 15 : 10, h / s.s[1]), ox = w * .22 - at(t) * z, oy = (h - s.s[1] * z) / 2 - s.y * z, d = c.getTransform(), seen = new Set(), x0 = -ox / z, x1 = (w - ox) / z; c.transform(z, 0, 0, z, ox, oy);
      const one = it => { if (seen.has(it.id)) return; seen.add(it.id); c.fillStyle = c.strokeStyle = it.n != null && col[it.n] || '#1e1215';
        if (it.k === 1) c.fillRect(it.x, it.y, it.w, it.h); else if (it.k === 0) { const g = s.g[it.g]; c.save(); c.translate(it.x, it.y); c.scale(g[1], -g[1]); c.fill(glyphPath(g[0])); c.restore(); }
        else if (it.k === 2) { if (it.fl) c.fill(it.p); if (it.sw) { c.lineWidth = it.sw; c.lineCap = c.lineJoin = 'round'; c.stroke(it.p); } } else { c.font = `${it.st & 1 ? 'italic ' : ''}${it.st & 2 ? '700 ' : ''}${it.z}px Georgia,serif`; c.textAlign = 'left'; c.fillText(it.t, it.x, it.y); } };
      long.forEach(one); for (let q = Math.floor(x0 / B); q <= Math.floor(x1 / B); q++) (cells.get(q) || []).forEach(one); c.setTransform(d);
    }
  };
}

/* ---------- The library screen ---------- */
const plain = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(), LQ = { q: '', who: '', lv: 0, n: 40 };
const libList = () => { const q = plain(LQ.q).split(/\s+/).filter(Boolean); return LIB.filter(p => (!LQ.who || p.by.startsWith(LQ.who)) && (!LQ.lv || p.level === LQ.lv) && (!q.length || q.every(w => (p.find = p.find || plain(p.title + ' ' + p.by + ' ' + p.set)).includes(w)))).sort((a, b) => a.level - b.level || !!a.part - !!b.part || (a.by < b.by ? -1 : a.by > b.by ? 1 : a.id < b.id ? -1 : 1)); };
const LV = ['', 'Beginner', 'Easy', 'Early intermediate', 'Intermediate', 'Advanced', 'Very hard'];
function libraryView() {
  const who = {}; LIB.forEach(p => who[p.by] = (who[p.by] || 0) + 1); const names = Object.keys(who).sort((a, b) => a.split(' ').pop() < b.split(' ').pop() ? -1 : 1);
  return `<div class="lb"><input id="lq" type="search" placeholder="Search a piece or composer" value="${esc(LQ.q)}" aria-label="Search"><select id="lw" aria-label="Composer"><option value="">All composers</option>${names.map(n => `<option ${n === LQ.who ? 'selected' : ''} value="${esc(n)}">${esc(n)} (${who[n]})</option>`).join('')}</select><select id="ll" aria-label="Level"><option value="0">All levels</option>${[1, 2, 3, 4, 5, 6].map(i => `<option value="${i}" ${LQ.lv === i ? 'selected' : ''}>${LV[i]}</option>`).join('')}</select></div><div id="lr"></div>`;
}
function libraryRows() {
  const l = libList(), e = $('#lr'); if (!e) return; e.innerHTML = `<p class="mute" style="margin-bottom:8px">${l.length} ${l.length === 1 ? 'piece' : 'pieces'}, easiest first. Levels are estimated from the notes.</p><div class="rows">${l.slice(0, LQ.n).map(p => `<button data-lib="${p.id}"><span><b>${esc(p.title)}</b><small>${esc(p.by)}</small></span><small>${p.nb} bars${p.part ? `, you accompany the ${esc(p.part)}` : ''}</small><small class="lvl l${p.level}">${LV[p.level]}</small>${starRow(stars(p.id))}</button>`).join('')}</div>${l.length > LQ.n ? '<button class="btn line" id="lm" style="margin-top:16px">Show more</button>' : l.length ? '' : '<p>Nothing matches. Try only a surname, such as "Chopin".</p>'}`;
  $$('[data-lib]').forEach(b => b.onclick = () => openPlayer(b.dataset.lib, { from: 'songs' })); if ($('#lm')) $('#lm').onclick = () => { LQ.n += 60; libraryRows(); };
}
function libraryWire() { const f = () => { LQ.n = 40; libraryRows(); }; let t; $('#lq').oninput = e => { LQ.q = e.target.value; clearTimeout(t); t = setTimeout(f, 160); }; $('#lw').onchange = e => { LQ.who = e.target.value; f(); }; $('#ll').onchange = e => { LQ.lv = +e.target.value; f(); }; libraryRows(); }

/* ---------- Long pieces are learned in parts of eight bars ---------- */
const PART = 8, partsOf = p => { const n = barsOf(p); if (n < 20) return []; const r = []; for (let a = 0; a < n; a += PART) { if (n - a < 4 && r.length) r[r.length - 1][1] = n - 1; else r.push([a, Math.min(n - 1, a + PART - 1)]); } return r; };
const partDone = (p, a) => ((S.parts[p.id] || {})[a]) || 0;
function partChips() {
  const ps = partsOf(P.p); if (!ps.length) return ''; const cur = P.loop && P.part != null ? P.part : -1;
  return `<div class="parts" role="group" aria-label="Which part"><button data-p="-1" class="${cur < 0 ? 'on' : ''}">Whole piece</button>${ps.map(([a, z], i) => { const d = partDone(P.p, a); return `<button data-p="${i}" class="${i === cur ? 'on' : ''} ${d >= P.L.length ? 'ok' : ''}">${d >= P.L.length ? '✓ ' : ''}Bars ${a + 1}–${z + 1}${d && d < P.L.length ? `<small>${d}/${P.L.length}</small>` : ''}</button>`; }).join('')}</div>`;
}
function wireParts() { $$('.parts button').forEach(b => b.onclick = () => { const i = +b.dataset.p; if (i < 0) { P.part = null; P.loop = null; P.si = nextStep(P.p); } else { P.part = i; P.loop = partsOf(P.p)[i]; P.si = Math.min(partDone(P.p, P.loop[0]), P.L.length - 1); } const s = P.L[P.si], x = $('.parts').scrollLeft; Object.assign(P, { hands: s.h, mode: s.m, speed: s.s }); intro(); $('.parts').scrollLeft = x; }); const on = $('.parts .on'); if (on && !$('.parts').scrollLeft) $('.parts').scrollLeft = Math.max(0, on.offsetLeft - 60); }
