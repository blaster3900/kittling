/* Garden life: mice, ticks, gates that were not closed properly, cats that slip out, and the quiet hand that decides when something happens. No graphics here. */
{
  const { rnd, ri, pick, clamp, wpick } = G.util, H = G.house, S = () => G.S(), hyp = Math.hypot, A = G.agents, rt = G.rt; rt.mice = [];
  const X = H.api, night = h => h > 20 || h < 6, wrap = d => { d %= 6.283185; return d > Math.PI ? d - 6.283185 : d < -Math.PI ? d + 6.283185 : d; };

  /* ---------- who lives in the hedge ---------- */
  /* c coat, b belly, sp speed, w how often it shows up: level of the garden, hour, season */
  G.MICE = [
    { id: 'brown', n: 'Waldmaus', c: '#a8734a', b: '#f6e8d6', sp: 1, w: () => 50, r: 'Münzen', d: 'Der Alltagsgast. Große Augen, flinke Füße, immer hungrig.' },
    { id: 'grey', n: 'Speisekammermaus', c: '#8b8f9a', b: '#d9dbe2', sp: 1.22, w: () => 26, r: 'Mehr Münzen', d: 'Schnell, und sie weiß, wo der Futternapf steht. Fang sie, bevor sie knabbert.' },
    { id: 'white', n: 'Mehlmaus', c: '#f7f3ec', b: '#ffffff', sp: .95, w: () => 11, r: 'Erfahrung', d: 'Wohnt hinter der Bäckerei. Hinterlässt winzige weiße Fußspuren.' },
    { id: 'night', n: 'Mitternachtsmaus', c: '#3a3644', b: '#77708a', sp: 1.1, w: (l, h) => night(h) ? 30 : 0, r: 'Ein Pfötchen', d: 'Schwarz wie der Himmel und nur nachts unterwegs.' },
    { id: 'sleepy', n: 'Haselmaus', c: '#c98f55', b: '#fbeccf', sp: .7, w: (l, h, s) => [6, 8, 20, 5][s], r: 'Freundschaft', d: 'Rund, langsam und halb im Schlaf. Man sieht sie vor allem im Herbst. Deine Katze ist sehr stolz auf sie.' },
    { id: 'gold', n: 'Zwergmaus', c: '#f0b23e', b: '#fff3d0', sp: 1.3, w: l => l > 2 ? 7 : 0, r: 'Ein Haufen Münzen', d: 'Golden, winzig und ein kleines Vermögen wert. Kommt ab Gartenstufe 3.' },
    { id: 'moon', n: 'Mondmaus', c: '#8fa8f0', b: '#e4eaff', sp: 1.15, w: (l, h) => l > 4 && night(h) ? 9 : 0, r: 'Pfötchen und etwas Sternenpulver', d: 'Ihr Fell leuchtet. Nur nachts, nur in den schönsten Gärten.' },
  ]; G.MI = Object.fromEntries(G.MICE.map(m => [m.id, m]));
  G.MICE_ALL = [[10, 'Zehn kleine Gäste', 6], [40, 'Mäuseflüstern', 15], [120, 'Freund der Hecke', 40]];
  /* little doors at the foot of the fences: x, z and the way they face */
  H.holes = () => { const r = S().rooms.yard; if (!r) return []; const q = H.rect(G.R.yard), P = Math.PI; return [[-1.4, 5.2, 0], [q.x1 - .16, 7.9, -P / 2], [q.x0 + .16, 7.1, P / 2], [5.9, 5.2, 0], [-5.6, 5.2, 0], [-9.6, 5.2, 0]].slice(0, r.lvl + 1); };
  const ylvl = () => (S().rooms.yard || { lvl: 0 }).lvl, awake = a => !['sleep', 'doze', 'nurse', 'labour'].includes(a.k);
  const outCats = () => S().cats.filter(c => { const a = !c.away && !c.pen && A.get(c.id); return a && H.out(a.x, a.z); });
  G.outCats = outCats;

  let nextM = 35, mid = 1; const say = (t, k, id) => G.toast(t, k, id);
  G.addMouse = (k, o = {}) => { const l = H.holes(), h = pick(l); if (!h && !o.x) return null; k = k || wpick(G.MICE.map(m => [m.id, m.w(ylvl(), G.hour(), G.season())])); const m = { id: mid++, k, sp: G.MI[k].sp, x: h ? h[0] : 0, z: h ? h[1] : 0, y: 0, yaw: h ? h[2] : 0, v: 0, s: 'peek', t: 0, d: rnd(1.4, 3), life: rnd(26, 46), by: 0, n: 0, in: 0, hx: h ? h[0] : 0, hz: h ? h[1] : 0, ...o }; rt.mice.push(m); G.emit('mouse', m); return m; };
  const room = m => { const R = H.roomAt(m.x, m.z) || G.R.living; return H.rect(R); };
  const spot = m => { if (m.in) { const q = room(m), wall = G.rnd() < .5; for (let k = 0; k < 12; k++) { let x = rnd(q.x0 + .5, q.x1 - .5), z = rnd(q.z0 + .5, q.z1 - .5); if (wall) { if (G.rnd() < .5) x = G.rnd() < .5 ? q.x0 + .3 : q.x1 - .3; else z = G.rnd() < .5 ? q.z0 + .3 : q.z1 - .3; } if (hyp(x - m.x, z - m.z) > .8 && hyp(x - m.x, z - m.z) < 4.5) return [x, z]; } return [m.x, m.z]; } const q = H.rect(G.R.yard); for (let k = 0; k < 12; k++) { const x = m.x + rnd(-2.6, 2.6), z = m.z + rnd(-2.6, 2.6); if (x > q.x0 + .3 && x < q.x1 - .3 && z > q.z0 + .3 && z < q.z1 - .25 && H.free(x, z)) return [x, z]; } return [m.x, m.z]; };
  const hole = m => { let b = null, bd = 1e9; for (const h of H.holes()) { const d = hyp(h[0] - m.x, h[1] - m.z); if (d < bd) { bd = d; b = h; } } return b; };
  const flee = m => { m.s = 'flee'; m.t = 0; const h = m.in ? null : hole(m); m.tx = h ? h[0] : null; if (h) m.tz = h[1]; else [m.tx, m.tz] = spot(m); };
  const gone = m => { const i = rt.mice.indexOf(m); if (i >= 0) rt.mice.splice(i, 1); };
  function stepMouse(m, dt) {
    m.t += dt; m.life -= dt; const c = m.by && G.cat(m.by), a = c && A.get(m.by);
    if (m.s === 'glass') { m.v = 0; if (m.t > 1.75 && !m.paid) { m.paid = 1; reward(m); } if (m.t > 2.5) gone(m); return; }
    if (m.s === 'carried') { if (!a || a.prey !== m.id) { m.by = 0; m.y = 0; m.s = 'loose'; m.t = 0; m.d = .4; m.in = H.out(m.x, m.z) ? 0 : 1; m.life = m.in ? rnd(40, 60) : 12; return; } const s = G.bulk(c); m.x = a.x + Math.sin(a.yaw) * .42 * s; m.z = a.z + Math.cos(a.yaw) * .42 * s; m.y = a.y + .3 * s; m.yaw = a.yaw + 1.5; m.v = 0; return; }
    m.y = 0; const walk = sp => { const dx = m.tx - m.x, dz = m.tz - m.z, d = hyp(dx, dz); m.yaw += clamp(wrap(Math.atan2(dx, dz) + (d > .5 ? Math.sin(m.t * 5 + m.id) * .35 : 0) - m.yaw), -11 * dt, 11 * dt); m.v += (sp * m.sp - m.v) * Math.min(1, dt * 9); const st = Math.min(d, m.v * dt); if (d > .001) { m.x += dx / d * st * .4 + Math.sin(m.yaw) * st * .6; m.z += dz / d * st * .4 + Math.cos(m.yaw) * st * .6; } return d < .09; };
    if (m.s === 'peek') { m.v = 0; if (m.t > m.d) { m.s = 'run'; m.t = 0; const r = rnd(.8, 1.8), j = rnd(-.5, .5), n = Math.sin(m.yaw), k = Math.cos(m.yaw); m.tx = m.hx + n * r + k * j; m.tz = m.hz + k * r - n * j; } return; }
    if (m.s === 'run') { if (walk(1.9) || m.t > 4) { m.n++; m.t = 0; if (m.out) { gone(m); G.emit('mousegone', m); return; } const it = m.eat; m.eat = 0; if (it) { m.s = 'nibble'; m.d = 3.4; return; } m.s = G.rnd() < .3 ? 'wash' : 'sniff'; m.d = m.k === 'sleepy' ? rnd(2.4, 5) : rnd(.9, 2.8); } return; }
    if (m.s === 'flee') { if (walk(m.in ? 2.5 : 2.15) || m.t > 5) { if (!m.in) { gone(m); G.emit('mousegone', m); } else { m.s = 'sniff'; m.t = 0; m.d = rnd(.6, 1.4); } } return; }
    if (m.s === 'loose') { m.v = 0; if (m.t < m.d) return; m.s = 'run'; m.t = 0; [m.tx, m.tz] = spot(m); return; }
    m.v *= Math.exp(-dt * 12); if (m.t < m.d) return; m.t = 0;
    if (m.s === 'nibble') { const b = S().items.find(i => G.I[i.id].use === 'eat' && hyp(i.x - m.x, i.z - m.z) < 1.2); if (b && b.st >= 2) { b.st -= 2; G.emit('nibble', { m, b }); } }
    if (m.life < 0) { m.s = 'run'; if (m.in) { m.out = 1; m.tx = 2.5; m.tz = 3.75; } else { const h = hole(m); if (!h) { gone(m); return; } m.out = 1; [m.tx, m.tz] = h; } return; }
    if (m.in && m.k === 'grey' && !m.fed && m.n > 2) { m.fed = 1; const q = room(m), b = S().items.filter(i => G.I[i.id].use === 'eat' && i.st >= 2 && i.x > q.x0 && i.x < q.x1 && i.z > q.z0 && i.z < q.z1)[0]; if (b) { m.s = 'run'; m.eat = 1; m.tx = b.x + (m.x > b.x ? .28 : -.28); m.tz = b.z + .1; return; } }
    m.s = 'run'; [m.tx, m.tz] = spot(m);
  }

  /* ---------- the player puts a glass over it ---------- */
  G.canGlass = m => !['glass', 'carried', 'peek'].includes(m.s);
  G.glass = m => { if (!rt.mice.includes(m) || !G.canGlass(m)) return false; const c = m.by && A.get(m.by); if (c && c.st === 'hunt') X.here(c, 'idle', 1.6); m.by = 0; m.s = 'glass'; m.t = 0; m.y = 0; G.emit('glass', m); return true; };
  G.mouseWorth = (k, inside) => { const l = S().lvl, q = inside ? 1 : .6, r = v => Math.max(1, Math.round(v * q)); return { brown: { coins: r(12 + l * 2.4) }, grey: { coins: r(20 + l * 3.6) }, white: { coins: r(6 + l), xp: r(18 + l * 6) }, night: { coins: r(8 + l * 2), paws: 1 }, sleepy: { coins: r(10 + l * 2), fr: 3 }, gold: { coins: r(70 + l * 15) }, moon: { coins: r(20 + l * 3), paws: inside ? 4 : 2, dust: G.rnd() < .12 ? 1 : 0 } }[k]; };
  function reward(m) {
    const w = G.mouseWorth(m.k, m.in), K = G.MI[m.k], st = S(), o = st.mice[m.k] || (st.mice[m.k] = { n: 0, d: Math.floor(st.day), by: '' }), c = m.from && G.cat(m.from), nw = !o.n; o.n++; if (c) { if (!o.by) o.by = c.name; c.mc = (c.mc || 0) + 1; c.n.love = Math.min(100, c.n.love + 8); if (w.fr && G.befriend) G.befriend(c, w.fr); }
    if (w.coins) G.earn(w.coins, 'Mice'); G.addXp((w.xp || 0) + 3, 'Finds'); if (w.paws && G.paws && st.lf) G.paws(w.paws); if (w.dust) st.bag.dust = (st.bag.dust || 0) + 1; st.stats.mice = (st.stats.mice || 0) + 1; if (nw) { st.stats.mkinds = (st.stats.mkinds || 0) + 1; if (G.paws && st.lf) G.paws(4); }
    for (const [n, t, p] of G.MICE_ALL) if (st.stats.mice === n) { if (G.paws && st.lf) G.paws(p); say(`${t}: ${n} Mäuse zurück in die Hecke gebracht. ${p} Pfötchen für dich.`, 'good'); }
    G.emit('mousewin', { m, w, nw, c }); G.ev('mouse');
  }

  /* ---------- hunting: stalk, wiggle, dash, pounce, and then the proud walk home ---------- */
  const CALM = { eat: 1, drink: 1, litter: 1, nurse: 1, labour: 1, petted: 1, treat: 1, land: 1, suckle: 1, sleep: 1, doze: 1, circle: 1, knead: 1, offer: 1, slip: 1, deliver: 1, fetch: 1, court: 1, baby: 1 };
  G.hunt = (c, a, dt) => {
    if (a.prey) { const m = rt.mice.find(q => q.id === a.prey); if (!m || m.by !== c.id) { a.prey = 0; return false; } if (a.k === 'offer' && a.st === 'do') { a.prey = 0; m.by = 0; m.s = 'loose'; m.t = 0; m.d = 1.5; m.y = 0; m.in = H.out(a.x, a.z) ? 0 : 1; m.life = m.in ? rnd(48, 66) : 14; m.from = c.id; if (m.in) { c.n.fun = 100; G.emit('mousein', { m, c }); } a.look = [m.x, .05, m.z]; } else if (a.k !== 'offer') a.prey = 0; return false; }
    if (a.st !== 'hunt') {
      if (!rt.mice.length || a.cd2 > 0 && (a.cd2 -= dt) > 0) return false; if (!(a.st === 'do' || a.st === 'go') || CALM[a.k] || a.load || a.lab || a.y > .02 || c.ill || c.pen || c.court || c.n.energy < 14 || G.age(c) < 5) return false;
      const o = H.out(a.x, a.z), m = rt.mice.find(m => !m.by && !['peek', 'glass', 'carried', 'loose'].includes(m.s) && !m.out && (m.in ? !o : o) && hyp(m.x - a.x, m.z - a.z) < 6 && H.zone(m.x, m.z) === H.zone(a.x, a.z)); if (!m || G.rnd() > dt * (m.in ? .12 : .8) * (c.traits.includes('lazy') ? .4 : c.traits.includes('playful') || c.traits.includes('curious') ? 1.5 : 1)) return false;
      X.release(a); a.q = []; a.it = null; a.st = a.k = 'hunt'; a.hs = 0; a.t = 0; a.rp = 0; a.path = null; m.by = c.id; m.al = 0; G.emit('huntstart', { c, m });
    }
    const m = rt.mice.find(q => q.by === c.id), end = (k, d) => { if (m && m.by === c.id) m.by = 0; a.cd2 = rnd(9, 20); a.y = 0; X.here(a, k, d); return true; }; if (!m || m.s === 'glass' || m.s === 'carried') return end('idle', 2); const s = G.bulk(c), d = hyp(m.x - a.x, m.z - a.z); a.look = [m.x, .06, m.z]; a.tn = 0; /* a mouse behind the wall: round through the door, not through the wall */ const clear = !m.in || !H.sameSide || H.sameSide(a, m);
    if (a.hs < 3 && (a.t > 16 || H.zone(m.x, m.z) !== H.zone(a.x, a.z))) return end('idle', 2); const chase = sp => { a.rp -= dt; if (a.rp <= 0 || !a.path) { a.path = d < 1.7 && clear ? [[a.x, a.z], [m.x, m.z]] : H.path(a.x, a.z, m.x, m.z); a.pi = 1; a.rp = d < 1.7 && clear ? .08 : .22; a.fit = null; } X.move(a, c, dt, sp); };
    if (a.hs === 0) { a.pose = 'skcreep'; chase(.75); if (m.s !== 'flee' && d < 1.9 && G.rnd() < dt * .1) flee(m); if (m.s === 'flee') { a.hs = 2; a.t = 0; } else if (d < 1.15 + .3 * s && clear) { a.hs = 1; a.t = 0; a.w = rnd(.5, .95); m.d = Math.max(m.d, m.t + 1.2); } return true; }
    if (a.hs === 1) { a.v = 0; a.pose = 'skaim'; X.turn(a, Math.atan2(m.x - a.x, m.z - a.z), dt, 8, 7); if (d > 2.6 || m.s === 'flee') { a.hs = 2; a.t = 0; } else if (a.t > a.w) { a.hs = 2; a.t = 0; } return true; }
    if (a.hs === 2) { a.pose = 'walk'; if (m.s !== 'flee' && d < 1.5 && (m.al += dt) > .4) flee(m); chase(3.5); if (d < .34 + .34 * s && clear) { a.hs = 3; a.t = 0; X.act(c, .04); X.up(c.n, 'energy', -2); X.up(c.n, 'fun', 12); } else if (a.t > 4.5) return end('sulk', rnd(2, 4)); return true; }
    a.v = 0; a.pose = 'skfly'; const u = clamp(a.t / .42); a.y = Math.sin(u * Math.PI) * .16; if (d > .2) { const w = Math.min(d, 1.5 * s * dt), x = a.x + (m.x - a.x) / d * w, z = a.z + (m.z - a.z) / d * w; if (H.free(x, z) && H.isOpen(x, z)) { a.x = x; a.z = z; } } X.turn(a, Math.atan2(m.x - a.x, m.z - a.z), dt, 12, 9);
    if (u < 1) return true; a.y = 0; const T = G.brain(c).taste, p = m.in ? 0 : clamp(.68 + (T.run - 1) * .12 + (c.traits.includes('curious') || c.traits.includes('playful') ? .12 : 0) - (m.sp - 1) * .9 - (G.age(c) < 9 ? .22 : 0) - (G.look(c).munch ? .1 : 0) - Math.max(0, c.w - 1.15) * .6 + (m.k === 'gold' || m.k === 'moon' ? .12 : 0), .12, .85) * (rt.mice.some(q => q.in) ? .12 : S().tut < 6 ? .8 : 1);
    if (G.rnd() < p && !H.hit(m.x, m.z, .02)) { m.s = 'carried'; m.t = 0; a.prey = m.id; a.cd2 = rnd(120, 220); G.emit('caught', { c, m }); const w = H.nook(a, clamp(2.1 + rnd(-1.6, .6), -3, 3), 2 + rnd(-1.2, .5), .3); if (w && X.go(a, w[0], w[1], 'offer', { dur: 4.5, gait: 'happy' })) return true; a.prey = 0; return end('idle', 2); }
    flee(m); c.n.fun = Math.min(100, c.n.fun + 6); return end(G.rnd() < .5 ? 'tail' : 'idle', 2.4);
  };

  /* ---------- how much a cat feels like going out right now: 0 to 1 ---------- */
  G.wet = () => G.weather ? G.weather() : 0;
  G.outMood = c => { const h = G.hour(), s = G.season(), T = G.brain(c).taste; let m = h < 6 || h > 22 ? .16 : h < 8 || h > 20 ? .6 : 1; m *= [1, 1.05, .95, .8][s] * (1 - .85 * clamp(G.wet())); m *= clamp(.55 + G.brain(c).bold * .4 + (T.window - 1) * .3 + (T.run - 1) * .25, .25, 1.35); if (c.traits.includes('shy')) m *= .7; if (c.traits.includes('curious')) m *= 1.25; return clamp(m, 0, 1.2); };
  G.mayOut = c => G.age(c) >= 5 && !c.ill && !(c.preg && c.preg.due - S().day < .3) && !S().cats.some(k => k.mom === c.id && !k.away && G.age(k) < 3);

  /* ---------- ticks: one now and then, never two at once, and drops keep them away ---------- */
  const tickRate = () => [.13, .11, .13, .07][G.season()];
  function ticks(dt) {
    const l = outCats(); if (!l.length) return; const d = dt / G.DAY; for (const c of l) c.outT = (c.outT || 0) + d; const st = S(); if (st.stats.mice + st.stats.born < 2 && st.day < 5) return; if (st.day - (st.tickAt || 0) < 4 || G.patients() || st.cats.some(c => c.ill)) return;
    if (G.rnd() > tickRate() * d * 3.2) return; const e = l.filter(c => !(c.tickP > st.day) && G.age(c) > 5); if (!e.length) return; const c = wpick(e.map(c => [c, (c.outT || .01) * (G.look(c).long ? 1.4 : 1)])); st.tickAt = st.day; c.outT = 0; c.ill = { id: 'tick', d: st.day }; G.log(c, 'Hat eine Zecke aus dem Garten mitgebracht'); say(`${c.name} hat eine Zecke aus dem hohen Gras. Du kannst sie zu Hause herausdrehen.`, 'bad', c.id); G.emit('tick', c);
  }

  /* ---------- somebody did not close the gate properly ---------- */
  const eligible = () => S().cats.filter(c => { const a = A.get(c.id); return a && !c.away && !c.pen && !c.preg && !c.ill && !c.court && !c.fav9 && !c.resv && G.age(c) >= 5 && !['held', 'boxed', 'fall', 'date', 'row', 'scene'].includes(a.st) && !S().cats.some(k => k.mom === c.id && !k.away && G.age(k) < 3); });
  G.eligibleOut = eligible;
  G.leaveAjar = (why = 'post') => { const st = S(); if (st.ajar || st.cats.some(c => c.away && c.away.what === 'lost')) return false; const k = H.yard() ? 'gate' : 'door'; st.ajar = { k, s: 0, why }; if (ylvl() > 3 && G.rnd() < .6) st.ajar.sp = 1; st.stats.ajar = (st.stats.ajar || 0) + 1; G.emit('ajar', st.ajar); return true; };
  G.closeAjar = me => { const st = S(), q = st.ajar; if (!q) return; st.ajar = null; G.emit('ajarshut', { q, me }); if (me) { st.stats.closed = (st.stats.closed || 0) + 1; G.gain('peace', 'Care'); G.ev('closed'); } };
  G.AJAR = 95;
  function ajar(dt) {
    const st = S(), q = st.ajar; if (!q) return; if (q.k === 'door' && H.yard()) { st.ajar = null; return; } q.s += dt; if (q.sp && q.s > 11) { G.closeAjar(0); G.emit('spring'); return; }
    if (q.c) { const c = G.cat(q.c), a = c && A.get(q.c); if (!c || c.away || !a || ['held', 'boxed', 'fall', 'scene'].includes(a.st)) { q.c = 0; q.s = G.AJAR * .55; return; } if (q.k === 'gate' ? hyp(a.x - 2.5, a.z - 9.72) < .4 : hyp(a.x - 2.5, a.z - 3.5) < .45) { lose(c); return; } if ((q.w += dt) > 14 || a.k !== 'slip') { if (q.w > 14 || a.st === 'hunt') { q.c = 0; q.s = G.AJAR * .7; } else if (!X.go(a, 2.5, q.k === 'gate' ? 9.7 : 3.5, 'slip', { dur: 1, gait: 'sneak', run: q.k === 'gate' ? 0 : 1 })) q.w += 1; } return; }
    if (q.s < G.AJAR) return; const l = eligible().filter(c => { const a = A.get(c.id); return a.y < .02 && !a.load && !a.prey && !['litter', 'eat', 'treat', 'petted'].includes(a.k) && (q.k === 'door' || H.out(a.x, a.z) || !S().doors['living|yard'] && H.zone(a.x, a.z) === H.zone(2.5, 7)); }); if (!l.length || st.cats.length < 2) { if (q.s > G.AJAR * 1.8) { G.closeAjar(0); say('In der Nachbarschaft hat jemand das offene Tor bemerkt und für dich geschlossen.', 'info'); } return; }
    const c = wpick(l.map(c => { const a = A.get(c.id); return [c, (.4 + G.brain(c).bold) * (H.out(a.x, a.z) ? 4 : 1) * (c.traits.includes('curious') ? 1.8 : 1) * (['sleep', 'doze'].includes(a.k) ? .15 : 1)]; })), a = A.get(c.id); q.c = c.id; q.w = 0; X.release(a); a.q = []; if (!X.go(a, 2.5, q.k === 'gate' ? 9.7 : 3.5, 'slip', { dur: 1, gait: 'sneak' })) q.w = 9; G.emit('slipping', c);
  }
  const lose = c => { const st = S(), a = A.get(c.id), k = st.ajar ? st.ajar.k : 'gate'; st.ajar = null; X.release(a); a.prey = 0; a.st = 'do'; a.k = 'idle'; c.away = { till: st.day + 1.3, what: 'lost', f: st.day }; st.stats.lost = (st.stats.lost || 0) + 1; G.log(c, 'Ausgebüxt und die Straße erkundet'); G.emit('ajarshut', { q: { k }, me: 0 }); G.emit('lost', c); G.emit('away', c); }; G.lose = lose;
  G.lostCat = () => S().cats.find(c => c.away && c.away.what === 'lost');
  /* the search went well */
  G.found = (c, stars, extra = 0) => { const st = S(), mine = G.cat(c.id); st.stats.found = (st.stats.found || 0) + 1; const o = { coins: extra, xp: 12 + stars * 8 + st.lvl * 2, paws: G.paws && st.lf ? stars : 0 }; if (mine) { c.away = null; c.n.love = Math.min(100, c.n.love + 25); c.n.fun = Math.max(80, c.n.fun); c.n.clean = Math.min(c.n.clean, 55); c.n.food = Math.min(c.n.food, 45); c.happy = Math.max(c.happy, 75); if (G.befriend) G.befriend(c, 3); G.log(c, `Nach ${stars > 2 ? 'sehr kurzer' : 'einer'} Suche wiedergefunden`); G.emit('back', c); G.emit('away', c); } else { const q = st.miss; st.miss = null; o.coins += 40 + st.lvl * 14; st.rep = clamp(st.rep + 2, 0, 100); o.who = q && q.who; } if (o.coins) G.earn(o.coins, 'Searches'); G.addXp(o.xp, 'Finds'); if (o.paws) G.paws(o.paws); G.ev('found'); G.emit('found', { c, stars, o }); return o; };

  /* ---------- the director: one small thing at a time, with room to breathe in between ---------- */
  const busyNow = () => { const st = S(); return st.ajar || st.miss || G.lostCat() || st.cats.some(c => c.ill && c.ill.id !== 'bite' || c.preg && c.preg.due - st.day < .12 || c.court) || st.offers.length > 1 || rt.dates.length || rt.rows.length || rt.held || rt.mice.some(m => m.in) || G.quiet && G.quiet(); };
  G.DIR = [340, 560];
  function director(dt) {
    const st = S(), D = st.dir || (st.dir = { n: 300, l: '' }); if (st.stats.born + st.stats.sold < 1) return; D.n -= dt; if (D.n > 0) return; if (busyNow()) { D.n = 25; return; }
    const el = eligible().length > 0 && st.cats.length > 1 && st.stats.sold > 0, first = el && !st.stats.ajar && H.yard(), k = first ? 'ajar' : wpick([['ajar', el && st.lvl > 2 ? 3 : 0], ['miss', st.lvl > 4 && st.stats.found ? ylvl() > 3 ? 2.6 : 1.7 : 0], ['day', 5]].map(([k, w]) => [k, k === D.l && k !== 'day' ? 0 : w])); D.n = rnd(...G.DIR); D.l = k;
    if (k === 'ajar') G.leaveAjar(); else if (k === 'miss') { const o = G.openBreeds(), c = G.founder(pick(o).id, null, st.day, rnd(8, 30)); st.miss = { who: G.someone(), c, till: st.day + 1 }; G.emit('missing', st.miss); } else G.dayEvent();
  }

  G.stepYard = dt => {
    const st = S(); if (!st) return; director(dt); ajar(dt); if (st.miss && st.miss.till < st.day) { const q = st.miss; st.miss = null; say(`${q.c.name} kam allein nach Hause. ${q.who} bedankt sich trotzdem.`, 'info'); }
    if (H.yard()) { ticks(dt); nextM -= dt; const n = rt.mice.filter(m => !m.in).length, max = Math.min(3, 1 + Math.floor(ylvl() / 2)); if (nextM < 0) { if (n < max && G.wet() < .6) { G.addMouse(); if (ylvl() > 3 && n + 1 < max && G.rnd() < .3) G.addMouse(); } nextM = (outCats().some(c => awake(A.get(c.id))) ? rnd(42, 84) : rnd(80, 150)) * (1.12 - ylvl() * .06); } }
    for (const m of rt.mice.slice()) stepMouse(m, dt);
  };
  G.on('house', () => { if (!rt.mice.length) nextM = Math.min(nextM, 20); });
}
