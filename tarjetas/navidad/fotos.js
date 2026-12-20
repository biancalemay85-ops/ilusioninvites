/* photos someone tries on the free page. They stay in this phone (never sent) until the card is paid; then mi/ picks them up */
var FOTOS = (function () {
  function db() { return new Promise(function (ok, no) { var r = indexedDB.open('ilu-fotos', 1); r.onupgradeneeded = function () { r.result.createObjectStore('f'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
  function usa(modo, f) { return db().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction('f', modo), q = f(t.objectStore('f')); t.oncomplete = function () { d.close(); ok(q && q.result); }; t.onerror = t.onabort = function () { d.close(); no(t.error); }; }); }); }
  return {
    // smaller copy, right side up; a picture that can't be read is rejected
    chica: function (a) { return new Promise(function (ok, no) { var i = new Image(), u = URL.createObjectURL(a); i.onerror = function () { URL.revokeObjectURL(u); no('foto'); }; i.onload = function () { var e = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * e); c.height = Math.round(i.naturalHeight * e); var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (b) { b ? ok(b) : no('foto'); }, 'image/jpeg', .85); }; i.src = u; }); },
    // kept as plain bytes: some iPhones can't store picture files
    guarda: function (bs) { return Promise.all(bs.map(function (b) { return new Response(b).arrayBuffer(); })).then(function (l) { return usa('readwrite', function (s) { return s.put({ t: Date.now(), l: l }, 'mias'); }); }).catch(function () {}); },
    lee: function () { return usa('readonly', function (s) { return s.get('mias'); }).then(function (r) { return r && Date.now() - r.t < 7 * 864e5 ? r.l.map(function (b) { return new Blob([b], { type: 'image/jpeg' }); }) : []; }).catch(function () { return []; }); },
    borra: function () { return usa('readwrite', function (s) { return s.delete('mias'); }).catch(function () {}); }
  };
})();
