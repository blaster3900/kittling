/* Passing something on: the share sheet of the phone, or the clipboard, or a box to copy from. */
{
  const UI = G.ui, { esc } = UI.h;
  G.homeUrl = () => /^https?:$/.test(location.protocol) && (/\.github\.io$/.test(location.hostname) || /^(localhost|127\.)/.test(location.hostname)) ? location.origin + location.pathname.replace(/index\.html$/, '') : '';
  UI.copy = async (t, done = 'Kopiert. Füge es jetzt in eine Nachricht ein.') => { try { await navigator.clipboard.writeText(t); G.toast(done, 'good'); return true; } catch (e) { } const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;left:-999px;top:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } a.remove(); if (ok) { G.toast(done, 'good'); return true; } UI.modal(`<h2>Kopiere das</h2><textarea class="cpy" readonly rows="6">${esc(t)}</textarea><div class="act"><button class="b" data-a="shut">Fertig</button></div>`, 'n'); const x = document.querySelector('.cpy'); x && (x.focus(), x.select()); return false; };
  /* url: 1 = the address of the game, or a full link */
  UI.share = async ({ title, text, url }) => { const u = url === 1 ? G.homeUrl() : url || ''; if (G.touch && navigator.share) { try { await navigator.share(u ? { title, text, url: u } : { title, text }); return true; } catch (e) { if (e && e.name === 'AbortError') return false; } } return UI.copy(u ? `${text}\n${u}` : text); };
}
