/* Who belongs to whom. Works the families out from the papers (S.ped), also when somebody in between has moved away.
   saved: c.fc = colour of the family, so that it keeps its colour (may be missing) */
{
  const S = () => G.S(), X = G.fam = {}, COL = X.COL = ['#d9533f', '#2b8c84', '#dd9a12', '#6259c4', '#4b9440', '#d0518f', '#2f7bc0', '#9c5f2a', '#7f8a22', '#9446ad', '#4d7787', '#b83a58'], SIGN = X.SIGN = ['heartf', 'star', 'moon', 'leaf', 'fish', 'ball', 'sun', 'flame', 'drum', 'crib', 'bell', 'bolt'];
  const par = id => { const c = G.cat(id), p = S().ped[id]; return c ? [c.mom, c.dad] : p ? [p.m, p.d] : [0, 0]; }, BIG = 9;
  const tint = h => '#' + [1, 3, 5].map(i => Math.round(255 - (255 - parseInt(h.slice(i, i + 2), 16)) * .17).toString(16).padStart(2, '0')).join('');
  let key = '', at = 0, L = [], M = new Map();
  /* all ancestors up to three steps away: id -> steps */
  const up = (c, n = 3) => { const m = new Map(), go = (id, k) => { if (k > n) return; for (const p of par(id)) if (p && !(m.get(p) <= k)) { m.set(p, k); go(p, k + 1); } }; go(c.id, 1); return m; };
  const build = () => {
    const all = S().cats, live = new Map(all.map(c => [c.id, c])), U = new Map(), find = i => { let r = i; while (U.has(r) && U.get(r) !== r) r = U.get(r); return r; }, join = (a, b) => { const x = find(a), y = find(b); if (x !== y) U.set(Math.max(x, y), Math.min(x, y)); }, anc = new Map(all.map(c => [c.id, up(c)]));
    for (const c of all) for (const [p, k] of anc.get(c.id)) if (live.has(p) ? k < 4 : k < 2 || k < 3 && all.some(o => o !== c && (anc.get(o.id).get(p) || 9) < 3)) join(c.id, p);
    const G0 = new Map(); for (const c of all) { const r = find(c.id); G0.has(r) ? G0.get(r).push(c) : G0.set(r, [c]); }
    /* a very big clan falls into the lines of its mothers; a father stays with the ones he was born with, or with his kittens */
    const out = []; for (const l of G0.values()) {
      if (l.length <= BIG) { out.push(l); continue; } const line = new Map(), top = id => { let r = id, n = 0; for (;;) { const m = par(r)[0]; if (!m || n++ > 6 || !live.has(m) && !S().ped[m]) return r; r = m; } }; for (const c of l) line.set(c, top(c.id)); const size = k => l.filter(c => line.get(c) === k).length;
      for (const c of l) if (size(line.get(c)) < 2) { const n = {}; for (const k of l) if (k.dad === c.id || k.mom === c.id) n[line.get(k)] = (n[line.get(k)] || 0) + 1; const b = Object.keys(n).sort((a, b) => n[b] - n[a])[0], d = live.get(c.dad); if (b) line.set(c, +b); else if (d) line.set(c, line.get(d)); } const m = new Map(); for (const c of l) { const k = line.get(c); m.has(k) ? m.get(k).push(c) : m.set(k, [c]); } out.push(...m.values());
    }
    L = []; M = new Map(); const used = new Set(), alone = []; for (const l of out) { if (l.length < 2) { alone.push(...l); continue; } L.push({ m: l.sort((a, b) => a.id - b.id) }); } L.sort((a, b) => a.m[0].id - b.m[0].id);
    for (const f of L) { const n = {}; for (const c of f.m) if (c.fc != null) n[c.fc] = (n[c.fc] || 0) + 1; const b = Object.keys(n).sort((a, b) => n[b] - n[a] || a - b).find(k => !used.has(+k)); f.c = b == null ? -1 : +b; if (b != null) used.add(+b); }
    for (const f of L) { if (f.c < 0) { let k = 0; while (used.has(k) && k < COL.length - 1) k++; if (used.has(k)) k = f.m[0].id % COL.length; f.c = k; used.add(k); } for (const c of f.m) c.fc = f.c; f.col = COL[f.c % COL.length]; f.sign = SIGN[f.c % SIGN.length]; f.tint = tint(f.col); f.id = f.m[0].id; }
    for (const f of L) {
      const ids = new Set(f.m.map(c => c.id)), g = new Map(f.m.map(c => [c, 0])); for (let k = 0; k < 6; k++) for (const c of f.m) { let n = g.get(c); for (const [p, s] of anc.get(c.id)) if (ids.has(p)) n = Math.max(n, g.get(live.get(p)) + s); /* who has kittens together stands side by side */ for (const o of f.m) if (o.mom === c.id && ids.has(o.dad)) n = Math.max(n, g.get(live.get(o.dad))); else if (o.dad === c.id && ids.has(o.mom)) n = Math.max(n, g.get(live.get(o.mom))); g.set(c, Math.min(n, 5)); }
      const kids = c => f.m.filter(o => o.mom === c.id || o.dad === c.id), rows = []; for (const c of f.m) (rows[g.get(c)] = rows[g.get(c)] || []).push(c); f.gen = g; f.rows = rows.filter(Boolean);
      const role = new Map(); for (const c of f.m) { const k = kids(c), gk = f.m.filter(o => [...anc.get(o.id)].some(([p, s]) => p === c.id && s > 1)), y = G.age(c) < 6, m = c.sex === 'm', up1 = ids.has(c.mom) || ids.has(c.dad); role.set(c, gk.length ? m ? 'gpa' : 'gma' : k.length ? m ? 'dad' : 'mum' : y ? 'kit' : up1 || [...anc.get(c.id).keys()].some(p => ids.has(p)) ? m ? 'son' : 'dau' : m ? 'bro' : 'sis'); } f.role = role; f.kids = kids;
      const head = f.m.filter(c => c.sex === 'f' && kids(c).length)[0] || f.m.find(c => kids(c).length) || f.m[0]; f.head = head; for (const c of f.m) M.set(c.id, f);
    }
    X.alone = alone;
  };
  const fresh = () => { const s = S(), k = s.cats.length + '|' + s.cats.reduce((a, c) => a + c.id * 7 + (G.age(c) < 6 ? 1 : 0), 0), t = performance.now(); if (k !== key || t - at > 20000) { key = k; at = t; build(); } };
  X.list = () => { fresh(); return L; }; X.of = c => { fresh(); return M.get(c.id) || null; }; X.role = c => { const f = X.of(c); return f ? f.role.get(c) : ''; }; X.singles = () => { fresh(); return X.alone; }; X.again = () => { key = ''; };
  X.WORD = { gma: 'Gran', gpa: 'Grandpa', mum: 'Mum', dad: 'Dad', kit: 'Kitten', son: 'Son', dau: 'Daughter', bro: 'Brother', sis: 'Sister' }; const RANK = { gpa: 0, gma: 1, dad: 2, mum: 3, bro: 4, sis: 4, son: 5, dau: 5, kit: 6 };
  X.rank = c => RANK[X.role(c)] ?? 7; X.sort = l => l.slice().sort((a, b) => X.rank(a) - X.rank(b) || a.id - b.id);
  /* the cats of a list, family by family; the ones without relatives come last */
  X.group = l => { const m = new Map(), no = []; for (const c of l) { const f = X.of(c); if (!f) no.push(c); else m.has(f) ? m.get(f).push(c) : m.set(f, [c]); } const o = [...m].sort((a, b) => a[0].c - b[0].c).map(([f, q]) => [f, X.sort(q)]); if (no.length) o.push([null, no]); return o; };
  X.name = f => `${f.head.name}’s family`; const names = l => l.length > 3 ? `${l.slice(0, 2).map(c => c.name).join(', ')} and ${l.length - 2} more` : l.length > 1 ? `${l.slice(0, -1).map(c => c.name).join(', ')} and ${l.at(-1).name}` : l[0].name;
  /* "Mum of Nala and Simba" */
  X.words = c => { const f = X.of(c); if (!f) return ''; const r = f.role.get(c), k = f.kids(c); if (k.length) return c.sex === 'm' ? `Dad of ${names(k)}` : `Mum of ${names(k)}`; const m = G.cat(c.mom), d = G.cat(c.dad), p = [m, d].filter(Boolean); if (p.length) return `Child of ${names(p)}`; if (r === 'gma') return 'Gran of the family'; if (r === 'gpa') return 'Grandpa of the family'; const q = f.m.filter(o => o !== c && (o.mom && o.mom === c.mom || o.dad && o.dad === c.dad)); return q.length ? c.sex === 'm' ? `Brother of ${names(q)}` : `Sister of ${names(q)}` : 'Belongs to the family'; };
}
