/* shared pieces of the Christmas cards: language, the card inside the link, the four designs, lights and snow */
var KIT = (function () {
  var D = document, quiet = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var zona = ''; try { zona = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {} var MEX = /^America\/(Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Bahia_Banderas|Hermosillo|Tijuana)$/.test(zona);
  function iluAuto() { if (MEX) return 'es'; return /^es/i.test((navigator.languages || [navigator.language])[0] || '') ? 'es' : 'en'; }
  var K = { quiet: quiet, L: 'es' };
  K.lang = function (l) { K.L = l === 'en' ? 'en' : 'es'; D.documentElement.lang = K.L; if (K.L === 'en') { D.querySelectorAll('[data-en]').forEach(function (e) { e.textContent = e.dataset.en; }); D.querySelectorAll('[data-en-ph]').forEach(function (e) { e.placeholder = e.dataset.enPh; }); D.querySelectorAll('[data-en-label]').forEach(function (e) { e.setAttribute('aria-label', e.dataset.enLabel); }); } };
  K.auto = function () { return new URLSearchParams(location.search).get('lang') || iluAuto(); };
  K.T = function (es, en) { return K.L === 'en' ? en : es; };
  K.MSJ = { es: ['Que esta Navidad tu casa se llene de risas, abrazos y mucho amor. Gracias por ser parte de mi vida.', 'Aunque hoy no estemos en la misma mesa, te llevo en mi corazón. Te extraño mucho.', 'Que no falten el calor del hogar, la salud y las personas que más quieres. ¡Feliz Navidad y próspero 2027!'],
    en: ['May your home be full of laughter, hugs and love this Christmas. Thank you for being part of my life.', 'Even if we’re not at the same table today, you are in my heart. I miss you so much.', 'Wishing you a warm home, good health and the people you love most. Merry Christmas and a happy 2027!'] };
  // the free card travels inside the link, after the # (that part never reaches any server)
  K.pack = function (o) { return btoa(String.fromCharCode.apply(null, new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  K.unpack = function (h) { try { var o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(h.replace(/-/g, '+').replace(/_/g, '/')), function (c) { return c.charCodeAt(0); }))); return o && o.p && o.d ? { p: String(o.p).slice(0, 32), d: String(o.d).slice(0, 40), m: typeof o.m === 'number' ? (K.MSJ.es[o.m] ? o.m : 0) : String(o.m || '').slice(0, 220), l: o.l === 'en' ? 'en' : 'es' } : null; } catch (e) { return null; } };
  // the four designs: table, opening picture, picture behind the letter, cloth, what hangs on the letter, what you can touch
  K.VER = ['cabana', 'noche', 'posada']; // the three on sale; 'bosque' is kept but hidden (Bianca, 2026-12-18: 3 examples, no more)
  // one purchase = one general card the family sends to everyone; or a pack of 5, each with its own name
  K.moneda = function () { return MEX ? 'mxn' : 'cad'; }; // by where they are, not by language: a Spanish phone in Canada pays in dollars
  K.precio = function (pack) { return MEX ? (pack ? '$68 MXN' : '$34 MXN') : (pack ? '$9.99 CAD' : '$4.99 CAD'); };
  K.DIS = {
    cabana: { n: ['La cabaña', 'The cabin'], f: ['mesa', 'casa', 'sala'], tela: 'tela-vino', top: 'pino', obj: 'globo', props: ['acebo', 'roja', 'pina'], cielo: 1 },
    noche: { n: ['Noche de paz', 'Silent night'], f: ['mesa-noche', 'noche-1', 'noche-2'], tela: 'tela-marfil', claro: 1, top: 'foquitos', obj: 'perla', props: ['copo', 'campana', 'perla'] },
    posada: { n: ['La posada', 'The posada'], f: ['mesa-posada', 'posada-1', 'posada-2'], tela: 'tela-vino', top: 'foquitos', obj: 'pinata', props: ['estrella', 'acebo', 'campana'] },
    bosque: { n: ['Bosque nevado', 'Snowy forest'], f: ['mesa-bosque', 'bosque-1', 'bosque-2'], tela: 'tela-verde', top: 'pino', obj: 'estrella', props: ['pina', 'acebo', 'campana'], cielo: 1 }
  };
  function soft(n, st) { var c = D.createElement('canvas'); c.width = c.height = n; var x = c.getContext('2d'), g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); st.forEach(function (s) { g.addColorStop(s[0], s[1]); }); x.fillStyle = g; x.fillRect(0, 0, n, n); return c; }
  K.halo = soft(64, [[0, 'rgba(255,244,205,1)'], [.18, 'rgba(255,208,120,.6)'], [1, 'rgba(255,140,40,0)']]);
  K.copo = soft(32, [[0, 'rgba(255,250,240,.95)'], [.45, 'rgba(255,246,230,.55)'], [1, 'rgba(255,240,220,0)']]);
  // twinkle the real bulbs of a picture (canvas.luz lies over the photo with the same object-fit)
  K.luces = function (cv, pts, t) { var w = 420, h = 747; if (cv.width !== w) { cv.width = w; cv.height = h; } var l = cv.getContext('2d'); l.clearRect(0, 0, w, h); pts.forEach(function (p, i) { var k = quiet ? .5 : .5 + .5 * Math.sin(t * (1.1 + i % 5 * .35) + i * 2.4), r = p[2] * (15 + 13 * k); l.globalAlpha = .12 + .6 * k * k; l.drawImage(K.halo, p[0] * w - r, p[1] * h - r, r * 2, r * 2); }); };
  K.nieve = function (n) { var fl = []; for (var i = 0; i < n; i++) { var z = Math.pow(Math.random(), 1.8); fl.push({ x: Math.random(), y: Math.random(), z: z, v: .025 + z * .1, s: Math.random() * 6.3 }); }
    return function (cv, t, dt) { var D2 = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W) return; if (cv.width !== Math.round(W * D2) || cv.height !== Math.round(H * D2)) { cv.width = Math.round(W * D2); cv.height = Math.round(H * D2); } var c = cv.getContext('2d'); c.setTransform(D2, 0, 0, D2, 0, 0); c.clearRect(0, 0, W, H);
      fl.forEach(function (f) { if (!quiet) f.y += f.v * dt; if (f.y > 1.04) { f.y = -.04; f.x = Math.random(); } var r = 1.4 + f.z * 6; c.globalAlpha = .4 + (1 - f.z) * .5; c.drawImage(K.copo, (f.x + Math.sin(t * .5 + f.s) * .02) * W - r, f.y * H - r, r * 2, r * 2); }); }; };
  return K;
})();
