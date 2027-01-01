/* The coat book: every marking a cat can wear, how rare it is, and who showed it to you first. */
{
  const UI = G.ui, P = UI.P, A = UI.A, { $, pic, bar, head, esc, tabs, queue } = UI.h, C = G.coats, ic = G.ic, S = () => G.S(), snd = k => G.emit('sound', k);
  G.CLS = [{ n: 'Common', c: '#8a94a6' }, { n: 'Uncommon', c: '#3fa66b' }, { n: 'Rare', c: '#2f8fd8' }, { n: 'Very rare', c: '#9a5fe0' }, { n: 'Legendary', c: '#ee8a1d' }];
  const a = ['a', 'a'], mc = ['mc', 'mc'], S1 = ['S', 's'], S2 = ['S', 'S'], d = ['d', 'd'], cs = ['cs', 'cs'], To = ['O', 'o'];
  /* how a mark travels: h hidden gene from both parents, o one parent is enough, p kittens often take after a parent, l luck, x the X chromosome */
  const HOW = { h: 'A hidden gene. It only shows when mother and father both pass it on.', o: 'One parent with it is enough: about half of the kittens get it.', p: 'Partly inherited: kittens often take after one parent, but not always.', l: 'Pure luck. Nobody can breed it on purpose.', x: 'Needs one ginger and one dark gene, so it is nearly always a girl.' };
  const M = G.MARKS = {
    mack: { n: 'Tiger stripes', d: 'Narrow stripes from the back down to the belly.', k: 's', h: 'p', g: { T: ['Mc', 'mc'] }, m: { br: .1 } },
    brok: { n: 'Broken stripes', d: 'Tiger stripes that fell apart into dashes.', k: 's', h: 'p', g: { T: ['Mc', 'mc'], O: ['O', 'O'] }, m: { br: .95 } },
    bull: { n: 'Bullseye', d: 'Round rings on both sides, like a target.', k: 's', h: 'h', g: { T: mc }, m: { sw: .2 } },
    dbul: { n: 'Double bullseye', d: 'Two targets on each side, one behind the other.', k: 's', h: 'h', g: { T: mc, O: ['O', 'O'] }, m: { sw: .5 } },
    spir: { n: 'Snail shell', d: 'The round stripe never closes. It winds further and further in.', k: 's', h: 'h', g: { T: mc, I: ['I', 'i'] }, m: { sw: .7 } },
    marb: { n: 'Marble', d: 'Wide stripes that flow along the side like cream in coffee.', k: 's', h: 'h', g: { T: mc, B: ['b', 'b'] }, m: { sw: .95 } },
    spot: { n: 'Spots', d: 'Small round spots all over.', k: 's', h: 'p', g: { T: ['Sp', 'mc'] }, m: { sz: .3 } },
    bigs: { n: 'Big spots', d: 'Few spots, but large ones.', k: 's', h: 'p', g: { T: ['Sp', 'mc'], I: ['I', 'i'] }, m: { sz: .95 } },
    donu: { n: 'Ring rosettes', d: 'Closed rings with a lighter middle, like small doughnuts.', k: 's', h: 'p', g: { T: ['Ro', 'Ro'] }, m: { ro: .2, sz: .6 } },
    paws: { n: 'Paw rosettes', d: 'Open rings that look like a trail of paw prints.', k: 's', h: 'p', g: { T: ['Ro', 'Ro'] }, m: { ro: .6, sz: .5 } },
    clou: { n: 'Clouds', d: 'Large soft patches with a dark edge, like a clouded leopard.', k: 's', h: 'p', g: { T: ['Ro', 'Ro'] }, m: { ro: .95, sz: .8 } },
    tick: { n: 'Ticking', d: 'No stripes on the body. Every single hair is banded instead.', k: 's', h: 'o', g: { T: ['Ta', 'Ta'] }, m: {} },
    ghos: { n: 'Ghost stripes', d: 'A plain cat with stripes you only see in the sun.', k: 's', h: 'p', g: { A: a, D: d }, m: { gh: 1, sw: .2 }, G: { T: mc } },
    lock: { n: 'Locket', d: 'One white spot on the chest, like a piece of jewellery.', k: 'w', h: 'p', g: { A: a, S: S1 }, m: { ws: .05, wa: .8 } },
    mitt: { n: 'Mittens', d: 'Four white paws, a white chin and a white bib.', k: 'w', h: 'p', g: { S: S1 }, m: { ws: .16 } },
    tuxe: { n: 'Tuxedo', d: 'White shirt, white paws, dark jacket. Always overdressed.', k: 'w', h: 'p', g: { A: a, S: S1 }, m: { ws: .35, wa: .6 } },
    bico: { n: 'Two-tone', d: 'White below and coloured above, with a white blaze between the eyes.', k: 'w', h: 'p', g: { S: S1, O: ['O', 'O'] }, m: { ws: .6 } },
    mask: { n: 'Mask and mantle', d: 'A coloured mask around the eyes and a cloak over the back.', k: 'w', h: 'p', g: { A: a, S: S1, D: d }, m: { ws: .85 } },
    half: { n: 'Half face', d: 'One half of the head is coloured, the other half is white.', k: 'w', h: 'p', g: { A: a, S: S1, B: ['b', 'b'] }, m: { ws: .99, as: .85 } },
    caps: { n: 'Cap and saddle', d: 'White, with a cap on the head and a saddle on the back.', k: 'w', h: 'p', g: { A: a, S: S2 }, m: { ws: .2 } },
    harl: { n: 'Harlequin', d: 'White with patches here and there, like a small cow.', k: 'w', h: 'p', g: { A: a, S: S2 }, m: { ws: .62, wa: .7 } },
    pira: { n: 'Eye patch', d: 'White all over, but with a patch over one eye. Arr.', k: 'w', h: 'p', g: { A: a, S: S2 }, m: { ws: .76, as: .9, wa: .6 } },
    vanp: { n: 'Painted tail', d: 'Snow white, except for two spots between the ears and the tail.', k: 'w', h: 'p', g: { S: S2, O: ['O', 'O'] }, m: { ws: .95 } },
    smud: { n: 'Smudge', d: 'A spot next to the nose, as if it had been in the jam.', k: 'w', h: 'p', g: { A: a, S: S1 }, m: { ws: .85, fx: .88, as: .8 } },
    mous: { n: 'Moustache', d: 'A dark moustache under the nose. Very distinguished.', k: 'w', h: 'p', g: { A: a, S: S1 }, m: { ws: .85, wa: .8, fx: .92 } },
    goat: { n: 'Goatee', d: 'A dark spot on the chin, like a small beard.', k: 'w', h: 'p', g: { A: a, S: S1 }, m: { ws: .85, wa: .8, fx: .99 } },
    odds: { n: 'Odd socks', d: 'One sock went missing, or only one was ever found.', k: 'w', h: 'l', g: { A: a, S: S1 }, m: { ws: .4, so: .02 } },
    tipt: { n: 'White tail tip', d: 'As if the tail had been dipped in paint.', k: 'w', h: 'p', g: { A: a, S: S1 }, m: { ws: .5, tt: 1 } },
    whit: { n: 'Snow white', d: 'White from nose to tail. It covers every other colour.', k: 'w', h: 'o', g: { W: ['W', 'w'] }, m: {} },
    blac: { n: 'Black', d: 'The colour most cats start from, with or without stripes.', k: 'c', h: 'o', g: { A: a }, m: { rf: .2 } },
    redd: { n: 'Ginger', d: 'From apricot jam to rust. About three in four are boys.', k: 'c', h: 'x', g: { O: ['O', 'O'] }, m: { dp: .7, rf: .8 } },
    blue: { n: 'Blue', d: 'Black, thinned to the grey of a rainy sky.', k: 'c', h: 'h', g: { A: a, D: d }, m: {} },
    choc: { n: 'Chocolate', d: 'A warm dark brown.', k: 'c', h: 'h', g: { A: a, B: ['b', 'b'] }, m: {} },
    crea: { n: 'Cream', d: 'Ginger with a lot of milk.', k: 'c', h: 'h', g: { O: ['O', 'O'], D: d }, m: {} },
    lila: { n: 'Lilac', d: 'Chocolate with a lot of milk. Two hidden genes at once.', k: 'c', h: 'h', g: { A: a, B: ['b', 'b'], D: d }, m: {} },
    cinn: { n: 'Cinnamon', d: 'A light reddish brown, like the spice.', k: 'c', h: 'h', g: { A: a, B: ['bl', 'bl'] }, m: {} },
    fawn: { n: 'Fawn', d: 'Pale as a young deer. The rarest of the plain colours.', k: 'c', h: 'h', g: { A: a, B: ['bl', 'bl'], D: d }, m: {} },
    silv: { n: 'Silver tabby', d: 'Dark markings on a ground of pure silver.', k: 'c', h: 'o', g: { T: mc, I: ['I', 'i'] }, m: { sw: .1 } },
    smok: { n: 'Smoke', d: 'Dark outside and white at the roots. You see it when it moves.', k: 'c', h: 'o', g: { A: a, I: ['I', 'i'] }, m: {} },
    cara: { n: 'Caramel', d: 'A greyish toffee, or a warm apricot on ginger cats.', k: 'c', h: 'o', g: { A: a, D: d }, m: {}, x: { dm: '01' } },
    gold: { n: 'Golden', d: 'Dark markings on a shining golden ground, with green eyes.', k: 'c', h: 'h', g: { T: mc }, m: { rf: .8 }, x: { wb: '11' } },
    shad: { n: 'Silver shell', d: 'White fur with dark tips, and eyes with a natural liner.', k: 'c', h: 'h', g: { I: ['I', 'i'] }, m: { dp: .8 }, x: { wb: '11' } },
    ambe: { n: 'Amber', d: 'A black cat that turned the colour of old honey. It comes from the north.', k: 'c', h: 'h', g: { A: a }, m: {}, x: { e: '11' } },
    char: { n: 'Charcoal', d: 'A dark cape along the back and a mask like Zorro.', k: 'c', h: 'o', g: { T: ['Ro', 'Ro'] }, m: { ro: .5, dp: .9 }, x: { ch: '01' } },
    roan: { n: 'Roan', d: 'White hairs all through the coat, as if it had snowed.', k: 'c', h: 'o', g: { A: a }, m: { dp: .7 }, x: { rn: '01' } },
    salm: { n: 'Salt liquorice', d: 'Black hair that turns white towards the tip. First seen in Finland.', k: 'c', h: 'h', g: { A: a }, m: {}, x: { ws: '11' } },
    cali: { n: 'Calico', d: 'Orange, black and white in clear patches.', k: 't', h: 'x', g: { A: a, O: To, S: S2 }, m: { ws: .4, ts: .7 } },
    torb: { n: 'Striped patches', d: 'Two colours, and both of them with stripes.', k: 't', h: 'x', g: { O: To, T: mc }, m: { ts: .9 } },
    tort: { n: 'Tortoiseshell', d: 'Orange and black, stirred but not mixed.', k: 't', h: 'x', g: { A: a, O: To }, m: { ts: .2 } },
    spli: { n: 'Split face', d: 'The border between the two colours runs right down the nose.', k: 't', h: 'l', g: { A: a, O: To }, m: { sp: .96, ts: .6 } },
    chim: { n: 'Chimera', d: 'Two kittens that became one before they were born. Each half kept its own coat.', k: 't', h: 'l', g: { A: a }, m: { sp: 1, ch: 1, tb: .2 } },
    sepi: { n: 'Sepia', d: 'Dark brown that gets a little darker towards the paws and ears.', k: 'p', h: 'h', g: { A: a, C: ['cb', 'cb'] }, m: {} },
    mink: { n: 'Mink', d: 'Halfway between sepia and colour points, with aqua eyes.', k: 'p', h: 'h', g: { A: a, C: ['cb', 'cs'] }, m: {} },
    poin: { n: 'Colour points', d: 'Born nearly white. Ears, face, paws and tail darken because they are cooler.', k: 'p', h: 'h', g: { A: a, C: cs }, m: {} },
    lynx: { n: 'Striped points', d: 'Colour points with tabby stripes in them.', k: 'p', h: 'h', g: { C: cs }, m: {} },
    tpoi: { n: 'Two-coloured points', d: 'Colour points in dark and orange at the same time.', k: 'p', h: 'h', g: { A: a, C: cs, O: To }, m: { ts: .8 } },
    oeye: { n: 'Odd eyes', d: 'One blue eye and one golden one.', k: 'p', h: 'l', g: { W: ['W', 'w'] }, m: {}, odd: 1 },
    feve: { n: 'Fever coat', d: 'Born with a veil of silver. It grows out before the kitten is grown up.', k: 'p', h: 'l', g: { A: a }, m: { fv: 0 }, kid: .3 },
  };
  const KIND = [['s', 'Stripes and spots'], ['w', 'White markings'], ['c', 'Colours'], ['t', 'Two coats in one'], ['p', 'Points, eyes and surprises']], ALL = Object.keys(M), of = k => ALL.filter(m => M[m].k === k), REC = ['wb', 'e', 'dm', 'ws', 'rn', 'ch'];
  C.ALL = ALL;
  /* a model cat for the picture */
  const DEMO = {}, kid = (c, id) => { if (M[id].kid) c.born = G.bornAt(S().day, G.BREED_AGE * M[id].kid); return c; }; C.demo = id => kid(DEMO[id] || (DEMO[id] = G.seeded('mark ' + id, () => {
    const q = M[id], n = G.nextId(), c = G.founder('dsh', 'f', 0, 24); G.setNextId(n); Object.assign(c.g, { B: ['B', 'B'], O: ['o', 'o'], D: ['D', 'D'], A: ['A', 'a'], T: ['Mc', 'mc'], C: ['C', 'C'], S: ['s', 's'], W: ['w', 'w'], I: ['i', 'i'], L: ['Lh', 'Lh'], X: ['x', 'x'] }, q.G || {}, q.g); c.p.con = .8; c.p.warm = .55; c.p.eye = .5; c.w = 1; c.odd = !!q.odd; c.id = 'mk' + id; c.vt = 'DCBAS'[C.cls(id)]; c.view = /^(half|pira|smud|mous|goat|spli|oeye|mask)$/.test(id) ? 'face' : /^(caps|harl|vanp|tipt|cali)$/.test(id) ? 'back' : q.k === 's' || /^(silv|gold|char|torb|tort|odds|mitt|bico|roan|salm)$/.test(id) ? 'side' : ''; c.name = M[id].n;
    const v = Object.assign({ ws: .5, wa: .5, as: .3, fx: .3, so: .6, tt: .3, sw: .2, rw: .45, br: .1, sz: .4, ro: .2, dp: .5, rf: .5, ts: .5, tb: .4, sp: .4, ch: .4, fv: .5, gh: .2, zz: .5 }, q.m); c.mk = C.M.map(([k]) => String(Math.round(v[k] * 99)).padStart(2, '0')).join(''); c.xg = REC.map(l => (q.x && q.x[l]) || '00').join(''); delete c._look; return c;
  })), id);

  /* ---------- who showed it first ---------- */
  const book = () => { const s = S(); return s.coat || (s.coat = {}); }, XP = [4, 9, 20, 55, 150], PAWS = [1, 1, 3, 6, 15];
  C.count = () => ALL.filter(m => book()[m]).length;
  let quiet = 0; C.hush = f => { quiet++; try { f(); } finally { quiet--; } };
  G.coatSee = c => {
    const b = book(), s = S(), nw = [...new Set(G.look(c).marks)].filter(m => M[m] && !b[m]); if (!nw.length) return; const shy = quiet || !s.started || s.lvl < 2 && !s.stats.born;
    for (const m of nw) { b[m] = { d: Math.floor(s.day), n: c.name, i: c.id }; if (!shy) { const k = C.cls(m); G.addXp(XP[k], 'Finds', c); if (G.paws && s.lf) G.paws(PAWS[k]); } }
    if (!shy) G.emit('coatnew', { c, l: nw });
    for (const [k] of KIND) { const l = of(k); if (nw.some(m => M[m].k === k) && l.every(m => b[m]) && !b['_' + k]) { b['_' + k] = 1; if (!shy) { G.paws(40); s.bag.dust = (s.bag.dust || 0) + 1; G.emit('coatset', { k }); } } }
  };

  /* ---------- small labels ---------- */
  const lab = (m, o = '') => `<span class="mkc k${C.cls(m)} ${o}"><i></i>${M[m].n}</span>`;
  /* the most special marks of a cat, rarest first; plain colours and tiger stripes are not worth a label */
  UI.marks = (c, n = 3, lo = 1, fresh) => { const l = C.best(c).filter(m => M[m] && (C.cls(m) >= lo && !(C.STD[c.breed] || '').includes(m) || fresh && fresh.includes(m))); if (fresh) l.sort((x, y) => fresh.includes(y) - fresh.includes(x)); return l.length ? `<span class="mks">${l.slice(0, n).map(m => lab(m, fresh && fresh.includes(m) ? 'nw' : '')).join('')}${l.length > n ? `<span class="mkc">+${l.length - n}</span>` : ''}</span>` : ''; };
  UI.marksBox = c => { const l = C.best(c).filter(m => M[m]); return `<h3 class="sec">Coat</h3><div class="box mkl">${l.map(m => `<button data-a="mark:${m}">${lab(m)}<span class="sz mut">${G.CLS[C.cls(m)].n}, ${oneIn(m)}</span></button>`).join('')}</div>`; };
  const oneIn = m => `about 1 in ${G.money(C.ODDS[m] || 2)}`;
  UI.markOdds = l => l.filter(([m, v]) => M[m] && M[m].k !== 'c' && M[m].k !== 'pt' && m !== 'mack' && v >= .02).slice(0, 6).map(([m, v]) => [M[m].n, v]);
  const GN = { wb: 'Golden band', e: 'Amber', dm: 'Caramel', ws: 'Salt liquorice', rn: 'Roan', ch: 'Charcoal' }, HID = { wb: 1, e: 1, ws: 1 };
  UI.geneRows = c => { const x = C.genes(c); return REC.map((l, i) => { const n = +x[i * 2] + +x[i * 2 + 1]; return n ? `<span>${GN[l]}</span><span class="mut">${n === 2 ? 'yes' : HID[l] ? 'carrier' : 'yes'}</span><i>${n === 2 ? '2 of 2' : '1 of 2'}</i>` : ''; }).join(''); };

  /* ---------- the book ---------- */
  const dex = P.dex; P.dex = () => {
    if (UI.tab.dex !== 'coats') return dex(); const b = book(); let h = head('Album', `<span class="sz mut">${C.count()} of ${ALL.length}</span>`) + UI.dexTabs();
    h += `<p class="mut sz" style="margin-bottom:4px">No two coats are the same. These are the marks to look out for, on the market, in your litters and on every cat that moves in.</p>`;
    for (const [k, n] of KIND) { const l = of(k).sort((x, y) => (C.ODDS[x] || 0) - (C.ODDS[y] || 0)), g = l.filter(m => b[m]).length; h += `<div class="row sb"><h3 class="sec">${n}</h3><span class="sz mut">${g === l.length ? `<b class="good">Complete</b>` : `${g} of ${l.length}`}</span></div>${bar(100 * g / l.length)}<div class="g3" style="margin-top:9px">${l.map(m => `<button class="dex ${b[m] ? '' : 'no'}" data-k="mk${m}" data-a="mark:${m}">${b[m] ? pic(C.demo(m)) : `<span class="av">${ic('paw', 'l')}</span>`}<b>${b[m] ? M[m].n : '???'}</b><span class="sz mkr k${C.cls(m)}">1 in ${G.money(C.ODDS[m] || 2)}</span></button>`).join('')}</div>`; }
    return h + `<p class="mut sz" style="margin-top:12px">Every new mark brings experience and paw prints. A complete page brings 40 paw prints and star dust.</p>`;
  };
  A.mark = id => { const m = M[id], e = book()[id]; if (!m) return; UI.modal(`<div class="mkp">${e ? pic(C.demo(id), 'big2') : `<span class="av">${ic('paw', 'l')}</span>`}</div><h2>${e ? m.n : 'Not seen yet'}</h2><p>${m.d}</p><p style="margin:8px 0"><span class="mkc k${C.cls(id)}"><i></i>${G.CLS[C.cls(id)].n}</span> <span class="sz mut">${oneIn(id)} cats</span></p><p class="sz mut">${HOW[m.h]}</p>${e && e.n ? `<p class="sz" style="margin-top:8px">First seen on <b>${esc(e.n)}</b>, ${G.dateOf(e.d).split(',')[0]}</p>` : ''}<div class="act"><button class="b" data-a="shut">Good</button></div>`, 'n'); };

  /* ---------- the good news ---------- */
  /* a newborn keeps its secret until its basket has been opened */
  const kept = {}; UI.fresh = c => kept[c.id] || [];
  const tell = (c, l) => { const top = l.slice().sort((x, y) => (C.ODDS[y] || 0) - (C.ODDS[x] || 0)), k = C.cls(top[0]); UI.banner({ c, t: `New in the coat book: ${M[top[0]].n}`, s: top.length > 1 ? `And ${top.slice(1, 3).map(m => M[m].n).join(', ')}. ${C.count()} of ${ALL.length} found.` : `${C.count()} of ${ALL.length} found.`, k: k > 2 ? 'gold' : '', snd: k > 1 ? 'rare' : 'friend', d: k > 2 ? 6 : 4, go: () => { UI.tab.dex = 'coats'; UI.open('dex'); } }); };
  G.on('coatnew', ({ c, l }) => { if (c.mom && G.age(c) < .2) kept[c.id] = l; else if (UI.live) tell(c, l); });
  G.on('coatset', ({ k }) => UI.banner({ i: 'star', k: 'gold', t: `${KIND.find(x => x[0] === k)[1]}: page complete`, s: 'All of them. 40 paw prints and star dust for you.', snd: 'win', d: 7 }));
  const end = A.endreveal; A.endreveal = () => { const r = UI.rv; end(); if (!r) return; const l = r.kits.filter(k => kept[k.id]), all = l.flatMap(k => kept[k.id]); for (const k of l) delete kept[k.id]; if (all.length) tell(l.sort((x, y) => (C.ODDS[C.best(y)[0]] || 0) - (C.ODDS[C.best(x)[0]] || 0))[0], [...new Set(all)]); };
}
