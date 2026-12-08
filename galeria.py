"""Builds /galeria/ — every live design on ONE page (the link sent in TikTok/Instagram DMs and shared by socios).

  ilusioninvites.com/galeria/                 all designs
  ilusioninvites.com/galeria/?c=xv            opens on one collection (bodas | xv | cumple | baby | navidad | empresas)
  ilusioninvites.com/galeria/?de=tiktok       source tag (ruta.js)      ?ref=<socio>  affiliate code (ruta.js, 90 days)
  ilusioninvites.com/galeria/?lang=en         English
The visitor can type their name: every design then opens with ?para=<name> (their name on the envelope).
Data comes from ../website/colecciones.json (same list as the collection pages). Run by build.py.
"""
import json, os, html
HERE = os.path.dirname(os.path.abspath(__file__))
data = json.load(open(os.path.join(HERE, '../website/colecciones.json'), encoding='utf-8'))
SHORT = {'bodas': 'bodas', 'xv-anos': 'xv', 'cumpleanos': 'cumple', 'baby-shower': 'baby', 'navidad': 'navidad', 'empresas': 'empresas'}
ORDER = ['bodas', 'xv-anos', 'cumpleanos', 'baby-shower', 'navidad', 'empresas']
cols = {c['slug']: c for c in data['colecciones']}
items, chips = [], []
for slug in ORDER:
    c = cols.get(slug)
    if not c or not c.get('disenos'): continue
    chips.append({'k': SHORT[slug], 'es': c['es']['nombre'], 'en': c['en']['nombre']})
    for d in c['disenos']:
        url = '/' + d['url'].replace('../', '').lstrip('/')
        items.append({'k': SHORT[slug], 'n': d['nombre'], 'p': d.get('pareja', ''), 'img': '/nuevo/img/' + d['poster'],
                      'u': url, 't': d.get('toque', ''), 'te': d.get('toque_en', '') or d.get('toque', '')})

