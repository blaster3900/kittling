/* Food at home: a cupboard for dry food and tins, a fridge for fresh food. It is bought in packs at the corner shop and the bowls are filled from it. */
{
  const S = () => G.S(), I = G.I, { clamp } = G.util, F = G.FOODS;
  G.packSizes = { dry: [10, 25, 60], cold: [8, 20, 50] }; G.packK = [1, .9, .8]; G.EATS = 1.32; /* meals a cat takes in a day, measured */
  const kind = k => F[k].cold ? 'cold' : 'dry', line = { dry: 'pantry', cold: 'fridge' };
  const pan = () => { const s = S(); return s.pan = s.pan || { f: {}, use: {}, td: {}, last: [], n: 0 }; };
  G.pan = pan; G.kindOf = kind; G.stock = k => pan().f[k] || 0;
  /* the cupboard counts even while it stands in the storage: nobody should go hungry because of tidying up */
  G.unit = q => { let b = null; for (const i of [...S().items, ...S().store]) if (I[i.id].line === line[q] && (!b || I[i.id].st > I[b.id].st)) b = i; return b; };
  G.hold = q => { const u = G.unit(q); return u ? I[u.id].hold : 0; };
  G.held = q => Object.keys(F).reduce((n, k) => n + (kind(k) === q ? G.stock(k) : 0), 0);
  G.free9 = q => Math.max(0, G.hold(q) - G.held(q));
  G.bulk9 = q => { const u = G.unit(q); return u ? I[u.id].off || 0 : 0; };
  G.special = () => { const l = Object.keys(F).filter(k => F[k].lvl <= S().lvl && (kind(k) === 'dry' || G.unit('cold'))); return l[(Math.floor(S().day) * 7 + 3) % l.length]; };
  G.packCost = (k, i) => Math.max(1, Math.round(G.packSizes[kind(k)][i] * F[k].cost * G.packK[i] * (1 - G.bulk9(kind(k))) * (G.special() === k ? .75 : 1)));
  /* which foods the bowls really need, and who eats from them */
  G.foodsUsed = () => { const o = new Set(); for (const i of S().items) if (I[i.id].use === 'eat') o.add(G.foodOf(i)); if (!o.size) o.add(S().food); return [...o]; };
  G.eaters9 = () => S().cats.filter(c => !c.away && G.age(c) >= G.SOLID).length;
  G.foodDays = () => { const n = G.eaters9() * G.EATS; return n ? G.foodsUsed().reduce((a, k) => a + G.stock(k), 0) / n : 99; };
  const add = (k, n) => { const f = pan().f; f[k] = Math.max(0, +((f[k] || 0) + n).toFixed(2)); if (f[k] < .05) delete f[k]; G.emit('pantry'); };
  G.stockAdd = add;
  /* what is worth buying: share the free room between the foods in use, the emptiest first */
  G.wish9 = (cap = 1e9) => {
    const out = [], u = pan().use, l = G.foodsUsed().filter(k => F[k].lvl <= S().lvl); for (const q of ['dry', 'cold']) {
      const a = l.filter(k => kind(k) === q); if (!a.length || !G.hold(q)) continue; let room = G.free9(q); const w = {}, sum = a.reduce((n, k) => n + (w[k] = 1 + (u[k] || 0)), 0), have = Object.fromEntries(a.map(k => [k, G.stock(k)])), z = G.packSizes[q];
      for (let g = 0; g < 40; g++) { const k = a.slice().sort((x, y) => have[x] / w[x] - have[y] / w[y])[0], goal = Math.max(z[0], G.hold(q) * w[k] / sum - have[k]); let i = [2, 1, 0].find(i => z[i] <= room && z[i] <= goal + z[0] * .6 && G.packCost(k, i) <= cap); if (i === undefined) i = z[0] <= room && G.packCost(k, 0) <= cap ? 0 : -1; if (i < 0) break; out.push([k, i]); room -= z[i]; have[k] += z[i]; cap -= G.packCost(k, i); }
    } return out;
  };
  G.buyFood = l => { const c = l.reduce((n, [k, i]) => n + G.packCost(k, i), 0); if (!l.length || !G.pay(c, 'Food')) return 0; let n = 0; for (const [k, i] of l) { const z = G.packSizes[kind(k)][i]; add(k, z); n += z; } const p = pan(); p.n++; p.last = l.slice(0, 24); return n; };

  /* ---------- filling a bowl from the cupboard ---------- */
  const poor = () => S().coins < F.kibble.cost * G.packSizes.dry[0] && Object.values(pan().f).reduce((a, b) => a + b, 0) < 1;
  G.pourMax = it => { const need = I[it.id].cap - it.st, can = G.stock(G.foodOf(it)); return can >= .5 ? Math.min(need, can) : poor() ? Math.min(need, 4) : 0; };
  G.poured = (it, n) => {
    if (n < .05) return; const k = G.foodOf(it), h = G.stock(k); if (h < .5 && poor()) G.toast('Aus der Nachbarschaft kommt etwas Futter. Verkaufe bald etwas!', 'info'); else { const u = pan().td; add(k, -Math.min(h, n)); u[k] = (u[k] || 0) + n; }
    it.food = k; if (n >= .5) { S().stats.filled++; G.ev('fill'); }
  };
  G.fill = (it, quiet) => {
    const d = I[it.id], need = d.cap - it.st; if (need < .5) return false; const n = G.pourMax(it); if (n < .5) { if (!quiet) G.emit('nofood', it); return false; }
    it.st = Math.min(d.cap, it.st + n); const f = S().stats.filled; G.poured(it, n); if (S().stats.filled === f) S().stats.filled++; if (need > d.cap * .35) G.gain('fill', 'Care', it); G.emit('sound', 'fill'); return true;
  };
  /* the usual food is used up: once with something else */
  G.instead = it => { const k = G.foodOf(it); return Object.keys(pan().f).filter(x => x !== k && G.stock(x) >= 1).sort((a, b) => (F[a].cost - F[b].cost) || G.stock(b) - G.stock(a))[0]; };
  G.fillWith = (it, k) => { const o = it.fd; it.fd = k; const r = G.fill(it, 1); if (o) it.fd = o; else delete it.fd; return r; };
  /* a bowl gets another food: what is still inside goes back, what is at home goes in */
  G.swapFood = (it, k) => {
    const o = it.food || S().food, n = k || S().food; if (!F[n] || F[n].lvl > S().lvl) return false; if (k) it.fd = k; else delete it.fd; S().stats.foods = (S().stats.foods || 0) + 1;
    if (o !== n) { const st = it.st >= .5 ? it.st : 0, h = G.stock(n); if (h >= .5) { if (F[o]) add(o, st); const m = Math.min(Math.max(st, 1), h, I[it.id].cap); add(n, -m); it.st = m; it.food = n; G.emit('sound', 'fill'); } else if (st < .5) it.food = n; } return true;
  };

  /* ---------- the morning: use of yesterday, Leo's delivery, feeders that fill themselves ---------- */
  G.canSub = () => ['dry', 'cold'].some(q => { const u = G.unit(q); return u && I[u.id].bring; });
  G.larderDay = () => {
    const p = pan(), s = S(); for (const k in F) { const v = (p.use[k] || 0) * .6 + (p.td[k] || 0) * .4; if (v > .05) p.use[k] = +v.toFixed(2); else delete p.use[k]; } p.td = {};
    if (p.sub && G.canSub()) { /* the postman brings what is running out, at the normal price of small packs */
      let bill = 0, n = 0; const cash = s.coins * .6, l = G.foodsUsed(); for (const q of ['dry', 'cold']) { const u = G.unit(q); if (!u || !I[u.id].bring) continue; const a = l.filter(k => kind(k) === q); if (!a.length) continue; const goal = I[u.id].hold / a.length; let room = G.free9(q); for (const k of a) { let m = Math.floor(Math.min(room, goal - G.stock(k), (cash - bill) / F[k].cost)); if (m < 4) continue; bill += m * F[k].cost; room -= m; n += m; add(k, m); } }
      if (n) { G.pay(Math.round(bill), 'Food'); G.emit('brought', { n, c: Math.round(bill) }); }
    }
  };
  G.feederDay = it => { if (G.fill(it, 1)) return true; if (it.st > I[it.id].cap * .3) return false; const k = G.instead(it); return k ? G.fillWith(it, k) : false; };

  /* ---------- the first cupboard. Games from before get one that fits their level, filled up ---------- */
  G.setUp = (id, near) => {
    const H = G.house, bowls = S().items.filter(i => I[i.id].use === 'eat'), t = near || bowls[0] || { x: 0, z: 0 }, l = []; for (const R of G.ROOMS) { if (!S().rooms[R.id] || R.out) continue; const c = H.center(R); for (let a = -3.75; a <= 3.76; a += .25) for (const [x, z, r, w] of [[c.x + a, c.z - 3.72, 0, 0], [c.x - 3.72, c.z + a, 1, 1.5], [c.x + 3.72, c.z + a, 3, 1.5]]) l.push([Math.hypot(x - t.x, z - t.z) + w + (R.id === 'living' ? 0 : 5), x, z, r]); } l.sort((a, b) => a[0] - b[0]);
    for (const [, x, z, r] of l) { const [X, Z] = H.snap(id, x, z, r); if (H.canPlace(id, X, Z, r)) { const it = { id, uid: S().uid++, x: X, z: Z, r, st: 0, new9: 1 }; S().items.push(it); G.emit('items'); return it; } } return G.stow(id);
  };
  G.larderStart = () => {
    const s = S(), p = pan(); if (p.set) return; p.set = 1; const old = s.items.length > 6 || s.lvl > 2 || s.stats.filled > 3, pickS = l => { const L = G.LINE[l].st; let k = 0; while (k < 2 && L[k + 1].lvl <= s.lvl) k++; return L[k].id; };
    if (!G.unit('dry')) G.setUp(old ? pickS('pantry') : 'pantry1'); if (old && s.lvl >= G.LINE.fridge.st[0].lvl && !G.unit('cold')) G.setUp(pickS('fridge'), G.unit('dry') && G.unit('dry').x !== undefined && S().items.includes(G.unit('dry')) ? G.unit('dry') : null);
    if (!old) { p.f.kibble = Math.max(p.f.kibble || 0, 8); return; } const l = G.foodsUsed(); for (const q of ['dry', 'cold']) { const a = l.filter(k => kind(k) === q), h = G.hold(q); if (h) { for (const k of a) p.f[k] = Math.round(h * .8 / a.length); if (!a.length) p.f[q === 'dry' ? 'kibble' : 'rich'] = Math.round(h * .4); } } p.sub = G.canSub() && s.items.some(i => I[i.id].auto && I[i.id].use === 'eat') ? 1 : 0;
    for (const i of s.items) if (I[i.id].use === 'eat' && kind(G.foodOf(i)) === 'cold' && !G.unit('cold')) delete i.fd; if (kind(s.food) === 'cold' && !G.unit('cold')) s.food = 'premium';
  };
}
