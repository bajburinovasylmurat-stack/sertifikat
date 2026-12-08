/* 4. АНИМАЦИЯЛЫҚ СЕРТИФИКАТ — конверт, мөр сынады, есім сызылып жазылады, мөртаңба */
(() => {
const { seg, ease, clamp } = J;
const DUR = 12.5;
const CW = 900, CH = 1270;                         // сертификат өлшемі (A4 тәрізді)
const THEMES = {
  'Алтын':   { gold: '#c99a2e', gold2: '#f7e08a', ink: '#2a1d0a', bg: '#1a1208', bg2: '#3b2a10', wax: '#9e1b2a' },
  'Күлгін':  { gold: '#863E98', gold2: '#d9a6ff', ink: '#2a1036', bg: '#140820', bg2: '#3a1650', wax: '#863E98' },
  'Изумруд': { gold: '#1e8a5a', gold2: '#9ff0c6', ink: '#0d2a1d', bg: '#06140e', bg2: '#0f3424', wax: '#14603e' },
  'Түнгі':   { gold: '#3b6fd6', gold2: '#bcd3ff', ink: '#0e1a33', bg: '#050a18', bg2: '#122248', wax: '#2a4fb0' }
};
let paper = null;
function paperTex() {
  if (paper) return paper; paper = document.createElement('canvas'); paper.width = CW; paper.height = CH; const c = paper.getContext('2d');
  const g = c.createLinearGradient(0, 0, CW, CH); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#f3e9d6'); c.fillStyle = g; c.fillRect(0, 0, CW, CH);
  const r = J.rng(4); for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(120,90,40,${r() * .05})`; c.fillRect(r() * CW, r() * CH, 1 + r() * 2, 1 + r() * 2); }
  return paper;
}
function ornament(ctx, x, y, s, rot, col) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = col; ctx.lineWidth = 3;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(0, 20 + k * 16); ctx.lineTo(s - k * 22, 20 + k * 16); ctx.stroke(); ctx.beginPath(); ctx.moveTo(20 + k * 16, 0); ctx.lineTo(20 + k * 16, s - k * 22); ctx.stroke(); }
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(28, 28); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill();
  J.star(ctx, 34, 34, 14, 6, 4, 0); ctx.fill(); ctx.restore(); }
/* сертификаттың өзі; q — мазмұн анимациясы уақыты (сек) */
function certificate(ctx, d, T, q, t, A) {
  ctx.drawImage(paperTex(), 0, 0);
  // жиектер
  const bg = ctx.createLinearGradient(0, 0, CW, CH); bg.addColorStop(0, T.gold); bg.addColorStop(.5, T.gold2); bg.addColorStop(1, T.gold);
  ctx.strokeStyle = bg; ctx.lineWidth = 16; ctx.strokeRect(30, 30, CW - 60, CH - 60); ctx.lineWidth = 3; ctx.strokeRect(58, 58, CW - 116, CH - 116);
  ornament(ctx, 58, 58, 140, 0, T.gold); ornament(ctx, CW - 58, 58, 140, Math.PI / 2, T.gold); ornament(ctx, CW - 58, CH - 58, 140, Math.PI, T.gold); ornament(ctx, 58, CH - 58, 140, -Math.PI / 2, T.gold);
  // су белгісі
  ctx.save(); ctx.globalAlpha = .05; ctx.translate(CW / 2, CH * .58); ctx.rotate(-.5); ctx.fillStyle = T.ink; ctx.font = J.F.cond(700, 300); ctx.textAlign = 'center'; ctx.fillText('JUZ40', 0, 100); ctx.restore();
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  J.drawLogo(ctx, CW / 2, 120, 190, true);
  // СЕРТИФИКАТ
  ctx.fillStyle = T.ink; ctx.font = J.F.cond(700, 112); const a1 = ease(q, 0, .8);
  ctx.save(); ctx.globalAlpha = a1; const g2 = ctx.createLinearGradient(0, 220, 0, 340); g2.addColorStop(0, T.gold); g2.addColorStop(1, J.shade(T.gold, -.35)); ctx.fillStyle = g2;
  J.kText(ctx, 'СЕРТИФИКАТ', CW / 2, 350, q, { stagger: .05, rise: 30, sp: 10 }); ctx.restore();
  ctx.fillStyle = T.ink; ctx.font = J.F.brand(700, 38); ctx.globalAlpha = ease(q, .6, 1.2); J.spaced(ctx, (d.title || '').toUpperCase(), CW / 2, 420, 6); ctx.globalAlpha = 1;
  // фото (міндетті емес)
  let ny = 600;
  if (A.photo) { const pq = ease(q, .8, 1.5, 'outB'); ctx.save(); ctx.globalAlpha = clamp(pq * 2); ctx.translate(CW / 2, 545); ctx.scale(pq, pq); J.avatar(ctx, A.photo, d.name, 0, 0, 95, T.gold, 7, T.gold2); ctx.restore(); ny = 760; }
  ctx.fillStyle = J.rgba(T.ink, .7); ctx.font = J.F.brand(400, 32); ctx.globalAlpha = ease(q, 1, 1.5); ctx.fillText('Осы сертификат', CW / 2, ny - 110); ctx.globalAlpha = 1;
  // есім — қаламмен жазылғандай
  ctx.font = J.F.brand(700, 84); J.fit(ctx, d.name, CW - 180, 84, s => J.F.brand(700, s));
  J.drawText(ctx, d.name, CW / 2, ny, seg(q, 1.3, 3.3), { stroke: T.gold, fill: T.ink, lw: 2.5, dash: 4000 });
  // қалам ұшқыны
  const pen = seg(q, 1.3, 2.8); if (pen > 0 && pen < 1) { const w = ctx.measureText(d.name).width; J.sparkle(ctx, CW / 2 - w / 2 + w * pen, ny - 30 + Math.sin(pen * 40) * 20, 26, 1, T.gold2); }
  const lw = ease(q, 2.2, 3); ctx.strokeStyle = T.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(CW / 2 - 300 * lw, ny + 40); ctx.lineTo(CW / 2 + 300 * lw, ny + 40); ctx.stroke();
  ctx.fillStyle = J.rgba(T.ink, .65); ctx.font = J.F.brand(400, 30); ctx.globalAlpha = ease(q, 2.6, 3.1); ctx.fillText('иесіне беріледі', CW / 2, ny + 90); ctx.globalAlpha = 1;
  // мәтін
  ctx.font = J.F.brand(500, 36); ctx.fillStyle = T.ink; const lines = J.wrap(ctx, d.text || '', CW - 220);
  lines.slice(0, 4).forEach((l, i) => { ctx.globalAlpha = ease(q, 3 + i * .15, 3.5 + i * .15); ctx.fillText(l, CW / 2, ny + 180 + i * 52); }); ctx.globalAlpha = 1;
  // төменгі жол
  const by = CH - 170; ctx.globalAlpha = ease(q, 3.6, 4.2);
  ctx.textAlign = 'left'; ctx.font = J.F.brand(400, 26); ctx.fillStyle = J.rgba(T.ink, .6); ctx.fillText('Күні', 120, by - 50); ctx.font = J.F.brand(700, 34); ctx.fillStyle = T.ink; ctx.fillText(d.date || '', 120, by);
  ctx.textAlign = 'right'; ctx.font = J.F.brand(400, 26); ctx.fillStyle = J.rgba(T.ink, .6); ctx.fillText('Куратор', CW - 120, by - 50); ctx.font = J.F.brand(700, 34); ctx.fillStyle = T.ink; ctx.fillText(d.curator || '', CW - 120, by);
  // қолтаңба (ирек)
  const sg = seg(q, 3.8, 4.8); if (sg > 0) { ctx.save(); ctx.strokeStyle = '#1d3b8f'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); const x0 = CW - 360, y0 = by - 95; for (let i = 0; i <= 60 * sg; i++) { const u = i / 60; const x = x0 + u * 230, y = y0 + Math.sin(u * 14) * 18 * (1 - u * .5) + Math.cos(u * 5) * 8; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); }
  ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.font = J.F.brand(500, 24); ctx.fillStyle = J.rgba(T.ink, .5); ctx.fillText(d.group || '', CW / 2, CH - 90);
  // фольга жарқылы
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, CW, CH); ctx.clip(); J.shimmer(ctx, seg(t, 9.6, 10.8), 0, 0, CW, CH, .6, .16); ctx.restore();
}
/* мөртаңба */
function stamp(ctx, T, d) {
  ctx.save(); ctx.strokeStyle = T.wax; ctx.fillStyle = T.wax; ctx.globalAlpha *= .85; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.stroke();
  ctx.font = J.F.brand(700, 24); const txt = ' JUZ40 · ' + (d.stampText || 'ҮЗДІК') + ' · JUZ40 · ' + (d.stampText || 'ҮЗДІК') + ' ·'; const chars = [...txt];
  chars.forEach((c, i) => { ctx.save(); ctx.rotate(i / chars.length * Math.PI * 2); ctx.textAlign = 'center'; ctx.fillText(c, 0, -76); ctx.restore(); });
  J.star(ctx, 0, 0, 44, 20, 5); ctx.fill(); ctx.restore();
}
function render(ctx, t, d, A) {
  const T = THEMES[d.theme] || THEMES['Алтын'];
  const tStamp0 = 9.0; const [shx, shy] = J.shake(t, tStamp0, 18, .35); ctx.fillStyle = T.bg; ctx.fillRect(0, 0, 1080, 1920); ctx.translate(shx, shy);
  // барқыт фон
  const g = ctx.createRadialGradient(540, 900, 100, 540, 900, 1300); g.addColorStop(0, T.bg2); g.addColorStop(1, T.bg); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  J.rays(ctx, t, 540, 860, { color: T.gold2, a: .07 + .08 * ease(t, 4, 6), n: 20, speed: .05 });
  // шаң бөлшектері
  const r = J.rng(2); for (let i = 0; i < 60; i++) { const x = r() * 1080, y = (r() * 1920 - t * (20 + r() * 40)) % 1920, s = 1 + r() * 3; ctx.fillStyle = J.rgba(T.gold2, .25 + .25 * Math.sin(t * 2 + i)); ctx.fillRect(x, y < 0 ? y + 1920 : y, s, s); }
  const tOpen = 2.0, tOut = 3.1, tBig = 4.4, tStamp = 9.0;
  // конверт
  const envY = 1000 - (1 - ease(t, 0, 1.4, 'outB')) * 1400 + Math.sin(t * 1.8) * 8 * (1 - ease(t, tOpen, tOut)) + ease(t, tOut + .4, tBig, 'inC') * 1300;
  const EW = 900, EH = 600, ex = 540 - EW / 2, ey = envY - EH / 2;
  const certUp = ease(t, tOut - .3, tOut + .7, 'outC'), big = ease(t, tOut + .6, tBig + .2, 'ioC');
  // сертификат (конверт ішінен шығады → үлкейеді)
  const sc0 = .85, sc1 = .98; const s = sc0 + (sc1 - sc0) * big; const cyc = (envY + 270 - certUp * 760) * (1 - big) + 860 * big;
  const drawCert = () => {
    ctx.save(); ctx.translate(540, cyc); ctx.rotate((1 - big) * -.03 + Math.sin(t * .8) * .006 * big); ctx.scale(s, s);
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 20; ctx.fillStyle = '#fff'; ctx.fillRect(-CW / 2, -CH / 2, CW, CH); ctx.shadowColor = 'transparent';
    ctx.translate(-CW / 2, -CH / 2); certificate(ctx, d, T, t - tBig + .2, t, A); ctx.translate(CW / 2, CH / 2);
    // мөртаңба соғылады
    if (t > tStamp - .25) { const k = ease(t, tStamp - .25, tStamp, 'inQ'); ctx.save(); ctx.translate(0, 400); ctx.rotate(-.25); const ss = 2.6 - 1.6 * k; ctx.scale(ss, ss); ctx.globalAlpha = clamp(k * 1.4); stamp(ctx, T, d); ctx.restore(); }
    ctx.restore();
  };
  if (t < tBig + .4) {
    const fo = ease(t, tOpen, tOpen + .6, 'outC'); const fy = Math.cos(fo * Math.PI);
    const flap = () => { ctx.save(); ctx.translate(540, ey); ctx.scale(1, fy || .001);
      const fg = ctx.createLinearGradient(0, 0, 0, EH * .55); fg.addColorStop(0, J.shade(T.gold, fy > 0 ? .1 : -.3)); fg.addColorStop(1, J.shade(T.gold, fy > 0 ? -.2 : -.5)); ctx.fillStyle = fg;
      ctx.beginPath(); ctx.moveTo(-EW / 2, 0); ctx.lineTo(EW / 2, 0); ctx.lineTo(0, EH * .55); ctx.closePath(); ctx.fill(); ctx.restore(); };
    const pocket = () => { ctx.save(); const pg = ctx.createLinearGradient(0, ey, 0, ey + EH); pg.addColorStop(0, J.shade(T.gold, -.1)); pg.addColorStop(1, J.shade(T.gold, -.4)); ctx.fillStyle = pg;
      ctx.beginPath(); ctx.moveTo(ex, ey + EH * .35); ctx.lineTo(540, ey + EH * .7); ctx.lineTo(ex + EW, ey + EH * .35); ctx.lineTo(ex + EW, ey + EH - 16); ctx.quadraticCurveTo(ex + EW, ey + EH, ex + EW - 16, ey + EH); ctx.lineTo(ex + 16, ey + EH); ctx.quadraticCurveTo(ex, ey + EH, ex, ey + EH - 16); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = .25; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); };
    // артқы қабат
    ctx.save(); ctx.fillStyle = J.shade(T.gold, -.5); J.rr(ctx, ex, ey, EW, EH, 16); ctx.fill(); ctx.restore();
    if (fy < 0) flap();
    if (big > .02) { pocket(); drawCert(); }
    else { if (certUp > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1080, ey + EH - 10); ctx.clip(); drawCert(); ctx.restore(); } pocket(); }
    if (fy >= 0) flap();
    // балауыз мөр
    if (t < tOpen + .8) {
      const crackT = seg(t, 1.5, tOpen); const sy = ey + EH * .5;
      for (let half = 0; half < 2; half++) {
        const sgn = half ? 1 : -1, fall = Math.max(0, t - tOpen); ctx.save(); ctx.translate(540 + sgn * fall * 160, sy + fall * fall * 1600); ctx.rotate(sgn * fall * 3);
        ctx.beginPath(); ctx.rect(half ? 0 : -100, -100, 100, 200); ctx.clip();
        ctx.fillStyle = T.wax; ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 16; ctx.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28, rr = 78 + (i % 2) * 6; i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent';
        ctx.fillStyle = J.shade(T.wax, .25); ctx.beginPath(); ctx.arc(0, 0, 54, 0, 7); ctx.fill(); ctx.fillStyle = J.shade(T.wax, -.35); ctx.font = J.F.cond(700, 64); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('J', 0, 4);
        ctx.restore();
      }
      if (crackT > 0 && crackT < 1) { ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.globalAlpha = crackT; ctx.beginPath(); ctx.moveTo(540, sy - 80); ctx.lineTo(530, sy - 20); ctx.lineTo(550, sy + 20); ctx.lineTo(540, sy + 80); ctx.stroke(); ctx.restore(); J.sparkle(ctx, 540, sy, 60 * crackT, crackT, '#fff'); }
    }
  } else drawCert();
  // мөртаңба соққысы
  J.shock(ctx, t, tStamp, 540, 860 + 400 * .98, { r: 300, color: T.wax, width: 18, life: .5 });
  J.burst(ctx, t, tBig + .1, { x: 540, y: 860, n: 30, speed: 1400, seed: 7, colors: [T.gold2, '#fff'] });
  J.sparkles(ctx, t, { x: 540, y: 860, w: 1000, h: 1400, n: 22, seed: 4, a: ease(t, tBig, tBig + 1) * .9, color: T.gold2, size: 18 });
  if (t > 10.2) J.confettiRain(ctx, t, { n: 40, a: ease(t, 10.2, 11), colors: [T.gold, T.gold2, '#fff'], seed: 5 });
  // жоғарғы жазу
  ctx.save(); ctx.globalAlpha = ease(t, .3, 1) * (1 - ease(t, tOut, tOut + .5)); ctx.textAlign = 'center'; ctx.fillStyle = T.gold2; ctx.font = J.F.brand(500, 48); ctx.fillText('Саған хат келді ✉️', 540, 300); ctx.font = J.F.brand(700, 62); ctx.fillStyle = '#fff'; ctx.fillText(d.name, 540, 380); ctx.restore();
  ctx.save(); ctx.globalAlpha = ease(t, 10.5, 11.2); ctx.textAlign = 'center'; ctx.fillStyle = T.gold2; ctx.font = J.F.brand(700, 54); ctx.fillText(d.footer || 'Құттықтаймыз! 🎉', 540, 1720); J.drawLogo(ctx, 540, 1780, 140); ctx.restore();
  J.grain(ctx, t, .05); J.vignette(ctx, .5);
}
SCENES.push({
  id: 'cert', title: 'Тірі сертификат', icon: '📜', desc: 'Конверт ашылады, мөр сынады, есім қаламмен жазылады, мөртаңба соғылады',
  w: 1080, h: 1920, dur: DUR, music: 'epic', photo: true, photoOptional: true,
  render, still: { t: 12, crop: { x: 540 - CW * .98 / 2, y: 860 - CH * .98 / 2, w: CW * .98, h: CH * .98 }, label: 'PNG (тек сертификат)' },
  cues: () => [{ type: 'bell', t: .5, n: 76 }, { type: 'riser', t: 2, len: 1.2 }, { type: 'pop', t: 2.0, v: .3 }, { type: 'whoosh', t: 3.2 }, { type: 'drop', t: 4.4 }, { type: 'boom', t: 4.4, v: .5 }, { type: 'chime', t: 4.6 },
    { type: 'riser', t: 9, len: 1.4 }, { type: 'hit', t: 9.0, v: 1, rise: 1 }, { type: 'chime', t: 10.5, n: 84 }],
  fields: [
    { k: 'name', l: 'Аты-жөні', d: 'Сәрсенбек Бақнұр' },
    { k: 'title', l: 'Атағы', d: 'Айдың үздік оқушысы' },
    { k: 'text', l: 'Мәтін', t: 'area', d: '3-айдағы тынымсыз еңбегің, тапсырмаларды уақытында орындағаның және байқау тестегі жоғары нәтижең үшін.' },
    { k: 'date', l: 'Күні', d: '09.12.2026', half: true },
    { k: 'curator', l: 'Куратор', d: 'Асылмұрат', half: true },
    { k: 'group', l: 'Топ / курс', d: 'JUZ40 · МАТ-21' },
    { k: 'theme', l: 'Түсі', t: 'sel', o: Object.keys(THEMES), d: 'Алтын', half: true },
    { k: 'stampText', l: 'Мөртаңба сөзі', d: 'ҮЗДІК', half: true },
    { k: 'footer', l: 'Соңғы жазу', d: 'Құттықтаймыз! 🎉' }
  ],
  batch: ['name', 'title', 'text']
});
})();
