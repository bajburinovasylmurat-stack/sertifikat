/* JUZ40 Studio — ортақ анимация құралдары (Canvas 2D, уақытқа тәуелді, күйсіз) */
(() => {
const J = window.J = {};
J.W = 1080; J.H = 1920; J.FPS = 30;
J.PURPLE = '#863E98';
J.SUBJECTS = {
  'Математика': '#1B36B0', 'Физика': '#863E98', 'Химия': '#007EFF', 'Биология': '#1E9E5A',
  'География': '#E07A1F', 'Информатика': '#00A6A6', 'Ағылшын тілі': '#D6336C', 'Қазақстан тарихы': '#B5522B',
  'Дүниежүзі тарихы': '#8C5A2B', 'Құқық': '#5B5F97', 'Қазақ тілі': '#0E7C86', 'Әдебиет': '#A23B72',
  'Математикалық сауаттылық': '#3949AB', 'Оқу сауаттылығы': '#2E7D32', 'Шығармашылық': '#F2994A'
};

const clamp = J.clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
J.lerp = (a, b, t) => a + (b - a) * t;
J.seg = (t, a, b) => clamp((t - a) / (b - a));           // 0..1 бөлігі
J.E = {
  lin: x => x,
  inQ: x => x * x,
  outQ: x => 1 - (1 - x) * (1 - x),
  inC: x => x * x * x,
  outC: x => 1 - Math.pow(1 - x, 3),
  ioC: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  outE: x => x === 1 ? 1 : 1 - Math.pow(2, -10 * x),
  inE: x => x === 0 ? 0 : Math.pow(2, 10 * x - 10),
  ioE: x => x === 0 ? 0 : x === 1 ? 1 : x < .5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2,
  outB: x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  outBig: x => { const c1 = 2.6, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  outEl: x => x === 0 ? 0 : x === 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - .75) * (2 * Math.PI) / 3) + 1,
  outBounce: x => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; }
};
J.ease = (t, a, b, fn = 'outC') => J.E[fn](J.seg(t, a, b));

