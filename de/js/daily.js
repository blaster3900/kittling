/* Two riddles about genes. The kitten of the day is the same for everybody, everywhere. Bero's dream is a kitten to breed: a new one each week,
   and it waits until it is born. No graphics in here. */
{
  const { pick, clamp } = G.util, S = () => G.S(), F = () => G.lf(), L = G.life;

  /* ---------- kitten of the day ---------- */
  /* r: the visible form needs the gene from both sides. d: one parent is enough */
  const GE = {
    L: { r: ['l', 'Lh'], v: 'langes Fell', nv: 'kurzes Fell', c: 'langes Fell', n: 'Langes Fell' }, D: { r: ['d', 'D'], v: 'grau', c: 'grau' }, C: { r: ['cs', 'C'], v: 'dunkles Gesicht und dunkle Pfoten', c: 'ein dunkles Gesicht', n: 'Ein dunkles Gesicht' }, H: { r: ['h', 'H'], v: 'gar kein Fell', c: 'kein Fell', n: 'Haarlosigkeit' }, A: { r: ['a', 'A'], v: '', c: 'ein Fell ohne Streifen', n: 'Ein Fell ohne Streifen' },
    F: { d: ['F', 'f'], v: 'Faltohren' }, U: { d: ['U', 'u'], v: 'Rollohren' }, S: { d: ['S', 's'], v: 'weiße Flecken' },
  };
  const has = (g, a) => g[0] === a || g[1] === a, both = (g, a) => g[0] === a && g[1] === a, show = (k, g) => GE[k].r ? both(g, GE[k].r[0]) : has(g, GE[k].d[0]);
  const red = c => c.g.O[1] === 'Y' ? (c.g.O[0] === 'O' ? 'o' : 'b') : c.g.O[0] === c.g.O[1] ? (c.g.O[0] === 'O' ? 'o' : 'b') : 't';
  const colour = c => { const d = both(c.g.D, 'd'), r = red(c); return r === 'o' ? (d ? 'creme' : 'orange') : r === 't' ? `${dark(c, d)} und ${d ? 'creme' : 'orange'}` : dark(c, d) + (has(c.g.A, 'A') ? ' gestreift' : ''); }, dark = (c, d) => d ? 'grau' : has(c.g.A, 'A') ? 'braun' : 'schwarz';
  const words = (c, ac) => { const w = [colour(c)]; for (const k of ac) { if (k === 'D' || k === 'A') continue; const v = show(k, c.g[k]); if (v) w.push(GE[k].v); else if (GE[k].nv) w.push(GE[k].nv); } return w; };
  const carries = (c, ac) => ac.filter(k => GE[k].r && has(c.g[k], GE[k].r[0]) && !show(k, c.g[k])).map(k => GE[k].c);
  /* could these two have this kitten? If not: why */
  const why = (m, d, k, ac) => {
    const r = red(k), boy = k.sex === 'm', mo = m.g.O, dO = d.g.O[0], bl = has(mo, 'o'), or = has(mo, 'O');
    if (boy && r === 'o' && !or) return `Ein Junge hat sein Orange von der Mama, nie vom Papa. ${m.name} hat keins.`; if (boy && r === 'b' && !bl) return `Ein Junge hat seine Farbe von der Mama, und ${m.name} kann nur Orange weitergeben.`;
    if (!boy && r === 't' && !(or && dO === 'o' || bl && dO === 'O')) return 'Zwei Farben bei einem Mädchen: Orange von einem Elternteil, Schwarz oder Grau vom anderen.'; if (!boy && r === 'o' && !(or && dO === 'O')) return 'Ein oranges oder cremefarbenes Mädchen braucht Orange von beiden Eltern.'; if (!boy && r === 'b' && !(bl && dO === 'o')) return `Dieses Mädchen hat gar kein Orange. ${dO === 'O' ? d.name : m.name} hätte welches vererbt.`;
    for (const q of ac) {
      if (q === 'A' && r === 'o') continue; const e = GE[q], v = show(q, k.g[q]);
      if (e.r) { const a = has(m.g[q], e.r[0]), b = has(d.g[q], e.r[0]), n = q === 'D' ? (r === 'o' ? 'Creme' : 'Grau') : e.n; if (v && !(a && b)) return `${n} muss von beiden Seiten kommen. ${a ? d.name + ' hat' : b ? m.name + ' hat' : 'Diese beiden haben'} nichts davon weiterzugeben.`; if (!v && show(q, m.g[q]) && show(q, d.g[q])) return q === 'A' ? 'Streifen überspringen nie eine Generation: Ein Elternteil muss sie haben.' : q === 'H' ? 'Zwei Eltern ohne Fell bekommen nur Kätzchen ohne Fell.' : q === 'D' ? 'Zwei helle Eltern bekommen nur helle Kätzchen.' : `Haben beide Eltern ${e.v}, dann haben es auch alle Kätzchen.`; }
      else if (v && !show(q, m.g[q]) && !show(q, d.g[q])) return `${e.v[0].toUpperCase() + e.v.slice(1)}: Das überspringt nie eine Generation. Ein Elternteil muss es zeigen.`;
    }
    return '';
  };
  const base = { B: ['B', 'B'], D: ['D', 'D'], A: ['A', 'A'], T: ['Mc', 'Mc'], C: ['C', 'C'], S: ['s', 's'], W: ['w', 'w'], I: ['i', 'i'], L: ['Lh', 'Lh'], H: ['H', 'H'], F: ['f', 'f'], M: ['m', 'm'], K: ['k', 'k'], R: ['R', 'R'], U: ['u', 'u'], X: ['x', 'x'] };
  const cat = (sex, ac, r, name, pl) => {
    const c = G.founder('dsh', sex, 0, 20), g = structuredClone(base); g.O = sex === 'm' ? [r() < .45 ? 'O' : 'o', 'Y'] : [r() < .4 ? 'O' : 'o', r() < .4 ? 'O' : 'o']; if (r() < .5) g.T = ['mc', 'mc'];
    for (const k of ac) { const e = GE[k], u = r(); g[k] = e.r ? (u < .32 ? [e.r[0], e.r[0]] : u < .7 ? [e.r[1], e.r[0]] : [e.r[1], e.r[1]]) : u < (k === 'S' ? .5 : .34) ? [e.d[0], e.d[1]] : [e.d[1], e.d[1]]; }
    if (!ac.includes('A') && pl) g.A = ['a', 'a']; else if (ac.includes('A') && both(g.A, 'a') && red({ g }) === 'o') g.A = ['A', 'a']; c.g = g; c.name = name; c.odd = false; c.w = 1; c.p.wh = .5 + r() * .2; return G.coats.plain(c);
  };
  const make = d => G.seeded('Kätzchen des Tages ' + d, r => {
    const hard = (d + 3) % 7 > 3, names = { f: [...G.NAMES.f], m: [...G.NAMES.m] }, nm = s => names[s].splice(Math.floor(r() * names[s].length), 1)[0]; let last = null;
    for (let t = 0; t < 900; t++) {
      const pl = r() < .6, po = [r() < .24 ? 'H' : 'L', 'D', r() < .5 ? 'C' : 'A', r() < .5 ? 'F' : 'U', 'S'], ac = [0, 1, 2, 3].slice(0, hard ? 4 : 3).map(() => po.splice(Math.floor(r() * po.length), 1)[0]), sx = r() < .5 ? 'f' : 'm', M = [0, 1, 2, 3].map(() => cat('f', ac, r, '', pl)), D = [0, 1, 2, 3].map(() => cat('m', ac, r, '', pl)), m = Math.floor(r() * 4), f = Math.floor(r() * 4);
      const k = G.founder('dsh', sx, 0, 5), g = structuredClone(base), al = (p, q, l) => [p.g[l][r() < .5 ? 0 : 1], q.g[l][r() < .5 ? 0 : 1]]; for (const l in base) g[l] = al(M[m], D[f], l); g.O = sx === 'm' ? [M[m].g.O[r() < .5 ? 0 : 1], 'Y'] : [M[m].g.O[r() < .5 ? 0 : 1], D[f].g.O[0]]; k.g = g; k.odd = false; k.w = 1; k.p.wh = .55; for (const q of ['size', 'face', 'ear', 'eye', 'cob', 'warm', 'stripe']) k.p[q] = ((M[m].p[q] ?? .5) + (D[f].p[q] ?? .5)) / 2; G.coats.plain(k); k.name = 'x';
      const ok = []; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (!why(M[a], D[b], k, ac)) ok.push(a * 4 + b); if (ok.length !== 1) continue;
      const spec = ac.filter(q => !(q === 'A' && red(k) === 'o') && show(q, k.g[q])).length + (red(k) === 't' ? 1 : 0), hid = ac.some(q => GE[q].r && show(q, k.g[q]) && !(show(q, M[m].g[q]) && show(q, D[f].g[q]))), sig = l => new Set(l.map(c => words(c, ac).join() + carries(c, ac).join())).size; if (spec < 2 || !hid || sig(M) < 4 || sig(D) < 4) continue;
      last = { d, ac, k, M, D, m, f }; break;
    }
    if (!last) return null; last.k.name = nm(last.k.sex); last.M.forEach(c => { c.name = nm('f'); }); last.D.forEach(c => { c.name = nm('m'); }); last.k.id = `q${d}k`; last.M.forEach((c, i) => { c.id = `q${d}m${i}`; }); last.D.forEach((c, i) => { c.id = `q${d}d${i}`; }); return last;
  });
  let day = null; const st = () => { const f = F(); return f.puz || (f.puz = { d: 0, t: [], ok: 0, n: 0, one: 0, h: [0, 0, 0, 0] }); };
  const P = G.puz = {
    get(d = L.dayNo()) { if (!day || day.d !== d) { let x = make(d); for (let i = 1; !x && i < 5; i++) x = make(d * 1000 + i); day = x; day.d = d; } const c = day.k; c.born = G.bornAt(S().day, 5); return day; },
    st() { const q = st(), d = L.dayNo(); if (q.d !== d) { q.d = d; q.t = []; q.ok = 0; q.x = null; } return q; }, words: c => words(c, P.get().ac), carries: c => carries(c, P.get().ac), make, why, due: () => G.isOpen('puz') && !P.st().ok,
    try(a, b) {
      const p = P.get(), q = P.st(); if (q.ok || q.t.some(t => t[0] === a && t[1] === b)) return null; q.t.push([a, b]); if (a !== p.m || b !== p.f) { G.emit('sound', 'no'); return { ok: false, m: a === p.m, f: b === p.f, why: why(p.M[a], p.D[b], p.k, p.ac) }; }
      const n = q.t.length; q.ok = 1; q.n++; if (n === 1) q.one++; q.h[Math.min(3, n - 1)]++; const paws = [6, 5, 4][n - 1] || 3, g = [['paws', paws]]; G.paws(paws); G.addXp(14 + S().lvl * 3, 'Games'); if (q.n % 7 === 0) { G.paws(10); S().bag.dust = (S().bag.dust || 0) + 1; g.push(['paws', 10], ['dust', 1]); } q.x = g; G.emit('sound', 'win'); G.emit('puzzle', q); return { ok: true, n, g };
    },
    left: () => { const q = P.st(); return 7 - q.n % 7; },
  };

  /* ---------- Bero's dream ---------- */
  const isRed = l => l.red_, plain = l => !l.fx && l.white < 2;
  G.DREAM = {
    col: {
      black: ['schwarz wie das Innere einer Hosentasche', 'Schwarz', l => plain(l) && !l.point && !l.tort && !isRed(l) && /^(Black|Silver)/.test(l.key) || /^Black/.test(l.key)], grey: ['grau wie der Rauch über der Bäckerei', 'Grau (blau)', l => plain(l) && !l.point && /^Blue(?!-cream)/.test(l.key)],
      ginger: ['orange wie Marmelade am Sonntag', 'Orange (rot)', l => plain(l) && !l.point && /^Red/.test(l.key)], cream: ['so hell wie Milch mit einem Löffel Honig', 'Creme', l => plain(l) && !l.point && /^Cream/.test(l.key)],
      two: ['zweifarbig, weil sich die Farben nicht einigen konnten', 'Schildpatt oder Calico', l => plain(l) && !!l.tort], face: ['hell mit dunklem Gesicht, als hätte es in den Ofen geguckt', 'Siamabzeichen', l => plain(l) && l.point === 2],
    },
    ex: {
      long: ['so flauschig, dass man die Knie nicht findet', 'Langes Fell', l => l.long], short: ['mit kurzem Fell, das trocken ist, bevor man das Handtuch gefunden hat', 'Kurzes Fell', l => !l.long && !l.bald], socks: ['mit weißen Socken, und nicht alle gleich lang', 'Weiße Flecken', l => l.white > 0 && l.white < 1], nosocks: ['ohne ein einziges weißes Haar', 'Kein Weiß', l => !l.white],
      stripe: ['mit Streifen wie ein Liegestuhl', 'Gestreift', l => l.pattern > 0 && l.pattern < 3 && !l.point], girl: ['und es war ein Mädchen', 'Ein Mädchen', (l, c) => c.sex === 'f'], boy: ['und es war ein Junge', 'Ein Junge', (l, c) => c.sex === 'm'], coins: ['mit Augen wie zwei Münzen', 'Goldene, bernsteinfarbene oder kupferne Augen', l => /* i18n:off */ ['Gold', 'Amber', 'Copper'] /* i18n:on */.includes(l.eye)], goose: ['mit Augen wie Stachelbeeren', 'Grüne oder haselnussbraune Augen', l => /* i18n:off */ ['Green', 'Hazel'] /* i18n:on */.includes(l.eye)],
    },
  };
  const COL = /* i18n:off */ ['ginger', 'face', 'grey', 'two', 'black', 'cream'] /* i18n:on */, NO = { face: ['stripe', 'coins', 'goose', 'nosocks'], two: ['boy', 'girl', 'stripe'], ginger: ['stripe'], cream: ['stripe'] }, HAIR = ['long', 'short', 'long'];
  const OPEN1 = ['Letzte Nacht habe ich von einem Kätzchen geträumt. Es war', 'Ich weiß genau, wie mein nächstes Kätzchen aussieht. Es ist', 'Wenn ich mir ein Kätzchen wünschen könnte, wäre es', 'In meinem Traum war ein Kätzchen, und es war', 'Heute habe ich ein Kätzchen gemalt. Joan sagt, das gibt es nicht. Es ist'], END1 = ['Es hat mich angesehen, als würde es mich kennen.', 'Wenn du es findest, grüß es von mir.', 'Es schlief in meiner Mütze.', 'Ich habe ihm keinen Namen gegeben. Das machst du.', 'Glaubst du, es gibt es irgendwo?', 'Es schnurrte so laut, dass ich aufgewacht bin.'];
  G.dream = w => G.seeded('dream ' + w, r => { const co = COL[((w * 5) % 6 + 6) % 6], no = NO[co] || [], ex = [HAIR[Math.floor(r() * 3)]], rest = ['socks', 'nosocks', 'stripe', 'girl', 'boy', 'coins', 'goose'].filter(k => !no.includes(k)); const two = rest[Math.floor(r() * rest.length)]; if (co === 'black' || co === 'grey') ex.push(two); else if (r() < .55) ex[0] = two; const E = G.DREAM.ex, tx = ex.map(k => E[k][0]), an = ex.findIndex(k => k === 'girl' || k === 'boy'), tail = an >= 0 ? tx.splice(an, 1)[0] : ''; return { w, co, ex, t: `${OPEN1[Math.floor(r() * 5)]} ${[G.DREAM.col[co][0], ...tx, tail].filter(Boolean).join(', ')}. ${END1[Math.floor(r() * 6)]}`, l: [G.DREAM.col[co][1], ...ex.map(k => E[k][1])] }; });
  G.dreamFits = (dr, c) => { const l = G.look(c); return !!G.DREAM.col[dr.co][2](l, c) && dr.ex.every(k => G.DREAM.ex[k][2](l, c)); };
  /* how likely is it with these two? */
  const chc = new Map(); G.dreamOdds = (dr, m, d) => { const key = [dr.w, m.id, d.id].join('|'); if (!chc.has(key)) { if (chc.size > 150) chc.clear(); const id = G.nextId(); let n = 0; for (let i = 0; i < 200; i++) if (G.dreamFits(dr, G.kitten(m, d, S().day))) n++; G.setNextId(id); chc.set(key, n / 200); } return chc.get(key); };
  G.dreamBest = dr => { const l = S().cats.filter(c => !c.away && !c.neut && G.age(c) >= G.BREED_AGE - 1.5), f = l.filter(c => c.sex === 'f' && c.litters < G.MAX_LITTERS).slice(0, 5), m = l.filter(c => c.sex === 'm').slice(0, 5); let b = null; for (const a of f) for (const c of m) { if (G.related(a, c)) continue; const p = G.dreamOdds(dr, a, c); if (p > .015 && (!b || p > b.p)) b = { m: a, d: c, p }; } return b; };
  const rs = () => { const f = F(); return f.rid || (f.rid = { o: [], ok: [], w: 0 }); }; G.dreams = rs;
  L.dreamTick = () => { if (!G.isOpen('rid')) return; const q = rs(), w = L.weekNo ? L.weekNo() : Math.floor((L.dayNo() + 3) / 7); if (q.w >= w) return; q.w = w; if (q.o.length > 2) return; q.o.unshift(w); G.emit('dreamnew', w); };
  G.on('birth', e => { if (!G.isOpen || !G.isOpen('rid')) return; const q = rs(); for (const w of q.o.slice()) { const dr = G.dream(w), c = (e.kits || []).find(k => G.dreamFits(dr, k)); if (!c) continue; q.o = q.o.filter(x => x !== w); q.ok.unshift({ w, n: c.name, d: L.dayNo(), c: { id: 'e' + w, name: c.name, sex: c.sex, breed: c.breed, g: structuredClone(c.g), p: { ...c.p }, seed: [...c.seed], mk: c.mk, xg: c.xg, odd: c.odd, w: 1 } }); q.ok = q.ok.slice(0, 60); const n = q.ok.length, g = [['paws', 15], ['dust', 1]]; G.paws(15); S().bag.dust = (S().bag.dust || 0) + 1; G.addXp(30 + S().lvl * 6, 'Kittens'); if (n % 5 === 0) { S().bag.vitamin = (S().bag.vitamin || 0) + 2; g.push(['vitamin', 2]); } G.emit('dreamok', { w, c, dr, g }); } });
}
