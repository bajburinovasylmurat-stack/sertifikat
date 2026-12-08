/* 2. ЛИГА КАРТОЧКАСЫ — қола / күміс / алтын / аңыз, LEVEL UP */
(() => {
const { E, seg, ease, clamp } = J;
const TIERS = {
  'ҚОЛА':   { a: '#4a2614', b: '#c9824f', c: '#f3b98a', ink: '#fff3e8', glow: '#ff9a5a', label: 'ҚОЛА ЛИГА' },
  'КҮМІС':  { a: '#3c4652', b: '#aab6c3', c: '#f4f8fb', ink: '#0f1720', glow: '#cfe6ff', label: 'КҮМІС ЛИГА' },
  'АЛТЫН':  { a: '#5a3b05', b: '#e2a92b', c: '#fff0b0', ink: '#2a1a00', glow: '#ffd34e', label: 'АЛТЫН ЛИГА' },
  'АҢЫЗ':   { a: '#12062a', b: '#6b2bd6', c: '#ff5fd2', ink: '#ffffff', glow: '#b77bff', label: 'АҢЫЗ', holo: true }
};
const ORDER = ['ҚОЛА', 'КҮМІС', 'АЛТЫН', 'АҢЫЗ'];
const CW = 760, CH = 1080;
const DUR = 12;

/* карточка пішіні: қиғаш бұрыштар + жоғарғы ойық */
function cardPath(ctx, w, h) {
  const c = 70, n = 120, nd = 26; ctx.beginPath();
  ctx.moveTo(c, 0); ctx.lineTo(w / 2 - n, 0); ctx.lineTo(w / 2 - n + nd, nd); ctx.lineTo(w / 2 + n - nd, nd); ctx.lineTo(w / 2 + n, 0); ctx.lineTo(w - c, 0);
  ctx.lineTo(w, c); ctx.lineTo(w, h - c * 1.6); ctx.lineTo(w / 2, h); ctx.lineTo(0, h - c * 1.6); ctx.lineTo(0, c); ctx.closePath();
}
function holo(ctx, t, w, h, a = .55) {
  const g = ctx.createConicGradient(t * .8, w / 2 + Math.sin(t) * 120, h * .4);
  ['#ff5fd2', '#ffd34e', '#5fffd0', '#4ed6ff', '#b77bff', '#ff5fd2'].forEach((c, i, arr) => g.addColorStop(i / (arr.length - 1), c));
  ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.restore();
}
/* алдыңғы бет */
function front(ctx, t, tier, d, P, r) {      // r — ашылу прогресі (0..1+), p — карточка уақыты
  const T = TIERS[tier]; const w = CW, h = CH;
  ctx.save(); cardPath(ctx, w, h); ctx.clip();
  const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, T.c); g.addColorStop(.45, T.b); g.addColorStop(1, T.a); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // ою-өрнек: жіңішке диагональ сызықтар
  ctx.save(); ctx.globalAlpha = .12; ctx.strokeStyle = T.ink; ctx.lineWidth = 2; for (let x = -h; x < w; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke(); } ctx.restore();
  // ортадағы үлкен ромб
  ctx.save(); ctx.globalAlpha = .16; ctx.fillStyle = '#fff'; ctx.translate(w / 2, h * .42); ctx.rotate(Math.PI / 4); ctx.fillRect(-260, -260, 520, 520); ctx.restore();
  if (T.holo) { holo(ctx, t, w, h, .7); J.sparkles(ctx, t, { x: w / 2, y: h / 2, w, h, n: 26, seed: 3, size: 14 }); }
  // фото
  const ph = ease(r, .05, .45, 'outC');
  ctx.save(); ctx.globalAlpha = ph;
  if (P && P.cut) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; J.cutout(ctx, P, w / 2 + 70, 640, 600 + (1 - ph) * 40); }
  else J.avatar(ctx, P, d.name, w / 2 + 70, 380, 210, T.a, 10, T.c);
  ctx.restore();
  // сол жақтағы рейтинг
  ctx.fillStyle = T.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const ov = J.count(r, .1, .5, 0, d.overall); ctx.font = J.F.cond(700, 170); ctx.fillText(ov, 140, 250);
  ctx.font = J.F.brand(700, 34); ctx.fillText(d.combo || '', 140, 300);
  ctx.fillRect(90, 325, 100, 4);
  J.emoji(ctx, d.emoji || '🎓', 140, 395, 70);
  ctx.font = J.F.brand(500, 24); ctx.globalAlpha = .85; ctx.fillText(d.group || '', 140, 470); ctx.globalAlpha = 1;
  // есім жолағы
  const ny = 690; ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(0, ny - 70, w, 100);
  ctx.fillStyle = '#fff'; const nm = (d.name || '').toUpperCase(); J.fit(ctx, nm, w - 80, 64, s => J.F.cond(700, s)); ctx.fillText(nm, w / 2, ny + 4);
  // статистика 2×3
  const st = d.stats; ctx.font = J.F.cond(700, 64);
  st.forEach((s, i) => {
    const col = i % 3, row = Math.floor(i / 3); const x = 150 + col * 230, y = 820 + row * 100; const q = ease(r, .45 + i * .07, .75 + i * .07, 'outB');
    ctx.save(); ctx.globalAlpha = clamp(q * 2); ctx.translate(x, y); ctx.scale(q, q);
    ctx.fillStyle = T.ink; ctx.textAlign = 'right'; ctx.font = J.F.cond(700, 62); ctx.fillText(Math.round(s.v * Math.min(1, q)), 10, 0);
    ctx.textAlign = 'left'; ctx.font = J.F.brand(700, 28); ctx.globalAlpha *= .85; ctx.fillText(s.k, 22, -4); ctx.restore();
  });
  ctx.strokeStyle = J.rgba(T.ink === '#fff' || T.ink === '#ffffff' ? '#ffffff' : T.ink, .3); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w / 2, 770); ctx.lineTo(w / 2, 930); ctx.stroke();
  // лига белгісі
  ctx.font = J.F.brand(700, 26); ctx.fillStyle = T.ink; ctx.globalAlpha = .9; J.spaced(ctx, T.label, w / 2, 990, 8); ctx.globalAlpha = 1;
  // жылтыр жолақ
  J.shimmer(ctx, (t * .35) % 1.4, 0, 0, w, h, .7, .14);
  ctx.restore();
  // жиек
  ctx.save(); cardPath(ctx, w, h); ctx.lineWidth = 10; const eg = ctx.createLinearGradient(0, 0, w, h); eg.addColorStop(0, '#fff'); eg.addColorStop(.5, T.c); eg.addColorStop(1, T.b); ctx.strokeStyle = eg; ctx.stroke(); ctx.restore();
}
/* артқы бет */
function back(ctx, t, tier) {
  const T = TIERS[tier]; ctx.save(); cardPath(ctx, CW, CH); ctx.clip();
  const g = ctx.createRadialGradient(CW / 2, CH / 2, 50, CW / 2, CH / 2, CH * .8); g.addColorStop(0, T.b); g.addColorStop(1, T.a); ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
  ctx.globalAlpha = .18; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; for (let i = 1; i < 9; i++) { J.poly(ctx, CW / 2, CH / 2, i * 70, 6, t * .2 * (i % 2 ? 1 : -1)); ctx.stroke(); }
  ctx.globalAlpha = 1; J.drawLogo(ctx, CW / 2, CH / 2 - 70, 420);
  if (T.holo) holo(ctx, t, CW, CH, .6);
  ctx.restore(); ctx.save(); cardPath(ctx, CW, CH); ctx.lineWidth = 10; ctx.strokeStyle = T.c; ctx.stroke(); ctx.restore();
}
const cache = {};
function surface(name) { if (!cache[name]) { const c = document.createElement('canvas'); c.width = CW; c.height = CH; cache[name] = c; } return cache[name]; }

