/* The view: it turns all the way round. Fingers work as on a map, a round button turns it too, and whatever would stand between you and the house steps aside. */
{
  const W = G.world, { clamp } = G.util, TAU = Math.PI * 2, calm = matchMedia('(prefers-reduced-motion: reduce)'), now = () => performance.now();
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), hyp = Math.hypot, V = W.view = { wrap }, Z1 = 10.5, FRONT = .3, QT = Math.PI / 2;
  let hot = 0, slow = 0, grab = null, log = [];

  /* ---------- the four movements ---------- */
  /* where on the floor does a point of the screen lie, once the view has arrived where it is going? */
  V.floor = (px, py, up = 0) => { /* up: the same for a point that high above the floor, on a wall */
    const o = W.to, C = W.C, w = innerWidth, h = innerHeight, t = Math.tan(C.fov * Math.PI / 360), nx = ((px + (W.vx || 0)) / w * 2 - 1) * t * C.aspect, ny = -((py + (W.vy || 0)) / h * 2 - 1) * t, sa = Math.sin(o.az), ca = Math.cos(o.az), se = Math.sin(o.el), ce = Math.cos(o.el);
    const dy = Math.min(-se + ce * ny, -Math.max(.08, se * .45)), dx = -sa * ce + ca * nx - sa * se * ny, dz = -ca * ce - sa * nx - ca * se * ny, k = -(.3 - up + se * o.d) / dy; return [o.x + sa * ce * o.d + dx * k, o.z + ca * ce * o.d + dz * k];
  };
  /* a finger on a standing wall holds on to the wall, not to the floor far behind it. How high it touches, 0: no wall there */
  const high = (px, py) => {
    const o = W.to, [fx, fz] = V.floor(px, py), sa = Math.sin(o.az), ca = Math.cos(o.az), ce = Math.cos(o.el), cy = .3 + Math.sin(o.el) * o.d, cx = o.x + sa * ce * o.d, cz = o.z + ca * ce * o.d; let u = 1; for (const w of V.wl || []) { if (!(w.k > .5)) continue; const a = (cx - w.x) * w.nx + (cz - w.z) * w.nz, b = (fx - w.x) * w.nx + (fz - w.z) * w.nz; if (a <= 0 || b >= 0) continue; const t = a / (a - b), x = cx + (fx - cx) * t - w.x, z = cz + (fz - cz) * t - w.z; if (t < u && cy * (1 - t) < 2.6 && Math.abs(x * w.nz - z * w.nx) < 4.1) u = t; }
    return u < 1 ? Math.min(cy * (1 - u), (.3 + Math.sin(o.el) * 2.6) * .55) : 0;
  };
  const shift = (dx, dz) => { const o = W.to, x = o.x + dx, z = o.z + dz, q = G.house.span; o.x = clamp(x, Math.min(-15.5, q.x0 - 2.5), Math.max(15.5, q.x1 + 2.5)); o.z = clamp(z, Math.min(-14, q.z0 - 1.5), Z1); return o.x === x && o.z === z; };
  /* the point that was taken hold of stays under the finger */
  V.shift = shift; V.hold = (px, py) => { const h = high(px, py); grab = V.floor(px, py, h); grab.h = h; };
  const follow = (px, py) => { if (!grab) { V.hold(px, py); return; } const g = V.floor(px, py, grab.h); if (!shift(grab[0] - g[0], grab[1] - g[1])) V.hold(px, py); };
  V.pan = (px, py) => { hot = now(); if (W.free) W.tourEnd(0); follow(px, py); note(); };
  /* never so far ahead of the picture that the way back would be the shorter one */
  V.turn = da => { const o = W.to, c = W.cam; o.az = clamp(o.az + da, c.az - 2.6, c.az + 2.6); };
  V.tilt = de => { W.to.el = clamp(W.to.el + de, W.focus ? .16 : .22, 1.35); };
  V.orbit = (dx, dy, k = .006) => { hot = now(); if (Math.abs(dx) > 2) V.used = 1; V.turn(-dx * k); V.tilt(dy * .005); note(); };
  /* a bigger house may be looked at from further away */
  V.far = () => { const q = G.house.span; return clamp(Math.max((q.x1 - q.x0) * .95, (q.z1 - q.z0) * 1.25) + 4, 27, 42); };
  V.zoom = (f, px, py) => { const o = W.to, fix = px !== undefined && !W.focus && !W.free && !(V.lock && V.lock()), h = fix ? high(px, py) : 0, g = fix && V.floor(px, py, h); o.d = clamp(o.d * f, 2.6, V.far()); if (fix) { const n = V.floor(px, py, h); shift(g[0] - n[0], g[1] - n[1]); } };
  V.wheel = e => { const u = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 300 : 1, dx = e.deltaX * u, dy = e.deltaY * u; if (Math.abs(dx) > Math.abs(dy) * 1.4 && !e.shiftKey) { V.turn(dx * .0032); return; } V.zoom(Math.exp(clamp(dy || dx, -400, 400) * (e.ctrlKey ? .009 : .0011)), e.clientX, e.clientY); };

  /* letting go in the middle of a movement: the view rolls out softly */
  const KEY = ['x', 'z', 'az', 'el'], note = () => { const o = W.to, t = now(); log.push({ t, x: o.x, z: o.z, az: o.az, el: o.el }); while (log.length > 2 && t - log[0].t > 90) log.shift(); };
  V.release = () => { const a = log[0], b = log[log.length - 1], o = W.to; if (a && b !== a && now() - b.t < 80 && !calm.matches && !W.focus) { const s = .22 / Math.max(.016, (b.t - a.t) / 1e3), q = k => (b[k] - a[k]) * s; shift(clamp(q('x'), -5, 5), clamp(q('z'), -5, 5)); V.turn(clamp(q('az'), -1.1, 1.1)); V.tilt(clamp(q('el'), -.25, .25)); slow = now(); } log = []; grab = null; hot = 0; };
  V.rate = () => W.free ? 2.6 : now() - hot < 140 ? 22 : now() - slow < 900 ? 4.6 : 7;

  /* ---------- two fingers ---------- */
  /* both the same way: sideways turns, up and down tilts. Otherwise as on a map: apart zooms, a twist turns, and the spot between the fingers stays between them */
  let two = null; V.twoEnd = () => { if (two) { two = null; V.release(); } }; V.twoNew = () => { two = null; grab = null; log = []; };
  V.two = (a, b) => {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = Math.max(30, hyp(a[0] - b[0], a[1] - b[1])), an = Math.atan2(b[1] - a[1], b[0] - a[0]), q = two; if (!q) { two = { a: [...a], b: [...b], mx, my, d, an, m: '', tw: 0, zo: 0, r: 0, s: 0 }; return; }
    const da = wrap(an - q.an), dz = Math.log(d / q.d), dx = mx - q.mx, dy = my - q.my;
    if (!q.m) {
      const u = [a[0] - q.a[0], a[1] - q.a[1]], v = [b[0] - q.b[0], b[1] - q.b[1]], lu = hyp(...u), lv = hyp(...v), hi = Math.max(lu, lv), lo = Math.min(lu, lv); if (hi < 9 || lo < 4 && hi < 18) return;
      q.m = lo > hi * .4 && (u[0] * v[0] + u[1] * v[1]) / (lu * lv) > .7 ? 'orbit' : 'map'; Object.assign(q, { mx, my, d, an }); V.hold(mx, my); return;
    }
    Object.assign(q, { mx, my, d, an }); q.tw += da; q.zo += dz; const arc = Math.abs(q.tw) * d / 2;
    if (q.m === 'orbit') { if (Math.abs(q.zo) > .2 || arc > 55) { q.m = 'map'; q.tw = q.zo = 0; V.hold(mx, my); return; } V.orbit(dx, dy, clamp(3.6 / innerWidth, .0055, .0095)); return; }
    hot = now(); if (!q.s && Math.abs(q.zo) > .06) q.s = 1; if (!q.r && arc > 20 + Math.min(34, Math.abs(q.zo) * 130)) q.r = 1; const o = W.to;
    if (q.s) o.d = clamp(o.d / Math.exp(dz), 2.6, V.far()); if (q.r) V.turn(da); if (!W.focus && !W.free) follow(mx, my); note();
  };

  /* once all the way round, to show that it can be done */
  V.show = () => { let n = 0; const go = () => { if (n++ < 4 && !W.play.scene) { const o = W.to, u = (o.az - FRONT) / QT; V.turn(FRONT + (Math.floor(u + .3) + 1) * QT - o.az); slow = now(); if (calm.matches) { W.cam.az = o.az; n = 9; } G.emit('sound', 'tap'); setTimeout(go, 950); } }; go(); };

  /* ---------- once a frame, before the picture is placed ---------- */
  V.pre = (ptr, dt) => {
    const o = W.to, c = W.cam, K = W.keys, n = o.az - c.az; if (Math.abs(n) > Math.PI) c.az += TAU * Math.round(n / TAU); if (K.q) V.turn(-dt * 1.7); if (K.e) V.turn(dt * 1.7);
    if (ptr.size === 2 && !G.rt.held && !(W.play && (W.play.boxHeld || W.play.scene))) { const p = [...ptr.values()]; V.two(p[0], p[1]); } else if (two) V.twoEnd(); V.infront();
  };

  /* ---------- walls: full height behind the rooms, a low edge wherever you look in ---------- */
  /* the wall that is being mended stays, and the view stays in front of it */
  const pinned = () => { const M = W.mend, o = M && M.on() && M.M.o; if (!o || !o.wall) return null; const [id, sd] = o.wall.split('|'); return (V.wl || []).find(w => w.rm === id && w.side === sd) || null; };
  V.infront = () => { const w = pinned(); if (!w) return; const o = W.to, q = (o.x - w.x) * w.nx + (o.z - w.z) * w.nz, k = clamp(q, .08, 1.5) - q, u = (o.x - w.x) * w.nz - (o.z - w.z) * w.nx, l = clamp(u, -3.9, 3.9) - u; o.x += w.nx * k + w.nz * l; o.z += w.nz * k - w.nx * l; const a = Math.atan2(w.nx, w.nz), da = wrap(o.az - a); if (Math.abs(da) > 1.15) o.az -= (da - Math.sign(da) * 1.15) * .35; };
  V.walls = (walls, dt) => {
    V.wl = walls; const pin = pinned();
    const c = W.cam, P = W.C.position, fx = -Math.sin(c.az), fz = -Math.cos(c.az), st = calm.matches ? 1 : dt * 6.5;
    for (const w of walls) {
      let v = w === pin || (P.x - w.x) * w.nx + (P.z - w.z) * w.nz > .3; if (v && w !== pin && (c.x - w.x) * w.nx + (c.z - w.z) * w.nz < (w.k > .5 ? -.35 - .8 * clamp((11 - c.d) / 4) : -.3) && fx * w.nx + fz * w.nz < -.5) v = false; /* looking at something behind it; seen from close by a standing wall waits longer before it gives way */
      if (w.k === undefined) w.k = v ? 1 : 0; else if (w.k === (v ? 1 : 0) && w.d) continue; else w.k = clamp(w.k + (v ? st : -st)); w.d = 1; const e = w.k * w.k * (3 - 2 * w.k); w.full.visible = w.k > .01; w.full.scale.y = Math.max(.01, e); w.low.visible = e < .14; if (w.up) w.up(e);
    }
  };

  /* ---------- trees, hedges and neighbours' houses that would cover the house ---------- */
  const things = V.things = []; V.add = (x, z, h, r, set, o = {}) => { const t = { x, z, h, r, set, k: 1, ...o }; things.push(t); return t; }; V.drop = t => { const i = things.indexOf(t); if (i >= 0) things.splice(i, 1); };
  /* does the shadow that it throws, seen from the eye, fall on the house or the garden? */
  const B9 = G.house.span, covers = (t, P) => {
    const y = P.y, dx = t.x - P.x, dz = t.z - P.z, D = hyp(dx, dz); if (t.lane && P.z > 14.4) return true; if (D < t.r + 1.2) return y < t.h + 1.6; const a = Math.max(0, D - t.r), b = y > t.h + .05 ? D * y / (y - t.h) + t.r * .5 : 400, ux = dx / D, uz = dz / D, m = t.r * .55; let lo = a, hi = Math.min(b, 400);
    for (const [p, u, l, h] of [[P.x, ux, B9.x0 - .3 - m, B9.x1 + .3 + m], [P.z, uz, B9.z0 - .3 - m, 10 + m]]) { if (Math.abs(u) < 1e-5) { if (p < l || p > h) return false; continue; } let s = (l - p) / u, e = (h - p) / u; if (s > e) [s, e] = [e, s]; lo = Math.max(lo, s); hi = Math.min(hi, e); if (lo > hi) return false; } return true;
  };
  V.aside = dt => { const P = W.C.position, g = G.scenery.sg; if (g) g.visible = P.z > 13.5 || Math.cos(W.cam.az) < .55; const st = calm.matches ? 1 : dt * 4.5, n = things.length; for (let i = 0; i < n; i++) { const t = things[i], on = t.off || !(W.free && !t.always) && covers(t, P) ? 0 : 1; if (t.k === on) continue; t.k = clamp(t.k + (on ? st : -st)); t.set(Math.max(.001, t.k * t.k * (3 - 2 * t.k))); } };

  /* boards for sale turn round to whoever is looking */
  V.signs = l => { const a = W.cam.az; for (const s of l) { if (s.userData.to === undefined) s.userData.to = 0; if (Math.abs(wrap(a - s.userData.to)) > .95) s.userData.to = Math.round((a - FRONT) / QT) * QT; const d = wrap(s.userData.to - s.rotation.y); if (Math.abs(d) > .002) s.rotation.y += d * (calm.matches ? 1 : .11); } };
}
