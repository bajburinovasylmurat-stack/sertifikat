/* JUZ40 Studio — фото (фон жою), MP4 экспорт, ZIP */
(() => {
const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

/* ---------- фон жою: MODNet (Apache-2.0) + ONNX Runtime Web (MIT), бәрі осы компьютерде ---------- */
let segP = null, worker = null, mid = 0; const pend = new Map();
function call(data, tr = []) { return new Promise((res, rej) => { const id = ++mid; const to = setTimeout(() => { pend.delete(id); rej(Error('Фонды жою уақыты бітті')); }, 180000); pend.set(id, { res, rej, to }); worker.postMessage({ ...data, id }, tr); }); }
async function seg(onStatus) {
  if (segP) return segP;
  segP = (async () => {
    worker = new Worker('seg/worker.js');
    worker.onmessage = e => { const p = pend.get(e.data.id); if (!p) return; clearTimeout(p.to); pend.delete(e.data.id); e.data.error ? p.rej(Error(e.data.error)) : p.res(e.data); };
    worker.onerror = () => { for (const p of pend.values()) { clearTimeout(p.to); p.rej(Error('Фон жою модулі іске қосылмады')); } pend.clear(); worker.terminate(); segP = null; };
    onStatus && onStatus('Модель жүктелуде (≈36 МБ, бір рет)…');
    const [m, w] = await Promise.all([fetch('seg/modnet.onnx').then(r => r.arrayBuffer()), fetch('seg/ort-wasm-simd.wasm').then(r => r.arrayBuffer())]);
    const model = new Uint8Array(m), wasm = new Uint8Array(w);
    await call({ type: 'init', model, wasm }, [model.buffer, wasm.buffer]);
  })().catch(e => { segP = null; throw e; });
  return segP;
}
async function removeBg(image, onStatus) {
  await seg(onStatus); onStatus && onStatus('Фон алынып жатыр…');
  const small = document.createElement('canvas'); const ratio = Math.min(512 / Math.min(image.width, image.height), 1024 / Math.max(image.width, image.height));
  const mw = Math.max(32, Math.round(image.width * ratio / 32) * 32), mh = Math.max(32, Math.round(image.height * ratio / 32) * 32); small.width = mw; small.height = mh;
  const sx = small.getContext('2d', { willReadFrequently: true }); sx.drawImage(image, 0, 0, mw, mh); const bytes = sx.getImageData(0, 0, mw, mh).data;
  const tensor = new Float32Array(3 * mw * mh); for (let i = 0; i < mw * mh; i++) for (let j = 0; j < 3; j++) tensor[j * mw * mh + i] = (bytes[i * 4 + j] / 255 - .5) / .5;
  const { mask } = await call({ type: 'run', tensor, shape: [1, 3, mh, mw] }, [tensor.buffer]);
  let lo = Infinity, hi = -Infinity; for (const v of mask) { lo = Math.min(lo, v); hi = Math.max(hi, v); } if (!(hi - lo > 1e-6)) throw Error('Адам табылмады');
  const px = sx.createImageData(mw, mh); for (let i = 0; i < mask.length; i++) { const k = clamp((clamp(mask[i]) - .004) / .992); px.data[i * 4] = px.data[i * 4 + 1] = px.data[i * 4 + 2] = 255; px.data[i * 4 + 3] = Math.round(k * 255); } sx.putImageData(px, 0, 0);
  const out = document.createElement('canvas'); out.width = image.width; out.height = image.height; const c = out.getContext('2d', { willReadFrequently: true }); c.drawImage(image, 0, 0);
  const src = c.getImageData(0, 0, out.width, out.height); const mc = document.createElement('canvas'); mc.width = out.width; mc.height = out.height; const mx = mc.getContext('2d', { willReadFrequently: true }); mx.imageSmoothingQuality = 'high'; mx.drawImage(small, 0, 0, mc.width, mc.height); const sc = mx.getImageData(0, 0, mc.width, mc.height).data;
  for (let i = 3; i < src.data.length; i += 4) src.data[i] = Math.round(src.data[i] * sc[i] / 255); c.putImageData(src, 0, 0);
  return out;
}
/* мөлдір емес аймақтың шекарасы */
function alphaBox(cv) {
  const w = cv.width, h = cv.height, step = Math.max(1, Math.round(Math.max(w, h) / 600)); const d = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0; for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) if (d[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0) return { x: 0, y: 0, w, h }; return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
function hasAlpha(img) { const c = document.createElement('canvas'); c.width = Math.min(200, img.width); c.height = Math.round(img.height * c.width / img.width); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 200) n++; return n > d.length / 4 * .03; }
async function loadPhoto(file) {
  const url = URL.createObjectURL(file); const img = new Image(); img.src = url; await img.decode();
  // ұзын жағы 1600px-тен аспасын
  const s = Math.min(1, 1600 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
  const cut = hasAlpha(c); return { img: c, orig: c, cut, box: cut ? alphaBox(c) : null, name: file.name };
}
async function cutPhoto(p, onStatus) { const out = await removeBg(p.orig, onStatus); return { ...p, img: out, cut: true, box: alphaBox(out) }; }

/* ---------- MP4 экспорт (WebCodecs H.264 + AAC) ---------- */
const sleep0 = () => new Promise(r => setTimeout(r, 0));
async function findCodec(w, h, fps) { if (typeof VideoEncoder === 'undefined') return null; for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42E028', 'avc1.640033']) { try { const r = await VideoEncoder.isConfigSupported({ codec, width: w, height: h, bitrate: 12e6, framerate: fps, avc: { format: 'avc' } }); if (r.supported) return codec; } catch (e) { } } return null; }
async function aacOK() { if (typeof AudioEncoder === 'undefined') return false; try { return !!(await AudioEncoder.isConfigSupported({ codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 })).supported; } catch (e) { return false; } }
/* draw(ctx, t) — кадр салу; audio — AudioBuffer немесе null */
async function exportMP4({ w, h, dur, fps = 30, draw, audio, progress, signal }) {
  const Nf = Math.round(dur * fps); const codec = await findCodec(w, h, fps);
  if (!codec) throw Error('Бұл браузер MP4 (H.264) кодтай алмайды. Google Chrome-ның соңғы нұсқасын қолданыңыз.');
  let withAudio = !!audio && await aacOK();
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const ctx = cv.getContext('2d');
  let err = null, desc = null, adesc = null; const vch = [], ach = [];
  const venc = new VideoEncoder({ output: (c, m) => { if (m?.decoderConfig?.description && !desc) desc = new Uint8Array(m.decoderConfig.description.slice ? m.decoderConfig.description.slice(0) : m.decoderConfig.description); const d = new Uint8Array(c.byteLength); c.copyTo(d); vch.push({ d, ts: c.timestamp, key: c.type === 'key' }); }, error: e => err = e });
  venc.configure({ codec, width: w, height: h, bitrate: 8e6, framerate: fps, avc: { format: 'avc' } });
  const ts = i => Math.round(i * 1e6 / fps);
  try {
    for (let i = 0; i < Nf; i++) {
      if (signal?.aborted) throw Error('Тоқтатылды'); if (err) throw err;
      ctx.save(); draw(ctx, i / fps); ctx.restore();
      const f = new VideoFrame(cv, { timestamp: ts(i), duration: ts(i + 1) - ts(i) }); venc.encode(f, { keyFrame: i % fps === 0 }); f.close();
      while (venc.encodeQueueSize > 6) { await sleep0(); if (err) throw err; }
      if (i % 3 === 0) { progress && progress(i / Nf); await sleep0(); }
    }
    await venc.flush(); if (err) throw err; venc.close();
    const sr = 48000;
    if (withAudio) {
      const L = audio.getChannelData(0), R = audio.numberOfChannels > 1 ? audio.getChannelData(1) : L; const len = Math.min(L.length, Math.round(dur * sr));
      const aenc = new AudioEncoder({ output: (c, m) => { if (m?.decoderConfig?.description && !adesc) adesc = new Uint8Array(m.decoderConfig.description.slice ? m.decoderConfig.description.slice(0) : m.decoderConfig.description); const d = new Uint8Array(c.byteLength); c.copyTo(d); ach.push({ d, ts: c.timestamp, dur: c.duration || Math.round(1024 / sr * 1e6) }); }, error: e => err = e });
      aenc.configure({ codec: 'mp4a.40.2', sampleRate: sr, numberOfChannels: 2, bitrate: 192000 });
      for (let o = 0; o < len; o += 4096) { const n = Math.min(4096, len - o), data = new Float32Array(n * 2); data.set(L.subarray(o, o + n), 0); data.set(R.subarray(o, o + n), n); const ad = new AudioData({ format: 'f32-planar', sampleRate: sr, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(o / sr * 1e6), data }); aenc.encode(ad); ad.close(); while (aenc.encodeQueueSize > 8) { await sleep0(); if (err) throw err; } }
      await aenc.flush(); if (err) throw err; aenc.close(); if (!adesc || !ach.length) withAudio = false;
    }
    const mux = new MP4.Muxer({ width: w, height: h, avcC: desc, audio: withAudio ? { sampleRate: sr, channels: 2, asc: adesc } : null });
    vch.forEach((c, i) => mux.addVideo(c.d, c.ts, c.key, ts(i + 1) - ts(i))); if (withAudio) ach.forEach(c => mux.addAudio(c.d, c.ts, c.dur));
    progress && progress(1);
    return mux.finish();
  } finally { try { if (venc.state !== 'closed') venc.close(); } catch (e) { } }
}

/* ---------- ZIP (store, тәуелділіксіз) ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
async function zip(files) {        // [{name, blob}]
  const enc = new TextEncoder(); const parts = [], central = []; let off = 0;
  for (const f of files) {
    const data = new Uint8Array(await f.blob.arrayBuffer()), name = enc.encode(f.name), crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true);
    parts.push(lh, name, data);
    const ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true); ch.setUint32(42, off, true);
    central.push(ch, name); off += 30 + name.length + data.length;
  }
  const csize = central.reduce((a, p) => a + (p.byteLength ?? p.length), 0);
  const end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, csize, true); end.setUint32(16, off, true);
  return new Blob([...parts, ...central, end], { type: 'application/zip' });
}
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
window.Media = { loadPhoto, cutPhoto, exportMP4, zip, download, alphaBox };
})();
