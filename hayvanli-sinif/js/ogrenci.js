/* Öğrenci karikatürleri. Yerel koordinat: (0,0) sandalyenin yere bastığı nokta, baş merkezi (0,-205). */
var Ogrenci = (function () {
  var O = { BAS: [0, -205], R: 48 };
  /* Saç modelleri: arka = başın arkasında, on = yüzün önünde. Baş merkezi (0,0), yarıçap ~48 */
  var KEP = 'M-50 6 C-60 -38 -38 -64 0 -64 C38 -64 60 -38 50 6 ';
  var SAC = {
    kisa: { on: function (c, h) { D.p(c, KEP + 'C47 -12 43 -22 36 -28 C18 -34 -16 -34 -36 -28 C-43 -22 -47 -12 -50 6Z', h); } },
    tras: { on: function (c, h) { D.p(c, 'M-49 0 C-54 -38 -34 -57 0 -57 C34 -57 54 -38 49 0 C46 -14 42 -26 34 -32 C16 -37 -16 -37 -34 -32 C-42 -26 -46 -14 -49 0Z', h); } },
    dalgali: { on: function (c, h) { D.p(c, 'M-50 6 C-62 -20 -56 -44 -42 -50 C-38 -64 -20 -70 -10 -62 C2 -72 22 -70 28 -60 C44 -60 54 -44 51 -30 C58 -18 54 -4 50 6 C48 -8 45 -18 38 -24 C30 -16 22 -20 18 -28 C10 -18 0 -20 -6 -28 C-14 -18 -26 -18 -30 -26 C-42 -22 -46 -8 -50 6Z', h); } },
    percem: { on: function (c, h) { D.p(c, KEP + 'C48 -8 46 -14 42 -20 L34 -12 L28 -22 L16 -10 L8 -21 L-4 -9 L-12 -21 L-24 -11 L-32 -21 C-42 -16 -47 -8 -50 6Z', h); } },
    yana: { on: function (c, h) { D.p(c, 'M-50 6 C-60 -38 -40 -66 2 -66 C40 -66 60 -36 50 6 C49 -8 46 -16 42 -20 C20 -16 -8 -22 -22 -38 C-26 -24 -40 -18 -44 -12 C-47 -6 -49 0 -50 6Z', h); } },
    diken: { on: function (c, h) { D.p(c, 'M-49 2 C-55 -20 -52 -36 -44 -44 L-38 -60 L-26 -56 L-16 -72 L-4 -61 L10 -74 L18 -60 L34 -66 L38 -50 C52 -40 55 -20 49 2 C46 -14 42 -24 34 -29 C18 -34 -18 -34 -34 -29 C-42 -24 -46 -14 -49 2Z', h); } },
    kabarik: { on: function (c, h) { D.p(c, 'M-50 4 C-56 -14 -58 -34 -48 -48 C-44 -66 -20 -78 4 -74 C30 -78 50 -62 50 -46 C58 -34 55 -14 50 4 C47 -12 43 -22 37 -28 C20 -38 -8 -26 -36 -30 C-43 -22 -47 -12 -50 4Z', h); } },
    uzunDuz: {
      arka: function (c, h) { D.p(c, 'M0 -64 C-46 -64 -62 -34 -60 4 C-58 40 -62 66 -56 84 C-40 92 -26 80 -22 66 L22 66 C26 80 40 92 56 84 C62 66 58 40 60 4 C62 -34 46 -64 0 -64Z', h); },
      on: function (c, h) { D.p(c, 'M-52 16 C-60 -36 -40 -64 0 -64 C40 -64 60 -36 52 16 C48 -8 40 -26 4 -46 C-6 -26 -44 -14 -52 16Z', h); }
    },
    uzunKivir: {
      arka: function (c, h) { D.p(c, 'M0 -68 C-34 -72 -60 -54 -62 -30 C-80 -20 -80 0 -70 10 C-84 24 -80 44 -68 50 C-74 70 -52 86 -36 76 C-26 82 -14 74 -16 64 L16 64 C14 74 26 82 36 76 C52 86 74 70 68 50 C80 44 84 24 70 10 C80 0 80 -20 62 -30 C60 -54 34 -72 0 -68Z', h); },
      on: function (c, h) { D.p(c, 'M-52 12 C-66 -10 -58 -34 -48 -44 C-42 -64 -16 -72 0 -66 C16 -72 42 -64 48 -44 C58 -34 66 -10 52 12 C50 -6 44 -20 34 -28 C24 -40 10 -40 2 -46 C-6 -36 -20 -36 -32 -28 C-44 -20 -49 -6 -52 12Z', h); }
    },
    ikiKuyruk: {
      arka: function (c, h) { D.p(c, 'M-44 -30 C-74 -34 -82 -6 -76 24 C-72 48 -78 66 -66 84 C-50 84 -44 60 -46 36 C-46 14 -40 -6 -44 -30Z', h); D.p(c, 'M44 -30 C74 -34 82 -6 76 24 C72 48 78 66 66 84 C50 84 44 60 46 36 C46 14 40 -6 44 -30Z', h); },
      on: function (c, h) { D.p(c, 'M-50 0 C-58 -40 -38 -64 0 -64 C38 -64 58 -40 50 0 C46 -20 34 -36 0 -48 C-34 -36 -46 -20 -50 0Z', h); D.line(c, [0, -62, 0, -48], 3); }
    },
    yanKuyruk: {
      arka: function (c, h) { D.p(c, 'M36 -44 C70 -46 82 -16 74 18 C70 44 74 62 62 82 C44 78 42 50 46 28 C50 4 40 -16 36 -44Z', h); },
      on: function (c, h) { D.p(c, 'M-50 0 C-58 -40 -38 -64 0 -64 C38 -64 58 -40 50 0 C46 -16 40 -28 26 -36 C4 -46 -34 -38 -50 0Z', h); D.e(c, 46, -34, 8, 8, '#ff7aa8', 3); }
    },
    toplu: {
      arka: function (c, h) { D.e(c, 0, -66, 24, 18, h); },
      on: function (c, h) { D.p(c, 'M-50 0 C-58 -38 -38 -63 0 -63 C38 -63 58 -38 50 0 C46 -20 36 -36 0 -40 C-36 -36 -46 -20 -50 0Z', h); }
    },
    topluDaginik: {
      arka: function (c, h) { D.e(c, 6, -66, 26, 20, h); D.line(c, [-46, -30, -66, -34, -64, -14], 5, h); D.line(c, [46, -32, 68, -38, 64, -16], 5, h); D.line(c, [-50, -8, -66, -4, -60, 14], 4, h); D.line(c, [50, -8, 66, -4, 60, 14], 4, h); },
      on: function (c, h) { D.p(c, 'M-50 2 C-60 -38 -38 -63 0 -63 C38 -63 60 -38 50 2 C46 -20 36 -34 4 -40 C-30 -38 -46 -20 -50 2Z', h); D.line(c, [-18, -60, -34, -74, -24, -78], 4, h); D.line(c, [22, -60, 38, -76, 28, -80], 4, h); }
    },
    orgu: {
      arka: function () { },
      on: function (c, h) {
        for (var k = -1; k <= 1; k += 2) { for (var i = 0; i < 6; i++) D.e(c, k * (52 + (i % 2) * 3), 4 + i * 16, 11 - i * 0.6, 10, h, 3.5); D.e(c, k * 53, 100, 7, 7, '#5bb8f0', 3); }
        D.p(c, 'M-52 6 C-58 -40 -38 -64 0 -64 C38 -64 58 -40 52 6 C48 -18 34 -36 0 -48 C-34 -36 -48 -18 -52 6Z', h); D.line(c, [0, -62, 0, -48], 3);
      }
    },
    kisaKuyruk: {
      arka: function (c, h) { D.p(c, 'M-40 -36 C-62 -52 -82 -36 -78 -14 C-86 0 -78 18 -64 16 C-52 20 -46 6 -48 -6Z', h); D.p(c, 'M40 -36 C62 -52 82 -36 78 -14 C86 0 78 18 64 16 C52 20 46 6 48 -6Z', h); },
      on: function (c, h) { D.p(c, KEP + 'C48 -10 42 -20 32 -24 C14 -34 -12 -34 -30 -24 C-42 -20 -48 -10 -50 6Z', h); }
    },
    kut: {
      arka: function (c, h) { D.p(c, 'M0 -64 C-48 -64 -64 -34 -62 4 C-62 24 -68 40 -60 52 C-44 58 -30 52 -24 44 L24 44 C30 52 44 58 60 52 C68 40 62 24 62 4 C64 -34 48 -64 0 -64Z', h); },
      on: function (c, h) { D.p(c, 'M-53 20 C-62 -36 -40 -64 0 -64 C40 -64 62 -36 53 20 C50 -8 42 -24 8 -46 C-10 -26 -46 -16 -53 20Z', h); }
    }
  };
  var SUS = {
    fiyonk: function (c, col) { for (var k = -1; k <= 1; k += 2) { c.save(); c.translate(k * 42, -44); c.rotate(k * 0.3); D.p(c, 'M0 0 L-15 -11 L-15 11Z', col, 3); D.p(c, 'M0 0 L15 -11 L15 11Z', col, 3); D.e(c, 0, 0, 5, 5, col, 3); c.restore(); } },
    bant: function (c, col) { D.line(c, [-47, -28, -36, -62, 0, -60, 0, -60], 13, INK); D.line(c, [-47, -26, -34, -58, 34, -58, 47, -26], 14, INK); D.line(c, [-47, -26, -34, -58, 34, -58, 47, -26], 7, col); },
    toka: function (c, col) { c.save(); c.translate(-30, -44); c.rotate(-0.6); D.rr(c, -10, -4, 20, 8, 4, col, 3); c.restore(); },
    cicek: function (c, col) { for (var i = 0; i < 5; i++) D.e(c, 32 + Math.cos(i * 1.256) * 7, -48 + Math.sin(i * 1.256) * 7, 5.5, 5.5, col, 2.5); D.e(c, 32, -48, 4, 4, '#ffd84d', 0); },
    sapka: function (c, col) { D.p(c, 'M-52 -18 C-58 -56 -34 -76 0 -76 C34 -76 58 -56 52 -18 C30 -28 -30 -28 -52 -18Z', col); D.p(c, 'M-40 -22 C-10 -34 36 -32 74 -16 C70 -6 40 -14 14 -16 C-10 -18 -30 -16 -40 -22Z', D.mix(col, '#000000', 0.25)); D.e(c, 0, -76, 6, 4, col, 3); },
    kupe: function (c, col) { D.e(c, -49, 16, 4, 4, col, 2); D.e(c, 49, 16, 4, 4, col, 2); }
  };

  /* s: {joy,sad,mad,shut,talk,lx,ly,t,hr,hx,hy,kol} kol: 0 masada, 1 havada */
  O.yarim = function () { return { joy: 0, sad: 0, mad: 0, shut: 0, talk: 0, lx: 0, ly: 0, t: 0, hr: 0, hx: 0, hy: 0, kol: 0 }; };
  O.bas = function (c, g, s) {
    var h = g.sac, m = SAC[g.model] || SAC.kisa, ten = g.ten;
    c.save(); c.scale(g.yuz || 1, 1);
    D.e(c, -48, 4, 9, 12, ten, 3.5); D.e(c, 48, 4, 9, 12, ten, 3.5);
    D.p(c, 'M-47 -8 C-48 -44 -28 -54 0 -54 C28 -54 48 -44 47 -8 C48 26 28 48 0 48 C-28 48 -48 26 -47 -8Z', ten);
    c.restore();
    var fx = s.lx * 4, fy = s.ly * 3;
    D.cheek(c, -27 + fx, 18 + fy, 10, '#ff7d87', 0.42 + s.joy * 0.25); D.cheek(c, 27 + fx, 18 + fy, 10, '#ff7d87', 0.42 + s.joy * 0.25);
    D.eyes(c, -18 + fx, 18 + fx, 1 + fy, 10.5, s, { lid: ten, iris: g.goz || '#4a2c1d', brow: h, by: 1.75, bw: 1.6, blw: 4.5, browAlways: true, lw: 3 });
    D.line(c, [-4 + fx * 1.4, 12 + fy, fx * 1.4, 16 + fy, 4 + fx * 1.4, 12 + fy], 3, D.mix(ten, '#8a3f2a', 0.6));
    D.mouth(c, fx * 1.2, 25 + fy, 19, s, { lw: 3.5, teeth: true });
    if (g.gozluk) { for (var k = -1; k <= 1; k += 2) { D.e(c, k * 18 + fx, 1 + fy, 16, 15, 'rgba(255,255,255,.18)', 6, 0, INK); D.e(c, k * 18 + fx, 1 + fy, 16, 15, null, 3, 0, g.gozluk); } D.line(c, [-3 + fx, 0 + fy, 3 + fx, fy], 4, g.gozluk); }
    if (m.on) m.on(c, h);
    if (g.sus) for (var i = 0; i < g.sus.length; i++) SUS[g.sus[i][0]](c, g.sus[i][1]);
  };
  /* Gövde + baş (sıranın arkasında kalan kısım) */
  O.ust = function (c, g, s) {
    var m = SAC[g.model] || SAC.kisa, y0 = O.BAS[1];
    c.save(); c.translate(s.hx * 0.6, y0 + s.hy); c.rotate(s.hr * 0.7); if (m.arka) m.arka(c, g.sac); c.restore();
    D.p(c, 'M-15 -170 L15 -170 L17 -146 L-17 -146Z', D.mix(g.ten, '#a0522d', 0.22), 4);
    D.p(c, 'M-50 -92 C-56 -128 -50 -150 -20 -156 L20 -156 C50 -150 56 -128 50 -92Z', g.ust);
    if (g.mont) { D.p(c, 'M-20 -156 L-26 -92 L-52 -92 C-56 -128 -50 -150 -20 -156Z', g.mont, 3.5); D.p(c, 'M20 -156 L26 -92 L52 -92 C56 -128 50 -150 20 -156Z', g.mont, 3.5); D.line(c, [0, -146, 0, -92], 3); }
    D.p(c, 'M-20 -159 L0 -146 L-15 -132 L-29 -150Z', g.yaka, 3.5); D.p(c, 'M20 -159 L0 -146 L15 -132 L29 -150Z', g.yaka, 3.5);
    if (!g.mont) { D.line(c, [0, -145, 0, -116], 3); D.e(c, 5, -134, 2.2, 2.2, '#fff', 0); D.e(c, 5, -122, 2.2, 2.2, '#fff', 0); }
    if (s.kol > 0.02) {   /* kollar havada */
      var k = D.smooth(s.kol), w = Math.sin(s.t * 9) * 8 * k;
      D.limb(c, [-44, -136, D.lerp(-60, -78, k), D.lerp(-112, -166, k), D.lerp(-40, -82 + w, k), D.lerp(-100, -222, k)], 19, g.mont || g.ust); D.e(c, D.lerp(-40, -83 + w, k), D.lerp(-100, -232, k), 11, 11, g.ten, 3.5);
      D.limb(c, [44, -136, D.lerp(60, 78, k), D.lerp(-112, -166, k), D.lerp(40, 82 + w, k), D.lerp(-100, -222, k)], 19, g.mont || g.ust); D.e(c, D.lerp(40, 83 + w, k), D.lerp(-100, -232, k), 11, 11, g.ten, 3.5);
    } else {
      D.limb(c, [-45, -136, -60, -112, -38, -98], 19, g.mont || g.ust); D.limb(c, [45, -136, 60, -112, 38, -98], 19, g.mont || g.ust);
    }
    c.save(); c.translate(s.hx, y0 + s.hy); c.rotate(s.hr); O.bas(c, g, s); c.restore();
  };
  /* Sıranın üstüne konan eller */
  O.eller = function (c, g, s) { if (s.kol > 0.02) return; D.e(c, -30, -106, 12, 9, g.ten, 3.5); D.e(c, 30, -106, 12, 9, g.ten, 3.5); };

  /* Tekli okul sırası + isim kartı. durum: bekliyor|gecti|elendi|yok|simdi */
  O.KART = { bekliyor: ['#ffffff', INK], gecti: ['#2fb36d', '#ffffff'], elendi: ['#b9bccb', '#4b4763'], yok: ['#e9e6ef', '#8f8aa3'], simdi: ['#ffc93c', INK] };
  O.sira = function (c, g, durum) {
    var k = O.KART[durum] || O.KART.bekliyor;
    D.rr(c, -64, -92, 12, 90, 3, '#3e6fb8', 3.5); D.rr(c, 52, -92, 12, 90, 3, '#3e6fb8', 3.5);
    D.rr(c, -72, -90, 144, 64, 7, '#e2a85c', 4);
    D.rr(c, -80, -104, 160, 17, 6, '#f6cb84', 4);
    D.rr(c, -66, -83, 132, 50, 8, k[0], 3.5);
    if (g) {
      var ad = g.ad, soyad = g.soyad;
      D.text(c, ad, 0, -60, 23, 120, k[1], 800); D.text(c, soyad, 0, -40, 20, 120, k[1], 600);
    }
  };
  return O;
})();
