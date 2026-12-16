/* Glow pages · private view counter for Bianca (shows in Oficina → "Glow · ¿Lo abrieron?").
   One row when someone opens a page, plus: opened the doors, read to the end, tapped a link/button, time spent.
   Anonymous: a random id kept in that browser (so two devices = two people) + the kind of device. No names typed by
   the visitor, no IP. Never counts local previews or her own devices (open any ilusioninvites.com page once with ?yo=1). */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbwLSkVg670lTXk73S5B_zP-ay8Kpwj7xFRDBXJPta3QF27T_Jy1zRBG3t_n2oZhiuc/exec';
  var w = window, d = document, q;
  try { q = new URLSearchParams(location.search); } catch (e) { q = { get: function () { return null; } }; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  if (q.get('yo') === '1') ls('ilu-yo', '1'); if (q.get('yo') === '0') ls('ilu-yo', null);
  var mine = ls('ilu-yo') === '1' || !/(^|\.)ilusioninvites\.com$/.test(location.hostname) || /HeadlessChrome|bot|crawl|spider|preview|facebookexternalhit|WhatsApp/i.test(navigator.userAgent || '');
  if (mine) return;

  var ua = navigator.userAgent || '';
  var dev = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ipad' : /iPhone|iPod/.test(ua) ? 'iphone' : /Android/.test(ua) ? (/Mobile/.test(ua) ? 'android' : 'tablet') : /Macintosh/.test(ua) ? 'mac' : /Windows/.test(ua) ? 'windows' : 'otro';
  var who = String(q.get('i') || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '').slice(0, 14);
  var fuente = 'glow-' + (who ? who + '-' : '') + dev;
  var page = location.pathname.replace(/^\/|\/(index\.html)?$/g, '');
  var vid = ls('ilu-vid'); if (!vid) { vid = Math.random().toString(36).slice(2, 10); ls('ilu-vid', vid); }
  function hit(accion) {
    var b = { visita: 1, de: fuente, pagina: page, v: vid }; if (accion) b.accion = accion;
    try { fetch(API, { method: 'POST', mode: 'no-cors', credentials: 'omit', keepalive: true, body: JSON.stringify(b) }).catch(function () {}); } catch (e) {}
  }
  var once = {}; function one(a) { if (!once[a]) { once[a] = 1; hit(a); } }
  hit('');

  // the invitation: the doors open (class "opening" on the page)
  var H = d.documentElement;
  try { new MutationObserver(function () { if (/\bopening\b|\bopen(ed)?\b/.test(H.className + ' ' + (d.body ? d.body.className : ''))) one('abrio-puertas'); })
        .observe(H, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}

  // links and buttons they tap (the words on it, shortened)
  d.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a,button,[role=button]'); if (!el) return;
    var t = (el.getAttribute('aria-label') || el.textContent || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 22);
    if (t) one('toco-' + t);
  }, true);

  // read to the end
  w.addEventListener('scroll', function () { var p = (H.scrollTop + w.innerHeight) / H.scrollHeight; if (p > .5) one('leyo-mitad'); if (p > .9) one('leyo-todo'); }, { passive: true });

  // time on the page (only while it is on screen); sent when they leave or switch apps
  var spent = 0, since = d.visibilityState === 'visible' ? Date.now() : 0, sent = 0;
  function flush() {
    if (since) { spent += Date.now() - since; since = 0; }
    var s = Math.round(spent / 1000); if (s < 5 || (sent && s - sent < 10)) return; sent = s;
    hit('tiempo-' + (s < 60 ? s + 's' : Math.round(s / 60) + 'min'));
  }
  d.addEventListener('visibilitychange', function () { if (d.visibilityState === 'hidden') flush(); else since = Date.now(); });
  w.addEventListener('pagehide', flush);
})();
