/* Friends without a server: a present, a tom for a date or a thank-you travels inside a link. Everything that comes in is checked piece by piece. */
{
  const { clamp } = G.util, S = () => G.S(), F = () => G.lf(), L = G.life, AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const AL = { B: ['B', 'b', 'bl'], O: ['O', 'o', 'Y'], D: ['D', 'd'], A: ['A', 'a'], T: ['Ta', 'Ro', 'Sp', 'Mc', 'mc'], C: ['C', 'cb', 'cs'], S: ['S', 's'], W: ['W', 'w'], I: ['I', 'i'], L: ['Lh', 'l'], H: ['H', 'h'], F: ['F', 'f'], M: ['M', 'm'], K: ['K', 'k', 'N'], R: ['R', 'r', 'Se'], U: ['U', 'u'], X: ['x', 'gx', 'sk', 'fr', 'em', 'au'] };
  const PK = ['size', 'cob', 'face', 'ear', 'earw', 'tail', 'fluff', 'eye', 'eyes', 'con', 'warm', 'wh', 'leg', 'stripe'];
  G.PALM = { g: ['It has practised its hello all day.', 'It eats everything. Really everything.', 'It chose the box itself. I only closed the lid.', 'Please tell it that it was not my idea.', 'It is small, but it has plans.', 'I will miss it. Do not tell it that.'], s: ['He has washed behind his ears.', 'He is a gentleman. Mostly.', 'He practises looking mysterious.', 'He has been told to be charming.'], y: ['It has arrived, and it already has a favourite chair.', 'Everybody here is in love.', 'It says hello. It says hello to everything.', 'Thank you. The house is louder and better now.'], k: ['They have his ears.', 'They are loud, like their father.', 'You would be proud of him. He is.', 'One of them looks at me exactly like he did.'] };
  const clean = (t, n = 18) => String(t ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff<>]/g, '').replace(/\s+/g, ' ').replace(/^[_ ]+/, '').slice(0, n).trim(); G.cleanName = clean;
  /* text to web-safe letters and back, with a check number at the end so that a cut link is noticed */
  const enc = t => { const b = new TextEncoder().encode(t); let o = ''; for (let i = 0; i < b.length; i += 3) { const n = b[i] << 16 | (b[i + 1] || 0) << 8 | (b[i + 2] || 0); o += AZ[n >> 18] + AZ[n >> 12 & 63] + (i + 1 < b.length ? AZ[n >> 6 & 63] : '') + (i + 2 < b.length ? AZ[n & 63] : ''); } return o; };
  const dec = s => { const v = [...s].map(c => AZ.indexOf(c)); if (v.includes(-1)) throw 0; const o = []; for (let i = 0; i < v.length; i += 4) { const n = v[i] << 18 | (v[i + 1] || 0) << 12 | (v[i + 2] || 0) << 6 | (v[i + 3] || 0); o.push(n >> 16 & 255); if (i + 2 < v.length) o.push(n >> 8 & 255); if (i + 3 < v.length) o.push(n & 255); } return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(o)); };
  const sum = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return AZ[h % 62] + AZ[(h >>> 8) % 62] + AZ[(h >>> 17) % 62]; };
  const packCat = c => [c.name, c.sex, c.breed, G.LOCI.map(l => c.g[l].join('.')).join('-'), PK.map(k => String(Math.round(clamp(c.p[k] ?? .5) * 99)).padStart(2, '0')).join(''), Math.round(clamp(c.q) * 100), (c.seed || []).map(x => Math.round(x * 10) / 10), c.odd ? 1 : 0, c.traits, c.breed === 'mix' ? Object.entries(c.comp).map(([k, v]) => [k, Math.round(v * 100)]) : 0, Math.round(clamp(c.w || 1, .7, 1.6) * 100), Math.round(clamp(G.age(c), 1, 60) * 10)];
  const num = (v, a, b) => { if (typeof v !== 'number' || !isFinite(v)) throw 0; return clamp(v, a, b); };
  const openCat = a => {
    if (!Array.isArray(a) || a.length < 11) throw 0; const [n, sx, br, ge, po, q, sd, od, tr, co, w, ag = 46] = a, name = clean(n); if (!name || !['f', 'm'].includes(sx) || br !== 'mix' && !G.B[br]) throw 0;
    const g = {}, gs = String(ge).split('-'); if (gs.length !== G.LOCI.length) throw 0; G.LOCI.forEach((l, i) => { const x = gs[i].split('.'); if (x.length !== 2 || !x.every(y => AL[l].includes(y))) throw 0; if (l === 'O' && (x[1] === 'Y') !== (sx === 'm') || l === 'O' && x[0] === 'Y') throw 0; g[l] = x; });
    if (!/^\d{28}$/.test(po)) throw 0; const p = {}; PK.forEach((k, i) => { p[k] = +po.slice(i * 2, i * 2 + 2) / 99; }); if (!Array.isArray(sd) || sd.length !== 3) throw 0; if (!Array.isArray(tr) || !tr.length || tr.length > 3 || !tr.every(t => typeof t === 'string' && Object.hasOwn(G.TRAITS, t))) throw 0;
    const comp = {}; if (br === 'mix') { if (!Array.isArray(co) || !co.length || co.length > 12) throw 0; for (const [k, v] of co) { if (!Object.hasOwn(G.B, k)) throw 0; comp[k] = num(v, 0, 100) / 100; } } else comp[br] = 1;
    return { name, sex: sx, breed: br, comp, g, p, q: num(q, 0, 97) / 100, seed: sd.map(x => num(x, 0, 100)), odd: !!od, traits: [...tr], w: num(w, 70, 160) / 100, age: num(ag, 40, 600) / 10 };
  };
  /* t: g a present, s a tom for one date, y thank you, k kittens were born */
  G.palPack = o => { const t = JSON.stringify([1, o.t, o.i, clean(o.n), o.m | 0, o.c ? packCat(o.c) : 0, o.x || 0]), s = enc(t); return 'K1' + s + sum(s); };
  G.palOpen = text => {
    const m = String(text || '').match(/K1([A-Za-z0-9_-]{24,2400})/); if (!m) return null; const s = m[1].slice(0, -3); if (sum(s) !== m[1].slice(-3)) return { err: 'cut' };
    try { const a = JSON.parse(dec(s)); if (!Array.isArray(a) || a[0] !== 1) return { err: 'new' }; const [, t, i, n, mi, c, x] = a; if (!['g', 's', 'y', 'k'].includes(t) || !/^[A-Za-z0-9]{6,16}$/.test(i)) return { err: 'bad' }; const o = { t, i, n: clean(n) || 'A friend', m: clamp(mi | 0, 0, G.PALM[t].length - 1) }; if (t === 'g' || t === 's') { o.c = openCat(c); if (t === 's' && o.c.sex !== 'm') throw 0; } else { if (!Array.isArray(x)) throw 0; o.x = x.slice(0, 9).map(y => clean(y)).filter(Boolean); } return o; } catch (e) { return { err: 'bad' }; }
  };
  G.palLink = code => { const u = G.homeUrl ? G.homeUrl() : ''; return u ? `${u}#k=${code}` : code; };

  /* ---------- state ---------- */
  const st = G.pals = () => { const f = F(); return f.pal || (f.pal = { me: '', id: Array.from({ length: 4 }, () => AZ[Math.floor(Math.random() * 62)]).join(''), n: 0, got: {}, box: [], sent: [], fr: {}, wait: {}, owe: [] }); };
  const fr = n => { const p = st(); return Object.hasOwn(p.fr, n) ? p.fr[n] : (p.fr[n] = { i: 0, o: 0, k: 0, d: L.dayNo() }); }, open = () => { if (!G.isOpen('pals')) { F().open.pals = 1; G.emit('opened', 'pals'); } };
  G.palErr = c => c.sex === 'x' ? '' : c.away ? G.awayText(c) : c.fav ? `${c.name} is one of your favourites.` : c.moon ? 'She belongs to the lane.' : G.canSell(c); G.palTomErr = c => c.sex !== 'm' ? 'Only toms' : c.moon ? 'Not this one' : G.age(c) < G.BREED_AGE ? 'Too young' : c.neut ? 'Neutered' : '';
  /* make a parcel; nothing leaves the house before the link has really been passed on */
  G.palMake = (t, c, m, x) => { const p = st(), i = p.id + Math.floor(36 ** 5 + Math.random() * 35 * 36 ** 5).toString(36), o = { t, i, n: p.me || 'A friend', m, c, x }; return { i, t, code: G.palPack(o), n: c ? c.name : '', d: L.dayNo(), cat: c && c.id }; };
  G.palSent = e => { const p = st(); if (p.sent.some(x => x.i === e.i)) return false; p.sent.unshift({ i: e.i, t: e.t, code: e.code, n: e.n, d: e.d }); p.sent = p.sent.slice(0, 12); if (e.t === 'g') { const c = G.cat(e.cat); if (c) { G.removeCat(c); } G.paws(8); G.addXp(20 + S().lvl * 4, 'Friends'); } if (e.t === 's') G.paws(4); G.emit('palsent', e); return true; };
  /* something came in: returns what happened */
  G.palIn = text => {
    const o = G.palOpen(text); if (!o) return { err: 'none' }; if (o.err) return o; const p = st(); if (o.i.startsWith(p.id) && 'gs'.includes(o.t)) return { err: 'own' }; if (o.t === 'y' || o.t === 'k') { const s = p.sent.find(x => x.i === o.i); if (!s) return { err: 'who' }; if (s[o.t]) return { err: 'twice' }; s[o.t] = 1; s.to = o.n; const f = fr(o.n); f.o++; f.d = L.dayNo(); if (o.t === 'k') f.k += o.x.length; open(); G.paws(12); const g = [['paws', 12]]; if (o.t === 'k') { S().bag.dust = (S().bag.dust || 0) + 1; g.push(['dust', 1]); } G.addXp(20 + S().lvl * 4, 'Friends'); G.emit('pal'); return { ok: 1, o, s, g }; }
    if (p.got[o.i] || p.box.some(x => x.i === o.i)) return { err: 'twice' }; if (p.box.length >= 8) return { err: 'many' }; p.box.push(o); open(); G.emit('pal'); return { ok: 1, o };
  };
  const real = (c, age) => { const n = G.founder('dsh', c.sex, S().day, age); Object.assign(n, { name: c.name, breed: c.breed, comp: { ...c.comp }, g: structuredClone(c.g), p: { ...c.p }, q: c.q, seed: [...c.seed], odd: c.odd, traits: [...c.traits], w: c.w, dna: 1 }); delete n._look; n.born = G.bornAt(S().day, age); return n; }; G.palCat = real;
  G.palTake = i => {
    const p = st(), o = p.box.find(x => x.i === i); if (!o) return null; if (o.t === 'g') { if (G.used() >= G.cap()) return { err: 'full' }; const c = real(o.c, o.c.age); c.from = o.n; p.got[i] = L.dayNo(); p.box = p.box.filter(x => x !== o); fr(o.n).i++; fr(o.n).d = L.dayNo(); p.owe.push({ i, n: o.n, t: 'y', c: c.name }); p.owe = p.owe.slice(-6); G.addCat(c, `A present from ${o.n}`); G.paws(5); G.emit('pal'); return { c, o }; }
    const c = real(o.c, Math.max(G.BREED_AGE + 1, Math.min(30, o.c.age))); p.got[i] = L.dayNo(); p.box = p.box.filter(x => x !== o); fr(o.n).i++; fr(o.n).d = L.dayNo(); S().studs.unshift({ cat: c, fee: 0, from: o.n, i }); G.emit('pal'); G.emit('market'); return { c, o, s: 1 };
  };
  G.on('date', ({ mom, stud }) => { const p = F() && F().pal; if (p) delete p.wait[mom.id]; const e = stud && S().studs.find(x => x.cat.id === stud.id && x.from); if (!e) return; S().studs = S().studs.filter(x => x !== e); st().wait[mom.id] = { i: e.i, n: e.from, c: stud.name }; lent = e; });
  /* it never came to the date: he can come again */
  let lent = null; G.on('dateoff', D => { const e = lent; if (!D.stud || !e || e.cat.id !== D.mc.id) return; lent = null; const p = F() && F().pal; if (p) delete p.wait[D.mom.id]; if (!S().studs.includes(e)) S().studs.unshift(e); });
  /* a tom from a friend comes once, so his date always works out */
  const c0 = G.conceive; G.conceive = (mom, sure) => { const p = F() && F().pal; return c0(mom, sure || !!(p && p.wait[mom.id])); };
  G.on('birth', ({ mom, kits }) => { const p = F() && F().pal, w = p && p.wait[mom.id]; if (!w) return; delete p.wait[mom.id]; p.owe.push({ i: w.i, n: w.n, t: 'k', c: w.c, x: (kits || []).map(k => k.name) }); p.owe = p.owe.slice(-6); fr(w.n).k += (kits || []).length; G.emit('palkits', w); });
  G.palThank = (e, m) => { const p = st(); return { ...G.palMake(e.t, null, m, e.t === 'k' ? e.x : [e.c]), i: e.i, code: G.palPack({ t: e.t, i: e.i, n: p.me || 'A friend', m, x: e.t === 'k' ? e.x : [e.c] }) }; }; G.palThanked = e => { const p = st(); p.owe = p.owe.filter(x => !(x.i === e.i && x.t === e.t)); G.paws(3); G.emit('pal'); };
}