function render(ctx, t, d, A) {
  const P = A.photo; const tier = d.tier, prev = d.prevTier; const lvl = prev && ORDER.indexOf(prev) >= 0 && prev !== tier;
  const T = TIERS[tier];
  const tSpin0 = 1.2, tSpin1 = 3.0; const tUp = lvl ? 4.2 : tSpin1; const tReveal = lvl ? 5.0 : tSpin1 + .1;
  // фон: арена
  const cur = lvl && t < tUp ? TIERS[prev] : T;
  J.aurora(ctx, t, [cur.glow, cur.b, '#3b2bd6'], '#07040d', { a: .35 });
  // еден торы (перспектива)
  ctx.save(); ctx.globalAlpha = .35; ctx.strokeStyle = J.rgba(cur.glow, .6); ctx.lineWidth = 2; const hz = 1380;
  for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 30, hz); ctx.lineTo(540 + i * 260, 1920); ctx.stroke(); }
  for (let k = 0; k < 10; k++) { const y = hz + Math.pow((k + (t * .8) % 1) / 10, 2) * 540; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); } ctx.restore();
  J.rays(ctx, t, 540, 960, { color: cur.glow, a: .16 + .1 * ease(t, tSpin1, tSpin1 + .5), n: 18, speed: .12 });
  // тақырып
  ctx.save(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = J.F.brand(700, 58); J.kText(ctx, d.title || 'АПТАНЫҢ КАРТОЧКАСЫ', 540, 200, t - .2, { stagger: .03 });
  ctx.font = J.F.brand(400, 34); ctx.fillStyle = 'rgba(255,255,255,.7)'; J.kText(ctx, d.week || '', 540, 255, t - .7, { stagger: .02 }); ctx.restore();
  // карточка
  const sp = ease(t, tSpin0 - .9, tSpin1, 'outC'); const angle = (1 - sp) * Math.PI * 5;
  const fly = ease(t, 0, tSpin1, 'outE'); const scale = .4 + .65 * fly + .03 * Math.sin(t * 1.6) * ease(t, tSpin1, tSpin1 + 1);
  const cx = 540, cy = 1000 + (1 - fly) * 900 + Math.sin(t * 1.3) * 10 * ease(t, tSpin1, tSpin1 + 1);
  let cs = Math.cos(angle); const showFront = cs >= 0;
  const r = Math.max(0, t - tReveal) / 1.6;
  const tierNow = lvl && t < tUp ? prev : tier;
  const surf = surface('s'); const sc = surf.getContext('2d'); sc.clearRect(0, 0, CW, CH);
  if (showFront) front(sc, t, tierNow, d, P, lvl && t < tUp ? 1 : r); else back(sc, t, tierNow);
  // жарылу (level up)
  const crack = lvl ? seg(t, tSpin1 + .3, tUp) : 0;
  if (lvl && t > tSpin1 + .3 && t < tUp) {   // жарықшақтар
    sc.save(); sc.strokeStyle = '#fff'; sc.lineWidth = 5; sc.shadowColor = TIERS[tier].glow; sc.shadowBlur = 20; const rr = J.rng(17);
    const nC = Math.floor(crack * 12); for (let i = 0; i < nC; i++) { let x = CW / 2, y = CH * .45; sc.beginPath(); sc.moveTo(x, y); const a = rr() * 6.28; for (let k = 0; k < 5; k++) { x += Math.cos(a + (rr() - .5)) * 90; y += Math.sin(a + (rr() - .5)) * 90; sc.lineTo(x, y); } sc.stroke(); }
    sc.restore();
  }
  // сәуле (glow) астында
  ctx.save(); ctx.translate(cx, cy); const shakeK = lvl && t > tSpin1 + .3 && t < tUp ? crack * 14 : 0; ctx.translate(Math.sin(t * 70) * shakeK, Math.cos(t * 63) * shakeK);
  ctx.scale(scale * Math.max(.02, Math.abs(cs)), scale); ctx.rotate(0);
  ctx.shadowColor = J.rgba((lvl && t < tUp ? TIERS[prev] : T).glow, .8); ctx.shadowBlur = 90;
  // перспектива иллюзиясы: бұрылғанда сәл қисайту
  ctx.transform(1, Math.sin(angle) * .12, 0, 1, 0, 0);
  ctx.drawImage(surf, -CW / 2, -CH / 2); ctx.restore();
  // сынықтар ұшады
  if (lvl) {
    const d0 = t - tUp; if (d0 >= 0 && d0 < 1.4) { const rr = J.rng(5); for (let i = 0; i < 26; i++) { const a = rr() * 6.28, spd = 500 + rr() * 900, s = 40 + rr() * 70; const x = cx + Math.cos(a) * spd * d0, y = cy + Math.sin(a) * spd * d0 + 900 * d0 * d0; ctx.save(); ctx.globalAlpha = clamp(1 - d0 / 1.4); ctx.translate(x, y); ctx.rotate(d0 * (rr() * 10 - 5)); ctx.fillStyle = TIERS[prev].b; ctx.beginPath(); ctx.moveTo(0, -s / 2); ctx.lineTo(s / 2, s / 3); ctx.lineTo(-s / 2, s / 2); ctx.closePath(); ctx.fill(); ctx.restore(); } }
    J.flash(ctx, t, tUp, .5, '#fff', 1);
    J.shock(ctx, t, tUp, cx, cy, { r: 900, color: T.glow, width: 40 });
    // LEVEL UP жолағы
    const q = ease(t, tUp + .15, tUp + .6, 'outBig'), out = 0;
    if (q > 0) { ctx.save(); ctx.translate(540, 1720); ctx.rotate(-.06); ctx.scale(q * (1 - out), q * (1 - out)); ctx.font = J.F.brand(700, 72); const tx = '↑ ЛИГА КӨТЕРІЛДІ!'; const w = ctx.measureText(tx).width + 110; J.rr(ctx, -w / 2, -72, w, 130, 24); const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, T.b); g.addColorStop(1, T.glow); ctx.fillStyle = g; ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(tx, 0, 20); ctx.restore(); }
  }
  J.burst(ctx, t, tReveal + .1, { x: cx, y: cy - 300, n: 30, speed: 1300, seed: 12, colors: ['#fff', T.glow, T.c] });
  J.sparkles(ctx, t, { x: 540, y: 1000, w: 1000, h: 1300, n: 20, seed: 9, size: 18, a: ease(t, tReveal, tReveal + 1), color: T.glow === '#ffd34e' ? '#fff3b0' : '#fff' });
  // соңғы жазу
  if (!lvl) { ctx.save(); ctx.globalAlpha = ease(t, tReveal + 1.8, tReveal + 2.4); ctx.font = J.F.brand(700, 56); ctx.fillStyle = T.glow; ctx.textAlign = 'center'; ctx.fillText(d.tagline || 'Осылай жалғастыр! 🔥', 540, 1740); ctx.restore(); }
  ctx.save(); ctx.globalAlpha = ease(t, 1, 2) * .9; J.drawLogo(ctx, 540, 1810, 150); ctx.restore();
  J.grain(ctx, t, .06); J.vignette(ctx, .5);
}

