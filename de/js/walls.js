/* A cat stays on its side of the wall: not only its middle, also nose, paws and bottom. How far a cat reaches depends on what it does, so every pose has its own measure.
   Whoever comes too close is held back while walking, and takes a small step back or turns along the wall when it sits or stands. Open doorways count as open. */
{
  const H = G.house, A = G.agents, { sin, cos, min, max, abs } = Math, HALF = 4, FACE = .1;
  /* forwards, backwards and to the side from the middle, in parts of the cat's size: measured on the real body. Everything else is about as long as a standing cat */
  const STD = [.6, .38, .18], REACH = {}, SETS = { '.6 .5 .15': 'walk', '.6 .6 .15': 'run itchhop', '.6 .55 .2': 'walkup', '.65 .5 .15': 'sneak', '.4 .35 .2': 'sit yawn meow', '.5 .35 .2': 'sitlow groom lick holdpaw', '.5 .45 .25': 'loaf sphinx wake', '.5 .45 .35': 'lounge rollup', '.25 .4 .4': 'sleep', '.3 .4 .35': 'sleepcurl', '.55 .5 .4': 'sleepside', '.55 .55 .35': 'sleepback', '.55 .45 .25': 'sleeploaf doze illoaf shyloaf shyhiss', '.45 .45 .25': 'yawnlow', '.55 .45 .35': 'nurse', '.7 .4 .2': 'eat bury skcreep skhold skpeek', '.7 .4 .15': 'drink bow treat9', '.55 .4 .2': 'ready', '.65 .4 .15': 'lean dig skpin illwalk', '.5 .4 .25': 'squat shypeek', '.55 .35 .2': 'bat licked sneeze', '.3 .6 .2': 'scratch', '.4 .4 .35': 'spin', '.6 .6 .2': 'stretch', '.6 .8 .35': 'roll', '.6 .5 .4': 'wrestle', '.3 .35 .2': 'beg', '.65 .4 .2': 'sniff knead skbite illsniff', '.45 .45 .15': 'leap', '.5 .4 .2': 'swat fight', '.6 .5 .5': 'fight2', '.6 .35 .3': 'washface', '.3 .35 .45': 'washside', '.3 .35 .4': 'washleg nibside', '.45 .4 .15': 'reach', '.65 .35 .2': 'bathe', '.55 .4 .15': 'carry', '.6 .55 .15': 'skfly', '.5 .35 .25': 'earscr', '.45 .35 .3': 'screar', '.4 .35 .25': 'scrchin', '.5 .35 .3': 'scrtoes', '.25 .45 .35': 'nibtail', '.45 .4 .3': 'twitchy', '.65 .4 .3': 'rubcheek', '.65 .45 .3': 'rubside9', '.6 .4 .2': 'shylook', '.7 .45 .2': 'shysniff', '.6 .45 .25': 'shyhand', '.45 .35 .2': 'watch9' };
  for (const k in SETS) for (const p of SETS[k].split(' ')) REACH[p] = k.split(' ').map(Number); G.REACH = REACH;
  const REST = { sleep: 1, doze: 1, loaf: 1, lounge: 1, nurse: 1, sulk: 1, roll: 1, ill: 1, lay: 1 }, CLOSER = { claw: 1, scratch: 1, eat: 1, drink: 1 }, OFF = { held: 1, fall: 1, boxed: 1, scene: 1, hop: 1 }, P = Array(18).fill(0), wrap = v => Math.atan2(sin(v), cos(v));
  const doorAt = (R, ax, at, u, m) => H.gap(R, ax, at, u, m);

  const one = (a, c, dt) => {
    const R = H.roomAt(a.x, a.z); if (!R || R.out || !G.S().rooms[R.id]) return; const q = R.hall ? H.wide(a.x, a.z) : H.rect(R); if (min(a.x - q.x0, q.x1 - a.x, a.z - q.z0, q.z1 - a.z) > 1.35) { a.rc9 = null; return; }
    const s = G.bulk(c), t = REACH[a.pose] || REACH[String(a.pose).replace(/R$/, '')] || STD, r = a.rc9 || (a.rc9 = [...t]), e = 1 - Math.exp(-dt * 7), moves = a.st !== 'do'; /* has just turned along the wall: does not turn back into it, whatever it wants to look at */ if (a.hk9 && (moves || a.hk9[0] !== a.k || (a.hk9[2] -= dt) < 0)) a.hk9 = null; if (a.hk9) { a.yaw = a.yaw2 = a.hk9[1]; a.wy = 0; } for (let i = 0; i < 3; i++) r[i] += (t[i] - r[i]) * e;
    /* upright at the wall or with the head in the bowl it is shorter than on the way there: now the last bit */
    if (a.sh9) { if (moves || !CLOSER[a.k]) a.sh9 = null; else if (a.pose !== 'walk' && a.pose !== 'stand' && a.t > .15) { const u = a.sh9[0] - a.x, v = a.sh9[1] - a.z, d = Math.hypot(u, v), k = min(d, .55 * dt); if (d < .01) a.sh9 = null; else { a.x += u / d * k; a.z += v / d * k; } } }
    const sn = sin(a.yaw), cs = cos(a.yaw), f = r[0] * s, b = r[1] * s, w = r[2] * s; let n = 0; const put = (d, o) => { P[n++] = a.x + sn * d + cs * o; P[n++] = a.z + cs * d - sn * o; }; put(f, 0); put(f * .6, w); put(f * .6, -w); put(-b * .7, w); put(-b * .7, -w); put(-b, 0);
    /* where the head really is: it turns and leans to the side */
    const O = a.orb; if (O && a.orbOk) { let u = O[6] - O[3], v = O[7] - O[4]; const l = Math.hypot(u, v) || 1, g = O[8]; u /= l; v /= l; put(O[7] + v * g * 1.1, O[6] + u * g * 1.1); put(O[7] - u * g * .9, O[6] + v * g * .9); put(O[7] + u * g * .9, O[6] - v * g * .9); }
    /* in the middle of an open door: go on */
    const front = R.hall && H.yard() && a.z > 2.2 && abs(a.x - 2.5) < .75; let x0 = 0, x1 = 0, z0 = 0, z1 = 0, nose = 0; const wx0 = a.x - q.x0 < .7 && doorAt(R, 'x', q.x0, a.z, .95), wx1 = q.x1 - a.x < .7 && doorAt(R, 'x', q.x1, a.z, .95), wz0 = a.z - q.z0 < .7 && doorAt(R, 'z', q.z0, a.x, .95), wz1 = front || q.z1 - a.z < .7 && doorAt(R, 'z', q.z1, a.x, .95);
    for (let i = 0; i < n; i += 2) {
      const x = P[i], z = P[i + 1], i0 = q.x0 + FACE - x, i1 = x - q.x1 + FACE, j0 = q.z0 + FACE - z, j1 = z - q.z1 + FACE; if (i0 <= 0 && i1 <= 0 && j0 <= 0 && j1 <= 0) continue; const h = R.hall && H.roomAt(x, z) === R && !(i0 > 0 && x > q.x0 || i1 > 0 && x < q.x1 || j0 > 0 && z > q.z0 || j1 > 0 && z < q.z1); if (h) continue;
      if (i0 > x0 && !wx0 && !doorAt(R, 'x', q.x0, z, .8)) { x0 = i0; nose = i < 6 || i > 11 ? 1 : -1; } if (i1 > x1 && !wx1 && !doorAt(R, 'x', q.x1, z, .8)) { x1 = i1; nose = i < 6 || i > 11 ? 1 : -1; } if (j0 > z0 && !wz0 && !doorAt(R, 'z', q.z0, x, .8)) { z0 = j0; nose = i < 6 || i > 11 ? 1 : -1; } if (j1 > z1 && !wz1 && !doorAt(R, 'z', q.z1, x, .8)) { z1 = j1; nose = i < 6 || i > 11 ? 1 : -1; }
    }
    let mx = x0 && x1 ? 0 : x0 - x1, mz = z0 && z1 ? 0 : z0 - z1; const m = Math.hypot(mx, mz); if (m < .004 && (moves || !a.ow9 || abs(a.ow9[0]) + abs(a.ow9[1]) < .01)) { a.ow9 = null; return; }
    /* there already, as near as this body can come */
    if (a.st === 'go' && a.path && a.pi === a.path.length - 1) { const p = a.path[a.pi], u = p[0] - a.x, v = p[1] - a.z, d = Math.hypot(u, v); if (u * mx + v * mz < 0 && d < (a.fit ? .12 : a.loose ? .3 : .7 * s) + (a.bl9 = a.bl9 && a.bl9[0] === p ? [p, a.bl9[1] + dt] : [p, 0])[1] * .6 && (u * sn + v * cs) > 0) { a.sh9 = d > .03 && CLOSER[a.k] ? [p[0], p[1]] : null; a.fit = null; a.pi = a.path.length; } }
    const k = min(m, (moves ? (a.v || 0) + 1.2 : REST[a.k] ? .3 : .75) * dt); if (m > 0) { mx *= k / m; mz *= k / m; } /* sitting or lying: a soft start, no trembling between a wall and a neighbour */ if (moves) a.ow9 = null; else { const w = a.ow9 || (a.ow9 = [0, 0]), g = 1 - Math.exp(-dt * 6); w[0] += (mx / dt - w[0]) * g; w[1] += (mz / dt - w[1]) * g; mx = w[0] * dt; mz = w[1] * dt; } const ok = (x, z) => H.roomAt(x, z) === R && (H.free(x, z) || a.loose || !H.free(a.x, a.z) || !H.hit(x, z, .12 * s));
    if (ok(a.x + mx, a.z + mz)) { a.x += mx; a.z += mz; } else if (abs(mx) > abs(mz) ? ok(a.x + mx, a.z) : ok(a.x, a.z + mz)) { if (abs(mx) > abs(mz)) a.x += mx; else a.z += mz; } else if (m >= .004) {
      /* something stands behind it: turn along the wall instead */
      const dot = sn * mx + cs * mz, side = cs * mx - sn * mz; if (abs(dot) > .15 * k) { a.yaw = wrap(a.yaw + (side >= 0 ? 1 : -1) * (nose > 0 ? 1 : -1) * min((moves ? 6 : 1.8) * dt, .5)); if (!moves) { a.yaw2 = a.yaw; a.hk9 = [a.k, a.yaw, 5]; } else a.v = min(a.v || 0, .5); }
    }
  };
  /* up on a shelf or a bookcase that stands at a wall: lie along the wall, not into it, and turn already in the air */
  const deep = (q, x, z, yaw, r, s) => { const sn = sin(yaw), cs = cos(yaw); let m = 0; for (const [d, o] of [[r[0], 0], [r[0] * .7, r[2] * .8], [r[0] * .7, -r[2] * .8], [0, r[2]], [0, -r[2]], [-r[1] * .8, r[2] * .7], [-r[1] * .8, -r[2] * .7], [-r[1], 0]]) { const u = x + (sn * d + cs * o) * s, v = z + (cs * d - sn * o) * s; m = max(m, q.x0 + FACE - u, u - q.x1 + FACE, q.z0 + FACE - v, v - q.z1 + FACE); } return m; };
  const along = (q, x, z, yaw, r, s) => { let b = yaw, bd = 99; for (let k = 0; k < 24; k++) { const y = yaw + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .2618, e = deep(q, x, z, y, r, s) * 9 + Math.ceil(k / 2) * .035; if (e < bd) { bd = e; b = y; } } return wrap(b); };
  const box = (x, z) => { const R = H.roomAt(x, z); return !R || R.out || !G.S().rooms[R.id] ? null : R.hall ? H.wide(x, z) : H.rect(R); }, near = (q, x, z, d) => min(x - q.x0, q.x1 - x, z - q.z0, q.z1 - z) < d;
  G.atWall = (x, z, d) => { const q = box(x, z); return !!q && near(q, x, z, d); };
  const high = (a, c, dt) => {
    const it = a.it, s = G.bulk(c); if (a.st === 'hop') { const h = a.hop; if (!h || h.creep || h.sl || h.w > 0 || h.t < .1 || h.b[1] < .1) return; const q = box(h.b[0], h.b[2]); if (!q || !near(q, h.b[0], h.b[2], .75 * s + .1)) return; if (!h.yw) { const F = it && (H.SPOTS[it.id] || [])[a.spot]; /* a seat with only one direction: that one, and already in the air */ h.yw = [F && F[4] < .05 && h.end === 'do' ? wrap(F[3] + it.r * Math.PI / 2) : along(q, h.b[0], h.b[2], a.yaw, STD, s)]; } a.yaw2 = h.yw[0]; return; }
    if (a.st !== 'do' || !it) return; const q = box(a.x, a.z), P = (H.SPOTS[it.id] || [])[a.spot]; if (!q || !P || !near(q, a.x, a.z, .85 * s + .1)) { a.sp9 = null; return; }
    const r = REACH[a.pose] || REACH[String(a.pose).replace(/R$/, '')] || STD; if (P[4] >= .05 && !P[6] && a.k !== 'circle' && a.k !== 'tail' && a.yaw2 !== undefined && (a.yaw2 !== a.yw9 || a.pw9 !== a.pose)) { if (deep(q, a.x, a.z, a.yaw2, r, s) > (a.yaw2 === a.yw9 ? .1 : .05 /* lies well already: does not turn again for a finger's breadth */)) { a.yaw2 = along(q, a.x, a.z, a.yaw2, r, s); if (a.ry !== undefined) a.ry = a.yaw2; } a.yw9 = a.yaw2; a.pw9 = a.pose; }
    /* and a hand's breadth away from it, when that is still not enough. Not out of a bowl with a rim */
    if (H.SIDES[it.id]) { a.sp9 = null; return; } const k9 = it.uid + ':' + a.spot; if (!a.sp9 || a.sp9[0] !== k9) a.sp9 = [k9, a.x, a.z]; const w = r[2], sn = sin(a.yaw), cs = cos(a.yaw); let mx = 0, mz = 0; for (const [d, o] of [[r[0], 0], [0, w], [0, -w], [-r[1], 0]]) { const u = a.x + (sn * d + cs * o) * s, v = a.z + (cs * d - sn * o) * s; const i0 = q.x0 + FACE - u, i1 = u - q.x1 + FACE, j0 = q.z0 + FACE - v, j1 = v - q.z1 + FACE; if (i0 > 0) mx = max(mx, i0); if (i1 > 0) mx = min(mx, -i1); if (j0 > 0) mz = max(mz, j0); if (j1 > 0) mz = min(mz, -j1); }
    const m = Math.hypot(mx, mz); if (m < .01) return; const k = min(m, .35 * dt) / m, x = a.x + mx * k, z = a.z + mz * k; if (Math.hypot(x - a.sp9[1], z - a.sp9[2]) < .17 * s) { a.x = x; a.z = z; }
  };
  /* ---------- open doors: a leaf that stands open is like a thin wall, on both sides of it. Hinge, direction, length of every one, as far open as it is just now ---------- */
  const LF = []; let lfT = 9; const DX = 2.5; G.on('door', () => { lfT = 9; }); G.on('house', () => { lfT = 9; });
  const leaves = dt => {
    const W = G.world; if ((lfT += dt) > .5) { lfT = 0; LF.length = 0; for (const d of H.doors()) for (const s of [-1, 1]) LF.push({ k: d.k, ax: d.ax, s, x: d.ax === 'x' ? d.x : d.x + s * (d.front ? .67 : .97), z: d.ax === 'x' ? d.z + s * .97 : d.z, l: d.front ? .66 : .955, o: 0, v: 0 }); }
    for (const L of LF) { const o = W && W.doorA ? W.doorA(L.k) : 1, t = o * 1.62, c = cos(t), n = sin(t); L.v = dt > 0 ? abs(o - L.o) / dt : 0; L.o = o; if (L.ax === 'x') { L.ux = n; L.uz = -L.s * c; } else { L.ux = -L.s * c; L.uz = n; } }
  };
  const byLeaf = (a, c, dt) => {
    const s = G.bulk(c), up = a.y > .12, moves = a.st !== 'do'; let px = 0, pz = 0, tn = 0, sw = 0, near9 = 0;
    for (const L of LF) {
      if (L.o < .06) continue; const dx = a.x - L.x, dz = a.z - L.z, u0 = dx * L.ux + dz * L.uz; if (abs(dx) > 1.9 || abs(dz) > 1.9 || u0 < -.9 * s || u0 > L.l + .9 * s) continue; const nx = L.uz, nz = -L.ux, v0 = dx * nx + dz * nz; if (abs(v0) > .95 * s) continue; near9 = 1;
      const r = a.rc8 || STD, q = (r[2] * s + .035), sn = sin(a.yaw), cs = cos(a.yaw), sd = v0 < 0 ? -1 : 1; let pos = 0, neg = 0, tip = 0, t9 = 0, ta = 0;
      const see = (x, z, w, k) => { /* a point of the body, seen from its middle: does the leaf stand between, or is it closer than its own breadth? */
        const u = x * L.ux + z * L.uz + u0, v = x * nx + z * nz + v0, cut = v * v0 < 0 ? u0 + (u - u0) * v0 / (v0 - v) : 9, thr = cut > -.06 && cut < L.l; let m = 0, g = v < 0 ? -1 : 1;
        if (thr) { g = sd; m = abs(v) + w; } else if (u > -.06 && u < L.l && abs(v) < w) m = w - abs(v); if (m <= 0) return; if (g > 0) pos = max(pos, m); else neg = max(neg, m); tip = max(tip, L.l + w * .6 - min(thr ? max(cut, 0) : u, u));
        if (k && m > ta) { ta = m; const e = (cs * nx - sn * nz) * k * g; t9 = abs(e) < .05 ? 0 : e > 0 ? 1 : -1; } };
      const f = r[0] * s, b = r[1] * s; for (const k of [.35, .7, 1]) { see(sn * f * k, cs * f * k, k === 1 ? .05 : q * (1.15 - k * .35), 1); see(-sn * b * k, -cs * b * k, k === 1 ? .05 : q, -1); } see(0, 0, q, 0);
      const O = a.orb; if (O && a.orbOk) see(sn * O[7] + cs * O[6], cs * O[7] - sn * O[6], O[8] * .95, 0);
      if (!pos && !neg) continue; sw = max(sw, L.v); const m = pos && neg ? 0 : pos - neg; if (m && tip < abs(m)) { px += L.ux * tip; pz += L.uz * tip; } else { px += nx * m; pz += nz * m; } tn = t9 || tn;
    }
    if (!near9) { a.lw9 = a.rc8 = null; return; }
    { const t = REACH[a.pose] || REACH[String(a.pose).replace(/R$/, '')] || STD, r = a.rc8 || (a.rc8 = [...t]), e = 1 - Math.exp(-dt * 7); for (let i = 0; i < 3; i++) r[i] += (t[i] - r[i]) * e; }
    const m = Math.hypot(px, pz), w = a.lw9 || (a.lw9 = [0, 0, 0]), g = 1 - Math.exp(-dt * (moves || sw ? 22 : 6)), v = m < .004 ? 0 : min(m * (moves ? 14 : 7), sw ? 3.4 : moves ? (a.v || 0) * 1.1 + 1 : REST[a.k] || up ? .3 : .7); w[0] += ((m ? px / m * v : 0) - w[0]) * g; w[1] += ((m ? pz / m * v : 0) - w[1]) * g; w[2] += ((m > .02 ? tn * min(m * (moves ? 22 : 9), moves ? 5 : 1.3) : 0) - w[2]) * g;
    const mx = w[0] * dt, mz = w[1] * dt, R = H.roomAt(a.x, a.z), ok = (x, z) => { const Q = H.roomAt(x, z); return !!(Q && G.S().rooms[Q.id]) && (Q === R || moves) && (up || H.free(x, z) || a.loose || !H.free(a.x, a.z)); };
    if (abs(mx) + abs(mz) > 1e-5) { if (ok(a.x + mx, a.z + mz)) { a.x += mx; a.z += mz; } else if (ok(a.x + mx, a.z)) a.x += mx; else if (ok(a.x, a.z + mz)) a.z += mz; } if (abs(w[2]) > .01) { a.yaw = wrap(a.yaw + w[2] * dt); if (!moves) { a.yaw2 = a.yaw; if (a.ry !== undefined) a.ry = a.yaw; } }
  };
  /* is there room to turn round once before lying down */
  G.spinOk = (a, c) => { const q = box(a.x, a.z); return !q || a.y < .12 || !near(q, a.x, a.z, .38 * G.bulk(c) + FACE); };

  G.offWalls = dt => { if (!(dt > 0)) return; leaves(dt); for (const c of G.S().cats) { if (c.away || c.pen) continue; const a = A.get(c.id); if (!a || a.hide || a.by || a.bth) continue; if (a.st === 'hop' || a.y > .12 && a.it) { if (!a.row) high(a, c, dt); if (a.st !== 'hop' && a.k !== 'ride' && !a.row) byLeaf(a, c, dt); continue; } if (OFF[a.st] || a.row && a.y > .05) continue; one(a, c, dt); byLeaf(a, c, dt); } };
}
