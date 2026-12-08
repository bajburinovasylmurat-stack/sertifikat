/* JUZ40 стикерлері — 512×512 стикер салу */
(() => {
const S = 512;
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
const mk = (w = S, h = S) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* бастың орнын маска бойынша табу (кесілген фотодағы координаттармен) */
function headInfo(p) {
  const b = p.box, k = Math.min(1, 220 / b.w), w = Math.max(8, Math.round(b.w * k)), h = Math.max(8, Math.round(b.h * k));
  const c = mk(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(p.img, b.x, b.y, b.w, b.h, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data; const W = [], L = [], R = [];
  for (let y = 0; y < h; y++) { let l = -1, r = -1; for (let xx = 0; xx < w; xx++) if (d[(y * w + xx) * 4 + 3] > 110) { if (l < 0) l = xx; r = xx; } W.push(l < 0 ? 0 : r - l + 1); L.push(l); R.push(r); }
  let top = W.findIndex(v => v > 0); if (top < 0) top = 0;
  // мойын: басты көрсететін ең кең жолдан кейінгі ең тар жер
  let headMax = 0, neck = -1, best = Infinity;
  for (let y = top; y < h * .62; y++) { if (y < top + h * .12) { headMax = Math.max(headMax, W[y]); continue; } headMax = Math.max(headMax, Math.min(W[y], headMax * 1.05 + 1)); if (W[y] < best) { best = W[y]; neck = y; } }
  // иық бар ма: мойыннан төмен ені өседі ме
  const below = W.slice(neck + 1, Math.min(h, neck + h * .25)); const shoulders = below.length && Math.max(...below) > best * 1.35;
  if (!shoulders || neck < 0) neck = Math.round(top + (h - top) * .7);
  let hw = 0, cx = 0, n = 0; for (let y = top; y <= neck; y++) if (W[y]) { hw = Math.max(hw, W[y]); cx += (L[y] + R[y]) / 2; n++; }
  cx = n ? cx / n : w / 2;
  const inv = 1 / k;
  return { cx: cx * inv, top: top * inv, bottom: neck * inv, w: Math.max(hw, w * .3) * inv, shoulders };
}

/* мәтін: ақ сыртқы жиек + қара жиек + түсті бояу */
function caption(ctx, text, y, o = {}) {
  if (!text) return; const maxW = o.maxW || 470; let size = o.size || 64;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const font = s => `700 ${s}px JUZ40`;
  // 1–2 жол
  let lines = [text]; ctx.font = font(size);
  if (ctx.measureText(text).width > maxW && text.includes(' ')) { const ws = text.split(' '); let bestI = 1, bestD = 1e9; for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' '); const dd = Math.max(ctx.measureText(a).width, ctx.measureText(b).width); if (dd < bestD) { bestD = dd; bestI = i; } } lines = [ws.slice(0, bestI).join(' '), ws.slice(bestI).join(' ')]; }
  while (size > 20 && Math.max(...lines.map(l => (ctx.font = font(size), ctx.measureText(l).width))) > maxW) size -= 2;
  ctx.font = font(size); const lh = size * 1.02; const y0 = y - (lines.length - 1) * lh / (o.anchor === 'top' ? 0 : o.anchor === 'bottom' ? 1 : 2) * 1;
  ctx.translate(256, 0); if (o.rot) { ctx.translate(0, y); ctx.rotate(o.rot); ctx.translate(0, -y); }
  lines.forEach((l, i) => { const yy = (o.anchor === 'bottom' ? y - (lines.length - 1 - i) * lh : o.anchor === 'top' ? y + i * lh : y0 + i * lh);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = size * .42; ctx.strokeText(l, 0, yy);
    ctx.strokeStyle = o.stroke || '#1a1024'; ctx.lineWidth = size * .2; ctx.strokeText(l, 0, yy);
    ctx.fillStyle = o.color || '#fff'; ctx.fillText(l, 0, yy); });
  ctx.restore();
}
function emoji(ctx, e, x, y, s, r = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.font = `${s}px ${EMOJI_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
  ctx.shadowColor = 'rgba(255,255,255,1)'; ctx.shadowBlur = 0; for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, -3], [3, -3], [-3, 3]]) { ctx.shadowOffsetX = dx; ctx.shadowOffsetY = dy; ctx.fillText(e, 0, 0); }
  ctx.shadowColor = 'transparent'; ctx.fillText(e, 0, 0); ctx.restore(); }
function burst(ctx, cx, cy, r, col, n = 14, inner = .72) { ctx.save(); ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const rr = i % 2 ? r * inner : r, a = -Math.PI / 2 + i * Math.PI / n; i ? ctx.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)) : ctx.moveTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
function circle(ctx, cx, cy, r, col) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore(); }
function pill(ctx, text, x, y, size, bg, fg = '#fff', rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `700 ${size}px JZCond`; const w = ctx.measureText(text).width + size * .9, h = size * 1.35;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * .06); ctx.restore(); }
function bigText(ctx, text, x, y, size, col, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `700 ${size}px JZCond`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#fff'; ctx.lineWidth = size * .34; ctx.strokeText(text, 0, 0); ctx.strokeStyle = '#1a1024'; ctx.lineWidth = size * .16; ctx.strokeText(text, 0, 0); ctx.fillStyle = col; ctx.fillText(text, 0, 0); ctx.restore(); }
function lines(ctx, cx, cy, r0, r1, n, col, w = 8) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = -Math.PI * .9 + i * (Math.PI * .8) / (n - 1); ctx.beginPath(); ctx.moveTo(cx + r0 * Math.cos(a), cy + r0 * Math.sin(a)); ctx.lineTo(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)); ctx.stroke(); } ctx.restore(); }

/* адам қабаты: орналастыру + ақ жиек */
function personLayer(p, H, T, adj) {
  const b = p.box; const L = mk(), x = L.getContext('2d');
  let sx, sy, sw, sh, dw, dh, ox, oy;
  if (T.mode === 'head') {        // бас + иықтың аздап бөлігі
    const hh = H.bottom - H.top; sy = b.y + Math.max(0, H.top - hh * .08); sh = Math.min(b.h - (sy - b.y), hh * (H.shoulders ? 1.45 : 1.15)); sx = b.x; sw = b.w;
    const s = (T.headW || 270) * (adj.zoom || 1) / H.w; dw = sw * s; dh = sh * s; ox = 256 - (H.cx * s) + (T.ox || 0); oy = (T.oy ?? 80) ;
  } else {
    sx = b.x; sy = b.y; sw = b.w; sh = Math.min(b.h, H.shoulders ? (H.bottom - H.top) * 2.4 + H.top : b.h); const s = Math.min((T.h || 420) / sh, 470 / b.w) * (adj.zoom || 1); dw = sw * s; dh = sh * s; ox = 256 - dw / 2 + (T.ox || 0); oy = (T.bottom || 512) - dh;
  }
  const s = dw / sw; const rot = (T.rot || 0) * Math.PI / 180;
  x.save(); x.translate(256, 256); x.rotate(rot); x.translate(-256, -256);
  if (T.gray) x.filter = 'grayscale(1) contrast(1.1)';
  x.drawImage(p.img, sx, sy, sw, sh, ox, oy, dw, dh); x.restore();
  // басқа қатысты нүкте → стикер координаты
  const map = (bx, by) => { const px = ox + (bx - (sx - b.x)) * s, py = oy + (by - (sy - b.y)) * s; const c = Math.cos(rot), si = Math.sin(rot); return [256 + (px - 256) * c - (py - 256) * si, 256 + (px - 256) * si + (py - 256) * c]; };
  const [hx, hy] = map(H.cx, (H.top + H.bottom) / 2); const [tx, ty] = map(H.cx, H.top);
  const head = { x: hx, y: hy + (adj.dy || 0), top: ty + (adj.dy || 0), w: H.w * s * (adj.acc || 1), h: (H.bottom - H.top) * s, rot };
  // ақ жиек
  const O = mk(), o = O.getContext('2d'); const r = T.outline ?? 12;
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; o.drawImage(L, Math.cos(a) * r, Math.sin(a) * r); }
  o.globalCompositeOperation = 'source-in'; o.fillStyle = '#fff'; o.fillRect(0, 0, S, S); o.globalCompositeOperation = 'source-over'; o.drawImage(L, 0, 0);
  return { canvas: O, head };
}

/* бір стикерді салу */
function render(ctx, p, H, T, o = {}) {
  ctx.clearRect(0, 0, S, S); const adj = o.adj || {}; const pl = personLayer(p, H, T, adj); const h = pl.head;
  const at = (dx, dy) => [h.x + dx * h.w, h.y + dy * h.w];
  if (T.bg) T.bg(ctx, h);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6; ctx.drawImage(pl.canvas, 0, 0); ctx.restore();
  if (T.fx) T.fx(ctx, h, at);
  (T.props || []).forEach(pr => { const [x, y] = pr.abs ? pr.abs : at(pr.dx, pr.dy); emoji(ctx, pr.e, x, y, pr.abs ? pr.s : pr.s * h.w, (pr.r || 0) + (pr.abs ? 0 : h.rot)); });
  const text = o.text ?? T.text; if (text) caption(ctx, text, T.capY ?? 470, { color: T.color, anchor: T.capY && T.capY < 200 ? 'top' : 'bottom', rot: (T.capRot || 0) * Math.PI / 180, size: T.capSize || 62 });
}

/* дайын шаблондар */
const TPL = [
  { id: 'tapsyrdym', text: 'ТАПСЫРДЫМ', color: '#3fe08a', bg: (c, h) => burst(c, 256, 250, 236, '#1fae5f', 16), props: [{ e: '✅', dx: .62, dy: -.55, s: .62, r: .2 }] },
  { id: 'kzh', text: 'ҚЖ ЖАСАП ЖАТЫРМЫН', color: '#ffd34e', rot: -6, props: [{ e: '💦', dx: .55, dy: -.45, s: .42 }, { e: '📚', abs: [90, 330], s: 110 }, { e: '✏️', abs: [430, 300], s: 80 }] },
  { id: 'plus20', text: 'БАЙҚАУДАН', color: '#fff', capY: 70, bg: (c, h) => burst(c, 256, 290, 230, '#ff7a1a', 18, .78), h: 360, fx: (c, h) => bigText(c, '+20', 395, 400, 120, '#ffd34e', -.18), props: [{ e: '🚀', abs: [90, 410], s: 100, r: -.3 }] },
  { id: 'deadline', text: 'ДЕДЛАЙН ҚАШАН?!', color: '#ff4d4d', rot: 8, fx: (c, h) => lines(c, h.x, h.y, h.w * .75, h.w * 1.05, 5, '#ff4d4d'), props: [{ e: '⏰', abs: [86, 120], s: 110, r: -.25 }, { e: '😱', dx: .6, dy: -.5, s: .4 }] },
  { id: 'konspekt', text: 'КОНСПЕКТ ДАЙЫН', color: '#7ec8ff', props: [{ e: '📒', abs: [410, 330], s: 120, r: .2 }, { e: '✨', abs: [90, 110], s: 80 }, { e: '✨', abs: [440, 120], s: 60 }] },
  { id: 'kurator', text: 'КУРАТОРЫМ ЕҢ МЫҚТЫ', color: '#ff7ad9', bg: (c, h) => circle(c, 256, 240, 220, '#b85fd0'), props: [{ e: '💜', abs: [80, 110], s: 80, r: -.3 }, { e: '💜', abs: [440, 90], s: 64, r: .3 }, { e: '💜', abs: [450, 300], s: 54 }, { e: '🥹', dx: .62, dy: -.5, s: .36 }] },
  { id: 'uiyqtap', text: 'ҰЙЫҚТАП ҚАЛДЫМ', color: '#b9c3d6', gray: true, rot: 14, props: [{ e: '💤', dx: .55, dy: -.7, s: .5 }, { e: '🛏️', abs: [90, 420], s: 90 }] },
  { id: 'grant', text: 'ГРАНТ МЕНІКІ', color: '#ffd34e', bg: (c, h) => burst(c, 256, 250, 240, '#e2a92b', 20, .8), props: [{ e: '👑', dx: 0, dy: -.68, s: .62 }, { e: '🎓', abs: [420, 380], s: 100, r: .2 }, { e: '✨', abs: [80, 150], s: 70 }] },
  { id: 'kirdim', text: 'САБАҚҚА КІРДІМ', color: '#4ed6ff', mode: 'head', headW: 250, props: [{ e: '👋', abs: [420, 300], s: 120, r: .3 }, { e: '💻', abs: [96, 340], s: 90 }] },
  { id: 'tekser', text: 'ТЕКСЕРІҢІЗШІ', color: '#ffd34e', mode: 'head', headW: 260, props: [{ e: '🙏', abs: [256, 380], s: 120 }, { e: '🥺', dx: .6, dy: -.5, s: .36 }] },
  { id: 'test', text: 'ТАҒЫ ТЕСТ ПЕ?!', color: '#ff6b6b', rot: -10, props: [{ e: '💀', abs: [90, 130], s: 90, r: -.3 }, { e: '📝', abs: [430, 330], s: 100, r: .2 }, { e: '😵‍💫', dx: .6, dy: -.55, s: .4 }] },
  { id: 'champion', text: 'АПТА ЧЕМПИОНЫ', color: '#ffd34e', bg: (c, h) => burst(c, 256, 250, 236, '#863E98', 14), props: [{ e: '🏆', abs: [420, 350], s: 120, r: .15 }, { e: '🎉', abs: [90, 130], s: 90, r: -.3 }] },
  { id: 'zharaisyn', text: 'ЖАРАЙСЫҢ!', color: '#3fe08a', props: [{ e: '👍', abs: [100, 320], s: 140, r: -.25 }, { e: '⭐', abs: [430, 110], s: 80 }, { e: '⭐', abs: [450, 240], s: 54 }] },
  { id: 'live', text: 'LIVE-ҚА КЕЛДІМ', color: '#fff', mode: 'head', headW: 260, fx: (c) => pill(c, '● LIVE', 400, 80, 54, '#ff2d55', '#fff', .12), props: [{ e: '🎧', abs: [100, 330], s: 100 }] },
  { id: 'miy', text: 'МИЫМ ҚАЙНАДЫ', color: '#ff8a3d', mode: 'head', headW: 260, props: [{ e: '🔥', dx: -.32, dy: -.72, s: .38, r: -.2 }, { e: '🔥', dx: 0, dy: -.82, s: .46 }, { e: '🔥', dx: .32, dy: -.72, s: .38, r: .2 }, { e: '🤯', abs: [430, 330], s: 90 }] },
  { id: 'ok', text: 'ОК, ТҮСІНДІМ', color: '#fff', mode: 'head', headW: 270, props: [{ e: '🕶️', dx: 0, dy: -.08, s: .78 }, { e: '👌', abs: [425, 360], s: 110, r: .2 }] },
  { id: 'qaidasyn', text: 'ҚАЙДАСЫҢДАР?', color: '#4ed6ff', mode: 'head', headW: 240, rot: -8, props: [{ e: '👀', abs: [420, 110], s: 100 }, { e: '❓', abs: [80, 140], s: 90, r: -.3 }] },
  { id: 'bitti', text: 'ДЕМАЛЫС!', color: '#ffd34e', bg: (c, h) => circle(c, 256, 240, 220, '#1fa7c9'), props: [{ e: '🏖️', abs: [90, 380], s: 100 }, { e: '😎', dx: .62, dy: -.5, s: .38 }, { e: '☀️', abs: [430, 100], s: 90 }] },
  { id: 'max', text: '100 БАЛЛ ҚАЙДА?', color: '#fff', capY: 64, h: 380, bg: (c, h) => burst(c, 256, 290, 220, '#1B36B0', 16), fx: (c) => bigText(c, '100', 400, 420, 110, '#4ed6ff', -.15), props: [{ e: '🎯', abs: [96, 420], s: 100 }] },
  { id: 'rakhmet', text: 'РАХМЕТ!', color: '#ff7ad9', mode: 'head', headW: 260, props: [{ e: '🤍', abs: [100, 120], s: 80, r: -.3 }, { e: '💐', abs: [420, 360], s: 110, r: .2 }] }
];

/* мөлдір орын: бет қойылмаған кездегі үлгі */
function placeholder() {
  const c = mk(700, 900), x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#c9b8e6'); g.addColorStop(1, '#8a6fb8'); x.fillStyle = g;
  x.beginPath(); x.ellipse(350, 250, 150, 185, 0, 0, 7); x.fill(); x.fillRect(300, 400, 100, 90);
  x.beginPath(); x.moveTo(60, 900); x.quadraticCurveTo(60, 520, 350, 480); x.quadraticCurveTo(640, 520, 640, 900); x.fill();
  x.fillStyle = '#5b4386'; x.beginPath(); x.arc(295, 240, 16, 0, 7); x.arc(405, 240, 16, 0, 7); x.fill(); x.lineWidth = 10; x.strokeStyle = '#5b4386'; x.lineCap = 'round'; x.beginPath(); x.arc(350, 290, 55, .2 * Math.PI, .8 * Math.PI); x.stroke();
  return { img: c, cut: true, box: { x: 60, y: 65, w: 580, h: 835 }, placeholder: true };
}

/* экспорт */
const blobOf = (c, type, q) => new Promise(r => c.toBlob(r, type, q));
async function webp(c, maxKB = 99) { for (const q of [.92, .85, .78, .7, .6, .5, .4]) { const b = await blobOf(c, 'image/webp', q); if (b && b.size <= maxKB * 1024) return b; } return blobOf(c, 'image/webp', .3); }
async function tray(c) { const t = mk(96, 96); t.getContext('2d').drawImage(c, 0, 0, 96, 96); return blobOf(t, 'image/png'); }
window.Sticker = { S, TPL, render, headInfo, placeholder, webp, tray, png: c => blobOf(c, 'image/png'), mk };
})();
