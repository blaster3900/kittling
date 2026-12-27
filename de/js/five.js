/* The five stars, explained: every star is something you can see on the cat. On its card, in the baskets, at the market and before a pairing. */
{
  const UI = G.ui, A = UI.A, { esc, pic, bar, small } = UI.h, ic = G.ic, S = () => G.S();
  Object.assign(G.ICONS, {
    s5a: '<path d="M2.500 12S6 5.800 12 5.800 21.500 12 21.500 12 18 18.200 12 18.200 2.500 12 2.500 12z" fill="currentColor" fill-opacity=".2"/><ellipse cx="12" cy="12" rx="2.300" ry="4.300" fill="currentColor" stroke="none"/><circle cx="13.300" cy="10" r="1.100" fill="#fff" stroke="none"/>',
    s5b: '<path d="M10.500 3.500c.8 5 2.500 6.700 7.500 7.500-5 .8-6.700 2.500-7.500 7.500-.8-5-2.500-6.700-7.500-7.500 5-.8 6.700-2.500 7.500-7.500z" fill="currentColor" fill-opacity=".25"/><path d="M18.500 15.500c.4 2 1 2.600 3 3-2 .4-2.600 1-3 3-.4-2-1-2.600-3-3 2-.4 2.600-1 3-3z" fill="currentColor"/>',
    s5c: '<path d="M3 19c.2-5 1-8.500 2.600-12 1.200 1.500 2 3 2.600 4.700C8.900 8.600 10 6 12 3.500c2 2.500 3.100 5.100 3.800 8.200.6-1.700 1.400-3.200 2.600-4.700C20 10.500 20.800 14 21 19z" fill="currentColor" fill-opacity=".2"/><path d="M8.500 19c0-2 .3-3.700 1-5.500M15.500 19c0-2-.3-3.700-1-5.500M12 19v-7"/>',
    s5d: '<path d="M12 3s6.500 7 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 10 12 3 12 3z" fill="currentColor" fill-opacity=".2"/><path d="M12 3s6.500 7 6.500 11.500A6.500 6.500 0 0 1 12 21z" fill="currentColor" fill-opacity=".55" stroke="none"/>',
    s5e: '<path d="M9.800 10.500h4.400L12 13.300z" fill="currentColor"/><path d="M12 13.300v1.500c0 1.300-2.500 1.700-3.300.5M12 14.800c0 1.300 2.500 1.700 3.300.5M7.500 11.500 2 9M7.300 13.500 1.500 13.500M7.500 15.500 2.200 18M16.500 11.500 22 9M16.700 13.500h5.800M16.500 15.500l5.300 2.500"/>',
  });
  const IC = ['s5a', 's5b', 's5c', 's5d', 's5e'];
  /* the names of the stars a cat has, in one short line */
  UI.five = c => { const n = G.star5(c), l = G.lit(c); return n.filter((x, i) => l[i]).map(x => x[0]).join(', '); };
  /* five small signs, the ones it has in gold */
  UI.signs5 = c => { const n = G.star5(c), l = G.lit(c); return `<span class="s5">${IC.map((k, i) => `<i class="${l[i] ? 'on' : ''}" title="${n[i][0]}">${ic(k)}</i>`).join('')}</span>`; };
  A.five = id => {
    const c = G.cat(+id) || UI.find5 && UI.find5(+id); if (!c) return; const n = G.star5(c), l = G.lit(c), k = G.stars(c), M = G.cat(c.mom), D = G.cat(c.dad), m = M && G.lit(M), d = D && G.lit(D);
    const by = i => l[i] ? m && d && m[i] && d[i] ? `Von ${esc(M.name)} und ${esc(D.name)}` : m && m[i] ? `Von ${esc(M.name)}` : d && d[i] ? `Von ${esc(D.name)}` : '' : '';
    G.emit('sound', 'paper'); UI.modal(`<div class="f5h">${pic(c)}<div><h2>${esc(c.name)}: ${k === 1 ? 'ein Stern' : `${k} Sterne`}</h2><p class="sz mut">Jeder Stern ist etwas, das du sehen kannst.</p></div></div><ul class="f5">${n.map((x, i) => `<li class="${l[i] ? 'on' : ''}">${ic(IC[i], 'l')}<span class="gr"><b>${x[0]}</b><small>${l[i] ? x[1] + (by(i) ? `. ${by(i)}` : '') : 'noch nicht da'}</small></span>${ic('star', l[i] ? '' : 'o')}</li>`).join('')}</ul>
      <p class="sz f5t">Kätzchen bekommen fast immer, was beide Eltern haben, und oft, was einer von beiden hat. Bring also zwei Katzen zusammen, deren Sterne sich ergänzen. Mehr Sterne bringen einen besseren Preis und bessere Plätze bei Ausstellungen.${k < 5 && (c.oil || 0) < 3 && G.isOpen ? ' Auch Fellöl kann den nächsten Stern bringen.' : ''}</p><div class="act"><button class="b" data-a="shut">Gut zu wissen</button></div>`);
  };
  /* before a pairing: which stars the kittens can expect */
  UI.odds5 = (mom, dad, r) => {
    if (!r.five) return ''; const n = G.star5(mom), m = G.lit(mom), d = G.lit(dad), s = r.stars.map((v, i) => [v, i]).filter(x => x[1]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => x[1]).sort(), top = Math.round(100 * r.stars[5]);
    return `<h4 style="margin-top:12px">Sterne</h4><div class="o5">${n.map((x, i) => `<span class="${m[i] + d[i] ? '' : 'no'}">${ic(IC[i], 's')}${x[0]}</span><em>${ic('f', m[i] ? 's f' : 's o')}${ic('m', d[i] ? 's m' : 's o')}</em>${bar(100 * r.five[i], '#e3a51b')}<b>${Math.max(1, Math.round(100 * r.five[i]))}%</b>`).join('')}</div><p class="sz mut" style="margin-top:6px">Die meisten Kätzchen bekommen ${s.length > 1 ? `${s[0]} oder ${s[1]}` : s[0]} Sterne.${top > 0 ? ` Alle fünf: ${top} von 100.` : ''}</p>`;
  };
}
