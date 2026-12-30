/* Hayvanların sınıftaki davranışları.
   Çerçeve: öğrenci x=0'da, hayvan sola doğru (negatif x) durur ve öğrenciye (sağa) bakar. Ekranda aynalanır.
   s = duruş (yüz, kulak, kuyruk...), o = {x,y,r,sx,sy,yon} gövde konumu, u = evre içi saniye. */
var Davranis = (function () {
  var sin = Math.sin, abs = Math.abs, PI = Math.PI, B = {}, L = D.lerp, SM = D.smooth, G = D.seg;
  var UZAK = -900;

  function Aktor(A) { this.A = A; this.evre = 'giris'; this.u = 0; this.t = 0; this.fl = {}; this.par = []; this.sars = 0; this.murekkep = 0; this.evBasi(); }
  var P = Aktor.prototype;
  P.evBasi = function () { var A = this.A, k = Hayvan.temas(A); this.taban = A.masa ? -105 : 0; this.ev = -(48 + (A.masa ? 22 : 38) + k[0]); };
  P.gec = function (e) { this.evre = e; this.u = 0; this.fl = {}; };
  P.an = function (k, t, f) { if (this.u >= t && !this.fl[k]) { this.fl[k] = 1; f.call(this); } };
  P.guncel = function (dt) {
    this.t += dt; this.u += dt; var b = B[this.A.id], e = this.evre, i, p;
    this.s = Hayvan.poz(); this.s.t = this.t; this.o = { x: 0, y: 0, r: 0, sx: 1, sy: 1, yon: 1, kes: false };
    var g = this.t % 3.7; this.s.shut = g > 3.55 ? 1 : 0;
    if (e === 'giris') { b.giris.call(this, this.s, this.o, this.u); if (this.u >= b.gS) this.gec('sor'); }
    else if (e === 'sor') { b.sor && b.sor.call(this, this.s, this.o, this.u); if (this.konus > 0) { this.konus -= dt; this.s.talk = 0.25 + 0.75 * abs(sin(this.t * 13)); this.s.hr += sin(this.t * 5) * 0.04; } else { this.s.lx = 0.9; this.s.ly = -0.1; } }
    else if (e === 'iyi') { iyi.call(this, b); } else if (e === 'kotu') { kotu.call(this, b); }
    else if (e === 'gitti') this.bos = true;
    this.sars = Math.max(0, this.sars - dt * 26);
    for (i = this.par.length - 1; i >= 0; i--) { p = this.par[i]; p.y0 += dt; if (p.y0 > p.om) { this.par.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; if (p.yer !== undefined && p.y > p.yer) { p.y = p.yer; p.vy *= p.tip === 'top' ? -0.62 : -0.3; if (p.tip !== 'top') p.vx *= 0.5; } }
  };
  /* Kafa kafaya: k=1'de alın öğrencinin başına değer */
  P.dokun = function (k, rear, uz) {
    var A = this.A, s = this.s, o = this.o, q = A.q, z = A.olcek || 1; o.x += (uz ? uz[1] : 16) * k; if (uz) o.sy *= 1 + (uz[0] - 1) * k;
    var tx = (-43 - this.ev - o.x) / z, ty = (-214 - this.taban - o.y) / (z * o.sy), hx = tx - A.cr, hy = ty + 4; rear = rear || 0; s.rear = rear * k;
    if (s.rear && q) { var jx = -q.L / 2, jy = -q.H - q.R * 0.1, a = s.rear, dx = hx - jx, dy = hy - jy; hx = jx + dx * Math.cos(a) - dy * sin(a); hy = jy + dx * sin(a) + dy * Math.cos(a); s.hr += a * 0.7 * k; }
    s.hx = L(s.hx, hx - A.yb[0], k); s.hy = L(s.hy, hy - A.yb[1], k);
  };
  P.at = function (tip, x, y, n, o) {   /* parçacık */
    o = o || {}; for (var i = 0; i < n; i++) { var a = (o.a === undefined ? -PI / 2 : o.a) + (Math.random() - 0.5) * (o.ac === undefined ? PI : o.ac), v = (o.v || 160) * (0.5 + Math.random() * 0.8);
      this.par.push({ tip: tip, x: x + (Math.random() - 0.5) * (o.w || 20), y: y + (Math.random() - 0.5) * (o.h || 10), vx: Math.cos(a) * v, vy: sin(a) * v, g: o.g === undefined ? 0 : o.g, r: Math.random() * 6, vr: (Math.random() - 0.5) * 6, y0: 0, om: (o.om || 1.2) * (0.7 + Math.random() * 0.6), b: (o.b || 10) * (0.7 + Math.random() * 0.6), yer: o.yer, renk: o.renk }); }
  };
  function parCiz(c, p) {
    var k = p.y0 / p.om, a = 1 - k * k; c.save(); c.globalAlpha *= a;
    if (p.tip === 'kalp') D.kalp(c, p.x, p.y, p.b * D.back(Math.min(1, k * 5)), p.renk, 1, sin(p.r) * 0.3);
    else if (p.tip === 'yildiz') D.yildiz(c, p.x, p.y, p.b, p.renk, p.r);
    else if (p.tip === 'toz') D.e(c, p.x, p.y, p.b * (1 + k * 1.4), p.b * (0.8 + k), p.renk || '#f3e4cc', 3);
    else if (p.tip === 'buhar') D.e(c, p.x, p.y, p.b * (0.6 + k * 1.6), p.b * (0.6 + k * 1.6), '#ffffff', 3);
    else if (p.tip === 'damla') D.damla(c, p.x, p.y, p.b, 1);
    else if (p.tip === 'top') Hayvan.top(c, p.x, p.y - 32, 32, p.r);
    else if (p.tip === 'mur') D.e(c, p.x, p.y, p.b, p.b * 0.9, '#2b1f45', 0);
    else if (p.tip === 'tuy') { c.translate(p.x, p.y); c.rotate(p.r); D.p(c, 'M0 -12 C8 -6 8 6 0 14 C-8 6 -8 -6 0 -12Z', p.renk || '#c3cad8', 2.5); }
    else if (p.tip === 'konfeti') { c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.renk || ['#ff5b6e', '#ffd23f', '#4aa8e0', '#54d18c', '#b574e8'][Math.floor(p.b * 97) % 5]; c.fillRect(-p.b / 2, -p.b / 4, p.b, p.b / 2); }
    else if (p.tip === 'nota') { c.translate(p.x, p.y); c.rotate(sin(p.r) * 0.3); D.e(c, 0, 0, 6, 4.6, INK, 0, -0.4); D.line(c, [5, -1, 5, -22, 14, -15], 3); }
    else if (p.tip === 'kizgin') { c.translate(p.x, p.y); c.scale(p.b / 10, p.b / 10); D.p(c, 'M-9 -3 Q-3 -3 -3 -9 M3 -9 Q3 -3 9 -3 M9 3 Q3 3 3 9 M-3 9 Q-3 3 -9 3', null, 5, '#e8323f'); }
    c.restore();
  }
  P.kafa = function () { var A = this.A, z = A.olcek || 1; return [this.ev + this.o.x + (A.yb[0] + this.s.hx) * z, this.taban + this.o.y + (A.yb[1] + this.s.hy) * z]; };
  P.ciz = function (c) {
    var A = this.A, o = this.o, x = this.ev + o.x, y = this.taban + o.y, i;
    if (!this.s || this.bos) return;
    if (A.masa) kitaplar(c, this.ev, this);
    c.save(); if (o.kes) { c.beginPath(); c.rect(x - 400, -900, 800, 900 + this.taban + 4); c.clip(); }
    if (!o.kes) { var yk = D.clamp(1 + o.y / 260, 0.25, 1); D.golge(c, x, this.taban && abs(o.x) < 70 ? this.taban : 2, 74 * yk * (A.id === 'fil' ? 1.4 : 1), 0.2 * yk); }
    c.translate(x, y); c.scale(o.yon * o.sx, o.sy); if (o.r) { c.translate(0, -(o.mer || 0)); c.rotate(o.r); c.translate(0, o.mer || 0); }
    Hayvan.ciz(c, A, this.s); c.restore();
    for (i = 0; i < this.par.length; i++) parCiz(c, this.par[i]);
  };
  /* Küçük hayvanların kürsüsü: kitap yığını */
  function kitaplar(c, x, a) {
    var k = a.evre === 'giris' ? D.back(G(a.u, 0, 0.45)) : 1, son = B[a.A.id][a.evre === 'iyi' ? 'iS' : 'kS'], cik = (a.evre === 'iyi' || a.evre === 'kotu') ? G(a.u, son - 0.5, son) : 0;
    c.save(); c.globalAlpha *= 1 - cik; c.translate(x, (1 - k) * -260);
    [['#e23d50', 128, 0], ['#3f7fe0', 116, 7], ['#ffc93c', 122, -5], ['#54b87a', 108, 3]].forEach(function (b, i) { var y = -26 - i * 26; D.rr(c, b[2] - b[1] / 2, y, b[1], 26, 5, b[0], 4); D.rr(c, b[2] - b[1] / 2 + 8, y + 7, b[1] - 12, 12, 3, '#fffaf0', 0); D.line(c, [b[2] - b[1] / 2 + 10, y + 13, b[2] + b[1] / 2 - 6, y + 13], 2, '#d8cfc0'); });
    c.restore();
  }
  Aktor.parCiz = parCiz;

  /* ---------- Ortak akış ---------- */
  function sevin(s, k) { s.joy = Math.max(s.joy, k); s.crest = L(s.crest, 1, k); }
  function iyi(b) {   /* 0-0.5 sevinç · 0.5-2.0 kafa kafaya · sonra kendine özgü kutlama ve çıkış */
    var s = this.s, o = this.o, u = this.u, k = SM(G(u, 0.35, 0.85)) * (1 - SM(G(u, 1.95, 2.3)));
    sevin(s, SM(G(u, 0, 0.2))); this.temasK = k; if (b.once) b.once.call(this, s, o, u);
    if (u < 0.45 && !b.yavas) o.y -= sin(G(u, 0, 0.45) * PI) * 26;
    this.an('ses', 0, function () { Ses.hayvan(this.A.id, 'iyi'); });
    if (k > 0) { this.dokun(k, b.rear, b.uzan); s.hr += sin(u * 11) * 0.07 * k; s.hy += sin(u * 11) * 3 * k; s.shut = k > 0.5 ? 1 : 0; }
    this.an('kalp', 0.9, function () { Ses.kalp(); this.at('kalp', -30, -285, 5, { v: 90, om: 1.6, b: 15, ac: 1.6, w: 60 }); this.at('yildiz', -30, -240, 4, { v: 150, om: 0.8, b: 9 }); });
    this.an('kalp2', 1.45, function () { this.at('kalp', -30, -285, 3, { v: 80, om: 1.5, b: 12, ac: 1.4, w: 60, renk: '#ff8fb8' }); });
    if (u > 1.9) b.iyi.call(this, s, o, u - 2.1 < 0 ? 0 : u - 2.1);
    if (u >= b.iS) this.gec('gitti');
  }
  function kotu(b) {  /* 0-1.3 yüzü asılır, morali bozulur · sonra kızar · söylenerek gider */
    var s = this.s, o = this.o, u = this.u, uz = SM(G(u, 0.05, 0.45)), kz = SM(G(u, 1.25, 1.55));
    this.temasK = 0; s.sad = uz * (1 - kz); s.mad = kz; s.ear = Math.max(s.ear, uz * 0.75 * (1 - kz * 0.5)); s.crest = L(s.crest, 0, uz); s.ly = 0.7 * s.sad; s.hr += 0.13 * s.sad; s.hy += 13 * s.sad; o.sy *= 1 - 0.05 * s.sad;
    this.an('ses', 0.15, function () { Ses.hayvan(this.A.id, 'kotu'); });
    this.an('kz', 1.35, function () { var k = this.kafa(); this.at('kizgin', k[0] - 34, k[1] - 62, 1, { v: 10, om: 1.6, b: 17, w: 1, h: 1 }); });
    b.kotu.call(this, s, o, u - 1.3);
    if (u >= b.kS) this.gec('gitti');
  }
  function yuruGel(s, o, u, T, hiz) { var k = G(u, 0, T), e = 1 - Math.pow(1 - k, 1.6); o.x = UZAK * (1 - e); s.ph = u * hiz; s.mv = SM(G(1 - k, 0, 0.12)); }
  function yuruGit(s, o, v, T, hiz) { var k = G(v, 0, T); if (k <= 0) return; o.x += Math.pow(k, 1.5) * 1250; s.ph = v * hiz; s.mv = 1; }     /* öğrencinin önünden geçerek */
  function kizGit(s, o, v, T, hiz) { var k = G(v, 0, T); if (k <= 0) return; o.yon = -1; o.x -= Math.pow(k, 1.4) * 900; s.ph = v * hiz; s.mv = 1; }  /* sırtını dönüp gider */

  /* ---------- KEDİ: süzülerek gelir, sürtünür; kızınca kabarır, tıslar ---------- */
  B.kedi = { gS: 2.5, iS: 4.6, kS: 4.7, rear: 0.3,
    giris: function (s, o, u) { yuruGel(s, o, u, 2.3, 9); s.hr = sin(u * 4.5) * 0.06; s.shut = 0.35; },
    sor: function (s) { s.hr += sin(this.t * 1.3) * 0.05; },
    iyi: function (s, o, v) { s.hr = sin(v * 5) * 0.1; if (v < 0.7) { o.sy = 1 - sin(v / 0.7 * PI) * 0.1; o.sx = 1 + sin(v / 0.7 * PI) * 0.08; } yuruGit(s, o, v - 0.6, 1.8, 11); },
    kotu: function (s, o, v) { if (v < 0) return; s.puff = SM(G(v, 0, 0.2)); s.ear = 1; if (v < 1.6) { o.sy = 1.08; o.sx = 0.95; o.x += sin(v * 46) * 3; s.talk = v < 0.9 ? 0.9 : 0; this.an('tis', 1.4, function () { this.at('toz', -70, -165, 5, { v: 170, a: 0, ac: 0.8, b: 6, om: 0.5 }); }); } kizGit(s, o, v - 1.7, 1.6, 15); } };

  /* ---------- SULTAN PAPAĞANI: uçarak konar, ibiğini kaldırır; kızınca ibik iner, çığlık atar ---------- */
  B.papagan = { gS: 2.3, iS: 4.8, kS: 4.8,
    giris: function (s, o, u) { var k = G(u, 0.2, 2), e = D.out(k); o.x = UZAK * (1 - e); o.y = -330 * (1 - e) - sin(k * PI) * 60 + sin(u * 14) * 6 * (1 - k); s.wing = 1 - SM(G(u, 1.8, 2.1)); o.r = -0.25 * (1 - k); s.crest = SM(G(u, 1.9, 2.2)); if (u % 0.24 < 0.017 && k < 1) Ses.kanat(); },
    sor: function (s) { s.crest = 0.8 + sin(this.t * 2) * 0.2; s.hy = abs(sin(this.t * 3.4)) * -6; s.hr = sin(this.t * 1.7) * 0.18; },
    iyi: function (s, o, v) { if (v < 0.9) { s.hy = -abs(sin(v * 14)) * 16; s.hr = sin(v * 14) * 0.25; if (v > 0.1) s.wing = 0.35; } else { var k = G(v, 0.9, 2.6); s.wing = 1; o.x += k * k * 1000 + sin(k * PI * 2) * 120; o.y -= sin(k * PI) * 170 + k * 120; o.r = -k * PI * 2 * (k < 1 ? 1 : 0); o.mer = 70; this.an('tuy', 3.1, function () { this.at('tuy', -120, -260, 4, { v: 60, g: 60, om: 1.6 }); this.at('nota', -60, -300, 3, { v: 90, om: 1.4 }); }); } },
    kotu: function (s, o, v) { if (v < 0) return; s.puff = 1; s.crest = 0.05; if (v < 1.7) { s.wing = 0.8; s.hy += sin(v * 24) * 8; s.talk = abs(sin(v * 12)); o.y -= abs(sin(v * 9)) * 14; this.an('t1', 1.5, function () { this.at('tuy', this.ev, -230, 5, { v: 130, g: 90, om: 1.3 }); }); this.an('t2', 2.2, function () { this.at('tuy', this.ev, -230, 4, { v: 130, g: 90, om: 1.3, renk: '#ffe26a' }); }); } else { var k = G(v, 1.7, 3.4); s.wing = 1; o.yon = -1; o.x -= k * k * 900; o.y -= k * 260 + sin(v * 20) * 12; } } };

  /* ---------- PUG: paytak koşar, dili dışarıda; üzülünce yere yapışır, sonra havlar ---------- */
  B.pug = { gS: 2.4, iS: 4.7, kS: 5, rear: 0.38,
    giris: function (s, o, u) { yuruGel(s, o, u, 2.2, 17); s.dil = 1; o.y = -abs(sin(s.ph)) * 9 * s.mv; o.r = sin(s.ph) * 0.05 * s.mv; },
    sor: function (s) { s.dil = this.konus > 0 ? 0 : 0.8 + sin(this.t * 9) * 0.2; s.hr = sin(this.t * 1.1) > 0.3 ? 0.24 : -0.04; },
    iyi: function (s, o, v) { s.dil = 1; if (v < 1) { o.y -= abs(sin(v * PI * 2)) * 46; var a = Math.cos(v * PI * 4); o.sx = abs(a) < 0.15 ? 0.15 : abs(a); o.yon = a < 0 ? -1 : 1; } else { yuruGit(s, o, v - 1, 1.5, 20); o.y -= abs(sin(s.ph)) * 14; } },
    kotu: function (s, o, v) { if (v < 0) { o.sy *= 1 - 0.24 * SM(G(v, -1.2, -0.6)); s.ear = 1; return; } var h = [0, 0.3, 0.6, 1]; if (v < 1.5) h.forEach(function (t) { var k = G(v, t, t + 0.22); if (k > 0 && k < 1) { o.y -= sin(k * PI) * 26; s.talk = 1; s.hr -= sin(k * PI) * 0.2; } }); kizGit(s, o, v - 1.7, 1.9, 17); if (v > 1.7) { o.y -= abs(sin(s.ph)) * 10; } } };

  /* ---------- ZÜRAFA: uzun adımlar, boynunu eğip dokunur; küsünce boynu yere iner, sonra dimdik ---------- */
  B.zurafa = { gS: 2.9, iS: 5, kS: 5.1, yavas: true, once: function (s, o, u) { if (u < 2.1) s.hy = 62; },
    giris: function (s, o, u) { yuruGel(s, o, u, 2.5, 6.2); s.hx = sin(s.ph) * 9 * s.mv; s.hr = sin(s.ph) * 0.05; s.hy = 62 * SM(G(u, 2.3, 2.9)); s.hx += 0; },
    sor: function (s) { s.hy = 62 + sin(this.t * 1.5) * 5; s.hx += sin(this.t * 1.1) * 6; },
    iyi: function (s, o, v) { s.hy = L(62, 0, SM(G(v, 0, 0.5))); s.hx = sin(v * 7) * 34 * (1 - G(v, 1, 1.4)); s.hr = sin(v * 7 + 0.6) * 0.18; yuruGit(s, o, v - 0.9, 1.9, 8); },
    kotu: function (s, o, v) { var in_ = SM(G(v, -1.2, -0.3)) * (1 - D.back(G(v, 0, 0.35))); s.hy = 62 * (1 - G(v, 0, 0.3)) + 214 * Math.max(0, in_); s.hx += 26 * in_; if (v < 0) return; if (v < 1.6) { s.ph = v * 16; s.mv = 0.45; s.hr = -0.16; s.lx = -0.6; s.ly = -0.8; this.an('b1', 1.9, function () { var k = this.kafa(); Ses.buhar(); this.at('buhar', k[0] + 26, k[1] + 26, 6, { v: 150, a: 0.3, ac: 0.7, b: 11, om: 0.7 }); }); this.an('d1', 1.5, function () { Ses.tup(0.3); }); this.an('d2', 2.0, function () { Ses.tup(0.3); }); this.an('d3', 2.5, function () { Ses.tup(0.3); }); } kizGit(s, o, v - 1.8, 2, 10); } };

  /* ---------- FİL: her adımda yer sarsılır; sevinince hortumundan konfeti, kızınca tepinir ---------- */
  B.fil = { gS: 3, iS: 5.1, kS: 5.3,
    giris: function (s, o, u) { yuruGel(s, o, u, 2.8, 6.4); var n = Math.floor(s.ph / PI); if (n !== this.fl.n && u > 0.4 && s.mv > 0.2) { this.fl.n = n; this.sars = 7; Ses.tup(0.35); } s.trunk = 0.12 + sin(u * 3) * 0.1; o.r = sin(s.ph) * 0.015; },
    sor: function (s) { s.trunk = 0.15 + sin(this.t * 1.6) * 0.12 + (this.konus > 0 ? 0.25 : 0); },
    iyi: function (s, o, v) { s.trunk = SM(G(v, 0, 0.3)) * (1 - SM(G(v, 1.5, 1.9))); s.hr = -0.1 * s.trunk; this.an('kon', 2.45, function () { Ses.hayvan('fil', 'sor'); }); if (v > 0.35 && v < 1.4 && this.par.length < 90) { var k = this.kafa(); this.at('konfeti', k[0] + 110, k[1] - 62, 3, { v: 520, ac: 1, g: 620, b: 15, om: 1.8, yer: 0 }); } yuruGit(s, o, v - 1.2, 1.8, 9); },
    kotu: function (s, o, v) { if (v < 0) return; if (v < 2) { var z = abs(sin(v * 7)); o.y -= z * 34; s.trunk = 0.75; s.talk = 0.7; if (z < 0.12 && v > 0.2 && !(this.fl.z > v - 0.25)) { this.fl.z = v; this.sars = 17; Ses.tup(0.6); this.at('toz', this.ev, -4, 8, { v: 220, ac: 2.6, b: 13, om: 0.7, w: 120 }); } this.an('bu', 1.7, function () { var k = this.kafa(); Ses.buhar(); this.at('buhar', k[0] - 70, k[1] - 10, 6, { v: 130, a: PI, ac: 1, b: 13, om: 0.9 }); this.at('buhar', k[0] + 80, k[1] - 10, 6, { v: 130, a: 0, ac: 1, b: 13, om: 0.9 }); }); } kizGit(s, o, v - 2.1, 1.9, 9); } };

  /* ---------- ASLAN: ağır ağır, gururlu; kızınca yelesi kabarır ve kükrer ---------- */
  B.aslan = { gS: 2.7, iS: 4.8, kS: 5.2, rear: 0.16,
    giris: function (s, o, u) { yuruGel(s, o, u, 2.5, 7); s.hy = sin(s.ph * 2) * 3 - 6; s.hr = -0.05; s.shut = 0.3; },
    sor: function (s) { s.mane = 1 + sin(this.t * 2) * 0.012; },
    iyi: function (s, o, v) { if (v < 0.9) { s.hr = sin(v * 26) * 0.2 * (1 - v); s.mane = 1 + abs(sin(v * 13)) * 0.12; } yuruGit(s, o, v - 0.8, 1.8, 10); },
    kotu: function (s, o, v) { if (v < 0) return; var k = SM(G(v, 0, 0.25)) * (1 - SM(G(v, 1.7, 2))); s.mane = 1 + 0.3 * k; if (v < 1.8) { s.talk = k; s.hr = -0.14 * k + sin(v * 60) * 0.02; s.hy -= 10 * k; o.x -= sin(v * 55) * 3 * k; this.sars = Math.max(this.sars, 11 * k); this.kukre = k; } else this.kukre = 0; kizGit(s, o, v - 2, 1.8, 10); } };

  /* ---------- TAVŞAN: zıp zıp; kızınca ayağını yere vurur ve deliğe dalar ---------- */
  B.tavsan = { gS: 2.3, iS: 4.8, kS: 4.7, uzan: [1.24, 40],
    giris: function (s, o, u) { var n = 5, k = G(u, 0, 2.1) * n, f = k % 1, i = Math.floor(k); if (k < n) { o.x = UZAK * (1 - (i + SM(f)) / n); o.y = -sin(f * PI) * 92; s.mv = sin(f * PI); o.r = (f - 0.5) * 0.4 * s.mv; s.ear = 0.45 * sin(f * PI); if (i !== this.fl.n) { this.fl.n = i; Ses.boing(); } } },
    sor: function (s, o) { s.hy = sin(this.t * 9) * 1.2; s.ear = sin(this.t * 1.3) > 0.7 ? 0.4 : 0.02; },
    iyi: function (s, o, v) { var k; if (v < 1.1) { k = v / 1.1; o.y -= sin(k * PI) * 210; o.r = k * PI * 2; o.mer = 70; s.mv = sin(k * PI); this.an('bz', 2.15, function () { Ses.boing(); this.at('toz', this.ev, -4, 5, { v: 130, b: 9, om: 0.5 }); }); } else { k = G(v, 1.1, 2.6) * 4; var f = k % 1; o.x += (Math.floor(k) + SM(f)) / 4 * 1200; o.y -= sin(f * PI) * 100; s.mv = sin(f * PI); s.ear = 0.4 * s.mv; } },
    kotu: function (s, o, v) { if (v < 0) { s.ear = SM(G(v, -1.2, -0.7)); return; } s.ear = Math.max(0, 1 - v * 6); if (v < 1.6) { s.yuk = sin(v * 34) > 0 ? 1 : 0; if (s.yuk !== this.fl.y) { this.fl.y = s.yuk; if (!s.yuk) { Ses.tup(0.3); this.sars = 4; this.at('toz', this.ev + 20, -4, 1, { v: 90, b: 8, om: 0.4 }); } } } else { var k = G(v, 1.6, 2.1), d = G(v, 2.1, 2.8); o.r = k * 0.6; o.y += d * 330; o.kes = d > 0; this.delik = k; this.an('dal', 3.4, function () { Ses.zip(false); this.at('toz', this.ev, -6, 12, { v: 260, b: 13, om: 0.8, g: 300, renk: '#c99a66' }); }); } } };

  /* ---------- KAPLUMBAĞA: aheste gelir; doğru cevapta turbo! Kızınca kabuğuna çekilip döner ---------- */
  B.kaplumbaga = { gS: 4.2, iS: 5.4, kS: 5.2, yavas: true,
    giris: function (s, o, u) { var k = G(u, 0, 4); o.x = L(-560, 0, k); s.ph = u * 4; s.mv = k < 1 ? 1 : 0; s.shut = 0.45; s.hr = sin(u * 2) * 0.06; this.an('of', 1.4, function () { var k = this.kafa(); this.at('damla', k[0] - 40, k[1] - 40, 2, { v: 60, g: 200, b: 6 }); }); },
    sor: function (s) { s.shut = Math.max(s.shut, 0.28); s.hr = sin(this.t * 1.1) * 0.06; },
    iyi: function (s, o, v) {   /* sevincinden jet gibi */
      if (v < 0.35) { o.x -= v * 70; s.ph = v * 60; s.mv = 1; return; }
      var w = v - 0.35; s.mv = 1; s.ph = w * 75; this.hiz = 1; o.r = sin(w * 60) * 0.03;
      if (w < 1.9) { var f = w * 5.2; o.x += -25 + sin(f) * -250; o.yon = Math.cos(f) > 0 ? -1 : 1; } else { o.x += -25 + Math.pow((w - 1.9) / 0.9, 1.4) * 1300; }
      if (this.t - (this.fl.tz || 0) > 0.05) { this.fl.tz = this.t; this.at('toz', this.ev + o.x - 60 * o.yon, -8, 2, { v: 150, a: o.yon > 0 ? PI : 0, ac: 0.9, b: 12, om: 0.55 }); }
      this.an('z1', 2.45, function () { Ses.zip(true); }); this.an('z2', 3.1, function () { Ses.zip(false); }); this.an('z3', 3.7, function () { Ses.zip(true); }); this.an('z4', 4.3, function () { Ses.zip(true); });
    },
    kotu: function (s, o, v) { if (v < 0) return; s.shell = SM(G(v, 0, 0.3)); if (v > 0.3 && v < 2) { o.x += sin(v * 60) * 5; o.y -= abs(sin(v * 13)) * 12; o.r = sin(v * 47) * 0.05; } this.an('k1', 1.4, function () { Ses.tup(0.35); }); this.an('k2', 2.1, function () { Ses.buhar(); this.at('buhar', this.ev - 90, -50, 6, { v: 140, a: PI, ac: 0.8, b: 13, om: 0.9 }); this.at('buhar', this.ev + 80, -60, 6, { v: 140, a: 0, ac: 0.8, b: 13, om: 0.9 }); }); if (v >= 2) { var k = G(v, 2, 3.8); o.sx = Math.cos(v * 17); if (abs(o.sx) < 0.12) o.sx = 0.12; o.x -= Math.pow(k, 1.3) * 900; this.an('dn', 3.35, function () { Ses.zip(false); }); } } };

  /* ---------- YUNUS: sıçrayarak gelir; sevinince takla, kızınca kızarıp su sıçratır ve dalar ---------- */
  function atla(o, s, k, h) { s.leap = 1; o.y -= sin(k * PI) * h; o.r = (k - 0.5) * 1.5; o.mer = 90; }
  B.yunus = { gS: 2.7, iS: 4.9, kS: 5,
    giris: function (s, o, u) { var k = G(u, 0, 2.4) * 2.5, i = Math.floor(k), f = k % 1; o.x = UZAK * (1 - k / 2.5); if (k < 2.5) { if (i < 2) atla(o, s, f, 190); else { s.leap = f < 0.5 && f > 0 ? 1 : 0; atla(o, s, Math.min(1, f + 0.5), 150); s.leap = 1; } s.joy = 0.4; if (i !== this.fl.n) { this.fl.n = i; Ses.sic(); this.at('damla', this.ev + o.x, -10, 12, { v: 330, g: 700, b: 8, ac: 1.7, yer: 0 }); } } else { this.an('ins', 2.4, function () { Ses.sic(); this.at('damla', this.ev, -20, 14, { v: 330, g: 700, b: 8, ac: 1.9, yer: 0 }); }); } },
    sor: function (s, o) { o.y = 0; s.hy = sin(this.t * 2.2) * 6; s.hr = sin(this.t * 2.2 + 1) * 0.05; },
    iyi: function (s, o, v) { if (v < 1) { s.leap = 1; o.y -= sin(v * PI) * 170; o.r = -v * PI * 2; o.mer = 90; this.an('tk', 2.15, function () { Ses.sic(); this.at('damla', this.ev, -20, 14, { v: 360, g: 700, b: 8, ac: 1.8, yer: 0 }); }); } else { var k = G(v, 1, 2.7) * 2, f = k % 1; o.x += k / 2 * 1250; atla(o, s, f, 200); if (Math.floor(k) !== this.fl.m) { this.fl.m = Math.floor(k); Ses.sic(); this.at('damla', this.ev + o.x, -10, 12, { v: 330, g: 700, b: 8, ac: 1.7, yer: 0 }); } } },
    kotu: function (s, o, v) { if (v < 0) return; if (v < 1.8) { s.talk = abs(sin(v * 20)) * 0.6; o.r = sin(v * 16) * 0.08; if (this.t - (this.fl.s || 0) > 0.3) { this.fl.s = this.t; Ses.sic(); this.sars = 6; this.at('damla', this.ev + (sin(v * 16) > 0 ? 70 : -70), -30, 9, { v: 420, g: 800, b: 9, ac: 1.6, yer: 0 }); } } else { var k = G(v, 1.8, 2.7); o.y += k * k * 290; o.kes = true; this.batik = 1; this.an('bt', 3.4, function () { Ses.hayvan('ahtapot', 'sor'); this.at('buhar', this.ev, -20, 9, { v: 90, b: 8, om: 1.1, w: 80 }); }); } } };

  /* ---------- KARINCA: kendinden büyük kalemi taşır; doğruda halter yapar, yanlışta tepinir ---------- */
  B.karinca = { gS: 2.7, iS: 4.9, kS: 4.9, once: function (s) { s.yuk = 1; },
    giris: function (s, o, u) { var k = G(u, 0.1, 2), z = G(u, 2, 2.5); s.ph = u * 30; s.mv = 1 - z; s.yuk = 1; if (z <= 0) { o.x = L(UZAK, -96, k); o.y = 105; } else { o.x = L(-96, 0, z); o.y = L(105, 0, z) - sin(z * PI) * 70; } },
    sor: function (s) { s.yuk = 1; s.ph = this.t * 3; s.mv = 0.06; },
    iyi: function (s, o, v) { if (v < 1.1) { s.yuk = 0.45 + abs(sin(v * 8.5)) * 0.75; o.sy = 1 + sin(v * 17) * 0.05; } else { s.yuk = 1; s.ph = v * 34; s.mv = 1; var k = G(v, 1.1, 2.7); o.x += k * k * 1150; o.y += 105 * D.clamp(k * 5, 0, 1) - sin(D.clamp(k * 5, 0, 1) * PI) * 50; } this.an('hal', 2.3, function () { this.at('yildiz', this.ev, -300, 6, { v: 170, b: 9, om: 0.9 }); Ses.tik(8); }); this.an('nt', 2.8, function () { this.at('nota', this.ev, -300, 3, { v: 80, om: 1.2 }); }); },
    kotu: function (s, o, v) { if (v < 0) { s.yuk = 1 - SM(G(v, -1.2, -0.9)); return; } this.an('kal', 0.3, function () { this.at('toz', this.ev, -110, 3, { v: 90, b: 7, om: 0.5 }); Ses.tup(0.25); }); s.yuk = 0; s.puff = abs(sin(v * 10)); if (v < 1.8) { o.y -= abs(sin(v * 24)) * 22; o.x += sin(v * 40) * 4; s.ph = v * 60; s.mv = 1; s.talk = abs(sin(v * 30)); } else { var k = G(v, 1.8, 3.4); o.yon = -1; s.ph = v * 40; s.mv = 1; o.x -= Math.pow(k, 1.3) * 900; o.y += 105 * D.clamp(k * 5, 0, 1) - sin(D.clamp(k * 5, 0, 1) * PI) * 40; } } };

  /* ---------- AHTAPOT: kollarını dalgalandırır; sevinince gökkuşağı, kızınca kızarıp mürekkep püskürtür ---------- */
  B.ahtapot = { gS: 2.7, iS: 4.8, kS: 5.1, uzan: [1.14, 34],
    giris: function (s, o, u) { yuruGel(s, o, u, 2.5, 9); o.y = -abs(sin(s.ph * 0.5)) * 12 * s.mv; s.hr = sin(s.ph * 0.5) * 0.06; },
    sor: function (s) { s.mv = 0.25; s.ph = this.t * 2; },
    iyi: function (s, o, v) { s.hue = SM(G(v, 0, 0.3)); s.puff = 0.9 * SM(G(v, 0, 0.3)) * (1 - SM(G(v, 1, 1.4))); o.y -= abs(sin(v * 9)) * 20; o.r = sin(v * 9) * 0.07; yuruGit(s, o, v - 1.1, 1.6, 13); },
    kotu: function (s, o, v) { if (v < 0) return; s.puff = SM(G(v, 0, 0.3)) * (1 - G(v, 1.8, 2.1)); o.x += sin(v * 50) * 3; this.an('mr', 2.6, function () { this.murekkep = 1; this.at('mur', this.ev + 40, -150, 26, { v: 520, a: -0.3, ac: 2.4, g: 500, b: 15, om: 0.9 }); }); kizGit(s, o, v - 2, 1.8, 13); } };

  /* ---------- KANGURU: dev sıçrayışlar, yavrusu da tepki verir; kızınca boks yapar ---------- */
  function zipla(o, s, f, h) { o.y -= sin(f * PI) * h; s.mv = sin(f * PI); o.r = (f - 0.35) * 0.3 * s.mv; }
  B.kanguru = { gS: 2.4, iS: 4.9, kS: 5,
    giris: function (s, o, u) { var k = G(u, 0, 2.2) * 3, f = k % 1; o.x = UZAK * (1 - k / 3); if (k < 3) { zipla(o, s, f, 150); if (Math.floor(k) !== this.fl.n) { this.fl.n = Math.floor(k); Ses.boing(); this.at('toz', this.ev + o.x, -4, 4, { v: 120, b: 10, om: 0.5 }); } } },
    sor: function (s) { s.ear = sin(this.t * 1.9) > 0.8 ? 0.3 : 0; },
    iyi: function (s, o, v) { var k = v < 1.2 ? v / 0.6 : 2 + G(v, 1.2, 2.7) * 3, f = k % 1; zipla(o, s, f, v < 1.2 ? 90 : 160); if (v >= 1.2) o.x += (k - 2) / 3 * 1250; if (v > 0 && Math.floor(k) !== this.fl.m) { this.fl.m = Math.floor(k); Ses.boing(); } },
    kotu: function (s, o, v) { if (v < 0) return; s.boks = SM(G(v, 0, 0.2)) * (1 - G(v, 2, 2.1)); if (v < 2) { o.y -= abs(sin(v * 10)) * 12; o.x += sin(v * 10) * 14; if (this.t - (this.fl.p || 0) > 0.2) { this.fl.p = this.t; this.at('yildiz', this.ev + 150, -165, 1, { v: 60, b: 13, om: 0.35, w: 30, h: 30 }); } } else { var k = G(v, 2.1, 3.7) * 3; s.ear = 0.6; o.yon = -1; zipla(o, s, k % 1, 130); o.x -= k / 3 * 900; if (Math.floor(k) !== this.fl.m) { this.fl.m = Math.floor(k); Ses.boing(); } } } };

  /* ---------- İGUANA: yürür-donar-yürür; sevinince dil çıkarıp parlar, kızınca gerdanını açıp şınav çeker ---------- */
  B.iguana = { gS: 3, iS: 4.8, kS: 5.1,
    giris: function (s, o, u) { var a = [[0, 0.8, 0, 0.42], [1.15, 1.8, 0.42, 0.74], [2.1, 2.7, 0.74, 1]], p = 0, y = 0; a.forEach(function (q) { var k = G(u, q[0], q[1]); if (k > 0) p = L(q[2], q[3], k); if (k > 0 && k < 1) y = 1; }); o.x = UZAK * (1 - p); s.ph = p * 34; s.mv = y; s.dil = y ? 0 : D.bell(u % 0.95, 0.1, 0.35, 0.1); },
    sor: function (s) { s.dew = 0.3 + 0.2 * abs(sin(this.t * 2)); if (this.konus <= 0) { var k = this.t % 2.6; s.dil = D.bell(k, 2, 2.35, 0.1); } },
    iyi: function (s, o, v) { s.hue = SM(G(v, 0, 0.4)); s.tail = 0.5 + 0.5 * sin(v * 10); s.dew = 0.5 + 0.5 * abs(sin(v * 8)); if (v < 1) { s.dil = D.bell(v % 0.5, 0.05, 0.4, 0.1); s.hy = -abs(sin(v * 12)) * 10; } yuruGit(s, o, v - 0.9, 1.7, 17); },
    kotu: function (s, o, v) { if (v < 0) return; s.dew = SM(G(v, 0, 0.3)); s.tail = v < 2 ? abs(sin(v * 9)) * 0.8 : 0; if (v < 2) { s.mur = -0.9 + 1.7 * (0.5 + 0.5 * sin(v * 15)); s.talk = 0.5; if (sin(v * 15) < -0.95 && !(this.fl.m > v - 0.2)) { this.fl.m = v; Ses.tup(0.22); this.at('toz', this.ev + 40, -4, 2, { v: 100, b: 8, om: 0.4 }); } } kizGit(s, o, v - 2.1, 1.7, 19); } };

  /* ---------- BAYKUŞ: sessizce süzülür, kafasını yana yatırır; kızınca kafası fır fır döner ---------- */
  B.baykus = { gS: 2.4, iS: 4.7, kS: 5.2,
    giris: function (s, o, u) { var k = G(u, 0.2, 2), e = D.out(k); o.x = UZAK * (1 - e); o.y = -300 * (1 - e) + sin(u * 5) * 10 * (1 - k); s.wing = 1 - SM(G(u, 1.85, 2.15)); o.r = -0.16 * (1 - k); },
    sor: function (s) { s.hr = D.bell(this.t % 4, 0.4, 2, 0.35) * 0.75 - D.bell(this.t % 4, 2.4, 3.8, 0.35) * 0.55; },
    iyi: function (s, o, v) { if (v < 0.9) { s.hy = -abs(sin(v * 10)) * 10; s.hr = sin(v * 10) * 0.3; s.wing = 0.3 * abs(sin(v * 10)); } else { var k = G(v, 0.9, 2.5); s.wing = 1; o.x += k * k * 1250; o.y -= sin(k * 1.8) * 230; o.r = 0.12; } },
    kotu: function (s, o, v) {
      if (v < 0) return; s.puff = SM(G(v, 0, 0.3)); s.wing = 0.25 * abs(sin(v * 18));
      if (v < 2.1) { var k = G(v, 0.1, 2); s.spin = PI * 2 * 7 * (k * k * (3 - 2 * k)); s.mad = 1; o.y -= abs(sin(v * 12)) * 7; o.x += sin(v * 38) * 2.5; if (this.t - (this.fl.t || 0) > 0.16) { this.fl.t = this.t; Ses.tik(k * 6); } this.an('tu', 2.3, function () { this.at('tuy', this.ev, -250, 6, { v: 190, g: 110, om: 1.4, renk: '#9a6b45' }); }); } else { var z = G(v, 2.2, 3.9); s.wing = 1; o.yon = -1; o.x -= z * z * 900; o.y -= z * 300; }
    } };

  /* ---------- FOK: karnının üstünde kayar, top çevirir, alkışlar; yanlışta topu düşer, yeri döver ---------- */
  B.fok = { gS: 2.6, iS: 4.8, kS: 5.1, once: function (s, o, u) { s.top = u < 0.5 ? 1 + G(u, 0, 0.5) * 9 : u < 1.9 ? 0 : 10 - 9 * G(u, 1.9, 2.2); },
    giris: function (s, o, u) { var k = G(u, 0, 2.3), e = D.out(k); o.x = UZAK * (1 - e); o.y = -abs(sin(u * 8)) * 10 * (1 - k); o.r = sin(u * 8) * 0.06 * (1 - k); s.top = SM(G(u, 2.1, 2.5)); if (Math.floor(u * 3.5) !== this.fl.n && k < 0.8) { this.fl.n = Math.floor(u * 3.5); this.at('damla', this.ev + o.x - 90, -10, 3, { v: 140, g: 500, b: 6, yer: 0 }); } },
    sor: function (s) { s.top = 1; s.hr = sin(this.t * 3) * 0.06; s.hx = sin(this.t * 3) * 5; },
    iyi: function (s, o, v) { s.puff = 1; if (v < 1.1) { if (v > 0.1) s.top = 1 + abs(sin((v - 0.1) * 9)) * 1.1; o.y -= abs(sin(v * 9)) * 12; if (this.t - (this.fl.c || 0) > 0.28) { this.fl.c = this.t; Ses.alkis(0.12, 0.2); } } else { var k = G(v, 1.1, 2.6); s.top = 1; o.x += k * k * 1250; o.y -= abs(sin(v * 9)) * 10; } },
    kotu: function (s, o, v) { s.top = this.u < 0.3 ? 1 : 0; this.an('top', 0.3, function () { this.at('top', this.ev + 14, -250, 1, { v: 40, a: PI, ac: 0, g: 900, om: 2.6, yer: 0, w: 0, h: 0 }); }); if (v < 0) return; if (v < 2) { o.y -= abs(sin(v * 14)) * 9; s.talk = abs(sin(v * 10)); if (this.t - (this.fl.v || 0) > 0.225) { this.fl.v = this.t; Ses.tup(0.32); this.sars = 6; this.at('damla', this.ev + (sin(v * 14) > 0 ? 70 : -60), -8, 3, { v: 260, g: 700, b: 7, yer: 0 }); } } else { var k = G(v, 2.1, 3.7); o.yon = -1; o.x -= Math.pow(k, 1.3) * 900; o.y -= abs(sin(v * 9)) * 9; s.joy = 0; } } };

  /* Hayvanın sözleri (konuşma balonu) */
  var SOZ = {
    kedi: ['Miyav! Sıra sende.', 'Mırrr... Patilerine sağlık!', 'Fısss! Hiç olmadı bu!'],
    papagan: ['Cik cik! Dinle bakalım!', 'Aferin, aferin! Cik cik!', 'Cık cık cık! Yanlış!'],
    pug: ['Hav hav! Bir sorum var!', 'Hav! Sen süpersin!', 'Hıııı... Hav hav! Kızdım!'],
    zurafa: ['Yukarıdan bir soru geliyor!', 'Boynum kadar uzun bir aferin!', 'Hıh! Bir daha eğilmem!'],
    fil: ['Güm güm! Soru geldi!', 'Fil hafızan varmış, bravo!', 'Güm! Güm! Çok kızdım!'],
    aslan: ['Ormanın kralı soruyor.', 'Aslan gibisin!', 'KÜKREEERİM!'],
    tavsan: ['Hop hop! Hazır mısın?', 'Yaşasın! Havuç kadar tatlısın!', 'Pat pat pat! Küstüm, gidiyorum!'],
    kaplumbaga: ['Gel...di...m... Soru...yorum...', 'YAŞASIN! Turbo açıldı!', 'Kabuğuma çekiliyorum!'],
    yunus: ['Cık-cık-ıyy! Dalgayla geldim!', 'Sevinçten takla atıyorum!', 'Kızgınlıktan kızardım!'],
    karinca: ['Küçüğüm ama sorum büyük!', 'Karınca gibi çalışkansın!', 'Tepiniyorum işte! Yanlış!'],
    ahtapot: ['Sekiz kolum var, bir sorum!', 'Sekiz kolla alkış sana!', 'Mürekkep geliyor! Fışş!'],
    kanguru: ['Zıpladım geldim! Soru cebimde.', 'Yavrum da seni alkışlıyor!', 'Eldivenleri taktım!'],
    iguana: ['Tısss... Kıpırdama, düşün.', 'Tısss... Harika! Rengim parladı!', 'Tısss! Şınav çekecek kadar kızdım!'],
    baykus: ['Huu huu! Bilge baykuş soruyor.', 'Huu huu! Ne kadar bilgesin!', 'Başım döndü! Yanlış!'],
    fok: ['Ark ark! Top bende, cevap sende.', 'Ark ark! Alkış, alkış!', 'Topum düştü! Ark ark!']
  };
  return { Aktor: Aktor, B: B, SOZ: SOZ, parCiz: parCiz };
})();