/* детерминирленген кездейсоқ сандар */
J.rng = seed => { let s = seed >>> 0 || 1; return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
J.hash = str => { let h = 2166136261; for (const c of String(str)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

/* түстер */
J.hex = (h) => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
J.rgba = (h, a = 1) => { const [r, g, b] = J.hex(h); return `rgba(${r},${g},${b},${a})`; };
J.mix = (h1, h2, t) => { const a = J.hex(h1), b = J.hex(h2); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
J.shade = (h, t) => t > 0 ? J.mix(h, '#ffffff', t) : J.mix(h, '#000000', -t);

/* қаріптер */
J.F = {
  brand: (w, s) => `${w} ${s}px JUZ40`,
  cond: (w, s) => `${w} ${s}px JZCond`,          // Oswald (айнымалы салмақ)
  body: (w, s) => `${w} ${s}px JZBody`,          // Montserrat
  num: (s) => `900 ${s}px JZNum`,
  bebas: (s) => `700 ${s}px JZBebas`
};
J.loadFonts = () => Promise.all(['400 40px JUZ40', '500 40px JUZ40', '700 40px JUZ40', '700 40px JZCond', '300 40px JZBody', '600 40px JZBody', '700 40px JZBody', '900 40px JZNum', '700 40px JZBebas']
  .map(f => document.fonts.load(f, 'АӘҒҚҢӨҰҮІҺаәғ0123456789')));

/* мәтін */
J.fit = (ctx, text, maxW, size, fontFn) => { let s = size; ctx.font = fontFn(s); while (s > 8 && ctx.measureText(text).width > maxW) { s -= 2; ctx.font = fontFn(s); } return s; };
J.wrap = (ctx, text, maxW) => {
  const out = []; for (const para of String(text).split('\n')) {
    let line = ''; for (const w of para.split(/\s+/)) { const tst = line ? line + ' ' + w : w; if (ctx.measureText(tst).width > maxW && line) { out.push(line); line = w; } else line = tst; }
    out.push(line);
  } return out;
};
J.spaced = (ctx, text, x, y, sp, align = 'center') => {
  const chars = [...text]; const ws = chars.map(c => ctx.measureText(c).width); const tot = ws.reduce((a, b) => a + b, 0) + sp * (chars.length - 1);
  let cx = align === 'center' ? x - tot / 2 : align === 'right' ? x - tot : x; const old = ctx.textAlign; ctx.textAlign = 'left';
  chars.forEach((c, i) => { ctx.fillText(c, cx, y); cx += ws[i] + sp; }); ctx.textAlign = old; return tot;
};
/* әріптеп шығатын кинетикалық мәтін; p — басталғаннан бергі секунд */
J.kText = (ctx, text, x, y, p, o = {}) => {
  const st = o.stagger ?? .035, dur = o.dur ?? .5, rise = o.rise ?? 60, align = o.align || 'center', sp = o.sp || 0;
  if (p <= 0) return;
  const chars = [...String(text)]; const ws = chars.map(c => ctx.measureText(c).width); const tot = ws.reduce((a, b) => a + b, 0) + sp * Math.max(0, chars.length - 1);
  let cx = align === 'center' ? x - tot / 2 : align === 'right' ? x - tot : x;
  ctx.save(); ctx.textAlign = 'left'; const a0 = ctx.globalAlpha;
  chars.forEach((c, i) => {
    const q = J.seg(p - i * st, 0, dur); if (q > 0) {
      const e = J.E[o.ease || 'outB'](q);
      ctx.globalAlpha = a0 * clamp(q * 2.2);
      ctx.save(); ctx.translate(cx + ws[i] / 2, y + (1 - e) * rise);
      if (o.rot) ctx.rotate((1 - e) * o.rot);
      if (o.scale) { const s = .3 + .7 * e; ctx.scale(s, s); }
      ctx.fillText(c, -ws[i] / 2, 0); ctx.restore();
    }
    cx += ws[i] + sp;
  });
  ctx.restore();
};
/* сан санағыш */
J.count = (t, a, b, from, to, fn = 'outC') => Math.round(from + (to - from) * J.ease(t, a, b, fn));
J.countF = (t, a, b, from, to, d = 1, fn = 'outC') => (from + (to - from) * J.ease(t, a, b, fn)).toFixed(d);

/* пішіндер */
J.rr = (ctx, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
J.poly = (ctx, cx, cy, r, n, rot = -Math.PI / 2) => { ctx.beginPath(); for (let i = 0; i < n; i++) { const a = rot + i * 2 * Math.PI / n; i ? ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)) : ctx.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } ctx.closePath(); };
J.star = (ctx, cx, cy, r1, r2, n = 5, rot = -Math.PI / 2) => { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = rot + i * Math.PI / n; i ? ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)) : ctx.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } ctx.closePath(); };

/* суреттер */
J.cover = (ctx, img, x, y, w, h, fx = .5, fy = .35) => {
  const iw = img.width, ih = img.height, s = Math.max(w / iw, h / ih), dw = iw * s, dh = ih * s;
  ctx.drawImage(img, x + (w - dw) * fx, y + (h - dh) * fy, dw, dh);
};
J.initials = name => String(name || '?').trim().split(/\s+/).slice(0, 2).map(s => [...s][0] || '').join('').toUpperCase();
/* дөңгелек аватар: фото болмаса — инициалдар */
J.avatar = (ctx, photo, name, cx, cy, r, color = J.PURPLE, ring = 0, ringColor = '#fff') => {
  ctx.save();
  if (ring) { ctx.beginPath(); ctx.arc(cx, cy, r + ring, 0, 7); ctx.fillStyle = ringColor; ctx.fill(); }
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
  if (photo) {
    const g = ctx.createLinearGradient(0, cy - r, 0, cy + r); g.addColorStop(0, J.shade(color, .25)); g.addColorStop(1, J.shade(color, -.35));
    ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    const im = photo.img; if (photo.cut && photo.box) {
      const b = photo.box, s = (2.15 * r) / b.w; const dw = b.w * s;
      ctx.drawImage(im, b.x, b.y, b.w, b.h, cx - dw / 2, cy - r * .78, dw, b.h * s);
    } else J.cover(ctx, im, cx - r, cy - r, 2 * r, 2 * r, .5, .3);
  } else {
    const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, J.shade(color, .3)); g.addColorStop(1, J.shade(color, -.3));
    ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = J.F.brand(700, r * .8); ctx.fillText(J.initials(name), cx, cy + r * .05);
  }
  ctx.restore();
};
/* кесілген фото (фонсыз) — табанымен (bx, by) нүктесіне, биіктігі h */
J.cutout = (ctx, photo, bx, by, h, align = 'bottom') => {
  if (!photo) return null; const im = photo.img, b = photo.box || { x: 0, y: 0, w: im.width, h: im.height };
  const s = h / b.h, w = b.w * s; const y = align === 'bottom' ? by - h : by;
  ctx.drawImage(im, b.x, b.y, b.w, b.h, bx - w / 2, y, w, h); return { x: bx - w / 2, y, w, h };
};

