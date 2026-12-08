/* JUZ40 Studio — сахнаға сай өзі жасалатын музыка (WebAudio, авторлық құқықсыз) */
(() => {
const SR = 48000;
const N = (m) => 440 * Math.pow(2, (m - 69) / 12);          // MIDI → Гц
const STYLES = {
  epic:   { name: 'Эпик',    bpm: 96,  prog: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], drums: 'half', bass: 45 },
  energy: { name: 'Энергия', bpm: 124, prog: [[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]], drums: 'four', bass: 40 },
  dream:  { name: 'Арман',   bpm: 84,  prog: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]], drums: 'soft', bass: 41 },
  pop:    { name: 'Мереке',  bpm: 112, prog: [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]], drums: 'pop', bass: 48 }
};
window.MUSIC_STYLES = Object.fromEntries(Object.entries(STYLES).map(([k, v]) => [k, v.name]));

function noiseBuf(ctx, sec = 2) { const b = ctx.createBuffer(1, SR * sec, SR); const d = b.getChannelData(0); let s = 12345; for (let i = 0; i < d.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = s / 0x3fffffff - 1; } return b; }
function impulse(ctx, sec = 2.6, decay = 2.8) { const b = ctx.createBuffer(2, SR * sec, SR); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let s = 999 + c * 77; for (let i = 0; i < d.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = (s / 0x3fffffff - 1) * Math.pow(1 - i / d.length, decay); } } return b; }

