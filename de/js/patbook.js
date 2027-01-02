/* The pattern book: tiger to barcode. Which ones somebody has seen, in which colours, and how to get the rest. */
{
  const UI = G.ui, P = UI.P, A = UI.A, { pic, bar, head, esc } = UI.h, C = G.coats, ic = G.ic, S = () => G.S(), L = G.PATS, M = G.MARKS, pct = v => v < .01 ? '&lt;1%' : Math.round(v * 100) + '%';
  const CH = [['big', 'Große Katzen', 'Aus Steppe, Dschungel und Savanne direkt auf dein Sofa.'], ['wood', 'Waldgesichter', 'Sie sehen aus, als kämen sie gerade aus dem Wald.'], ['farm', 'Hufe und Punkte', 'Niemand hat ihnen gesagt, dass sie Katzen sind.'], ['luck', 'Glückszeichen', 'Reines Glück. Sie kommen, wann sie wollen.']];
  const HOW = { 1: 'Ab und zu', 2: 'Zucht', 3: 'Zucht, selten', 0: 'Pures Glück' }, VIEW = { rac: 'face', rpa: 'face', pan: 'face', bad: 'face', gla: 'face', brw: 'face', hai: 'face', fox: '', lio: '', sta: '', bow: '', but: 'back', sku: 'back', man: '' };
  const ODD = { 1: /*t1*/140, 2: /*t2*/520, 3: /*t3*/1900, 0: /*t0*/900 }; for (const p of L) { C.ODDS['p_' + p.id] = ODD[p.t]; M['p_' + p.id] = { n: p.n, d: p.d, k: 'pt', h: p.t ? 'o' : 'l' }; }
  /* ---------- model cats ---------- */
  const DEMO = {}; C.patDemo = (id, j = 0) => DEMO[id + j] || (DEMO[id + j] = G.seeded('pat ' + id, () => { const n = G.nextId(), c = G.founder('dsh', 'm', 0, 24), p = C.PID(id); G.setNextId(n); c.g.X = ['x', 'x']; c.w = 1; c.odd = false; c.q = .7; c.p.eye = id === 'sno' ? .8 : id === 'pan' || id === 'gla' ? .12 : .36; c.id = 'pt' + id + j; c.view = VIEW[id] ?? 'side'; c.vt = { 1: 'C', 2: 'B', 3: 'A', 0: 'S' }[p.t]; c.name = p.n; return C.putPat(c, id, null, j); }));
  { const o = C.demo; C.demo = m => m.startsWith('p_') ? C.patDemo(m.slice(2)) : o(m); }

  /* ---------- who showed it first ---------- */
  const book = () => { const s = S(); return s.coat || (s.coat = {}); }, has = id => !!book()['p_' + id], bits = id => book()['q_' + id] | 0, four = id => [0, 1, 2, 3].filter(j => bits(id) >> j & 1).length; C.patHas = has; C.patCount = () => L.filter(p => has(p.id)).length; C.patTints = () => L.reduce((a, p) => a + four(p.id), 0);
  const XP = { 1: 20, 2: 45, 3: 110, 0: 45 }, PAW = { 1: 3, 2: 6, 3: 15, 0: 6 }, old = G.coatSee, kept = {};
  G.coatSee = c => {
    const q = G.look(c).pt; if (!q) return old(c); const b = book(), s = S(), p = L[q.i], k = 'p_' + p.id, was = b[k], bit = 1 << q.j, tint = !(bits(p.id) & bit), shy = !s.started;
    if (!was) { b[k] = { d: Math.floor(s.day), n: c.name, i: c.id }; } if (tint) b['q_' + p.id] = bits(p.id) | bit; old(c); if (shy || was && !tint) return;
    if (!was) { G.addXp(XP[p.t], 'Finds', c); if (G.paws && s.lf) G.paws(PAW[p.t]); } else { G.addXp(7, 'Finds', c); if (G.paws && s.lf) G.paws(2); }
    const all = four(p.id) === 4 && !b['f_' + p.id]; if (all) { b['f_' + p.id] = 1; if (G.paws) G.paws(12); } const e = { c, p, j: q.j, first: !was, all }; if (c.mom && G.age(c) < .2) kept[c.id] = e; else if (UI.live) tell(e);
    const ch = L.filter(x => x.k === p.k); if (!was && ch.every(x => has(x.id)) && !b['_p' + p.k]) { b['_p' + p.k] = 1; if (G.paws) G.paws(60); s.bag.dust = (s.bag.dust || 0) + 2; UI.banner({ i: 'star', k: 'gold', t: `${CH.find(x => x[0] === p.k)[1]}: alle gefunden`, s: 'Die ganze Seite. 60 Pfötchen und Sternenstaub für dich.', snd: 'win', d: 7 }); }
  };
  const go = () => { UI.tab.dex = 'pats'; UI.open('dex'); }, tell = e => UI.banner({ c: e.c, t: e.first ? `Neues Muster: ${e.p.n}` : `${e.p.n} in einer neuen Farbe`, s: e.all ? 'Alle vier Farben gefunden. 12 Pfötchen für dich.' : e.first ? `${C.patCount()} von ${L.length} gefunden.` : `${G.PATCN[e.p.c[e.j]]}. ${four(e.p.id)} von 4 Farben.`, k: e.first || e.all ? 'gold' : '', snd: e.first ? 'rare' : 'friend', d: e.first ? 6 : 4, go });
  { const f = UI.fresh; UI.fresh = c => kept[c.id] ? [...f(c), 'p_' + kept[c.id].p.id] : f(c); const end = A.endreveal; A.endreveal = () => { const r = UI.rv; end(); if (!r) return; for (const k of r.kits) if (kept[k.id]) { const e = kept[k.id]; delete kept[k.id]; tell(e); } }; }

  /* ---------- how to get one ---------- */
  const or = (a, b) => `${a} oder ${b}`, an = l => l.length > 1 ? or(l.slice(0, -1).join(', '), l[l.length - 1]) : l[0];
  const way = p => {
    if (!p.t) return '<p>Reines Glück. Jeder Wurf kann eins bringen, und auf die Kätzchen springt es selten über: etwa auf jedes achte.</p>';
    if (p.t === 1) { const b = p.b.filter(x => G.B[x] && G.B[x].lvl <= S().lvl + 12).map(x => G.B[x].name); return `<p>Taucht hin und wieder auf, in einem Wurf oder auf dem Markt.${b.length ? ` Häufiger bei reinrassigen: <b>${an(b)}</b>.` : ''}</p>`; }
    const [x, y] = p.r, kx = has(x), ky = has(y), N = id => { const q = C.PID(id), on = has(id), nm = on || known(q) > 1; return `<button class="ptp${on ? '' : ' sh21'}" data-a="pat:${id}">${nm ? pic(C.patDemo(id)) : `<span class="av">${ic('paw', 'l')}</span>`}<b>${nm ? q.n : '???'}</b></button>`; };
    return kx || ky ? `<p>${x === y ? 'Beide Eltern brauchen dieses Muster:' : 'Ein Elternteil braucht das erste Muster, das andere das zweite:'}</p><div class="ptr">${N(x)}<span>${ic('heartf')}</span>${N(y)}</div><p class="sz mut">${pct(C.patMix(p.id))} der Kätzchen. Jeder Wurf ohne eins erhöht die Chance.</p>` : '<p>Entsteht aus zwei anderen Mustern. Finde eins davon, dann steht hier, welche es sind.</p>';
  };
  /* what is known before it was ever seen: 2 a pale picture with its name, 1 only the pale picture (one of the two parents is known), 0 nothing. Something to wish for, and something to wonder about */
  const known = p => p.t === 1 ? 2 : p.r && (has(p.r[0]) || has(p.r[1])) ? 1 : 0;
  /* look out for one of them: it turns up more often, without any hurry */
  const wishBtn = p => p.t > 1 || !p.t && !has(p.id) ? '' : C.patWish() === p.id ? `<p class="sz"><b class="good">Du hältst danach Ausschau.</b> Es taucht etwa sechsmal so oft auf wie die anderen.</p><button class="b g sm" data-a="patwish:${p.id}">Nicht mehr suchen</button>` : `<button class="b t sm" data-a="patwish:${p.id}">${ic('find', 's')} Ausschau halten</button>`;
  A.patwish = id => { const s = S(); s.luck = s.luck || { m: 0, r: {} }; if (C.patWish() === id) delete s.luck.w; else s.luck.w = id; G.emit('sound', 'tap'); UI.dirty = true; A.pat(id); };
  const dot = (p, j) => `<i class="${bits(p.id) >> j & 1 ? 'on' : ''}" style="--a:#${C.palette(p.id, j)[0]};--b:#${C.palette(p.id, j)[1]}"></i>`;
  const dex = P.dex; P.dex = () => {
    if (UI.tab.dex !== 'pats') return dex(); const n = C.patCount(), t = C.patTints(); let h = head('Album', `<span class="sz mut">${n} von ${L.length}</span>`) + UI.dexTabs();
    h += `<p class="mut sz" style="margin-bottom:4px">Fell wie aus der Wildnis, und ein paar Muster, die nur das Glück malt. Ein Elternteil gibt sein Muster an jedes vierte Kätzchen weiter, zwei mit dem gleichen an jedes zweite. Jedes Muster hat vier Farben: ${t} von ${L.length * 4} gefunden.</p>`;
    for (const [k, nm, d] of CH) { const l = L.filter(p => p.k === k), g = l.filter(p => has(p.id)).length; h += `<div class="row sb"><h3 class="sec">${nm}</h3><span class="sz mut">${g === l.length ? '<b class="good">Komplett</b>' : `${g} von ${l.length}`}</span></div>${bar(100 * g / l.length)}<p class="sz mut" style="margin-top:5px">${d}</p><div class="g3" style="margin-top:7px">${l.map(p => { const on = has(p.id), kn = on ? 0 : known(p); return `<button class="dex ptc ${on ? '' : kn ? 'no sh21' : 'no'}" data-k="pt${p.id}" data-a="pat:${p.id}">${on ? pic(C.patDemo(p.id, [0, 1, 2, 3].find(j => bits(p.id) >> j & 1) || 0)) : kn ? pic(C.patDemo(p.id)) : `<span class="av">${ic('paw', 'l')}</span>`}<b>${on || kn > 1 ? p.n : '???'}</b><span class="sz mkr k${C.cls('p_' + p.id)}">${C.patWish() === p.id ? 'Gesucht' : HOW[p.t]}</span><span class="ptd">${[0, 1, 2, 3].map(j => dot(p, j)).join('')}</span></button>`; }).join('')}</div>`; }
    return h + '<p class="mut sz" style="margin-top:12px">Jedes neue Muster und jede neue Farbe bringt Erfahrung und Pfötchen. Eine volle Seite bringt 60 Pfötchen und Sternenstaub.</p>';
  };
  /* the same lion four times: what a mane does in a lion's life */
  const AGES = [4.8, 7, 11, 24], GROW = {}, grow9 = j => { const d = C.patDemo('lio', j); return `<h3 class="sec">So wächst eine Mähne</h3><div class="fam9 mn9">${AGES.map((a, i) => { const c = GROW[j + 'a' + i] || (GROW[j + 'a' + i] = { ...d, mk: d.mk, id: d.id + 'm' + i }); c.born = G.bornAt(S().day, a); return `<figure>${pic(c)}<figcaption>${G.mane.NAME[i + 1]}</figcaption></figure>`; }).join('')}</div><p class="sz mut">Am Anfang langsam, am schnellsten, während der junge Löwe erwachsen wird, und die letzten Lücken an den Schultern schließen sich erst viel später. Löwinnen haben keine Mähne.</p>`; };
  A.pat = id => { const p = C.PID(id); if (!p) return; const on = has(id), kn = on ? 0 : known(p), e = book()['p_' + id], here = S().cats.filter(c => { const q = C.pat(c); return q && q.p === p && !G.look(c).fx; }), cols = [0, 1, 2, 3].map(j => bits(id) >> j & 1 ? `<span class="ptk">${pic(C.patDemo(id, j))}<small>${G.PATCN[p.c[j]]}</small></span>` : `<span class="ptk no"><span class="av">${ic('paw')}</span><small>???</small></span>`).join('');
    UI.modal(`<div class="mkp${kn ? ' sh21' : ''}">${kn ? pic(C.patDemo(id), 'big2') : on ? pic(C.patDemo(id, [0, 1, 2, 3].find(j => bits(id) >> j & 1) || 0), 'big2') : `<span class="av">${ic('paw', 'l')}</span>`}</div><h2>${on || kn > 1 ? p.n : 'Noch nicht gesehen'}</h2><p>${on || kn > 1 ? p.d : p.t ? 'Irgendwo da draußen trägt es ein Kätzchen.' : 'Du erkennst es, wenn du es siehst.'}</p>${on ? `<div class="ptg">${cols}</div>` : ''}<div class="pth">${way(p)}${wishBtn(p)}</div>${id === 'lio' && G.mane && (on || kn) ? grow9([0, 1, 2, 3].find(j => bits(id) >> j & 1) || 0) : ''}${here.length ? `<p class="sz">Wohnt hier: <b>${here.slice(0, 4).map(c => esc(c.name)).join(', ')}${here.length > 4 ? ` +${here.length - 4}` : ''}</b></p>` : ''}${e && e.n ? `<p class="sz mut" style="margin-top:6px">Zuerst gesehen bei <b>${esc(e.n)}</b>, ${G.dateOf(e.d).split(',')[0]}</p>` : ''}<div class="act"><button class="b" data-a="shut">Gut</button></div>`, 'n'); };
  { const o = A.mark; A.mark = id => id.startsWith('p_') ? A.pat(id.slice(2)) : o(id); }

  /* ---------- on the card of a cat and before a pairing ---------- */
  { const o = UI.geneRows; UI.geneRows = c => { const q = C.pat(c); return o(c) + (q && q.p ? `<span>Fellmuster</span><span class="mut">${q.p.n}</span><i>trägt es</i>` : '') + (q && q.h ? `<span>Fellmuster</span><span class="mut">${q.h.n}</span><i>versteckt</i>` : ''); }; }
  UI.patRow = (mom, dad) => {
    const q = C.patOdds(mom, dad), nw = q.find(x => x[2] === 'new'); if (!q.length) return ''; const row = ([id, v, k]) => `<span>${k === 'new' && !has(id) ? '<b>??? Ein neues Muster!</b>' : C.PID(id).n + (k === 'hid' ? ' (versteckt in der Familie)' : '')}</span><b>${pct(v)}</b>${bar(v * 100, k === 'new' ? '#ee8a1d' : '#2f8f88')}`;
    return `<h4 style="margin-top:12px">Muster</h4><div class="odd">${q.map(row).join('')}</div>${nw && !has(nw[0]) ? '<p class="sz mut" style="margin-top:5px">Diese beiden zusammen können etwas bringen, das keiner von ihnen hat.</p>' : ''}`;
  };
}
