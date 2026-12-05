/* Ilusión · visitor journey ("ruta").
   1) Works out WHERE each visitor came from: the ?de= tag on the link you shared (ig-historia, fb-comentario…),
      or utm_*, or the referring site / in-app browser.
   2) Remembers the FIRST place a person came from (localStorage), so a later visit still shows the origin.
   3) Sends it to Microsoft Clarity as filters (fuente, primera_fuente, pagina, idioma) and marks key actions
      as Clarity events (clic-whatsapp, puso-fecha, palomeo, descarga-pdf, clic-crear…), so you can watch
      recordings of only the people from Facebook comments, or only those who tapped WhatsApp.
   Clarity masks what people type. No names, emails or phone numbers are sent. */
(function () {
  var CLARITY_ID = '';                       // ← Microsoft Clarity project ID goes here
  var w = window, d = document;
  // your own phone/computer: open any page once with ?yo=1 and it is never recorded (?yo=0 undoes it)
  try { var y = new URLSearchParams(location.search).get('yo'); if (y === '1') localStorage.setItem('ilu-yo', '1'); if (y === '0') localStorage.removeItem('ilu-yo'); } catch (e) {}
  try { if (localStorage.getItem('ilu-yo') === '1') CLARITY_ID = ''; } catch (e) {}

  // queue first, so tags/events set before Clarity loads are kept
  w.clarity = w.clarity || function () { (w.clarity.q = w.clarity.q || []).push(arguments); };
  if (CLARITY_ID) {
    var s = d.createElement('script'); s.async = 1; s.src = 'https://www.clarity.ms/tag/' + CLARITY_ID;
    (d.head || d.documentElement).appendChild(s);
  }
  function tag(k, v) { try { if (v) w.clarity('set', k, String(v).slice(0, 60)); } catch (e) {} }
  function ev(name) { try { w.clarity('event', name); } catch (e) {} try { if (typeof hit === 'function' && counted && (counted[name] || /^envio-formulario/.test(name))) hit({ accion: name }); } catch (e) {} }
  function store(kind, key, val) { try { if (val === undefined) return w[kind].getItem(key); w[kind].setItem(key, val); } catch (e) { return null; } }

  // ---- where did this visit come from?
  var q = new URLSearchParams(location.search);
  var ua = navigator.userAgent || '';
  var ref = d.referrer;
  try { var r0 = sessionStorage.getItem('ilu-ref'); if (r0 !== null) { ref = r0; sessionStorage.removeItem('ilu-ref'); } } catch (e) {}  // from the ilusioninvites.com → /nuevo/ hop
  var refHost = ''; try { refHost = ref ? new URL(ref).hostname.replace(/^www\./, '') : ''; } catch (e) {}
  var here = location.hostname.replace(/^www\./, '');
  var internal = refHost && refHost === here;
  var src = (q.get('de') || '').toLowerCase().replace(/[^a-z0-9\-_]/g, '').slice(0, 40);
  if (!src && q.get('utm_source')) src = [q.get('utm_source'), q.get('utm_medium')].filter(Boolean).join('-').toLowerCase();
  if (!src && !internal) {
    var app = /Instagram/.test(ua) ? 'instagram' : /FBAN|FBAV|FB_IAB|FBIOS/.test(ua) ? 'facebook' : /musical_ly|TikTok|BytedanceWebview/i.test(ua) ? 'tiktok' : '';
    src = /instagram\./.test(refHost) ? 'instagram'
        : /facebook\.|fb\.me|fb\.com/.test(refHost) ? 'facebook'
        : /google\./.test(refHost) ? 'google'
        : /bing\.|duckduckgo|yahoo\./.test(refHost) ? 'buscador'
        : /tiktok/.test(refHost) ? 'tiktok'
        : /whatsapp|wa\.me/.test(refHost) ? 'whatsapp'
        : /pinterest|pin\.it/.test(refHost) ? 'pinterest'
        : refHost ? refHost
        : app ? app                          // opened inside the Instagram / Facebook / TikTok app with no referrer
        : 'directo';                         // typed, bookmarked, or a WhatsApp/SMS link without a tag
  }
  // a new outside source starts a new "visit source"; moving between our own pages keeps it
  if (src) store('sessionStorage', 'ilu-src', src); else src = store('sessionStorage', 'ilu-src') || 'directo';
  var first = store('localStorage', 'ilu-first');
  if (!first) { first = src; store('localStorage', 'ilu-first', first); store('localStorage', 'ilu-first-date', new Date().toISOString().slice(0, 10)); }
  var visits = (+store('localStorage', 'ilu-visits') || 0) + (internal ? 0 : 1); store('localStorage', 'ilu-visits', String(visits));

  // ---- affiliate links (?ref=ana on ANY page): the code is remembered 90 days and travels with the order form;
  //      the first visit from each link (per day, per browser) is counted on the socio's private panel
  try {
    var rf = (q.get('ref') || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9_-]/g, '').slice(0, 30);
    if (rf) {
      store('localStorage', 'ilu-ref', JSON.stringify({ c: rf, t: Date.now() }));
      var last = JSON.parse(store('localStorage', 'ilu-ref-clic') || 'null');   // its own key: the home page also saves ilu-ref
      if (!last || last.c !== rf || Date.now() - last.t > 864e5) store('localStorage', 'ilu-ref-clic', JSON.stringify({ c: rf, t: Date.now() })), fetch('https://script.google.com/macros/s/AKfycbwLSkVg670lTXk73S5B_zP-ay8Kpwj7xFRDBXJPta3QF27T_Jy1zRBG3t_n2oZhiuc/exec', { method: 'POST', mode: 'no-cors', credentials: 'omit', keepalive: true, body: JSON.stringify({ socio: 'clic', c: rf }) }).catch(function () {});
      tag('socio', rf);
    }
  } catch (e) {}

  var page = location.pathname.replace(/^\/|\/$/g, '') || 'inicio';
  tag('fuente', src);
  tag('primera_fuente', first);
  tag('pagina', page.split('/')[0] === 'demos' ? 'demo' : page);
  tag('visita_num', visits > 5 ? '6+' : visits);
  tag('idioma', (store('localStorage', 'ilu-lang') || d.documentElement.lang || '').slice(0, 2));
  if (q.get('utm_campaign')) tag('campana', q.get('utm_campaign'));

  // ---- our own visit counter (works without Clarity, shows in Oficina → Hoy): one row when a visit starts and one per key action.
  //      Anonymous (a random id kept in this browser). Never counts her own devices (?yo=1) or local previews.
  var VAPI = 'https://script.google.com/macros/s/AKfycbwLSkVg670lTXk73S5B_zP-ay8Kpwj7xFRDBXJPta3QF27T_Jy1zRBG3t_n2oZhiuc/exec';
  var vid = store('localStorage', 'ilu-vid'); if (!vid) { vid = Math.random().toString(36).slice(2, 10); store('localStorage', 'ilu-vid', vid); }
  var mine = store('localStorage', 'ilu-yo') === '1' || !/(^|\.)ilusioninvites\.com$/.test(location.hostname);
  var srcLabel = (typeof rf === 'string' && rf) ? 'socio-' + rf : src;
  function hit(extra) { if (mine) return; var b = { visita: 1, de: srcLabel, pagina: page, v: vid }; for (var k in extra) b[k] = extra[k]; try { fetch(VAPI, { method: 'POST', mode: 'no-cors', credentials: 'omit', keepalive: true, body: JSON.stringify(b) }).catch(function () {}); } catch (e) {} }
  if (!internal) hit({});
  var counted = { 'clic-whatsapp': 1, 'clic-crear': 1, 'clic-pago': 1, 'abre-demo': 1, 'envio-formulario': 1 };

  // drop our ?de= tag from the address bar, so a visitor who re-shares the page doesn't carry our tag
  if (q.has('de') && history.replaceState) {
    q.delete('de'); var rest = q.toString();
    history.replaceState(history.state, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
  }

  // forms (orders, names, phones, photos): fully hidden in recordings, not just the typed text
  function maskForms() { [].forEach.call(d.querySelectorAll('form'), function (f) { f.setAttribute('data-clarity-mask', 'true'); }); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', maskForms); else maskForms();

  // ---- what did they do?
  var once = {};
  function evOnce(n) { if (!once[n]) { once[n] = 1; ev(n); } }
  d.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a,button,[data-track]');
    if (!el) return;
    if (el.getAttribute('data-track')) return ev(el.getAttribute('data-track'));
    var h = (el.getAttribute('href') || '').toLowerCase();
    if (/wa\.me|whatsapp\.com/.test(h)) return ev('clic-whatsapp');
    if (/instagram\.com/.test(h)) return ev('clic-instagram');
    if (/facebook\.com/.test(h)) return ev('clic-facebook');
    if (/\.pdf(\?|$)/.test(h)) return ev('descarga-pdf');
    if (/\/nuevo\/crear/.test(h)) return ev('clic-crear');
    if (/\/mi-evento\//.test(h)) return ev('clic-agenda');
    if (/\/pago/.test(h)) return ev('clic-pago');
    if (/\/demos\//.test(h)) return ev('abre-demo');
    if (/^mailto:/.test(h)) return ev('clic-correo');
  }, true);
  // wedding guide: date, checklist ticks, budget
  d.addEventListener('change', function (e) {
    var t = e.target; if (!t) return;
    if (t.id === 'wdate') return evOnce('puso-fecha');
    if (t.type === 'checkbox' && t.getAttribute('data-id')) return evOnce('palomeo');
    if (t.id === 'bTot' || t.id === 'bG' || t.id === 'bCur') return evOnce('uso-presupuesto');
  }, true);
  d.addEventListener('submit', function (e) { ev('envio-formulario' + (e.target && e.target.id ? '-' + e.target.id : '')); }, true);
  // how far they read (once each)
  w.addEventListener('scroll', function () {
    var h = d.documentElement, p = (h.scrollTop + w.innerHeight) / h.scrollHeight;
    if (p > .5) evOnce('leyo-mitad'); if (p > .92) evOnce('leyo-todo');
  }, { passive: true });
})();