function autoTier(pct) { return pct >= .95 ? 'АҢЫЗ' : pct >= .85 ? 'АЛТЫН' : pct >= .65 ? 'КҮМІС' : 'ҚОЛА'; }
function prep(v) {
  const tot = J.num(v.total), mx = J.num(v.max, 190), pct = clamp(tot / mx);
  const tier = v.tier && v.tier !== 'Авто' ? v.tier : autoTier(pct);
  const stats = [['КОН', v.s1], ['ПРАК', v.s2], ['ҮЙ', v.s3], ['QUIZ', v.s4], ['ҚЖ', v.s5], ['СТ', v.s6]].map(([k, x]) => ({ k, v: J.num(x) }));
  return { ...v, tier, prevTier: v.prevTier && v.prevTier !== 'Жоқ' ? v.prevTier : null, overall: Math.round(J.num(v.overall) || pct * 99), stats };
}
SCENES.push({
  id: 'card', title: 'Лига карточкасы', icon: '🃏', desc: 'Голографиялық ойыншы карточкасы, лига көтерілгенде жарылып ауысады',
  w: 1080, h: 1920, dur: DUR, music: 'epic', photo: true,
  render: (ctx, t, v, A) => render(ctx, t, prep(v), A),
  cues: (v) => { const p = prep(v); const lvl = p.prevTier && p.prevTier !== p.tier; const c = [{ type: 'riser', t: 3, len: 2.4 }, { type: 'whoosh', t: 1.4 }, { type: 'whoosh', t: 2.1 }, { type: 'drop', t: lvl ? 4.2 : 3.05 }];
    if (lvl) c.push({ type: 'roll', t: 3.3, len: .9 }, { type: 'hit', t: 4.2, rise: .9 }, { type: 'chime', t: 4.4, n: 84 }); else c.push({ type: 'boom', t: 3.05, v: .8 }, { type: 'chime', t: 3.2 });
    const r0 = lvl ? 5 : 3.1; for (let i = 0; i < 6; i++) c.push({ type: 'pop', t: r0 + (.45 + i * .07) * 1.6, v: .14 }); return c; },
  fields: [
    { k: 'name', l: 'Аты-жөні', d: 'Сәрсенбек Бақнұр' },
    { k: 'title', l: 'Тақырып', d: 'АПТАНЫҢ КАРТОЧКАСЫ' },
    { k: 'week', l: 'Апта', d: '4-ай · 1-апта' },
    { k: 'group', l: 'Топ', d: 'МАТ-21', half: true },
    { k: 'combo', l: 'Комбинация', d: 'ФИЗМАТ', half: true },
    { k: 'total', l: 'ЖАЛПЫ балл', t: 'num', d: 172, half: true },
    { k: 'max', l: 'Максимум', t: 'num', d: 190, half: true },
    { k: 'tier', l: 'Лига', t: 'sel', o: ['Авто', ...ORDER], d: 'Авто', half: true },
    { k: 'prevTier', l: 'Өткен апта (LEVEL UP)', t: 'sel', o: ['Жоқ', ...ORDER], d: 'КҮМІС', half: true },
    { k: 'overall', l: 'Карточка рейтингі (бос = авто)', t: 'num', d: '', half: true },
    { k: 'emoji', l: 'Белгі', d: '🚀', half: true },
    { k: 's1', l: 'Конспект', t: 'num', d: 30, third: true }, { k: 's2', l: 'Практикалық', t: 'num', d: 28, third: true }, { k: 's3', l: 'Үй жұмысы', t: 'num', d: 30, third: true },
    { k: 's4', l: 'Quiz', t: 'num', d: 27, third: true }, { k: 's5', l: 'Қатемен жұмыс', t: 'num', d: 10, third: true }, { k: 's6', l: 'Сабақ тапсыру', t: 'num', d: 18, third: true },
    { k: 'tagline', l: 'Соңғы жазу', d: 'Осылай жалғастыр! 🔥' }
  ],
  batch: ['name', 's1', 's2', 's3', 's4', 's5', 's6', 'total', 'prevTier']
});
})();
