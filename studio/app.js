/* JUZ40 Studio — интерфейс */
(async () => {
const $ = s => document.querySelector(s);
const cv = $('#cv'), cx = cv.getContext('2d');
const PREVIEW = .5;                                       // алдын ала көру сапасы
const st = { scene: null, vals: {}, photos: {}, playing: false, t: 0, startAt: 0, muted: false, audio: null, audioKey: '', custom: null, style: null, busy: false };
const A = { photo: null };

await Promise.all([J.loadFonts(), J.loadLogos()]);

/* ---------- сахналар тізімі ---------- */
const rail = $('#rail');
SCENES.forEach(s => { const b = document.createElement('button'); b.className = 'scene'; b.dataset.id = s.id; b.innerHTML = `<span class="ic">${s.icon}</span><span><div class="tt">${s.title}</div><div class="ds">${s.desc}</div></span>`; b.onclick = () => select(s.id); rail.appendChild(b); });
Object.entries(MUSIC_STYLES).forEach(([k, v]) => $('#mStyle').add(new Option(v, k)));
$('#mStyle').add(new Option('Өз музыкам', 'custom')); $('#mStyle').add(new Option('Дыбыссыз', 'none'));

function load(id) { try { return JSON.parse(localStorage.getItem('studio:' + id) || 'null'); } catch (e) { return null; } }
function save() { localStorage.setItem('studio:' + st.scene.id, JSON.stringify({ v: st.vals, style: st.style })); }

function select(id) {
  const s = SCENES.find(x => x.id === id) || SCENES[0]; st.scene = s; localStorage.setItem('studio:last', s.id);
  document.querySelectorAll('.scene').forEach(b => b.classList.toggle('on', b.dataset.id === s.id));
  $('#sTitle').textContent = s.icon + ' ' + s.title; $('#sDesc').textContent = s.desc;
  const saved = load(s.id) || {}; st.vals = Object.fromEntries(s.fields.map(f => [f.k, saved.v && f.k in saved.v ? saved.v[f.k] : f.d]));
  st.style = saved.style || s.music; if (st.style === 'custom' && !st.custom) st.style = s.music; $('#mStyle').value = st.style;
  // өрістер
  const box = $('#fields'); box.innerHTML = '';
  s.fields.forEach(f => {
    const w = document.createElement('div'); w.className = 'f' + (f.half ? ' half' : '') + (f.third ? ' third' : '') + (f.two ? ' two' : '') + (f.mini ? ' mini' : '');
    const l = document.createElement('label'); l.textContent = f.l; w.appendChild(l);
    let inp; if (f.t === 'sel') { inp = document.createElement('select'); f.o.forEach(o => inp.add(new Option(o, o))); }
    else if (f.t === 'area') { inp = document.createElement('textarea'); }
    else { inp = document.createElement('input'); inp.type = 'text'; if (f.t === 'num') inp.inputMode = 'decimal'; }
    inp.value = st.vals[f.k] ?? ''; inp.oninput = () => { st.vals[f.k] = inp.value; save(); dirtyAudio(); if (!st.playing) draw(); };
    w.appendChild(inp); box.appendChild(w);
  });
  // фото ұяшықтары
  const slots = s.photos || (s.photo ? [['photo', s.photoOptional ? 'Оқушы фотосы (міндетті емес)' : 'Оқушы фотосы']] : []);
  $('#photoSec').classList.toggle('hidden', !slots.length); const pb = $('#photos'); pb.innerHTML = '';
  slots.forEach(([k, label]) => {
    const r = document.createElement('div'); r.className = 'ph';
    r.innerHTML = `<div class="th"></div><div class="nm"><div>${label}</div><small>жоқ — инициалдар көрсетіледі</small></div><button class="btn up" title="Фото жүктеу">📷</button><button class="btn cut" title="Фонды жою">✂️</button><button class="btn del" title="Алып тастау">✕</button><input type="file" accept="image/*" hidden>`;
    const fi = r.querySelector('input'); r.querySelector('.up').onclick = () => fi.click();
    fi.onchange = async () => { if (fi.files[0]) await setPhoto(k, fi.files[0]); fi.value = ''; };
    r.querySelector('.cut').onclick = () => cutSlot(k);
    r.querySelector('.del').onclick = () => { delete st.photos[k]; refreshPhotos(); draw(); };
    r.dataset.k = k; pb.appendChild(r);
  });
  refreshPhotos();
  // экспорт
  $('#still').classList.toggle('hidden', !s.still); if (s.still) $('#still').textContent = '🖼 ' + s.still.label;
  // топпен
  $('#batchSec').classList.toggle('hidden', !s.batch);
  if (s.batch) $('#bCols').innerHTML = 'Бағандар реті: ' + s.batch.map((k, i) => `<code>${i + 1}. ${s.fields.find(f => f.k === k).l}</code>`).join(' ') + '<br>Қалғандары жоғарыдағы өрістерден алынады. Тақырып жолы болса — өзі өткізіп жібереді.';
  cv.width = s.w * PREVIEW; cv.height = s.h * PREVIEW; cv.style.aspectRatio = s.w + '/' + s.h;
  $('#seek').max = s.dur; st.t = Math.min(st.t, s.dur); if (st.t === 0) st.t = s.dur * .55;
  pause(); dirtyAudio(); draw();
}
function slotKeys() { const s = st.scene; return s.photos ? s.photos.map(x => x[0]) : s.photo ? ['photo'] : []; }
function refreshPhotos() {
  document.querySelectorAll('#photos .ph').forEach(r => { const p = st.photos[r.dataset.k]; const th = r.querySelector('.th'); th.classList.toggle('has', !!p); th.style.backgroundImage = p ? `url(${p.thumb}),repeating-conic-gradient(#2a2340 0 25%,#1c1630 0 50%)` : '';
    r.querySelector('small').textContent = p ? (p.cut ? 'фоны жойылған ✓' : 'түпнұсқа фото') : 'жоқ — инициалдар көрсетіледі'; r.querySelector('.cut').disabled = !p || p.cut; r.querySelector('.del').disabled = !p; });
}
const thumb = c => { const t = document.createElement('canvas'); const s = 120 / Math.max(c.width, c.height); t.width = c.width * s; t.height = c.height * s; t.getContext('2d').drawImage(c, 0, 0, t.width, t.height); return t.toDataURL(); };
async function setPhoto(k, file) {
  try { const p = await Media.loadPhoto(file); p.thumb = thumb(p.img); st.photos[k] = p; refreshPhotos(); draw(); $('#phMsg').textContent = p.cut ? 'Мөлдір PNG — фон жоқ ✓' : 'Фонды жою үшін ✂️ басыңыз (компьютерде өңделеді).'; }
  catch (e) { $('#phMsg').textContent = 'Фото ашылмады: ' + e.message; }
}
async function cutSlot(k) {
  const p = st.photos[k]; if (!p || p.cut) return; const msg = $('#phMsg');
  try { const q = await Media.cutPhoto(p, s => msg.textContent = s); q.thumb = thumb(q.img); st.photos[k] = q; msg.textContent = 'Фон жойылды ✓'; refreshPhotos(); draw(); }
  catch (e) { msg.textContent = 'Фон жойылмады: ' + e.message; }
}

/* ---------- салу ---------- */
function assets() { const a = {}; slotKeys().forEach(k => a[k] = st.photos[k] || null); return a; }
function drawAt(ctx, t, vals = st.vals, A2 = assets(), scale = 1) {
  ctx.setTransform(scale, 0, 0, scale, 0, 0); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
  ctx.save(); try { st.scene.render(ctx, Math.min(t, st.scene.dur - 1e-3), { ...vals }, A2); } catch (e) { console.error(e); } ctx.restore();
}
function draw() { drawAt(cx, st.t, st.vals, assets(), PREVIEW); $('#seek').value = st.t; $('#time').textContent = st.t.toFixed(1) + ' / ' + st.scene.dur.toFixed(1); }

/* ---------- музыка ---------- */
let actx = null, src = null, audioTimer = null, audioJob = 0;
function cuesFor(vals) { return st.scene.cues ? st.scene.cues(vals) : []; }
function dirtyAudio() { clearTimeout(audioTimer); audioTimer = setTimeout(buildAudio, 500); }
async function audioFor(vals, style = st.style) {
  const s = st.scene; if (style === 'none') return null;
  if (style === 'custom') { if (!st.custom) return null; return Music.fitBuffer(st.custom, s.dur); }
  return Music.render({ dur: s.dur, style, cues: cuesFor(vals), seed: J.hash(s.id) % 7 });
}
async function buildAudio() {
  const key = st.scene.id + '|' + st.style + '|' + JSON.stringify(cuesFor(st.vals)) + (st.custom ? st.custom.length : ''); if (key === st.audioKey && st.audio !== undefined) return;
  const job = ++audioJob; try { const b = await audioFor(st.vals); if (job !== audioJob) return; st.audio = b; st.audioKey = key; if (st.playing) { stopSrc(); startSrc(); } $('#mMsg').textContent = b ? (st.style === 'custom' ? 'Өз музыкаң қосылды ✓' : 'Музыка сахнаның әр сәтіне қарай өзі жазылады — авторлық құқықсыз.') : 'Дыбыссыз.'; }
  catch (e) { $('#mMsg').textContent = 'Музыка жасалмады: ' + e.message; }
}
function stopSrc() { if (src) { try { src.stop(); } catch (e) { } src = null; } }
function startSrc() { if (!st.audio || st.muted) return; actx = actx || new AudioContext(); src = actx.createBufferSource(); src.buffer = st.audio; src.connect(actx.destination); src.start(0, Math.min(st.t, st.audio.duration - .01)); }
$('#mStyle').onchange = () => { const v = $('#mStyle').value; if (v === 'custom' && !st.custom) { $('#mFile').click(); return; } st.style = v; save(); dirtyAudio(); };
$('#mUp').onclick = () => $('#mFile').click();
$('#mFile').onchange = async () => { const f = $('#mFile').files[0]; if (!f) return; try { actx = actx || new AudioContext(); st.custom = await actx.decodeAudioData(await f.arrayBuffer()); st.style = 'custom'; $('#mStyle').value = 'custom'; save(); dirtyAudio(); $('#mMsg').textContent = f.name; } catch (e) { $('#mMsg').textContent = 'Музыка ашылмады.'; } $('#mFile').value = ''; };
$('#mute').onclick = () => { st.muted = !st.muted; $('#mute').textContent = st.muted ? '🔇' : '🔊'; if (st.playing) { stopSrc(); startSrc(); } };

/* ---------- ойнату ---------- */
let raf = 0, t0 = 0;
function play() { if (st.t >= st.scene.dur - .05) st.t = 0; st.playing = true; $('#play').textContent = '❚❚'; t0 = performance.now() / 1000 - st.t; stopSrc(); if (actx && actx.state === 'suspended') actx.resume(); startSrc(); loop(); }
function pause() { st.playing = false; $('#play').textContent = '▶'; cancelAnimationFrame(raf); stopSrc(); }
function loop() { st.t = performance.now() / 1000 - t0; if (st.t >= st.scene.dur) { st.t = st.scene.dur; draw(); pause(); return; } draw(); raf = requestAnimationFrame(loop); }
$('#play').onclick = () => st.playing ? pause() : play();
$('#seek').oninput = () => { st.t = +$('#seek').value; if (st.playing) { t0 = performance.now() / 1000 - st.t; stopSrc(); startSrc(); } else draw(); };
document.addEventListener('keydown', e => { if (e.code === 'Space' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('#play').click(); } });

/* ---------- фотоны сүйреп әкелу ---------- */
const view = $('#view');
['dragenter', 'dragover'].forEach(ev => view.addEventListener(ev, e => { e.preventDefault(); view.classList.add('dragging'); }));
['dragleave', 'drop'].forEach(ev => view.addEventListener(ev, e => { e.preventDefault(); view.classList.remove('dragging'); }));
view.addEventListener('drop', e => { const f = [...e.dataTransfer.files].find(f => f.type.startsWith('image/')); const k = slotKeys()[0]; if (f && k) setPhoto(k, f); });

/* ---------- экспорт ---------- */
const safe = s => String(s || 'juz40').replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 60) || 'juz40';
function fileName(vals, ext) { const n = vals.name || vals.n1 || st.scene.title; return safe(`${st.scene.title} — ${n}`) + '.' + ext; }
async function renderVideo(vals, A2, onP, signal) {
  const s = st.scene; const audio = await audioFor(vals);
  return Media.exportMP4({ w: s.w, h: s.h, dur: s.dur, fps: 30, audio, signal, progress: onP, draw: (ctx, t) => drawAt(ctx, t, vals, A2, 1) });
}
let abortC = null;
$('#exp').onclick = async () => {
  if (st.busy) { abortC && abortC.abort(); return; }
  pause(); st.busy = true; abortC = new AbortController(); const btn = $('#exp'), pr = $('#eProg'), msg = $('#eMsg'); btn.textContent = '■ Тоқтату'; pr.classList.add('on'); msg.textContent = 'Кадрлар салынуда…';
  try { const t1 = performance.now(); const blob = await renderVideo(st.vals, assets(), p => { pr.firstElementChild.style.width = (p * 100).toFixed(1) + '%'; msg.textContent = `Кадрлар: ${Math.round(p * 100)}%`; }, abortC.signal);
    Media.download(blob, fileName(st.vals, 'mp4')); msg.textContent = `Дайын ✓ ${(blob.size / 1048576).toFixed(1)} МБ · ${((performance.now() - t1) / 1000).toFixed(0)} сек`; }
  catch (e) { msg.textContent = e.message; }
  st.busy = false; btn.textContent = '⬇ MP4 бейне жүктеу'; setTimeout(() => pr.classList.remove('on'), 1500);
};
function pngAt(t, crop, scale = 1) {
  const s = st.scene; const c = document.createElement('canvas'); c.width = s.w; c.height = s.h; drawAt(c.getContext('2d'), t, st.vals, assets(), 1);
  if (!crop) return new Promise(r => c.toBlob(r, 'image/png'));
  const o = document.createElement('canvas'); o.width = Math.round(crop.w * scale); o.height = Math.round(crop.h * scale); o.getContext('2d').drawImage(c, crop.x, crop.y, crop.w, crop.h, 0, 0, o.width, o.height); return new Promise(r => o.toBlob(r, 'image/png'));
}
$('#png').onclick = async () => Media.download(await pngAt(st.t), fileName(st.vals, 'png'));
$('#still').onclick = async () => { const s = st.scene.still; const old = st.t; st.t = s.t; Media.download(await pngAt(Math.min(s.t, st.scene.dur - .01), s.crop, 1), fileName(st.vals, 'png')); st.t = old; };

/* ---------- топпен (батч) ---------- */
const bPhotos = new Map();
function parseRows(text) {
  const lines = text.replace(/\r/g, '').split('\n').filter(l => l.trim()); const sep = lines.some(l => l.includes('\t')) ? '\t' : (lines.some(l => l.includes(';')) ? ';' : ',');
  let rows = lines.map(l => l.split(sep).map(x => x.trim()));
  const s = st.scene; const first = rows[0] || []; const labels = s.batch.map(k => J.norm(s.fields.find(f => f.k === k).l));
  if (first.length && (J.norm(first[0]).includes('аты') || labels.includes(J.norm(first[0])) || /^(№|#|n)$/i.test(first[0]))) rows = rows.slice(1);
  // № бағаны болса алып тастаймыз
  if (rows.length && rows.every(r => /^\d+$/.test(r[0])) && rows.every(r => r.length > s.batch.length)) rows = rows.map(r => r.slice(1));
  return rows.filter(r => r[0]).map(r => { const v = { ...st.vals }; s.batch.forEach((k, i) => { if (r[i] !== undefined && r[i] !== '') v[k] = r[i]; }); return v; });
}
function matchPhoto(name) { const n = J.norm(name); if (!n) return null; const parts = n.split(' '); let best = null, bs = 0;
  for (const [fn, file] of bPhotos) { const f = J.norm(fn.replace(/\.[^.]+$/, '')); let sc = 0; if (f === n) sc = 10; else { for (const p of parts) if (p.length > 1 && f.includes(p)) sc += 2; } if (sc > bs) { bs = sc; best = file; } }
  return bs >= 2 ? best : null; }
function bInfo() { const rows = parseRows($('#bData').value); const withPh = rows.filter(r => matchPhoto(r.name)).length; $('#bInfo').textContent = rows.length ? `${rows.length} оқушы табылды` + (bPhotos.size ? ` · фотосы барлары: ${withPh}` : '') : ''; }
$('#bData').oninput = bInfo;
$('#bSample').onclick = () => { const s = st.scene; const head = s.batch.map(k => s.fields.find(f => f.k === k).l).join('\t'); const row = s.batch.map(k => st.vals[k] ?? '').join('\t'); $('#bData').value = head + '\n' + row + '\n'; bInfo(); };
$('#bPh').onclick = () => $('#bFiles').click();
$('#bFiles').onchange = () => { for (const f of $('#bFiles').files) bPhotos.set(f.name, f); $('#bFiles').value = ''; bInfo(); };
$('#bGo').onclick = async () => {
  if (st.busy) { abortC && abortC.abort(); return; }
  const rows = parseRows($('#bData').value); if (!rows.length) { $('#bMsg').textContent = 'Алдымен кестені қойыңыз.'; return; }
  pause(); st.busy = true; abortC = new AbortController(); const btn = $('#bGo'), pr = $('#bProg'), msg = $('#bMsg'); btn.textContent = '■ Тоқтату'; pr.classList.add('on');
  const out = [], fails = []; const cut = $('#bCut').checked; const key = slotKeys()[0];
  try {
    for (let i = 0; i < rows.length; i++) {
      if (abortC.signal.aborted) throw Error('Тоқтатылды');
      const v = rows[i]; const A2 = {}; slotKeys().forEach(k => A2[k] = null);
      const f = key && matchPhoto(v.name); if (f) { try { let p = await Media.loadPhoto(f); if (cut && !p.cut) { msg.textContent = `${i + 1}/${rows.length} · ${v.name}: фон алынуда…`; p = await Media.cutPhoto(p); } A2[key] = p; } catch (e) { } }
      try { const blob = await renderVideo(v, A2, p => { pr.firstElementChild.style.width = ((i + p) / rows.length * 100).toFixed(1) + '%'; msg.textContent = `${i + 1}/${rows.length} · ${v.name} · ${Math.round(p * 100)}%`; }, abortC.signal);
        out.push({ name: `${String(i + 1).padStart(2, '0')} ${safe(v.name)}.mp4`, blob }); }
      catch (e) { if (abortC.signal.aborted) throw e; fails.push(v.name); }
    }
  } catch (e) { msg.textContent = e.message; }
  if (out.length) { msg.textContent = 'ZIP жиналуда…'; Media.download(await Media.zip(out), safe(st.scene.title + ' — топ') + '.zip'); msg.textContent = `Дайын ✓ ${out.length} бейне` + (fails.length ? `\nҚате: ${fails.join(', ')}` : ''); }
  st.busy = false; btn.textContent = 'Барлығын жасау → ZIP'; setTimeout(() => pr.classList.remove('on'), 1500);
};

select(new URLSearchParams(location.search).get('s') || localStorage.getItem('studio:last') || SCENES[0].id);
window.STUDIO = { st, select, drawAt, play, pause };
})();
