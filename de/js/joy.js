/* Small rewards for the eye: money that counts up, coins that fly to the purse when a cat is sold, and a hint for the one-swipe round. */
{
  const UI = G.ui, W = G.world, Y = W.play, S = () => G.S(), ic = G.ic, calm = matchMedia('(prefers-reduced-motion:reduce)');
  let who = null, tipT = 0; const el = () => document.querySelector('#hud .coins span');
  { const ls = UI.lifeStep; UI.lifeStep = dt => {
    ls(dt); const s = S(); if (!s) return; if (who !== s || !UI.live || UI.cs == null) { who = s; UI.cs = s.coins; return; }
    if (UI.cs !== s.coins) { const d = s.coins - UI.cs; UI.cs = Math.abs(d) < 12 || calm.matches ? s.coins : Math.round(UI.cs + d * Math.min(1, dt * 5.5) + Math.sign(d)); const e = el(); if (e) e.textContent = G.money(UI.cs); }
    /* three things to do in sight and nobody has ever swiped: say it once */
    if (Y.swept && Y.swept.n > 1) s.sw9 = 1; if (s.sw9 || (tipT += dt) < 5) return; tipT = 0; if (s.lvl < 3 || UI.busy || UI.p || UI.hasCoach() || Y.scene || W.build || UI.early && UI.early() || Y.needy().length < 3) return; s.sw9 = 1; UI.coach({ i: 'hand', t: 'Mehrere Näpfe und Klos zu versorgen? Fang bei einem an und wisch über die anderen.', x: 'nocoach', k: 'sweep', life: 14 });
  }; }
  G.on('sold', ({ c, amt }) => { const a = G.agents.get(c.id), p = a && !a.hide ? W.screen(a.x, a.y + .6, a.z) : null, ok = p && p[2] < 1 && p[0] > 0 && p[0] < innerWidth && p[1] > 0 && p[1] < innerHeight * (UI.p && innerWidth < 900 ? .45 : 1), from = ok ? p : [innerWidth / 2, innerHeight * .42], e = document.querySelector('#hud .coins'), r = e && e.getBoundingClientRect(); if (!r || calm.matches) return; if (ok && UI.pf && !UI.p) UI.pf(a.x, a.y + .9, a.z, `${ic('coin', 's')} +${G.money(Math.round(amt))}`, 'co big9'); setTimeout(() => UI.fly('coin', Math.min(9, 4 + Math.round(Math.log10(Math.max(1, amt)))), from, [r.left + 22, r.top + r.height / 2]), 350); });
}
