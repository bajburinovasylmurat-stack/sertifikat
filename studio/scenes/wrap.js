/* 1. АЙДЫҢ ҚОРЫТЫНДЫСЫ — 6 слайдты жеке story */
(() => {
const { E, seg, ease, clamp } = J;
const SL = 3.4, TR = .5;            // слайд ұзақтығы, ауысу
const DUR = SL * 6 + .6;

const BG = [
  t => ({ base: '#140a24', cols: ['#863E98', '#3b2bd6', '#ff4fa3'] }),
  t => ({ base: '#ffcf3f', cols: ['#ff9a1f', '#fff07a', '#ff6b3d'], dark: true }),
  t => ({ base: '#071a4a', cols: ['#1B36B0', '#00c2ff', '#6a3dff'] }),
  t => ({ base: '#08080c', cols: ['#3a3a52', '#863E98', '#1a1a2a'] }),
  t => ({}),
  t => ({ base: '#1d0b2e', cols: ['#863E98', '#ff4fa3', '#ffb03b'] })
];

function slideBg(ctx, i, t, d) {
  if (i === 4) {         // пән түсі
    const c = d._subjColor; J.aurora(ctx, t, [J.shade(c, .3), J.shade(c, -.2), '#ffffff'], J.shade(c, -.55), { a: .5, seed: 4 });
    return;
  }
  const b = BG[i](t); J.aurora(ctx, t + i * 3, b.cols, b.base, { a: b.dark ? .7 : .55, seed: i, mode: b.dark ? 'source-over' : 'screen' });
}

function header(ctx, d, dark, p) {
  ctx.save(); ctx.globalAlpha = clamp(p * 3);
  J.drawLogo(ctx, 90, 110, 150, dark, 'left');
  ctx.fillStyle = dark ? 'rgba(20,10,30,.75)' : 'rgba(255,255,255,.8)'; ctx.font = J.F.brand(500, 30); ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
  ctx.fillText((d.month || '').toUpperCase() + ' · ' + (d.group || ''), 990, 150);
  ctx.restore();
}
function bigLabel(ctx, text, y, p, col = '#fff', size = 64) { ctx.fillStyle = col; ctx.font = J.F.brand(700, size); ctx.textBaseline = 'alphabetic'; J.kText(ctx, text, 540, y, p, { stagger: .025, rise: 40 }); }

/* әр слайд: (ctx, p — слайд басынан бергі уақыт, t — жалпы уақыт, d — деректер, P — фото) */
const SLIDES = [
  // 0 — кіріспе
  (ctx, p, t, d, P) => {
    header(ctx, d, false, p);
    // үлкен ай атауы (фонда)
    ctx.save(); ctx.globalAlpha = .12 * clamp(p * 2); ctx.fillStyle = '#fff'; ctx.font = J.F.cond(700, 380); ctx.textAlign = 'center';
    ctx.translate(540 + Math.sin(t * .4) * 20, 820); ctx.rotate(-.08); J.fit(ctx, (d.month || '').toUpperCase(), 1500, 380, s => J.F.cond(700, s)); ctx.fillText((d.month || '').toUpperCase(), 0, 0); ctx.restore();
    // фото
    if (P) {
      const q = ease(p, .5, 1.6, 'outB'); ctx.save(); ctx.globalAlpha = clamp(q * 2);
      const g = ctx.createRadialGradient(540, 1500, 50, 540, 1500, 700); g.addColorStop(0, 'rgba(255,79,163,.55)'); g.addColorStop(1, 'rgba(255,79,163,0)'); ctx.fillStyle = g; ctx.fillRect(0, 700, 1080, 1220);
      if (P.cut) J.cutout(ctx, P, 540, 1920 + (1 - q) * 400, 1050); else J.avatar(ctx, P, d.name, 540, 1420 + (1 - q) * 300, 300, J.PURPLE, 14, '#fff');
      ctx.restore();
    }
    const top = P ? 330 : 640;
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    J.fit(ctx, d.first + ',', 960, 150, s => J.F.brand(700, s)); J.kText(ctx, d.first + ',', 540, top + 120, p - .2, { stagger: .05, rise: 90 });
    ctx.font = J.F.brand(400, 70); J.kText(ctx, 'бұл — сенің', 540, top + 240, p - .7, { stagger: .03 });
    J.fit(ctx, (d.month || '').toUpperCase() + ' АЙЫҢ', 960, 110, s => J.F.brand(700, s)); ctx.fillStyle = '#FFD34E'; J.kText(ctx, (d.month || '').toUpperCase() + ' АЙЫҢ', 540, top + 370, p - 1.0, { stagger: .04, rot: .4 });
    J.sparkles(ctx, t, { x: 540, y: top + 250, w: 900, h: 400, n: 14, seed: 2, size: 22 });
  },
  // 1 — тапсырмалар
  (ctx, p, t, d) => {
    header(ctx, d, true, p);
    const ink = '#1a1024'; bigLabel(ctx, 'Сен осы айда орындадың', 420, p - .1, ink, 60);
    const done = d.tasksDone, tot = Math.max(1, d.tasksTotal), pct = clamp(done / tot);
    // сақина
    const cx = 540, cy = 930, R = 330, q = ease(p, .4, 2.2, 'outC');
    ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 46; ctx.strokeStyle = 'rgba(26,16,36,.12)'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    ctx.strokeStyle = ink; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * pct * q); ctx.stroke(); ctx.restore();
    const n = J.count(p, .4, 2.2, 0, done); ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.font = J.F.cond(700, 300); ctx.textBaseline = 'middle';
    const sc = 1 + .08 * Math.max(0, Math.sin((p - 2.2) * 9)) * (p > 2.2 && p < 2.6 ? 1 : 0); ctx.save(); ctx.translate(cx, cy - 20); ctx.scale(sc, sc); ctx.fillText(n, 0, 0); ctx.restore();
    ctx.font = J.F.brand(500, 44); ctx.fillText('тапсырма', cx, cy + 150); ctx.textBaseline = 'alphabetic';
    ctx.font = J.F.brand(400, 46); ctx.globalAlpha = clamp((p - 1.6) * 3); ctx.fillText(`${tot} тапсырманың ${Math.round(pct * 100)}%-ы`, 540, 1400); ctx.globalAlpha = 1;
    const line = pct >= .9 ? 'Сен — нағыз машинасың! 🤖' : pct >= .7 ? 'Тамаша ырғақ, тоқтама! 🔥' : pct >= .5 ? 'Жақсы бастама — енді үдет! 🚀' : 'Келесі ай — сенің айың! 💪';
    ctx.save(); const q2 = ease(p, 2.2, 2.7, 'outBig'); ctx.translate(540, 1560); ctx.scale(q2, q2); ctx.rotate(-.04);
    ctx.font = J.F.brand(700, 50); const w = ctx.measureText(line).width + 90; J.rr(ctx, -w / 2, -60, w, 110, 55); ctx.fillStyle = ink; ctx.fill(); ctx.fillStyle = '#FFD34E'; ctx.textAlign = 'center'; ctx.fillText(line, 0, 14); ctx.restore();
    J.burst(ctx, t, d._t0 + 2.2, { x: 540, y: 930, n: 26, speed: 1100, seed: 4, color: '#fff' });
  },
  // 2 — байқау тест
  (ctx, p, t, d) => {
    header(ctx, d, false, p);
    bigLabel(ctx, 'Байқау тест', 400, p - .1, '#fff', 84);
    ctx.font = J.F.brand(400, 40); ctx.fillStyle = 'rgba(255,255,255,.75)'; J.kText(ctx, `${d.max} балдан`, 540, 470, p - .4, { stagger: .02 });
    const base = 1450, H = 760, mx = Math.max(d.max, d.dt, d.bt, 1);
    const bars = [{ x: 330, v: d.dt, lab: d.dtLabel || 'ДТ', c: ['#6f8cff', '#3a55d6'], a: .3 }, { x: 750, v: d.bt, lab: d.btLabel || 'БТ', c: ['#00e0ff', '#00a0ff'], a: 1.1 }];
    for (const b of bars) {
      const q = ease(p, b.a, b.a + 1.1, 'outBig'); const h = H * b.v / mx * q;
      const g = ctx.createLinearGradient(0, base - h, 0, base); g.addColorStop(0, b.c[0]); g.addColorStop(1, b.c[1]);
      ctx.fillStyle = g; J.rr(ctx, b.x - 120, base - h, 240, h, 30); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; J.rr(ctx, b.x - 120, base - h, 60, h, 30); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = J.F.cond(700, 120); ctx.globalAlpha = clamp(q * 3);
      ctx.fillText(J.count(p, b.a, b.a + 1.1, 0, b.v), b.x, base - h - 30); ctx.font = J.F.brand(500, 46); ctx.fillText(b.lab, b.x, base + 70); ctx.globalAlpha = 1;
    }
    const diff = Math.round((d.bt - d.dt) * 10) / 10; const q = ease(p, 2.3, 2.8, 'outBig');
    if (q > 0) {
      ctx.save(); ctx.translate(540, 1690); ctx.rotate(-.05); ctx.scale(q, q);
      const txt = diff > 0 ? `+${diff} БАЛЛ 🚀` : diff === 0 ? 'ТҰРАҚТЫ НӘТИЖЕ' : 'КЕЛЕСІ ЖОЛЫ — ЖЕҢІС!';
      ctx.font = J.F.brand(700, 64); const w = ctx.measureText(txt).width + 100; J.rr(ctx, -w / 2, -70, w, 130, 65); ctx.fillStyle = diff > 0 ? '#FFD34E' : '#fff'; ctx.fill(); ctx.fillStyle = '#0a1840'; ctx.textAlign = 'center'; ctx.fillText(txt, 0, 22); ctx.restore();
      if (diff > 0) J.burst(ctx, t, d._t0 + 2.3, { x: 540, y: 1690, n: 30, speed: 1200, seed: 8, colors: ['#FFD34E', '#fff', '#00e0ff'] });
    }
  },
  // 3 — орын
  (ctx, p, t, d) => {
    header(ctx, d, false, p);
    // прожектор
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sx = 540 + Math.sin(p * 2.4) * 200 * (1 - ease(p, .6, 1.4));
    const g = ctx.createRadialGradient(sx, 1000, 0, sx, 1000, 560); g.addColorStop(0, 'rgba(255,240,200,.35)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx - 60, 0); ctx.lineTo(sx + 60, 0); ctx.lineTo(sx + 520, 1500); ctx.lineTo(sx - 520, 1500); ctx.closePath(); ctx.fill(); ctx.restore();
    bigLabel(ctx, 'Топтағы орның', 440, p - .1, '#fff', 76);
    const hit = 1.1, q = ease(p, .7, hit, 'inQ'); const [sx2, sy2] = J.shake(p, hit, 34, .5);
    ctx.save(); ctx.translate(540 + sx2, 1010 + sy2); const s = p < hit ? 3.2 - 2.2 * q : 1 + .12 * Math.exp(-(p - hit) * 6) * Math.cos((p - hit) * 30);
    ctx.scale(s, s); ctx.globalAlpha = clamp((p - .7) * 4);
    const medal = d.rank === 1 ? '#FFD34E' : d.rank === 2 ? '#dfe6ee' : d.rank === 3 ? '#e39b5f' : '#fff';
    ctx.fillStyle = medal; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = J.F.cond(700, 520); ctx.shadowColor = J.rgba(medal, .7); ctx.shadowBlur = 60; ctx.fillText('#' + d.rank, 0, 0); ctx.restore();
    J.shock(ctx, p, hit, 540, 1010, { r: 700, color: medal, width: 30 });
    ctx.textBaseline = 'alphabetic'; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = J.F.brand(400, 48); ctx.textAlign = 'center'; ctx.globalAlpha = clamp((p - 1.4) * 3);
    ctx.fillText(`${d.groupSize} оқушының ішінде`, 540, 1400); ctx.globalAlpha = 1;
    const msg = d.rank <= 3 ? 'ТОП-3! Сен — үлгі! 👑' : d.rank <= Math.ceil(d.groupSize * .25) ? 'Үздік ширекте! ⭐' : d.rank <= Math.ceil(d.groupSize / 2) ? 'Алдыңғы жартыда! 💪' : 'Әр апта — жаңа мүмкіндік! 🌱';
    ctx.font = J.F.brand(700, 54); ctx.fillStyle = medal; J.kText(ctx, msg, 540, 1530, p - 1.7, { stagger: .02 });
    if (d.rank <= 3) J.confetti(ctx, p, hit + .05, { x: 540, y: 1100, n: 110, seed: 21, speed: 2100, spread: 2.2 });
  },
  // 4 — суперкүш
  (ctx, p, t, d, P) => {
    header(ctx, d, false, p);
    const c = d._subjColor;
    J.rays(ctx, t, 540, 1050, { color: '#ffffff', a: .12, n: 16, speed: .2 });
    bigLabel(ctx, 'Сенің суперкүшің', 380, p - .1, '#fff', 70);
    // пән атауы — контур сызылып, кейін толады
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const sub = (d.subject || '').toUpperCase(); J.fit(ctx, sub, 940, 170, s => J.F.cond(700, s));
    J.drawText(ctx, sub, 540, 590, seg(p, .4, 1.9), { lw: 4, stroke: '#fff', fill: '#fff', dash: 3000 }); ctx.restore();
    // фото / белгі
    const q = ease(p, .9, 1.9, 'outB');
    if (P && P.cut) { ctx.save(); ctx.globalAlpha = clamp(q * 2); ctx.shadowColor = J.rgba(J.shade(c, .4), 1); ctx.shadowBlur = 80; J.cutout(ctx, P, 540, 1920 + (1 - q) * 300, 1150); ctx.restore(); }
    else { ctx.save(); ctx.translate(540, 1180); ctx.scale(q, q); ctx.rotate((1 - q) * -1);
      ctx.fillStyle = 'rgba(255,255,255,.14)'; J.poly(ctx, 0, 0, 330, 6); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; J.poly(ctx, 0, 0, 300, 6); ctx.stroke();
      J.emoji(ctx, d._subjEmoji, 0, 10, 300); ctx.restore(); }
    // найзағайлар
    for (let k = 0; k < 4; k++) { const a = clamp(Math.sin(t * 7 + k * 2) * 3 - 2); if (a > 0) { ctx.save(); ctx.globalAlpha = a; J.emoji(ctx, '⚡', [170, 910, 140, 940][k], [820, 900, 1500, 1460][k], 110); ctx.restore(); } }
    ctx.save(); ctx.globalAlpha = clamp((p - 1.8) * 3); ctx.font = J.F.brand(500, 46); ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    const lbl = d.subjectScore ? `Ең жоғары нәтиже: ${d.subjectScore}` : 'Осы бағытта сен ерекшесің'; J.rr(ctx, 540 - 380, 1700, 760, 100, 50); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(lbl, 540, 1766); ctx.restore();
  },
  // 5 — мақсат
  (ctx, p, t, d, P) => {
    J.sparkles(ctx, t, { x: 540, y: 960, w: 1080, h: 1920, n: 40, seed: 6, size: 14, a: .7 });
    header(ctx, d, false, p);
    bigLabel(ctx, 'Келесі айға мақсат', 460, p - .1, '#fff', 70);
    const q = ease(p, .5, 1.3, 'outBig'); ctx.save(); ctx.translate(540, 800); ctx.scale(q, q);
    ctx.fillStyle = '#FFD34E'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = J.F.cond(700, 340); ctx.shadowColor = 'rgba(255,211,78,.6)'; ctx.shadowBlur = 70; ctx.fillText(d.goal, 0, 0); ctx.restore();
    ctx.textBaseline = 'alphabetic'; ctx.font = J.F.brand(500, 48); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.globalAlpha = clamp((p - 1) * 3); ctx.fillText(d.goalLabel || 'балл', 540, 1040); ctx.globalAlpha = 1;
    // куратор хаты
    const qq = ease(p, 1.4, 2.1, 'outB'); ctx.save(); ctx.globalAlpha = clamp(qq * 1.5); ctx.translate(0, (1 - qq) * 80);
    J.rr(ctx, 110, 1160, 860, 360, 50); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.stroke();
    J.avatar(ctx, null, d.curator, 220, 1260, 56, '#ff4fa3', 5, '#fff');
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = J.F.brand(700, 40); ctx.fillText(d.curator || 'Куратор', 300, 1250); ctx.font = J.F.brand(400, 30); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillText('куратор', 300, 1292);
    ctx.font = J.F.brand(500, 44); ctx.fillStyle = '#fff'; J.wrap(ctx, d.note || 'Мен саған сенемін! 💜', 760).slice(0, 3).forEach((l, i) => ctx.fillText(l, 160, 1395 + i * 58));
    ctx.restore();
    ctx.globalAlpha = clamp((p - 2) * 2); J.drawLogo(ctx, 540, 1650, 260); ctx.globalAlpha = 1;
    J.confettiRain(ctx, t, { n: 40, a: clamp((p - 1.2) * 2) * .8, seed: 31 });
  }
];

function render(ctx, t, d, A) {
  const P = A.photo; d._subjColor = J.SUBJECTS[d.subject] || d.color || J.PURPLE; d._subjEmoji = EMO[d.subject] || '🧠';
  const i = Math.min(5, Math.floor(t / SL)), p = t - i * SL;
  d._t0 = i * SL;
  const draw = (k, pp) => { ctx.save(); slideBg(ctx, k, t, d); SLIDES[k](ctx, pp, t, d, P); ctx.restore(); };
  // алдыңғы слайдтан шеңбермен өту
  if (i > 0 && p < TR) {
    draw(i - 1, p + SL);
    const cx = [540, 540, 900, 540, 180, 540][i], cy = [960, 1500, 400, 1000, 1400, 900][i];
    J.circleWipe(ctx, p / TR, cx, cy, c => draw(i, p));
  } else draw(i, p);
  // прогресс жолақтары (story сияқты)
  for (let k = 0; k < 6; k++) { const x = 60 + k * 163, w = 150; ctx.fillStyle = 'rgba(255,255,255,.3)'; if (i === 1) ctx.fillStyle = 'rgba(0,0,0,.2)'; J.rr(ctx, x, 46, w, 8, 4); ctx.fill(); const f = k < i ? 1 : k === i ? clamp(p / SL) : 0; if (f > 0) { ctx.fillStyle = i === 1 ? '#1a1024' : '#fff'; J.rr(ctx, x, 46, w * f, 8, 4); ctx.fill(); } }
  J.grain(ctx, t, .07); J.vignette(ctx, .35);
}
const EMO = { 'Математика': '📐', 'Физика': '⚛️', 'Химия': '🧪', 'Биология': '🧬', 'География': '🌍', 'Информатика': '💻', 'Ағылшын тілі': '🇬🇧', 'Қазақстан тарихы': '📜', 'Дүниежүзі тарихы': '🏛️', 'Құқық': '⚖️', 'Қазақ тілі': '✍️', 'Әдебиет': '📖', 'Математикалық сауаттылық': '🧮', 'Оқу сауаттылығы': '📚', 'Шығармашылық': '🎨' };

function prep(v) {
  const name = (v.name || '').trim(); const parts = name.split(/\s+/);
  return { ...v, first: v.callName || (parts.length > 1 ? parts[1] : parts[0]) || 'Досым', tasksDone: J.num(v.tasksDone), tasksTotal: J.num(v.tasksTotal, 1), dt: J.num(v.dt), bt: J.num(v.bt), max: J.num(v.max, 140), rank: Math.max(1, Math.round(J.num(v.rank, 1))), groupSize: Math.max(1, Math.round(J.num(v.groupSize, 1))), goal: v.goal || '120' };
}
const cues = () => {
  const c = [{ type: 'drop', t: SL - .25 }, { type: 'bell', t: .9, n: 79 }, { type: 'chime', t: 1.3 }];
  for (let i = 1; i < 6; i++) c.push({ type: 'whoosh', t: i * SL + .2 });
  c.push({ type: 'ticks', t: SL + .4, n: 14, len: 1.8 }, { type: 'pop', t: SL + 2.2 });
  c.push({ type: 'pop', t: SL * 2 + 1.1 }, { type: 'pop', t: SL * 2 + 2.0 }, { type: 'coin', t: SL * 2 + 2.3 });
  c.push({ type: 'quiet', t: SL * 3, len: 1.1 }, { type: 'hit', t: SL * 3 + 1.1, rise: 1 });
  c.push({ type: 'riser', t: SL * 4 + .5, len: 1 }, { type: 'boom', t: SL * 4 + .5, v: .5 });
  c.push({ type: 'chime', t: SL * 5 + .6, n: 84 });
  return c;
};

SCENES.push({
  id: 'wrap', title: 'Айдың қорытындысы', icon: '🎞️', desc: '6 слайдты жеке story: тапсырма, байқау, орын, суперкүш, мақсат',
  w: 1080, h: 1920, dur: DUR, music: 'energy', photo: true, render: (ctx, t, v, A) => render(ctx, t, prep(v), A), cues,
  fields: [
    { k: 'name', l: 'Аты-жөні', d: 'Сәрсенбек Бақнұр' },
    { k: 'callName', l: 'Қалай атаймыз (міндетті емес)', d: '' },
    { k: 'month', l: 'Ай', d: 'Желтоқсан' },
    { k: 'group', l: 'Топ', d: 'МАТ-21' },
    { k: 'tasksDone', l: 'Орындаған тапсырма', t: 'num', d: 42, half: true },
    { k: 'tasksTotal', l: 'Барлық тапсырма', t: 'num', d: 48, half: true },
    { k: 'dt', l: 'Байқау: бірінші (ДТ)', t: 'num', d: 78, half: true },
    { k: 'bt', l: 'Байқау: соңғы (БТ)', t: 'num', d: 104, half: true },
    { k: 'max', l: 'Байқау максимумы', t: 'num', d: 140, half: true },
    { k: 'rank', l: 'Топтағы орны', t: 'num', d: 3, half: true },
    { k: 'groupSize', l: 'Топтағы оқушы саны', t: 'num', d: 60, half: true },
    { k: 'goal', l: 'Келесі айға мақсат', d: '120+', half: true },
    { k: 'subject', l: 'Суперкүш (пән)', t: 'sel', o: Object.keys(J.SUBJECTS), d: 'Математика' },
    { k: 'subjectScore', l: 'Сол пәндегі нәтиже (міндетті емес)', d: '45 / 50' },
    { k: 'curator', l: 'Куратор', d: 'Асылмұрат' },
    { k: 'note', l: 'Куратордың сөзі', t: 'area', d: 'Сенің еңбегің көрініп тұр. Келесі айда шыңға шығамыз! 💜' }
  ],
  batch: ['name', 'tasksDone', 'tasksTotal', 'dt', 'bt', 'rank', 'subject', 'goal', 'note']
});
})();
