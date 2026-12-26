/* The page of a breed: how it grows up, where it is from, what it likes, which coats it comes in and what its kittens inherit.
   And the wish list for the market: with a hundred breeds you may tell the dealers which one to look out for. */
{
  const UI = G.ui, A = UI.A, { pic, m$, esc } = UI.h, ic = G.ic, S = () => G.S(), C = G.coats;
  const FROM = {
    dsh: 'Überall', dlh: 'Überall', ash: 'USA', bsh: 'Großbritannien', sia: 'Thailand', bur: 'Myanmar', aby: 'Küste am Indischen Ozean', jbt: 'Japan', rus: 'Russland', per: 'Iran', rex: 'Großbritannien', van: 'Türkei', nfc: 'Norwegen', bir: 'Myanmar', cur: 'USA', fol: 'Großbritannien', rag: 'USA', mun: 'USA', mau: 'Ägypten', mco: 'USA', sph: 'Kanada', ben: 'USA', sav: 'USA',
    kor: 'Thailand', lap: 'USA', mnx: 'Isle of Man', crx: 'Großbritannien', ang: 'Türkei', chx: 'Frankreich', sib: 'Russland', sga: 'Singapur', slk: 'USA', pxb: 'USA', cha: 'USA', kmn: 'Thailand', eur: 'Nordeuropa', tha: 'Thailand', bra: 'Brasilien', aeg: 'Griechenland', arm: 'Arabische Halbinsel', cyp: 'Zypern', wir: 'USA', dli: 'China', kur: 'Kurilen', grx: 'Deutschland', abo: 'USA', don: 'Russland', mek: 'Südostasien', kar: 'Karelien', sok: 'Kenia', raa: 'Indonesien', kan: 'Israel', kja: 'Thailand', sup: 'Thailand', toy: 'Russland',
    exo: 'USA', him: 'USA', oci: 'USA', bml: 'Großbritannien', ton: 'Kanada', tgr: 'USA', min: 'USA', klt: 'USA', bam: 'USA', lyk: 'USA', chi: 'USA', dwf: 'USA', hav: 'Großbritannien', yrk: 'USA', sno: 'USA', ori: 'Großbritannien', bal: 'USA', som: 'USA', neb: 'USA', bom: 'USA', mst: 'Australien', rgm: 'USA', blh: 'Großbritannien', fdx: 'Kanada', srg: 'USA', ptb: 'Russland', elf: 'USA', lev: 'Ukraine', kin: 'USA', sko: 'USA', lam: 'USA', hil: 'USA', gen: 'USA',
    cym: 'Kanada', olh: 'Großbritannien', nev: 'Russland', asn: 'Großbritannien', tif: 'Großbritannien', cps: 'Großbritannien', jav: 'USA', csp: 'USA', msk: 'USA', rwh: 'Australien', fwh: 'Großbritannien', tsm: 'Neuseeland',
  };
  /* one family of model cats per breed: the same cat as a baby, half grown and grown up */
  const FAM = {}, fam = id => FAM[id] || (FAM[id] = [3, 8.5, 0].map((a, i) => { const d = UI.demo(id); if (!a) return d; const c = { ...d, g: d.g, p: d.p, id: d.id + 'k' + i, born: G.bornAt(S().day, a) }; if (d.mk) c.mk = d.mk; if (d.xg) c.xg = d.xg; return c; }));
  /* what this breed looks like in practice: two hundred cats, counted */
  const SEEN = {}, seen = id => {
    if (SEEN[id]) return SEEN[id]; const n = 220, keep = G.nextId(), col = {}, mk = {}, kg = [9, 0]; for (let i = 0; i < n; i++) { const c = G.founder(id, i % 2 ? 'f' : 'm', S().day, 24), l = G.look(c); c.w = 1; if (l.fx) continue; col[l.name] = (col[l.name] || 0) + 1 / n; for (const m of new Set(l.marks)) mk[m] = (mk[m] || 0) + 1 / n; if (i < 60) { const k = G.kg(c); kg[0] = Math.min(kg[0], k); kg[1] = Math.max(kg[1], k); } } G.setNextId(keep);
    const s = o => Object.entries(o).sort((a, b) => b[1] - a[1]); return SEEN[id] = { col: s(col), mk: s(mk), kg };
  };
  /* what the kittens get from it */
  const ONE = 'ein Elternteil genügt', TWO = 'nur wenn beide Eltern es haben', HALF = 'etwa die Hälfte der Kätzchen';
  const pass = b => { const g = b.g, all = (l, a) => g[l] !== G.WILD[l] && g[l].length && g[l].every(x => x[0] === a), any = (l, a) => g[l] !== G.WILD[l] && g[l].some(x => x[0] === a), o = [], add = (n, h) => o.push([n, h]);
    if (any('F', 'F')) add('Faltohren', HALF); if (any('U', 'U')) add('Rollohren', ONE); if (any('M', 'M')) add('Kurze Beine', HALF); if (any('M', 'Tb')) add('Zwergengröße', 'von jedem Elternteil die Hälfte'); if (any('K', 'N')) add('Kein Schwanz', HALF); if (all('K', 'K')) add('Stummelschwanz', TWO); if (any('K', 'Kb')) add('Langer Stummelschwanz', ONE);
    if (all('H', 'h')) add('Haarlos', TWO); if (any('H', 'Hp')) add('Haarlos', ONE); if (any('R', 'Se')) add('Locken', ONE); if (all('R', 'r')) add('Wellen', TWO); if (any('R', 'Wh')) add('Drahtfell', ONE); if (b.tu) add('Luchspinsel', 'von jedem Elternteil ein wenig'); if (any('C', 'cs')) add('Siamabzeichen', TWO); if (any('C', 'cb')) add('Sepia', TWO); if (any('L', 'l')) add('Langes Fell', TWO); if (any('W', 'W')) add('Weißes Fell', ONE); return o; };
  const likes = b => b.hab ? Object.entries(b.hab).filter(x => G.TASTE[x[0]]).sort((x, y) => y[1] - x[1]).slice(0, 2).map(x => G.TASTE[x[0]]) : [];
  const forSale = b => !b.mix && b.lvl <= S().lvl || b.mix && S().dex[b.id];

  A.breedinfo = id => {
    const b = G.B[id], s = S(), k = s.dex[id], T = G.TIERS[b.tier], show = k || !b.mix;
    if (!show) { const P = [b.mix, ...(b.alt || [])]; return UI.modal(`<div class="bq9">${ic('paw', 'l')}</div><h2>Unentdeckte Rasse</h2><p>Jemand muss sie als Erstes züchten. Warum nicht du?</p><div class="un"><span>Qualität: ${T.n}</span>${P.map(p => `<span>${p.map(x => s.dex[x] ? G.B[x].name : '?').join(' × ')}</span>`).join('')}</div><div class="act"><button class="b" data-a="shut">Schließen</button></div>`, 'n'); }
    const q = seen(id), lk = likes(b), ps = pass(b), w = s.mk.want && s.mk.want.b === id, F = fam(id), row = (n, v) => `<span>${n}</span><span>${v}</span>`, top = q.col.slice(0, 6), more = q.col.length - top.length, mk = q.mk.filter(([m, v]) => G.MARKS[m] && v > .06 && G.MARKS[m].k !== 'c').slice(0, 6);
    UI.modal(`<h2>${b.name}</h2><div class="fam9">${F.map((c, i) => `<figure>${pic(c)}<figcaption>${['Kätzchen', 'Halbwüchsig', 'Erwachsen'][i]}</figcaption></figure>`).join('')}</div><p>${b.desc}</p>
      <div class="un"><span style="background:${T.c};color:#fff">Qualität: ${T.n}</span><span>Etwa ${G.money(b.price)} Münzen</span>${b.mix ? `<span>${[b.mix, ...(b.alt || [])].map(p => p.map(x => s.dex[x] ? G.B[x].name : '?').join(' × ')).join('</span><span>')}</span>` : b.lvl > s.lvl ? `<span>Auf dem Markt ab Level ${b.lvl}</span>` : ''}</div>
      <div class="kv9">${row('Heimat', FROM[id])}${row('Gewicht', `${G.dec(q.kg[0])} bis ${G.dec(q.kg[1])} kg`)}${row('Wurf', `${b.litter[0]} bis ${b.litter[1]} Kätzchen`)}${row('Wesen', b.tags.map(t => G.TRAITS[t].n).join(', '))}${lk.length ? row('Mag', lk.join(', ')) : ''}</div>
      <h3 class="sec">Diese Fellfarben gibt es</h3><div class="col9">${top.map(([n, v]) => `<div><span>${n}</span><i style="--w:${Math.max(4, Math.round(v / top[0][1] * 100))}%"></i><b>${v < .01 ? '&lt;1' : Math.round(v * 100)}%</b></div>`).join('')}</div>${more > 0 ? `<p class="sz mut">Und ${more} weitere, einige davon sehr selten.</p>` : ''}${mk.length ? `<div class="mks" style="justify-content:center;margin-top:8px">${mk.map(([m]) => `<span class="mkc k${C.cls(m)}"><i></i>${G.MARKS[m].n}</span>`).join('')}</div>` : ''}
      ${ps.length ? `<h3 class="sec">Was die Kätzchen erben</h3><div class="kv9">${ps.map(([n, h]) => row(n, h)).join('')}</div>` : ''}
      ${UI.mastBox(b)}<div class="act">${forSale(b) ? `<button class="b ${w ? '' : 't'}" data-a="want9:${id}">${w ? 'Nicht mehr suchen' : ic('find', 's') + ' Danach Ausschau halten'}</button>` : ''}<button class="b ${forSale(b) ? 'g' : ''}" data-a="shut">Schließen</button></div>`, 'n bp9');
  };
  A.want9 = id => { const m = S().mk, on = !(m.want && m.want.b === id); m.want = on ? { b: id, d: S().day } : null; UI.shut(); G.emit('sound', on ? 'good' : 'tick'); if (on) { const here = S().listings.some(l => l.cat.breed === id); G.toast(G.an(here ? `Gerade auf dem Markt: ${G.B[id].name}.` : `Die Händler halten Ausschau: ${G.B[id].name}. Es kann ein paar Tage dauern.`), 'good'); } UI.dirty = true; };
  /* it is there: say so once a day */
  G.on('market', () => { const m = S().mk, w = m.want; if (!w || !UI.live) return; const l = S().listings.find(x => x.cat.breed === w.b); if (l && w.t !== l.cat.id) { w.t = l.cat.id; UI.banner({ c: l.cat, t: G.an(`Zu verkaufen: ${G.B[w.b].name}`), s: `${l.cat.name} ist auf dem Markt, genau wie gewünscht.`, snd: 'friend', d: 6, go: () => { UI.tab.market = 'buy'; UI.open('market'); } }); } });
  G.on('catadd', c => { const m = S() && S().mk; if (m && m.want && c.breed === m.want.b) m.want = null; });
}
