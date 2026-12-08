/* JUZ40 стикерлері — интерфейс */
(async () => {
const $ = s => document.querySelector(s);
await Promise.all(['700 40px JUZ40', '500 40px JUZ40', '700 40px JZCond'].map(f => document.fonts.load(f, 'АӘҒҚҢӨҰҮІҺ0123')));
const st = { photo: Sticker.placeholder(), head: null, custom: JSON.parse(localStorage.getItem('stk:custom') || '[]'), texts: JSON.parse(localStorage.getItem('stk:texts') || '{}'), off: new Set(JSON.parse(localStorage.getItem('stk:off') || '[]')) };
st.head = Sticker.headInfo(st.photo);
const adj = () => ({ zoom: +$('#zoom').value, dy: +$('#dy').value, acc: +$('#acc').value });
const tpls = () => [...Sticker.TPL, ...st.custom.map((c, i) => ({ id: 'c' + i, text: c.text, color: c.color || '#ffd34e', mode: c.mode, custom: true, props: c.emoji ? [{ e: c.emoji, dx: .62, dy: -.5, s: .5, r: .15 }] : [] }))];
const saveState = () => { localStorage.setItem('stk:custom', JSON.stringify(st.custom)); localStorage.setItem('stk:texts', JSON.stringify(st.texts)); localStorage.setItem('stk:off', JSON.stringify([...st.off])); };

/* тор */
const grid = $('#grid'); const cards = new Map();
function build() {
  grid.innerHTML = ''; cards.clear();
  tpls().forEach(T => {
    const c = document.createElement('div'); c.className = 'card' + (st.off.has(T.id) ? '' : ' on');
    const cv = Sticker.mk(); const inp = document.createElement('input'); inp.value = st.texts[T.id] ?? T.text;
    c.innerHTML = '<span class="ck">✓</span>'; c.prepend(cv); const row = document.createElement('div'); row.className = 'row'; row.append(inp);
    const dl = document.createElement('button'); dl.className = 'dl'; dl.title = 'PNG жүктеу'; dl.textContent = '⬇'; row.append(dl); c.append(row);
    cv.onclick = () => { c.classList.toggle('on'); c.classList.contains('on') ? st.off.delete(T.id) : st.off.add(T.id); saveState(); count(); };
    inp.oninput = () => { st.texts[T.id] = inp.value; saveState(); draw(T); };
    dl.onclick = async () => Media.download(await Sticker.png(cv), fname(T, 'png'));
    if (T.custom) { const x = document.createElement('button'); x.className = 'dl'; x.title = 'Өшіру'; x.textContent = '✕'; x.onclick = () => { st.custom.splice(+T.id.slice(1), 1); saveState(); build(); }; row.append(x); }
    grid.append(c); cards.set(T.id, { T, cv, c });
  });
  // өз стикерің
  const a = document.createElement('div'); a.className = 'card add';
  a.innerHTML = '<b>＋ Өз стикерің</b><input id="cText" placeholder="Мәтін: КЕЛЕСІ АПТА МЕНІКІ"><input id="cEmo" placeholder="Эмодзи: 🔥" maxlength="8"><button id="cAdd">Қосу</button>';
  grid.append(a); a.querySelector('#cAdd').onclick = () => { const text = a.querySelector('#cText').value.trim().toUpperCase(); if (!text) return; st.custom.push({ text, emoji: a.querySelector('#cEmo').value.trim() || '🔥' }); saveState(); build(); };
  drawAll(); count();
}
function draw(T) { const k = cards.get(T.id); if (!k) return; Sticker.render(k.cv.getContext('2d'), st.photo, st.head, T, { adj: adj(), text: st.texts[T.id] ?? T.text }); }
function drawAll() { for (const { T } of cards.values()) draw(T); }
function count() { $('#count').textContent = `${[...cards.values()].filter(k => k.c.classList.contains('on')).length} / ${cards.size} стикер таңдалды`; }
const safe = s => String(s || '').replace(/[\\/:*?"<>|]+/g, '').trim();
const fname = (T, ext) => safe(($('#name').value || 'juz40') + ' — ' + (st.texts[T.id] ?? T.text)).slice(0, 70) + '.' + ext;
['zoom', 'dy', 'acc'].forEach(id => $('#' + id).oninput = drawAll);
$('#all').onclick = () => { st.off.clear(); saveState(); build(); };
$('#none').onclick = () => { tpls().forEach(T => st.off.add(T.id)); saveState(); build(); };

/* фото */
async function prepare(file, say) {
  let p = await Media.loadPhoto(file);
  if (!p.cut) p = await Media.cutPhoto(p, say);
  return p;
}
async function setFile(file) {
  const msg = $('#msg'); try {
    msg.textContent = 'Фото ашылуда…'; const p = await prepare(file, s => msg.textContent = s);
    st.photo = p; st.head = Sticker.headInfo(p);
    $('#drop').querySelector('img')?.remove(); const im = new Image(); im.src = p.img.toDataURL(); $('#drop').append(im); $('#drop').classList.add('has');
    if (!$('#name').value) $('#name').value = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').split(' ').slice(0, 2).join(' ').slice(0, 30);
    msg.textContent = 'Фон жойылды ✓ Стикерлер дайын.'; ['zoom', 'dy', 'acc'].forEach(id => $('#' + id).value = id === 'dy' ? 0 : 1); drawAll();
  } catch (e) { msg.textContent = 'Фото өңделмеді: ' + e.message; }
}
const drop = $('#drop'); drop.onclick = () => $('#file').click(); $('#file').onchange = () => { const f = $('#file').files[0]; if (f) setFile(f); $('#file').value = ''; };
['dragenter', 'dragover'].forEach(e => drop.addEventListener(e, ev => { ev.preventDefault(); drop.classList.add('on'); }));
['dragleave', 'drop'].forEach(e => drop.addEventListener(e, ev => { ev.preventDefault(); drop.classList.remove('on'); }));
drop.addEventListener('drop', ev => { const f = [...ev.dataTransfer.files].find(f => f.type.startsWith('image/')); if (f) setFile(f); });
document.addEventListener('paste', ev => { const f = [...(ev.clipboardData?.files || [])].find(f => f.type.startsWith('image/')); if (f) setFile(f); });

/* экспорт */
const chosen = () => [...cards.values()].filter(k => k.c.classList.contains('on')).map(k => k.T);
async function packFiles(photo, head, list, fmt, prefix = '', A = adj()) {
  const out = []; const c = Sticker.mk(); const x = c.getContext('2d'); let i = 0;
  for (const T of list) {
    i++; Sticker.render(x, photo, head, T, { adj: A, text: st.texts[T.id] ?? T.text });
    const n = String(i).padStart(2, '0') + ' ' + safe(st.texts[T.id] ?? T.text).slice(0, 40);
    out.push({ name: prefix + n + (fmt === 'wa' ? '.webp' : '.png'), blob: fmt === 'wa' ? await Sticker.webp(c) : await Sticker.png(c) });
    if (fmt === 'wa' && i === 1) out.push({ name: prefix + 'tray.png', blob: await Sticker.tray(c) });
  }
  return out;
}
async function exportPack(fmt) {
  const list = chosen(); const em = $('#emsg');
  if (fmt === 'wa' && list.length < 3) { em.textContent = 'WhatsApp пакында кемі 3 стикер болуы керек.'; return; }
  if (!list.length) { em.textContent = 'Стикер таңдалмаған.'; return; }
  if (st.photo.placeholder) { em.textContent = 'Алдымен оқушының фотосын қойыңыз.'; return; }
  const files = await packFiles(st.photo, st.head, list, fmt);
  Media.download(await Media.zip(files), safe(($('#name').value || 'juz40') + ' стикерлері ' + (fmt === 'wa' ? 'WhatsApp' : 'Telegram')) + '.zip');
  em.textContent = `Дайын ✓ ${list.length} стикер`;
}
$('#wa').onclick = () => exportPack('wa'); $('#tg').onclick = () => exportPack('tg');
/* бүкіл топ: әр фото → өз бумасы */
$('#grp').onclick = () => $('#gfiles').click();
$('#gfiles').onchange = async () => {
  const files = [...$('#gfiles').files]; $('#gfiles').value = ''; if (!files.length) return; const list = chosen(); const em = $('#emsg'), pr = $('#prog');
  if (list.length < 3) { em.textContent = 'Кемі 3 стикер таңдаңыз.'; return; }
  pr.classList.add('on'); const all = []; const fails = [];
  for (let i = 0; i < files.length; i++) {
    const f = files[i]; const nm = safe(f.name.replace(/\.[^.]+$/, '')) || 'оқушы ' + (i + 1);
    em.textContent = `${i + 1}/${files.length} · ${nm}: фон алынуда…`;
    try { const p = await prepare(f); const h = Sticker.headInfo(p); all.push(...await packFiles(p, h, list, 'wa', `${nm}/WhatsApp/`, { zoom: 1, dy: 0, acc: 1 }), ...await packFiles(p, h, list, 'tg', `${nm}/Telegram/`, { zoom: 1, dy: 0, acc: 1 })); }
    catch (e) { fails.push(nm); }
    pr.firstElementChild.style.width = ((i + 1) / files.length * 100) + '%';
  }
  if (all.length) Media.download(await Media.zip(all), 'Топтың стикерлері.zip');
  em.textContent = `Дайын ✓ ${files.length - fails.length} оқушы` + (fails.length ? ` · өтпеді: ${fails.join(', ')}` : ''); setTimeout(() => pr.classList.remove('on'), 1500);
};
build();
window.STK = { st, drawAll, setFile };
})();