/* фон: ақырын қозғалатын түсті дақтар (aurora) */
J.aurora = (ctx, t, cols, base = '#0b0614', o = {}) => {
  const W = o.w || J.W, H = o.h || J.H; ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = o.mode || 'screen';
  cols.forEach((c, i) => {
    const ph = i * 2.1 + (o.seed || 0);
    const x = W * (.5 + .42 * Math.sin(t * .23 * (1 + i * .17) + ph)), y = H * (.5 + .4 * Math.cos(t * .19 * (1 + i * .11) + ph * 1.3));
    const r = (o.r || .75) * Math.max(W, H) * (.7 + .15 * Math.sin(t * .5 + i));
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, J.rgba(c, o.a ?? .55)); g.addColorStop(1, J.rgba(c, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  });
  ctx.restore();
};
/* шу (grain) */
let grainC = null;
J.grain = (ctx, t, a = .06) => {
  if (!grainC) { grainC = document.createElement('canvas'); grainC.width = grainC.height = 256; const g = grainC.getContext('2d'); const d = g.createImageData(256, 256); const r = J.rng(7); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }
  ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'overlay';
  const f = Math.floor(t * 24), r = J.rng(f + 1); ctx.translate(-r() * 256, -r() * 256);
  ctx.fillStyle = ctx.createPattern(grainC, 'repeat'); ctx.fillRect(0, 0, J.W + 256, J.H + 256); ctx.restore();
};
/* виньетка */
J.vignette = (ctx, a = .55, w = J.W, h = J.H) => { const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); };

