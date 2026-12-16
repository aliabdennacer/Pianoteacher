/* Screens: today, course, songs, drills, progress, settings. */
const ic = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
var I = { sheet: ic('<path d="M3 6h18M3 11h18M3 16h18"/><ellipse cx="9" cy="16" rx="3" ry="2.200" fill="currentColor"/><path d="M12 16V5"/>'), notes: ic('<path d="M3 5h18M3 10h18M3 15h18M3 20h18" stroke-width="1.500"/><ellipse cx="11" cy="15" rx="3.200" ry="2.400" fill="currentColor"/><path d="M14 15V4"/>'), pause: ic('<path d="M8 5v14M16 5v14" stroke-width="4"/>'), play: ic('<path d="M8 5l11 7-11 7z" fill="currentColor"/>'), back: ic('<path d="M15 5l-7 7 7 7"/>'), loop: ic('<path d="M4 12V9a3 3 0 013-3h12m-3-3l3 3-3 3M20 12v3a3 3 0 01-3 3H5m3 3l-3-3 3-3"/>'), click: ic('<path d="M8 3h8l3 18H5zM12 16l6-10M7 16h10"/>'), ear: ic('<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 010 6M19.500 6.500a8 8 0 010 11"/>'), again: ic('<path d="M5 12a7 7 0 107-7H7m3-3L7 5l3 3"/>'),
  today: ic('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'), path: ic('<path d="M5 20h5a3 3 0 000-6h-1a3 3 0 010-6h9M16 5l3 3-3 3"/>'), songs: ic('<path d="M9 18V6l11-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>'), drills: ic('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>'), progress: ic('<path d="M5 20V11M12 20V4M19 20v-6"/>'), settings: ic('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>') };
const NAV = [['today', 'Today'], ['path', 'Course'], ['songs', 'Songs'], ['notes', 'Notes'], ['drills', 'Drills'], ['progress', 'Progress'], ['settings', 'Settings']];
const ALL = STAGES.flatMap(s => s.lessons.map(l => Object.assign(l, { stage: s.n })));
const lessonDone = l => l.piece ? pieceDone(PIECES[l.piece]) || !!S.lessons[l.id] : !!S.lessons[l.id];
const nextLesson = () => ALL.find(l => !lessonDone(l));
const stars = id => { const p = PIECES[id], b = best(id), l = ladder(p), n = l.filter((_, i) => b[i] >= PASS).length; return n === l.length ? starsOf(Math.min(...b)) : n ? 1 : 0; };
const starRow = n => `<span class="stars" aria-label="${n} of 3 stars">${'★'.repeat(n)}<span>${'★'.repeat(3 - n)}</span></span>`;
let view = 'today', stopLive = null, D0 = null;
function go(v, arg) {
  const fresh = v !== view || !$('nav');
  closePlayer(); closeReplay(); endDrill(); endChapter(); if (stopLive) { stopLive(); stopLive = null; } hush();
  if (v === 'lesson') return openLesson(ALL.find(l => l.id === arg), 0); view = v;
  $('#app').className = ''; $('#app').innerHTML = `<nav>${NAV.map(([k, t]) => `<button data-v="${k}" class="${k === v ? 'on' : ''}">${I[k]}${t}</button>`).join('')}<div class="midi ${pianoName ? 'on' : ''}"><i></i><span>${pianoName ? 'Piano on' : 'No piano'}</span></div></nav><main class="${fresh ? 'enter' : ''}">${V[v]()}</main>`; if (fresh) $$('.figs .num').forEach(e => countUp(e)); $$('.seg').forEach(slide);
  $$('nav button').forEach(b => b.onclick = () => go(b.dataset.v)); (AFTER[v] || (() => { }))();
  $$('[data-piece]').forEach(b => b.onclick = () => openPlayer(b.dataset.piece, { from: v }));
  $$('[data-lesson]').forEach(b => b.onclick = () => openLesson(ALL.find(l => l.id === b.dataset.lesson), 0));
  $$('[data-drill]').forEach(b => b.onclick = () => openDrill(b.dataset.drill, b.dataset.set, v));
}
document.addEventListener('piano', () => { const m = $('nav .midi'); if (m) { m.className = 'midi ' + (pianoName ? 'on' : ''); $('span', m).textContent = pianoName ? 'Piano on' : 'No piano'; } if (view === 'settings' && $('nav')) go('settings'); if (view === 'today' && $('#conn')) go('today'); });