PAGE = r"""<!DOCTYPE html>
<html lang="es"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Todas las invitaciones · Ilusión Invites</title>
<meta name="description" content="Todas nuestras invitaciones digitales en un solo lugar: bodas, XV años, cumpleaños, baby showers y más. Escribe tu nombre y ábrelas como tus invitados.">
<link rel="canonical" href="https://ilusioninvites.com/galeria/">
<meta property="og:title" content="Todas las invitaciones · Ilusión Invites"><meta property="og:description" content="Escribe tu nombre y abre cada invitación como si fueras tu invitado.">
<meta property="og:image" content="https://ilusioninvites.com/nuevo/img/ilusion-logo.jpg"><meta property="og:url" content="https://ilusioninvites.com/galeria/">
<meta name="theme-color" content="#FBF6EF">
<link rel="icon" href="/nuevo/img/sello-ilusion-oro.webp">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Great+Vibes&family=Jost:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/marca.css">
<style>
*{box-sizing:border-box} html{-webkit-text-size-adjust:100%}
body{margin:0;color:var(--ink);font-family:Jost,system-ui,sans-serif;min-height:100vh}
.wrap{max-width:1080px;margin:0 auto;padding:22px 16px 120px}
.top{display:flex;align-items:center;justify-content:space-between;gap:10px}
.top a.logo img{width:58px;height:58px;display:block;filter:drop-shadow(0 4px 8px rgba(90,60,30,.25))}
.lang{border:1px solid rgba(182,138,78,.55);background:rgba(255,255,255,.6);color:var(--gold-d);border-radius:999px;padding:7px 14px;font:500 12px Cinzel,serif;letter-spacing:.14em;cursor:pointer}
header.hero{text-align:center;margin:14px 0 18px}
.eyebrow{font:600 11px Cinzel,serif;letter-spacing:.3em;color:var(--gold);text-transform:uppercase}
h1{font:500 clamp(34px,8vw,58px)/1.04 "Cormorant Garamond",serif;margin:8px 0 2px}
h1 em{font-style:italic;background:var(--foil);-webkit-background-clip:text;background-clip:text;color:transparent}
.script{font:clamp(26px,6vw,38px) "Great Vibes",cursive;background:var(--foil);-webkit-background-clip:text;background-clip:text;color:transparent;margin:0}
.lead{color:var(--ink2);font-size:15.5px;line-height:1.55;max-width:520px;margin:10px auto 0}
.name{margin:18px auto 6px;max-width:460px;background:rgba(255,255,255,.72);border:1px solid rgba(182,138,78,.45);border-radius:22px;padding:14px 14px 12px;box-shadow:0 10px 30px rgba(120,90,50,.12);backdrop-filter:blur(6px)}
.name label{display:block;font:600 10.5px Cinzel,serif;letter-spacing:.22em;color:var(--gold-d);margin-bottom:8px}
.name input{width:100%;border:1px solid rgba(182,138,78,.5);border-radius:999px;padding:12px 18px;font:500 17px "Cormorant Garamond",serif;color:var(--ink);background:#fff;outline:none;text-align:center}
.name input:focus{border-color:var(--gold);box-shadow:0 0 0 3px rgba(233,207,149,.45)}
.name small{display:block;color:var(--ink3);font-size:12.5px;margin-top:8px}
.chips{display:flex;gap:8px;overflow-x:auto;padding:12px 2px 14px;scrollbar-width:none;justify-content:flex-start}
.chips::-webkit-scrollbar{display:none}
@media(min-width:760px){.chips{justify-content:center}}
.chip{flex:none;border:1px solid rgba(182,138,78,.5);background:rgba(255,255,255,.65);color:var(--ink2);border-radius:999px;padding:9px 16px;font:500 14px Jost,sans-serif;cursor:pointer;white-space:nowrap}
.chip b{font-weight:500;color:var(--ink3);margin-left:4px;font-size:12px}
.chip.on{background:var(--btn-gold);color:#fff;border-color:transparent;box-shadow:0 6px 16px rgba(168,120,62,.35)}
.chip.on b{color:rgba(255,255,255,.85)}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
@media(min-width:700px){.grid{grid-template-columns:repeat(3,1fr);gap:20px}}
@media(min-width:980px){.grid{grid-template-columns:repeat(4,1fr)}}
.card{display:block;text-decoration:none;color:inherit;background:rgba(255,255,255,.7);border-radius:26px 26px 18px 18px;padding:7px 7px 12px;border:1px solid rgba(182,138,78,.35);box-shadow:0 10px 26px rgba(110,80,40,.13);transition:transform .25s,box-shadow .25s}
.card:active{transform:scale(.98)}
@media(hover:hover){.card:hover{transform:translateY(-4px);box-shadow:0 18px 36px rgba(110,80,40,.2)}}
.ph{position:relative;aspect-ratio:3/5;border-radius:999px 999px 12px 12px;overflow:hidden;background:#efe5d8}
.ph img{width:100%;height:100%;object-fit:cover;object-position:center 40%;display:block}
.ph .tap{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);background:rgba(255,255,255,.88);color:var(--gold-d);font:600 9.5px Cinzel,serif;letter-spacing:.14em;padding:6px 10px;border-radius:999px;white-space:nowrap;box-shadow:0 4px 10px rgba(0,0,0,.12)}
.card h3{font:600 19px/1.1 "Cormorant Garamond",serif;margin:10px 4px 0;text-align:center}
.card p{margin:3px 4px 0;text-align:center;color:var(--ink3);font-size:12.5px;line-height:1.35}
.sec{grid-column:1/-1;text-align:center;margin:14px 0 0}
.sec span{font:600 11px Cinzel,serif;letter-spacing:.28em;color:var(--gold);text-transform:uppercase}
.sec i{display:block;width:120px;height:14px;margin:6px auto 0;background:url(/nuevo/img/divisor.webp) center/contain no-repeat;opacity:.85}
.bar{position:fixed;left:0;right:0;bottom:0;padding:10px 14px calc(10px + env(safe-area-inset-bottom));display:flex;gap:10px;justify-content:center;background:linear-gradient(rgba(251,246,239,0),rgba(251,246,239,.96) 34%);z-index:5}
.bar a{flex:1;max-width:260px;text-align:center;text-decoration:none;border-radius:999px;padding:14px 12px;font:600 14.5px Jost,sans-serif}
.bar .gold{background:var(--btn-gold);color:#fff;box-shadow:0 8px 20px rgba(168,120,62,.38)}
.bar .wa{background:#fff;color:var(--ink);border:1px solid rgba(182,138,78,.6)}
</style>
</head>
<body class="marca">
<div class="wrap">
  <div class="top">
    <a class="logo" href="/nuevo/" aria-label="Ilusión Invites"><img src="/nuevo/img/sello-ilusion-oro.webp" alt="Ilusión Invites"></a>
    <button class="lang" id="lang" type="button">ENGLISH</button>
  </div>
  <header class="hero">
    <div class="eyebrow" data-es="Ilusión Invites" data-en="Ilusión Invites">Ilusión Invites</div>
    <h1 data-es="Todas nuestras <em>invitaciones</em>" data-en="All our <em>invitations</em>">Todas nuestras <em>invitaciones</em></h1>
    <p class="script" data-es="ábrelas como tus invitados" data-en="open them like your guests will">ábrelas como tus invitados</p>
    <p class="lead" data-es="Toca cualquier diseño y vívelo en tu teléfono: el sobre, la música, los detalles. Todas se personalizan con tus nombres, fotos, colores y tu lista de invitados." data-en="Tap any design and live it on your phone: the envelope, the music, every detail. Each one is made with your names, photos, colours and guest list.">Toca cualquier diseño y vívelo en tu teléfono: el sobre, la música, los detalles. Todas se personalizan con tus nombres, fotos, colores y tu lista de invitados.</p>
    <div class="name">
      <label for="nm" data-es="ESCRIBE TU NOMBRE (OPCIONAL)" data-en="TYPE YOUR NAME (OPTIONAL)">ESCRIBE TU NOMBRE (OPCIONAL)</label>
      <input id="nm" maxlength="40" autocomplete="off" placeholder="Ej. Familia Ramírez" data-ph-es="Ej. Familia Ramírez" data-ph-en="e.g. The Smith Family">
      <small data-es="Así aparece en el sobre, como lo verán tus invitados." data-en="It appears on the envelope, just like your guests will see it.">Así aparece en el sobre, como lo verán tus invitados.</small>
    </div>
  </header>
  <nav class="chips" id="chips"></nav>
  <main class="grid" id="grid"></main>
</div>
<div class="bar">
  <a class="gold" id="crear" href="/nuevo/crear/" data-es="Quiero la mía" data-en="I want mine">Quiero la mía</a>
  <a class="wa" id="wa" href="https://wa.me/16048391163" target="_blank" rel="noopener" data-es="WhatsApp" data-en="WhatsApp">WhatsApp</a>
</div>
<script>
var ITEMS = __ITEMS__, CHIPS = __CHIPS__;
var q = new URLSearchParams(location.search);
function iluAuto() { /* first visit: a phone in Mexico opens in Spanish; elsewhere it follows the phone's languages */ var z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {} if (/^America\/(Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Bahia_Banderas|Hermosillo|Tijuana|Ensenada|Santa_Isabel)$/.test(z)) return 'es'; var a = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'es']; for (var i = 0; i < a.length; i++) if (/^es/i.test(a[i])) return 'es'; return 'en'; }
var L = (function () { var x = q.get('lang'), s = null; try { s = localStorage.getItem('ilu-lang'); } catch (e) {} return x === 'en' || x === 'es' ? x : s === 'en' || s === 'es' ? s : iluAuto(); })();
var cur = (q.get('c') || 'todas').toLowerCase(); if (cur !== 'todas' && !CHIPS.some(function (c) { return c.k === cur; })) cur = 'todas';
var nm = document.getElementById('nm');
try { nm.value = localStorage.getItem('ilu-galeria-nombre') || ''; } catch (e) {}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function link(u) {
  var p = new URLSearchParams(); var n = nm.value.trim();
  if (n) p.set('para', n); if (L === 'en') p.set('lang', 'en');
  var s = p.toString(); return u + (s ? '?' + s : '');
}
function chips() {
  var h = '<button class="chip' + (cur === 'todas' ? ' on' : '') + '" data-k="todas">' + (L === 'en' ? 'All' : 'Todas') + '<b>' + ITEMS.length + '</b></button>';
  CHIPS.forEach(function (c) { var n = ITEMS.filter(function (i) { return i.k === c.k; }).length; h += '<button class="chip' + (cur === c.k ? ' on' : '') + '" data-k="' + c.k + '">' + esc(c[L]) + '<b>' + n + '</b></button>'; });
  document.getElementById('chips').innerHTML = h;
}
function grid() {
  var h = '';
  CHIPS.forEach(function (c) {
    if (cur !== 'todas' && cur !== c.k) return;
    if (cur === 'todas') h += '<div class="sec"><span>' + esc(c[L]) + '</span><i></i></div>';
    ITEMS.filter(function (i) { return i.k === c.k; }).forEach(function (i) {
      h += '<a class="card" data-u="' + i.u + '" href="' + esc(link(i.u)) + '"><div class="ph"><img loading="lazy" src="' + i.img + '" alt="' + esc(i.n) + '"><span class="tap">' + esc(L === 'en' ? 'TAP TO OPEN' : 'TOCA PARA ABRIR') + '</span></div><h3>' + esc(i.n) + '</h3><p>' + esc(i.p) + (i.p ? ' · ' : '') + esc(L === 'en' ? i.te : i.t) + '</p></a>';
    });
  });
  document.getElementById('grid').innerHTML = h;
}
function lang() {
  document.documentElement.lang = L;
  document.querySelectorAll('[data-es]').forEach(function (e) { e.innerHTML = e.getAttribute('data-' + L); });
  nm.placeholder = nm.getAttribute('data-ph-' + L);
  document.getElementById('lang').textContent = L === 'en' ? 'ESPAÑOL' : 'ENGLISH';
  document.getElementById('crear').href = '/nuevo/crear/' + (L === 'en' ? '?lang=en' : '');
  var msg = L === 'en' ? 'Hi! I saw your invitations and I would like one for my event.' : '¡Hola! Vi sus invitaciones y quiero una para mi evento.';
  document.getElementById('wa').href = 'https://wa.me/16048391163?text=' + encodeURIComponent(msg);
  chips(); grid();
}
document.getElementById('chips').addEventListener('click', function (e) {
  var b = e.target.closest('.chip'); if (!b) return; cur = b.getAttribute('data-k'); chips(); grid();
  var u = new URL(location.href); if (cur === 'todas') u.searchParams.delete('c'); else u.searchParams.set('c', cur); history.replaceState(null, '', u);
});
document.getElementById('lang').addEventListener('click', function () { L = L === 'en' ? 'es' : 'en'; try { localStorage.setItem('ilu-lang', L); } catch (e) {} lang(); });
nm.addEventListener('input', function () {
  try { localStorage.setItem('ilu-galeria-nombre', nm.value.trim()); } catch (e) {}
  document.querySelectorAll('.card').forEach(function (a) { a.href = link(a.getAttribute('data-u')); });
});
lang();
</script>
<script src="/ruta.js"></script>
</body></html>
"""
page = PAGE.replace('__ITEMS__', json.dumps(items, ensure_ascii=False).replace('</', '<\\/')).replace('__CHIPS__', json.dumps(chips, ensure_ascii=False))
os.makedirs(os.path.join(HERE, 'galeria'), exist_ok=True)
open(os.path.join(HERE, 'galeria', 'index.html'), 'w', encoding='utf-8').write(page)
print('built galeria/ (%d designs)' % len(items))
