/* 6. ЖЕТІСТІК АШЫЛДЫ — ойындағыдай бейдж + XP */
(() => {
const { seg, ease, clamp } = J;
const DUR = 9;
const PRESETS = {
  'Отты серия':      { e: '🔥', d: 'Бір апта бойы барлық тапсырманы уақытында тапсырды', c: '#ff6b2c' },
  'Мінсіз апта':     { e: '💎', d: 'Аптаның барлық тапсырмасынан максимал балл', c: '#4ed6ff' },
  'Байқау шыңы':     { e: '🏔️', d: 'Байқау тестте жеке рекорд жаңартты', c: '#7b8cff' },
  'Ерте құс':        { e: '🐦', d: 'Үй жұмысын топта бірінші болып тапсырды', c: '#8cff6b' },
  'Тоқтаусыз':       { e: '⚡', d: '30 күн қатарынан бірде-бір сабақ қалдырмады', c: '#ffd34e' },
  'Білім алыбы':     { e: '🧠', d: 'Quiz-дерде апталық ең жоғары нәтиже', c: '#ff5fd2' },
  'Қателерден сабақ': { e: '🛠️', d: 'Қатемен жұмысты толық әрі сапалы орындады', c: '#22c39a' },
  'Көшбасшы':        { e: '👑', d: 'Апталық жалпы рейтингте 1-орын', c: '#ffc23d' },
  'Командалық рух':  { e: '🤝', d: 'Топ достарына көмектесіп, үлгі көрсетті', c: '#ff8a8a' }
};
const RAR = {
  'Кәдімгі':   { c: '#9aa7b4', n: 1 }, 'Сирек': { c: '#3d9bff', n: 2 }, 'Эпикалық': { c: '#b55bff', n: 3 }, 'Аңыз': { c: '#ffb12b', n: 4 }
};
function shieldPath(ctx, r) { ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * .87, -r * .55); ctx.lineTo(r * .87, r * .25); ctx.quadraticCurveTo(r * .7, r * .8, 0, r * 1.08); ctx.quadraticCurveTo(-r * .7, r * .8, -r * .87, r * .25); ctx.lineTo(-r * .87, -r * .55); ctx.closePath(); }
function render(ctx, t, d) {
  const P = PRESETS[d.preset] || PRESETS['Отты серия']; const R = RAR[d.rarity] || RAR['Эпикалық'];
  const col = d.color || P.c, emo = d.icon || P.e;
  const tIn = 1.0, tLand = 2.4;
  J.aurora(ctx, t, [col, R.c, '#1a0b3a'], '#05030a', { a: .35 * ease(t, 0, 2) });
  // импульс шеңберлері
  for (let k = 0; k < 4; k++) { const ph = ((t - tLand) * .6 + k / 4) % 1; if (t > tLand) { ctx.save(); ctx.globalAlpha = (1 - ph) * .35; ctx.strokeStyle = R.c; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(540, 900, 300 + ph * 600, 0, 7); ctx.stroke(); ctx.restore(); } }
  J.rays(ctx, t, 540, 900, { color: R.c, a: .22 * ease(t, tLand, tLand + .6), n: 12 + R.n * 2, speed: .25, len: 1300 });
  // тақырып: глитч
  ctx.save(); ctx.textAlign = 'center'; const ga = ease(t, .1, .5); const gl = t < 1 ? Math.round(Math.sin(t * 50) * 12 * (1 - t)) : 0;
  ctx.font = J.F.brand(700, 70); ctx.globalAlpha = ga;
  ctx.fillStyle = '#ff2f6d'; ctx.fillText('ЖЕТІСТІК АШЫЛДЫ', 540 + gl, 290); ctx.fillStyle = '#2fe6ff'; ctx.fillText('ЖЕТІСТІК АШЫЛДЫ', 540 - gl, 290); ctx.fillStyle = '#fff'; ctx.fillText('ЖЕТІСТІК АШЫЛДЫ', 540, 290);
  ctx.font = J.F.brand(500, 34); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillText('🔓 ' + (d.date || ''), 540, 350); ctx.restore();
  // бейдж: 3D айналып келеді
  const sp = ease(t, tIn - .6, tLand, 'outC'); const ang = (1 - sp) * Math.PI * 6; const cs = Math.cos(ang);
  const sc = .2 + .8 * ease(t, tIn - .6, tLand, 'outBig') + .04 * Math.sin(t * 2) * ease(t, tLand, tLand + 1);
  ctx.save(); ctx.translate(540, 900 + Math.sin(t * 1.5) * 12 * ease(t, tLand, tLand + 1)); ctx.scale(sc * Math.max(.03, Math.abs(cs)), sc);
  ctx.globalAlpha = ease(t, tIn - .6, tIn);
  ctx.shadowColor = J.rgba(R.c, .9); ctx.shadowBlur = 100;
  // сыртқы жиек
  const ring = ctx.createLinearGradient(-300, -300, 300, 300); ring.addColorStop(0, J.shade(R.c, .6)); ring.addColorStop(.5, R.c); ring.addColorStop(1, J.shade(R.c, -.4));
  ctx.fillStyle = ring; shieldPath(ctx, 330); ctx.fill(); ctx.shadowColor = 'transparent';
  const inner = ctx.createRadialGradient(-60, -120, 20, 0, 0, 380); inner.addColorStop(0, J.shade(col, .35)); inner.addColorStop(1, J.shade(col, -.55));
  ctx.fillStyle = inner; shieldPath(ctx, 290); ctx.fill();
  // ішкі өрнек
  ctx.save(); shieldPath(ctx, 290); ctx.clip(); ctx.globalAlpha = .15; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; for (let i = 1; i < 8; i++) { J.poly(ctx, 0, -10, i * 50, 6, t * .3 * (i % 2 ? 1 : -1)); ctx.stroke(); }
  ctx.globalAlpha = 1; J.shimmer(ctx, (t * .4) % 1.5, -300, -330, 600, 700, .8, .15); ctx.restore();
  if (cs > 0) J.emoji(ctx, emo, 0, -10, 250 * ease(t, tLand - .3, tLand + .3, 'outBig') || 1);
  else { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = J.F.cond(700, 160); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 0); }
  // жұлдыздар (сирек деңгейі)
  ctx.fillStyle = '#fff'; for (let i = 0; i < R.n; i++) { const x = (i - (R.n - 1) / 2) * 70, q = ease(t, tLand + .5 + i * .15, tLand + .8 + i * .15, 'outBig'); ctx.save(); ctx.translate(x, 260); ctx.scale(q, q); J.star(ctx, 0, 0, 30, 13); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); }
  ctx.restore();
  J.flash(ctx, t, tLand, .35, '#fff', .7);
  J.shock(ctx, t, tLand, 540, 900, { r: 800, color: R.c, width: 36 });
  J.burst(ctx, t, tLand, { x: 540, y: 900, n: 40, speed: 1500, seed: 3, colors: [R.c, '#fff', col], size: 28, life: 1.5 });
  // атауы, сирек деңгейі, сипаттама
  ctx.save(); ctx.textAlign = 'center';
  const rq = ease(t, tLand + .4, tLand + .8, 'outBig'); ctx.save(); ctx.translate(540, 1370); ctx.scale(rq, rq); ctx.font = J.F.brand(700, 34); const rl = (d.rarity || 'Эпикалық').toUpperCase(); const rw = ctx.measureText(rl).width + 70; J.rr(ctx, -rw / 2, -42, rw, 64, 32); ctx.fillStyle = R.c; ctx.fill(); ctx.fillStyle = '#fff'; J.spaced(ctx, rl, 0, 2, 5); ctx.restore();
  const name = d.custom || d.preset; ctx.fillStyle = '#fff'; J.fit(ctx, name.toUpperCase(), 980, 100, s => J.F.cond(700, s)); J.kText(ctx, name.toUpperCase(), 540, 1500, t - tLand - .6, { stagger: .04, rise: 60 });
  ctx.font = J.F.brand(400, 40); ctx.fillStyle = 'rgba(255,255,255,.8)'; const ls = J.wrap(ctx, d.desc || P.d, 900); ls.slice(0, 3).forEach((l, i) => { ctx.globalAlpha = ease(t, tLand + 1 + i * .12, tLand + 1.5 + i * .12); ctx.fillText(l, 540, 1580 + i * 54); });
  ctx.restore();
  // XP жолағы + оқушы
  const xq = ease(t, tLand + 1.6, tLand + 2.1); ctx.save(); ctx.globalAlpha = xq; const y = 1760;
  J.avatar(ctx, null, d.name, 170, y, 46, J.PURPLE, 4, '#fff');
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = J.F.brand(700, 38); J.fit(ctx, d.name, 560, 38, s => J.F.brand(700, s)); ctx.fillText(d.name, 240, y - 14);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; J.rr(ctx, 240, y + 8, 560, 22, 11); ctx.fill();
  const fill = ease(t, tLand + 2, tLand + 3.4, 'outC'); const xg = ctx.createLinearGradient(240, 0, 800, 0); xg.addColorStop(0, col); xg.addColorStop(1, R.c); ctx.fillStyle = xg; J.rr(ctx, 240, y + 8, 560 * (.25 + .7 * fill), 22, 11); ctx.fill();
  ctx.textAlign = 'right'; ctx.font = J.F.cond(700, 60); ctx.fillStyle = R.c; ctx.fillText('+' + J.count(t, tLand + 2, tLand + 3.4, 0, J.num(d.xp, 250)) + ' XP', 1010, y + 26);
  ctx.restore();
  J.sparkles(ctx, t, { x: 540, y: 900, w: 1000, h: 1100, n: 24, seed: 8, a: ease(t, tLand, tLand + 1), color: '#fff', size: 18 });
  ctx.save(); ctx.globalAlpha = ease(t, 1, 2) * .85; J.drawLogo(ctx, 540, 110, 150); ctx.restore();
  J.grain(ctx, t, .06); J.vignette(ctx, .5);
}
SCENES.push({
  id: 'badge', title: 'Жетістік ашылды', icon: '🏅', desc: 'Ойындағыдай бейдж: глитч, 3D айналу, сирек деңгейі, +XP',
  w: 1080, h: 1920, dur: DUR, music: 'energy',
  render,
  cues: () => [{ type: 'riser', t: 2.4, len: 1.8 }, { type: 'whoosh', t: 1.2 }, { type: 'whoosh', t: 1.8 }, { type: 'hit', t: 2.4, v: .9, rise: .1 }, { type: 'chime', t: 2.5, n: 84 }, { type: 'drop', t: 2.4 },
    { type: 'pop', t: 3.0, v: .15 }, { type: 'pop', t: 3.15, v: .15 }, { type: 'pop', t: 3.3, v: .15 }, { type: 'ticks', t: 4.4, n: 16, len: 1.4 }, { type: 'coin', t: 5.8 }],
  fields: [
    { k: 'name', l: 'Аты-жөні', d: 'Сәрсенбек Бақнұр' },
    { k: 'preset', l: 'Жетістік', t: 'sel', o: Object.keys(PRESETS), d: 'Отты серия' },
    { k: 'custom', l: 'Өз атауың (міндетті емес)', d: '' },
    { k: 'desc', l: 'Сипаттама (бос = дайын мәтін)', t: 'area', d: '' },
    { k: 'rarity', l: 'Сирек деңгейі', t: 'sel', o: Object.keys(RAR), d: 'Эпикалық', half: true },
    { k: 'xp', l: 'XP', t: 'num', d: 250, half: true },
    { k: 'icon', l: 'Белгі (эмодзи, бос = дайын)', d: '', half: true },
    { k: 'date', l: 'Күні', d: '09.12.2026', half: true }
  ],
  batch: ['name', 'preset', 'rarity', 'xp', 'desc']
});
})();