const V = {
  today() {
    const l = nextLesson(), p = l && l.piece && PIECES[l.piece], m = mins(dayKey()), g = S.set.goal, a = Math.min(1, m / g), st = streak(), it = plan();
    const step = p ? ladder(p)[nextStep(p)].t : '', begun = p && best(p.id).length;
    return `<section class="hero"><div class="top"><div>${l ? `<p>Stage ${l.stage}, ${esc(STAGES[l.stage - 1].title.toLowerCase())}</p><h1>${esc(l.title)}</h1><p>${begun ? 'Next step: ' + esc(step.toLowerCase()) + '.' : esc(l.cards[0][1])}</p>
      <div class="act"><button class="btn big sun" id="cont">${begun ? 'Continue' : 'Start lesson'}</button><button class="btn big line" data-v2="songs">Pick a song</button></div>` : `<h1>You finished the course</h1><p>Keep your pieces alive with the daily refresh, and add new music as MIDI files.</p><div class="act"><button class="btn big sun" data-v2="songs">Open songs</button></div>`}</div>
      <div class="ring"><svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="58" fill="none" stroke="#ffffff2b" stroke-width="12"/><circle cx="66" cy="66" r="58" fill="none" stroke="#ffb52e" stroke-width="12" stroke-linecap="round" stroke-dasharray="${a * 364.4} 400" ${a ? '' : 'opacity="0"'}/></svg><div><span class="num">${m}</span><small>of ${g} min</small></div></div></div>
      <canvas id="live" aria-label="Live keyboard"></canvas></section>
      <div class="page">${pianoName ? '' : `<div class="row" id="conn"><span><b>Connect your Casio</b><small>Plug the USB cable into the piano's small USB port and into the tablet, then switch the piano on. You can also tap the keys on screen.</small></span><button class="btn line" id="scan">Look again</button></div>`}
      <section><h2>Your coach</h2><p class="coach">${esc(coachLine())}</p><div class="plan">${it.map((i, n) => `<button data-n="${n}" class="${i.done ? 'done' : ''}"><small>${i.done ? 'Done' : i.k}</small><h3>${i.done ? '✓ ' : ''}${esc(i.t)}</h3><small>${esc(i.d)}${i.min && !i.done ? `, ${i.min} min` : ''}</small></button>`).join('')}</div></section>
      ${N && N.remind && !S.set.remind && !S.set.asked && S.runs.length ? `<div class="row"><span><b>Shall I remind you every day?</b><small>A notification at ${S.set.remindAt}, only on days you have not practised. You can change the time in Settings.</small></span><div class="acts"><button class="btn line" id="rmn">No thanks</button><button class="btn" id="rmy">Remind me</button></div></div>` : ''}
      <section><h2 style="margin-bottom:14px">${st ? `${st} day${st > 1 ? 's' : ''} in a row` : 'This week'}</h2><div class="week">${[-6, -5, -4, -3, -2, -1, 0].map(n => { const k = dayAdd(n), d = new Date(); d.setDate(d.getDate() + n); return `<div class="${mins(k) ? 'got' : ''} ${n ? '' : 'now'}"><i>${mins(k) || '·'}</i>${d.toLocaleDateString('en', { weekday: 'short' })}</div>`; }).join('')}</div></section></div>`;
  },
  path() {
    const nx = nextLesson();
    return `<div class="page"><div><h1>The course</h1><p class="mute">40 lessons, from your first note to Bach and Mozart. The months assume 20 to 30 minutes a day.</p></div>${STAGES.map(s => { const d = s.lessons.filter(lessonDone).length; return `<section class="stage"><div><span class="num">${s.n}</span><h2>${esc(s.title)}</h2><small>${s.when}</small><p style="margin-top:8px">${esc(s.can)}</p><div class="bar"><i style="width:${100 * d / s.lessons.length}%"></i></div><small>${d} of ${s.lessons.length} lessons</small></div>
      <div class="lessons">${s.lessons.map(l => { const dn = lessonDone(l), n = ALL.indexOf(l) + 1, p = l.piece && PIECES[l.piece], b = p ? ladder(p).filter((_, i) => best(p.id)[i] >= PASS).length : 0; return `<button class="lesson ${dn ? 'done' : l === nx ? 'next' : ''}" data-lesson="${l.id}"><span class="dot">${dn ? '✓' : n}</span><span><b>${esc(l.title)}</b><small>${p ? (b && !dn ? `${b} of ${ladder(p).length} steps` : p.kind === 'song' ? 'Song' : 'Exercise') : 'Drill'}</small></span></button>`; }).join('')}</div></section>`; }).join('')}
      <section class="stage" style="display:block"><h2>After the course: the road to professional</h2><p class="mute" style="max-width:70ch;margin:6px 0 18px">Honest numbers: most professional pianists have 10 or more years of daily practice. From here, a teacher who can watch your hands makes a big difference, and so does a piano with 88 weighted keys and a pedal. Your Casio is fine for the whole course.</p><div class="road">${ROAD.map(([w, t, x]) => `<div><small>${w}</small><h3>${t}</h3><ul>${x.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}</div></section></div>`;
  },
  songs() {
    const F = [['easy', 'First songs'], ['classical', 'Classical'], ['instrumental', 'Instrumental'], ['exercise', 'Exercises'], ['library', `All ${LIB.length} scores`], ['mine', 'My files']], f = V.f || 'easy', l = Object.values(PIECES).filter(p => f === 'mine' ? p.raw && !p.sc : !p.raw && !p.sc && !p.sight && (f === 'exercise' ? p.kind === f : p.kind === 'song' && (p.cat || 'easy') === f)).sort((a, b) => a.level - b.level);
    return `<div class="page"><div class="head"><h1>Songs</h1><button class="btn" id="imp">Add a MIDI file</button><input type="file" id="mf" hidden></div><div class="tabs">${F.map(([k, t]) => `<button data-f="${k}" class="${k === f ? 'on' : ''}">${t}</button>`).join('')}</div>
      ${f === 'library' ? libraryView() : l.length ? `<div class="songs">${l.map(p => `<button class="song" data-piece="${esc(p.id)}"><canvas data-roll="${esc(p.id)}"></canvas><div><b>${esc(p.title)}</b><small>${esc(p.by || 'Exercise')}</small><span class="head"><small>${p.level ? 'Level ' + p.level : p.bpm + ' bpm'}</small>${starRow(stars(p.id))}</span></div></button>`).join('')}</div>` : `<p class="mute" style="max-width:60ch">Any song you find as a piano MIDI file (.mid) can become a lesson here. Copy it to the tablet, tap "Add a MIDI file", and you can slow it down, loop it and practise each hand.</p>`}</div>`;
  },
  drills() {
    const x = [['chord', 'basic', 'Chords: C, F, G and the minors'], ['chord', 'more', 'Chords: with black keys'], ['echo', 'easy', 'Ear: copy three notes'], ['echo', 'hard', 'Ear: copy five notes']];
    return `<div class="page"><div><h1>Drills</h1><p class="mute">Short exercises for your sound, your chords and your ear. Note reading has its own place under Notes.</p></div><section><h2>Soft and loud</h2><p class="mute" style="margin:4px 0 14px">Your Casio senses how fast you press. These five lessons teach you to use it.</p><div class="lessons">${LOUD.map((c, i) => `<button class="lesson ${S.theory[c.id] ? 'done' : c === LOUD.find(x => !S.theory[x.id]) ? 'next' : ''}" data-ch="${c.id}"><span class="dot">${S.theory[c.id] ? '✓' : i + 1}</span><span><b>${c.title}</b><small>${c.sub}</small></span></button>`).join('')}</div></section><section><h2 style="margin-bottom:14px">Chords and ear</h2><div class="lessons">${x.map(([d, s, t]) => { const r = S.drills[d + s]; return `<button class="lesson" data-drill="${d}" data-set="${s}"><span class="dot">${r ? r.b : '·'}</span><span><b>${t}</b><small>${r ? `Best ${r.b} of 20${r.ms && d !== 'echo' ? `, ${(r.ms / 1000).toFixed(1)} s per answer` : ''}` : 'Not tried yet'}</small></span></button>`; }).join('')}</div></section></div>`;
  },
  progress() {
    const tot = Object.values(S.days).reduce((a, d) => a + d.ms, 0) / 60000, ds = [...Array(28)].map((_, i) => dayAdd(i - 27)), mx = Math.max(S.set.goal, ...ds.map(mins)), done = ALL.filter(lessonDone).length, pc = Object.values(PIECES).filter(p => p.kind === 'song' && pieceDone(p)).length;
    const h = k => { const [a, b] = S.hands[k]; return a + b ? Math.round(100 * a / (a + b)) : null; }, rs = S.runs.filter(r => PIECES[r.p]), last = rs.slice(-20), avg = a => a.length ? Math.round(a.reduce((s, r) => s + r.sc, 0) / a.length) : null, a1 = avg(last), a0 = rs.length >= 30 ? avg(rs.slice(0, 20)) : null;
    const weak = Object.entries(S.notes).filter(([, v]) => v[0] + v[1] >= 8).map(([m, v]) => [+m, v[1] / (v[0] + v[1])]).filter(x => x[1] > .1).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return `<div class="page"><h1>Progress</h1><div class="figs"><div><span class="num">${tot >= 120 ? (tot / 60).toFixed(1) : Math.round(tot)}</span>${tot >= 120 ? 'hours' : 'minutes'} played</div><div><span class="num">${streak()}</span>day streak</div><div><span class="num">${done}<small style="font-size:20px"> of 40</small></span>lessons done</div><div><span class="num">${pc}</span>songs learned</div><div><span class="num">${a1 == null ? '–' : a1 + '%'}</span>recent accuracy${a0 != null ? `, ${a0}% at the start` : ''}</div></div>
      <section><h2 style="margin-bottom:12px">Minutes a day, last four weeks</h2><div class="days" role="img" aria-label="Minutes practised per day">${ds.map(k => `<i class="${mins(k) ? '' : 'z'}" style="height:${100 * mins(k) / mx}%"></i>`).join('')}</div><div class="head"><small>${new Date(ds[0] + 'T12:00').toLocaleDateString('en', { day: 'numeric', month: 'short' })}</small><small>Today, ${mins(dayKey())} min</small></div></section>
      <section><h2 style="margin-bottom:6px">Which keys you know</h2><p class="mute" style="margin-bottom:12px">${weak.length ? `Hardest for you: ${weak.map(([m, e]) => `${nameOf(m)}${Math.floor(m / 12) - 1} (${Math.round(e * 100)}% wrong)`).join(', ')}. Green keys are reliable, red ones need work.` : 'Keys turn green as you hit them reliably and red where you often miss.'}</p><canvas class="heat" id="heat"></canvas></section>
      <div class="split"><section><h2 style="margin-bottom:12px">Recent practice</h2>${rs.length ? `<div class="log">${rs.slice(-8).reverse().map(r => `<span>${esc(PIECES[r.p].title)}<small style="display:block">${{ R: 'Right hand', L: 'Left hand', RL: 'Both hands' }[r.h]}, ${r.m === 'wait' ? 'own pace' : 'in time'}${r.tr ? `, speed training to ${Math.round(r.sp * 100)}%` : r.lp ? ', some bars' : ''}</small></span><b>${r.sc}%</b><small>${new Date(r.at).toLocaleDateString('en', { day: 'numeric', month: 'short' })}</small>`).join('')}</div>` : '<p class="mute">Your practice log starts with your first run.</p>'}</section>
      <section><h2 style="margin-bottom:12px">Your hands</h2>${['R', 'L'].map(k => `<p style="margin-top:10px">${k === 'R' ? 'Right' : 'Left'} hand <b style="float:right">${h(k) == null ? 'No notes yet' : h(k) + '% correct'}</b></p><div class="bar" style="margin-top:4px"><i style="width:${h(k) || 0}%;background:${HC[k]}"></i></div>`).join('')}</section></div></div>`;
  },
  settings() {
    const s = S.set, seg = (k, o) => `<div class="seg" data-k="${k}">${o.map(([v, t]) => `<button data-v="${v}" class="${String(s[k]) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div>`, yn = [[true, 'On'], [false, 'Off']], R = (t, d, c) => `<div class="row"><span>${t}${d ? `<small>${d}</small>` : ''}</span>${c}</div>`, lr = S.runs.filter(r => r.lean != null).slice(-5), sug = lr.length > 2 ? Math.round(lr.reduce((a, r) => a + r.lean, 0) / lr.length) + s.offset : null;
    return `<div class="page" style="max-width:900px"><h1>Settings</h1><section>
      ${R('Piano', pianoName ? esc(pianoName) + ' is connected.' : N && !N.midiSupported() ? 'This tablet does not support USB MIDI.' : 'Not connected. Use a USB data cable, not a charge-only one, and switch the piano on.', '<button class="btn line" id="scan">Look again</button>')}
      ${R('Daily goal', '', seg('goal', [[10, '10'], [15, '15'], [20, '20'], [30, '30'], [45, '45 min']]))}${N && N.remind ? R('Daily reminder', 'Only on days you have not practised yet. The streak widget is in your tablet\'s widget list.', `<input type="time" id="rt" value="${s.remindAt}" aria-label="Reminder time"><div class="seg" id="rm"><button data-o="1" class="${s.remind ? 'on' : ''}">On</button><button data-o="0" class="${s.remind ? '' : 'on'}">Off</button></div>`) : ''}${R('Note names', '', seg('names', [['abc', 'C D E'], ['do', 'Do Ré Mi']]))}
      ${R('Examples play from', 'Through the piano you hear its real sound.', seg('sound', [['auto', 'Piano'], ['tablet', 'Tablet']]))}${R('Finger numbers on notes', '', seg('fingers', yn))}${R('Note names on keys', 'Turn this off once you know them.', seg('letters', yn))}${R('Sheet music while playing', '', seg('sheet', yn))}${R('Play the other hand for me', 'When you practise one hand alone.', seg('other', yn))}
      ${R('Pause when I stop', 'In time mode, after five missed notes in a row.', seg('autopause', yn))}${R('Animations', '', seg('motion', yn))}${R('Star sounds', '', seg('chime', yn))}
      ${R('Timing adjustment', `If you are told "late" when you feel right on the click, raise this.${sug != null && Math.abs(sug - s.offset) > 15 ? ` Your last runs suggest ${clamp(Math.round(sug / 10) * 10, -200, 200)} ms.` : ''}`, `<div class="seg"><button id="om" aria-label="Less">−</button><span class="spd" style="min-width:74px">${s.offset} ms</span><button id="op" aria-label="More">+</button></div>`)}
      ${R('Backup', 'Save your progress as a file, or bring it back on another tablet.', '<div class="acts"><button class="btn line" id="ex">Save</button><button class="btn line" id="im">Restore</button></div><input type="file" id="bf" hidden>')}</section></div>`;
  }
};
/* Android asks for permission the first time; appNotify brings the answer. */
function setReminder(on) { const [h, m] = S.set.remindAt.split(':').map(Number); S.set.remind = on; S.set.asked = true; saveNow(); N.remind(on, h, m); if ($('nav')) go(view); if (on) toast(`I'll remind you at ${S.set.remindAt}.`); }
window.appNotify = ok => { if (!ok) { S.set.remind = false; saveNow(); if ($('nav')) go(view); toast('Notifications are blocked. Allow them for Piano Teacher in the tablet settings.'); } };
const AFTER = {
  drills() { $$('[data-ch]').forEach(b => b.onclick = () => openChapter(b.dataset.ch, 'drills')); },
  today() { stopLive = liveKeys($('#live'), 36, 96, null, !AFTER.waved); AFTER.waved = 1; if ($('main.enter')) countUp($('.ring .num')); if ($('#cont')) $('#cont').onclick = () => openLesson(nextLesson()); $$('[data-v2]').forEach(b => b.onclick = () => go(b.dataset.v2)); scanBtn(); $$('.plan button').forEach(b => b.onclick = () => openItem(plan()[b.dataset.n])); if ($('#rmy')) { $('#rmy').onclick = () => setReminder(true); $('#rmn').onclick = () => { S.set.asked = true; save(); go('today'); }; } },
  songs() {
    $$('[data-f]').forEach(b => b.onclick = () => { V.f = b.dataset.f; go('songs'); });
    if (V.f === 'library') libraryWire();
    $$('[data-roll]').forEach(cv => { const { c, w, h } = fit(cv), b = buildPiece(PIECES[cv.dataset.roll]), ns = b.notes.filter(n => n.t < 32), lo = Math.min(...ns.map(n => n.midi)) - 2, hi = Math.max(...ns.map(n => n.midi)) + 2, e = Math.max(...ns.map(n => n.t + n.dur)); for (const n of ns) { c.fillStyle = HC[n.hand]; c.beginPath(); c.roundRect(8 + n.t / e * (w - 16), 6 + (h - 16) * (1 - (n.midi - lo) / (hi - lo)), Math.max(3, n.dur / e * (w - 16) - 2), 5, 2); c.fill(); } });
    $('#imp').onclick = () => $('#mf').click(); $('#mf').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const p = parseMidi(await f.arrayBuffer(), f.name); p.id = 'm' + Date.now(); S.songs.push(p); PIECES[p.id] = Object.assign({}, p); saveNow(); V.f = 'mine'; go('songs'); toast(p.title + ' added.'); } catch (x) { toast(x instanceof RangeError || x instanceof TypeError ? 'That file could not be read.' : x.message); } };
  },
  progress() { const { c, w, h } = fit($('#heat')), K = keyMap(36, 96, w); drawKeys(c, K, 5, h - 5, { label: m => m % 12 === 0 ? nameOf(m) + (m / 12 - 1) : '', color: m => { const v = S.notes[m]; if (!v || v[0] + v[1] < 3) return null; const e = v[1] / (v[0] + v[1]); return { c: e < .06 ? '#7fd3a8' : e < .15 ? '#cfe8a6' : e < .3 ? '#ffd27a' : '#f08a94' }; } }); },
  settings() {
    scanBtn(); $$('.seg[data-k] button').forEach(b => b.onclick = () => { const k = b.parentNode.dataset.k, v = b.dataset.v; S.set[k] = v === 'true' ? true : v === 'false' ? false : isNaN(v) ? v : +v; save(); applyMotion(); $$('button', b.parentNode).forEach(x => x.classList.toggle('on', x === b)); slide(b.parentNode); });
    const keep = () => { save(); const y = $('main').scrollTop; go('settings'); $('main').scrollTop = y; };
    if ($('#rm')) { $$('#rm button').forEach(b => b.onclick = () => setReminder(b.dataset.o === '1')); $('#rt').onchange = e => { if (!e.target.value) return; S.set.remindAt = e.target.value; S.set.remind ? setReminder(true) : save(); }; }
    $('#om').onclick = () => { S.set.offset = clamp(S.set.offset - 10, -200, 200); keep(); }; $('#op').onclick = () => { S.set.offset = clamp(S.set.offset + 10, -200, 200); keep(); };
    $('#ex').onclick = () => { saveNow(); N ? N.export('piano-teacher-' + dayKey() + '.json', JSON.stringify(S)) : toast('Backups are saved from the Android app.'); }; $('#im').onclick = () => $('#bf').click();
    $('#bf').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { if (!adopt(JSON.parse(await f.text()))) throw 0; saveNow(); go('progress'); toast('Progress restored.'); } catch (x) { toast('That is not a Piano Teacher backup.'); } };
  }
};
function scanBtn() { if ($('#scan')) $('#scan').onclick = () => { if (N) N.rescan(); toast(pianoName ? pianoName + ' is connected.' : 'Looking for the piano.'); }; }

