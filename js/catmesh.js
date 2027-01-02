/* Sculpts a cat from its genes: smooth signed-distance body and head turned into a mesh, plus tail, ears, eyes and face. */
{
  const lerp = (a, b, t) => a + (b - a) * t, clamp = G.util.clamp, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const B = G.BONE = { pel: 0, s1: 1, s2: 2, chest: 3, neck: 4, head: 5, earL: 6, earR: 7, tail: 8, fl: 15, fr: 18, hl: 21, hr: 25, N: 29 }; // tail 8..14, front legs 3 bones, hind legs 4
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };

  /* ---- primitives ---- */
  const cone = (a, b, ra, rb, k, o) => { const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2 || 1e-9; const p = { k, ...o, t: 0 }; p.d = (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2]; let t = (px * ab[0] + py * ab[1] + pz * ab[2]) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; p.t = t; const dx = px - ab[0] * t, dy = py - ab[1] * t, dz = pz - ab[2] * t; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * t); }; const r = Math.max(ra, rb); p.min = [0, 1, 2].map(i => Math.min(a[i], b[i]) - r); p.max = [0, 1, 2].map(i => Math.max(a[i], b[i]) + r); return p; };
  const ell = (c, r, k, o) => { const p = { k, ...o, t: 0 }; p.d = (x, y, z) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], l = Math.sqrt(a * a + b * b + d * d); const e = a / r[0], f = b / r[1], g = d / r[2], m = Math.sqrt(e * e + f * f + g * g) || 1e-6; return l * (l - 1) / m; }; p.min = c.map((v, i) => v - r[i]); p.max = c.map((v, i) => v + r[i]); return p; };

  /* ---- surface nets ---- */
  function sculpt(prims, cell, sub) {
    const mn = [9, 9, 9], mx = [-9, -9, -9]; for (const p of prims) for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], p.min[i]); mx[i] = Math.max(mx[i], p.max[i]); } for (let i = 0; i < 3; i++) { mn[i] -= cell * 2.5; mx[i] += cell * 2.5; }
    const n = [0, 1, 2].map(i => Math.ceil((mx[i] - mn[i]) / cell) + 1), [nx, ny, nz] = n, F = new Float32Array(nx * ny * nz).fill(1), at = (i, j, k) => (k * ny + j) * nx + i;
    for (const p of prims) { const m = p.k + cell * 2, lo = [0, 1, 2].map(i => Math.max(0, Math.floor((p.min[i] - m - mn[i]) / cell))), hi = [0, 1, 2].map(i => Math.min(n[i] - 1, Math.ceil((p.max[i] + m - mn[i]) / cell))); for (let k = lo[2]; k <= hi[2]; k++) for (let j = lo[1]; j <= hi[1]; j++) for (let i = lo[0]; i <= hi[0]; i++) { const q = at(i, j, k), d = p.d(mn[0] + i * cell, mn[1] + j * cell, mn[2] + k * cell); F[q] = smin(F[q], d, p.k); } }
    if (sub) for (const p of sub) for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = mn[0] + i * cell, y = mn[1] + j * cell, z = mn[2] + k * cell; if (x < p.min[0] - .3 || x > p.max[0] + .3 || y < p.min[1] - .3 || y > p.max[1] + .3 || z < p.min[2] - .3 || z > p.max[2] + .3) continue; const q = at(i, j, k); F[q] = -smin(-F[q], p.d(x, y, z), p.k); }
    const vid = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let c = 0, sx = 0, sy = 0, sz = 0; const v = []; for (let e = 0; e < 8; e++) v[e] = F[at(i + (e & 1), j + (e >> 1 & 1), k + (e >> 2))]; let m = 0; for (let e = 0; e < 8; e++) if (v[e] < 0) m |= 1 << e; if (m === 0 || m === 255) continue;
      for (const [a, b] of ED) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); sx += lerp(a & 1, b & 1, t); sy += lerp(a >> 1 & 1, b >> 1 & 1, t); sz += lerp(a >> 2, b >> 2, t); c++; }
      vid[at(i, j, k)] = P.length / 3; P.push(mn[0] + (i + sx / c) * cell, mn[1] + (j + sy / c) * cell, mn[2] + (k + sz / c) * cell);
    }
    const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const f = F[at(i, j, k)] < 0; if (f !== F[at(i + 1, j, k)] < 0) quad(vid[at(i, j - 1, k - 1)], vid[at(i, j, k - 1)], vid[at(i, j, k)], vid[at(i, j - 1, k)], f); if (f !== F[at(i, j + 1, k)] < 0) quad(vid[at(i - 1, j, k - 1)], vid[at(i - 1, j, k)], vid[at(i, j, k)], vid[at(i, j, k - 1)], f); if (f !== F[at(i, j, k + 1)] < 0) quad(vid[at(i - 1, j - 1, k)], vid[at(i, j - 1, k)], vid[at(i, j, k)], vid[at(i - 1, j, k)], f); }
    /* normals from the field itself */
    const N = new Float32Array(P.length), S = (x, y, z) => { x = clamp((x - mn[0]) / cell, 0, nx - 1.001); y = clamp((y - mn[1]) / cell, 0, ny - 1.001); z = clamp((z - mn[2]) / cell, 0, nz - 1.001); const i = x | 0, j = y | 0, k = z | 0, u = x - i, v = y - j, w = z - k; const q = at(i, j, k), a = nx, b = nx * ny; return lerp(lerp(lerp(F[q], F[q + 1], u), lerp(F[q + a], F[q + a + 1], u), v), lerp(lerp(F[q + b], F[q + b + 1], u), lerp(F[q + a + b], F[q + a + b + 1], u), v), w); };
    const e = cell; for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; let a = S(x + e, y, z) - S(x - e, y, z), b = S(x, y + e, z) - S(x, y - e, z), c = S(x, y, z + e) - S(x, y, z - e); const l = Math.hypot(a, b, c) || 1; N[i] = a / l; N[i + 1] = b / l; N[i + 2] = c / l; }
    return { P, N, I, S };
  }
  const ED = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) ED.push([a, a | b]);

  /* ---- proportions ---- */
  G.props = (L, g, w, preg) => {
    /* a hair above grown up or below newborn, or a weight that was never written down, would give measurements that are no numbers */ g = Number.isFinite(g) ? clamp(g) : 1; w = Number.isFinite(w) ? Math.min(3, Math.max(.4, w)) : 1; preg = Number.isFinite(preg) ? preg : 0;
    const kit = Math.pow(1 - g, .85), p = {}; p.kit = kit; p.fat = w - 1; p.g = g;
    p.leg = (.29 + .13 * L.leg) * (L.munch ? .5 : 1) * lerp(1, .66, kit); p.bl = lerp(1.08, .88, L.cob) * lerp(1, .8, kit) * (L.munch ? 1.06 : 1);
    p.gir = lerp(.84, 1.14, L.cob) * (1 + p.fat * (p.fat > 0 ? 1.02 : .62)) * lerp(1, 1.06, kit) * (L.bald ? .93 : 1); p.gy = 1 + p.fat * .12; p.hy = p.leg + .1 * p.gir;
    p.hr = .145 * lerp(.94, 1.12, L.cob) * lerp(1, 1.5, kit) * (1 + p.fat * .1); p.th = lerp(.92, 1.16, L.cob) * lerp(1, 1.2, kit);
    p.tl = (L.bobl ? .15 + .12 * (L.tail || .5) : L.bob ? .11 : .44 + .2 * L.tail) * lerp(1, .5, kit); if (L.bobl) p.kink = (L.seed[0] * 3.7 % 1 - .5) * 1.9; p.preg = preg || 0;
    if (L.notail) p.tl = .035;
    /* toms grow bigger, with broader heads and necks; queens stay smaller and finer; kittens look alike */
    const ad = smooth(.35, 1, g), sx = L.male ? 1 : -1; p.scale = (.86 + .34 * L.size) * lerp(.36, 1, Math.pow(g, .8)) * (1 + (L.male ? .055 : -.06) * ad); p.hr *= 1 + sx * .025 * ad; p.th *= 1 + sx * .035 * ad; p.gir *= 1 + sx * .02 * ad; p.hy = p.leg + .1 * p.gir; p.jowl = L.male ? ad : 0; if (L.tiny) { p.scale *= 1 - .11 * L.tiny * lerp(.5, 1, g); p.hr *= 1 + .05 * L.tiny; } return p;
  };

  /* one point of an eyelid. Rows run from the hinge to the edge as [how the row is placed, distance to the rim (dark line at 0), fur length]; k closes the eye. */
  G.LID = [[[0, .25, .17], [.34, .25, .17], [.68, .24, .15], [-.42, .2, .12], [-.27, .12, .08], [-.17, .035, .03], [-.09, 0, 0], [0, 0, 0]], [[0, .25, .1], [.5, .22, .09], [-.26, .16, .07], [-.13, .05, .03], [-.07, 0, 0], [0, 0, 0]]];
  G.lidAt = (e, s, low, j, u, k) => {
    const row = G.LID[low][j][0], edge = low ? lerp(2.92, 1.90, k * k) : lerp(.60, 1.94, k), hinge = low ? 3.75 : -.6, near = low ? edge + .28 : edge - .44; const f = row > 0 || j === 0 ? lerp(hinge, near, row) : low ? edge - row : edge + row;
    const th = u * Math.PI, x = -Math.cos(th), t = Math.sin(th), y = t * Math.cos(f), z = t * Math.sin(f), R = e.r * (low ? 1.045 : 1.065), q = 1 - .17 * k, sl = .2 * k * k * k - .05, to = .22;
    const cs = Math.cos(sl), sn = Math.sin(sl), X = x * cs - y * sn, Y = x * sn + y * cs, ct = Math.cos(to), st = Math.sin(to), Z = z * q; const wx = X * ct + Z * st, wz = -X * st + Z * ct, nx = X * ct + z / q * st, nz = -X * st + z / q * ct, l = Math.hypot(nx, Y, nz) || 1;
    return [s * (e.x + wx * R), e.y + Y * R, e.z + wz * R, s * nx / l, Y / l, nz / l];
  };

  G.sculptCat = (L, p, detail = 1) => {
    const { bl, gir, hy, th, leg, kit } = p, G1 = gir; const wx = .078 * lerp(1, G1, .7);
    const J = { pel: [0, hy, -.26 * bl], s1: [0, hy + .012, -.09 * bl], s2: [0, hy + .008, .08 * bl], chest: [0, hy, .235 * bl], neck: [0, hy + .06, .31 * bl], head: [0, hy + .1 + .085 * lerp(1.1, .8, L.cob) + p.hr * .32, .335 * bl + .035 + p.hr * .1] };
    const hc = [0, J.head[1] + p.hr * .42, J.head[2] + p.hr * .42]; p.hc = hc;
    const legs = {}; for (const s of [1, -1]) { const n = s > 0 ? 'l' : 'r'; legs['f' + n] = [[s * wx, hy - .025, .225 * bl], [s * (wx + .008), leg * .56 + .01, .195 * bl], [s * (wx + .004), .075, .225 * bl], [s * (wx + .004), .032, .25 * bl]]; legs['h' + n] = [[s * wx, hy - .005, -.25 * bl], [s * (wx + .02), leg * .62 + .02, -.15 * bl], [s * (wx + .014), leg * .3 + .035, -.345 * bl], [s * (wx + .014), .055, -.3 * bl], [s * (wx + .014), .032, -.272 * bl]]; }
    const T0 = [0, hy + .035, -.26 * bl - .07 * G1], tb = []; for (let i = 0; i < 7; i++) tb.push([0, T0[1], T0[2] - p.tl * i / 7]);
    const rest = []; rest[B.pel] = J.pel; rest[B.s1] = J.s1; rest[B.s2] = J.s2; rest[B.chest] = J.chest; rest[B.neck] = J.neck; rest[B.head] = J.head; for (let i = 0; i < 7; i++) rest[B.tail + i] = tb[i]; for (const [n, o] of [['fl', 3], ['fr', 3], ['hl', 4], ['hr', 4]]) for (let i = 0; i < o; i++) rest[B[n] + i] = legs[n][i];

    /* body */
    const R = (r, f = 1) => r * lerp(1, G1, f), pr = [], add = q => pr.push(q);
    const tuck = 1 - Math.max(0, -p.fat) * .62; add(cone(J.pel, J.s1, R(.112) * (1 - (1 - tuck) * .35), R(.112) * tuck, .07, { b: [0, 1] })); add(cone(J.s1, J.s2, R(.112) * tuck, R(.116), .07, { b: [1, 2] })); add(cone(J.s2, J.chest, R(.116), R(.12), .07, { b: [2, 3] })); add(ell([0, hy - .012, .255 * bl], [R(.1), R(.128), R(.115)], .06, { b: [3, 3] })); add(ell([0, hy + .005, -.275 * bl], [R(.108), R(.115), R(.11)], .06, { b: [0, 0] }));
    const f = Math.max(0, p.fat), e = p.preg, bel = (.1 + f * .21) * (1 - Math.max(0, -p.fat) * .9) + e * .072; add(ell([0, Math.max(hy - .035 - f * .07 - e * .066, bel * (.8 + e * .28) + .035), (-.03 - e * .035) * bl], [(R(.108) + f * .085) * (1 - Math.max(0, -p.fat) * .7) + e * .092, bel * lerp(1, G1, .4) + .01, (.19 + e * .03) * bl], .08, { b: [1, 2] })); /* kittens lie left and right of the spine: round at the sides, lowest just behind the middle */ if (e > .2) for (const sd of [1, -1]) add(ell([sd * (.07 + e * .072), Math.max(hy - .04 - e * .045, .1 + e * .06), -.085 * bl], [.05 + e * .058, .06 + e * .05, .115 * bl + e * .025], .06, { b: [1, 1] })); if (f > .22) add(ell([0, .06 + leg * .32, -.1 * bl], [.08 + f * .1, .055 + f * .02, .14 * bl], .07, { b: [1, 1] }));
    add(cone(J.neck, [hc[0], hc[1] - p.hr * .25, hc[2] - p.hr * .35], R(.088, .7), p.hr * .62, .07, { b: [4, 5] })); add(cone(J.chest, J.neck, R(.105), R(.09, .7), .06, { b: [3, 4] }));
    for (const n of ['fl', 'fr']) { const q = legs[n], b = B[n], sd = q[0][0] > 0 ? 1 : -1; add(cone([q[0][0] * .92, q[0][1] - .005, q[0][2]], q[1], .066 * th, .043 * th, .045, { sd, b: [b, b], l: [.0, .42] })); add(cone(q[1], q[2], .042 * th, .033 * th, .03, { sd, b: [b + 1, b + 1], l: [.42, .84] })); add(cone(q[2], [q[3][0], .038, q[3][2] - .01], .033 * th, .036 * th, .025, { sd, b: [b + 2, b + 2], l: [.86, .95] })); add(ell([q[3][0], .03 * th, q[3][2] + .016], [.042 * th, .032 * th, .052 * th], .025, { sd, b: [b + 2, b + 2], l: [1, 1] })); }
    for (const n of ['hl', 'hr']) { const q = legs[n], b = B[n], hx = q[0][0], sd = hx > 0 ? 1 : -1; add(ell([hx * .98, hy - .045 * th, -.225 * bl], [.062 * th * lerp(1, G1, .5), .1 * th, .096 * th], .05, { sd, b: [b, b], l: [.05, .05] })); add(cone(q[0], q[1], .075 * th, .052 * th, .045, { sd, b: [b, b], l: [0, .4] })); add(cone(q[1], q[2], .05 * th, .03 * th, .035, { sd, b: [b + 1, b + 1], l: [.4, .68] })); add(cone(q[2], q[3], .029 * th, .032 * th, .022, { sd, b: [b + 2, b + 2], l: [.7, .92] })); add(ell([q[4][0], .03 * th, q[4][2] + .012], [.042 * th, .032 * th, .055 * th], .025, { sd, b: [b + 3, b + 3], l: [1, 1] })); }
    const m = sculpt(pr, .0205 / detail);
    const n = m.P.length / 3, V = { pos: m.P.slice(), nor: Array.from(m.N), idx: m.I.slice(), rest: m.P.slice(), a: [], b: [], comb: [], si: [], sw: [] };
    const wt = new Float32Array(B.N);
    for (let i = 0; i < n; i++) {
      const x = m.P[i * 3], y = m.P[i * 3 + 1], z = m.P[i * 3 + 2], ny = m.N[i * 3 + 1]; wt.fill(0); let limb = 0, tot = 0, neck = 0;
      for (const q of pr) { const s = q.sd || 0; if (s && x * s < -.012) continue; const w = Math.exp(-Math.max(q.d(x, y, z), 0) / .016); if (w < .002) continue; const t = q.t; wt[q.b[0]] += w * (1 - t); wt[q.b[1]] += w * t; tot += w; if (q.l) limb += w * lerp(q.l[0], q.l[1], t); if (q.b[0] === 4) neck += w; }
      limb /= tot; neck /= tot; const o = [...wt.keys()].sort((a, b) => wt[b] - wt[a]).slice(0, 4), s = o.reduce((t, k) => t + wt[k], 0); for (const k of o) { V.si.push(k); V.sw.push(wt[k] / s); }
      const h = clamp((y - hy) / (.12 * G1), -1.6, 1.6) * (1 - smooth(.1, .4, limb)); let fl = lerp(.85, .2, smooth(.12, .75, limb)); fl += L.long ? .25 * smooth(.2, -.8, h) + .75 * smooth(.16 * bl, .3 * bl, z) * smooth(.9, -.2, (y - hy) / .2) * (1 - limb) + (z < -.2 * bl ? .3 * (1 - smooth(.1, .5, limb)) : 0) : .1 * smooth(.1, .3, z); fl *= lerp(1, .78, neck);
      V.a.push(limb, 0, 0, fl); let tx = 0, tf = 0; if (limb > .8) for (const q of [legs.fl[3], legs.fr[3], legs.hl[4], legs.hr[4]]) { const u = (x - q[0]) / (.042 * th), w = z - q[2] - .012; if (Math.abs(u) < 1.6 && Math.abs(w) < .09 && y < .07 * th) { tx = u; tf = clamp((w - .012) / .022); } } V.b.push(tx, smooth(.1 * bl, .24 * bl, z) * smooth(-.05, .5, m.N[i * 3 + 2]) * (1 - smooth(.1, .4, limb)), h, tf); const dn = lerp(.35, 1, smooth(.1, .5, limb)); let cz = -(1 - dn * .8), cy = -dn; if (z > .27 * bl && limb < .2) { cy = -.8; cz = -.5; } const k = Math.hypot(cy, cz); V.comb.push(0, cy / k, cz / k);
    }
    const base = () => V.pos.length / 3, put = (P, N, rst, a, b, c, si, sw) => { V.pos.push(...P); V.nor.push(...N); V.rest.push(...rst); V.a.push(...a); V.b.push(...b); V.comb.push(...c); V.si.push(...si); V.sw.push(...sw); };

    /* tail */
    { const rings = 26, seg = 10, b0 = base(), r0 = .034 * th, fluffy = L.long ? 1.5 + .5 * L.fluff : .75 + .5 * L.fluff; for (let i = 0; i <= rings; i++) { const t = i / rings, z = T0[2] + .05 - (p.tl + .05) * t; let r = L.bobl ? lerp(r0 * 1.12, r0 * .86, t) : L.bob || L.notail ? (L.notail ? .034 : .04) * Math.sqrt(1 - Math.pow(t * .98, 4)) : lerp(r0, r0 * (L.bald ? .4 : .66), t); if (t > .93) r *= Math.sqrt(Math.max(0, 1 - ((t - .93) / .07) ** 2)) * .98 + .02; for (let j = 0; j < seg; j++) { const an = j / seg * 6.28318, c = Math.cos(an), s = Math.sin(an); const f = clamp(t * 7 - .5, 0, 5.999), k = Math.floor(f); put([c * r, T0[1] + s * r, z], [c, s, t > .97 ? -1 : 0], [c * r, s * r, t], [0, Math.max(t, .001), 0, (L.bobl ? lerp(1, 1.5, t) : L.bob ? 1.5 : lerp(.8, 1, t) * lerp(1, .7, t * t)) * fluffy], [0, 0, s, 0], [0, 0, -1], [t < .07 ? 0 : B.tail + k, B.tail + Math.min(6, k + 1), 0, 0], [1 - (f - k), f - k, 0, 0]); } } for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = b0 + i * seg + j, b = b0 + i * seg + (j + 1) % seg; V.idx.push(a, b, a + seg, b, b + seg, a + seg); } }

    /* head, sculpted in its own units (skull radius = 1) */
    const F = L.face, k1 = kit, zm = lerp(.56, .98, F) * lerp(1, .82, k1), ey = lerp(.02, .06, F) - k1 * .08, er = .255 * lerp(.86, 1.2, L.eyes) * lerp(1, 1.18, k1), ex = lerp(.45, .39, F) + (L.eyes - .5) * .03;
    const jw = lerp(.42, .58, L.cob) * (1 + f * .25) * (1 + (p.jowl || 0) * .1), hp = [ell([0, .06, -.08], [lerp(.9, 1.02, L.cob), .84, .92], .2), ell([jw * .85, -.24, .16], [.5, .46, .52], .22), ell([-jw * .85, -.24, .16], [.5, .46, .52], .22), ell([.185, -.4, zm - .1], [.25, .2, .27], .12), ell([-.185, -.4, zm - .1], [.25, .2, .27], .12), ell([0, -.58, zm - .22], [.21, .15, .22], .12), cone([0, .16, .62], [0, -.2, zm + .02], .24, .13, .16), ell([.34, .24, .5], [.32, .26, .28], .2), ell([-.34, .24, .5], [.32, .26, .28], .2), ell([0, -.42, zm * .5], [.4, .3, .36], .2)];
    const field = (x, y, z) => { let d = 9; for (const q of hp) d = smin(d, q.d(x, y, z), q.k); return d; }; const surf = (x, y) => { let z = 1.8; for (let i = 0; i < 60; i++) { const d = field(x, y, z); if (d < .002) break; z -= Math.max(d * .8, .003); } return z; };
    const ez = surf(ex, ey) - er * .66; const sub = [ell([ex, ey, ez + er * .55], [er * 1.0, er * .86, er * .8], .06), ell([-ex, ey, ez + er * .55], [er * 1.0, er * .86, er * .8], .06)];
    const hm = sculpt(hp, .082 / detail, sub), hb = base(); const hr = p.hr, toB = (x, y, z) => [hc[0] + x * hr, hc[1] + y * hr, hc[2] + z * hr];
    for (let i = 0; i < hm.P.length; i += 3) { const x = hm.P[i], y = hm.P[i + 1], z = hm.P[i + 2]; const de = Math.min(Math.hypot(x - ex, y - ey, z - ez), Math.hypot(x + ex, y - ey, z - ez)) - er, dn = Math.hypot(x, y + .22, z - zm); let fl = .42 * smooth(-.02, .45, de) * lerp(.35, 1, smooth(.1, .8, dn)) + .04; fl *= lerp(1, L.long ? 2.3 : 1.35, smooth(.35, .9, Math.abs(x)) * smooth(.35, -.3, y) * smooth(.7, 0, z)); if (z < -.3) fl *= 1.5; const l = Math.hypot(x, y * .6 + .1, .5) || 1; put(toB(x, y, z), [hm.N[i], hm.N[i + 1], hm.N[i + 2]], [x, y, z], [0, 0, 1, fl], [0, 0, y, de], [x / l * .8, (y * .7 - .15) / l, -.75], [B.head, 0, 0, 0], [1, 0, 0, 0]); }
    for (const i of hm.I) V.idx.push(i + hb);

    /* eyelids: an upper and a lower shell per eye that belong to the skin, so they wear the coat and the fur and really close */
    {
      const e = p.eye = { x: ex, y: ey, z: ez, r: er }, U = 16; p.lid = { b: base(), U };
      for (const s of [1, -1]) for (const low of [0, 1]) {
        const b0 = base(), J = G.LID[low].length - 1;
        for (let j = 0; j <= J; j++) for (let i = 0; i <= U; i++) { const q = G.lidAt(e, s, low, j, i / U, 1), l = Math.hypot(q[0], q[1] * .6 + .1, .5) || 1, r = G.LID[low][j]; put(toB(q[0], q[1], q[2]), [q[3], q[4], q[5]], [q[0], q[1], q[2]], [0, 0, 1, r[2]], [2, 0, q[1], r[1]], [q[0] / l * .8, (q[1] * .7 - .15) / l, -.75], [B.head, 0, 0, 0], [1, 0, 0, 0]); }
        const flip = (s > 0) !== !!low; for (let j = 0; j < J; j++) for (let i = 0; i < U; i++) { const a = b0 + j * (U + 1) + i, c = a + U + 1; flip ? V.idx.push(a, c, a + 1, a + 1, c, c + 1) : V.idx.push(a, a + 1, c, a + 1, c + 1, c); }
      }
      p.lid.n = base() - p.lid.b;
    }

    /* ears */
    const eh = lerp(.56, 1.12, L.ear) * lerp(1, .74, k1), ew = lerp(.36, .5, L.ear) * lerp(1, .95, k1), U = 9, W = 8; p.ears = [];
    for (const s of [1, -1]) {
      const ax = lerp(.46, .62, L.earw), root = [s * ax, .56 - (L.earw - .5) * .12, -.02], tilt = -s * lerp(.12, .6, L.earw), bone = s > 0 ? B.earL : B.earR; rest[bone] = toB(root[0], root[1], root[2]);
      const shape = (u, v) => { let w = L.lio ? ew * 1.10 * Math.sqrt(1 - Math.pow(v, 2.7)) : ew * Math.pow(1 - Math.pow(v, 1.5), .72), x = u * w, y = v * eh * (L.lio ? .80 : 1) - .12, z = -(1 - u * u) * .26 * (1 - v * .75) * (ew / .43); y -= u * u * .02; if (L.fold) { const c = .3 * eh; if (y > c) { const d = y - c, an = clamp(d / .13, 0, 2.5), rr = .13; const over = Math.max(0, d - .13 * 2.5); y = c + Math.sin(an) * rr - over * Math.sin(2.5 - 1.5708); z += (1 - Math.cos(an)) * rr + over * .6; } } if (L.curl) { const c = .25 * eh, d = Math.max(0, y - c), an = d * 1.35; if (d > 0) { y = c + Math.sin(an) / 1.35; z -= (1 - Math.cos(an)) / 1.35; } } const yaw = s * .5; const X = x * Math.cos(yaw) + z * Math.sin(yaw), Z = -x * Math.sin(yaw) + z * Math.cos(yaw), c = Math.cos(tilt), q = Math.sin(tilt); return [root[0] + X * c - y * q, root[1] + X * q + y * c, root[2] + Z]; };
      for (const side of [0, 1]) { const b0 = base(); for (let j = 0; j <= W; j++) for (let i = 0; i <= U; i++) { const u = i / U * 2 - 1, v = Math.min(j / W, .995), e = .02, a = shape(u, v), b = shape(u + e, v), c = shape(u, Math.min(v + e, .999)), t1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], t2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let nn = [t1[1] * t2[2] - t1[2] * t2[1], t1[2] * t2[0] - t1[0] * t2[2], t1[0] * t2[1] - t1[1] * t2[0]]; const l = Math.hypot(...nn) || 1; nn = nn.map(q => q / l * (side ? -1 : 1)); const rim = Math.min(1, (1 - Math.abs(u)) * 4, (1 - v) * 5), th2 = side ? .055 * rim : 0, q = [a[0] + nn[0] * th2, a[1] + nn[1] * th2, a[2] + nn[2] * th2]; const tuft = side ? .3 : lerp(.12, L.long ? 1.1 : .5, smooth(.55, 0, v)) * lerp(.4, 1, Math.abs(u)); put(toB(...q), nn, [q[0], q[1], q[2]], [0, 0, 1, L.bald ? 0 : tuft], [0, side ? 0 : lerp(.25, 1, rim), 1, 1 + v], side ? [0, .9, -.3] : [s * .35, .8, .45], [bone, 0, 0, 0], [1, 0, 0, 0]); } for (let j = 0; j < W; j++) for (let i = 0; i < U; i++) { const a = b0 + j * (U + 1) + i, b = a + 1, c = a + U + 1, d = c + 1; side ? V.idx.push(a, c, b, b, c, d) : V.idx.push(a, b, c, b, d, c); } }
    }
    /* lynx tips: a tuft of hair that goes on where the ear ends */
    if (L.tuft) for (const s of [1, -1]) {
      const ax = lerp(.46, .62, L.earw), rt = [s * ax, .56 - (L.earw - .5) * .12, -.02], tl = -s * lerp(.12, .6, L.earw), bone = s > 0 ? B.earL : B.earR, ln = (.16 + .26 * L.tuft) * lerp(1, .55, k1), cs = Math.cos(tl), sn = Math.sin(tl); if (L.fold || L.curl) break;
      for (let h = 0; h < 5; h++) { const b0 = base(), of = (h - 2) * .035, len = ln * (1 - Math.abs(h - 2) * .2); for (let j = 0; j <= 3; j++) { const t = j / 3, y = eh - .17 + len * t, x = of * (1 + t * .9) + s * t * t * len * .16, z = -.035 - t * t * len * .3, r = .026 * (1 - t * .92); for (let i = 0; i < 4; i++) { const an = i / 4 * 6.283, cx = Math.cos(an), cz = Math.sin(an), X = x + cx * r, q = [rt[0] + X * cs - y * sn, rt[1] + X * sn + y * cs, rt[2] + z + cz * r]; put(toB(...q), [cx * cs, cx * sn, cz], [q[0], q[1], q[2]], [0, 0, 1, 0], [0, 0, 1, 2], [0, .9, -.3], [bone, 0, 0, 0], [1, 0, 0, 0]); } } for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const a = b0 + j * 4 + i, b = b0 + j * 4 + (i + 1) % 4; V.idx.push(a, a + 4, b, b, a + 4, b + 4); } }
    }
    /* velvet only at the ends: paws, tail tip, nose and ears */
    if (L.velv) for (let i = 0; i < V.a.length; i += 4) { const hd = V.a[i + 2] > .5, tl = V.a[i + 1], q = i / 4 * 3; V.a[i + 3] = hd ? V.b[i + 2] > .9 && V.b[i + 3] > .9 ? .5 : .34 * smooth(.75, .2, Math.hypot(V.rest[q], V.rest[q + 1] + .3, V.rest[q + 2] - 1)) : tl > 0 ? .7 * smooth(.35, .7, tl) : .6 * smooth(.62, .86, V.a[i]); }
    Object.assign(p, { J, legs, rest, tb, hr, eye: { x: ex, y: ey, z: ez, r: er }, zm, surf });
    return V;
  };

  /* small face parts in head units, as {P,N,C,I} */
  G.sculptFace = (L, p) => {
    const P = [], N = [], K = [], I = [], hex = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)); const zs = (x, y, o = .012) => p.surf(x, y) + o;
    const tube = (pts, r, col, seg = 5) => { const b = P.length / 3; pts.forEach((q, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], t = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], l = Math.hypot(...t) || 1; t.forEach((v, k) => t[k] = v / l); let u = [-t[1], t[0], 0]; const ul = Math.hypot(...u); u = ul < .1 ? [1, 0, 0] : u.map(v => v / ul); const w = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]], rr = typeof r === 'function' ? r(i / (pts.length - 1)) : r; for (let j = 0; j < seg; j++) { const an = j / seg * 6.283, n = [0, 1, 2].map(k => u[k] * Math.cos(an) + w[k] * Math.sin(an)); P.push(q[0] + n[0] * rr, q[1] + n[1] * rr, q[2] + n[2] * rr); N.push(...n); K.push(...col); } }); for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < seg; j++) { const a = b + i * seg + j, c = b + i * seg + (j + 1) % seg; I.push(a, a + seg, c, c, a + seg, c + seg); } };
    /* nose */
    const nc = hex(L.nose), nyy = -.235, nz = zs(0, nyy, -.02), b = P.length / 3, NU = 14, NV = 9, dark = nc.map(v => v * .35);
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const a = i / NU * 6.283, f = j / NV * 3.1416, x = Math.sin(f) * Math.cos(a), y = Math.cos(f), z = Math.sin(f) * Math.sin(a), w = lerp(.055, .135, smooth(-.8, .5, y)) * (L.lio ? 1.30 : 1); const nostril = z > 0 && Math.hypot(Math.abs(x) - .55, (y + .12) * .8) < .28; P.push(x * w, nyy + y * .078, nz + z * .075 + (1 - Math.abs(x)) * .015); N.push(x * .8, y, z); K.push(...(nostril ? dark : nc)); }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = b + j * (NU + 1) + i, c = a + NU + 1; I.push(a, a + 1, c, c, a + 1, c + 1); }
    /* mouth */
    const mc = L.white > .3 || L.red_ ? hex('#6b3b3a') : hex('#1c1214'), md = []; for (let i = 0; i <= 4; i++) { const y = lerp(-.3, -.43, i / 4); md.push([0, y, zs(0, y, .004)]); } tube(md, .012, mc);
    for (const s of [1, -1]) { const q = []; for (let i = 0; i <= 8; i++) { const t = i / 8, x = s * t * .3, y = -.43 - Math.sin(t * 2.6) * .075 + t * t * .06; q.push([x, y, zs(x, y, .004)]); } tube(q, t => .013 * (1 - t * .5), mc); }
    /* whiskers and brows */
    const wc = L.bald ? null : [.92, .92, .9], w5 = L.five && L.five[4] ? 1 : 0; /* long whiskers are one of the five stars */ if (wc) for (const s of [1, -1]) { for (let i = 0; i < 6; i++) { const y0 = -.33 - (i % 3) * .065, x0 = s * (.24 + (i > 2 ? .09 : 0)), z0 = zs(x0, y0, -.03), ln = (1.15 - .12 * (i % 3)) * lerp(1, .7, p.kit) * (1 + .42 * w5), up = .32 - (i % 3) * .3, q = []; for (let k = 0; k <= 7; k++) { const t = k / 7; q.push([x0 + s * t * ln * .95, y0 + (up * t - t * t * .32) * ln * .6, z0 + (.24 * t - .5 * t * t) * ln]); } tube(q, t => (.0085 + .0045 * w5) * (1 - t * .85), wc, 3); } for (let i = 0; i < 2 + w5; i++) { const x0 = s * (.36 + i * .08), y0 = .34, z0 = zs(x0, y0, -.02), q = []; for (let k = 0; k <= 5; k++) { const t = k / 5; q.push([x0 + s * t * .28, y0 + t * .5 - t * t * .12, z0 + t * .16]); } tube(q, t => .007 * (1 - t * .85), wc, 3); } }
    return { P, N, K, I };
  };

  /* ---------- a lighter net over the same points ----------
     The hair is up to 24 layers of the whole cat, so every triangle counts 24 times (an iPad 9 had to draw three million in one picture). Points are taken away where the shape is flat and their colour regions and bones lie evenly between the neighbours; the ones that stay are not moved. The hair hides the rest.
     Gives a list of triangles like V.idx with about `keep` of them */
  G.thin = (V, keep) => {
    const P = V.pos instanceof Float32Array ? V.pos : new Float32Array(V.pos), n = P.length / 3, Q = new Float64Array(n * 10), lock = new Uint8Array(n), own = new Uint32Array(n), ex = new Float32Array(n), S = new Float64Array(n), hash = new Map(); let T = new Uint32Array(V.idx), nt = T.length / 3; const goal = Math.round(nt * keep);
    /* two points in one place are a seam: they stay */
    for (let i = 0; i < n; i++) { const x = Math.round(P[i * 3] * 2e4) + 65536, y = Math.round(P[i * 3 + 1] * 2e4) + 65536, z = Math.round(P[i * 3 + 2] * 2e4) + 65536, k = (x * 131072 + y) * 131072 + z, o = hash.get(k); if (o === undefined) { hash.set(k, i); own[i] = i; } else { own[i] = o; lock[i] = lock[o] = 1; } }
    /* around a point in the middle of the skin every neighbour comes once from the left and once from the right: the sum is nothing. At an edge something is left over */
    const r = i => { let h = Math.imul(i + 1, 2654435761); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ h >>> 13) | 0; };
    let ax = 0, ay = 0, az = 0; const nor = (a, b, c) => { a *= 3; b *= 3; c *= 3; const x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], u = P[c] - P[a], v = P[c + 1] - P[a + 1], w = P[c + 2] - P[a + 2]; ax = y * w - z * v; ay = z * u - x * w; az = x * v - y * u; const l = Math.sqrt(ax * ax + ay * ay + az * az) || 1e-12; ax /= l; ay /= l; az /= l; return l; };
    for (let t = 0; t < nt; t++) { const a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2], ra = r(own[a]), rb = r(own[b]), rc = r(own[c]); S[own[a]] += rb - rc; S[own[b]] += rc - ra; S[own[c]] += ra - rb; const l = nor(a, b, c), d = -(ax * P[a * 3] + ay * P[a * 3 + 1] + az * P[a * 3 + 2]); for (let e = 0; e < 3; e++) { const v = T[t * 3 + e] * 10; Q[v] += ax * ax * l; Q[v + 1] += ax * ay * l; Q[v + 2] += ax * az * l; Q[v + 3] += ax * d * l; Q[v + 4] += ay * ay * l; Q[v + 5] += ay * az * l; Q[v + 6] += ay * d * l; Q[v + 7] += az * az * l; Q[v + 8] += az * d * l; Q[v + 9] += d * d * l; } }
    for (let i = 0; i < n; i++) if (S[own[i]] !== 0 || lock[own[i]]) lock[i] = 1;
    const err = (v, u) => { const x = P[u * 3], y = P[u * 3 + 1], z = P[u * 3 + 2], a = v * 10, b = u * 10; return (Q[a] + Q[b]) * x * x + (Q[a + 4] + Q[b + 4]) * y * y + (Q[a + 7] + Q[b + 7]) * z * z + 2 * ((Q[a + 1] + Q[b + 1]) * x * y + (Q[a + 2] + Q[b + 2]) * x * z + (Q[a + 5] + Q[b + 5]) * y * z + (Q[a + 3] + Q[b + 3]) * x + (Q[a + 6] + Q[b + 6]) * y + (Q[a + 8] + Q[b + 8]) * z) + Q[a + 9] + Q[b + 9]; };
    const best = new Int32Array(n), cost = new Float64Array(n), todo = new Uint8Array(n).fill(1), ring = new Uint32Array(24), head = new Uint32Array(n + 2), list = new Uint32Array(nt * 3), A = V.a, B = V.b, N = V.nor, W = V.sw;
    for (let round = 0; round < 12 && nt > goal; round++) {
      head.fill(0); for (let i = 0; i < nt * 3; i++) head[T[i] + 2]++; for (let i = 2; i < n + 2; i++) head[i] += head[i - 1]; for (let i = 0; i < nt * 3; i++) list[head[T[i] + 1]++] = i / 3 | 0; const cand = [];
      for (let v = 0; v < n; v++) { const h0 = head[v], h1 = head[v + 1], d = h1 - h0; if (!d || lock[v] || d > 9) continue; if (!todo[v]) { if (best[v] >= 0) cand.push(v); continue; } todo[v] = 0; best[v] = -1; let m = 0;
        for (let i = h0; i < h1; i++) { const t = list[i] * 3; for (let e = 0; e < 3; e++) { const u = T[t + e]; if (u === v) continue; let k = 0; while (k < m && ring[k] !== u) k++; if (k === m) ring[m++] = u; } } let L2 = 0; const v3 = v * 3, v4 = v * 4; for (let k = 0; k < m; k++) { const u = ring[k] * 3, x = P[u] - P[v3], y = P[u + 1] - P[v3 + 1], z = P[u + 2] - P[v3 + 2]; L2 += x * x + y * y + z * z; } L2 /= m;
        /* what the neighbours would show in this place, against what is there: colour regions, light, bones */
        if (!round) { let q = 0; for (let k = 0; k < 4; k++) { let a = 0, b = 0, w = 0; for (let j = 0; j < m; j++) { const u = ring[j] * 4 + k; a += A[u]; b += B[u]; w += W[u]; } a = a / m - A[v4 + k]; b = b / m - B[v4 + k]; w = w / m - W[v4 + k]; q += 1.2 * (a * a + b * b) + .4 * w * w; } for (let k = 0; k < 3; k++) { let a = 0; for (let j = 0; j < m; j++) a += N[ring[j] * 3 + k]; a = a / m - N[v3 + k]; q += .5 * a * a; } ex[v] = q; }
        let be = 1e9; for (let k = 0; k < m; k++) { const u = ring[k], e = err(v, u); if (e >= be) continue; let c = 0; for (let i = h0; i < h1; i++) { const t = list[i] * 3; if (T[t] === u || T[t + 1] === u || T[t + 2] === u) c++; } if (c !== 2) continue; let bad = 0; for (let i = h0; i < h1 && !bad; i++) { const t = list[i] * 3, a = T[t], b = T[t + 1], g = T[t + 2]; if (a === u || b === u || g === u) continue; const s1 = nor(a, b, g), x = ax, y = ay, z = az, s2 = nor(a === v ? u : a, b === v ? u : b, g === v ? u : g); if (x * ax + y * ay + z * az < .6 || s2 < s1 * .02) bad = 1; } if (bad) continue; be = e; best[v] = u; }
        if (best[v] < 0) continue; cost[v] = Math.max(0, be) + (ex[v] * 2 + .02) * L2 * L2; cand.push(v); }
      const c9 = new Float64Array(cand.length); for (let i = 0; i < cand.length; i++) c9[i] = cost[cand[i]]; const top = c9.sort()[Math.min(cand.length - 1, Math.ceil(cand.length * .5))]; cand.sort((a, b) => cost[a] - cost[b]);
      const busy = new Uint8Array(n), to = new Int32Array(n).fill(-1); let gone = 0; for (const v of cand) { if (cost[v] > top || nt - gone * 2 <= goal) break; const u = best[v]; if (busy[v] || busy[u]) continue; to[v] = u; gone++; for (let k = 0; k < 10; k++) Q[u * 10 + k] += Q[v * 10 + k]; for (let j = head[v]; j < head[v + 1]; j++) { const t = list[j] * 3; for (let e = 0; e < 3; e++) busy[T[t + e]] = todo[T[t + e]] = 1; } for (let j = head[u]; j < head[u + 1]; j++) { const t = list[j] * 3; for (let e = 0; e < 3; e++) todo[T[t + e]] = 1; } }
      if (!gone) break; let o = 0; for (let t = 0; t < nt; t++) { let a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2]; if (to[a] >= 0) a = to[a]; if (to[b] >= 0) b = to[b]; if (to[c] >= 0) c = to[c]; if (a !== b && b !== c && a !== c) { T[o++] = a; T[o++] = b; T[o++] = c; } } nt = o / 3;
    }
    return T.slice(0, nt * 3);
  };

  G.sculptAll = (L, g, w, preg, d) => { const p = G.props(L, g, w, preg), V = G.sculptCat(L, p, d), F = G.sculptFace(L, p); p.mz = p.surf(0, -.47); delete p.surf; return { p, V, F }; };
}