async function render({ dur, style = 'epic', cues = [], seed = 1 }) {
  const S = STYLES[style] || STYLES.epic; const total = dur + .2;
  const ctx = new OfflineAudioContext(2, Math.ceil(SR * total), SR);
  const master = ctx.createGain(); master.gain.value = .8;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .2;
  master.connect(comp); comp.connect(ctx.destination);
  // соңында ақырын сөну
  master.gain.setValueAtTime(.8, Math.max(0, dur - 1.8)); master.gain.linearRampToValueAtTime(0, dur);
  const rev = ctx.createConvolver(); rev.buffer = impulse(ctx); const revG = ctx.createGain(); revG.gain.value = .32; rev.connect(revG); revG.connect(master);
  const NB = noiseBuf(ctx);
  const send = (node, wet = .3) => { const g = ctx.createGain(); g.gain.value = wet; node.connect(g); g.connect(rev); };
  const beat = 60 / S.bpm, bar = beat * 4;

  /* аспаптар */
  const kick = (t, v = 1) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .42); o.connect(g); g.connect(master); o.start(t); o.stop(t + .45); };
  const snare = (t, v = .5) => { const s = ctx.createBufferSource(); s.buffer = NB; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = .7; const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); s.connect(f); f.connect(g); g.connect(master); send(g, .35); s.start(t, Math.random()); s.stop(t + .25);
    const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = 190; og.gain.setValueAtTime(v * .5, t); og.gain.exponentialRampToValueAtTime(.001, t + .1); o.connect(og); og.connect(master); o.start(t); o.stop(t + .12); };
  const clap = (t, v = .4) => { for (let k = 0; k < 3; k++) snare(t + k * .012, v * .6); };
  const hat = (t, v = .13, open = false) => { const s = ctx.createBufferSource(); s.buffer = NB; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 8000; const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + (open ? .3 : .05)); s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + .32); };
  const pad = (t, notes, len, v = .05) => { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(2200, t + len * .6); f.Q.value = .5; const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .5); g.gain.setValueAtTime(v, t + len - .3); g.gain.linearRampToValueAtTime(0, t + len + .2); f.connect(g); g.connect(master); send(g, .6);
    for (const n of notes) for (const d of [-7, 7]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = N(n); o.detune.value = d; o.connect(f); o.start(t); o.stop(t + len + .3); } };
  const bass = (t, n, len, v = .22) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = N(n); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380; const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.01, t + len); o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + len + .05);
    const s = ctx.createOscillator(); s.frequency.value = N(n - 12); const sg = ctx.createGain(); sg.gain.setValueAtTime(v * .9, t); sg.gain.exponentialRampToValueAtTime(.01, t + len); s.connect(sg); sg.connect(master); s.start(t); s.stop(t + len + .05); };
  const pluck = (t, n, v = .07) => { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = N(n); const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .35); o.connect(g); g.connect(master); send(g, .5); o.start(t); o.stop(t + .4); };
  const bell = (t, n, v = .12) => { for (const [m, a] of [[1, 1], [2.76, .4], [5.4, .2]]) { const o = ctx.createOscillator(); o.frequency.value = N(n) * m; const g = ctx.createGain(); g.gain.setValueAtTime(v * a, t); g.gain.exponentialRampToValueAtTime(.001, t + 1.6 / m); o.connect(g); g.connect(master); send(g, .7); o.start(t); o.stop(t + 1.7); } };
  const riser = (t1, len = 1.6, v = .22) => { const t = Math.max(0, t1 - len); const s = ctx.createBufferSource(); s.buffer = NB; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(9000, t1); const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t1 - .02); g.gain.linearRampToValueAtTime(0, t1); s.connect(f); f.connect(g); g.connect(master); send(g, .4); s.start(t); s.stop(t1 + .05); };
  const whoosh = (t, v = .2) => { const s = ctx.createBufferSource(); s.buffer = NB; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(400, t - .25); f.frequency.exponentialRampToValueAtTime(4000, t); f.frequency.exponentialRampToValueAtTime(600, t + .3); const g = ctx.createGain(); g.gain.setValueAtTime(.0001, Math.max(0, t - .3)); g.gain.exponentialRampToValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .35); s.connect(f); f.connect(g); g.connect(master); send(g, .3); s.start(Math.max(0, t - .3), Math.random()); s.stop(t + .4); };
  const impact = (t, v = .9) => { const o = ctx.createOscillator(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(28, t + 1.2); const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + 1.6); o.connect(g); g.connect(master); o.start(t); o.stop(t + 1.7);
    const s = ctx.createBufferSource(); s.buffer = NB; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(5000, t); f.frequency.exponentialRampToValueAtTime(200, t + .8); const sg = ctx.createGain(); sg.gain.setValueAtTime(v * .5, t); sg.gain.exponentialRampToValueAtTime(.001, t + 1); s.connect(f); f.connect(sg); sg.connect(master); send(sg, .8); s.start(t); s.stop(t + 1.1); };
  const roll = (t0, t1, v = .35) => { let t = t0, step = .12; while (t < t1) { snare(t, v * (.4 + .6 * (t - t0) / (t1 - t0))); t += step; step = Math.max(.035, step * .93); } };
  const pop = (t, v = .25) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(500, t); o.frequency.exponentialRampToValueAtTime(1400, t + .06); const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(g); g.connect(master); o.start(t); o.stop(t + .14); };
  const tick = (t, v = .08) => { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = 2400; const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .03); o.connect(g); g.connect(master); o.start(t); o.stop(t + .04); };
  const coin = (t, v = .12) => { [0, .07].forEach((d, i) => { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = i ? 1976 : 1319; const g = ctx.createGain(); g.gain.setValueAtTime(v, t + d); g.gain.exponentialRampToValueAtTime(.001, t + d + .25); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 5000; o.connect(f); f.connect(g); g.connect(master); o.start(t + d); o.stop(t + d + .27); }); };

  /* музыкалық негіз */
  const quiet = cues.filter(c => c.type === 'quiet');           // драмрол сияқты сәттерде барабанды өшіру
  const isQuiet = t => quiet.some(q => t >= q.t && t < q.t + (q.len || 1));
  const startAt = cues.find(c => c.type === 'drop')?.t ?? 0;    // барабан кіретін сәт
  let ci = 0;
  for (let t = 0; t < dur; t += bar, ci++) {
    const ch = S.prog[ci % S.prog.length];
    pad(t, ch, bar, S.drums === 'soft' ? .045 : .04);
    if (t + bar > startAt - .01) {
      for (let b = 0; b < 4; b++) {
        const bt = t + b * beat; if (bt < startAt - .01 || bt >= dur - .3 || isQuiet(bt)) continue;
        if (S.drums === 'four') { kick(bt, .95); hat(bt + beat / 2, .14); if (b % 2) clap(bt, .32); bass(bt + beat / 2, S.bass + (ch[0] - S.prog[0][0]), beat / 2, .2); }
        else if (S.drums === 'half') { if (b === 0 || b === 2.5) kick(bt, 1); if (b === 2) snare(bt, .55); hat(bt, .09); hat(bt + beat / 2, .06); if (b === 0) bass(bt, S.bass + (ch[0] - S.prog[0][0]), bar * .9, .24); if (b === 3) kick(bt + beat / 2, .7); }
        else if (S.drums === 'pop') { if (b % 2 === 0) kick(bt, .9); else clap(bt, .3); hat(bt + beat / 2, .1); bass(bt, S.bass + (ch[0] - S.prog[0][0]) - 12, beat * .8, .2); }
        else { if (b === 0) kick(bt, .6); if (b === 2) snare(bt, .25); hat(bt + beat / 2, .05); if (b === 0) bass(bt, S.bass + (ch[0] - S.prog[0][0]), bar * .9, .16); }
      }
    }
    // арпеджио
    const r = seed + ci; for (let k = 0; k < 8; k++) { const at = t + k * beat / 2; if (at >= dur - .5) break; if (t + bar > startAt - .01 || S.drums === 'soft') pluck(at, ch[(k * (1 + r % 2)) % ch.length] + 12 + (k % 4 === 3 ? 12 : 0), S.drums === 'soft' ? .05 : .045); }
  }
  /* сахна оқиғалары */
  for (const c of cues) {
    const t = c.t; if (t >= dur) continue;
    if (c.type === 'hit') { impact(t, c.v ?? .8); riser(t, c.rise ?? 1.2, .16); }
    else if (c.type === 'boom') impact(t, c.v ?? 1);
    else if (c.type === 'whoosh') whoosh(t, c.v ?? .22);
    else if (c.type === 'riser') riser(t, c.len ?? 1.5, c.v ?? .2);
    else if (c.type === 'roll') roll(t, t + (c.len || 1.5), c.v ?? .4);
    else if (c.type === 'bell') bell(t, c.n ?? 84, c.v ?? .12);
    else if (c.type === 'chime') { [0, .09, .18, .27].forEach((d, i) => bell(t + d, (c.n ?? 79) + [0, 4, 7, 12][i], .08)); }
    else if (c.type === 'pop') pop(t, c.v ?? .22);
    else if (c.type === 'coin') coin(t, c.v ?? .1);
    else if (c.type === 'ticks') { const n = c.n || 10, len = c.len || 1; for (let i = 0; i < n; i++) tick(t + len * (1 - Math.pow(1 - i / n, 2)), .06); }
  }
  return ctx.startRendering();
}

/* өз музыкаңды сахна ұзақтығына қию */
function fitBuffer(buf, dur, offset = 0) {
  const ctx = new OfflineAudioContext(2, Math.ceil(SR * dur), SR); const s = ctx.createBufferSource(); s.buffer = buf; const g = ctx.createGain();
  g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(1, .08); g.gain.setValueAtTime(1, Math.max(.1, dur - 1.6)); g.gain.linearRampToValueAtTime(0, dur);
  s.connect(g); g.connect(ctx.destination); s.start(0, offset); return ctx.startRendering();
}
window.Music = { render, fitBuffer, SR };
})();
