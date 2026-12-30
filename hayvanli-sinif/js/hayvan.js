/* 15 hayvan. Hepsi sağa bakar; (0,0) ayakların bastığı yer. İki duruş: 'yuru' (sınıfta) ve 'dik' (tribün / çember). */
var Hayvan = (function () {
  var H = {}, sin = Math.sin, cos = Math.cos, L = D.lerp, PI = Math.PI;

  H.poz = function () {
    return { m: 'yuru', t: 0, ph: 0, mv: 0, hx: 0, hy: 0, hr: 0, joy: 0, sad: 0, mad: 0, shut: 0, talk: 0, lx: 0.4, ly: 0, rear: 0,
      ear: 0, tail: 0, crest: 0.4, puff: 0, mane: 1, trunk: 0, shell: 0, spin: 0, dew: 0.3, hue: 0, wing: 0, top: 0, yuk: 0, dil: 0, boks: 0, leap: 0, mur: 0,
      lh: null, rh: null, bayrak: null, calgi: false, bt: 0 };
  };

  /* Dört ayaklı gövde */
  function dortAyak(c, s, q, kafa) {
    var hx = -q.L / 2, sx = q.L / 2, jy = -q.H - q.R * 0.1, by = -q.H - q.R * 0.72 - Math.abs(sin(s.ph)) * 3 * s.mv + s.sad * 5;
    function bacak(x, o, col) {
      var f = sin(s.ph + o) * q.H * 0.42 * s.mv, l = Math.max(0, cos(s.ph + o)) * q.H * 0.3 * s.mv;
      D.limb(c, [x, jy, x + f * 0.2 + 2, jy * 0.5, x + f, -q.w * 0.4 - l], q.w, col);
      D.e(c, x + f + q.w * 0.22, -q.w * 0.36 - l, q.w * 0.72, q.w * 0.42, q.pati || col);
      if (q.tirnak) for (var i = -1; i <= 1; i++) D.e(c, x + f + q.w * 0.3 + i * q.w * 0.36, -q.w * 0.22 - l, q.w * 0.13, q.w * 0.13, '#fff', 2);
    }
    bacak(hx + 10, PI, q.koyu);
    c.save(); c.translate(hx, jy); c.rotate(-s.rear); c.translate(-hx, -jy);
    bacak(sx - 10, 0, q.koyu);
    if (q.kuyruk) q.kuyruk(c, s, hx - q.R * 0.5, by);
    var bp = q.boyun && q.boyun(s); if (bp) D.limb(c, bp, q.boyunW, q.renk);
    D.p(c, q.yol || (q.yol = 'M' + (hx - q.R * 0.75) + ' 0 C' + (hx - q.R * 0.8) + ' ' + -q.R * 1.15 + ' ' + (hx + 10) + ' ' + -q.R * 0.95 + ' 0 ' + -q.R * 0.85 +
      ' C' + (sx - 6) + ' ' + -q.R * 1.05 + ' ' + (sx + q.R * 0.9) + ' ' + -q.R * 1.05 + ' ' + (sx + q.R * 0.75) + ' ' + q.R * 0.05 + ' C' + (sx + q.R * 0.5) + ' ' + q.R * 1.0 + ' ' + (hx - q.R * 0.55) + ' ' + q.R * 1.05 + ' ' + (hx - q.R * 0.75) + ' 0Z'), null, 0);
    c.save(); c.translate(0, by); D.p(c, q.yol, q.renk); if (q.desen) q.desen(c, s); c.restore();
    if (bp) D.line(c, bp, q.boyunW, q.renk);
    bacak(sx + 6, PI, q.renk);
    c.save(); kafa(); c.restore();
    c.restore();
    bacak(hx - 4, 0, q.renk);
  }

  /* Ayakta gövde (bayrak / çalgı tutar) */
  function dik(c, s, A) {
    var U = A.U, w = U.w || 46, h = U.h || 62, by = -h - 6, hy = (U.basY || -h * 2 - 48) + s.hy, hxx = s.hx, sal = sin(s.t * 3) * 2;
    if (U.kuyruk) U.kuyruk(c, s);
    if (U.govde) U.govde(c, s); else {
      D.e(c, -w * 0.5, -8, 21, 12, U.ayak || U.renk); D.e(c, w * 0.5, -8, 21, 12, U.ayak || U.renk);
      D.e(c, 0, by, w, h, U.renk); if (U.gobek) D.e(c, 2, by + 6, w * 0.66, h * 0.74, U.gobek, 0);
    }
    if (U.boyun) U.boyun(c, s, hxx, hy);
    c.save(); c.translate(hxx, hy); c.rotate(s.hr); A.bas(c, s); c.restore();
    var el = null, kw = U.kolW || 19, sy = by - h * 0.42, sx = w * 0.72;
    var lh = s.lh || [-w - 8, by + 12 + sal], rh = s.rh || [w + 8, by + 12 - sal];
    if (s.calgi && A.calgi) { el = A.calgi(c, s) || {}; if (el.lh) lh = el.lh; if (el.rh) rh = el.rh; }
    if (s.bayrak) { rh = [w + 14 + sin(s.t * 5) * 7, sy - 22 + cos(s.t * 5) * 3]; bayrak(c, s, rh); }
    kol(c, -sx, sy, lh, kw, U.kol || U.renk, U.el, -1); kol(c, sx, sy, rh, kw, U.kol || U.renk, U.el, 1);
    if (el && el.ust) el.ust(lh, rh);
  }
  function kol(c, x, y, h, w, col, el, k) {
    var mx = (x + h[0]) / 2 + k * 12, my = (y + h[1]) / 2 + 12;
    D.limb(c, [x, y, mx, my, h[0], h[1]], w, col); D.e(c, h[0], h[1], w * 0.62, w * 0.62, el || col, 3.5);
    D.e(c, x, y, w * 0.42, w * 0.42, col, 0);
  }
  H.kol = kol;

  /* Dalgalanan isim bayrağı: s.bayrak = {tuval, renk} */
  function bayrak(c, s, el) {
    var a = sin(s.t * 5) * 0.13, bw = 172, bh = 78, n = 10, i;
    c.save(); c.translate(el[0], el[1]); c.rotate(a);
    D.limb(c, [0, 34, 0, -152], 6, '#d9a566', 3.5);
    D.e(c, 0, -156, 7, 7, '#ffc93c', 3.5);
    var img = s.bayrak.tuval, sw = img.width / n, dw = bw / n, y0 = -148;
    c.beginPath(); for (i = 0; i <= n; i++) c[i ? 'lineTo' : 'moveTo'](3 + i * dw, y0 + sin(s.t * 6 - i * 0.55) * i * 0.75);
    for (i = n; i >= 0; i--) c.lineTo(3 + i * dw, y0 + bh + sin(s.t * 6 - i * 0.55) * i * 0.75);
    c.closePath(); c.lineWidth = 8; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke();
    for (i = 0; i < n; i++) c.drawImage(img, i * sw, 0, sw, img.height, 3 + i * dw, y0 + sin(s.t * 6 - (i + 0.5) * 0.55) * (i + 0.5) * 0.75, dw + 0.8, bh);
    c.restore();
  }
  H.bayrakTuvali = function (ad, renk) {
    var k = document.createElement('canvas'), c; k.width = 344; k.height = 156; c = k.getContext('2d');
    c.fillStyle = renk; c.fillRect(0, 0, 344, 156); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, 0, 344, 22); c.fillRect(0, 134, 344, 22);
    var p = ad.split(' ');
    if (p.length > 1 && ad.length > 10) { D.text(c, p[0], 172, 74, 62, 312, '#fff', 800); D.text(c, p.slice(1).join(' '), 172, 126, 54, 312, '#fff', 800); }
    else D.text(c, ad, 172, 104, 82, 316, '#fff', 800);
    return k;
  };

  /* --- Çalgı parçaları --- */
  function telli(c, x, y, r, k, o) {
    c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k);
    D.limb(c, [0, -20, 0, -o.sap], o.sapW || 9, o.sapRenk || '#5a3a2a', 3.5); D.rr(c, -9, -o.sap - 20, 18, 24, 5, o.bas || '#8c4a2f', 3.5);
    if (o.tip === 'baglama') D.p(c, 'M0 -34 C10 -20 30 0 30 22 C30 44 14 54 0 54 C-14 54 -30 44 -30 22 C-30 0 -10 -20 0 -34Z', o.renk);
    else if (o.tip === 'elektro') D.p(c, 'M-8 -34 C-34 -44 -40 -20 -30 -6 C-40 12 -40 40 -20 48 C-6 54 10 54 22 48 C42 38 38 12 28 -2 C44 -24 34 -40 10 -24Z', o.renk);
    else D.p(c, 'M0 -34 C22 -36 30 -18 22 -4 C16 6 34 8 34 28 C34 48 16 54 0 54 C-16 54 -34 48 -34 28 C-34 8 -16 6 -22 -4 C-30 -18 -22 -36 0 -34Z', o.renk);
    if (o.tip === 'elektro') { D.rr(c, -12, 4, 24, 8, 3, '#fff', 2.5); D.rr(c, -12, 24, 24, 8, 3, '#fff', 2.5); } else D.e(c, 0, o.tip === 'baglama' ? 16 : 8, 7, 7, '#3a2320', 2.5);
    D.line(c, [-3, -o.sap, -3, 40], 1.6, '#fff'); D.line(c, [3, -o.sap, 3, 40], 1.6, '#fff'); D.rr(c, -10, 38, 20, 5, 2, '#3a2320', 0);
    c.restore();
  }
  function davul(c, x, y, rx, h, col, kenar) {
    D.p(c, '', null, 0);
    c.beginPath(); c.moveTo(x - rx, y); c.lineTo(x - rx, y + h); c.ellipse(x, y + h, rx, rx * 0.3, 0, PI, 0, true); c.lineTo(x + rx, y); c.closePath(); D.bitir(c, col, 4);
    for (var i = -2; i <= 2; i++) D.line(c, [x + i * rx * 0.38, y + 4 + rx * 0.24, x + (i + (i % 2 ? 0.5 : -0.5)) * rx * 0.38, y + h + rx * 0.2], 2.5, kenar || '#fff');
    D.e(c, x, y, rx, rx * 0.3, '#fff7e8');
  }
  function comak(c, el, dx, dy, top) { D.limb(c, [el[0], el[1], el[0] + dx, el[1] + dy], 4, '#e2b06c', 3); D.e(c, el[0] + dx, el[1] + dy, top || 5, top || 5, '#fff7e8', 3); }
  function vur(bt, o) { return Math.abs(sin((bt + (o || 0)) * PI)); }

  /* ================= KEDİ ================= */
  H.kedi = {
    ad: 'Kedi', renk: '#8f98c4', cr: 58, yb: [82, -168], olcek: 1,
    bas: function (c, s) {
      var g = '#8f98c4', k;
      for (k = -1; k <= 1; k += 2) { c.save(); c.translate(4 + k * 36, -36); c.scale(k, 1); c.rotate(s.ear * 0.95 + sin(s.t * 2.3 + k) * 0.04); D.p(c, 'M-24 6 L2 -54 L28 8Z', g); D.p(c, 'M-10 0 L3 -34 L17 2Z', '#ffb3c6', 0); c.restore(); }
      D.p(c, 'M-62 4 C-64 -38 -34 -56 2 -56 C40 -56 70 -38 68 4 C66 34 38 50 4 50 C-32 50 -60 34 -62 4Z', g);
      D.line(c, [4, -52, 4, -34], 6, '#66709f'); D.line(c, [-12, -50, -9, -36], 5, '#66709f'); D.line(c, [20, -50, 17, -36], 5, '#66709f');
      D.line(c, [-60, 0, -44, 2], 5, '#66709f'); D.line(c, [-57, 16, -42, 14], 5, '#66709f'); D.line(c, [66, 0, 56, 2], 5, '#66709f');
      D.e(c, 14, 26, 34, 22, '#f6f3fd', 0);
      D.eyes(c, -14, 42, -4, 16, s, { lid: g, iris: '#a8d94e', slit: true, brow: '#4a5280' });
      D.mouth(c, 14, 29, 24, s, { fang: s.mad > 0.5 });
      D.p(c, 'M5 11 L23 11 L14 21Z', '#ff8fa8', 3);
      for (k = -1; k <= 1; k++) { D.line(c, [-14, 24 + k * 6, -52, 22 + k * 12], 2.5, '#fff'); D.line(c, [44, 24 + k * 6, 82, 22 + k * 12], 2.5, '#fff'); }
    },
    yuru: function (c, s, A) {
      A.q = A.q || { L: 108, H: 54, R: 42, w: 20, renk: '#8f98c4', boyunW: 44, boyun: function (s) { return [50, -80, 62, -108, A.yb[0] + s.hx - 6, A.yb[1] + s.hy + 26]; }, koyu: '#6f78a6', pati: '#f6f3fd',
        kuyruk: function (c, s, x, y) { var a = sin(s.t * (2.4 + s.mad * 9)) * (18 + s.mad * 14); D.taper(c, [x + 14, y, x - 46, y - 4, x - 54 + a * 0.4, y - 60, x - 26 + a, y - 112 + s.sad * 60], 15 + s.puff * 20, 13 + s.puff * 16, '#8f98c4'); },
        desen: function (c) { for (var i = 0; i < 4; i++) D.line(c, [-52 + i * 30, -32, -48 + i * 30, -10], 7, '#6f78a6'); } };
      dortAyak(c, s, A.q, function () { c.translate(A.yb[0] + s.hx, A.yb[1] + s.hy); c.rotate(s.hr); D.line(c, [-26, 48, 6, 60, 36, 47], 9, '#ff5b6e'); D.e(c, 6, 58, 9, 9, '#ffc93c', 3); A.bas(c, s); });
    },
    U: { renk: '#8f98c4', gobek: '#f6f3fd', ayak: '#f6f3fd', el: '#f6f3fd', kuyruk: function (c, s) { D.taper(c, [-30, -26, -90, -20, -90, -90, -66 + sin(s.t * 3) * 14, -120], 15, 13, '#8f98c4'); } },
    calgi: function (c, s) { telli(c, -22, -92, -2.2, 0.8, { sap: 74, renk: '#c8642e', tip: 'keman' }); var k = sin(s.bt * PI) * 20; return { lh: [-66, -58], rh: [48 + k, -98 + k * 0.4], ust: function (l, r) { D.line(c, [r[0] + 6, r[1] + 4, r[0] - 92, r[1] - 22], 5, INK); D.line(c, [r[0] + 6, r[1] + 4, r[0] - 92, r[1] - 22], 2, '#f2dfb8'); } }; }
  };

  /* ================= SULTAN PAPAĞANI ================= */
  H.papagan = {
    ad: 'Sultan papağanı', renk: '#aab3c6', cr: 44, yb: [6, -138], olcek: 1.08, masa: true,
    bas: function (c, s) {
      var i, cr = s.crest;
      for (i = 0; i < 4; i++) { var a = L(-2.5, -1.75, cr) - i * 0.17 * (1 - cr * 0.4) + sin(s.t * 3 + i) * 0.03, l = 58 - i * 8; D.taper(c, [4 - i * 7, -30, 4 - i * 7 + cos(a) * l * 0.4, -30 + sin(a) * l * 0.4, 4 - i * 7 + cos(a) * l * 0.8, -30 + sin(a) * l * 0.8, 4 - i * 7 + cos(a - 0.3) * l, -30 + sin(a - 0.3) * l], 13, 5, i % 2 ? '#f2cf3f' : '#ffe26a', 3.5); }
      D.e(c, 0, 0, 46 + s.puff * 5, 43 + s.puff * 5, '#ffe26a');
      D.e(c, -18, 14, 14, 13, '#ff8a3d', 0); D.e(c, 34, 14, 10, 12, '#ff8a3d', 0);
      D.eyes(c, -10, 28, -8, 12.5, s, { lid: '#ffe26a', iris: '#6a3b2a', brow: '#a8821e' });
      var o = s.talk * 11 + (s.joy > 0.5 ? 5 : 0);
      D.p(c, 'M2 14 C4 26 10 32 16 30 C18 24 20 18 20 14Z', '#6a7084', 3.5);
      c.save(); c.translate(0, o * 0.5); D.p(c, 'M4 18 C6 30 14 32 18 26 L20 18Z', '#ff7f91', 3); c.restore();
      D.p(c, 'M-2 10 C-2 -4 28 -4 27 10 C27 20 20 26 15 32 C10 24 -2 20 -2 10Z', '#8a91a6', 3.5);
    },
    yuru: function (c, s, A) {
      var uc = s.wing, f = sin(s.t * 26) * uc;
      D.taper(c, [-20, -44, -40, -20, -56, 0, -76, 16 - uc * 20], 24, 9, '#8d96ab');
      D.line(c, [-6, -14, -8, 0], 5, '#d98a8a'); D.line(c, [14, -14, 16, 0], 5, '#d98a8a');
      kanat(c, 26, -78, 1, uc, f, '#97a0b6', '#ffffff');
      D.p(c, 'M-34 -56 C-40 -104 -26 -126 4 -126 C34 -126 44 -98 38 -58 C34 -24 22 -10 2 -10 C-18 -10 -30 -26 -34 -56Z', '#c3cad8');
      D.e(c, 10, -56, 20, 32, '#dfe4ee', 0);
      kanat(c, -22, -78, -1, uc, f, '#97a0b6', '#ffffff');
      c.save(); c.translate(A.yb[0] + s.hx, A.yb[1] + s.hy); c.rotate(s.hr); A.bas(c, s); c.restore();
    },
    U: { renk: '#c3cad8', gobek: '#dfe4ee', ayak: '#d98a8a', w: 40, h: 56, basY: -148, kol: '#97a0b6', kolW: 24, kuyruk: function (c) { D.taper(c, [-16, -30, -40, -10, -60, 0, -84, 2], 24, 9, '#8d96ab'); } },
    calgi: function (c, s) { var a = sin(s.bt * PI * 2) * 12; function mk(x, y, r) { c.save(); c.translate(x, y); c.rotate(r); D.limb(c, [0, 0, 0, -24], 6, '#e2b06c', 3); D.e(c, 0, -42, 17, 21, '#ff5b6e'); D.line(c, [-14, -42, 14, -42], 5, '#ffe26a'); c.restore(); } return { lh: [-60, -96 + a], rh: [60, -96 - a], ust: function (l, r) { mk(l[0], l[1], -0.3 + a * 0.03); mk(r[0], r[1], 0.3 + a * 0.03); } }; }
  };
  function kanat(c, x, y, k, uc, f, col, alt) {
    c.save(); c.translate(x, y); c.scale(k, 1); c.rotate(uc * (-1.15 + f * 0.75) + (1 - uc) * 0.12);
    var u = L(1, 1.35, uc);
    c.scale(u, u); D.p(c, 'M-6 -14 C24 -20 34 10 30 50 C24 60 18 56 16 50 C10 58 4 52 4 44 C-4 48 -10 38 -10 28 C-14 10 -14 -8 -6 -14Z', col); D.line(c, [0, 4, 16, 14, 20, 34], 5, alt); c.restore();
  }

  /* ================= PUG ================= */
  H.pug = {
    ad: 'Pug', renk: '#e8c697', cr: 58, yb: [72, -152], olcek: 1.05,
    bas: function (c, s) {
      var g = '#e8c697', m = '#4d3f4b';
      D.p(c, 'M-60 4 C-66 -36 -36 -56 4 -56 C44 -56 72 -36 68 4 C68 38 40 54 6 54 C-30 54 -58 38 -60 4Z', g);
      D.e(c, 14, 24, 42, 30, m, 0);
      D.eyes(c, -18, 46, -2, 18, s, { lid: s.mad > 0.4 ? g : m, iris: '#4a2a18', rx: 0.96, brow: '#7a5a3a', by: 1.35 });
      D.line(c, [-12, -40, 4, -32, 14, -38], 4, '#a57f55'); D.line(c, [14, -38, 24, -32, 40, -40], 4, '#a57f55'); D.line(c, [2, -26, 14, -20, 26, -26], 4, '#a57f55');
      if (s.dil > 0.05) { D.p(c, 'M6 34 C4 ' + Math.round(50 + s.dil * 16) + ' 26 ' + Math.round(50 + s.dil * 16) + ' 24 34Z', '#ff7f91', 3.5); }
      D.mouth(c, 14, 32, 34, s, { lw: 5 });
      if (s.joy < 0.5 && s.mad < 0.5) D.line(c, [14, 18, 14, 30], 4);
      D.e(c, 14, 14, 12, 8, '#1d1622', 0); D.e(c, 10, 11, 3, 2, '#fff', 0);
      for (var k = -1; k <= 1; k += 2) { c.save(); c.translate(4 + k * 44, -40); c.scale(k, 1); c.rotate(-s.ear * 0.5 + sin(s.t * 3) * 0.03); D.p(c, 'M-10 -8 C10 -14 26 -4 28 26 C16 34 0 22 -10 -8Z', m); c.restore(); }
    },
    yuru: function (c, s, A) {
      A.q = A.q || { L: 92, H: 44, R: 50, w: 22, renk: '#e8c697', boyunW: 58, boyun: function (s) { return [38, -78, 50, -100, A.yb[0] + s.hx - 6, A.yb[1] + s.hy + 26]; }, koyu: '#c9a475',
        kuyruk: function (c, s, x, y) { c.save(); c.translate(x + 6, y - 22); c.rotate(-0.5 + sin(s.t * (6 + s.joy * 14)) * (0.12 + s.joy * 0.3) - s.sad * 1.2); c.beginPath(); c.arc(-8, -10, 14, 0.8, 5.6); c.lineWidth = 22; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 14; c.strokeStyle = '#e8c697'; c.stroke(); c.restore(); } };
      dortAyak(c, s, A.q, function () { c.translate(A.yb[0] + s.hx, A.yb[1] + s.hy); c.rotate(s.hr); D.line(c, [-30, 50, 4, 66, 40, 50], 10, '#3f7fe0'); A.bas(c, s); });
    },
    U: { renk: '#e8c697', gobek: '#f7e6cb', w: 50, h: 58, basY: -160 },
    calgi: function (c, s) { davul(c, 4, -66, 44, 36, '#e23d50', '#ffe26a'); return { lh: [-36, -96 - vur(s.bt) * 16], rh: [46, -96 - vur(s.bt, 0.5) * 16], ust: function (l, r) { comak(c, l, 26, 24 - vur(s.bt) * 8); comak(c, r, -24, 24 - vur(s.bt, 0.5) * 8); } }; }
  };

  /* ================= ZÜRAFA ================= */
  function zurafaBoyun(c, p, w0, w1) {
    D.taper(c, p, w0, w1, '#f8cb5c', 4, 18);
    [[0.12, 7, 9], [0.27, -8, 9], [0.42, 6, 8], [0.57, -6, 8], [0.72, 5, 7], [0.86, -4, 6]].forEach(function (b) { var q = D.bez(p, b[0]); D.e(c, q[0] + b[1], q[1], b[2], b[2] * 1.05, '#bf763c', 0); });
  }
  H.zurafa = {
    ad: 'Zürafa', renk: '#f8cb5c', cr: 44, yb: [96, -352], olcek: 1,
    bas: function (c, s) {
      var g = '#f8cb5c', k;
      for (k = -1; k <= 1; k += 2) { c.save(); c.translate(6 + k * 36, -14); c.scale(k, 1); c.rotate(-0.25 + s.ear * 0.8 + sin(s.t * 2.6 + k) * 0.08); D.p(c, 'M-4 -10 C16 -26 38 -20 44 -6 C34 8 12 10 -4 8Z', g); D.p(c, 'M4 -4 C16 -14 28 -12 34 -5 C26 2 14 4 4 2Z', '#ffc9b3', 0); c.restore(); }
      for (k = -1; k <= 1; k += 2) { D.limb(c, [8 + k * 14, -38, 8 + k * 17, -64], 8, g, 3.5); D.e(c, 8 + k * 17, -68, 9, 9, '#8a4b2a', 3.5); }
      D.p(c, 'M-34 -8 C-36 -40 -12 -48 8 -48 C28 -48 50 -40 48 -8 C46 6 44 12 44 24 C44 46 28 52 12 52 C-6 52 -24 46 -24 24 C-24 12 -32 6 -34 -8Z', g);
      D.e(c, 12, 30, 31, 21, '#fdebc0', 0);
      D.eyes(c, -10, 30, -10, 14, s, { lid: g, iris: '#5b3a1e', brow: '#a8632c' });
      if (s.joy < 0.55) for (k = -1; k <= 1; k += 2) { D.line(c, [10 + k * 31, -16, 10 + k * 38, -21], 3); D.line(c, [10 + k * 31, -11, 10 + k * 39, -13], 3); }
      D.e(c, 4, 22, 3, 4, '#8a4b2a', 0); D.e(c, 22, 22, 3, 4, '#8a4b2a', 0);
      D.mouth(c, 13, 34, 26, s);
    },
    yuru: function (c, s, A) {
      A.q = A.q || { L: 104, H: 122, R: 38, w: 17, renk: '#f8cb5c', koyu: '#dba945', pati: '#8a4b2a',
        kuyruk: function (c, s, x, y) { var a = sin(s.t * 3) * 10; D.limb(c, [x + 10, y + 4, x - 24, y + 14, x - 20 + a, y + 62], 6, '#f8cb5c'); D.e(c, x - 20 + a, y + 68, 9, 12, '#8a4b2a'); },
        desen: function (c) { [[-60, -4, 12], [-34, -18, 11], [-30, 12, 10], [-4, -12, 12], [2, 16, 9], [26, -18, 10], [32, 10, 11]].forEach(function (b) { D.e(c, b[0], b[1], b[2], b[2] * 0.85, '#bf763c', 0); }); } };
      dortAyak(c, s, A.q, function () {
        var hx = A.yb[0] + s.hx, hy = A.yb[1] + s.hy, k = D.clamp((hy + 352) / 150, 0, 1);
        var p = [52, -138, L(62, 40, k), L(-220, -330, k), hx - L(20, 40, k), hy + L(70, -90, k), hx - 6, hy + 14];
        zurafaBoyun(c, p, 50, 38); D.e(c, 48, -146, 30, 26, '#f8cb5c', 0); D.e(c, 44, -150, 9, 9, '#bf763c', 0); c.translate(hx, hy); c.rotate(s.hr); A.bas(c, s);
      });
    },
    U: { renk: '#f8cb5c', gobek: '#fdebc0', ayak: '#8a4b2a', el: '#8a4b2a', w: 42, h: 58, basY: -214, boyun: function (c, s, hx, hy) { zurafaBoyun(c, [0, -92, -4, -130, hx, hy + 60, hx, hy + 16], 46, 36); } },
    calgi: function (c, s) { D.taper(c, [16, -150, 30, -120, 4, -60, 26, -44], 7, 16, '#ffc93c'); D.taper(c, [26, -44, 48, -30, 58, -54, 62, -84], 16, 42, '#ffc93c'); D.e(c, 62, -88, 21, 8, '#c98a1e'); for (var i = 0; i < 4; i++) D.e(c, 20 + i, -118 + i * 18, 4, 4, '#fff', 2.5); return { lh: [6, -106], rh: [28, -72 + vur(s.bt * 2) * 6] }; }
  };

  /* ================= FİL ================= */
  H.fil = {
    ad: 'Fil', renk: '#93a9dc', cr: 58, yb: [96, -212], olcek: 1.04,
    bas: function (c, s) {
      var g = '#93a9dc', f = 1 - Math.abs(sin(s.t * (2.2 + s.mad * 11 + s.joy * 6))) * (0.12 + s.mad * 0.3 + s.joy * 0.15), k, T = s.trunk;
      c.save(); c.translate(-38, -6); c.scale(f, 1); D.p(c, 'M6 -46 C-30 -72 -74 -46 -72 -2 C-70 42 -40 64 -14 50 C6 40 10 20 8 0Z', g); D.p(c, 'M-4 -34 C-30 -50 -58 -32 -57 -2 C-56 28 -36 44 -18 36 C-4 28 -2 10 -2 -4Z', '#f5bfd0', 0); c.restore();
      c.save(); c.translate(48, -6); c.scale(f, 1); D.p(c, 'M-6 -44 C24 -66 60 -44 58 -2 C56 38 32 58 12 46 C-4 36 -8 18 -6 0Z', g); D.p(c, 'M4 -30 C24 -44 46 -28 45 -2 C44 24 28 36 14 30Z', '#f5bfd0', 0); c.restore();
      D.p(c, 'M-52 0 C-54 -40 -28 -60 6 -60 C40 -60 64 -40 62 0 C60 34 40 50 6 50 C-28 50 -50 34 -52 0Z', g);
      D.mouth(c, -10, 34, 30, s);
      D.p(c, 'M-4 24 C-8 38 -4 46 2 50 C6 42 8 32 8 24Z', '#fffdf5', 3); D.p(c, 'M38 24 C44 36 40 44 34 48 C28 40 26 32 26 24Z', '#fffdf5', 3);
      D.eyes(c, -16, 40, -10, 14.5, s, { lid: g, iris: '#4a3a6a', brow: '#5a6ea6' });
      D.cheek(c, -30, 14, 11, '#ff8fb0', 0.5); D.cheek(c, 50, 14, 9, '#ff8fb0', 0.5);
      var w = sin(s.t * 2.4) * 6 * (1 - T);
      var p = [14, 4, L(22, 34, T), L(50, 54, T), L(8 + w, 112, T), L(84, 40, T), L(34 + w * 1.6, 104, T), L(98, -30, T)];
      D.taper(c, p, 36, 20, g, 4, 18);
      for (k = 1; k < 6; k++) { var q = D.bez(p, k * 0.15); D.line(c, [q[0] - 9 + T * 4, q[1] - T * 7, q[0] + 9 - T * 4, q[1] + T * 7], 2.5, '#6f86bd'); }
      D.e(c, p[0], p[1] - 9, 19, 13, g, 0);
      s.hortum = [p[6], p[7]];
      if (s.trompet) { c.save(); c.translate(p[6], p[7]); c.rotate(-0.35); D.limb(c, [0, 0, 46, 0], 9, '#ffc93c', 3.5); D.rr(c, 12, -4, 26, 18, 8, null, 5); D.p(c, 'M44 -5 C58 -8 66 -18 72 -26 L72 26 C66 18 58 8 44 5Z', '#ffc93c'); c.restore(); }
      D.p(c, 'M2 -58 C0 -70 -8 -74 -14 -72 M6 -58 C8 -72 6 -78 0 -82 M12 -58 C16 -68 22 -72 26 -70', null, 4);
    },
    yuru: function (c, s, A) {
      A.q = A.q || { L: 116, H: 66, R: 60, w: 38, renk: '#93a9dc', koyu: '#7389bf', tirnak: true, boyunW: 78, boyun: function (s) { return [48, -118, 70, -148, A.yb[0] + s.hx - 14, A.yb[1] + s.hy + 10]; }, kuyruk: function (c, s, x, y) { var a = sin(s.t * 4) * 12; D.limb(c, [x + 6, y - 6, x - 28, y + 10, x - 24 + a, y + 56], 7, '#93a9dc'); D.e(c, x - 24 + a, y + 62, 7, 11, '#4f5f94'); } };
      dortAyak(c, s, A.q, function () { c.translate(A.yb[0] + s.hx, A.yb[1] + s.hy); c.rotate(s.hr); A.bas(c, s); });
    },
    U: { renk: '#93a9dc', gobek: '#b9c8ee', w: 58, h: 64, basY: -176, kolW: 26 },
    calgi: function (c, s) { return { lh: [-70, -70 + sin(s.bt * PI) * 10], rh: [74, -74 - sin(s.bt * PI) * 10] }; }
  };

  /* ================= ASLAN ================= */
  H.aslan = {
    ad: 'Aslan', renk: '#f6bf4f', cr: 78, yb: [84, -188], olcek: 1,
    bas: function (c, s) {
      var i, a, M = s.mane, n = 13, wob;
      for (i = 0; i < n; i++) { a = i / n * PI * 2; wob = 1 + sin(s.t * 5 + i * 2) * 0.03; D.e(c, 6 + cos(a) * 62 * M * wob, sin(a) * 60 * M * wob, 27 * M, 27 * M, '#c2592c', 8); }
      for (i = 0; i < n; i++) { a = i / n * PI * 2; wob = 1 + sin(s.t * 5 + i * 2) * 0.03; D.e(c, 6 + cos(a) * 62 * M * wob, sin(a) * 60 * M * wob, 27 * M, 27 * M, '#c2592c', 0); }
      D.e(c, 6, 0, 66 * M, 64 * M, '#c2592c', 0); D.e(c, 6, 0, 64, 61, '#a34421', 0);
      D.e(c, -34, -44, 17, 17, '#f6bf4f'); D.e(c, -33, -42, 9, 9, '#ffb59a', 0); D.e(c, 48, -44, 17, 17, '#f6bf4f'); D.e(c, 47, -42, 9, 9, '#ffb59a', 0);
      D.p(c, 'M-46 -2 C-48 -36 -24 -50 8 -50 C40 -50 62 -36 60 -2 C58 30 38 48 8 48 C-22 48 -44 30 -46 -2Z', '#f6bf4f');
      D.e(c, 14, 24, 33, 22, '#fff0d2', 0);
      D.eyes(c, -14, 40, -8, 14.5, s, { lid: '#f6bf4f', iris: '#a8671e', brow: '#a34421', blw: 8, browAlways: true, by: 1.6 });
      D.mouth(c, 14, 28, 34, s, { fang: true });
      D.p(c, 'M0 6 C6 2 22 2 28 6 C26 16 18 20 14 20 C10 20 2 16 0 6Z', '#7a3b2e', 3);
      [[-6, 22], [-2, 30], [32, 22], [28, 30]].forEach(function (q) { D.e(c, q[0], q[1], 2.2, 2.2, '#a8784a', 0); });
    },
    yuru: function (c, s, A) {
      A.q = A.q || { L: 112, H: 60, R: 48, w: 26, renk: '#f6bf4f', koyu: '#d99c34', boyunW: 60, boyun: function (s) { return [48, -92, 62, -118, A.yb[0] + s.hx - 12, A.yb[1] + s.hy + 20]; },
        kuyruk: function (c, s, x, y) { var a = sin(s.t * (2.4 + s.mad * 8)) * 20; D.taper(c, [x + 12, y, x - 46, y + 6, x - 62, y - 40 + s.sad * 50, x - 44 + a, y - 78 + s.sad * 80], 12, 9, '#f6bf4f'); D.e(c, x - 44 + a, y - 84 + s.sad * 82, 15, 17, '#c2592c'); } };
      dortAyak(c, s, A.q, function () { c.translate(A.yb[0] + s.hx, A.yb[1] + s.hy); c.rotate(s.hr); A.bas(c, s); });
    },
    U: { renk: '#f6bf4f', gobek: '#fff0d2', w: 48, h: 62, basY: -176, kolW: 22, kuyruk: function (c, s) { D.taper(c, [-30, -24, -80, -14, -92, -60, -78 + sin(s.t * 3) * 14, -92], 12, 9, '#f6bf4f'); D.e(c, -78 + sin(s.t * 3) * 14, -98, 14, 16, '#c2592c'); } },
    calgi: function (c, s) { telli(c, 6, -64, 1.15, 0.92, { sap: 92, renk: '#e23d50', tip: 'elektro', sapRenk: '#f2dfb8', bas: '#e23d50' }); return { lh: [70, -96], rh: [-4, -62 + sin(s.bt * PI * 2) * 10] }; }
  };

  /* ================= TAVŞAN ================= */
  H.tavsan = {
    ad: 'Tavşan', renk: '#fbf5fb', cr: 50, yb: [32, -140], olcek: 1.16,
    bas: function (c, s) {
      var k, g = '#fbf5fb', e = s.ear;
      for (k = -1; k <= 1; k += 2) { var w = sin(s.t * 3 + k) * 3, x = 4 + k * 20, X = x + k * L(8, 62, e) + w, Y = L(-128, 6, e); var p = [x, -36, x + k * 2, L(-78, -66, e), X, L(-100, -60, e), X, Y]; D.taper(c, p, 24, 26, g); D.taper(c, [x + k, L(-52, -46, e), x + k * 4, L(-82, -62, e), X, L(-100, -50, e), X, Y], 9, 13, '#ffb3c6', 0); }
      D.p(c, 'M-50 2 C-52 -32 -28 -46 4 -46 C36 -46 60 -32 58 2 C56 32 34 44 4 44 C-26 44 -48 32 -50 2Z', g);
      D.cheek(c, -26, 18, 12, '#ff9db5', 0.65); D.cheek(c, 42, 18, 11, '#ff9db5', 0.65);
      D.eyes(c, -14, 34, -6, 14.5, s, { lid: g, iris: '#a8456a', brow: '#b9a3bd' });
      if (s.mad < 0.6) D.rr(c, 4, 26, 13, 12 + s.talk * 6, 3, '#fff', 3);
      D.mouth(c, 11, 24, 24, s, { teeth: true });
      var n = sin(s.t * 14) * 1.5; D.p(c, 'M4 10 L18 10 L11 18Z', '#ff7fa0', 3); D.line(c, [-22, 14 + n, -48, 10 + n], 2.5, '#cdbbd2'); D.line(c, [-22, 20 + n, -46, 24 + n], 2.5, '#cdbbd2'); D.line(c, [44, 14 + n, 70, 10 + n], 2.5, '#cdbbd2'); D.line(c, [44, 20 + n, 68, 24 + n], 2.5, '#cdbbd2');
    },
    yuru: function (c, s, A) {
      var g = '#fbf5fb', u = s.mv; /* mv = havada gerilme */
      D.e(c, -62, -50, 19, 19, '#ffffff');
      D.limb(c, [22, -48, 30 + u * 14, -30, 32 + u * 30, -10 - u * 12], 17, '#e3d6e8');
      c.save(); c.rotate(-u * 0.12); D.p(c, 'M-60 -44 C-62 -88 -24 -102 4 -100 C40 -98 50 -64 42 -34 C36 -12 -8 -6 -34 -10 C-52 -14 -60 -24 -60 -44Z', g); D.e(c, 20, -48, 18, 30, '#fff', 0); c.restore();
      D.limb(c, [18, -46, 24 + u * 16, -28, 24 + u * 32, -9 - u * 10], 17, g);
      var th = s.yuk; /* ayak vurma */
      D.e(c, -26, -40, 30, 27, g); c.save(); c.translate(-44, -10); c.rotate(u * 0.7 - th * 0.55); D.e(c, 24, 0, 34, 11, g); c.restore();
      c.save(); c.translate(A.yb[0] + s.hx, A.yb[1] + s.hy); c.rotate(s.hr); A.bas(c, s); c.restore();
    },
    U: { renk: '#fbf5fb', gobek: '#ffe3ec', w: 42, h: 54, basY: -148, kuyruk: function (c) { D.e(c, -42, -34, 16, 16, '#fff'); } },
    calgi: function (c, s) { var a = sin(s.bt * PI * 2) * 0.35; return { lh: [-54, -84 + a * 14], rh: [54, -112 + a * 20], ust: function (l, r) { c.save(); c.translate(r[0] + 16, r[1] - 14); c.rotate(a); D.e(c, 0, 0, 32, 32, '#e2a04a'); D.e(c, 0, 0, 23, 23, '#fff7e8'); for (var i = 0; i < 6; i++) D.e(c, cos(i * 1.047) * 28, sin(i * 1.047) * 28, 5.5, 5.5, '#ffe26a', 2.5); c.restore(); } }; }
  };

  /* ================= KAPLUMBAĞA ================= */
  function kabuk(c, rx, ry) {
    D.p(c, 'M-86 0 C-88 -92 -46 -104 -10 -104 C28 -104 68 -90 66 0Z', '#3d9a8b');
    D.p(c, 'M-34 -58 L-12 -76 L12 -58 L4 -32 L-26 -32Z', '#66c2ad', 3.5); D.line(c, [-34, -58, -66, -66], 3.5); D.line(c, [12, -58, 48, -68], 3.5); D.line(c, [-12, -76, -12, -103], 3.5); D.line(c, [-26, -32, -38, -2], 3.5); D.line(c, [4, -32, 18, -2], 3.5);
    D.rr(c, -94, -10, 168, 20, 10, '#e9c46a');
  }
  H.kaplumbaga = {
    ad: 'Kaplumbağa', renk: '#86cc6c', cr: 40, yb: [104, -140], olcek: 1.12,
    bas: function (c, s) {
      var g = '#86cc6c';
      D.p(c, 'M-40 0 C-42 -28 -22 -40 4 -40 C32 -40 50 -26 50 -2 C50 26 30 38 4 38 C-22 38 -38 26 -40 0Z', g);
      D.e(c, -22, -24, 6, 4, '#6cb155', 0); D.e(c, 2, -31, 7, 4, '#6cb155', 0);
      D.eyes(c, -10, 28, -8, 14, s, { lid: '#74bb5b', iris: '#3a2a1e', brow: '#3f7a35' });
      D.cheek(c, -24, 12, 9, '#ff8f7a', 0.55); D.cheek(c, 40, 12, 7, '#ff8f7a', 0.55);
      D.e(c, 6, 8, 1.8, 2.4, '#3f7a35', 0); D.e(c, 16, 8, 1.8, 2.4, '#3f7a35', 0); D.mouth(c, 11, 18, 30, s);
    },
    yuru: function (c, s, A) {
      var g = '#86cc6c', k = '#66ab50', sh = 1 - s.shell, i, X = [-58, 34], b;
      function bacak(x, o, col) { var f = sin(s.ph + o) * 13 * s.mv, l = Math.max(0, cos(s.ph + o)) * 9 * s.mv; if (sh < 0.05) return; D.limb(c, [x, -38, x + f, L(-38, -13, sh) - l], 25, col); D.e(c, x + f + 4, L(-38, -10, sh) - l, 17, 10, col); }
      bacak(X[0] + 16, PI, k); bacak(X[1] + 14, 0, k);
      if (sh > 0.05) D.p(c, 'M-82 -34 L-108 -22 L-82 -20Z', g);
      var hx = L(52, A.yb[0] + s.hx, sh), hy = L(-52, A.yb[1] + s.hy, sh);
      if (sh > 0.05) D.taper(c, [30, -44, 78, -40, hx - 24, hy + 70, hx - 4, hy + 12], 40, 30, g);
      c.save(); c.translate(0, -32); kabuk(c); c.restore();
      if (s.shell > 0.5) { D.e(c, 50, -46, 24, 20, '#1b1426'); D.e(c, 44, -48, 5, s.mad > 0.4 ? 4 : 7, '#fff', 0); D.e(c, 58, -48, 5, s.mad > 0.4 ? 4 : 7, '#fff', 0); D.e(c, 45, -47, 2.4, 3, INK, 0); D.e(c, 59, -47, 2.4, 3, INK, 0); if (s.mad > 0.3) { D.line(c, [37, -58, 49, -51], 4, '#ff6b5e'); D.line(c, [66, -58, 53, -51], 4, '#ff6b5e'); } }
      else { D.taper(c, [40, -58, 74, -54, hx - 20, hy + 60, hx - 4, hy + 12], 26, 26, g, 0); c.save(); c.translate(hx, hy); c.scale(L(0.5, 1, sh), L(0.5, 1, sh)); c.rotate(s.hr); A.bas(c, s); c.restore(); }
      bacak(X[0], 0, g); bacak(X[1], PI, g);
    },
    U: { renk: '#86cc6c', gobek: '#f3e2a4', w: 40, h: 54, basY: -146, kuyruk: function (c) { D.e(c, -10, -62, 58, 60, '#3d9a8b'); D.e(c, -10, -62, 50, 52, '#66c2ad', 0); } },
    calgi: function (c, s) { D.rr(c, -56, -62, 112, 12, 5, '#8c4a2f'); ['#ff5b6e', '#ff9f43', '#ffe26a', '#54d18c', '#4aa8e0', '#a77bea'].forEach(function (r, i) { D.rr(c, -54 + i * 18.4, -84 + i * 2, 15, 36 - i * 4, 4, r, 3); }); return { lh: [-34 + sin(s.bt * 2) * 14, -104 - vur(s.bt) * 14], rh: [36 + sin(s.bt * 3) * 14, -104 - vur(s.bt, 0.5) * 14], ust: function (l, r) { comak(c, l, 14, 26, 7); comak(c, r, -12, 26, 7); } }; }
  };

  /* ================= YUNUS ================= */
  function dalga(c, s, w, h) {
    var i, n = 30, x, y; c.save(); c.globalAlpha *= 0.94; c.beginPath(); c.moveTo(-w, 6);
    for (i = 0; i <= n; i++) { x = -w + 2 * w * i / n; y = -Math.pow(cos((i / n - 0.5) * PI), 0.8) * h + sin(s.t * 6 + i * 0.62) * 4; c.lineTo(x, i === 0 || i === n ? 6 : y); }
    c.quadraticCurveTo(0, 22, -w, 6); c.closePath(); D.bitir(c, '#4fb9ea', 4); c.restore();
    D.line(c, [-w * 0.6 + sin(s.t * 3) * 6, -h * 0.35, -w * 0.4, -h * 0.55, -w * 0.15 + sin(s.t * 3) * 6, -h * 0.35], 4, '#d8f3ff'); D.line(c, [w * 0.12 + sin(s.t * 3) * 6, -h * 0.3, w * 0.32, -h * 0.5, w * 0.55 + sin(s.t * 3) * 6, -h * 0.28], 4, '#d8f3ff');
  }
  H.yunus = {
    ad: 'Yunus balığı', renk: '#5aa2e6', cr: 74, yb: [8, -190], olcek: 1.03,
    bas: function (c, s) {
      var g = D.mix('#5aa2e6', '#e8545c', s.mad * 0.75);
      var o = s.talk * 10 + (s.joy > 0.5 ? 7 : 0);
      D.p(c, 'M34 12 C60 ' + Math.round(16 + o) + ' 86 ' + Math.round(20 + o) + ' 88 ' + Math.round(26 + o) + ' C80 ' + Math.round(38 + o) + ' 50 40 30 34Z', '#ffd9e0');
      D.e(c, 0, 0, 54, 50, g);
      D.p(c, 'M34 -10 C56 -8 92 2 94 14 C92 24 60 26 34 24 C26 10 28 -4 34 -10Z', g); D.e(c, 34, 6, 16, 14, g, 0);
      D.p(c, 'M-30 38 C-10 22 20 24 40 24 C30 44 -6 54 -30 38Z', '#e6f4ff', 0);
      D.eyes(c, -14, 26, -8, 13, s, { lid: g, iris: '#24406e', brow: '#2f5f9e' });
      D.cheek(c, -26, 12, 9, '#ff9db5', 0.55);
      if (s.sad > 0.4 || s.mad > 0.4) D.line(c, [44, 28, 58, 18, 74, 26], 4);
      D.e(c, -6, -46, 7, 3, '#2f5f9e', 0);
    },
    yuru: function (c, s, A) {
      var g = D.mix('#5aa2e6', '#e8545c', s.mad * 0.75), g2 = D.mix('#3f86cc', '#c23b46', s.mad * 0.75), hx, hy, p;
      if (s.leap > 0.5) {
        p = [-128, 26, -84, -22, -30, -34, 30, -8]; c.save(); c.translate(0, -90);
        c.save(); c.translate(-130, 28); c.rotate(-0.5 + sin(s.t * 12) * 0.25); D.p(c, 'M10 0 C-10 -8 -34 -36 -46 -34 C-44 -16 -30 -4 -28 2 C-34 10 -44 24 -44 38 C-30 38 -8 14 10 6Z', g2); c.restore();
        D.p(c, 'M-60 -44 C-66 -78 -90 -86 -98 -84 C-90 -66 -96 -48 -92 -30Z', g2);
        D.taper(c, p, 22, 86, g); D.p(c, 'M-20 10 C-24 40 -44 54 -56 56 C-56 40 -48 14 -40 2Z', g2);
        c.translate(46 + s.hx, -10 + s.hy); c.rotate(s.hr); A.bas(c, s); c.restore(); return;
      }
      hx = A.yb[0] + s.hx; hy = A.yb[1] + s.hy;
      D.p(c, 'M-30 -120 C-66 -126 -84 -108 -88 -96 C-70 -92 -52 -84 -38 -70Z', g2);
      D.taper(c, [-6, -34, -18, -80, hx - 16, hy + 70, hx - 2, hy + 6], 74, 92, g, 4, 18);
      D.taper(c, [8, -32, 0, -70, hx + 2, hy + 80, hx + 8, hy + 40], 40, 46, '#e6f4ff', 0);
      var fl = sin(s.t * (3 + s.joy * 14 + s.mad * 10)) * (6 + s.joy * 16 + s.mad * 16);
      D.taper(c, [-28, -84, -50, -80, -66, -70 - fl, -78, -52 - fl], 26, 12, g2); D.taper(c, [28, -84, 46, -80, 58, -70 + fl, 68, -52 + fl], 26, 12, g2);
      c.save(); c.translate(hx, hy); c.rotate(s.hr); A.bas(c, s); c.restore();
      dalga(c, s, 112, 34);
    },
    U: { renk: '#5aa2e6', w: 40, h: 60, basY: -168, kol: '#3f86cc', kolW: 20, govde: function (c, s) { D.p(c, 'M-28 -100 C-60 -106 -78 -90 -82 -80 C-66 -76 -48 -68 -34 -54Z', '#3f86cc'); D.taper(c, [0, -34, -4, -70, 0, -100, 0, -156], 72, 88, '#5aa2e6'); D.taper(c, [8, -30, 6, -60, 8, -80, 8, -120], 40, 50, '#e6f4ff', 0); dalga(c, s, 84, 26); } },
    calgi: function (c, s) {
      var a = 34 + sin(s.bt * PI) * 16, i; c.save(); c.translate(2, -76);
      for (i = -3; i <= 3; i++) D.rr(c, i * a / 4 - a / 8, -24, a / 4 + 2, 48, 2, i % 2 ? '#e23d50' : '#ff8a95', 3);
      D.rr(c, -a - 20, -28, 22, 56, 5, '#7b3fb0'); D.rr(c, a - 2, -28, 22, 56, 5, '#7b3fb0'); for (i = 0; i < 4; i++) { D.e(c, -a - 9, -18 + i * 12, 3.4, 3.4, '#fff', 0); D.rr(c, a + 4, -21 + i * 12, 12, 7, 2, '#fff', 0); } c.restore();
      return { lh: [-a - 18, -70], rh: [a + 22, -70] };
    }
  };

  /* ================= KARINCA ================= */
  H.karinca = {
    ad: 'Karınca', renk: '#b8404f', cr: 36, yb: [44, -84], olcek: 1.06, masa: true,
    bas: function (c, s) {
      var g = '#b8404f', k, w;
      for (k = -1; k <= 1; k += 2) { w = sin(s.t * (4 + s.mad * 20) + k) * (4 + s.mad * 7); D.line(c, [4 + k * 12, -26, 4 + k * 20, -54, 4 + k * 38 + w, -60 + s.sad * 34], 6); D.e(c, 4 + k * 38 + w, -61 + s.sad * 36, 7, 7, g, 3.5); }
      D.p(c, 'M-36 0 C-38 -26 -18 -36 4 -36 C28 -36 46 -26 44 0 C42 24 26 36 4 36 C-18 36 -34 24 -36 0Z', g);
      D.e(c, -14, -22, 8, 4, '#d8707c', 0, -0.5);
      D.eyes(c, -10, 26, -4, 13.5, s, { lid: g, iris: '#3a1a22', brow: '#5e1622' }); D.mouth(c, 9, 18, 24, s);
    },
    yuru: function (c, s, A) {
      var g = '#b8404f', k = '#8f2c3a', i;
      function bacak(x, o, col, z) { var f = sin(s.ph + o) * 11 * s.mv, l = Math.max(0, cos(s.ph + o)) * 8 * s.mv; D.line(c, [x, -32, x + z + f * 0.4, -40, x + z * 1.5 + f, -l], 8); D.line(c, [x, -32, x + z + f * 0.4, -40, x + z * 1.5 + f, -l], 3.5, col); }
      for (i = 0; i < 3; i++) bacak(-20 + i * 14, i * 2.1 + 1, k, (i - 1) * 16);
      D.e(c, -62, -40, 38, 28 + s.puff * 8, g); D.line(c, [-72, -64, -76, -40, -72, -16], 4, k); D.line(c, [-56, -66, -60, -40, -56, -14], 4, k); D.e(c, -66, -52, 9, 5, '#d8707c', 0, -0.4);
      D.e(c, -10, -40, 24, 19, g);
      D.limb(c, [4, -44, 20, -56, A.yb[0] + s.hx - 10, A.yb[1] + s.hy + 14], 13, g);
      for (i = 0; i < 3; i++) bacak(-22 + i * 15, i * 2.1 + 3.6, g, (i - 1) * 16);
      if (s.yuk > 0.02) { c.save(); c.translate(-10, -58 - s.yuk * 78); c.rotate(-0.08 + sin(s.t * 9) * 0.03); D.line(c, [-30, 0, -22, 60 * s.yuk], 6); D.line(c, [14, 0, 6, 60 * s.yuk], 6); kalem(c); c.restore(); }
      c.save(); c.translate(A.yb[0] + s.hx, A.yb[1] + s.hy); c.rotate(s.hr); A.bas(c, s); c.restore();
    },
    U: { basY: -138, w: 30, h: 44, kolW: 9, renk: '#b8404f', govde: function (c, s) { D.e(c, -20, -34, 32, 30, '#8f2c3a'); D.limb(c, [-10, -46, -16, -24, -18, -5], 8, '#b8404f'); D.limb(c, [10, -46, 16, -24, 18, -5], 8, '#b8404f'); D.e(c, -22, -5, 12, 6, '#8f2c3a'); D.e(c, 22, -5, 12, 6, '#8f2c3a'); D.e(c, 0, -76, 26, 34, '#b8404f'); D.limb(c, [-18, -70, -36, -58, -40, -44], 8, '#b8404f'); D.limb(c, [18, -70, 36, -58, 40, -44], 8, '#b8404f'); } },
    calgi: function (c, s) { var k = sin(s.bt * PI) * 14; telli(c, 30, -52, 0.05, 1.3, { sap: 96, renk: '#a85a2c', tip: 'keman', sapRenk: '#3a2320' }); return { lh: [28, -150], rh: [66 + k, -62], ust: function (l, r) { D.line(c, [r[0] + 8, r[1] + 2, r[0] - 84, r[1] + 6], 5); D.line(c, [r[0] + 8, r[1] + 2, r[0] - 84, r[1] + 6], 2, '#f2dfb8'); } }; }
  };
  function kalem(c) { D.p(c, 'M-86 -10 L64 -10 L64 10 L-86 10Z', '#ffc93c'); D.line(c, [-84, 0, 62, 0], 3, '#d99a1e'); D.p(c, 'M64 -10 L92 0 L64 10Z', '#f7dcb0'); D.p(c, 'M83 -3.4 L92 0 L83 3.4Z', INK, 2); D.rr(c, -112, -10, 18, 20, 5, '#ff8fa8'); D.rr(c, -96, -10, 12, 20, 2, '#c9ced8'); }
  H.kalem = kalem;

  /* ================= AHTAPOT ================= */
  var GOK = ['#b574e8', '#5a8ff0', '#38c3b0', '#7fd04e', '#ffd23f', '#ff8f3f', '#ff6fa0', '#b574e8'];
  function ahtRenk(s) { var b = '#b574e8'; if (s.hue > 0.02) { var q = (s.t * 2.2) % 7, i = Math.floor(q); b = D.mix(b, D.mix(GOK[i], GOK[i + 1], q - i), s.hue); } return D.mix(b, '#ea3f4b', s.mad); }
  function kollar(c, s, g, y, on) {
    var i, sx = on ? [-34, -12, 14, 38] : [-48, 52, -24, 28], ex = on ? [-92, -34, 40, 100] : [-128, 134, -62, 70], w, u;
    for (i = 0; i < 4; i++) { w = sin(s.t * (2.4 + s.mad * 9) + i * 1.7 + (on ? 0 : 2)); u = s.puff * (30 + i * 12); var p = [sx[i], y, sx[i] * 1.5, y + 40 - u, ex[i] * 0.8 + w * 14 * (1 + s.mv), -34 - u, ex[i] + w * 12 + sin(s.ph + i * 1.6) * 16 * s.mv, -8 - u * 1.4 - Math.max(0, sin(s.ph + i * 1.6)) * 12 * s.mv]; D.taper(c, p, 34, 13, on ? g : D.mix(g, '#3a2050', 0.22)); if (on) for (var k = 3; k < 7; k++) { var q = D.bez(p, k * 0.13); D.e(c, q[0], q[1] + 3, 4, 3.4, D.mix(g, '#ffffff', 0.55), 0); } }
  }
  H.ahtapot = {
    ad: 'Ahtapot', renk: '#b574e8', cr: 60, yb: [0, -170], olcek: 1,
    bas: function (c, s) {
      var g = ahtRenk(s), b = 1 + sin(s.t * 2.4) * 0.015 + s.puff * 0.06; c.save(); c.scale(b, 2 - b);
      D.p(c, 'M-50 46 C-60 20 -68 0 -64 -28 C-60 -66 -30 -82 2 -82 C36 -82 66 -66 68 -28 C70 0 60 20 54 46 C40 66 -36 66 -50 46Z', g); c.restore();
      D.e(c, -28, -50, 14, 9, D.mix(g, '#ffffff', 0.45), 0, -0.5); D.e(c, 24, -62, 6, 5, D.mix(g, '#ffffff', 0.45), 0); D.e(c, 44, -40, 5, 5, D.mix(g, '#ffffff', 0.45), 0);
      D.eyes(c, -16, 36, 0, 18, s, { lid: g, iris: '#3b2260', brow: D.mix(g, '#2b1040', 0.55) });
      D.cheek(c, -36, 22, 11, '#ff8fb0', 0.6); D.cheek(c, 54, 22, 9, '#ff8fb0', 0.6); D.mouth(c, 10, 30, 30, s);
    },
    yuru: function (c, s, A) {
      var g = ahtRenk(s), hx = A.yb[0] + s.hx, hy = A.yb[1] + s.hy; kollar(c, s, g, -96, false);
      if (hy < -178) D.taper(c, [2, -92, 0, -120, hx + 14, hy + 70, hx + 4, hy + 20], 88, 96, g);
      c.save(); c.translate(hx, hy); c.rotate(s.hr); A.bas(c, s); c.restore(); kollar(c, s, g, -98, true); D.e(c, hx * 0.5 + 2, -104, 46, 16, g, 0);
    },
    U: { basY: -168, w: 44, h: 60, kolW: 16, renk: '#b574e8', govde: function (c, s) { kollar(c, s, '#b574e8', -96, false); }, boyun: null },
    dikUst: function (c, s) { kollar(c, s, '#b574e8', -98, true); D.e(c, 2, -104, 46, 16, '#b574e8', 0); },
    calgi: function (c, s) {
      kollar(c, s, '#b574e8', -98, true); D.e(c, 2, -104, 46, 16, '#b574e8', 0);
      davul(c, -52, -52, 26, 24, '#38b58a', '#fff'); davul(c, 56, -52, 26, 24, '#ff8f3f', '#fff'); davul(c, 2, -44, 34, 34, '#3f7fe0', '#ffe26a');
      D.line(c, [96, 0, 96, -104], 5); D.e(c, 96, -104 + vur(s.bt * 2) * 3, 30, 7, '#ffd95a', 4, sin(s.bt * PI * 2) * 0.12);
      var a = vur(s.bt) * 20, b = vur(s.bt, 0.5) * 20; D.taper(c, [30, -96, 70, -110, 60, -140, 84, -140 + b * 0.6], 16, 11, '#b574e8'); comak(c, [84, -140 + b * 0.6], 8, 28);
      return { lh: [-66, -96 - a], rh: [30, -84 - b], ust: function (l, r) { comak(c, l, 14, 28); comak(c, r, -16, 26); } };
    }
  };

  /* ================= KANGURU ================= */
  function yavru(c, s) {
    c.save(); c.translate(26, -98 - s.joy * 8 + s.sad * 6 + sin(s.t * 5) * 1.5); c.scale(0.46, 0.46);
    D.taper(c, [-12, -26, -16, -50, -26, -66, -26, -78], 20, 10, '#dba06a'); D.taper(c, [18, -26, 22, -50, 32, -66, 32, -78], 20, 10, '#dba06a'); D.e(c, 2, 0, 38, 34, '#dba06a', 7); D.e(c, 6, 14, 20, 14, '#f6dcb8', 0);
    D.eyes(c, -12, 22, -4, 13, { joy: s.joy, sad: s.sad, mad: 0, shut: s.shut, lx: s.lx, ly: s.ly, t: s.t }, { lid: '#dba06a', brow: false, lw: 6 }); D.e(c, 6, 9, 7, 5, INK, 0); D.mouth(c, 6, 18, 20, { joy: s.joy, sad: s.sad, mad: 0, talk: 0 }, { lw: 6 });
    if (s.joy > 0.5) { var k = Math.abs(sin(s.t * 12)) * 16; D.e(c, -16 - k, 42, 13, 11, '#dba06a', 7); D.e(c, 24 + k, 42, 13, 11, '#dba06a', 7); } c.restore();
  }
  function kangGovde(c, s) {
    var u = s.mv, g = '#d08e58';
    D.taper(c, [-24, -44, -66, -40, -96, -8 - u * 34, -146, -12 - u * 26 + sin(s.t * 3) * 5], 40, 13, g);
    D.limb(c, [-6, -52, 6 - u * 20, -30, -8 - u * 26, -14 + u * 8], 26, '#b87845'); c.save(); c.translate(-14 - u * 24, -10 + u * 8); c.rotate(u * 0.8); D.e(c, 34, 0, 42, 11, '#b87845'); c.restore();
    D.taper(c, [-6, -44, -10, -90, 10, -120, 18 + s.hx * 0.35, -172 + s.hy * 0.35], 92, 54, g, 4, 16);
    D.taper(c, [14, -34, 12, -80, 24, -116, 28 + s.hx * 0.3, -150 + s.hy * 0.3], 46, 28, '#f6dcb8', 0);
    yavru(c, s); D.p(c, 'M-8 -84 C10 -72 44 -72 58 -84 C64 -50 50 -30 24 -30 C-2 -30 -14 -52 -8 -84Z', '#e9bd8b');
    D.e(c, -22, -48, 32, 36, g); c.save(); c.translate(-34 - u * 22, -10 + u * 8); c.rotate(u * 0.8); D.e(c, 34, 0, 46, 12, g); c.restore();
  }
  H.kanguru = {
    ad: 'Kanguru', renk: '#d08e58', cr: 42, yb: [36, -222], olcek: 1,
    bas: function (c, s) {
      var g = '#d08e58', k;
      for (k = -1; k <= 1; k += 2) { var x = 2 + k * 18, X = x + k * L(16, 46, s.ear) + sin(s.t * 2.6 + k) * 2, Y = L(-88, -26, s.ear); D.taper(c, [x, -26, x + k * 2, -52, X, L(-70, -44, s.ear), X, Y], 24, 14, g); D.taper(c, [x, -34, x + k * 3, -54, X, L(-68, -42, s.ear), X, Y], 9, 6, '#ffc0a8', 0); }
      D.p(c, 'M-36 -4 C-38 -32 -18 -42 4 -42 C28 -42 44 -30 44 -8 C56 -2 60 10 56 22 C50 38 26 42 8 38 C-16 36 -34 22 -36 -4Z', g);
      D.e(c, 30, 18, 24, 16, '#f6dcb8', 0); D.eyes(c, -8, 26, -10, 12.5, s, { lid: g, iris: '#4a2a18', brow: '#7e4a22' });
      D.e(c, 38, 6, 10, 7, INK, 0); D.mouth(c, 30, 24, 26, s);
    },
    yuru: function (c, s, A) {
      kangGovde(c, s);
      var lh, rh, b = s.boks, v = sin(s.t * 16), hx = A.yb[0] + s.hx, hy = A.yb[1] + s.hy;
      if (b > 0.02) { lh = [L(34, 40 + Math.max(0, v) * 62, b), L(-122, -160, b)]; rh = [L(60, 46 + Math.max(0, -v) * 62, b), L(-124, -146, b)]; } else { lh = s.lh || [46, -134 + sin(s.t * 2) * 2]; rh = s.rh || [66, -140 + sin(s.t * 2 + 1) * 2]; }
      kol(c, 32, -158, rh, 14, '#b87845', b > 0.3 ? '#e23d50' : null, 1); if (b > 0.3) D.e(c, rh[0] + 6, rh[1], 19, 17, '#e23d50');
      c.save(); c.translate(hx, hy); c.rotate(s.hr); A.bas(c, s); c.restore();
      kol(c, 8, -154, lh, 14, '#d08e58', null, 1); if (b > 0.3) D.e(c, lh[0] + 6, lh[1], 19, 17, '#ff5b6e');
    },
    U: { basY: -212, w: 40, h: 74, kolW: 14, renk: '#d08e58', govde: function (c, s) { c.save(); c.translate(-14, 0); kangGovde(c, s); c.restore(); } },
    calgi: function (c, s) { var a = vur(s.bt) * 26; c.save(); D.e(c, 14, -84, 54, 50, '#e2a04a'); D.e(c, 20, -84, 46, 46, '#fff7e8'); for (var i = 0; i < 8; i++) D.line(c, [20 + cos(i * 0.785) * 44, -84 + sin(i * 0.785) * 44, 14 + cos(i * 0.785 + 0.3) * 53, -84 + sin(i * 0.785 + 0.3) * 49], 3, '#e23d50'); c.restore(); return { lh: [-46, -100 + a * 0.3], rh: [78 - a * 0.2, -112 - a * 0.6], ust: function (l, r) { comak(c, r, -26, 20 + a * 0.3, 10); D.limb(c, [l[0], l[1], l[0] + 18, l[1] + 22], 3, '#e2b06c', 3); } }; }
  };

  /* ================= İGUANA ================= */
  H.iguana = {
    ad: 'İguana', renk: '#7ccf4c', cr: 52, yb: [96, -146], olcek: 1.08,
    bas: function (c, s) {
      var g = D.mix('#7ccf4c', '#b9e84a', s.hue), i, d = s.dew;
      for (i = 0; i < 5; i++) { c.save(); c.translate(-38 + i * 13, -26 - sin(i * 0.8) * 10); c.rotate(-0.5 + i * 0.12); D.p(c, 'M-8 4 L-2 -24 L9 4Z', D.mix('#ff9a3d', '#ff4b3e', s.mad)); c.restore(); }
      c.save(); c.translate(0, 18); c.scale(0.9 + d * 0.25, 0.35 + d * 0.95); D.p(c, 'M-22 0 C-30 30 -16 56 6 54 C28 50 36 24 34 0Z', D.mix('#ffb45c', '#ff5a3c', s.mad)); D.line(c, [-8, 10, -8, 40], 3, '#d9762a'); D.line(c, [8, 10, 8, 46], 3, '#d9762a'); D.line(c, [22, 8, 22, 36], 3, '#d9762a'); c.restore();
      D.p(c, 'M-46 2 C-48 -26 -24 -38 6 -38 C32 -38 62 -20 64 4 C64 24 36 34 6 34 C-24 34 -44 24 -46 2Z', g);
      D.e(c, -28, 14, 12, 11, D.mix(g, '#ffffff', 0.4), 3); D.e(c, -10, 20, 5, 5, D.mix(g, '#ffffff', 0.4), 0); D.e(c, -34, -8, 5, 5, D.mix(g, '#ffffff', 0.4), 0);
      D.eyes(c, -8, 30, -14, 13.5, s, { lid: D.mix(g, '#3a6a1e', 0.2), iris: '#ff9a3d', slit: true, brow: '#3a6a1e' });
      if (s.dil > 0.05) { D.line(c, [50, 12, 50 + s.dil * 40, 6, 50 + s.dil * 78, 12], 11); D.line(c, [50, 12, 50 + s.dil * 40, 6, 50 + s.dil * 78, 12], 6, '#ff6f91'); D.e(c, 50 + s.dil * 80, 12, 7, 6, '#ff6f91', 3); }
      D.e(c, 54, -2, 2.4, 2.4, INK, 0); D.mouth(c, 28, 14, 46, s);
    },
    yuru: function (c, s, A) {
      var g = D.mix('#7ccf4c', '#b9e84a', s.hue), k = '#5fae35', hx = A.yb[0] + s.hx, hy = A.yb[1] + s.hy, tw = s.tail, i, q, p;
      function bacak(x, y, o, col, z) { var f = sin(s.ph + o) * 18 * s.mv, l = Math.max(0, cos(s.ph + o)) * 12 * s.mv; D.limb(c, [x, y, x + z, y * 0.55, x + z * 0.4 + f, -9 - l], 17, col); D.p(c, '', null, 0); D.e(c, x + z * 0.4 + f + 8, -7 - l, 17, 7, col); }
      bacak(-40, -52, 0, k, -20); bacak(50, -84 - s.mur * 18, PI, k, 18);
      D.taper(c, [-46, -50, -110, -40 + tw * 20, -150, -4 - tw * 90, -216 + tw * 30, -14 - tw * 60 + sin(s.t * 2.5) * 6], 42, 5, g, 4, 18);
      p = [-66, -46, -20, -66 - s.mur * 8, 36, -72 - s.mur * 18, 72 + s.hx * 0.3, -108 + s.hy * 0.5 - s.mur * 14];
      for (i = 0; i < 8; i++) { q = D.bez(p, i / 8); c.save(); c.translate(q[0], q[1] - 28); c.rotate(-0.2 - i * 0.05); D.p(c, 'M-9 4 L-3 ' + Math.round(-20 - s.mad * 10) + ' L9 4Z', D.mix('#ff9a3d', '#ff4b3e', s.mad)); c.restore(); }
      D.taper(c, p, 62, 52, g, 4, 18); D.taper(c, [-50, -34, -10, -48, 36, -52, 66 + s.hx * 0.3, -92 + s.hy * 0.5], 26, 20, D.mix(g, '#ffffff', 0.45), 0);
      D.taper(c, [60, -96, 72, -112, hx - 24, hy + 26, hx - 8, hy + 8], 46, 44, g, 0);
      c.save(); c.translate(hx, hy - s.mur * 14); c.rotate(s.hr); A.bas(c, s); c.restore();
      bacak(-52, -48, PI, g, -22); bacak(42, -76 - s.mur * 18, 0, g, 20);
    },
    U: { renk: '#7ccf4c', gobek: '#c3eaa8', w: 38, h: 58, basY: -154, kolW: 16, kuyruk: function (c, s) { D.taper(c, [-14, -30, -60, -30, -80, 0, -128, -30 + sin(s.t * 3) * 10], 32, 5, '#7ccf4c'); for (var i = 0; i < 4; i++) { c.save(); c.translate(-34, -108 + i * 22); c.rotate(-1.3); D.p(c, 'M-9 4 L0 -18 L9 4Z', '#ff9a3d'); c.restore(); } } },
    calgi: function (c, s) { telli(c, -8, -62, 1.05, 0.92, { sap: 128, renk: '#b8672f', tip: 'baglama', sapW: 7 }); return { lh: [72, -108], rh: [-4, -58 + sin(s.bt * PI * 2) * 9] }; }
  };

  /* ================= BAYKUŞ ================= */
  H.baykus = {
    ad: 'Baykuş', renk: '#9a6b45', cr: 58, yb: [2, -142], olcek: 1.05, masa: true,
    bas: function (c, s) {
      var g = '#9a6b45', a = s.spin, cs = cos(a), sn = sin(a), k;
      for (k = -1; k <= 1; k += 2) { c.save(); c.translate(k * 38 * (0.5 + 0.5 * Math.abs(cs)), -34); c.scale(k, 1); c.rotate(s.ear * 0.7); D.p(c, 'M-22 4 C-8 -14 6 -34 20 -38 C22 -18 18 4 6 18Z', '#7c5232'); c.restore(); }
      D.p(c, 'M-60 4 C-62 -32 -34 -48 0 -48 C34 -48 62 -32 60 4 C58 34 34 46 0 46 C-34 46 -58 34 -60 4Z', g);
      c.save(); c.beginPath(); c.ellipse(0, 0, 58, 46, 0, 0, PI * 2); c.clip();
      if (cs > 0.03) {
        c.translate(sn * 58 + 6 * cs, 0); c.scale(cs, 1);
        D.e(c, -24, 0, 31, 32, '#f3dcb4', 3.5); D.e(c, 24, 0, 31, 32, '#f3dcb4', 3.5); D.e(c, 0, 14, 22, 20, '#f3dcb4', 0);
        D.eyes(c, -23, 23, -3, 22, s, { lid: '#c99a66', iris: '#ffb01f', rx: 1, brow: '#5a3a20', by: 1.25, blw: 8 });
        var o = s.talk * 8; D.p(c, 'M-6 18 L6 18 L0 ' + Math.round(30 + o) + 'Z', '#d9822b', 3); D.p(c, 'M-10 12 C-6 6 6 6 10 12 C8 22 3 28 0 32 C-3 28 -8 22 -10 12Z', '#ffa93d', 3.5);
        if (s.sad > 0.4 && s.mad < 0.5) D.line(c, [-10, 38, 0, 33, 10, 38], 3.5);
      } else { for (var y = 0; y < 3; y++) for (var x = -3; x <= 3; x++) { c.beginPath(); c.arc(x * 20 - sn * 58 + (y % 2) * 10, -26 + y * 22, 8, 0, PI); c.lineWidth = 3.5; c.strokeStyle = '#6b4629'; c.stroke(); } }
      c.restore();
    },
    yuru: function (c, s, A) {
      var uc = s.wing, f = sin(s.t * 15) * uc, i, j, w = 48 + s.puff * 12;
      D.taper(c, [0, -30, -10, -14, -18, 0, -26, 10], 34, 18, '#7c5232');
      for (i = -1; i <= 1; i += 2) { D.line(c, [i * 16, -12, i * 16, 0], 8, '#ffa93d'); D.e(c, i * 16, -2, 14, 6, '#ffa93d', 3); }
      kanat(c, w * 0.66, -84, 1, uc, f, '#7c5232', '#c99a66');
      D.e(c, 0, -62, w, 58 + s.puff * 4, '#9a6b45'); D.e(c, 2, -54, w * 0.7, 44, '#f3dcb4', 0);
      for (i = 0; i < 3; i++) for (j = -1; j <= 1; j++) { c.beginPath(); c.arc(2 + j * 18 + (i % 2) * 9 - 4, -74 + i * 18, 7, 0.2, PI - 0.2); c.lineWidth = 3.5; c.lineCap = 'round'; c.strokeStyle = '#b98553'; c.stroke(); }
      kanat(c, -w * 0.66, -84, -1, uc, f, '#7c5232', '#c99a66');
      c.save(); c.translate(A.yb[0] + s.hx, A.yb[1] + s.hy); c.rotate(s.hr); A.bas(c, s); c.restore();
    },
    U: { renk: '#9a6b45', gobek: '#f3dcb4', ayak: '#ffa93d', w: 46, h: 56, basY: -146, kol: '#7c5232', kolW: 24 },
    calgi: function (c, s) { return { lh: [12, -110], rh: [52, -116], ust: function (l, r) { c.save(); c.translate(-8, -124); c.rotate(0.1); D.limb(c, [0, 0, 96, 6], 9, '#c9d3e6', 3.5); for (var i = 0; i < 5; i++) D.e(c, 26 + i * 13, 2, 3.4, 3.4, INK, 0); c.restore(); D.e(c, r[0], r[1] + vur(s.bt * 2) * 5, 10, 8, '#7c5232', 3); D.e(c, l[0] + 8, l[1] + vur(s.bt * 2, 0.5) * 5, 10, 8, '#7c5232', 3); } }; }
  };

  /* ================= FOK ================= */
  function top_(c, x, y, r, a) { c.save(); c.translate(x, y); c.rotate(a); D.e(c, 0, 0, r, r, '#ffffff'); ['#ff5b6e', '#ffd23f', '#4aa8e0'].forEach(function (k, i) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r - 2, i * 2.094, i * 2.094 + 1.05); c.closePath(); c.fillStyle = k; c.fill(); }); D.e(c, 0, 0, r, r, null, 4); D.e(c, 0, 0, r * 0.2, r * 0.2, '#fff', 2.5); c.restore(); }
  H.top = top_;
  function fokGovde(c, s, hx, hy) {
    var g = '#7f93b5';
    c.save(); c.translate(-138, -16); c.rotate(sin(s.t * 5) * 0.12 * (1 + s.joy)); D.p(c, 'M20 -6 C0 -12 -24 -34 -36 -28 C-34 -12 -22 -4 -18 0 C-26 6 -36 14 -34 26 C-20 28 2 12 20 8Z', '#647699'); c.restore();
    D.taper(c, [-126, -18, -70, -20, -26, -34, hx - 4, hy + 14], 26, 88, g, 4, 20);
    D.p(c, '', null, 0); D.taper(c, [-50, -16, -10, -20, 14, -60, hx + 8, hy + 40], 20, 48, '#c8d5ea', 0);
    [[-40, -70], [-60, -44], [-26, -96]].forEach(function (b) { D.e(c, b[0], b[1], 7, 5, '#647699', 0); });
  }
  H.fok = {
    ad: 'Fok balığı', renk: '#7f93b5', cr: 48, yb: [16, -186], olcek: 1.05,
    bas: function (c, s) {
      var g = '#7f93b5', k;
      D.p(c, 'M-48 4 C-50 -32 -26 -48 4 -48 C34 -48 58 -32 56 4 C54 34 34 46 4 46 C-26 46 -46 34 -48 4Z', g);
      D.eyes(c, -14, 34, -8, 16, s, { lid: g, iris: '#1e1a2e', rx: 0.95, brow: '#4a5a7d' });
      D.mouth(c, 11, 30, 26, s, { lw: 5 });
      D.e(c, -2, 20, 16, 13, '#dfe8f6', 3.5); D.e(c, 24, 20, 16, 13, '#dfe8f6', 3.5); D.e(c, 11, 9, 11, 8, INK, 0); D.e(c, 8, 6, 3, 2, '#fff', 0);
      for (k = -1; k <= 1; k++) { D.line(c, [-6, 20 + k * 4, -36, 20 + k * 10], 2.2); D.line(c, [28, 20 + k * 4, 58, 20 + k * 10], 2.2); }
      if (s.top > 0.02) top_(c, 11, -18 - 40 * s.top - 22, 32, s.t * 6);
    },
    yuru: function (c, s, A) {
      var hx = A.yb[0] + s.hx, hy = A.yb[1] + s.hy, cl = Math.max(s.joy, s.puff), v = Math.abs(sin(s.t * 11)), i;
      fokGovde(c, s, hx, hy);
      var lx = cl > 0.4 ? L(-46, 14, v) : -52, rx = cl > 0.4 ? L(84, 26, v) : 58, ly = cl > 0.4 ? -84 : -6; if (s.mad > 0.4) { lx = -58; rx = 64; ly = -4 - Math.max(0, sin(s.t * 14)) * 46; }
      c.save(); c.translate(hx, hy); c.rotate(s.hr); A.bas(c, s); c.restore();
      D.taper(c, [-26, -78, -46, -60, lx - 6, ly - 14, lx, ly], 28, 22, '#647699'); D.taper(c, [40, -78, 58, -60, rx + 4, ly - 14, rx, s.mad > 0.4 ? -4 - Math.max(0, -sin(s.t * 14)) * 46 : ly], 28, 22, '#647699');
    },
    U: { basY: -176, w: 42, h: 62, kol: '#647699', kolW: 22, renk: '#7f93b5', govde: function (c, s) { c.save(); c.scale(0.86, 1); fokGovde(c, s, 0, -170); c.restore(); } },
    calgi: function (c, s) { for (var i = 0; i < 3; i++) { var x = -30 + i * 40, v = Math.floor(s.bt * 2) % 3 === i ? 6 : 0; D.line(c, [x, 0, x, -50], 5); c.save(); c.translate(x, -54); c.rotate(-0.5); D.e(c, -18, 0, 13 - v * 0.6, 13 - v * 0.6, '#e23d50'); D.p(c, 'M-6 -4 L14 -5 C24 -8 30 -16 34 -20 L34 20 C30 16 24 8 14 5 L-6 4Z', '#ffd95a'); c.restore(); } return { lh: [-54, -62 + vur(s.bt) * 10], rh: [56, -62 + vur(s.bt, 0.5) * 10] }; }
  };

  H.sira = ['kedi', 'papagan', 'pug', 'zurafa', 'fil', 'aslan', 'tavsan', 'kaplumbaga', 'yunus', 'karinca', 'ahtapot', 'kanguru', 'iguana', 'baykus', 'fok'];
  H.sira.forEach(function (k) { H[k].id = k; });

  /* Çiz: A hayvan, s duruş */
  H.ciz = function (c, A, s) {
    c.save(); c.scale(A.olcek || 1, A.olcek || 1);
    if (s.m === 'dik') { if (A.id === 'fil' && s.calgi) { s.trunk = 1; s.trompet = true; } dik(c, s, A); if (A.dikUst && !s.calgi) A.dikUst(c, s); } else A.yuru(c, s, A);
    c.restore();
  };
  /* Başın temas noktası (hayvanın yerel, ölçekli koordinatında; hx/hy sıfırken) */
  H.temas = function (A) { var o = A.olcek || 1; return [(A.yb[0] + A.cr) * o, (A.yb[1] - 4) * o]; };
  return H;
})();
