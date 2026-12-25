/* Boot, main loop and saving. */
{
  const $ = id => document.getElementById(id), KEY = 'purrfect-pedigree-1', W = G.world, UI = G.ui; let live = false, last = 0, saveT = 0, uiT = 0, slow = 0, fast = 0;
  const local = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  G.save = () => { if (live) G.put(G.pack()); };
  const show = on => { if (on) G.world.view.dial(); for (const i of ['hud', 'side', 'tools', 'dock']) $(i).hidden = !on; };
  G.boot = {
    load: t => { G.unpack(t); G.relang(); G.resetAgents(); W.fresh(); W.setFocus(0); applyQ(); G.boot.live(); }, fresh: () => { G.keep.stash(); live = UI.live = false; show(false); G.newGame(); G.resetAgents(); W.fresh(); },
    live: () => { const at = G.S().at || 0; live = UI.live = true; G.keep.claim(); G.larderStart(); UI.q = []; $('modal').hidden = true; UI.busy = false; UI.stray = null; show(true); W.setTool('hand'); UI.speed = 1; UI.hud(); Object.assign(W.to, { x: .2, z: .1, d: innerWidth < 900 ? 15.5 : 16.5, az: .3, el: .8 }); const a = G.S().an; if (a) { a.ses = (a.ses || 0) + 1; if (a.l0 == null) a.l0 = G.S().lvl; } if (UI.news) UI.news(); if (UI.wake) UI.wake(at ? G.clock() - at : 0); G.save(); },
  };
  const applyQ = () => { W.q = { auto: 1, high: 1, med: .7, low: .4 }[G.S().set.q] || 1; W.resize(); };
  /* what the player is busy with: feeds the stats page */
  const doing = () => W.play.scene || W.play.trip() ? 'vet' : W.jobbing && W.jobbing() ? 'care' : G.rt.held ? 'carry' : W.build ? 'build' : W.petT > 0 ? 'pet' : (W.tool === 'laser' || W.tool === 'feather') && G.rt.toy && G.rt.toy.on ? 'toy' : UI.p ? 'panel' : 'watch';
  let petHold = 0, petting = false; // while a cat is being stroked the card on a phone ducks out of the way
  G.frame = dt => { // one step of everything; also used by tests
    if (live && !UI.busy && UI.speed) { const sp = UI.speed > 1 && (W.tub.on() || W.comb.on() && W.comb.M.press) ? 1 : UI.speed; let d = dt * sp; W.simSpeed = sp; /* hands on a cat: normal time */ while (d > 1e-6) { const h = Math.min(d, .1); G.simTick(h / G.DAY); G.stepAgents(h); d -= h; } } else W.simSpeed = 1; if (live && !document.hidden && (UI.speed || W.play.scene) && (!UI.busy || W.play.scene)) G.track(doing(), dt);
    W.update(dt); { petHold = W.petT > 0 ? 1.1 : Math.max(0, petHold - dt); const on = petHold > 0 && UI.p === 'cat'; if (on !== petting) { petting = on; document.body.classList.toggle('petting', on); } } UI.trainTick(dt); if (live && !UI.busy && !W.play.scene) G.life.tick(dt, W.focus); if (UI.lifeStep) UI.lifeStep(dt); G.audio.tick(); UI.hint(); uiT += dt; if (live && (uiT > .5 || UI.dirty)) { uiT = 0; UI.dirty = false; UI.hud(); if (!UI.busy) UI.render(); }
    saveT += dt; if (saveT > 12) { saveT = 0; G.save(); }
  };
  const loop = t => { requestAnimationFrame(loop); const raw = (t - last) / 1000; last = t; if (raw <= 0) return; const dt = Math.min(raw, .1); if (G.manual || G.other) return; try { G.frame(dt); } catch (e) { console.error(e); }
    if (G.S().set.q === 'auto' && raw < .5) { if (raw > .03) { slow += raw; fast = 0; } else if (raw < .019) { fast += raw; slow = Math.max(0, slow - raw); } if (slow > 2.2 && W.q > .35) { slow = 0; W.q = Math.max(.35, W.q - .16); W.resize(); } } };
  addEventListener('resize', () => W.resize()); let hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { G.save(); hid = G.clock(); } else if (hid && live && UI.wake && G.keep.mine) { const ms = G.clock() - hid; hid = 0; if (ms > 12e5) UI.wake(ms); } }); addEventListener('pagehide', () => G.save());
  const start = async () => {
    W.init($('view')); UI.bind(); $('bootbar').style.width = '35%'; G.newGame(); let has = false; const c = await G.keep.best(local());
    if (c) try { G.unpack(c); has = G.S().started; await Promise.race([G.relang(), new Promise(r => setTimeout(r, 3000))]); } catch (e) { G.newGame(); } G.resetAgents(); W.fresh(); applyQ(); $('bootmsg').textContent = 'Die Katzen werden gebürstet'; $('bootbar').style.width = '80%'; const t0 = performance.now(); await W.warm(); G.warmMs = performance.now() - t0; $('bootbar').style.width = '100%'; requestAnimationFrame(loop); UI.start(has ? G.S() : null);
    if (!has) { const t1 = performance.now(); while (W.portraitsPending() && performance.now() - t1 < 4000) await new Promise(r => setTimeout(r, 60)); }
    { const k = document.querySelector('#boot .kl'); if (k) { k.classList.remove('load'); k.classList.add('done'); } $('bootmsg').textContent = 'Geschafft!'; } setTimeout(() => { $('boot').style.opacity = 0; setTimeout(() => { const b = $('boot'); if (b) b.remove(); }, 420); }, 1250); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => W.rebuildHouse());
  };
  start();
}
