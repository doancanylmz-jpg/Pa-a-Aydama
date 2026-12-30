/* Sahne: 1920×1080 sanal alan. Modlar: acilis, sinif, final, kutlama. */
var Sahne = (function () {
  var Z = { mod: 'acilis', ogr: [], idx: {}, aktor: null, odak: null, k: 0, kHedef: 0, tribun: [], finalist: [], konf: [], t: 0, vurgu: null, murekkep: 0 };
  var W = 1920, H = 1080, cv, c, SM = D.smooth, L = D.lerp, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  Z.TAKIM = ['#ef4c5a', '#2f6fde'];

  Z.kur = function (tuval) { cv = tuval; c = cv.getContext('2d'); };

  /* ---- Sınıf düzeni: 3 sıra ---- */
  Z.siniflandir = function (liste) {
    var n = liste.length, a = Math.ceil(n / 3), b = Math.ceil((n - a) / 2), say = [a, b, n - a - b], y = [404, 694, 1008], o = [0.84, 0.93, 1.02], k = 0; Z.ogr = []; Z.idx = {};
    say.forEach(function (m, r) { for (var i = 0; i < m; i++) { var g = liste[k++], q = { g: g, id: g.no, x: W * (i + 0.5) / m, y: y[r], o: Math.min(o[r], W / m / 172), sira: r, durum: 'bekliyor', faz: (k * 7919 % 100) / 10, d: { joy: 0, sad: 0, kol: 0, hop: 0, lx: 0, ly: 0, hr: 0 }, h: { joy: 0, sad: 0, kol: 0, hop: 0, lx: 0, ly: 0, hr: 0 } }; if (m < Math.max(a, 2)) q.x = W / 2 + (i - (m - 1) / 2) * W / Math.max(a, m); Z.ogr.push(q); Z.idx[q.id] = q; } });
  };
  Z.duygu = function (id, h, sure) { var q = Z.idx[id]; if (!q) return; q.h = { joy: h.joy || 0, sad: h.sad || 0, kol: h.kol || 0, hop: h.hop || 0, lx: h.lx || 0, ly: h.ly || 0, hr: h.hr || 0 }; q.son = sure ? Z.t + sure : 0; };

  var spr = {};
  function siraSprite(q) {
    var key = q.id + q.durum; if (spr[key]) return spr[key];
    var k = document.createElement('canvas'), z = 2.2, x; k.width = 176 * z; k.height = 116 * z; x = k.getContext('2d'); x.scale(z, z); x.translate(88, 112); Ogrenci.sira(x, q.g, q.durum); return spr[key] = k;
  }
  Z.spriteTemizle = function () { spr = {}; };

  function ogrPoz(q, dt) {
    var d = q.d, h = q.h, v = 1 - Math.pow(0.0015, dt), k; for (k in d) d[k] += (h[k] - d[k]) * v;
    if (q.son && Z.t > q.son) { q.son = 0; q.h = { joy: 0, sad: 0, kol: 0, hop: 0, lx: 0, ly: 0, hr: 0 }; }
    var s = Ogrenci.yarim(), t = Z.t + q.faz; s.t = t; s.joy = d.joy; s.sad = d.sad; s.kol = d.kol; s.hr = d.hr + sin(t * 1.1) * 0.025; s.hy = sin(t * 1.7) * 1.2;
    s.lx = d.lx || sin(t * 0.7) * 0.6 * (sin(t * 0.31) > 0 ? 1 : 0); s.ly = d.ly; s.shut = t % 4.3 > 4.17 ? 1 : 0; s.zip = -Math.abs(sin(t * 8)) * 16 * d.hop; return s;
  }
  function ogrCiz(q, dt, ekHr, yokMu) {
    var s; c.save(); c.translate(q.x, q.y); c.scale(q.o, q.o); D.golge(c, 0, 0, 88, 0.16);
    if (!yokMu) { s = ogrPoz(q, dt); if (ekHr) { s.hr += ekHr; } c.save(); c.translate(0, s.zip); Ogrenci.ust(c, q.g, s); c.restore(); }
    c.drawImage(siraSprite(q), -88, -112, 176, 116); if (!yokMu) Ogrenci.eller(c, q.g, s); c.restore();
  }

  /* ---- Oda ---- */
  function bulut(x, y, r) { D.e(c, x, y, r, r * 0.6, '#fff', 0); D.e(c, x - r * 0.8, y + r * 0.2, r * 0.6, r * 0.4, '#fff', 0); D.e(c, x + r * 0.8, y + r * 0.2, r * 0.7, r * 0.42, '#fff', 0); }
  function pencere(x, y, w, h) {
    D.rr(c, x, y, w, h, 6, '#a9dcf5', 6); c.save(); c.beginPath(); c.rect(x + 3, y + 3, w - 6, h - 6); c.clip();
    bulut(x + ((Z.t * 6 + x) % (w + 160)) - 80, y + h * 0.3, 34); D.e(c, x + w * 0.24, y + h + 8, w * 0.36, h * 0.36, '#7cc36a', 0); D.e(c, x + w * 0.8, y + h + 10, w * 0.4, h * 0.44, '#5fae5a', 0); c.restore();
    D.line(c, [x + w / 2, y, x + w / 2, y + h], 8, INK); D.line(c, [x + w / 2, y, x + w / 2, y + h], 3, '#fff'); D.rr(c, x - 10, y + h - 4, w + 20, 14, 4, '#ffffff', 4);
  }
  function oda(tip) {
    var i, zem = 312;
    c.fillStyle = '#eef6f1'; c.fillRect(-500, -500, 3400, zem + 500); c.fillStyle = '#62b8aa'; c.fillRect(-500, 196, 3400, zem - 196); c.fillStyle = '#3f9385'; c.fillRect(-500, 190, 3400, 9); c.fillStyle = '#f7faf8'; c.fillRect(-500, zem - 16, 3400, 16);
    c.fillStyle = '#dde4e8'; c.fillRect(-500, zem, 3400, 900); D.line(c, [-500, zem, 2900, zem], 4, INK);
    c.lineWidth = 3; c.strokeStyle = '#c6d1d8'; c.beginPath(); [350, 410, 494, 610, 764, 960].forEach(function (y) { c.moveTo(-500, y); c.lineTo(2900, y); }); for (i = -14; i <= 14; i++) { c.moveTo(960 + i * 128, zem); c.lineTo(960 + i * 330, 1200); } c.stroke();
    if (tip === 'sade') return;
    [-320, 90, 1500, 1960].forEach(function (x) { pencere(x, 98, 330, 122); });
    D.rr(c, 470, 96, 260, 126, 5, '#c98f56', 5); D.rr(c, 482, 107, 236, 104, 2, '#f3dcae', 0);
    [['#ff8fa8', 'am', 494], ['#7fd0f5', 'is', 570], ['#9be08a', 'are', 646]].forEach(function (a) { D.rr(c, a[2], 116, 62, 84, 3, a[0], 3); D.text(c, a[1], a[2] + 31, 168, 30, 54, INK, 800); });
    D.rr(c, 800, 98, 320, 130, 5, '#8fd3ea', 5); D.p(c, 'M824 134 C850 112 892 118 900 136 C894 158 872 156 866 184 C846 180 846 156 824 134Z M930 128 C960 110 1010 116 1070 124 C1090 140 1066 156 1040 158 C1030 180 1000 184 984 164 C960 168 946 150 930 128Z M962 176 C980 172 992 186 980 206 C966 206 958 190 962 176Z M1060 186 C1080 180 1096 190 1090 202 C1074 208 1058 200 1060 186Z', '#8ccf6d', 3);
    D.rr(c, 1190, 100, 250, 196, 5, '#b87a45', 5); [0, 1].forEach(function (r) { D.rr(c, 1202, 112 + r * 90, 226, 78, 2, '#7c4d2c', 3); for (i = 0; i < 9; i++) D.rr(c, 1208 + i * 24, 130 + r * 90 + (i * 5 + r * 3) % 14, 20, 60 - (i * 5 + r * 3) % 14, 2, ['#e23d50', '#ffc93c', '#3f7fe0', '#54b87a', '#b574e8'][(i + r * 2) % 5], 2.5); });
    var n = new Date(), hh = n.getHours() % 12 + n.getMinutes() / 60, mm = n.getMinutes(); D.e(c, 1468, 146, 0.1, 0.1, null, 0); D.e(c, 765, 146, 27, 27, '#fff', 4.5); D.line(c, [765, 146, 765 + sin(hh * PI / 6) * 12, 146 - cos(hh * PI / 6) * 12], 4); D.line(c, [765, 146, 765 + sin(mm * PI / 30) * 19, 146 - cos(mm * PI / 30) * 19], 3, '#e23d50');
  }
  function flama(y, n) { var i, x0, x1, xm, ym, renk = ['#ff5b6e', '#ffd23f', '#4aa8e0', '#54d18c', '#b574e8']; for (i = 0; i < n; i++) { x0 = i * W / n; x1 = (i + 1) * W / n; D.line(c, [x0, y, (x0 + x1) / 2, y + 60, x1, y], 4); for (var k = 1; k < 6; k++) { var u = k / 6; xm = L(x0, x1, u); ym = y + 60 * 2 * u * (1 - u); c.save(); c.translate(xm, ym); c.rotate(sin(Z.t * 2 + k + i) * 0.1); D.p(c, 'M-15 0 L15 0 L0 32Z', renk[(k + i) % 5], 3); c.restore(); } } }

  /* ---- Açılış: hayvanların sınıf fotoğrafı ---- */
  var ACIL = null;
  function acilis() {
    oda('sade'); pencere(24, 110, 280, 150); pencere(1616, 110, 280, 150);
    D.rr(c, 372, 40, 1176, 480, 10, '#c98f56', 7); D.rr(c, 398, 66, 1124, 428, 4, '#1f5d4c', 5); D.rr(c, 760, 508, 400, 20, 5, '#e2a85c', 5); D.rr(c, 800, 500, 46, 10, 3, '#fff', 3); D.rr(c, 860, 500, 30, 10, 3, '#ffd23f', 3); D.rr(c, 1050, 492, 66, 18, 4, '#3f7fe0', 3.5);
    if (!ACIL) { ACIL = []; var arka = ['zurafa', 'fil', 'aslan', 'ahtapot', 'kanguru', 'yunus', 'fok'], on = ['kaplumbaga', 'kedi', 'papagan', 'pug', 'karinca', 'baykus', 'tavsan', 'iguana']; arka.forEach(function (a, i) { ACIL.push([a, 200 + i * 253, 832, 1.02]); }); on.forEach(function (a, i) { ACIL.push([a, 130 + i * 237, 1046, 1.04]); }); }
    ACIL.forEach(function (a, i) {
      var A = Hayvan[a[0]], s = Hayvan.poz(), u = (Z.t * 0.5 + i * 0.37) % 6, e = D.back(D.seg(Z.t, 0.1 + i * 0.05, 0.6 + i * 0.05)); s.m = 'dik'; s.t = Z.t + i * 1.3; s.shut = (s.t % 4.1) > 3.97 ? 1 : 0; s.lx = sin(s.t * 0.6) * 0.7; s.hr = sin(s.t * 1.3) * 0.05; s.crest = 0.8;
      if (u < 0.6) { s.rh = [74, -150 + sin(Z.t * 14) * 12]; s.joy = 1; }
      c.save(); c.translate(a[1], a[2] + (1 - e) * 340); c.scale(a[3], a[3]); D.golge(c, 0, 0, 74, 0.2); Hayvan.ciz(c, A, s); c.restore();
    });
  }

  /* ---- Sınıf ---- */
  Z.odakla = function (id, hayvan) { var q = Z.idx[id]; Z.odak = q; Z.kHedef = 1; Z.aktor = new Davranis.Aktor(Hayvan[hayvan]); Z.duygu(id, { lx: 0.9 }); };
  Z.uzaklas = function () { Z.kHedef = 0; };
  function sinif(dt) {
    var q = Z.odak, k = SM(Z.k), a = Z.aktor, sars = a ? a.sars : 0, i, r, p;
    c.save(); c.translate(sin(Z.t * 71) * sars, cos(Z.t * 83) * sars * 0.8);
    if (q && k > 0) { var z = 2.06 / q.o, fx = q.x + 122 * q.o, fy = q.y, sx = L(W / 2, 455, k), sy = L(H / 2, 1000, k), cx = L(W / 2, fx, k), cy = L(H / 2, fy, k), kz = L(1, z, k); c.translate(sx, sy); c.scale(kz, kz); c.translate(-cx, -cy); }
    oda();
    var xs = q && k > 0.98 ? [q.x - 330, q.x + 900] : [-1e4, 1e4];
    for (i = 0; i < Z.ogr.length; i++) {
      p = Z.ogr[i]; if (p === q && k > 0) continue; if (p.x < xs[0] || p.x > xs[1]) continue;
      r = q && p.sira > q.sira ? 1 - k : 1; if (r <= 0.02) continue; c.globalAlpha = r;
      if (Z.vurgu === p.id) { c.save(); c.translate(p.x, p.y - 150 * p.o); var g = c.createRadialGradient(0, 0, 20, 0, 0, 170); g.addColorStop(0, 'rgba(255,214,64,.95)'); g.addColorStop(1, 'rgba(255,214,64,0)'); c.fillStyle = g; c.fillRect(-170, -170, 340, 340); c.restore(); }
      ogrCiz(p, dt, 0, p.durum === 'yok'); c.globalAlpha = 1;
    }
    if (q && k > 0) {
      c.fillStyle = 'rgba(24,58,72,' + (0.56 * k).toFixed(3) + ')'; c.fillRect(-600, -600, 3700, 2400);
      c.save(); c.translate(q.x, q.y); c.scale(q.o, q.o); c.globalAlpha = 0.5 * k; D.e(c, 110, 4, 330, 46, '#fff3c4', 0); c.globalAlpha = 1; c.restore();
      ogrCiz(q, dt, a && a.temasK ? 0.13 * a.temasK : 0); if (a) aktorCiz(a, q.x, q.y, q.o, -1);
    }
    c.restore();
  }
  function aktorCiz(a, x, y, o, ayna) {
    c.save(); c.translate(x, y); c.scale(o * ayna, o);
    if (a.delik) D.e(c, a.ev, 2, 84 * a.delik, 17 * a.delik, '#3a2a22', 4);
    a.ciz(c);
    if (a.kukre > 0.05) { var k = a.kafa(); for (var i = 0; i < 4; i++) { var r = 100 + ((Z.t * 2.4 + i / 4) % 1) * 190; c.globalAlpha = a.kukre * (1 - (r - 100) / 190); c.beginPath(); c.arc(k[0], k[1], r, -0.62, 0.62); c.lineWidth = 11; c.strokeStyle = '#ffd23f'; c.lineCap = 'round'; c.stroke(); } }
    c.restore();
  }

  /* ---- Final ---- */
  Z.finalKur = function (ids, hayvanlar) {
    Z.mod = 'final'; Z.finalist = ids.map(function (id, i) { var q = Z.idx[id]; return { id: id, g: q.g, x: i ? 1772 : 148, y: 1012, o: 1.24, d: { joy: 0, sad: 0, kol: 0, hop: 0, lx: 0, ly: 0, hr: 0 }, h: { joy: 0, sad: 0, kol: 0, hop: 0, lx: 0, ly: 0, hr: 0 }, faz: i * 2.2, durum: 'bekliyor' }; });
    Z.finalist.forEach(function (f) { Z.idx[f.id] = f; }); Z.tribun = [];
    var tv = Z.finalist.map(function (f, i) { return Hayvan.bayrakTuvali(f.g.ad.toLocaleUpperCase('tr-TR'), Z.TAKIM[i]); }), yer = [[446, [78, 238, 398]], [622, [64, 224, 384]], [798, [300, 440]]], n = [0, 0];
    hayvanlar.forEach(function (h, i) { var t = i % 2, k = n[t]++, r = k < 3 ? 0 : k < 6 ? 1 : 2, x = yer[r][1][k - r * 3]; Z.tribun.push({ id: h, takim: t, x: t ? W - x - 66 : x, y: yer[r][0], tuval: tv[t], faz: i * 0.77, joy: 0.6, sad: 0, hj: 0.6, hs: 0 }); });
    Z.tribun.sort(function (a, b) { return a.y - b.y; });
  };
  Z.taraftar = function (takim, joy, sad) { Z.tribun.forEach(function (h) { if (takim < 0 || h.takim === takim) { h.hj = joy; h.hs = sad; } }); };
  Z.finalSor = function (i, hayvan) { Z.finalSira = i; Z.aktor = new Davranis.Aktor(Hayvan[hayvan]); Z.duygu(Z.finalist[i].id, { lx: i ? -0.9 : 0.9 }); };
  function basamak(x, y, w, h) { D.rr(c, x, y, w, h, 5, '#e2a85c', 5); D.rr(c, x + 6, y + 14, w - 12, h - 20, 2, '#b8793e', 0); for (var i = 1; i < 6; i++) D.line(c, [x + i * w / 6, y + 16, x + i * w / 6, y + h - 8], 3, '#8f5a2c'); }
  function final(dt) {
    var a = Z.aktor, sars = a ? a.sars : 0, i; c.save(); c.translate(sin(Z.t * 71) * sars, cos(Z.t * 83) * sars * 0.8);
    oda('sade'); flama(92, 5);
    for (i = 0; i < 2; i++) { c.save(); if (i) { c.translate(W, 0); c.scale(-1, 1); } basamak(-20, 442, 520, 60); basamak(-20, 618, 510, 60); basamak(200, 794, 330, 60); c.restore(); }
    Z.tribun.forEach(function (h) {
      if (a && a.A.id === h.id && !a.bos) return; var s = Hayvan.poz(), v = 1 - Math.pow(0.01, dt); h.joy += (h.hj - h.joy) * v; h.sad += (h.hs - h.sad) * v;
      s.m = 'dik'; s.t = Z.t * (1 + h.joy * 0.4) + h.faz; s.joy = h.joy; s.sad = h.sad; s.crest = 1 - h.sad; s.ear = h.sad * 0.8; s.hr = h.sad * 0.15; s.shut = (s.t % 3.9) > 3.8 ? 1 : 0; s.talk = h.joy > 0.8 ? Math.abs(sin(s.t * 7)) : 0; s.lx = h.takim ? -0.6 : 0.6; s.ly = 0.4; s.bayrak = { tuval: h.tuval };
      var zi = -Math.abs(sin(s.t * 5)) * 20 * h.joy; c.save(); c.translate(h.x, h.y + zi); c.scale(0.6, 0.6); Hayvan.ciz(c, Hayvan[h.id], s); c.restore();
    });
    Z.finalist.forEach(function (f, i) { var t = a && Z.finalSira === i && a.temasK ? 0.13 * a.temasK * (i ? -1 : 1) : 0; if (Z.finalSira === i && Z.isik) { c.globalAlpha = 0.55; D.e(c, f.x + (i ? -120 : 120), f.y + 4, 330, 44, '#fff3c4', 0); c.globalAlpha = 1; } ogrCiz(f, dt, t); });
    if (a) aktorCiz(a, Z.finalist[Z.finalSira].x, Z.finalist[Z.finalSira].y, 1.24, Z.finalSira ? 1 : -1);
    c.restore();
  }

  /* ---- Kutlama ---- */
  Z.kutlamaKur = function (id, hayvanlar) { Z.mod = 'kutlama'; Z.sampiyon = Z.idx[id].g; Z.cember = hayvanlar; Z.kT = 0; Z.konf = []; for (var i = 0; i < 90; i++) Z.konf.push({ x: Math.random() * W, y: -Math.random() * H, v: 130 + Math.random() * 190, r: Math.random() * 6, w: 11 + Math.random() * 13, c: ['#ff5b6e', '#ffd23f', '#4aa8e0', '#54d18c', '#b574e8', '#ffffff'][i % 6] }); Z.notalar = []; };
  function kutlama(dt) {
    var i, b = Ses.vurus(), t = Z.t, n = Z.cember.length; Z.kT += dt;
    c.fillStyle = '#2b5fb8'; c.fillRect(0, 0, W, H); c.save(); c.translate(960, 560); c.rotate(t * 0.12); for (i = 0; i < 12; i++) { c.rotate(PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(1500, -200); c.lineTo(1500, 200); c.closePath(); c.fillStyle = i % 2 ? '#3b74d6' : '#3268c8'; c.fill(); } c.restore();
    D.e(c, 960, 824, 900, 246, '#ffd98a', 6); D.e(c, 960, 824, 760, 190, '#ffe9b8', 0); D.e(c, 960, 824, 520, 126, '#ffd98a', 0);
    var gir = D.out(D.seg(Z.kT, 0, 1.6)), hs = Z.cember.map(function (id, i) { var a = i / n * PI * 2 + Z.kT * 0.2, R = L(2.1, 1, gir); return { id: id, i: i, x: 960 + cos(a) * 800 * R, y: 826 + sin(a) * 160 * R, z: 0.66 + (sin(a) + 1) * 0.14 }; });
    hs.push({ s: 1, y: 838 }); hs.sort(function (a, b) { return a.y - b.y; });
    hs.forEach(function (h) {
      if (h.s) return sampiyonCiz(b);
      var s = Hayvan.poz(); s.m = 'dik'; s.t = t + h.i; s.calgi = true; s.bt = b + (h.i % 2) * 0; s.crest = 1; s.joy = (Math.floor(b / 4) + h.i) % 3 === 0 ? 1 : 0; s.talk = 0.35 + 0.65 * Math.abs(sin(b * PI + h.i)); s.hr = sin(b * PI / 2 + h.i) * 0.12; s.shut = (s.t % 3.9) > 3.8 ? 1 : 0; s.lx = (960 - h.x) / 800; s.ly = h.y > 838 ? -0.5 : 0.2;
      var zi = -Math.abs(sin(b * PI + (h.i % 2) * PI / 2)) * 20; c.save(); c.translate(h.x, h.y); c.scale(h.z, h.z); D.golge(c, 0, 2, 78, 0.2); c.translate(0, zi); Hayvan.ciz(c, Hayvan[h.id], s); c.restore();
      if (Math.random() < dt * 0.35) Z.notalar.push({ x: h.x + (Math.random() - 0.5) * 60, y: h.y - 230 * h.z, a: 0, f: Math.random() * 6 });
    });
    for (i = Z.notalar.length - 1; i >= 0; i--) { var q = Z.notalar[i]; q.a += dt; q.y -= 70 * dt; if (q.a > 2.2) { Z.notalar.splice(i, 1); continue; } c.save(); c.globalAlpha = 1 - q.a / 2.2; c.translate(q.x + sin(q.a * 4 + q.f) * 16, q.y); c.scale(1.7, 1.7); D.line(c, [5, -1, 5, -22, 14, -15], 5, '#fff'); D.e(c, 0, 0, 7, 5.4, '#fff', 0, -0.4); D.line(c, [5, -1, 5, -22, 14, -15], 2.6); D.e(c, 0, 0, 5.4, 4, INK, 0, -0.4); c.restore(); }
    Z.konf.forEach(function (p) { p.y += p.v * dt; p.r += dt * 3; if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; } c.save(); c.translate(p.x + sin(p.r) * 22, p.y); c.rotate(p.r); c.scale(1, Math.max(0.15, Math.abs(cos(p.r * 1.7)))); c.fillStyle = p.c; c.fillRect(-p.w / 2, -p.w / 3, p.w, p.w * 0.66); c.restore(); });
  }
  function sampiyonCiz(b) {
    var s = Ogrenci.yarim(), z = 1.62; s.t = Z.t; s.joy = 1; s.kol = 1; s.hr = sin(b * PI / 2) * 0.09; s.talk = 0.6;
    c.save(); c.translate(960, 838); c.scale(z, z); D.golge(c, 0, 0, 110, 0.25);
    c.save(); c.translate(0, 18 - Math.abs(sin(b * PI)) * 9); Ogrenci.ust(c, Z.sampiyon, s); c.translate(s.hx, -205 + s.hy); c.rotate(s.hr); D.p(c, 'M-34 -52 L-42 -92 L-19 -72 L0 -102 L19 -72 L42 -92 L34 -52 C16 -46 -16 -46 -34 -52Z', '#ffc93c'); D.e(c, -42, -94, 5, 5, '#ff5b6e', 3); D.e(c, 0, -104, 6, 6, '#4aa8e0', 3); D.e(c, 42, -94, 5, 5, '#ff5b6e', 3); D.e(c, 0, -64, 6, 6, '#ff5b6e', 3); c.restore();
    D.rr(c, -78, -92, 156, 92, 8, '#ffc93c', 5); D.rr(c, -88, -100, 176, 18, 6, '#ffe26a', 5); D.yildiz(c, 0, -40, 32, '#ffffff', 0, 4); D.text(c, '1', 0, -28, 32, 40, INK, 800); c.restore();
  }

  /* ---- Mürekkep lekesi ---- */
  var LEKE = [[250, 260, 130], [560, 480, 90], [120, 640, 80], [700, 190, 74], [420, 820, 110], [840, 640, 60]];
  function murekkepCiz(dt) { if (Z.aktor && Z.aktor.murekkep) { Z.murekkep = 3; Z.aktor.murekkep = 0; Ses.sic(); } if (Z.murekkep <= 0) return; Z.murekkep -= dt; var a = Math.min(1, Z.murekkep), ak = 3 - Z.murekkep; c.save(); c.globalAlpha = a * 0.94; if (Z.mod === 'final' && Z.finalSira) { c.translate(W, 0); c.scale(-1, 1); } LEKE.forEach(function (l, i) { var r = l[2] * D.back(D.seg(ak, i * 0.05, i * 0.05 + 0.2)); if (Z.mod === 'final') { if (i === 3 || i === 5) return; } if (r <= 0) return; D.e(c, l[0], l[1], r, r * 0.92, '#2b1f45', 0); for (var j = 0; j < 7; j++) D.e(c, l[0] + cos(j * 0.9 + i) * r * 1.05, l[1] + sin(j * 0.9 + i) * r, r * 0.27, r * 0.27, '#2b1f45', 0); D.line(c, [l[0] - r * 0.3, l[1], l[0] - r * 0.3, l[1] + r + ak * 60], r * 0.22, '#2b1f45'); D.line(c, [l[0] + r * 0.35, l[1], l[0] + r * 0.35, l[1] + r * 0.8 + ak * 34], r * 0.17, '#2b1f45'); D.e(c, l[0] - r * 0.35, l[1] - r * 0.35, r * 0.17, r * 0.11, '#6a5a94', 0, -0.6); }); c.restore(); }

  /* ---- Kare ---- */
  Z.kare = function (dt) {
    Z.t += dt; Z.k += (Z.kHedef - Z.k > 0 ? 1 : -1) * Math.min(Math.abs(Z.kHedef - Z.k), dt / 0.85);
    if (Z.k === 0 && Z.kHedef === 0 && Z.mod === 'sinif') { Z.odak = null; Z.aktor = null; }
    if (Z.aktor) Z.aktor.guncel(dt);
    var f = cv.width / W; c.setTransform(f, 0, 0, f, 0, 0); c.globalAlpha = 1;
    if (Z.mod === 'acilis') acilis(); else if (Z.mod === 'final') final(dt); else if (Z.mod === 'kutlama') kutlama(dt); else sinif(dt);
    murekkepCiz(dt);
  };
  /* Hayvanın başının ekrandaki yüksekliği (balon kuyruğu için) */
  Z.kafaY = function () { var a = Z.aktor; if (!a || !a.s) return 500; var k = a.kafa(); return Z.mod === 'final' ? Z.finalist[Z.finalSira].y + k[1] * 1.24 : 1000 + k[1] * 2.06; };
  return Z;
})();
