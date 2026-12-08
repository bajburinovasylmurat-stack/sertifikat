/* 5. МЕНІҢ ЖОЛЫМ — байқау нәтижелері тауға шығу жолы ретінде */
(() => {
const { seg, ease, clamp } = J;
const DUR = 13;
const X0 = 150, X1 = 900, YB = 1560, YT = 800;

function parseTests(s) {
  return String(s || '').split(/[;\n]+/).map(x => x.trim()).filter(Boolean).map((x, i) => {
    const m = x.match(/^(.*?)[\s:=–-]+\s*([\d.,]+)\s*$/); if (m) return { l: m[1].trim(), v: J.num(m[2]) };
    return { l: (i ? 'БТ ' + i : 'ДТ'), v: J.num(x) };
  });
}
function render(ctx, t, d, A) {
  const tests = d.tests.length ? d.tests : [{ l: 'ДТ', v: 0 }];
  const hi = Math.max(...tests.map(x => x.v), d.goal || 0); const lo = Math.max(0, Math.min(...tests.map(x => x.v)) - (hi - Math.min(...tests.map(x => x.v))) * .06 - 2);
  const Y = v => YB - (YB - YT) * (v - lo) / Math.max(1, hi - lo);
  const n = tests.length; const pts = tests.map((x, i) => ({ x: n === 1 ? 540 : X0 + (X1 - X0) * i / (n - 1), y: Y(x.v), ...x }));
  const tA = 1.6, tB = 8.6; const prog = ease(t, tA, tB, 'ioC') * (n - 1);
  const dawn = clamp(prog / Math.max(1, n - 1));
  // аспан: түннен таңға
  const sky = ctx.createLinearGradient(0, 0, 0, 1920);
  sky.addColorStop(0, J.mix('#060b24', '#2b1a6b', dawn)); sky.addColorStop(.5, J.mix('#12123a', '#c0407a', dawn)); sky.addColorStop(.8, J.mix('#1a1240', '#ffb347', dawn)); sky.addColorStop(1, J.mix('#0b0820', '#ffd27a', dawn));
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1080, 1920);
  // жұлдыздар
  const r = J.rng(8); for (let i = 0; i < 120; i++) { const x = r() * 1080, y = r() * 1200, s = r() * 2.5 + .5; ctx.fillStyle = `rgba(255,255,255,${(1 - dawn) * (.3 + .7 * Math.abs(Math.sin(t * (1 + r() * 2) + i)))})`; ctx.fillRect(x, y, s, s); }
  // күн шығады
  const sunY = 1500 - dawn * 700; const sg = ctx.createRadialGradient(780, sunY, 0, 780, sunY, 420); sg.addColorStop(0, `rgba(255,230,150,${.9 * dawn})`); sg.addColorStop(.25, `rgba(255,190,90,${.5 * dawn})`); sg.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, 1080, 1920);
  ctx.fillStyle = `rgba(255,240,200,${dawn})`; ctx.beginPath(); ctx.arc(780, sunY, 90, 0, 7); ctx.fill();
  // параллакс таулар
  const layers = [{ c: '#2a1d55', y: 1250, a: 160, f: .004, sp: 10 }, { c: '#1d1440', y: 1420, a: 120, f: .007, sp: 25 }];
  layers.forEach((L, k) => { ctx.fillStyle = J.mix(L.c, k ? '#6b2f5c' : '#9a4a6b', dawn * .6); ctx.beginPath(); ctx.moveTo(0, 1920); for (let x = 0; x <= 1080; x += 20) { const xx = x + t * L.sp; ctx.lineTo(x, L.y - Math.abs(Math.sin(xx * L.f) * L.a + Math.sin(xx * L.f * 2.7) * L.a * .4)); } ctx.lineTo(1080, 1920); ctx.closePath(); ctx.fill(); });
  // тақырып
  ctx.save(); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = J.F.brand(700, 96); J.kText(ctx, d.title || 'МЕНІҢ ЖОЛЫМ', 540, 250, t - .2, { stagger: .05, rise: 70 });
  ctx.font = J.F.brand(500, 46); ctx.fillStyle = 'rgba(255,255,255,.85)'; J.kText(ctx, d.name, 540, 330, t - .7, { stagger: .025 });
  ctx.font = J.F.brand(400, 34); ctx.fillStyle = 'rgba(255,255,255,.6)'; J.kText(ctx, d.sub || '', 540, 390, t - 1, { stagger: .02 }); ctx.restore();
  // мақсат сызығы
  if (d.goal) { const gy = Y(d.goal) - 30; ctx.save(); ctx.globalAlpha = ease(t, 1, 1.8); ctx.setLineDash([18, 14]); ctx.lineDashOffset = -t * 40; ctx.strokeStyle = '#FFD34E'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(60, gy); ctx.lineTo(1020, gy); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = J.F.brand(700, 30); ctx.fillStyle = '#FFD34E'; ctx.textAlign = 'left'; ctx.fillText('МАҚСАТ ' + d.goal, 60, gy - 16); ctx.restore(); }
  // тау-жол (сызылған бөлігі)
  const upto = prog; const path = []; for (let i = 0; i < n - 1; i++) { for (let k = 0; k <= 20; k++) { const u = k / 20; if (i + u > upto + 1e-6) break; const a = pts[i], b = pts[i + 1]; const ue = J.E.ioC(u); path.push([a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * ue]); } }
  if (n === 1) path.push([pts[0].x, pts[0].y]);
  // алдағы жол (бұлыңғыр үзік сызық)
  ctx.save(); ctx.globalAlpha = .35 * ease(t, .8, 1.6); ctx.setLineDash([4, 22]); ctx.lineCap = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.beginPath();
  for (let i = 0; i < n - 1; i++) for (let k = 0; k <= 20; k++) { const u = k / 20, a = pts[i], b = pts[i + 1]; const x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * J.E.ioC(u); (i || k) ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke(); ctx.restore();
  if (path.length > 1) {
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 12; ctx.shadowColor = 'rgba(255,255,255,.8)'; ctx.shadowBlur = 24; ctx.beginPath(); path.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.restore();
  }
  // нүктелер + жалаушалар
  pts.forEach((p, i) => {
    const at = tA + (tB - tA) * (n === 1 ? 0 : i / (n - 1)) * .98; const q = ease(t, at, at + .5, 'outBig'); if (q <= 0) return;
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(q, q);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.fill(); ctx.fillStyle = i === n - 1 ? '#FFD34E' : '#863E98'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.fill();
    // жалауша
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, -150); ctx.stroke();
    const fl = p.x > 760 ? -1 : 1; ctx.scale(fl, 1); const wv = Math.sin(t * 6 + i) * 8; ctx.fillStyle = i === n - 1 ? '#FFD34E' : '#fff'; ctx.beginPath(); ctx.moveTo(0, -150); ctx.quadraticCurveTo(70, -150 + wv, 130, -135); ctx.lineTo(130, -85); ctx.quadraticCurveTo(70, -100 + wv, 0, -90); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1a1024'; ctx.font = J.F.cond(700, 44); ctx.textAlign = 'center'; ctx.scale(fl, 1); ctx.fillText(J.count(t, at, at + .6, 0, p.v), 64 * fl, -100);
    ctx.fillStyle = '#fff'; ctx.font = J.F.brand(700, 30); ctx.textAlign = 'center'; ctx.fillText(p.l, 0, 62); ctx.restore();
    J.burst(ctx, t, at, { x: p.x, y: p.y, n: 12, speed: 500, seed: 40 + i, colors: ['#fff', '#FFD34E'], size: 16, life: .8 });
  });
  // альпинист (фото)
  if (path.length) { const [ax, ay] = path[path.length - 1]; const bob = Math.abs(Math.sin(t * 9)) * 10 * (t > tA && t < tB ? 1 : 0); const q = ease(t, tA - .5, tA);
    ctx.save(); ctx.globalAlpha = q; ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 20; J.avatar(ctx, A.photo, d.name, ax, ay - 240 - bob, 66, '#863E98', 7, '#fff'); ctx.restore(); }
  // нәтиже
  const first = tests[0].v, last = tests[n - 1].v, diff = Math.round((last - first) * 10) / 10; const reached = d.goal && last >= d.goal;
  const rq = ease(t, tB + .3, tB + .9, 'outBig');
  if (rq > 0) {
    ctx.save(); ctx.translate(540, 1730); ctx.scale(rq, rq); ctx.rotate(-.04);
    const txt = reached ? 'МАҚСАТҚА ЖЕТТІ! 🏁' : diff > 0 ? `+${diff} БАЛЛ ӨСІМ 🚀` : 'ШЫҢ АЛДА — ТОҚТАМА! ⛰️';
    ctx.font = J.F.brand(700, 64); const w = ctx.measureText(txt).width + 100; J.rr(ctx, -w / 2, -72, w, 130, 65); ctx.fillStyle = '#FFD34E'; ctx.fill(); ctx.fillStyle = '#1a1024'; ctx.textAlign = 'center'; ctx.fillText(txt, 0, 20); ctx.restore();
  }
  if (reached || diff > 0) { J.confetti(ctx, t, tB + .3, { x: pts[n - 1].x, y: pts[n - 1].y, n: 90, speed: 1700, spread: 2.4, seed: 6 }); }
  // отшашулар
  if (reached) for (let k = 0; k < 3; k++) { const ft = tB + .9 + k * .7, fx = [260, 820, 540][k], fy = [700, 640, 520][k]; const up = ease(t, ft - .5, ft); if (t > ft - .5 && t < ft) { ctx.fillStyle = '#fff'; ctx.fillRect(fx - 3, 1900 - (1900 - fy) * up, 6, 30); } J.burst(ctx, t, ft, { x: fx, y: fy, n: 36, speed: 700, seed: 50 + k, colors: ['#FFD34E', '#ff5fd2', '#4ed6ff', '#fff'], life: 1.4, size: 20 }); }
  ctx.save(); ctx.globalAlpha = ease(t, tB + 1.4, tB + 2); J.drawLogo(ctx, 540, 1820, 140); ctx.restore();
  J.grain(ctx, t, .05); J.vignette(ctx, .35);
}
function prep(v) { return { ...v, tests: parseTests(v.tests), max: J.num(v.max, 140), goal: J.num(v.goal, 0) }; }
SCENES.push({
  id: 'growth', title: 'Менің жолым', icon: '⛰️', desc: 'Байқау нәтижелері тауға шығу жолы: түннен таңға, жалаушалар, мақсат сызығы',
  w: 1080, h: 1920, dur: DUR, music: 'dream', photo: true,
  render: (ctx, t, v, A) => render(ctx, t, prep(v), A),
  cues: (v) => { const p = prep(v); const n = Math.max(1, p.tests.length); const c = [{ type: 'bell', t: .4, n: 72 }, { type: 'drop', t: 1.6 }];
    for (let i = 0; i < n; i++) c.push({ type: 'pop', t: 1.6 + 7 * (n === 1 ? 0 : i / (n - 1)) * .98, v: .2 });
    c.push({ type: 'riser', t: 8.9, len: 1.6 }, { type: 'hit', t: 8.9, v: .8 }, { type: 'chime', t: 9.1, n: 84 });
    const last = p.tests[n - 1]?.v || 0; if (p.goal && last >= p.goal) for (let k = 0; k < 3; k++) c.push({ type: 'boom', t: 9.5 + k * .7, v: .35 });
    return c; },
  fields: [
    { k: 'name', l: 'Аты-жөні', d: 'Сәрсенбек Бақнұр' },
    { k: 'title', l: 'Тақырып', d: 'МЕНІҢ ЖОЛЫМ' },
    { k: 'sub', l: 'Астындағы жазу', d: 'Байқау тест · ФИЗМАТ' },
    { k: 'tests', l: 'Нәтижелер (атауы: балл; …)', t: 'area', d: 'ДТ: 78; БТ 1: 92; БТ 2: 104; БТ 3: 118; Желтоқсан: 126' },
    { k: 'max', l: 'Максимум', t: 'num', d: 140, half: true },
    { k: 'goal', l: 'Мақсат', t: 'num', d: 120, half: true }
  ],
  batch: ['name', 'tests', 'goal']
});
})();
