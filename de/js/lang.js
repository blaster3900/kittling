/* English or German: the switch, the first question, and texts a saved game already holds.
   index.html loads js/ or de/js/, so changing the language means loading the page again. */
{
  const UI = G.ui, A = UI.A, S = () => G.S(), KEY = 'kittling-lang', get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set = (k, v) => { try { localStorage.setItem(k, v); return get(k) === v; } catch (e) { return false; } };
  /* i18n:off */
  const row = c => `<div class="lng ${c}" role="group" aria-label="Language, Sprache">${[['de', 'Deutsch'], ['en', 'English']].map(([k, n]) => `<button lang="${k}" class="${G.lang === k ? 'on' : ''}" aria-pressed="${G.lang === k}" data-a="lang:${k}">${n}</button>`).join('')}</div>`;
  UI.langBox = () => `<h3 class="sec">${G.lang === 'de' ? 'Sprache' : 'Language'}</h3>${row('')}`;
  A.lang = k => {
    if (k === G.lang || k !== 'de' && k !== 'en') return; const live = UI.live; if (live) { UI.shut(); G.save(); } const ok = set(KEY, k); try { if (live) sessionStorage.setItem('kittling-go', UI.p || 'home'); } catch (e) { }
    if (ok) location.reload(); else location.search = '?lang=' + k;
  };
  /* after the switch: straight back into the house, with the page you came from */
  const st0 = UI.start; UI.start = has => {
    let go = null; try { go = sessionStorage.getItem('kittling-go'); sessionStorage.removeItem('kittling-go'); } catch (e) { }
    if (go && has) { G.boot.live(); if (go !== 'home' && UI.P[go]) UI.open(go); return; }
    st0(has); top();
  };
  const top = () => { const m = document.querySelector('#modal .kltop'); if (m && !document.querySelector('#modal .lng')) m.insertAdjacentHTML('afterend', row('st')); };
  new MutationObserver(top).observe(document.getElementById('modal'), { childList: true, subtree: true });
  /* somebody with a German device who has been playing in English: tell them once */
  const ls = UI.lifeStep; let t = 0; UI.lifeStep = dt => { ls(dt); if (t < 0 || !UI.live) return; if (G.lang !== 'en' || get(KEY) || !/^de\b/i.test((navigator.languages || [])[0] || navigator.language || '')) { t = -1; return; } if ((t += dt) < 14 || UI.busy || UI.p || G.world.play.scene || S().tut < 5 || document.querySelector('#coach:not([hidden])')) return; t = -1; if (set(KEY, 'en')) UI.coach({ i: 'mail', t: 'Kittling gibt es jetzt auch auf Deutsch.', b: [['Auf Deutsch spielen', 'lang:de', 't']], x: 'nocoach', k: 'lang', life: 24 }); };
  /* i18n:on */

  /* ---------- a saved game keeps some sentences (diaries, offers, news). They change their language with you ---------- */
  const NO = new Set(['n', 'name', 'momN', 'dadN', 'wn', 'ped', 'set', 'an', 'ledger', 'lang', 'me']), rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  G.wordSwap = (pairs, back) => {
    const ex = new Map(), tp = []; for (const p of pairs) { const a = p[back ? 1 : 0], b = p[back ? 0 : 1]; if (!/\{\d\}/.test(a)) { if (!ex.has(a)) ex.set(a, b); continue; } const id = [], lit = a.replace(/\{\d\}/g, ''); if (lit.replace(/[^A-Za-zÄÖÜäöüß]/g, '').length < 4) continue; const r = a.split(/(\{\d\})/).map(x => /^\{\d\}$/.test(x) ? (id.push(x), '(.+?)') : rx(x)).join(''); if ((b.match(/\{\d\}/g) || []).some(x => !id.includes(x))) continue; tp.push([new RegExp('^' + r + '$', 's'), id, b, lit.length]); }
    tp.sort((x, y) => y[3] - x[3]);
    const names = new Set(), up = s => s[0].toUpperCase() + s.slice(1);
    /* what stands in a gap: a cat's name stays as it is, a small word is looked up with a capital too */
    const one = (s, d = 0) => { if (d && names.has(s)) return s; if (ex.has(s)) return ex.get(s); if (d > 2 || s.length > 600 || !s) return s; if (d && ex.has(up(s))) return ex.get(up(s)); for (const [r, id, b] of tp) { const m = s.match(r); if (m) return b.replace(/\{\d\}/g, (x, i) => { const w = one(m[1 + id.indexOf(x)], d + 1); return back && /^(Caught|A new cartoon hero makes) $/.test(b.slice(0, i)) ? G.low(w) : w; }); } return s; };
    const call = o => { for (const k in o) { const v = o[k]; if (typeof v === 'string') { if (k === 'name' || k === 'n' || k === 'momN' || k === 'dadN') names.add(v); } else if (v && typeof v === 'object') call(v); } };
    const walk = o => { for (const k in o) { if (NO.has(k)) continue; const v = o[k]; if (typeof v === 'string') { if (/^[A-ZÄÖÜ]|\s/.test(v)) { const w = one(v); if (w !== v) o[k] = w; } } else if (v && typeof v === 'object') walk(v); } }; return { one, walk: o => { call(o); walk(o); } };
  };
  G.relang = async () => {
    const s = S(), from = s.lang || 'en'; if (from === G.lang) return; let w; try { const r = await fetch('de/words.json' + (([...document.scripts].map(x => x.src.match(/\?v=\w+/)).find(Boolean)) || [''])[0]); if (!r.ok) return; w = await r.json(); } catch (e) { return; }
    if (S() !== s || (s.lang || 'en') !== from) return; G.wordSwap(w, G.lang === 'en').walk(s); s.lang = G.lang; UI.dirty = true;
  };
}
