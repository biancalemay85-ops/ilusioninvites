/* where people stop: one mark per person and step, no names. Goes to our own counter (/api/t/paso).
   Bianca's own devices are never counted (?yo=1). PIXEL = the Meta Pixel number; empty = nothing is sent to Meta.
   These pages carry no family data; the card of a real family never loads this. */
var PASO = (function () {
  var PIXEL = '1144890151875492', w = window, q = new URLSearchParams(location.search), hechos = {};
  function L(k, v) { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch (e) { return ''; } }
  if (q.get('yo') === '1') L('ilu-yo', '1'); if (q.get('yo') === '0') try { localStorage.removeItem('ilu-yo'); } catch (e) {}
  var yo = L('ilu-yo') === '1', v = L('ilu-vid'); if (!v) { v = Math.random().toString(36).slice(2, 10); L('ilu-vid', v); }
  // the page of the test (a or b) and the video they came from stay with them until they buy
  if (/^[ab]$/.test(q.get('ab') || '')) L('ilu-ab', q.get('ab')); var de = q.get('de') || q.get('utm_content') || q.get('utm_source') || ''; if (de) L('ilu-de', de.slice(0, 40));
  var P = { yo: yo, v: v, ab: L('ilu-ab'), de: L('ilu-de') };
  if (q.has('ab') && history.replaceState) { q.delete('ab'); history.replaceState(history.state, '', location.pathname + (q + '' ? '?' + q : '') + location.hash); }
  if (PIXEL && !yo) { var f = w.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); }; w._fbq = f; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = []; var s = document.createElement('script'); s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js'; document.head.appendChild(s); f('init', PIXEL); }
  var META = { llego: 'PageView', abrio: 'ViewContent', quiero: 'AddToCart', pagar: 'InitiateCheckout' };
  // the free page (g): only for people who don't come from the test of the two pages
  P.gratis = function () { if (!P.ab) { P.ab = 'g'; L('ilu-ab', 'g'); } };
  P.meta = function (ev, datos, id) { if (w.fbq) w.fbq('track', ev, datos || {}, id ? { eventID: id } : undefined); };
  P.da = function (paso, m, n) {
    if (yo || (hechos[paso] && !n)) return; hechos[paso] = 1; if (META[paso]) P.meta(META[paso], m ? { content_ids: [m], content_type: 'product' } : {});
    try { fetch('/api/t/paso', { method: 'POST', keepalive: true, credentials: 'omit', body: JSON.stringify({ v: v, paso: paso, m: m || '', ab: P.ab, de: P.de, n: n || 1 }) }).catch(function () {}); } catch (e) {}
  };
  // seconds with the page really on screen, added up across the pages they visit
  var t0 = document.hidden ? 0 : Date.now(), ac = 0; try { ac = +sessionStorage.getItem('ilu-seg') || 0; } catch (e) {}
  function corte() { if (t0) { ac += (Date.now() - t0) / 1000; t0 = 0; try { sessionStorage.setItem('ilu-seg', ac); } catch (e) {} if (ac >= 1) P.da('segundos', '', Math.round(ac)); } }
  document.addEventListener('visibilitychange', function () { document.hidden ? corte() : t0 = t0 || Date.now(); }); w.addEventListener('pagehide', corte); w.addEventListener('pageshow', function () { t0 = t0 || Date.now(); });
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a'); if (!a) return; var h = a.getAttribute('href') || ''; if (/crear\/\?plan=fotos/.test(h)) P.da('quiero', (/[?&]m=(\w+)/.exec(h) || [])[1]); else if (/wa\.me\/16048391163/.test(h)) P.da('pregunta'); }, true);
  return P;
})();