/* ---------- Lessons ---------- */
function openLesson(l, i) {
  if (!l) return go('path'); if (stopLive) stopLive(); closePlayer(); endDrill();
  const p = l.piece && PIECES[l.piece]; if (i == null) { if (p && best(p.id).length) return openPlayer(p.id, { from: 'path', lesson: l.id }); i = 0; }
  const start = () => l.piece ? openPlayer(l.piece, { from: 'path', lesson: l.id }) : openDrill(l.drill, l.set, 'path', l.id);
  if (i >= l.cards.length) return start(); const [t, d, ks] = l.cards[i], mark = {}; (ks || []).forEach(k => mark[k] = '#ffb52e'); const lst = i === l.cards.length - 1;
  view = 'lesson'; $('#app').className = 'full'; $('#app').innerHTML = `<main><div class="card"><div class="head"><button class="btn line" id="bk">${I.back}Course</button><small>${esc(l.title)}</small></div><div class="mid"><h1>${esc(t)}</h1><p>${esc(d)}</p></div><div class="acts">${i ? '<button class="btn big line" id="pv">Back</button>' : ''}<button class="btn big" id="nx">${lst ? (l.piece ? 'Let me play' : 'Start the drill') : 'Next'}</button></div><canvas id="live"></canvas></div></main>`;
  $('#bk').onclick = () => go('path'); $('#nx').onclick = () => lst ? start() : openLesson(l, i + 1); if (i) $('#pv').onclick = () => openLesson(l, i - 1); stopLive = liveKeys($('#live'), 36, 96, () => mark);
}

