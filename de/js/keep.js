/* Keeping the game. Only one window writes it, nothing that got further is replaced by something older without asking,
   earlier copies stay in a drawer of their own, and photos no longer share the small box the game is saved in. */
{
  const KEY = 'purrfect-pedigree-1', OWN = 'kittling-own', PK = 'purrfect-pedigree-pics', id = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-5), ME = id(), S = () => G.S(), UI = () => G.ui;
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }, del = k => { try { localStorage.removeItem(k); } catch (e) { } };
  const within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);

  /* ---------- the drawer: c = copies of the game, p = photos ---------- */
  let dbp = null; const open = () => dbp = dbp || new Promise(ok => { try { const q = indexedDB.open('kittling-keep', 1); q.onupgradeneeded = () => { for (const s of ['c', 'p']) if (!q.result.objectStoreNames.contains(s)) q.result.createObjectStore(s); }; q.onsuccess = () => { const d = q.result; d.onclose = d.onversionchange = () => { dbp = null; try { d.close(); } catch (e) { } }; ok(d); }; q.onerror = q.onblocked = () => ok(null); } catch (e) { ok(null); } });
  const tx = async (s, m, f, again) => { const d = await open(); if (!d) return null; try { return await new Promise((ok, no) => { const t = d.transaction(s, m), r = f(t.objectStore(s)); t.oncomplete = () => ok(r && 'result' in r ? r.result : true); t.onerror = t.onabort = () => no(t.error); }); } catch (e) { dbp = null; /* a phone may close the drawer while the page sleeps */ return again ? null : tx(s, m, f, 1); } };
  const rd = k => tx('c', 'readonly', o => o.get(k)), wr = (k, v) => tx('c', 'readwrite', o => o.put(v, k)), rm = k => tx('c', 'readwrite', o => o.delete(k));

  /* ---------- squeezing ---------- */
  const pipe = async (b, s) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
  const pack = async t => { if (window.CompressionStream) try { return await pipe(new TextEncoder().encode(t), new CompressionStream('gzip')); } catch (e) { } return t; }, text = async r => typeof r.s === 'string' ? r.s : new TextDecoder().decode(await pipe(r.s, new DecompressionStream('gzip')));
  const day = at => Math.floor((at - new Date(at).getTimezoneOffset() * 6e4) / 864e5), sum = o => ({ at: o.at || 0, play: Math.round(o.an && o.an.play || 0), lvl: o.lvl, cats: o.cats.length, gid: o.gid || '', br: o.br || '' });
  const parse = t => { try { const o = JSON.parse(t); return o && o.v === 1 && Array.isArray(o.cats) && o.cats.length && o.rooms && o.started ? o : null; } catch (e) { return null; } };

  /* ---------- earlier copies: the newest state, three from the last half hour of play, the last one of each day, and what was put aside ---------- */
  let busy = 0, last = 0, ring = 0, seen = -1;
  const copy = async force => {
    if (busy || !mine || other || !UI().live || !S().started || !S().cats.length) return; if (!force && S().at === last) return; busy = 1;
    try {
      const t = G.pack(), v = { ...sum(S()), w: ME, s: await pack(t) }, o = await rd('now'); last = v.at;
      if (o) { if (o.gid !== v.gid || o.br !== v.br) await aside(o); else if (day(o.at) !== day(v.at)) await wr('d' + day(o.at), o); }
      await wr('now', v); if (seen < 0 || v.play < seen) seen = v.play; else if (v.play - seen > 600) { seen = v.play; await wr('r' + ring, v); ring = (ring + 1) % 3; }
      const ks = await tx('c', 'readonly', s => s.getAllKeys()) || [], d = ks.filter(k => k[0] === 'd').sort((a, b) => b.slice(1) - a.slice(1)).slice(5); for (const k of d) await rm(k);
    } catch (e) { } finally { busy = 0; }
  };
  const aside = async v => { const l = (await list()).filter(x => x.k[0] === 'x'); await wr('x' + Date.now().toString(36), v); for (const x of l.slice(2)) await rm(x.k); await rm('now'); };
  const list = async () => { const ks = await tx('c', 'readonly', o => o.getAllKeys()) || [], vs = await tx('c', 'readonly', o => o.getAll()) || [], out = ks.map((k, i) => ({ k, ...vs[i] })).filter(v => v.at).sort((a, b) => b.at - a.at); const no = new Set(); return out.filter(v => { const q = v.gid + v.br + v.at; return no.has(q) ? false : no.add(q); }); };

  /* ---------- one window at a time ---------- */
  let mine = false, other = false, solo = false, at = 0, warned = 0, full = 0;
  const claim = () => { mine = true; other = G.other = false; if (!set(OWN, ME)) { room(); set(OWN, ME); } solo = get(OWN) !== ME; /* nothing can be written here: then there is nobody to share with */ const e = document.getElementById('elsew'); if (e) e.remove(); if (G.audio && G.audio.rest) G.audio.rest(false); at = S().at || 0; };
  const taken = () => { if (solo || !mine) return false; const o = get(OWN); if (o == null) { set(OWN, ME); return false; } return o !== ME; };
  const lost = () => { if (other) return; other = G.other = true; if (!document.hidden) show(); };
  const show = () => { if (document.getElementById('elsew') || !UI().live) return; if (G.audio && G.audio.rest) G.audio.rest(true); const e = document.createElement('div'); e.id = 'elsew'; e.innerHTML = `<div class="md n" role="dialog" aria-modal="true"><div class="kltop">${G.brand.cat('sit')}<div>${G.brand.word()}<p>Katzen der Bero Lane</p></div></div><h2>Dein Haus ist in einem anderen Fenster offen</h2><p>Es kümmert sich immer nur ein Fenster um deine Katzen. So geht nichts verloren.</p><div class="act"><button class="b">Hier spielen</button></div></div>`; document.body.append(e); const b = e.querySelector('.b'); b.onclick = take; b.focus({ preventScroll: true }); };
  /* the newest state is in the box: loading the page again is the cleanest way to get it, and the newest version of the game with it */
  const take = () => { mine = false; const t = get(KEY); if (navigator.onLine === false && t) { try { if (UI().p) UI().close(); G.boot.load(t); } catch (e) { } return; } try { sessionStorage.setItem('kittling-go', UI().live ? UI().p || 'home' : ''); } catch (e) { } location.reload(); };
  addEventListener('storage', e => { if (e.key === OWN && e.newValue && e.newValue !== ME && mine) lost(); });
  /* a page that slept for hours wakes up with an old state in its head */
  let asleep = 0; const back = async () => {
    if (document.hidden) return; if (!UI().live) { const o = asleep && parse(get(KEY)); if (o && (o.at || 0) > (S().at || 0) + 1500) take(); return; }
    if (taken() || other) return take(); hold = 1; const n = await within(rd('now'), 1200); hold = 0; if (taken()) return take(); if (n && n.w !== ME && n.gid === S().gid && n.br === (S().br || '') && n.at > at && n.play > (S().an.play || 0)) take();
  }; let hold = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) asleep = 1; else back(); }); addEventListener('pageshow', e => { if (e.persisted) { asleep = 1; back(); } });

  /* ---------- writing ---------- */
  const room = () => { del('kittling-before-load'); if (get(PK) && !ls) pull(); };
  G.put = t => {
    if (!mine || hold) return false; if (other || taken()) { lost(); return false; }
    let ok = set(KEY, t); if (!ok) { room(); ok = set(KEY, t); } if (!ok && ls) while (!ok && pics.l.length + Object.keys(pics.m).length) { if (pics.l.length) pics.l.splice(0, 4); else delete pics.m[Object.keys(pics.m)[0]]; del(PK); ok = set(KEY, t); if (ok) set(PK, JSON.stringify(pics)); } /* the cats come before the photos */
    if (ok) { at = S().at; full = 0; return true; }
    full = 1; copy(1); if (Date.now() - warned > 9e5 && UI().live) { warned = Date.now(); UI().coach({ i: 'safe', t: 'Auf diesem Gerät ist kaum noch Platz für dein Spiel. Mach am besten gleich eine Sicherung.', b: [['Zeig mal', 'open:safe', 't']], x: 'nocoach', k: 'full', life: 40 }); } return false;
  };

  /* ---------- starting: is there a copy that got further than what is in the box? ---------- */
  const cache = async () => { if (!window.caches) return null; try { const c = await caches.open('kittling-save'), r = await c.match('./kittling-save.json'); if (!r) return null; const j = await r.json(), o = parse(j.s); return o ? { ...sum(o), at: o.at || j.at, s: j.s, app: j.app } : null; } catch (e) { return null; } };
  const best = async t => {
    const o = t && parse(t); if (!o) return t; const a = sum(o); let b = null; for (const x of await Promise.all([within(rd('now'), 1500), within(cache(), 1500)])) if (x && x.s && (!x.gid || !a.gid || x.gid === a.gid) && (x.br || '') === a.br && x.play > a.play + 45 && (!b || x.play > b.play)) b = x;
    if (!b) return t; let s; try { s = await text(b); if (!parse(s)) return t; } catch (e) { return t; }
    if (b.at >= a.at) return s; /* later and further: the last saves simply did not fit */ G.keep.further = { ...b, t: s, now: a }; return t;
  };

  /* ---------- photos ---------- */
  let pics = { m: {}, l: [] }, ready = false, ls = false, want = false;
  const old = () => { try { const p = JSON.parse(get(PK)) || {}; return { m: p.m || {}, l: p.l || [] }; } catch (e) { return { m: {}, l: [] }; } };
  const join = (p, first) => { pics.m = { ...p.m, ...pics.m }; const n = (p.l || []).filter(x => !pics.l.includes(x)); pics.l = first ? [...n, ...pics.l] : [...pics.l, ...n]; };
  const pull = async () => { const a = old(), n = Object.keys(a.m).length + a.l.length; join(a); if (!n) { if (get(PK)) del(PK); return; } await tx('p', 'readwrite', o => o.put(pics, 'all')); const b = await tx('p', 'readonly', o => o.get('all')); if (b && a.l.every(x => b.l.includes(x)) && Object.keys(a.m).every(k => b.m[k])) del(PK); else ls = true; };
  (async () => { const go = () => { ready = true; if (want) { want = false; savePics(); } if (G.ui) G.ui.dirty = true; }; setTimeout(() => { if (!ready) { ls = true; join(old()); go(); } }, 9000); const d = await open(); if (!d) { ls = true; join(old()); } else { const b = await tx('p', 'readonly', o => o.get('all')); if (b) join(b, 1); ls = false; await pull(); } go(); })();
  const savePics = () => { if (!ready) { want = true; return; } while (pics.l.length > (ls ? 24 : 60)) pics.l.shift(); if (!ls) { tx('p', 'readwrite', o => o.put(pics, 'all')); return; } for (let k = 0; k < 20; k++) { const j = JSON.stringify(pics); if (j.length < 12e5 && set(PK, j)) return; if (!pics.l.length) return; pics.l.splice(0, 4); } };
  G.pics = { get: () => pics, save: savePics };

  /* ---------- going back on purpose: a new branch, so the further copy does not push itself forward again ---------- */
  const goto = async k => { const v = await rd(k); if (!v) return false; const t = await text(v); if (!parse(t)) return false; const n = await rd('now'); if (UI().live && mine) { const p = G.pack(); await aside({ ...sum(S()), w: ME, s: await pack(p) }); } else if (n) await aside(n); G.boot.load(t); S().br = id(); G.save(); await copy(1); return true; };
  /* the start screen may have been open for hours */
  const cont = () => { const t = get(KEY), o = parse(t); if (o && (o.at || 0) > (S().at || 0) + 500 && o.gid === S().gid) G.boot.load(t); else G.boot.live(); };
  const stash = async () => { const t = get(KEY), o = parse(t); if (o) await aside({ ...sum(o), w: ME, s: await pack(t) }); };
  G.keep = { claim, copy, list, best, goto, cont, stash, stash9: aside, text, id, cache, rd, get full() { return full; }, get mine() { return mine && !other; }, get ls() { return ls; }, me: ME, pull };
}
