/* 3. АПТА ПОДИУМЫ — Топ-3, барабан дүрсілі, тәж, конфетти */
(() => {
const { seg, ease, clamp } = J;
const DUR = 13.5;
const SLOTS = [   // орын: x, тұғыр биіктігі, ашылу уақыты, түс
  { k: 3, x: 830, h: 310, at: 3.0, col: '#d98a4e', med: '🥉', ph: 420, r: 135 },
  { k: 2, x: 250, h: 430, at: 5.0, col: '#c9d3dc', med: '🥈', ph: 440, r: 140 },
  { k: 1, x: 540, h: 560, at: 8.2, col: '#ffd34e', med: '🥇', ph: 470, r: 165 }
];
const FLOOR = 1620, PW = 330;

function render(ctx, t, d, A) {
  const roll0 = 6.6, win = 8.2;
  // сахна фоны
  ctx.fillStyle = '#06030c'; ctx.fillRect(0, 0, 1080, 1920);
  J.aurora(ctx, t, ['#2a1250', '#863E98', '#0e2a6b'], '#06030c', { a: .4 });
  // артқы LED экран торы
  ctx.save(); ctx.globalAlpha = .1 + .1 * ease(t, win, win + .3) * (1 - ease(t, win + .3, win + 2)); ctx.fillStyle = '#b77bff'; for (let y = 120; y < 1100; y += 26) for (let x = 20; x < 1080; x += 26) { const a = .3 + .7 * Math.max(0, Math.sin(x * .02 + y * .015 - t * 3)); ctx.globalAlpha = a * .12; ctx.fillRect(x, y, 10, 10); } ctx.restore();
  // прожекторлар
  const frantic = seg(t, roll0, win);
  for (let s = 0; s < 3; s++) {
    let ax; if (t < win) ax = 540 + Math.sin(t * (1.1 + s * .3 + frantic * 6) + s * 2) * (380 + frantic * 100); else ax = 540 + (s - 1) * 30 * (1 - ease(t, win, win + .3));
    const hx = [100, 540, 980][s]; const g = ctx.createLinearGradient(hx, 0, ax, FLOOR - 500);
    const col = t >= win ? '255,226,140' : '210,190,255'; g.addColorStop(0, `rgba(${col},.55)`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(hx - 20, 0); ctx.lineTo(hx + 20, 0); ctx.lineTo(ax + 230, FLOOR - 400); ctx.lineTo(ax - 230, FLOOR - 400); ctx.closePath(); ctx.globalAlpha = ease(t, .2 + s * .2, 1); ctx.fill(); ctx.restore();
  }
  // тақырып
  ctx.save(); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = J.F.brand(700, 86);
  const titleY = 215; const lines = (d.title || 'АПТА ЧЕМПИОНДАРЫ').split('\n');
  lines.forEach((ln, i) => { J.fit(ctx, ln, 980, 86, s => J.F.brand(700, s)); ctx.fillStyle = i ? '#FFD34E' : '#fff'; J.kText(ctx, ln, 540, titleY + i * 100, t - .2 - i * .4, { stagger: .04, rise: 80, scale: true }); });
  ctx.font = J.F.brand(400, 38); ctx.fillStyle = 'rgba(255,255,255,.75)'; J.kText(ctx, d.week || '', 540, titleY + lines.length * 100 + 10, t - 1, { stagger: .02 }); ctx.restore();
  // еден
  const fg = ctx.createLinearGradient(0, FLOOR, 0, 1920); fg.addColorStop(0, '#1a0f2e'); fg.addColorStop(1, '#000'); ctx.fillStyle = fg; ctx.fillRect(0, FLOOR, 1080, 280);
  ctx.save(); ctx.globalAlpha = .4; ctx.strokeStyle = '#b77bff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, FLOOR); ctx.lineTo(1080, FLOOR); ctx.stroke(); ctx.restore();
  // тұғырлар
  const people = [d.p3, d.p2, d.p1], photos = [A.photo3, A.photo2, A.photo1];
  const [shx, shy] = J.shake(t, win, 26, .5);
  ctx.save(); ctx.translate(shx, shy);
  SLOTS.forEach((S, i) => {
    const rise = ease(t, 1.4 + i * .25, 2.6 + i * .25, 'outBig'); const h = S.h * rise, top = FLOOR - h;
    // тұғыр
    const g = ctx.createLinearGradient(S.x - PW / 2, 0, S.x + PW / 2, 0); g.addColorStop(0, J.shade(S.col, -.35)); g.addColorStop(.5, S.col); g.addColorStop(1, J.shade(S.col, -.45));
    ctx.fillStyle = g; ctx.fillRect(S.x - PW / 2, top, PW, h);
    ctx.fillStyle = J.shade(S.col, .35); ctx.beginPath(); ctx.moveTo(S.x - PW / 2, top); ctx.lineTo(S.x + PW / 2, top); ctx.lineTo(S.x + PW / 2 - 24, top - 30); ctx.lineTo(S.x - PW / 2 + 24, top - 30); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.rect(S.x - PW / 2, top, PW, h); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.font = J.F.cond(700, 260); ctx.textAlign = 'center'; ctx.fillText(S.k, S.x, top + h + 40); ctx.restore();
    const P = people[i], ph = photos[i]; if (!P || !P.name) return;
    const at = S.at, q = ease(t, at, at + .55, 'outBounce');
    if (t >= at) {
      // жарқ + фото түседі
      J.flash(ctx, t, at, .25, S.col, .35);
      const cut = ph && ph.cut; const ay = cut ? top - 30 - S.ph / 2 : top - 30 - S.r - 10; const dropY = ay - (1 - q) * 900;
      const headTop = cut ? top - 30 - S.ph + (1 - q) * -900 : dropY - S.r;
      ctx.save(); ctx.globalAlpha = clamp((t - at) * 5);
      if (cut) { ctx.shadowColor = J.rgba(S.col, .8); ctx.shadowBlur = 50; J.cutout(ctx, ph, S.x, top - 30 + (1 - q) * -900, S.ph); }
      else J.avatar(ctx, ph, P.name, S.x, dropY, S.r, '#863E98', 10, S.col);
      ctx.restore();
      // тәж
      if (S.k === 1) { const cq = ease(t, win + .7, win + 1.2, 'outBounce'); const cy = headTop - 50 - (1 - cq) * 600; ctx.save(); ctx.globalAlpha = clamp((t - win - .7) * 4); ctx.translate(S.x, cy); ctx.rotate(-.12 + Math.sin(t * 2) * .03); J.emoji(ctx, '👑', 0, 0, 150); ctx.restore(); }
      // аты + балл (тұғырдың бетінде)
      const tq = ease(t, at + .3, at + .8);
      ctx.save(); ctx.globalAlpha = tq; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
      const parts = String(P.name).trim().split(/\s+/); const l1 = (parts[1] || parts[0] || '').toUpperCase(), l2 = parts[1] ? parts[0].toUpperCase() : '';
      J.fit(ctx, l1, PW - 30, 52, s => J.F.cond(700, s)); ctx.fillStyle = '#1a1024'; ctx.fillText(l1, S.x, top + 80);
      J.fit(ctx, l2, PW - 30, 34, s => J.F.brand(500, s)); ctx.fillText(l2, S.x, top + 122);
      ctx.restore();
      // балл таблоның үстінде
      const sc = J.num(P.score); const n = J.countF(t, at + .2, at + 1.3, 0, sc, sc % 1 ? 1 : 0);
      ctx.save(); const bq = ease(t, at + .2, at + .6, 'outBig'); const by = top + 205;
      ctx.translate(S.x + (S.k === 1 ? 0 : 0), by); ctx.scale(bq, bq); ctx.font = J.F.cond(700, 64); const tw = ctx.measureText(n).width + 60;
      J.rr(ctx, -tw / 2, -54, tw, 80, 40); ctx.fillStyle = '#1a1024'; ctx.fill(); ctx.fillStyle = S.col; ctx.textAlign = 'center'; ctx.fillText(n, 0, 12); ctx.restore();
      J.burst(ctx, t, at + .05, { x: S.x, y: ay, n: 18, speed: 800, seed: 30 + i, colors: [S.col, '#fff'] });
    }
  });
  ctx.restore();
  // барабан дүрсілі кезіндегі сұрақ
  if (t > roll0 && t < win) { ctx.save(); const k = seg(t, roll0, win); ctx.globalAlpha = .6 + .4 * Math.sin(t * 30); ctx.textAlign = 'center'; ctx.fillStyle = '#FFD34E'; ctx.font = J.F.brand(700, 70 + k * 30); ctx.fillText('БІРІНШІ ОРЫН…', 540, 720); ctx.restore(); }
  // жеңіс сәті
  J.shock(ctx, t, win, 540, FLOOR - 700, { r: 1100, color: '#FFD34E', width: 44 });
  J.flash(ctx, t, win, .45, '#fff6d0', .85);
  J.confetti(ctx, t, win + .05, { x: 0, y: 1900, angle: -1.1, spread: .6, n: 120, seed: 1, speed: 2600 });
  J.confetti(ctx, t, win + .05, { x: 1080, y: 1900, angle: -Math.PI + 1.1, spread: .6, n: 120, seed: 2, speed: 2600 });
  if (t > win + 2) J.confettiRain(ctx, t, { n: 60, a: ease(t, win + 2, win + 3) });
  J.sparkles(ctx, t, { x: 540, y: 900, w: 900, h: 900, n: 16, seed: 4, a: ease(t, win, win + 1), color: '#fff3b0', size: 20 });
  // төменгі жазу
  ctx.save(); ctx.globalAlpha = ease(t, win + 2.2, win + 2.8); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = J.F.brand(500, 44);
  ctx.fillText(d.footer || 'Келесі апта — сенің кезегің! 🔥', 540, 1745); J.drawLogo(ctx, 540, 1800, 150); ctx.restore();
  J.grain(ctx, t, .06); J.vignette(ctx, .45);
}
SCENES.push({
  id: 'podium', title: 'Апта подиумы', icon: '🏆', desc: 'Топ-3: тұғырлар көтеріледі, барабан дүрсілі, тәж, конфетти',
  w: 1080, h: 1920, dur: DUR, music: 'pop', photos: [['photo1', '1-орын фотосы'], ['photo2', '2-орын фотосы'], ['photo3', '3-орын фотосы']],
  render: (ctx, t, v, A) => render(ctx, t, { ...v, p1: { name: v.n1, score: v.s1 }, p2: { name: v.n2, score: v.s2 }, p3: { name: v.n3, score: v.s3 } }, A),
  cues: () => [{ type: 'bell', t: .4, n: 72 }, { type: 'riser', t: 1.4, len: 1.2 }, { type: 'boom', t: 1.5, v: .5 }, { type: 'drop', t: 3.0 },
    { type: 'hit', t: 3.0, v: .5, rise: .6 }, { type: 'coin', t: 3.4 }, { type: 'hit', t: 5.0, v: .6, rise: .6 }, { type: 'coin', t: 5.4 },
    { type: 'quiet', t: 6.6, len: 1.6 }, { type: 'roll', t: 6.6, len: 1.6, v: .5 }, { type: 'hit', t: 8.2, v: 1, rise: 1.4 }, { type: 'chime', t: 8.3, n: 84 }, { type: 'chime', t: 9.0, n: 88 }],
  fields: [
    { k: 'title', l: 'Тақырып (2 жол — Enter)', t: 'area', d: 'АПТА\nЧЕМПИОНДАРЫ' },
    { k: 'week', l: 'Апта / топ', d: '4-ай 1-апта · МАТ-21' },
    { k: 'n1', l: '🥇 1-орын', d: 'Сәрсенбек Бақнұр', two: true }, { k: 's1', l: 'Балл', t: 'num', d: 188, mini: true },
    { k: 'n2', l: '🥈 2-орын', d: 'Оңғар Жаннұр', two: true }, { k: 's2', l: 'Балл', t: 'num', d: 181, mini: true },
    { k: 'n3', l: '🥉 3-орын', d: 'Қанат Азиза', two: true }, { k: 's3', l: 'Балл', t: 'num', d: 176, mini: true },
    { k: 'footer', l: 'Соңғы жазу', d: 'Келесі апта — сенің кезегің! 🔥' }
  ]
});
})();
