/* The little band: tunes written for the game. Piano, harp, flute, marimba, bells, electric piano and bass are recorded notes (snd/band.mp3);
   until those have arrived, and for the thumb piano and the music box, the notes are worked out here. */
{
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, Q = { maj7: [0, 4, 7, 11], maj9: [0, 4, 11, 14], m7: [0, 3, 7, 10], m9: [0, 3, 10, 14], 7: [0, 4, 7, 10], 9: [0, 4, 10, 14], 13: [0, 4, 10, 21], '7sus': [0, 5, 7, 10], '9sus': [0, 5, 10, 14], 6: [0, 4, 7, 9], 69: [0, 4, 9, 14], m6: [0, 3, 7, 9], '7b9': [0, 4, 10, 13], dim: [0, 3, 6, 9], add9: [0, 4, 7, 14], m: [0, 3, 7, 12], '': [0, 4, 7, 12] };
  const pc = s => (N[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12) % 12;
  const chord = s => { const [m, bs] = s.split('/'), k = /^[A-G][#b]?/.exec(m)[0], r = pc(k), q = Q[m.slice(k.length)], b = bs ? pc(bs) : r; const v = [...new Set(q.map(i => (r + i) % 12))].map(p => { let n = 54 + ((p - 54) % 12 + 12) % 12; return n; }).sort((a, b) => a - b); return { r, b: 36 + ((b - 4 + 12) % 12) + 4, f: 36 + ((b + 7 - 4) % 12) + 4, v, q: q.map(i => (r + i) % 12) }; };
  const line = s => { let t = 0; const o = []; for (const w of s.trim().split(/\s+/)) { if (w === '|') continue; const [n, d] = w.split('.'), l = +d; if (n !== '-') { const m = /^([A-G][#b]?)(\d)$/.exec(n); o.push([t, pc(m[1]) + 12 * (+m[2] + 1) + (m[1] === 'Cb' ? 12 : 0), l]); } t += l; } o.len = t; return o; };
  /* bar = eighth notes in a bar; every tune: a first idea, a second idea, and how to accompany them */
  const SONGS = [
    { id: 'sill', t: 'Sonnige Fensterbank', s: [0, 1], bpm: 88, sw: .6, bar: 8, lead: 'piano', two: 'kal', night: 'box', comp: 'arp', by: 'gtr', bass: 'half', perc: 'brush',
      A: ['Cmaj7 Am7 Dm7 G9sus Em7 A7 Dm9 G13', 'E5.2 G5.1 E5.1 D5.2 C5.2 | A4.1 C5.1 E5.4 -.2 | F5.2 A5.1 F5.1 E5.2 D5.2 | G4.1 A4.1 D5.4 -.2 | E5.2 G5.1 B5.1 A5.2 G5.2 | E5.1 C#5.1 E5.4 -.2 | F5.1 E5.1 D5.1 F5.1 A5.2 C6.2 | B5.3 A5.1 G5.2 -.2'],
      B: ['Fmaj7 Fm6 Em7 A7 Dm7 G7 Cmaj7 G9sus', 'A5.3 G5.1 F5.2 E5.2 | Ab5.3 G5.1 F5.2 D5.2 | G5.3 F#5.1 G5.2 B5.2 | A5.4 G5.1 E5.1 C#5.2 | F5.1 D5.1 F5.1 A5.1 C6.2 A5.2 | B5.1 A5.1 G5.1 F5.1 D5.2 B4.2 | C5.3 D5.1 E5.4 | -.8'] },
    { id: 'stairs', t: 'Pfoten auf der Treppe', s: [0, 2], bpm: 104, sw: .5, bar: 6, lead: 'mar', two: 'flute', night: 'box', comp: 'waltz', by: 'gtr', bass: 'one', perc: 'waltz',
      A: ['Fmaj7 Dm7 Gm7 C7 Fmaj7 D7 Gm7 C7', 'C5.1 F5.1 A5.2 G5.1 F5.1 | A5.1 F5.1 D5.4 | Bb4.1 D5.1 F5.2 G5.1 F5.1 | E5.4 C5.2 | C5.1 F5.1 A5.2 C6.1 A5.1 | F#5.4 D5.2 | G5.1 A5.1 Bb5.2 A5.1 G5.1 | E5.2 G5.4'],
      B: ['Bbmaj7 Bbm6 Am7 D7 Gm7 C7 F6 C7', 'D6.3 C6.1 Bb5.2 | Db6.3 C6.1 Bb5.2 | C6.3 A5.1 E5.2 | F#5.2 A5.2 C6.2 | Bb5.3 A5.1 G5.2 | E5.2 G5.2 Bb5.2 | A5.4 F5.2 | -.6'] },
    { id: 'blink', t: 'Langsames Blinzeln', s: [3, 2], bpm: 68, sw: .5, bar: 8, lead: 'piano', two: 'piano', night: 'piano', comp: 'ballad', by: 'piano', bass: 'one', perc: '', calm: 1,
      A: ['Dmaj9 Bm7 Gmaj7 A7sus F#m7 Bm7 Em9 A9sus', 'F#5.4 E5.2 D5.2 | A4.2 D5.2 F#5.4 | B5.3 A5.1 F#5.2 D5.2 | E5.6 -.2 | A5.4 E5.2 C#5.2 | F#5.2 D5.2 B4.4 | G5.3 F#5.1 E5.2 B4.2 | D5.4 B4.2 -.2'],
      B: ['Gmaj7 A/G F#m7 Bm7 Em7 Gm6 Dadd9 A7sus', 'B5.2 D6.2 A5.4 | C#6.3 B5.1 A5.2 E5.2 | A5.2 C#6.2 E5.4 | D5.2 F#5.2 B5.4 | G5.3 F#5.1 E5.4 | Bb5.3 A5.1 G5.2 E5.2 | F#5.6 E5.2 | D5.6 -.2'] },
    { id: 'window', t: 'Fensterwetter', s: [2, 3], bpm: 80, sw: .54, bar: 8, lead: 'flute', two: 'gtr', night: 'ep', comp: 'pick', by: 'gtr', bass: 'half', perc: 'brush',
      A: ['Am9 Fmaj7 Cadd9 G/B Am9 Fmaj7 Dm7 E7', 'E5.3 C5.1 B4.2 A4.2 | C5.3 D5.1 E5.4 | G5.3 E5.1 D5.2 C5.2 | D5.6 -.2 | E5.3 A5.1 G5.2 E5.2 | F5.3 E5.1 C5.4 | D5.2 F5.2 A5.2 G5.1 F5.1 | E5.4 G#4.2 B4.2'],
      B: ['Fmaj7 G6 Em7 Am7 Dm7 G7 Cmaj7 E7', 'A5.3 G5.1 E5.2 C5.2 | B5.3 A5.1 G5.2 D5.2 | G5.3 F#5.1 E5.2 B4.2 | C5.2 E5.2 A5.4 | F5.3 E5.1 D5.2 F5.2 | G5.2 F5.2 D5.2 B4.2 | E5.6 C5.1 D5.1 | B4.4 -.4'] },
    { id: 'market', t: 'Morgens auf dem Markt', s: [1, 0], bpm: 100, sw: .5, bar: 8, lead: 'ep', two: 'flute', night: 'ep', comp: 'bossa', by: 'gtr', bass: 'bossa', perc: 'shaker',
      A: ['Gmaj7 Gmaj9 Am7 D9 Bm7 E7b9 Am7 D9', '-.1 D5.1 G5.1 B5.2 A5.1 G5.2 | F#5.3 D5.1 B4.4 | -.1 C5.1 E5.1 G5.2 F#5.1 E5.2 | F#5.3 E5.1 C5.4 | -.1 D5.1 F#5.1 A5.2 G5.1 F#5.2 | G#5.3 F5.1 D5.4 | -.1 C5.1 E5.1 G5.1 B5.2 A5.2 | F#5.6 -.2'],
      B: ['Cmaj7 Cm6 Bm7 E7 A7 A7 Am7 D7', 'E5.1 G5.1 B5.3 A5.1 G5.2 | Eb5.1 G5.1 A5.3 G5.1 Eb5.2 | D5.1 F#5.1 A5.3 G5.1 F#5.2 | E5.2 G#5.2 B5.4 | C#5.1 E5.1 A5.3 G5.1 E5.2 | C#5.4 -.4 | C5.1 E5.1 G5.1 A5.1 C6.2 A5.2 | F#5.4 D5.4'] },
    { id: 'string', t: 'Wollknäuel', s: [1, 3], bpm: 96, sw: .64, bar: 8, lead: 'kal', two: 'mar', night: 'box', comp: 'stride', by: 'gtr', bass: 'half', perc: 'brush',
      A: ['C6 A7 D7 G7 C6 E7 Fmaj7 G7', 'G5.1 E5.1 G5.1 E5.1 A5.2 G5.2 | C#5.1 E5.1 G5.1 E5.1 A5.2 -.2 | F#5.1 D5.1 F#5.1 A5.1 C6.2 A5.2 | B5.1 A5.1 G5.1 F5.1 D5.2 -.2 | G5.1 E5.1 G5.1 C6.1 A5.2 G5.2 | G#5.2 B5.1 G#5.1 E5.2 -.2 | A5.1 C6.1 A5.1 F5.1 E5.1 F5.1 A5.2 | B5.2 G5.1 F5.1 D5.2 -.2'],
      B: ['Fmaj7 Fm6 Em7 A7 D7 G7 C6 G7', 'C6.3 A5.1 F5.2 A5.2 | C6.3 Ab5.1 F5.2 Ab5.2 | B5.3 G5.1 E5.2 G5.2 | A5.2 G5.1 E5.1 C#5.4 | D5.1 F#5.1 A5.1 C6.1 B5.2 A5.2 | G5.2 F5.1 D5.1 B4.2 D5.2 | E5.2 G5.2 C5.4 | -.8'] },
  ];
  for (const g of SONGS) for (const k of ['A', 'B']) g[k] = { c: g[k][0].split(' ').map(chord), m: line(g[k][1]), n: g[k][0].split(' ') };

  /* ---------- instruments: each note is worked out once, then reused ---------- */
  const SR = 32000, hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const ring = (x, f, a, d, ph = 1.5708) => { if (f > SR * .45) return; const w = 2 * Math.PI * f / SR, r = Math.exp(-d / SR), c = 2 * r * Math.cos(w), q = r * r; let y1 = a * Math.sin(ph - w) / r, y2 = a * Math.sin(ph - 2 * w) / q; for (let i = 0; i < x.length; i++) { const y = c * y1 - q * y2; x[i] += y; y2 = y1; y1 = y; } };
  const soft = (x, atk, rel = .06) => { const a = atk * SR, n = x.length, r = rel * SR; let p = 1e-6; for (let i = 0; i < n; i++) { if (i < a) x[i] *= .5 - .5 * Math.cos(Math.PI * i / a); if (i > n - r) x[i] *= (n - i) / r; p = Math.max(p, Math.abs(x[i])); } for (let i = 0; i < n; i++) x[i] /= p; return x; };
  const puff = (x, a, len, k) => { let y = 0; for (let i = 0; i < len * SR && i < x.length; i++) { y += (Math.random() * 2 - 1 - y) * k; x[i] += y * a * (1 - i / (len * SR)) ** 2; } };
  const MAKE = {
    piano: m => { const f = hz(m), x = new Float32Array(SR * (m > 76 ? 2.2 : 3)); for (let n = 1; n < 12; n++) { const g = f * n * Math.sqrt(1 + .0004 * n * n), a = Math.pow(n, -1.35) * Math.exp(-g / 2300); for (const e of [-.00022, .00022]) { ring(x, g * (1 + e), a * .36, 2.1 + n * .55 + f / 520, 0); ring(x, g * (1 + e * 1.6), a * .14, .75 + n * .22 + f / 1500, 0); } } puff(x, .16, .025, .12); return soft(x, .005, .4); },
    gtr: m => { const f = hz(m), x = new Float32Array(SR * 2), P = SR / f, L = Math.floor(P - .5), fr = P - .5 - L, b = new Float32Array(L + 2); let y = 0; for (let i = 0; i <= L; i++) { y += (Math.random() * 2 - 1 - y) * .34; b[i] = y; } const cm = Math.max(1, L * .18 | 0), b0 = b.slice(); for (let i = 0; i <= L; i++) b[i] = b0[i] - .8 * b0[(i + cm) % (L + 1)]; let i0 = 0, pv = 0; const g = Math.pow(.001, 1 / (f * (m > 64 ? 1.7 : 2.6))); for (let i = 0; i < x.length; i++) { const p = i0, q = (i0 + 1) % (L + 1), v = b[p] * fr + b[q] * (1 - fr), o = g * (.5 * v + .5 * pv); pv = v; x[i] = v; b[p] = o; i0 = q; } let d = 0; for (let i = 0; i < x.length; i++) { d += (x[i] - d) * .5; x[i] = d; } return soft(x, .002, .3); },
    mar: m => { const f = hz(m), x = new Float32Array(SR * .9); ring(x, f, 1, 5.5 + f / 260, 0); ring(x, f * 3.98, .2, 19, 0); ring(x, f * 9.6, .05, 42, 0); puff(x, .22, .012, .3); return soft(x, .0025, .15); },
    kal: m => { const f = hz(m), x = new Float32Array(SR * 1.5); ring(x, f, 1, 3.3 + f / 520, 0); ring(x, f * 2.005, .13, 6, 0); ring(x, f * 5.45, .1, 21, 0); puff(x, .18, .01, .5); return soft(x, .002, .3); },
    box: m => { const f = hz(m), x = new Float32Array(SR * 2.2); ring(x, f, 1, 2 + f / 900, 0); ring(x, f * 2.01, .26, 3.4, 0); ring(x, f * 3.02, .1, 6, 0); ring(x, f * 5.42, .07, 14, 0); return soft(x, .002, .4); },
    glo: m => { const f = hz(m), x = new Float32Array(SR * 1.8); ring(x, f, 1, 2.6, 0); ring(x, f * 2.756, .22, 6, 0); ring(x, f * 5.404, .06, 14, 0); return soft(x, .002, .4); },
    ep: m => { const f = hz(m), x = new Float32Array(SR * 2.4); ring(x, f, 1, 1.5 + f / 900, 0); ring(x, f * 1.0015, .4, 1.3 + f / 900, 0); ring(x, f * 2, .2, 3.2, 0); ring(x, f * 7.05, .035, 18, 0); return soft(x, .006, .5); },
    bass: m => { const f = hz(m), x = new Float32Array(SR * 1.5); ring(x, f, 1, 1.9, 0); ring(x, f * 2, .34, 3, 0); ring(x, f * 3, .1, 5, 0); puff(x, .1, .015, .1); return soft(x, .008, .4); },
  };
  const GAIN = { piano: .4, gtr: .3, mar: .42, kal: .4, box: .3, glo: .2, ep: .34, bass: .27, flute: .13 };
  /* recorded notes: which ones there are, and how loud each instrument plays */
  const REAL = { piano: ['pno', .9], gtr: ['gtr', .36], flute: ['flt', .5], mar: ['mar', .6], glo: ['glo', .42], ep: ['ep', .9], bass: ['bass', .75] }; for (const v in REAL) REAL[v].push(Object.keys(G.SND.band).filter(k => k.replace(/\d/g, '') === REAL[v][0]).map(k => +k.replace(/\D/g, '')));
  const BUFS = new Map(); /* worked-out notes fit every context */
  G.music = ctx => {
    const bufs = BUFS, out = ctx.createGain(), lp = ctx.createBiquadFilter(), perc = ctx.createGain(), send = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 7600; lp.Q.value = .3; perc.connect(lp); lp.connect(out); lp.connect(send); send.gain.value = .3; out.gain.value = .5;
    const buf = (v, m) => { const st = v === 'gtr' || v === 'bass' ? 2 : 3, b = Math.round(m / st) * st, k = v + b; let e = bufs.get(k); if (!e) { const x = MAKE[v](b); e = ctx.createBuffer(1, x.length, SR); e.copyToChannel(x, 0); bufs.set(k, e); } return [e, Math.pow(2, (m - b) / 12)]; };
    const nz = ctx.createBuffer(1, SR * .5, SR); { const x = nz.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    const hit = (t, f, q, a, d, v, type = 'bandpass') => { const s = ctx.createBufferSource(), k = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = nz; k.type = type; k.frequency.value = f; k.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + a + d); s.connect(k).connect(g).connect(perc); s.onended = () => { s.disconnect(); k.disconnect(); g.disconnect(); }; s.start(t, Math.random() * .2); s.stop(t + a + d + .02); };
    const note = (v, m, t, d, g = 1, to = lp) => {
      t = Math.max(t, ctx.currentTime); const o = ctx.createGain(), P = G.audio.PACK.band, R = P && P.b && REAL[v];
      if (R) {
        const k = R[2].reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a), c = P.t[R[0] + k], r = Math.pow(2, (m - k) / 12), s = ctx.createBufferSource(), fl = v === 'flute', e = fl ? Math.max(.14, d * .97) : v === 'bass' ? d : v === 'piano' || v === 'ep' ? d + .5 : d + .9; g *= R[1]; s.buffer = P.b; s.playbackRate.value = r; s.connect(o).connect(to); s.start(t, P.o + c[0], c[1]);
        if (fl) { o.gain.setValueAtTime(0, t); o.gain.linearRampToValueAtTime(g, t + .035); } else o.gain.setValueAtTime(g, t); if (e < c[1] / r) { o.gain.setValueAtTime(g, t + e); o.gain.setTargetAtTime(0, t + e, fl ? .035 : v === 'bass' ? .05 : .16); s.stop(t + e + .9); } s.onended = () => { s.disconnect(); o.disconnect(); }; return;
      }
      g *= GAIN[v];
      if (v === 'flute') { const f = hz(m), e = Math.max(.12, d * .96), a = ctx.createOscillator(), b = ctx.createOscillator(), bg = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); a.type = 'sine'; b.type = 'triangle'; bg.gain.value = .32; a.frequency.setValueAtTime(f * .985, t); a.frequency.linearRampToValueAtTime(f, t + .05); b.frequency.value = f; l.frequency.value = 5.1; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(e > .4 ? f * .0055 : 0, t + Math.min(e, .5)); l.connect(lg); lg.connect(a.frequency); lg.connect(b.frequency); o.gain.setValueAtTime(0, t); o.gain.linearRampToValueAtTime(g, t + .055); o.gain.setValueAtTime(g, t + Math.max(.06, e - .09)); o.gain.linearRampToValueAtTime(0, t + e + .06); a.connect(o); b.connect(bg).connect(o); o.connect(to); for (const q of [a, b, l]) { q.start(t); q.stop(t + e + .1); } a.onended = () => { for (const q of [a, b, bg, l, lg, o]) q.disconnect(); }; return; }
      const [b, r] = buf(v, m), s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = r; s.connect(o).connect(to); s.start(t); o.gain.setValueAtTime(g, t); const full = b.duration / r, e = v === 'piano' || v === 'ep' ? d + .5 : v === 'bass' ? d : d + .8; if (e < full) { o.gain.setValueAtTime(g, t + e); o.gain.setTargetAtTime(0, t + e, v === 'bass' ? .05 : .16); s.stop(t + e + .9); } s.onended = () => { s.disconnect(); o.disconnect(); };
    };
    /* write one whole tune out as [seconds, play function], so it can be scheduled a little at a time */
    const score = (g, o = {}) => {
      const R = Math.random, ev = [], e8 = 30 / g.bpm, B = g.bar, at = (bar, x) => { const k = Math.floor(x), f = x - k, sw = g.sw - .5; return (bar * B + k + f + (k % 2 && B === 8 ? sw * 2 : 0)) * e8; }, add = (t, f) => ev.push([Math.max(0, t + (R() - .5) * .014), f]);
      const parts = ['i', 'A', 'A', 'B', 'A', 'o'], night = () => o.night ? o.night() : 0, rain = () => o.rain ? o.rain() : 0; let bar = 0, na = 0;
      const back = (c, bar, q, n) => { // accompaniment for one bar
        const V = c.v, by = g.by, hold = e8 * B; const p = (x, i, v, d = 2) => add(at(bar, x), t => note(by, V[Math.min(i, V.length - 1)], t, d * e8, v * q * (.86 + R() * .24)));
        if (g.comp === 'arp') [[0, 0], [1, 1], [2, 2], [3, 1], [4, 3], [5, 2], [6, 1], [7, 2]].forEach(([x, i]) => p(x, i, x % 4 ? .62 : .8, 3)); else if (g.comp === 'pick') [[0, 0], [2, 2], [3, 1], [4, 0], [5, 3], [6, 2], [7, 1]].forEach(([x, i]) => p(x, i, x % 4 ? .62 : .82, 3));
        else if (g.comp === 'ballad') [[0, 0], [2, 1], [3, 2], [4, 3], [6, 2]].forEach(([x, i]) => p(x, i, .4, 4)); else if (g.comp === 'waltz') for (const x of [2, 4]) for (let i = 1; i < V.length; i++) p(x + i * .02, i, x === 2 ? .52 : .42, 1); else if (g.comp === 'stride') for (const x of [2, 6]) for (let i = 1; i < V.length; i++) p(x + i * .02, i, .5, .8);
        else if (g.comp === 'bossa') for (const x of n % 2 ? [1, 4, 7] : [0, 3, 6]) for (let i = 1; i < V.length; i++) p(x + i * .02, i, .5, 1.3);
        const b = (x, m, v, d) => add(at(bar, x), t => note(g.by === 'piano' ? 'piano' : 'bass', m, t, d * e8, v * q)); if (g.bass === 'one') b(0, c.b, .72, B - .5); else if (g.bass === 'half') { b(0, c.b, .8, 3.6); b(4, n % 4 === 3 ? c.b : c.f, .6, 3.4); } else { b(0, c.b, .8, 2.6); b(3, c.b, .42, .8); b(4, c.f, .7, 2.6); b(7, c.f, .4, .8); }
      };
      const drums = (bar, q) => { const k = g.perc; if (k === 'brush') { for (const x of [2, 6]) add(at(bar, x), t => hit(t, 2600, .5, .012, .13, .05 * q)); for (let x = 0; x < 8; x++) if (x % 2 || R() < .6) add(at(bar, x), t => hit(t, 7200, .8, .004, .035, .02 * q)); } else if (k === 'shaker') for (let x = 0; x < 8; x++) add(at(bar, x), t => hit(t, 6400, .9, .018, .045, (x % 4 === 2 ? .042 : .022) * q)); else if (k === 'waltz') for (const x of [2, 4]) add(at(bar, x), t => hit(t, 3400, .6, .008, .07, .032 * q)); };
      for (const P of parts) {
        if (P === 'i') { for (let k = 0; k < 2; k++) back(g.A.c[k], bar + k, .85, k); bar += 2; continue; }
        if (P === 'o') { const c = chord({ sill: 'Cmaj9', stairs: 'F69', blink: 'Dadd9', window: 'Am9', market: 'Gmaj9', string: 'C69' }[g.id]), t0 = bar * B * e8, up = [...c.v, ...c.v.map(v => v + 12)].slice(0, 6); up.forEach((m, i) => add(t0 + i * e8 * 1.25, t => note(g.by, m, t, 8 * e8, .6 - i * .04))); add(t0, t => note('bass', c.b, t, 6 * e8, .7)); add(t0 + 7.8 * e8, t => note(night() > .5 ? 'box' : 'glo', up[up.length - 1] + 12, t, 5 * e8, .5)); bar += Math.ceil(16 / B); continue; }
        if (P === 'A') na++; const S = g[P], n = S.c.length, first = P === 'A' && na === 1, start = bar; let v = null; const lead = () => v || (v = night() > .55 ? g.night : first || (P === 'A' && na === 3) ? g.lead : g.two);
        for (let k = 0; k < n; k++) { back(S.c[k], bar + k, P === 'B' ? .92 : 1, k); if (!(first && k < 4)) drums(bar + k, first ? .7 : 1); if (R() < .9) add(at(bar + k, 4 + (R() * 3 | 0)), t => { if (rain() > .3) note('glo', S.c[k].v[1 + (R() * 3 | 0) % (S.c[k].v.length - 1)] + 24, t, 3 * e8, .42); }); }
        S.m.forEach(([x, m, d], i) => { const b0 = Math.floor(x / B), arc = .84 + .16 * Math.sin((b0 % 4 + .5) / 4 * Math.PI), a = (x % B === 0 ? 1 : x % 2 ? .82 : .92) * arc; add(at(start + b0, x % B), t => { const L = lead(), up = L === 'box' ? 12 : L === 'gtr' ? -12 : 0; note(L, m + up, t, d * e8, a * (.94 + R() * .12)); if (na === 3 && P === 'A' && x % B === 0 && L !== 'box') note('glo', m + 12, t + .01, d * e8, .28); }); if (na > 1 && d >= 3 && R() < .16 && m + 2 < 86) add(at(start + b0, x % B) - .075, t => { const L = lead(); if (L !== 'flute') note(L, m + (L === 'box' ? 12 : L === 'gtr' ? -12 : 0) - 1 - (S.c[b0].q.includes((m + 11) % 12) ? 0 : 1), t, .07, .4); }); });
        bar += n;
      }
      ev.sort((a, b) => a[0] - b[0]); return { ev, len: (bar * B) * e8 + 2.5 };
    };
    return { out, lp, perc, send, note, score, SONGS };
  };
  G.music.SONGS = SONGS; G.music.hz = hz; G.music.REAL = REAL; G.music.MAKE = MAKE; G.music.GAIN = GAIN;
}
