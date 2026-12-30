/* An itch. A cat scratches with a hind paw at the ear, the neck and the chin, about four strokes a second, in bursts with a short stop to listen;
   it nibbles at the root of its tail, its flank and its thigh, the skin on its back twitches, it whips round, jumps up as if something had pinched it, and rubs along furniture and door posts.
   Facts and sources: docs/notes/natural-movements.md */
{
  const P = G.POSES, FX = G.POSEFX, MO = FX.MO, SIT = P.sit, sin = Math.sin, cos = Math.cos, PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = x => { x = clamp(x); return x * x * (3 - 2 * x); }, win = (u, a, b, f = .16) => sm((u - a) / f) * (1 - sm((u - b) / f)), bump = (u, a, b) => u < a || u > a + b ? 0 : sin((u - a) / b * PI);
  const HZ = 4.2 * PI * 2;
  /* one stroke: quick along the skin, a little off it on the way back. w: how far in, k: how strong */
  const stroke = (e, t, k, ax, ay, az) => { const w = t * HZ, v = sin(w + .45 * sin(w)), off = Math.max(0, cos(w)); e.ky += v * ay * k; e.kz += v * az * k; e.kx += (off * ax - .05) * k; return v * k; };
  /* the whole body goes along with it: hips and shoulders tremble, the head leans into the paw, the ear is bent over */
  const shiver = (e, t, k) => { const w = t * HZ; e.ph += sin(w + .8) * .012 * k; e.ch += sin(w + 2) * .007 * k; e.roll += sin(w + 1.2) * .022 * k; e.hr += sin(w + .4) * .045 * k; e.hp += sin(w - .5) * .03 * k; e.tt += .6 * k; };
  Object.assign(P, {
    /* right hind paw behind the right ear: the head is laid over to it, the back is round, the eyes are shut */
    screar: { ...SIT, ph: .31, ch: .86, arch: .3, bend: -.8, roll: -.1, nk: .5, hp: .34, hy: -.5, hr: .62, kb: 1, kx: .84, ky: .5, kz: -.34, c0: .035, c2: .22, a0: .03, b0: .03, a2: .02, b2: .035, lid: 1.04, ear: .34, ty: .4, tw: .02, meta: .9 },
    /* under the chin: the head goes up and back, the paw comes in from below */
    scrchin: { ...SIT, ph: .31, ch: .8, arch: .3, bend: -.92, roll: -.1, nk: .3, hp: -.14, hy: -.62, hr: .5, kb: 1, kx: .86, ky: -.5, kz: .02, c0: .035, c2: .22, a0: .03, b0: .03, a2: .01, b2: .03, lid: 1.02, ear: .2, ty: .4, tw: .02, meta: .9 },
    /* the toes are smelled and licked afterwards */
    scrtoes: { ...SIT, ph: .31, ch: .84, arch: .36, bend: -.7, roll: -.06, nk: .66, hp: .5, hy: -.45, hr: .12, kb: 1, kx: .22, ky: -.5, kz: .98, c0: .035, c2: .22, a0: .03, b0: .03, a2: .02, b2: .035, lid: .62, ear: .08, ty: .4, tw: .02, meta: .9 },
    /* nibbling at the root of the tail, standing up: the body is a hoop */
    nibtail: { ph: .9, ch: .86, arch: .24, bend: 2.55, nk: .5, hp: .62, hy: 1.1, hr: -.2, a0: .01, b0: .02, tp: .2, tc: .06, ty: -.25, tw: .1, lid: .7, ear: .22 },
    /* and at the flank, sitting */
    nibside: { ...SIT, ch: .76, arch: .34, bend: 1.9, nk: .84, hp: 1, hy: 1.2, hr: -.1, a0: 0, b0: .02, lid: .74, ear: .2, tw: .08 },
    /* something moved on its back: it stops dead and looks there */
    twitchy: { ph: .95, ch: .97, bend: .9, nk: .1, hp: .1, hy: 1.05, tp: .1, tc: .05, tw: .35, lid: 0, ear: .42 },
    /* cheek first, then the whole flank along an edge that stands to its right */
    rubcheek: { ph: 1, ch: .97, roll: .1, bend: -.18, nk: .1, hp: .05, hy: -.35, hr: .5, tp: 1.05, tc: .09, tw: .08, lid: .8, ear: .14 },
    rubside9: { ph: .98, ch: .95, roll: .2, rh: .05, bend: -.12, nk: .06, hp: .02, hy: -.12, hr: .3, tp: .85, tc: .08, tw: .12, lid: .72, ear: .2 },
  });
  Object.assign(MO, {
    /* 3.7 s: up, a long burst, a stop with the paw still in the air, a shorter and harder one, down */
    screar: (e, t, u) => { const q = u % 3.7, a = win(q, .34, 1.72), b = win(q, 2.12, 3.32), k = a + b * 1.12; stroke(e, t, k, .16, .3, .26); shiver(e, t, k); const r = win(q, 1.78, 2.02, .1); e.lid = -.72 * r; e.ear = -.24 * r + sin(t * HZ + 1) * .1 * k; e.hy = .14 * r; e.kz += .12 * sm((q - 2) / .3) * (1 - sm((q - 3.4) / .2)); e.mouth = .1 * b; },
    scrchin: (e, t, u) => { const q = u % 3, k = win(q, .32, 1.35) + win(q, 1.66, 2.7); stroke(e, t, k, .14, .16, .32); shiver(e, t, k * .9); e.hp = -.05 * sin(q * 1.1); e.lid = .1 * k; e.mouth = .06 * k; },
    scrtoes: (e, t, u) => { const n = win(u, .3, .8, .12), l = win(u, .95, 2.3, .15), w = t * 6.2; e.hp = sin(t * 26) * .018 * n + cos(w) * .09 * l; e.nk = cos(w - .4) * .03 * l; const a = Math.max(0, sin(w)) * l; e.tg = a; e.tu = cos(w); e.mouth = a * .2; e.lid = -.3 * n; },
    /* corn on the cob: tiny quick bites with the front teeth, walking along the fur, a pull, and again */
    nibtail: (e, t, u) => { const q = u % 2.1, k = win(q, .1, 1.5, .12), w = t * 44; e.mouth = (.13 + .13 * sin(w)) * k + .3 * bump(q, 1.5, .3); e.hp = sin(w) * .035 * k + .08 * sin(q * 3) - .2 * bump(q, 1.5, .4); e.nk = .05 * sin(q * 3 + 1); e.hy = .16 * (q / 2.1 - .4); e.tt = 1; e.tp = .1 * sin(t * 9); e.ph = sin(w * .5) * .006 * k; e.rh = sin(t * 7) * .03 * k; },
    nibside: (e, t, u) => { const q = u % 1.9, k = win(q, .1, 1.35, .12), w = t * 44; e.mouth = (.13 + .13 * sin(w)) * k; e.hp = sin(w) * .04 * k - .16 * bump(q, 1.35, .45); e.hy = .2 * sin(u * .9); e.bend = .16 * sin(u * .9); e.nk = -.06 * bump(q, 1.35, .45); e.tt = .7; },
    /* the skin on the back ripples from the shoulders to the tail, the tail whips */
    twitchy: (e, t, u) => { const q = u % 1.5, k = bump(q, 0, .5) + .7 * bump(q, .62, .4), w = t * 52; e.roll = sin(w) * .05 * k; e.rh = sin(w - 1.6) * .09 * k; e.arch = -.06 * k; e.tw = .5 * k; e.tt = 1; e.ear = .3 * k; e.hp = .06 * sin(t * 3); },
    rubcheek: (e, t, u) => { const q = u % 1.7, p = sm(q / 1.05) * (1 - sm((q - 1.2) / .45)); e.sz = -.03 + .11 * p; e.hr = -.3 * p + .1; e.hy = .3 * p; e.hp = -.12 * p; e.nk = -.1 * p; e.roll = .07 * p; e.lid = .15 * p; e.tp = .12 * sin(t * 2.2); },
    rubside9: (e, t, u) => { const w = u * 5.2; e.sz = .05 * sin(w); e.roll = .05 + .04 * cos(w); e.rh = .07 * sin(w + 1); e.hr = .14 * sin(w - .6); e.bend = .12 * sin(w * .5); e.lid = .12; e.tt = .5; },
  });
  Object.assign(FX.RATE, { screar: 11, scrchin: 11, scrtoes: 8, nibtail: 10, nibside: 9, twitchy: 20, rubcheek: 8, rubside9: 8 });
  for (const k of ['screar', 'scrchin', 'scrtoes']) FX.UPLEG[k] = FX.UPLEG[k + 'R'] = 1; FX.UPLEG.nibside = FX.UPLEG.nibsideR = 1; for (const k of ['screar', 'scrchin', 'scrtoes', 'nibside']) FX.SEATED[k] = FX.SEATED[k + 'R'] = 1; FX.WIDE.twitchy = FX.WIDE.twitchyR = 1;
  for (const k of ['screar', 'scrchin', 'scrtoes', 'nibtail', 'nibside', 'twitchy', 'rubcheek', 'rubside9']) { P[k + 'R'] = FX.flip(P[k]); MO[k + 'R'] = FX.flipMO(MO[k]); FX.RATE[k + 'R'] = FX.RATE[k]; }

  /* ---------- when it itches ---------- */
  const H = G.house, S = () => G.S(), M9 = G.move9, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), hyp = Math.hypot, X = G.itch = {};
  /* places to rub along: the side of a cupboard, a scratching tree, the post of a door. The edge is then to the right of the cat (sd 1) or to its left (-1) */
  X.edges = (c, a, far = 6) => {
    const s = G.bulk(c), l = [], room = H.roomAt(a.x, a.z), gap = .15 * s + .03, add = (x, z, nx, nz, w) => { if (hyp(x - a.x, z - a.z) > far || H.roomAt(x, z) !== room || !H.isOpen(x, z) || H.zone(x, z) !== H.zone(a.x, a.z)) return; const h = H.hit(x, z, .1 * s); if (h || M9.taken(a, x, z, .3 * s)) return; for (const sd of [1, -1]) { const yaw = sd > 0 ? Math.atan2(-nz, nx) : Math.atan2(nz, -nx), fx = sin(yaw), fz = cos(yaw); if (H.hit(x + fx * .42 * s, z + fz * .42 * s, .09 * s) || !H.isOpen(x + fx * .5 * s, z + fz * .5 * s)) continue; l.push({ x, z, yaw, sd, w: hyp(x - a.x, z - a.z) + w + rnd(1.2) }); } };
    for (const i of S().items) { const I = G.I[i.id]; if (I.flat || I.move || I.roam || I.nest || Math.abs(i.x - a.x) > far || Math.abs(i.z - a.z) > far || G.world && G.world.topOf(i.id) < .34) continue; const [hw, hd] = H.ext(i.id, i.r); for (const q of [-1, 1]) { add(i.x + q * (hw + gap), i.z + rnd(-.4, .4) * hd, q, 0, I.use === 'rub' ? -3 : 0); add(i.x + rnd(-.4, .4) * hw, i.z + q * (hd + gap), 0, q, I.use === 'rub' ? -3 : 0); } }
    for (const d of H.doors()) if (!d.shut && !d.front && Math.abs(d.x - a.x) < far && Math.abs(d.z - a.z) < far) for (const q of [-1, 1]) for (const r of [-1, 1]) d.ax === 'x' ? add(d.x + r * (.14 + gap), d.z + q * 1.12, r, 0, .6) : add(d.x + q * 1.12, d.z + r * (.14 + gap), 0, r, .6);
    return l.sort((p, q) => p.w - q.w);
  };
  /* walk to an edge, first the cheek, then the whole side; often it turns round and does the other side too */
  X.rub = (c, a, o = {}) => { for (const e of X.edges(c, a, o.far).slice(0, 5)) { const R = e.sd > 0 ? '' : 'R', t = o.soft ? 1.7 * (1 + (rnd(2.4) | 0)) : 1.7; if (!M9.go(a, e.x, e.z, 'rubcheek' + R, { dur: t, gait: o.gait || 'walk', fit: [e.x, e.z], face: [e.x + sin(e.yaw), e.z + cos(e.yaw)] })) continue; a.q = o.soft ? (o.q || []) : [['rubside9' + R, rnd(2.6, 4.4)], ...(rnd() < .5 ? [['rubcheek' + R, 1.7]] : []), ...(o.q || [])]; return true; } return false; };
  /* the body is longer than the point it stands on: is there a wall or a cupboard inside it? f, b: how far it reaches to the front and to the back */
  X.fits = (x, z, yaw, s, f = .3, b = .3) => { const u = sin(yaw), v = cos(yaw); for (let d = -b; d <= f + .01; d += .1) if (H.hit(x + u * d * s, z + v * d * s, .05)) return false; return true; };
  const start = (c, a, l) => { a.sv9 = 0; a.y < .3 && M9.release(a); a.it = a.y > .02 ? a.it : null; const f = l.shift(); M9.here(a, f[0], f[1]); a.yaw2 = undefined; a.q = l; return true; };
  /* one attack of itching, in the order cats do it */
  const plan = (c, id) => {
    const R = id === 'ears' ? c.id % 2 ? 'R' : '' : rnd() < .5 ? 'R' : '', Q = rnd() < .5 ? 'R' : '', r = rnd(), scr = (k, n) => [k + R, 3.7 * n - .1], toes = rnd() < .5 ? [['scrtoes' + R, 2.4]] : [], end = rnd() < .35 ? [['shake', .95]] : [];
    if (id === 'ears') return r < .5 ? [['shake', .95], scr('screar', rnd() < .4 ? 2 : 1), ...toes, ['shake', .95]] : r < .75 ? [scr('screar', 1), ['idle', rnd(1.7, 2.6)], scr('screar', 1)] : [['shake', .95], ['idle', 2]];
    if (id === 'tick') return r < .5 ? [['twitchy' + Q, 1.4], ['nibside' + Q, rnd(3.6, 5.6)]] : r < .8 ? [scr('scrchin', .8), ...toes] : [['nibtail' + Q, rnd(3.5, 5)]];
    return r < .32 ? [scr('screar', rnd() < .35 ? 2 : 1), ...toes, ...end] : r < .46 ? [['scrchin' + R, 2.9], ...toes, ...end] : r < .7 ? [['twitchy' + Q, 1.4], ['nibtail' + Q, rnd(3.4, 6.2)], ...end] : r < .84 ? [['nibside' + Q, rnd(3.6, 5.6)], ['screar' + R, 3.6]] : [['twitchy' + Q, .8], ['itchhop', .5], ['nibtail' + Q, rnd(2, 4)]];
  };
  const ITCHY = { fleas: [.62, .024], ears: [.5, .03], tick: [.34, .04] };
  X.ill = (c, a, v) => {
    const I = c.ill, y = I && ITCHY[I.id]; if (!y || a.y > .3 || a.sy9 > S().day || rnd() > y[0] * (v ? .45 : 1)) return false; a.sy9 = S().day + y[1] * (v ? 2.2 : 1) * rnd(.7, 1.4);
    if (a.y < .02 && I.id !== 'tick' && rnd() < .3 && X.rub(c, a, { q: rnd() < .4 ? [['shake', .95]] : [] })) return true;
    const l = plan(c, I.id); if (a.y > .02) { const f = l.filter(q => !['itchhop'].includes(q[0]) && !q[0].startsWith('nibtail') && !q[0].startsWith('twitchy')); if (!f.length) return false; return start(c, a, f); }
    /* too close to a wall to sit down: a step away from it first */
    const s = G.bulk(c); if (!X.fits(a.x, a.z, a.yaw, s)) { const [x, z] = M9.roomy(a.x, a.z, .42 * s); if (hyp(x - a.x, z - a.z) > .1 && H.free(x, z) && M9.go(a, x, z, l[0][0], { dur: l[0][1] })) { l.shift(); a.q = l; return true; } if (!X.fits(a.x, a.z, a.yaw, s, .2, .2)) return false; }
    return start(c, a, l);
  };
  /* a healthy cat scratches now and then too, just once */
  X.once = (c, a) => a.y < .02 && G.age(c) > 3 && start(c, a, [[(rnd() < .7 ? 'screar' : 'scrchin') + (rnd() < .5 ? 'R' : ''), 1.9]]);

  /* the jump as if something had pinched it, tufts and tiny black dots that get away */
  P.itchhop = { ...P.jump }; MO.itchhop = MO.jump; FX.RATE.itchhop = 26; FX.AIR.itchhop = 1;
  const tuft = (c, a, dt) => { const k = a.k; if (!/^(scr|nib|rubs)/.test(k) || k.startsWith('scrtoes') || a.t < .5) return; a.tf9 = (a.tf9 || 0) - dt; if (a.tf9 > 0) return; a.tf9 = rnd(.45, 1.1); const s = G.bulk(c), W = G.world, far = k.startsWith('nibt') ? -.3 : k.startsWith('nibs') ? -.05 : .34, x = a.x + sin(a.yaw) * far * s, z = a.z + cos(a.yaw) * far * s, y = a.y + (k.startsWith('nib') ? .26 : .42) * s; if (!W || !W.spawn) return; const col = X.col(c); W.spawn('puff', x + rnd(-.06, .06), y, z + rnd(-.06, .06), { c: col, s: rnd(.035, .06), vx: rnd(-.25, .25), vz: rnd(-.25, .25), vy: rnd(.12, .35), g: .22, sway: .3, life: rnd(1.1, 1.9) }); if (c.ill && c.ill.id === 'fleas' && !c.ill.v && rnd() < .5) W.spawn('dot', x, y, z, { c: '#3a2620', s: .026, vx: rnd(-1.1, 1.1), vz: rnd(-1.1, 1.1), vy: rnd(1.1, 1.8), g: 5, life: .62 }); };
  X.col = c => { const p = G.look(c); return p.col && (p.col.base || p.col[0]) || p.base || '#e9ddcf'; };
  { const s0 = G.stepAgents; G.stepAgents = dt => { s0(dt); for (const c of S().cats) { const a = G.agents.get(c.id); if (!a || a.st !== 'do' || !a.k) continue; if (a.k === 'itchhop') { const q = clamp(a.t / .46); a.y = Math.max(0, sin(q * PI)) * .3 * G.bulk(c); if (a.t + dt >= a.dur) { a.y = 0; a.ld = .22; } } else tuft(c, a, dt); } }; }
  { const n0 = G.homes && G.homes.next; if (n0) G.homes.next = (c, a) => n0(c, a) || !c.ill && !c.court && rnd() < .012 && X.once(c, a) || false; }
}
