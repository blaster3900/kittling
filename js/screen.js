/* Keeps the page itself at normal size. Safari ignores "user-scalable=no", so a pinch or a quick double tap on a button would zoom the whole
   page: the menu slides off the edge, and as the game picture swallows pinches there is no way back. Pinching belongs to the camera in the house. */
{
  const no = e => { if (e.cancelable) e.preventDefault(); }, act = { passive: false };
  for (const k of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(k, no, act);
  document.addEventListener('touchmove', e => { if (e.touches.length > 1 || e.scale && e.scale !== 1) no(e); }, act);
  document.addEventListener('dblclick', no, act);
  addEventListener('wheel', e => { if (e.ctrlKey) no(e); }, act);
  /* still zoomed (started before the page was ready, or by a screen reader gesture)? Then fit everything into the part one can see */
  let on = 0, t = 0;
  const fit = v => {
    const b = document.body, s = v && v.scale || 1; if (s < 1.02) { if (on) { on = 0; b.style.transform = b.style.transformOrigin = b.style.width = b.style.height = ''; document.documentElement.classList.remove('zoomed'); G.emit && G.emit('refit'); } return; }
    if (!on) { b.style.width = document.documentElement.clientWidth + 'px'; b.style.height = document.documentElement.clientHeight + 'px'; b.style.transformOrigin = '0 0'; document.documentElement.classList.add('zoomed'); }
    on = s; b.style.transform = `translate(${v.offsetLeft}px,${v.offsetTop}px) scale(${1 / s})`;
  };
  const calm = () => { const m = document.querySelector('meta[name=viewport]'), v = window.visualViewport; if (!m || !v || v.scale < 1.02) return; const c = m.content; m.content = c + ',minimum-scale=1'; setTimeout(() => { m.content = c; }, 60); };
  const G = window.G; G.fitView = fit; const v = window.visualViewport;
  if (v) for (const k of ['resize', 'scroll']) v.addEventListener(k, () => { fit(v); clearTimeout(t); t = setTimeout(calm, 350); });
}
