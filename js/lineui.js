/* Upgrades: what the player sees and taps when a piece of furniture grows into its next stage. */
{
  const UI = G.ui, W = G.world, A = UI.A, P = UI.P, S = () => G.S(), { $, pic, ipic, esc, say, bar, head, small, queue } = UI.h, ic = G.ic, snd = k => G.emit('sound', k), money = G.money, next = G.nextStage;
  const pips = (n, of = 5) => `<span class="pips">${[...Array(of)].map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`, part = (n, c = '') => `<span class="pt ${c}">${ic('part')} ${n}</span>`, coin = n => `<span class="pr">${ic('coin')} ${money(n)}</span>`;
  UI.part = part; UI.pips = pips; G.ON_LINES();
  const mine = l => [...S().items, ...S().store].filter(i => G.I[i.id].line === l.id).sort((a, b) => G.I[b.id].st - G.I[a.id].st);
  UI.upTab = () => S().tut > 8 || S().lvl >= 3 || S().items.some(i => G.I[i.id].line && G.I[i.id].st > 1);
  const need = (n, s = S()) => [s.lvl < n.lvl ? `<span class="bad">${ic('lock', 's')} Level ${n.lvl}</span>` : '', `<span class="${s.coins < n.cost ? 'mut' : ''}">${coin(n.cost)}</span>`, n.parts ? `<span class="${G.ar().parts < n.parts ? 'mut' : ''}">${part(n.parts)}</span>` : ''].filter(Boolean).join(' ');
  /* how many machines could grow right now: shown as a number on the Shop button */
  UI.upReady = () => S().items.filter(i => G.I[i.id].line && !G.upErr(i)).length;
  UI.upList = () => {
    const s = S(), a = G.ar(), own = [], no = []; for (const l of G.LINES) { const m = mine(l); (m.length ? own : no).push([l, m]); } const rank = ([l, m]) => { const e = G.upErr(m[0]), n = next(m[0].id); return !e ? -1e6 : !n ? 1e6 : n.lvl * 100; }; own.sort((x, y) => rank(x) - rank(y)); no.sort((x, y) => x[0].st[0].lvl - y[0].st[0].lvl);
    return `<div class="box row sb pbx"><span class="row" style="gap:8px">${part(a.parts, 'bgp')}<span class="sz mut">Parts come from games and errands</span></span><button class="b t sm" data-a="open:play">${ic('pad', 's')} Play</button></div>` + own.map(([l, m]) => { const i = m[0], d = G.I[i.id], n = next(i.id), e = G.upErr(i), st = s.store.includes(i); return `<div class="upc ${n && !e && !st ? 'ok' : ''}" data-k="up${l.id}"><span class="av">${ipic(i.id)}</span><span class="gr"><h3>${d.n}</h3>${pips(d.st, l.st.length)}${n ? `<p><b>Next:</b> ${n.n}. ${l.st[d.st].does}.</p><span class="row" style="gap:9px;margin-top:3px">${need(n)}</span>` : '<p class="good"><b>The best there is</b></p>'}</span>${n ? `<button class="b ${e || st ? 'g' : 'y'} sm" data-a="upsee:${i.uid}">${st ? 'Stored' : e ? 'Look' : 'Upgrade'}</button>` : ic('check', 'l')}</div>`; }).join('') + (no.length ? `<h3 class="sec">More that can grow</h3>` + no.map(([l]) => { const q = G.I[l.st[0].id], L = q.lvl > s.lvl; return `<div class="upc" data-k="un${l.id}"><span class="av">${ipic(q.id)}</span><span class="gr"><h3>${q.n}</h3>${pips(0, l.st.length)}<p>${say(q.desc)}</p></span>${L ? `<button class="b sm" disabled>${ic('lock', 's')} ${q.lvl}</button>` : `<button class="b t sm" data-a="place:${q.id}" ${s.coins < q.cost ? 'disabled' : ''}>${UI.h.cst(q.cost)}</button>`}</div>`; }).join('') : '');
  };
  const more = UI.upPop; /* how worn it is, see cleanui */
  UI.upPop = (it, d) => { const w = more ? more(it, d) : ''; if (!d.line) return w; const n = next(it.id), e = G.upErr(it); return w + `<div class="row" style="gap:7px;margin:1px 0 5px">${pips(d.st, G.LINE[d.line].st.length)}<span class="sz mut">Stage ${d.st} of ${G.LINE[d.line].st.length}</span></div>` + (n ? `<button class="b ${e ? 'g' : 'y'} sm w" style="margin-bottom:7px" data-a="upsee:${it.uid}">${ic('up5', 's')} ${e ? `Next: ${n.n}` : `Upgrade: ${n.n}`}</button>` : '') + (d.bell ? `<button class="b t sm w" style="margin-bottom:7px" data-a="dbell:${it.uid}">${ic('bell', 's')} Ring the dinner bell</button>` : ''); };
  A.dbell = u => { const i = S().items.find(i => i.uid === +u); if (!i) return; UI.pop(); i.ring = 1; snd('bell'); setTimeout(() => snd('bell'), 420); const k = G.ringBell(i); G.toast(k ? `${k === 1 ? 'One cat comes' : `${k} cats come`} running.` : 'Everybody is busy right now.', 'info'); };
  /* the window with both pictures side by side */
  A.upsee = u => {
    const i = S().items.find(i => i.uid === +u); if (!i) { const q = S().store.find(i => i.uid === +u); if (q) G.toast('Take it out of the storage first.', 'info'); return; } const d = G.I[i.id], n = next(i.id), l = G.LINE[d.line], e = G.upErr(i); UI.pop(); if (!n) return;
    UI.modal(`<h2>${n.n}</h2><div class="upv"><span class="av">${ipic(d.id)}</span>${ic('go', 'l')}<span class="av nw">${ipic(n.id)}</span></div><p>${say(n.desc)}</p><p class="does">${ic('check', 's')} ${l.st[d.st].does}</p><div class="upl">${l.st.map((q, k) => `<span class="${k < d.st ? 'on' : k === d.st ? 'nxt' : ''}"><i>${k < d.st ? ic('check', 's') : k + 1}</i><small>${k > d.st && S().lvl < q.lvl ? `Level ${q.lvl}` : k < d.st ? '' : k === d.st ? 'Next' : ''}</small></span>`).join('')}</div><div class="row need" style="justify-content:center;gap:14px">${need(n)}</div><div class="act"><button class="b ${e ? '' : 'y'}" data-a="upgo:${i.uid}" ${e ? 'disabled' : ''}>${ic('hammer', 's')} Build it</button>${G.ar().parts < n.parts && S().lvl >= n.lvl && G.isPlay && G.isPlay() ? `<button class="b t" data-a="toplay">${ic('pad', 's')} Win parts</button>` : ''}<button class="b g" data-a="shut">${e ? 'Close' : 'Later'}</button></div>`, 'n upm');
  };
  A.toplay = () => { UI.shut(); UI.open('play'); };
  /* building: three knocks, a cloud of dust, and there it stands */
  A.upgo = u => {
    const i = S().items.find(i => i.uid === +u); if (!i || G.upErr(i) || UI.upb) return; UI.shut(); UI.close(); UI.upb = 1; const g = G.house.gy(i.x, i.z); W.goto(i.x, i.z, small() ? 6.5 : 5.4); let k = 0; const hit = () => { const m = W.itemModels.get(i.uid); if (k < 3) { snd('hammer'); W.burst('puff', i.x + (Math.random() - .5) * .7, .25 + g + k * .2, i.z + .2, 7, { s: .26, g: -.05 }); if (m) m.userData.pop = .75; k++; setTimeout(hit, 330); return; } UI.upb = 0; if (!G.upItem(i)) return; W.burst('puff', i.x, .4 + g, i.z, 16, { s: .34, g: -.05 }); };
    setTimeout(hit, 520);
  };
  G.on('upgraded', ({ it, n }) => { const g = G.house.gy(it.x, it.z), l = G.LINE[n.line]; snd('built'); setTimeout(() => { W.burst('spark', it.x, .8 + g, it.z, 26, { s: .2, g: .35 }); W.burst('coin', it.x, 1 + g, it.z, 6, { g: .8, s: .14 }); }, 120); UI.banner({ i: 'up5', k: 'gold', t: n.n, s: `${l.st[n.st - 1].does}.${n.st === l.st.length ? ' That was the last stage: this one is perfect.' : ''}`, d: 5.5, snd: n.st === l.st.length ? 'rare' : 'gift' }); UI.hud(); });

  /* ---------- the machines tell what they are doing ---------- */
  const close = (i, r = 9) => W.cam.d < 15 && Math.hypot(W.cam.x - i.x, W.cam.z - i.z) < r;
  G.on('podturn', i => { if (close(i, 5)) snd('whirr'); });
  G.on('found9', ({ it, n, part: p }) => { it.pop = 1; const g = G.house.gy(it.x, it.z); if (close(it)) { snd(p ? 'gift' : 'coin'); W.burst(p ? 'spark' : 'coin', it.x, .4 + g, it.z, p ? 8 : 7, { g: 1.2 }); } if (p) G.toast(`${G.I[it.id].n} found a spare part under the furniture.`, 'good', 'up'); else if ((S().stats.found9 = (S().stats.found9 || 0) + 1) < 4 || Math.random() < .2) G.toast(`${G.I[it.id].n} found ${n} coins under the furniture.`, 'good'); });
  G.on('botbub', i => { const g = G.house.gy(i.x, i.z); for (let k = 0; k < 3; k++) setTimeout(() => W.burst('bubble', i.x, .8 + g, i.z, 6, { s: .3, g: -.12 }), k * 350); if (close(i, 6)) snd('blub'); });
  let wt = 0; G.on('watt', ({ i }) => { const n = Math.max(1, Math.round((1 + S().lvl * .09) * G.I[i.id].watt)); G.earn(n, 'Cat power'); if (close(i, 6)) { W.burst('coin', i.x + .52, 1 + G.house.gy(i.x, i.z), i.z - .2, 1, { g: 1 }); if (performance.now() - wt > 6000) { wt = performance.now(); snd('coin'); } } });
  G.on('boing', ({ i }) => { if (i && close(i, 5)) snd('boing'); }); G.on('sliding', c => { const a = G.agents.get(c.id); if (a && close(a, 6)) snd('swish'); });
  G.on('turning', i => { if (close(i, 7)) snd(i.id === 'carous' ? 'mbox' : 'bell'); });
  /* water: a cat has found its favourite, and the organ plays after a tap */
  G.on('sip9', c => { const a = G.agents.get(c.id); if (!a) return; const n = S().stats.sips9 || 1; if (close(a, 9)) snd('ting'); if (n < 6 || c.fav || Math.random() < .25) G.toast(`${c.name} likes ${G.water.TXT[G.water.of(c)]} best.`, 'good', c.id); });
  { const Y = W.play, t0 = Y.itemTap; let wn = 0; Y.itemTap = it => { const d = G.I[it.id]; if (d.line === 'wbar' && d.st === 5) { it.wplay = 1; it.sq = 1; G.audio.water9 ? G.audio.water9(wn++) : snd('chime'); return false; } return t0(it); }; }
  G.on('morning', n => G.toast(`Good morning! Your machines made ${n.join(' and ')}.`, 'good'));
  G.on('parts', ({ n }) => { UI.hud(); if (n > 0) UI.render(); });
  addEventListener('click', e => { const t = e.target.closest && e.target.closest('.toast'); if (t && /spare part/.test(t.textContent)) UI.open('shop', 'up', 1); }, true);
}
