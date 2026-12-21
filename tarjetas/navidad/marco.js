/* the Christmas frame: draws a photo or live video inside it. Two shapes: 'cuadro' (old-school print, 1080x1350)
   and 'reel' (the picture fills the whole phone, 1080x1920, words kept above the buttons of stories/reels).
   No family name on it: the photo belongs to whoever takes it, so they can share it as their own */
var MARCO = (function () {
  var M = {}, A = {}, W = 1080, H = 1350, V = { x: 58, y: 210, w: 964, h: 860 };
  function load(n, base) { return A[n] ? Promise.resolve(A[n]) : new Promise(function (r) { var i = new Image(); i.onload = function () { A[n] = i; r(i); }; i.onerror = function () { r(null); }; i.src = base + n + '.webp'; }); }
  M.lista = function (dis, base) { var d = KIT.DIS[dis]; return Promise.all([d.tela, 'pino', 'foquitos', 'esquina'].concat(d.props).map(function (n) { return load(n, base); }).concat(D.fonts ? [D.fonts.load('400 120px GV', 'Feliz Navidad'), D.fonts.load('500 30px CZ', '2026')] : [])); };
  var D = document;
  function put(c, n, w, x, y, rot, sh) { var i = A[n]; if (!i) return; var h = w * i.height / i.width; c.save(); c.translate(x, y); c.rotate(rot || 0); if (sh !== 0) { c.shadowColor = 'rgba(20,4,0,.5)'; c.shadowBlur = 18 * M.k; c.shadowOffsetY = 10 * M.k; } c.drawImage(i, -w / 2, -h / 2, w, h); c.restore(); }
  function fondo(dis, k) { // everything that does not move is painted once
    var d = KIT.DIS[dis], b = D.createElement('canvas'); b.width = W * k; b.height = H * k; var c = b.getContext('2d'); c.scale(k, k); M.k = k;
    var t = A[d.tela]; if (t) { var s = Math.max(W / t.width, H / t.height); c.drawImage(t, (W - t.width * s) / 2, (H - t.height * s) / 2, t.width * s, t.height * s); }
    c.save(); c.globalCompositeOperation = 'destination-out'; rr(c, V); c.fill(); c.restore(); // the window
    c.lineWidth = 12; c.strokeStyle = oro(c, 0, W); rr(c, V); c.stroke(); c.lineWidth = 2; c.strokeStyle = 'rgba(90,50,10,.55)'; rr(c, { x: V.x + 6, y: V.y + 6, w: V.w - 12, h: V.h - 12 }, 12); c.stroke();
    c.lineWidth = 3; c.strokeStyle = oro(c, 0, W); rr(c, { x: 24, y: 24, w: W - 48, h: H - 48 }, 14); c.stroke();
    [[18, 0], [W - 18, 1]].forEach(function (p) { var i = A.esquina; if (!i) return; c.save(); c.translate(p[0], H - 18); c.scale(p[1] ? -1 : 1, -1); c.drawImage(i, 0, 0, 120, 120 * i.height / i.width); c.restore(); });
    // every decoration stays outside the window: nothing ever covers the photo
    if (d.top === 'pino') put(c, 'pino', 900, W / 2, 92, 0); else { put(c, 'foquitos', 940, W / 2, 75, 0); put(c, d.props[0], 150, 96, 100, -.25); put(c, d.props[1], 140, W - 92, 102, .25); }
    put(c, d.props[2], 150, 106, V.y + V.h + 112, -.2); put(c, d.props[1], 140, W - 106, V.y + V.h + 110, .22);
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '400 124px GV'; var tx = KIT.T('Feliz Navidad', 'Merry Christmas'), w = c.measureText(tx).width;
    c.shadowColor = d.claro ? 'rgba(255,255,255,.8)' : 'rgba(20,0,0,.65)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fillStyle = d.claro ? '#7A1E22' : oro(c, W / 2 - w / 2, W / 2 + w / 2); c.fillText(tx, W / 2, 1204);
    c.shadowColor = 'transparent'; c.fillStyle = d.claro ? '#6A4415' : '#F6DDAE'; if ('letterSpacing' in c) c.letterSpacing = '14px'; c.font = '500 46px CZ'; c.fillText('2026', W / 2 + 7, 1276);
    return b;
  }
  function reel(dis, k) {
    var d = KIT.DIS[dis], b = D.createElement('canvas'), h = 1920; b.width = W * k; b.height = h * k; var c = b.getContext('2d'); c.scale(k, k); M.k = k;
    var g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, 'rgba(30,8,0,.55)'); g.addColorStop(1, 'rgba(30,8,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 420);
    g = c.createLinearGradient(0, 1180, 0, h); g.addColorStop(0, 'rgba(30,8,0,0)'); g.addColorStop(.45, 'rgba(30,8,0,.62)'); g.addColorStop(1, 'rgba(30,8,0,.88)'); c.fillStyle = g; c.fillRect(0, 1180, W, h - 1180);
    c.lineWidth = 5; c.strokeStyle = oro(c, 0, W); rr(c, { x: 30, y: 30, w: W - 60, h: h - 60 }, 22); c.stroke();
    if (d.top === 'pino') { put(c, 'pino', 1240, W / 2, 120, 0); put(c, 'pino', 1240, W / 2, 1822, Math.PI); put(c, d.props[2], 210, 128, 1716, -.2); put(c, d.props[1], 190, W - 124, 1716, .22); }
    else { put(c, 'foquitos', 1160, W / 2, 150, 0); put(c, d.props[0], 220, 112, 120, -.25); put(c, d.props[1], 190, W - 106, 122, .25); put(c, d.props[2], 240, 138, 1764, -.2); put(c, d.props[1], 220, W - 130, 1764, .22); put(c, d.props[0], 160, 300, 1812, .35); put(c, d.props[0], 150, W - 296, 1816, -.3); }
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '400 150px GV'; var tx = KIT.T('Feliz Navidad', 'Merry Christmas'), w = c.measureText(tx).width;
    c.shadowColor = 'rgba(20,0,0,.8)'; c.shadowBlur = 16 * k; c.shadowOffsetY = 4 * k; c.fillStyle = oro(c, W / 2 - w / 2, W / 2 + w / 2); c.fillText(tx, W / 2, 1508);
    c.fillStyle = '#FFE9BF'; if ('letterSpacing' in c) c.letterSpacing = '16px'; c.font = '500 56px CZ'; c.fillText('2026', W / 2 + 8, 1592);
    return b;
  }
  function oro(c, a, b) { var g = c.createLinearGradient(a, 0, b, 0); [[0, '#C08B3C'], [.2, '#F8E2A4'], [.42, '#D3A04C'], [.55, '#FFF3CC'], [.75, '#CF9B47'], [1, '#F0D08A']].forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; }
  function rr(c, v, r) { r = r || 16; c.beginPath(); c.moveTo(v.x + r, v.y); c.arcTo(v.x + v.w, v.y, v.x + v.w, v.y + v.h, r); c.arcTo(v.x + v.w, v.y + v.h, v.x, v.y + v.h, r); c.arcTo(v.x, v.y + v.h, v.x, v.y, r); c.arcTo(v.x, v.y, v.x + v.w, v.y, r); c.closePath(); }
  // returns a painter: pinta(source, mirror, seconds)
  M.crear = function (cv, dis, forma) {
    var full = forma === 'reel', k = cv.width / W, H2 = full ? 1920 : H, V2 = full ? { x: 0, y: 0, w: W, h: 1920 } : V, b = (full ? reel : fondo)(dis, k), c = cv.getContext('2d'), tw = []; for (var i = 0; i < 26; i++) tw.push([40 + Math.random() * 1000, 40 + Math.random() * 130, .5 + Math.random() * .7]);
    return function (src, mirror, t) {
      c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = '#2a100a'; c.fillRect(0, 0, W, H2);
      if (src) { var sw = src.videoWidth || src.naturalWidth || src.width, sh = src.videoHeight || src.naturalHeight || src.height; if (sw) { var s = Math.max(V2.w / sw, V2.h / sh), w = sw * s, h = sh * s; c.save(); c.beginPath(); c.rect(V2.x, V2.y, V2.w, V2.h); c.clip(); c.translate(V2.x + V2.w / 2, V2.y + (V2.h - h) * .4); if (mirror) c.scale(-1, 1); c.drawImage(src, -w / 2, 0, w, h); c.restore(); } }
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(b, 0, 0); c.setTransform(k, 0, 0, k, 0, 0);
      c.globalCompositeOperation = 'lighter'; tw.forEach(function (p, i) { var q = .5 + .5 * Math.sin((t || 1) * (1.3 + i % 4 * .4) + i * 2.1), r = 26 * p[2] * (.6 + q); c.globalAlpha = .55 * q * q; c.drawImage(KIT.halo, p[0] - r, p[1] - r, r * 2, r * 2); }); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    };
  };
  return M;
})();
