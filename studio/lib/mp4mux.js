/* Минимальный MP4 muxer: H.264 (avcC) + необязательный AAC. Без зависимостей. */
const MP4 = (() => {
  const enc = new TextEncoder();
  const u8 = (...a) => Uint8Array.from(a);
  const u16 = n => u8((n >> 8) & 255, n & 255);
  const u32 = n => u8((n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255);
  const str = s => enc.encode(s);
  function cat(parts) {
    let n = 0; for (const p of parts) n += p.length;
    const out = new Uint8Array(n); let o = 0;
    for (const p of parts) { out.set(p, o); o += p.length; }
    return out;
  }
  const box = (type, ...p) => { const body = cat(p); return cat([u32(8 + body.length), str(type), body]); };
  const fbox = (type, ver, flags, ...p) => box(type, u8(ver, (flags >> 16) & 255, (flags >> 8) & 255, flags & 255), ...p);
  const zeros = n => new Uint8Array(n);
  const MATRIX = cat([u32(0x10000), u32(0), u32(0), u32(0), u32(0x10000), u32(0), u32(0), u32(0), u32(0x40000000)]);

  function esds(asc, sampleRate) {
    const dsi = cat([u8(5, asc.length), asc]);
    const dcd = cat([u8(4, 13 + dsi.length, 0x40, 0x15), u8(0, 0x30, 0), u32(192000), u32(192000), dsi]);
    const sl = u8(6, 1, 2);
    const es = cat([u8(3, 3 + dcd.length + sl.length, 0, 1, 0), dcd, sl]);
    return fbox('esds', 0, 0, es);
  }

  class Muxer {
    constructor(o) {
      this.o = o; this.v = []; this.a = [];
    }
    addVideo(data, tsUs, key, durUs) { this.v.push({ data, ts: tsUs, key, dur: durUs }); }
    addAudio(data, tsUs, durUs) { this.a.push({ data, ts: tsUs, dur: durUs }); }

    _track(id, kind, samples, timescale, offset) {
      const o = this.o, isV = kind === 'vide';
      const n = samples.length;
      // длительности в единицах timescale; накопительное округление, чтобы не копились ошибки
      const deltas = []; let acc = 0, prev = 0;
      for (let i = 0; i < n; i++) {
        acc += samples[i].dur * timescale / 1e6;
        const t = Math.round(acc); deltas.push(t - prev); prev = t;
      }
      const total = prev;
      const stts = [], runs = [];
      for (const d of deltas) { if (runs.length && runs[runs.length - 1][1] === d) runs[runs.length - 1][0]++; else runs.push([1, d]); }
      const sttsBox = fbox('stts', 0, 0, u32(runs.length), ...runs.map(r => cat([u32(r[0]), u32(r[1])])));
      const stszBox = fbox('stsz', 0, 0, u32(0), u32(n), ...samples.map(s => u32(s.data.length)));
      const stscBox = fbox('stsc', 0, 0, u32(1), u32(1), u32(n), u32(1));
      const stcoBox = fbox('stco', 0, 0, u32(1), u32(offset));
      let stsd, stss = new Uint8Array(0), mhd;
      if (isV) {
        const avc1 = box('avc1', zeros(6), u16(1), zeros(16), u16(o.width), u16(o.height), u32(0x480000), u32(0x480000), zeros(4), u16(1), zeros(32), u16(0x18), u16(0xFFFF), box('avcC', o.avcC));
        stsd = fbox('stsd', 0, 0, u32(1), avc1);
        const keys = []; samples.forEach((s, i) => { if (s.key) keys.push(i + 1); });
        stss = fbox('stss', 0, 0, u32(keys.length), ...keys.map(u32));
        mhd = fbox('vmhd', 0, 1, zeros(8));
      } else {
        const mp4a = box('mp4a', zeros(6), u16(1), zeros(8), u16(o.audio.channels), u16(16), u16(0), u16(0), u32(o.audio.sampleRate * 65536), esds(o.audio.asc));
        stsd = fbox('stsd', 0, 0, u32(1), mp4a);
        mhd = fbox('smhd', 0, 0, zeros(4));
      }
      const stbl = box('stbl', stsd, sttsBox, stscBox, stszBox, stcoBox, stss);
      const dinf = box('dinf', fbox('dref', 0, 0, u32(1), fbox('url ', 0, 1)));
      const minf = box('minf', mhd, dinf, stbl);
      const durMs = Math.round(total * 1000 / timescale);
      const mdhd = fbox('mdhd', 0, 0, u32(0), u32(0), u32(timescale), u32(total), u16(0x55C4), u16(0));
      const hdlr = fbox('hdlr', 0, 0, u32(0), str(kind), zeros(12), str(isV ? 'VideoHandler\0' : 'SoundHandler\0'));
      const tkhd = fbox('tkhd', 0, 7, u32(0), u32(0), u32(id), u32(0), u32(durMs), zeros(8), u16(0), u16(0), u16(isV ? 0 : 0x100), u16(0), MATRIX, u32(isV ? o.width * 65536 : 0), u32(isV ? o.height * 65536 : 0));
      return { trak: box('trak', tkhd, box('mdia', mdhd, hdlr, minf)), durMs };
    }

    finish() {
      const o = this.o, V = this.v, A = this.a;
      if (!V.length) throw new Error('Бейне кадрлары жоқ');
      for (let i = 1; i < V.length; i++) if (V[i].ts <= V[i - 1].ts) throw new Error('Кадр уақыт белгілері реттелмеген (B-кадр). Басқа браузер қолданып көріңіз.');
      // длительность последнего кадра берём как у предыдущего, если не задана
      const ftyp = box('ftyp', str('isom'), u32(512), str('isom'), str('iso2'), str('avc1'), str('mp41'));
      const build = (vOff, aOff) => {
        const vt = this._track(1, 'vide', V, 90000, vOff);
        const parts = [vt.trak]; let dur = vt.durMs;
        if (A.length) { const at = this._track(2, 'soun', A, o.audio.sampleRate, aOff); parts.push(at.trak); dur = Math.max(dur, at.durMs); }
        const mvhd = fbox('mvhd', 0, 0, u32(0), u32(0), u32(1000), u32(dur), u32(0x10000), u16(0x100), zeros(10), MATRIX, zeros(24), u32(A.length ? 3 : 2));
        return box('moov', mvhd, ...parts);
      };
      const moov0 = build(0, 0);
      const base = ftyp.length + moov0.length + 8;
      let vBytes = 0; for (const s of V) vBytes += s.data.length;
      const moov = build(base, base + vBytes);
      const mdatBody = [];
      for (const s of V) mdatBody.push(s.data);
      for (const s of A) mdatBody.push(s.data);
      let bodyLen = 0; for (const p of mdatBody) bodyLen += p.length;
      const mdatHead = cat([u32(8 + bodyLen), str('mdat')]);
      return new Blob([ftyp, moov, mdatHead, ...mdatBody], { type: 'video/mp4' });
    }
  }
  return { Muxer };
})();
window.MP4=MP4;
