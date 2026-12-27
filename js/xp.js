/* XP you can see: a little star flies from what you did to the level, and a page that says what gives how much. */
{
  const UI = G.ui, A = UI.A, P = UI.P, W = G.world, { $, bar, esc } = UI.h, ic = G.ic, S = () => G.S(), calm = matchMedia('(prefers-reduced-motion:reduce)');
  let tap = null, acc = 0, src = null, tm = 0, on = 0, last = 0; addEventListener('pointerdown', e => { tap = [e.clientX, e.clientY, performance.now()]; }, true);
  const pill = () => { const e = document.querySelector('#hud .lvr') || document.querySelector('#hud .pill.lv'); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? [r.left + Math.min(r.width / 2, 24), r.top + r.height / 2, e] : null; };
  const from = at => {
    if (at && !UI.busy && !UI.p) { const c = at.traits ? G.agents.get(at.id) : at; if (c && c.x !== undefined) { const q = W.screen(c.x, (c.y || 0) + .55, c.z); if (q[0] > 24 && q[0] < innerWidth - 24 && q[1] > 90 && q[1] < innerHeight - 110) return q; } }
    return tap && performance.now() - tap[2] < 1700 ? tap : null;
  };
  const land = () => { const p = pill(); if (p) { p[2].classList.remove('xpu'); void p[2].offsetWidth; p[2].classList.add('xpu'); } const t = performance.now(); if (t - last > 1500 && !UI.busy) { last = t; G.emit('sound', 'xp'); } UI.hud(); };
  const flush = () => {
    tm = 0; if (!acc) return; if (on > 2) { tm = setTimeout(flush, 350); return; } const n = acc, a = from(src), b = pill(); acc = 0; src = null; if (!b || document.hidden) return;
    const e = document.createElement('div'); const still = calm.matches || !a, r = b[2].getBoundingClientRect(); e.className = 'xpf' + (still ? ' in' : ''); e.innerHTML = still ? `<b>+${n}</b>` : `${ic('star')}<b>+${n}</b>`; if (still) e.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;font-size:${r.width > 60 ? 17 : n > 999 ? 11 : n > 99 ? 13 : 15}px`; document.body.append(e); on++; const end = () => { e.remove(); on--; land(); }, at = p => `translate(${p[0].toFixed(0)}px,${p[1].toFixed(0)}px)`, h = [0, 0];
    const K = still ? [{ transform: at(h), opacity: 0 }, { transform: at(h), opacity: 1, offset: .15 }, { transform: at(h), opacity: 1, offset: .8 }, { transform: at(h), opacity: 0 }] : [{ transform: at(a) + ' scale(.4)', opacity: 0 }, { transform: at([a[0], a[1] - 38]) + ' scale(1.1)', opacity: 1, offset: .16, easing: 'ease-out' }, { transform: at([a[0], a[1] - 44]) + ' scale(1)', opacity: 1, offset: .48, easing: 'ease-in' }, { transform: at(b) + ' scale(.55)', opacity: .85 }];
    const m = e.animate(K, { duration: 1050, fill: 'both' }); m.onfinish = end; m.oncancel = end;
  };
  G.on('gain', ({ n, at }) => { if (!UI.live) return; acc += n; if (at) src = at; if (!tm) tm = setTimeout(flush, 220); });

  /* ---------- the level page ---------- */
  const list = () => {
    const s = S(), X = G.XP, k = G.xk, o = s.orders.map(o => o.xp), sell = s.cats.filter(c => !c.fav && !G.canSell(c)).map(c => Math.max(1, Math.round(G.sellXp(c, G.value(c))))), rg = l => l.length ? Math.min(...l) === Math.max(...l) ? `+${l[0]}` : `+${Math.min(...l)} to ${Math.max(...l)}` : '+20 or more', open = q => G.isOpen && G.isOpen(q);
    return [['baby', 'A litter is born', `+${X.birth + X.kit * 2} to ${X.birth + X.kit * 6}`, 'More kittens, more XP. New breeds give extra.', 'open:breed'], ['market', 'Orders', rg(o), 'Deliver a cat that fits the wish.', 'open:market:orders'], ['coin', 'Sell a cat', sell.length ? rg(sell) : '+20 or more', 'A better price gives more XP. Kittens born here, and cats that lived with you for two days, give all of it.', 'open:market:sell'], ['goal', 'Little goals', `+${G.goalXp()}`, 'Claim them in Today.', 'open:today'], ['pad', 'Side games', `up to +${G.gameXp(3, 1)}`, 'More stars, more XP.', 'open:play'], ['paw', 'Kittens grow up', `+${k(X.grow[0])} to ${k(X.grow[3])}`, 'Four steps for each kitten. Well-fed ones give double.', 'open:cats'], ['trophy', 'Shows', `+5 to ${Math.round(45 * (1 + .8 * Math.max(0, G.SHOWS.filter(q => q.lvl <= s.lvl).length - 1)))}`, 'Better places and bigger shows give more.', 'open:shows'], ['bowl', 'Daily care', `+${k(X.scoop)} to ${k(X.fill)}`, 'For every need you really fill: an empty bowl, a dirty tray, a cat that longs for a cuddle. A full heart counts once a day for each cat.', ''], ...(open('wish') ? [['wish', 'Three wishes', `+${12 + s.lvl * 2}`, 'New ones every day.', 'open:today']] : []), ...(open('trip') ? [['bagp', 'Adventures', `+${20 + s.lvl * 3}`, 'For every new postcard.', 'open:travel']] : []), ['room', 'Rooms and furniture', '+3 to 150', 'Once for everything you build or improve.', 'open:rooms'], ['heart', 'Ideal weight', `+${k(X.ideal)}`, 'Bring a thin or round cat back into shape.', 'open:cats']];
  };
  P.level = () => {
    const s = S(), nd = G.xpNeed(s.lvl), T = Object.entries((s.an && s.an.xp) || {}).sort((a, b) => b[1] - a[1]), sum = T.reduce((n, x) => n + x[1], 0), nx = UI.nextList ? UI.nextList(s.lvl + 1) : [];
    return UI.h.head('Level ' + s.lvl) + `<div class="box o"><div class="row sb"><b>${G.money(s.xp)} of ${G.money(nd)} XP</b><span class="sz mut">${G.money(nd - s.xp)} to go</span></div><div class="xpb">${bar(100 * s.xp / nd, '#23857e')}</div><p class="sz" style="margin-top:8px">Level ${s.lvl + 1} brings ${nx.length ? `<b>${nx.map(esc).join('</b>, <b>')}</b> and ` : ''}${G.money(G.lvGift(s.lvl + 1))} coins.</p></div>
      <h3 class="sec">What gives XP</h3><p class="sz mut" style="margin:-4px 2px 8px">A bit of everything brings you up fastest. The same thing over and over soon gives less.</p><ul class="xpl">${list().map(([i, t, n, d, a]) => `<li>${ic(i, 'l')}<span class="gr"><b>${t}</b><small>${d}</small></span><em>${n}</em>${a ? `<button class="xb" data-a="${a}" aria-label="Go to ${t}">${ic('go')}</button>` : '<i class="xsp"></i>'}</li>`).join('')}</ul>
      ${sum > 60 ? UI.h.hbars('Where your XP came from', T.slice(0, 8).map(([k, v]) => [G.tx(k), v]), v => Math.round(100 * v / sum) + '%') : ''}<button class="b g w" data-a="open:stats">All stats</button>`;
  };
  A.lvinfo = () => UI.open('level');
}