/* ---------- Drills ---------- */
const WHITE = (a, b) => { const r = []; for (let m = a; m <= b; m++) if (!isBlack(m)) r.push(m); return r; };
const READ = { treble5: WHITE(60, 67), bass5: WHITE(48, 55), both5: [...WHITE(48, 55), ...WHITE(60, 67)], treble: WHITE(60, 81), bass: WHITE(40, 59) };
const CH = { basic: ['C', 'F', 'G', 'Am', 'Dm', 'Em'], more: ['D', 'E', 'A', 'Bb', 'Cm', 'Gm', 'C', 'F', 'G', 'Am'] };
const chordPcs = n => { const r = PC[n[0]] + (n[1] === 'b' ? -1 : 0), min = n.endsWith('m'); return [r, r + (min ? 3 : 4), r + 7].map(x => (x + 12) % 12); };
function openDrill(type, set, from, lesson) {
  closePlayer(); endDrill(); if (stopLive) { stopLive(); stopLive = null; } audio();
  const d = D0 = { type, set, from, lesson, i: 0, ok: 0, ms: [], slip: false, last: null, timers: [] };
  $('#app').className = 'full'; $('#app').innerHTML = `<div class="drill"><header><button class="ib" id="bk" aria-label="Back">${I.back}</button><div class="bar" style="flex:1;margin:0"><i id="pb" style="width:0"></i></div><b id="sc">0</b></header><div class="q"></div><canvas id="live"></canvas></div>`;
  $('#bk').onclick = () => go(from); const lo = set === 'treble5' || type === 'echo' ? 55 : 36, hi = set === 'treble5' || type === 'echo' ? 79 : set === 'focus' ? 96 : 84; stopLive = liveKeys($('#live'), set === 'treble' ? 55 : lo, hi, () => d.hint || {}); d.ear = (on, m, v, t) => on && D0 === d && answer(m, t); ears.add(d.ear); ask();
}
function endDrill() { if (D0) { ears.delete(D0.ear); D0.timers.forEach(clearTimeout); D0 = null; } }
const later = (f, ms) => { const d = D0; d.timers.push(setTimeout(() => D0 === d && f(), ms)); };
function ask() {
  const d = D0; if (d.i >= 20) return drillEnd(); d.slip = false; d.hint = null; d.lock = false; $('#pb').style.width = d.i * 5 + '%'; $('#sc').textContent = d.ok + ' right'; const q = $('.q');
  if (d.type === 'read') {
    const pool = READ[d.set].filter(m => m !== d.last), w = pool.map(m => { const r = S.read[m]; return r ? 1 + 4 * r[1] / (r[0] + r[1]) + Math.min(2, r[2] / 2500) : 2.5; }); let x = Math.random() * w.reduce((a, b) => a + b, 0), k = 0; while (k < pool.length - 1 && (x -= w[k]) > 0) k++;
    d.last = d.want = pool[k]; q.innerHTML = '<div id="nt"></div><div class="flash">Play this note</div>'; drawNote($('#nt'), d.want);
  } else if (d.type === 'chord') { const pool = CH[d.set].filter(x => x !== d.last); d.last = pool[Math.random() * pool.length | 0]; d.pcs = chordPcs(d.last); d.got = new Set(); q.innerHTML = `<span class="num">${S.set.names === 'do' ? DO[(d.pcs[0])].replace('La#', 'Si♭') + (d.last.endsWith('m') ? ' min' : '') : d.last.replace('b', '♭')}</span><div class="flash">${d.last.endsWith('m') ? 'Minor' : 'Major'}. Three notes, together or one by one, in any octave</div>`; }
  else { const n = d.set === 'easy' ? 3 : 5, pool = d.set === 'easy' ? WHITE(60, 67) : WHITE(60, 72); d.seq = [pool[Math.random() * pool.length | 0]]; while (d.seq.length < n) { const j = clamp(pool.indexOf(d.seq[d.seq.length - 1]) + [-2, -1, 1, 2][Math.random() * 4 | 0], 0, pool.length - 1); if (pool[j] !== d.seq[d.seq.length - 1]) d.seq.push(pool[j]); } d.at = 0; q.innerHTML = `<span class="num" id="dots"></span><div class="flash">Listen. It starts on ${nameOf(d.seq[0])}</div><button class="btn line" id="rp">Hear it again</button>`; $('#rp').onclick = () => { if (!d.lock) { d.at = 0; sing(); } }; sing(); }
  d.t0 = performance.now();
}
function dots() { $('#dots').textContent = D0.seq.map((_, i) => i < D0.at ? '●' : '○').join(' '); }
function sing() { const d = D0; d.lock = true; dots(); d.seq.forEach((m, i) => { later(() => soundOn(m, 72), 350 + i * 620); later(() => soundOff(m), 350 + i * 620 + 540); }); later(() => { d.lock = false; d.t0 = performance.now(); $('.flash').textContent = `Your turn. Start on ${nameOf(d.seq[0])}`; }, 300 + d.seq.length * 620); }
function flash(t, c) { const f = $('.flash'); f.textContent = t; f.className = 'flash'; f.offsetWidth; f.className = 'flash ' + c; }
function right(t) { const d = D0; d.lock = true; if (!d.slip) { d.ok++; d.ms.push(t - d.t0); } d.i++; later(ask, d.type === 'read' ? 320 : 750); }
function answer(m, t) {
  const d = D0; if (d.lock) return;
  if (d.type === 'read') { const r = S.read[d.want] || (S.read[d.want] = [0, 0, 0]); if (m === d.want) { if (!d.slip) { r[0]++; r[2] = r[2] ? r[2] * .7 + (t - d.t0) * .3 : t - d.t0; } flash(`Yes, ${nameOf(m)}`, 'ok'); right(t); } else { if (!d.slip) r[1]++; d.slip = true; d.hint = { [d.want]: '#ffb52e' }; flash(`That was ${nameOf(m)}. This note is ${nameOf(d.want)}, ${rel(m, d.want)}.`, 'bad'); } save(); }
  else if (d.type === 'chord') { const pc = m % 12; if (d.pcs.includes(pc)) { d.got.add(pc); if (d.got.size === 3) { flash(`Yes: ${d.pcs.map(p => nameOf(p)).join(', ')}`, 'ok'); right(t); } } else { d.slip = true; d.hint = Object.fromEntries(d.pcs.map((p, i) => [60 + d.pcs[0] + ((p - d.pcs[0] + 12) % 12), '#ffb52e'])); flash(`${nameOf(m)} is not in it. You need ${d.pcs.map(p => nameOf(p)).join(', ')}.`, 'bad'); } }
  else if (m === d.seq[d.at]) { d.at++; dots(); if (d.at === d.seq.length) { flash('Exactly right', 'ok'); right(t); } } else { d.slip = true; flash(`Not quite: note ${d.at + 1} is ${m < d.seq[d.at] ? 'higher' : 'lower'} than that. Listen again.`, 'bad'); d.at = 0; d.lock = true; later(sing, 1100); }
}
const drawNote = (el, m) => figure(el, { clef: m >= 60 ? 'treble' : 'bass', notes: [m], scale: 2.2 });
function drillEnd() {
  const { type, set, from, lesson, ok, ms } = D0, a = ms.length ? ms.reduce((x, y) => x + y, 0) / ms.length : 0, k = type + set, o = S.drills[k], pass = ok >= 17;
  S.drills[k] = { b: Math.max(ok, o ? o.b : 0), ms: ok >= (o ? o.b : 0) ? Math.round(a) : o.ms, n: (o ? o.n : 0) + 1 }; if (lesson && pass) S.lessons[lesson] = S.lessons[lesson] || dayKey(); if (lesson) markPlan(lesson); markPlan(type); saveNow(); endDrill(); if (stopLive) { stopLive(); stopLive = null; }
  const hard = type === 'read' && READ[set] ? READ[set].filter(m => S.read[m] && S.read[m][1]).sort((x, y) => S.read[y][1] / (S.read[y][0] + S.read[y][1]) - S.read[x][1] / (S.read[x][0] + S.read[x][1])).slice(0, 2) : [];
  $('#app').innerHTML = `<main><div class="res"><aside><span class="num">${ok}</span><p>of 20 right first time</p>${bigStars(starsOf(ok * 5))}</aside><section><h1>${pass ? 'Passed' : 'Once more'}</h1><div class="fix">${type !== 'echo' && a ? `<div><p><b>${(a / 1000).toFixed(1)} seconds per answer</b>${type === 'read' ? (a > 2500 ? 'Below 2 seconds, reading starts to feel natural.' : 'That is quick enough to start reading real music.') : 'Speed comes by itself with repetition.'}</p></div>` : ''}${hard.length ? `<div><p><b>Watch out for ${hard.map(m => nameOf(m)).join(' and ')}</b>The drill will show ${hard.length > 1 ? 'these' : 'this one'} more often.</p></div>` : ''}${lesson && !pass ? '<div><p><b>17 right answers complete this lesson</b>Take a short break and try again.</p></div>' : ''}</div><div class="acts"><button class="btn big" id="ag">${pass && lesson ? 'Continue' : 'Try again'}</button><button class="btn big line" id="ex">Finish</button></div></section></div></main>`;
  celebrate(starsOf(ok * 5), pass && (!o || o.b < 17)); $('#ag').onclick = () => pass && lesson ? go('today') : openDrill(type, set, from, lesson); $('#ex').onclick = () => go(from);
}

/* ---------- Called by Android ---------- */
window.appBack = () => { if (P) { if (P.run && !P.run.paused) pause(); else if (P.run) intro(); else leave(); return true; } if (X) { const b = X.back; closeReplay(); b(); return true; } if (C0) { go(C0.from); return true; } if (D0) { go(D0.from); return true; } if (view !== 'today' || !$('nav')) { go(view === 'lesson' ? 'path' : view === 'result' ? 'songs' : $('nav') || !V[view] ? 'today' : view); return true; } return false; };
window.appPause = () => { if (P && P.run) pause(); if (X && X.play) $('#pp').click(); hush(); saveNow(); };
window.appSaved = ok => toast(ok ? 'Backup saved.' : 'The backup was not saved.');
addEventListener('resize', () => { if (view === 'progress' && $('#heat')) AFTER.progress(); });
