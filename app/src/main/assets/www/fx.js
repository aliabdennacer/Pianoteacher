/* Motion: everything that moves for feedback or celebration. Settings can switch it off. */
const still = matchMedia('(prefers-reduced-motion:reduce)');
const motion = () => S.set.motion && !still.matches;
const applyMotion = () => document.body.classList.toggle('still', !motion());

/* ---------- Sparks, rings and words on the practice screen ---------- */
const FX = {
  list: [],
  clear() { this.list.length = 0; },
  hit(x, y, c, big) {
    if (!motion()) return; const t = performance.now(); this.list.push({ k: 'ring', x, y, c, t, d: 420, r: big ? 74 : 50 });
    for (let i = 0; i < (big ? 14 : 8) && this.list.length < 160; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2, v = 130 + Math.random() * 210; this.list.push({ k: 'dot', x, y, c, t, d: 480 + Math.random() * 260, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2.5 + Math.random() * 3.5 }); }
  },
  word(x, y, s, c) { if (motion()) this.list.push({ k: 'word', x, y, c, s, t: performance.now(), d: 700 }); },
  wrong() { if (motion()) this.list.push({ k: 'edge', t: performance.now(), d: 420 }); },
  paint(c, now, w, y0) {
    this.list = this.list.filter(f => now - f.t < f.d);
    for (const f of this.list) {
      const p = clamp((now - f.t) / f.d, 0, 1), o = 1 - (1 - p) ** 3, s = (now - f.t) / 1000; c.save();
      if (f.k === 'ring') { c.globalAlpha = (1 - p) * .9; c.strokeStyle = f.c; c.lineWidth = 5 * (1 - p) + 1; c.beginPath(); c.arc(f.x, f.y, 10 + f.r * o, Math.PI, 2 * Math.PI); c.stroke(); }
      else if (f.k === 'dot') { c.globalAlpha = 1 - p * p; c.fillStyle = f.c; c.beginPath(); c.arc(f.x + f.vx * s, f.y + f.vy * s + 420 * s * s, f.r * (1 - p * .6), 0, 7); c.fill(); }
      else if (f.k === 'word') { c.globalAlpha = p < .6 ? 1 : (1 - p) / .4; c.fillStyle = f.c; c.font = `800 ${22 * Math.min(1, .6 + p * 4)}px Gabarito`; c.textAlign = 'center'; c.fillText(f.s, clamp(f.x, 46, w - 46), f.y - 46 - 34 * o); }
      else if (f.k === 'edge') { const g = c.createLinearGradient(0, y0, 0, y0 - 130); g.addColorStop(0, '#e5263c'); g.addColorStop(1, '#e5263c00'); c.globalAlpha = (1 - p) * .55; c.fillStyle = g; c.fillRect(0, y0 - 130, w, 130); }
      c.restore();
    }
  },
  /* Light rising from a key that is held down. */
  beam(c, x, w, y0, col, age) { if (!motion()) return; const h = 60 + 50 * Math.min(1, age / 160), g = c.createLinearGradient(0, y0, 0, y0 - h); g.addColorStop(0, col + '99'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(x, y0 - h, w, h); }
};

/* ---------- Confetti ---------- */
let confT = 0;
function confetti(n = 110) {
  if (!motion()) return; const cv = $('#conf'), g = fit(cv), t0 = performance.now(), id = ++confT, cols = ['#ffb52e', '#4db8e8', '#5ee0a0', '#e5263c', '#7a1029'];
  const ps = [...Array(n)].map((_, i) => ({ x: i % 2 ? g.w * .12 : g.w * .88, y: g.h * .72, vx: (i % 2 ? 1 : -1) * (80 + Math.random() * 520), vy: -(380 + Math.random() * 620), s: 6 + Math.random() * 8, a: Math.random() * 6, va: (Math.random() - .5) * 12, c: cols[i % 5] }));
  const draw = now => { const s = (now - t0) / 1000; g.c.clearRect(0, 0, g.w, g.h); if (s > 2.6 || id !== confT) return; g.c.globalAlpha = clamp(2.6 - s, 0, 1); for (const p of ps) { const drag = (1 - Math.exp(-1.3 * s)) / 1.3; g.c.save(); g.c.translate(p.x + p.vx * drag, p.y + p.vy * drag + 330 * s * s); g.c.rotate(p.a + p.va * s); g.c.scale(1, Math.cos(p.a * 3 + s * 9)); g.c.fillStyle = p.c; g.c.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); g.c.restore(); } requestAnimationFrame(draw); };
  requestAnimationFrame(draw);
}
function chime(i, n) { if (!S.set.chime) return; const m = [72, 76, 79, 84][i]; synthOn(m, 46); setTimeout(() => synthOff(m), n || 260); }

/* ---------- Numbers that count up, stars that land one by one ---------- */
function countUp(el, ms = 700) {
  const m = el && /^([\d.]+)(.*)$/s.exec(el.firstChild ? el.firstChild.nodeValue || '' : ''); if (!m || !motion() || !+m[1]) return; const node = el.firstChild, to = +m[1], dp = (m[1].split('.')[1] || '').length, t0 = performance.now();
  node.nodeValue = (0).toFixed(dp) + m[2]; const f = now => { if (!el.isConnected) return; const p = clamp((now - t0) / ms, 0, 1); node.nodeValue = (to * (1 - (1 - p) ** 3)).toFixed(dp) + m[2]; if (p < 1) requestAnimationFrame(f); else node.nodeValue = m[0]; }; requestAnimationFrame(f);
}
const bigStars = n => `<span class="stars pop" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => `<i class="${i < n ? 'got' : ''}" style="--d:${.45 + i * .22}s">★</i>`).join('')}</span>`;
function celebrate(n, party) {
  countUp($('.res aside .num')); const here = $('.res'); for (let i = 0; i < n; i++) setTimeout(() => here.isConnected && chime(i), motion() ? 480 + i * 220 : i * 140);
  if (party) setTimeout(() => { if (here.isConnected) { confetti(); chime(3, 600); } }, motion() ? 480 + n * 220 : n * 140);
}

/* ---------- The white pill that slides between choices ---------- */
function slide(seg) {
  if (!seg) return; const on = $('.on', seg); if (!on) { seg.classList.remove('sl'); return; }
  const first = !seg.classList.contains('sl'); if (first) seg.classList.add('nt'); seg.style.setProperty('--x', on.offsetLeft + 'px'); seg.style.setProperty('--w', on.offsetWidth + 'px'); seg.classList.add('sl'); if (first) { seg.offsetWidth; seg.classList.remove('nt'); }
}
/* A soft circle where the finger lands on any button. */
addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('.btn,.lesson,.song,.ib,.plan button,.steps button'); if (!b || !motion()) return; const r = b.getBoundingClientRect(), i = document.createElement('i'), d = Math.max(r.width, r.height) * 2; i.className = 'rip'; i.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`; b.append(i); setTimeout(() => i.remove(), 520); }, true);
