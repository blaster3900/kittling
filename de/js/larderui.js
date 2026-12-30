/* The food at home: what stands in the cupboard and the fridge, how long it lasts, and the way to the corner shop. */
{
  const UI = G.ui, A = UI.A, P = UI.P, W = G.world, Y = W.play, F = G.FOODS, S = () => G.S(), { $, head, bar, esc, cst, small, ipic } = UI.h, ic = G.ic, snd = k => G.emit('sound', k), low = s => G.low(s[0]) + s.slice(1);
  const Q = { dry: ['Vorratsschrank', 'jar', 'pantry'], cold: ['Kühlschrank', 'cold9', 'fridge'] };

  /* ---------- going to the shop and coming home with a bag ---------- */
  A.shop9 = bay => {
    if (Y.trip && Y.trip()) { G.toast('Bring zuerst die Katze in der Transportbox nach Hause.', 'info'); return; } if (UI.busy) UI.shut(); UI.coach();
    Y.stage(d => G.store9.open(d, bay), r => {
      if (!r) return; const n = r.dry + r.cold, u = r.cold > r.dry ? G.unit('cold') : G.unit('dry') || G.unit('cold'); UI.close(); if (!n) { G.toast('Dein Einkauf ist verstaut. Die Leckerli findest du beim Leckerli-Werkzeug.', 'good'); return; }
      if (u && S().items.includes(u)) { const g = G.house.gy(u.x, u.z); W.goto(u.x, u.z, small() ? 6.8 : 6); G.travel.then(() => { for (const q of ['dry', 'cold']) if (r[q]) { const i = G.unit(q); if (i) G.larderOpen(i.uid, 3); } snd('pop'); W.burst('spark', u.x, 1 + g, u.z + .3, 14, { s: .16, g: .3 }); }, 750); G.travel.then(() => { snd('kib'); W.burst('spark', u.x, .8 + g, u.z + .3, 10, { s: .14, g: .3 }); }, 1500); }
      G.travel.then(() => G.toast(r.dry && r.cold ? `${r.dry} Portionen im Vorratsschrank, ${r.cold} frische im Kühlschrank.` : r.dry ? `${r.dry} Portionen sind jetzt im Vorratsschrank.` : `${r.cold} frische Portionen sind jetzt im Kühlschrank.`, 'good'), 900);
    }, '', { k: 'shop' });
  };

  /* ---------- the page behind the cupboard ---------- */
  const lasts = () => { const d = G.foodDays(); return d >= 99 ? '' : d < .4 ? 'Reicht nicht einmal für heute' : d < 1.5 ? 'Reicht für etwa einen Tag' : `Reicht für etwa ${Math.round(d)} Tage`; };
  const unit = q => {
    const u = G.unit(q), [n, i, l] = Q[q], b = G.I[G.LINE[l].st[0].id], s = S(); if (!u) return `<div class="box pn9"><div class="row"><span class="av">${ipic(b.id)}</span><span class="gr"><h3>${b.n}</h3><p class="sz mut">${b.desc}</p></span>${s.lvl < b.lvl ? `<button class="b sm" disabled>${ic('lock', 's')} ${b.lvl}</button>` : `<button class="b t sm" data-a="place:${b.id}" ${s.coins < b.cost ? 'disabled' : ''}>${cst(b.cost)}</button>`}</div></div>`;
    const d = G.I[u.id], h = d.hold, v = Math.round(G.held(q)), nx = G.nextStage(u.id), e = nx && G.upErr(u), st = s.store.includes(u), used = G.foodsUsed(), l2 = Object.keys(F).filter(k => G.kindOf(k) === q && (G.stock(k) >= .5 || used.includes(k)));
    return `<div class="box pn9"><div class="row"><span class="av">${ipic(u.id)}</span><span class="gr"><h3>${d.n}</h3><span class="row" style="gap:7px">${UI.pips(d.st)}<span class="sz mut">${v} von ${h} Portionen</span></span><span class="gg9 lg9" role="img" aria-label="${v} von ${h} Portionen"><i>${l2.map(k => `<b style="width:${G.stock(k) / h * 100}%;background:${G.kit.packCol(k)}"></b>`).join('')}</i></span></span></div>${l2.length ? `<div class="sl9">${l2.map(k => { const n = Math.floor(G.stock(k)), y = G.pan().use[k] || 0; return `<span class="${n < 1 ? 'no' : ''}">${G.dietui.pic(k, 38)}<b>${F[k].n}</b><small>${n < 1 ? 'Aufgebraucht' : `${n} Portionen`}${y > .3 && n >= 1 ? `, ${n / y < 1.5 ? 'einen Tag' : `${Math.round(n / y)} Tage`}` : ''}</small></span>`; }).join('')}</div>` : `<p class="sz mut" style="margin-top:8px">${q === 'cold' ? 'Noch nichts drin. Pastete, Pute, Eintopf und Fisch bleiben hier frisch.' : 'Noch nichts drin.'}</p>`}<div class="row wrap" style="margin-top:10px;gap:7px">${st ? '<button class="b t sm" data-a="open:shop:store">Aus dem Lager holen</button>' : nx ? `<button class="b ${e ? 'wh g' : 'y'} sm" data-a="upsee:${u.uid}">${ic('up5', 's')} ${e ? `Als Nächstes: Platz für ${nx.hold}` : `Ausbau: Platz für ${nx.hold}`}</button>` : ''}${st ? '' : `<button class="b g wh sm" data-a="mv9:${u.uid}">${ic('move', 's')} Bewegen</button>`}</div></div>`;
  };
  P.pantry = () => {
    const s = S(), can = G.canSub(), p = G.pan(), sub = p.sub && can; return head('Futter zu Hause', `<span class="sz mut">${lasts()}</span>`) + `<button class="b t w go9" data-a="shop9">${ic('cart9')} Zum Dorfladen</button>` + unit('dry') + unit('cold')
      + `<div class="box row sb"><span class="gr"><h3>${ic('box')} Lieferung am Morgen</h3><p class="sz mut">${can ? 'Leo bringt, was knapp wird, und räumt es ein. Du zahlst den Preis kleiner Packungen.' : 'Ab der Glasvitrine kann Leo der Briefträger jeden Morgen Nachschub bringen.'}</p></span>${can ? `<button class="b ${sub ? 't' : 'g wh'} sm" role="switch" aria-checked="${!!sub}" aria-label="Lieferung am Morgen" data-a="sub9">${sub ? 'An' : 'Aus'}</button>` : ic('lock')}</div>` + G.dietui.list();
  };
  A.sub9 = () => { const p = G.pan(); p.sub = p.sub ? 0 : 1; snd('tap'); G.toast(p.sub ? 'Leo kommt ab jetzt jeden Morgen.' : 'Keine Lieferung mehr. Du gehst selbst einkaufen.', 'info'); UI.render(); };
  A.mv9 = u => { const i = S().items.find(i => i.uid === +u); if (!i) return; UI.close(); W.goto(i.x, i.z, small() ? 9 : 8); W.startBuild(i.id, i); };
  { const t0 = Y.itemTap; Y.itemTap = it => { const l = G.I[it.id].line; if (l === 'pantry' || l === 'fridge') { G.larderOpen(it.uid, 3); snd(l === 'fridge' ? 'latch' : 'tap'); it.sq = 1; UI.open('pantry', null, 1); return true; } return t0(it); }; }

  /* ---------- a bowl that cannot be filled ---------- */
  G.on('nofood', it => {
    const k = G.foodOf(it), o = G.instead(it); snd('no'); if (W.build || W.play.scene) return;
    UI.coach({ i: 'jar', k: 'nofood', t: `Aufgebraucht: ${F[k].n}.${o ? '' : ' Der Vorratsschrank ist leer.'}`, b: [['Einkaufen gehen', `shop9:${G.kindOf(k)}`, 't'], ...(o ? [[`Nimm ${low(F[o].n)}`, `inst9:${it.uid}:${o}`, 'g']] : [])], x: 'nocoach' });
  });
  G.noTreat = id => { snd('no'); UI.coach({ i: 'fish', k: 'nofood', t: `Aufgebraucht: ${low(G.SUP[id].n)}. Im Dorfladen gibt es mehr.`, b: [['Einkaufen gehen', 'shop9:care', 't']], x: 'nocoach' }); };
  A.inst9 = (u, k) => { const i = S().items.find(i => i.uid === +u); UI.coach(); if (i && G.fillWith(i, k)) { W.burst('spark', i.x, .5 + G.house.gy(i.x, i.z), i.z, 6, { s: .14 }); G.toast(`Ausnahmsweise: ${low(F[k].n)}.`, 'info'); } };
  { const a0 = Y.alerts; Y.alerts = () => { const l = a0(), s = S(); if (s.tut >= 3 && !W.build && G.foodDays() < .6 && !l.length && G.agents.size) l.push({ c: 'fo', i: 'jar', t: 'Das Futter geht zur Neige', a: 'shop9' }); return l; }; }
  G.on('brought', ({ n, c }) => { G.toast(`Leo hat ${n} Portionen für ${G.money(c)} Münzen gebracht.`, 'good', 'pantry9'); for (const q of ['dry', 'cold']) { const u = G.unit(q); if (u) G.larderOpen(u.uid, 4); } });
  let dt9 = 0; G.on('pantry', () => { const n = performance.now(); if (UI.p === 'pantry' && n - dt9 > 700) { dt9 = n; UI.dirty = true; } });

  /* there is only one cupboard, one fridge and one medicine cabinet: the first two grow instead. Whoever wants a second one is shown where the first one is: nothing may follow the finger and then be gone */
  const same = d => i => d.line ? G.I[i.id].line === d.line : i.id === d.id; UI.one9 = d => d.one ? S().items.find(same(d)) || S().store.find(same(d)) || null : null;
  A.one9 = u => { const i = S().store.find(i => i.uid === +u); if (i) { A.take(u); G.toast(`${low(G.I[i.id].n)}: war im Lager. Such einen schönen Platz dafür.`, 'info'); return; } const j = S().items.find(i => i.uid === +u); if (!j) return; UI.close(); W.goto(j.x, j.z, small() ? 7.5 : 6.5); snd('tap'); G.travel.then(() => W.burst('spark', j.x, .9 + G.house.gy(j.x, j.z), j.z, 12, { s: .16 }), 650); G.toast(`Hier steht es: ${low(G.I[j.id].n)}.`, 'info'); };
  { const p0 = A.place; A.place = (id, v) => { const i = UI.one9(G.I[id]); i ? A.one9(i.uid) : p0(id, v); }; }
  { const a0 = G.addItem; G.addItem = (id, ...a) => { const d = G.I[id]; if (UI.one9(d)) { G.toast(d.line ? 'Du hast schon einen. Bau ihn lieber aus.' : 'Davon hast du schon eins.', 'info'); return null; } const i = a0(id, ...a); if (i && d.one && d.line) setTimeout(() => G.larderOpen(i.uid, 2), 500); return i; }; const s0 = G.sellItem; G.sellItem = i => { if (i && G.I[i.id].one && G.I[i.id].line) { G.toast('Das würden dir die Katzen nie verzeihen. Stell ihn ins Lager, wenn er im Weg ist.', 'info'); return false; } return s0(i); }; }
}