/* бөлшектер (күйсіз: t бойынша аналитикалық есеп) */
const CONF = ['#FFD34E', '#FF5C8A', '#4ED6FF', '#8CFF6B', '#B77BFF', '#ffffff', '#FF8A3D'];
J.confetti = (ctx, t, t0, o = {}) => {
  const dt = t - t0; if (dt < 0) return; const n = o.n || 140, r = J.rng(o.seed || 3), g = o.g ?? 1500, life = o.life || 4.5;
  const cols = o.colors || CONF;
  for (let i = 0; i < n; i++) {
    const ang = (o.angle ?? -Math.PI / 2) + (r() - .5) * (o.spread ?? 1.4), sp = (o.speed || 1900) * (.45 + r() * .75);
    const delay = r() * (o.stagger || .15), d = dt - delay; const c = cols[Math.floor(r() * cols.length)]; const sz = (o.size || 18) * (.6 + r() * .8);
    const spin = (r() - .5) * 14, wob = r() * 6.28, drag = .8 + r() * .5, kind = r();
    if (d < 0 || d > life) continue;
    const k = 1.6 * drag; const ef = (1 - Math.exp(-k * d)) / k;            // ауа кедергісі
    const x = o.x + Math.cos(ang) * sp * ef + Math.sin(d * 3 + wob) * 30 * d;
    const y = o.y + Math.sin(ang) * sp * ef + g * .5 * d * d * .55;
    if (y > (o.floor || J.H + 50)) continue;
    ctx.save(); ctx.globalAlpha = clamp((life - d) / .6); ctx.translate(x, y); ctx.rotate(spin * d);
    ctx.scale(1, Math.cos(d * (4 + spin)) * .9 + .1 * Math.sign(Math.cos(d * (4 + spin)) || 1)); ctx.fillStyle = c;
    if (kind < .55) ctx.fillRect(-sz / 2, -sz / 4, sz, sz / 2); else if (kind < .8) { ctx.beginPath(); ctx.arc(0, 0, sz / 3, 0, 7); ctx.fill(); } else { J.star(ctx, 0, 0, sz / 2, sz / 4.5, 5); ctx.fill(); }
    ctx.restore();
  }
};
/* жоғарыдан жауған конфетти (үнемі) */
J.confettiRain = (ctx, t, o = {}) => {
  const n = o.n || 70, r = J.rng(o.seed || 11), cols = o.colors || CONF;
  for (let i = 0; i < n; i++) {
    const x0 = r() * J.W, sp = 160 + r() * 260, ph = r() * 20, sz = 10 + r() * 16, c = cols[Math.floor(r() * cols.length)], spin = r() * 6;
    const y = ((t * sp + ph * 200) % (J.H + 200)) - 100; const x = x0 + Math.sin(t * 1.3 + ph) * 60;
    ctx.save(); ctx.globalAlpha = o.a ?? .9; ctx.translate(x, y); ctx.rotate(t * spin + ph); ctx.scale(1, Math.cos(t * 5 + ph)); ctx.fillStyle = c; ctx.fillRect(-sz / 2, -sz / 4, sz, sz / 2); ctx.restore();
  }
};
/* жылтыр (sparkle) */
J.sparkle = (ctx, x, y, s, a = 1, col = '#fff') => {
  if (a <= 0 || s <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.quadraticCurveTo(0, 0, s, 0); ctx.quadraticCurveTo(0, 0, 0, s); ctx.quadraticCurveTo(0, 0, -s, 0); ctx.quadraticCurveTo(0, 0, 0, -s); ctx.fill(); ctx.restore();
};
J.sparkles = (ctx, t, o = {}) => {
  const r = J.rng(o.seed || 5), n = o.n || 30;
  for (let i = 0; i < n; i++) {
    const x = o.x + (r() - .5) * o.w, y = o.y + (r() - .5) * o.h, ph = r() * 6.28, sp = 1.5 + r() * 2.5, s = (o.size || 16) * (.5 + r());
    const a = Math.max(0, Math.sin(t * sp + ph)); J.sparkle(ctx, x, y, s * a, a * (o.a ?? 1), o.color || '#fff');
  }
};
/* ұшқын жарылысы (жұлдызшалар) */
J.burst = (ctx, t, t0, o = {}) => {
  const d = t - t0; if (d < 0 || d > (o.life || 1.2)) return; const r = J.rng(o.seed || 9), n = o.n || 24, life = o.life || 1.2;
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, sp = (o.speed || 900) * (.4 + r() * .8), k = 3; const ef = (1 - Math.exp(-k * d)) / k;
    const x = o.x + Math.cos(a) * sp * ef, y = o.y + Math.sin(a) * sp * ef + 200 * d * d; const s = (o.size || 22) * (1 - d / life);
    J.sparkle(ctx, x, y, s, clamp(1 - d / life + .2), o.colors ? o.colors[i % o.colors.length] : (o.color || '#FFD34E'));
  }
};
/* соққы толқыны */
J.shock = (ctx, t, t0, x, y, o = {}) => {
  const d = t - t0, life = o.life || .7; if (d < 0 || d > life) return; const q = d / life;
  ctx.save(); ctx.globalAlpha = (1 - q) * (o.a ?? .9); ctx.strokeStyle = o.color || '#fff'; ctx.lineWidth = (o.width || 26) * (1 - q) + 1;
  ctx.beginPath(); ctx.arc(x, y, (o.r0 || 40) + J.E.outC(q) * (o.r || 600), 0, 7); ctx.stroke(); ctx.restore();
};
/* жарқ (flash) */
J.flash = (ctx, t, t0, dur = .35, col = '#fff', amax = .9) => { const d = t - t0; if (d < 0 || d > dur) return; ctx.save(); ctx.globalAlpha = amax * (1 - d / dur); ctx.fillStyle = col; ctx.fillRect(0, 0, J.W, J.H); ctx.restore(); };
/* экран шайқалуы: ctx.translate үшін ығысу */
J.shake = (t, t0, amp = 30, dur = .45) => { const d = t - t0; if (d < 0 || d > dur) return [0, 0]; const k = 1 - d / dur; return [Math.sin(d * 90) * amp * k, Math.cos(d * 77) * amp * k]; };
/* айналатын жарық сәулелері */
J.rays = (ctx, t, x, y, o = {}) => {
  const n = o.n || 14, len = o.len || 1400; ctx.save(); ctx.translate(x, y); ctx.rotate(t * (o.speed ?? .15));
  ctx.globalAlpha = o.a ?? .25; const g = ctx.createRadialGradient(0, 0, 0, 0, 0, len); g.addColorStop(0, o.color || '#fff'); g.addColorStop(1, J.rgba(o.color || '#ffffff', 0)); ctx.fillStyle = g;
  for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, w = (o.width || .09); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, len, a - w, a + w); ctx.closePath(); ctx.fill(); }
  ctx.restore();
};
/* шеңбер бойымен ашылатын ауысу: draw(ctx) жаңа көріністі салады */
J.circleWipe = (ctx, q, x, y, draw) => { if (q <= 0) return; ctx.save(); ctx.beginPath(); ctx.arc(x, y, J.E.ioC(q) * Math.hypot(J.W, J.H), 0, 7); ctx.clip(); draw(ctx); ctx.restore(); };
/* жылтыр жолақ (foil shimmer) берілген клип ішінде */
J.shimmer = (ctx, q, x, y, w, h, a = .55, width = .18) => {
  if (q <= 0 || q >= 1) return; const p = -width + q * (1 + 2 * width); const gx = x + p * w;
  const g = ctx.createLinearGradient(gx - w * width, y, gx + w * width, y + h * .25);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = g; ctx.fillRect(x, y, w, h); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .35; ctx.fillStyle = g; ctx.fillRect(x, y, w, h); ctx.restore();
};
/* сызылып шығатын мәтін (контур → бояу) */
J.drawText = (ctx, text, x, y, q, o = {}) => {
  if (q <= 0) return; ctx.save(); ctx.textAlign = o.align || 'center';
  const per = o.dash || 2600; ctx.setLineDash([per, per]); ctx.lineDashOffset = per * (1 - J.seg(q, 0, .75));
  ctx.lineWidth = o.lw || 3; ctx.strokeStyle = o.stroke || '#fff'; ctx.lineJoin = 'round'; ctx.strokeText(text, x, y);
  ctx.setLineDash([]); ctx.globalAlpha = J.E.outQ(J.seg(q, .45, 1)); ctx.fillStyle = o.fill || '#fff'; ctx.fillText(text, x, y);
  ctx.restore();
};
/* JUZ40 логотипі */
J.logo = null; J.logoIcon = null;
J.loadLogos = async () => {
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  // ақ түсті нұсқа
  const txt = await (await fetch('wordmark.svg')).text();
  J.logo = await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(txt.replace(/fill="black"/g, 'fill="white"')));
  J.logoDark = await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(txt.replace(/fill="black"/g, 'fill="#1a1024"')));
  J.logoIcon = await load('logo.svg');
};
J.drawLogo = (ctx, x, y, w, dark = false, align = 'center') => { const im = dark ? J.logoDark : J.logo; if (!im) return; const h = w * 73 / 238; ctx.drawImage(im, align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, y, w, h); };

/* эмодзи */
J.emoji = (ctx, e, x, y, s) => { ctx.save(); ctx.font = `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(e, x, y); ctx.restore(); };

/* сандарды оқу */
J.num = (v, d = 0) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : d; };
J.norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-яәғқңөұүһі0-9]+/g, ' ').trim();
})();
