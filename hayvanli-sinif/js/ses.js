/* Tüm sesler ve şampiyon şarkısı WebAudio ile anında üretilir; ses dosyası yoktur. */
var Ses = (function () {
  var S = { sessiz: false }, ac = null, ana = null, gur = null, sarki = null;
  S.baslat = function () {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { S.kur(new AC()); } catch (e) { ac = null; }
  };
  S.kur = function (ctx) {
    ac = ctx; ana = ac.createGain(); ana.gain.value = S.sessiz ? 0 : 1.25; var k = ac.createDynamicsCompressor(); ana.connect(k); k.connect(ac.destination);
    gur = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); var d = gur.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  };
  S.sustur = function (b) { S.sessiz = b; if (ana) ana.gain.setTargetAtTime(b ? 0 : 1.25, ac.currentTime, 0.02); };

  /* ton: f = [[zaman oranı, frekans], ...] veya sayı */
  function ton(t, d, f, o) {
    if (!ac) return; o = o || {}; var os = ac.createOscillator(), g = ac.createGain(), v = o.v || 0.2, son = g, a = o.a || 0.01, i;
    t += ac.currentTime; if (o.abs) t = o.abs; os.type = o.tip || 'sine';
    if (typeof f === 'number') os.frequency.value = f; else { os.frequency.setValueAtTime(f[0][1], t); for (i = 1; i < f.length; i++) os.frequency.exponentialRampToValueAtTime(Math.max(20, f[i][1]), t + d * f[i][0]); }
    if (o.vib) { var l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + d + 0.1); }
    os.connect(g);
    if (o.filt) { son = ac.createGain(); o.filt.forEach(function (F) { var b = ac.createBiquadFilter(); b.type = F[0]; b.frequency.value = F[1]; b.Q.value = F[2] || 1; var bg = ac.createGain(); bg.gain.value = F[3] === undefined ? 1 : F[3]; g.connect(b); b.connect(bg); bg.connect(son); }); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); if (o.tut) g.gain.setValueAtTime(v, t + Math.max(a, d - (o.r || 0.08))); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    son.connect(o.cik || ana); os.start(t); os.stop(t + d + 0.05);
  }
  function hisir(t, d, f, o) {
    if (!ac) return; o = o || {}; var n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), v = o.v || 0.2; t = o.abs || t + ac.currentTime;
    n.buffer = gur; n.loop = true; b.type = o.tip || 'bandpass'; b.Q.value = o.q || 1; if (typeof f === 'number') b.frequency.value = f; else { b.frequency.setValueAtTime(f[0], t); b.frequency.exponentialRampToValueAtTime(f[1], t + d); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    n.connect(b); b.connect(g); g.connect(o.cik || ana); n.start(t, Math.random()); n.stop(t + d + 0.05);
  }
  var AGIZ = [['bandpass', 800, 5, 1.4], ['bandpass', 1250, 7, 0.9], ['lowpass', 500, 1, 0.3]];

  S.tik = function (k) { ton(0, 0.05, 900 + (k || 0) * 60, { tip: 'triangle', v: 0.16 }); };
  S.secildi = function () { [523, 659, 784, 1047].forEach(function (f, i) { ton(i * 0.07, 0.22, f, { tip: 'triangle', v: 0.2 }); }); };
  S.dokun = function () { ton(0, 0.07, [[0, 500], [1, 700]], { tip: 'triangle', v: 0.14 }); };
  S.dogru = function () { [659, 784, 988, 1319].forEach(function (f, i) { ton(i * 0.09, 0.35, f, { tip: 'triangle', v: 0.22 }); ton(i * 0.09, 0.3, f * 2, { v: 0.05 }); }); };
  S.yanlis = function () { ton(0, 0.28, [[0, 330], [1, 262]], { tip: 'triangle', v: 0.22 }); ton(0.26, 0.5, [[0, 247], [1, 165]], { tip: 'triangle', v: 0.22 }); };
  S.kalp = function () { ton(0, 0.18, [[0, 700], [1, 1100]], { v: 0.12 }); ton(0.12, 0.25, [[0, 900], [1, 1400]], { v: 0.1 }); };
  S.tup = function (v) { ton(0, 0.18, [[0, 120], [1, 45]], { v: v || 0.4 }); hisir(0, 0.08, 300, { v: (v || 0.4) * 0.5, tip: 'lowpass' }); };
  S.zip = function (y) { ton(0, 0.35, y ? [[0, 300], [1, 1900]] : [[0, 1900], [1, 200]], { tip: 'sawtooth', v: 0.08 }); hisir(0, 0.35, y ? [500, 5000] : [5000, 500], { v: 0.18 }); };
  S.boing = function () { ton(0, 0.4, [[0, 160], [0.3, 420], [1, 180]], { tip: 'triangle', v: 0.25, vib: [22, 30] }); };
  S.sic = function () { hisir(0, 0.5, [2500, 500], { v: 0.3 }); hisir(0.08, 0.6, [900, 300], { v: 0.2 }); };
  S.buhar = function () { hisir(0, 0.7, 5200, { v: 0.16, q: 0.8, tip: 'highpass' }); };
  S.kanat = function () { hisir(0, 0.12, [900, 400], { v: 0.14 }); };
  S.trampet = function (d) { var n = Math.round(d * 22); for (var i = 0; i < n; i++) hisir(i / 22, 0.06, 1800, { v: 0.05 + 0.1 * i / n, tip: 'highpass' }); };
  S.alkis = function (d, v) { d = d || 2; v = v || 0.14; for (var i = 0; i < d * 34; i++) hisir(Math.random() * d, 0.05, 1200 + Math.random() * 1800, { v: v * (0.4 + Math.random() * 0.6), q: 2 }); hisir(0, d, 900, { v: v * 0.5, a: 0.3, q: 0.5 }); for (i = 0; i < 3; i++) ton(0.2 + Math.random() * d * 0.6, 0.5, [[0, 1500], [0.4, 2600], [1, 1900]], { v: v * 0.35 }); };
  S.fanfar = function () { [[0, 523], [0.14, 523], [0.28, 523], [0.42, 784], [0.7, 659], [0.86, 784]].forEach(function (a, i) { var d = i === 5 ? 0.8 : 0.2; [1, 1.26, 1.5].forEach(function (m) { ton(a[0], d, a[1] * m, { tip: 'sawtooth', v: 0.07, tut: true, filt: [['lowpass', 2600, 1]] }); }); }); };

  /* --- Hayvan sesleri: hal = 'sor' | 'iyi' | 'kotu' --- */
  var V = {
    kedi: function (h) { if (h === 'kotu') { hisir(0, 0.7, 4200, { v: 0.35, q: 0.7, a: 0.05 }); ton(0.75, 0.7, [[0, 420], [0.3, 760], [1, 300]], { tip: 'sawtooth', v: 0.16, filt: AGIZ }); } else if (h === 'iyi') { for (var i = 0; i < 26; i++) hisir(0.2 + i * 0.05, 0.05, 180, { v: 0.24, tip: 'lowpass' }); miyav(0, 1.15); } else { miyav(0, 1); miyav(0.75, 1.1); } },
    papagan: function (h) { if (h === 'kotu') { for (var i = 0; i < 4; i++) ton(i * 0.22, 0.17, [[0, 1900], [0.3, 2600], [1, 1300]], { tip: 'sawtooth', v: 0.09 }); } else { var n = h === 'iyi' ? [2093, 2637, 3136, 2637, 3520, 4186] : [2093, 2637, 2349, 3136]; n.forEach(function (f, i) { ton(i * 0.13, 0.13, [[0, f * 0.92], [0.4, f], [1, f * 0.97]], { v: 0.13 }); }); } },
    pug: function (h) { if (h === 'kotu') { ton(0, 0.9, [[0, 900], [0.4, 1150], [1, 600]], { v: 0.09, vib: [9, 60] }); [1.3, 1.6, 1.9, 2.3].forEach(function (t) { hav(t, 0.85); }); } else { hav(0, h === 'iyi' ? 1.35 : 1.1); hav(0.24, h === 'iyi' ? 1.45 : 1.1); if (h === 'iyi') hav(0.5, 1.5); } },
    zurafa: function (h) { if (h === 'kotu') { hisir(0.9, 0.35, 700, { v: 0.35, q: 0.7 }); hisir(1.35, 0.35, 600, { v: 0.35, q: 0.7 }); } ton(0, 0.8, h === 'kotu' ? [[0, 190], [1, 105]] : [[0, 150], [0.5, 215], [1, 180]], { tip: 'sawtooth', v: 0.18, vib: [6, 5], filt: [['lowpass', 700, 2]] }); },
    fil: function (h) { var u = h === 'kotu' ? 1.5 : 0.9; ton(h === 'kotu' ? 1.2 : 0, u, [[0, 330], [0.2, 620], [0.5, 740], [0.8, 690], [1, 420]], { tip: 'sawtooth', v: 0.2, vib: [28, h === 'kotu' ? 60 : 26], filt: [['bandpass', 1300, 1.2, 1.4], ['lowpass', 900, 1, 0.5]] }); },
    aslan: function (h) { if (h === 'kotu') { kukre(1.2, 1.7, 0.4); } else kukre(0, h === 'iyi' ? 0.5 : 0.7, 0.22); },
    tavsan: function (h) { if (h === 'kotu') { ton(0, 0.4, [[0, 1500], [1, 800]], { v: 0.12 }); } else [0, 0.12, 0.24].forEach(function (t, i) { ton(t, 0.1, [[0, 1300 + i * 200], [1, 1900 + i * 200]], { v: 0.12 }); }); },
    kaplumbaga: function (h) { if (h === 'iyi') { ton(0, 0.5, [[0, 260], [1, 720]], { tip: 'triangle', v: 0.22 }); } else ton(0, h === 'kotu' ? 1 : 1.2, h === 'kotu' ? [[0, 210], [1, 95]] : [[0, 140], [0.5, 190], [1, 150]], { tip: 'sawtooth', v: 0.16, filt: [['lowpass', 520, 3]] }); },
    yunus: function (h) { if (h === 'kotu') { for (var i = 0; i < 14; i++) hisir(1.1 + i * 0.05, 0.02, 3800, { v: 0.35, q: 4 }); ton(0, 0.8, [[0, 2600], [1, 900]], { v: 0.1 }); } else { for (var j = 0; j < 10; j++) hisir(j * 0.045, 0.02, 4500, { v: 0.25, q: 4 }); ton(0.4, 0.3, [[0, 2200], [0.5, 4300], [1, 3200]], { v: 0.1 }); ton(0.75, 0.35, [[0, 2600], [0.5, 5000], [1, 3600]], { v: 0.1 }); } },
    karinca: function (h) { var n = h === 'kotu' ? 16 : 7, b = h === 'kotu' ? 900 : 1500; for (var i = 0; i < n; i++) ton((h === 'kotu' ? 0.9 : 0) + i * 0.075, 0.06, b * (1 + Math.random() * 0.8), { tip: 'square', v: 0.05, filt: [['bandpass', 1900, 1, 1.5]] }); },
    ahtapot: function (h) { var n = h === 'kotu' ? 9 : 5; for (var i = 0; i < n; i++) { var f = h === 'kotu' ? 260 - i * 14 : 280 + i * 70; ton(i * 0.13, 0.13, [[0, f], [1, f * 2.1]], { v: 0.22 }); } if (h === 'kotu') hisir(1.4, 0.6, [1400, 300], { v: 0.4 }); },
    kanguru: function (h) { if (h === 'kotu') { for (var i = 0; i < 8; i++) hisir(1.3 + i * 0.2, 0.09, 500, { v: 0.4, tip: 'lowpass' }); } ton(0, 0.3, [[0, 240], [0.5, 420], [1, 250]], { tip: 'sawtooth', v: 0.16, filt: AGIZ }); ton(0.32, 0.3, [[0, 260], [0.5, h === 'kotu' ? 300 : 520], [1, 240]], { tip: 'sawtooth', v: 0.16, filt: AGIZ }); },
    iguana: function (h) { hisir(0, h === 'kotu' ? 1.3 : 0.45, 3000, { v: h === 'kotu' ? 0.32 : 0.18, q: 0.6, a: 0.08 }); if (h !== 'kotu') [0.5, 0.65, 0.8].forEach(function (t) { ton(t, 0.06, [[0, 1100], [1, 500]], { tip: 'square', v: 0.07 }); }); },
    baykus: function (h) { if (h === 'kotu') { for (var i = 0; i < 6; i++) ton(1.1 + i * 0.24, 0.2, [[0, 480], [0.4, 760], [1, 420]], { tip: 'triangle', v: 0.2 }); } else { huu(0, 0.25); huu(0.35, 0.2); huu(0.62, 0.75); } },
    fok: function (h) { var t = h === 'kotu' ? [0, 1.3, 1.6, 1.9, 2.2] : h === 'iyi' ? [0, 0.2, 0.4, 0.6] : [0, 0.28]; t.forEach(function (x) { ton(x, 0.2, [[0, 330], [0.3, 560], [1, 300]], { tip: 'sawtooth', v: 0.24, filt: [['bandpass', 1000, 3, 1.6], ['bandpass', 2300, 4, 0.6]] }); }); }
  };
  function miyav(t, k) { ton(t, 0.62, [[0, 480 * k], [0.25, 850 * k], [0.6, 760 * k], [1, 430 * k]], { tip: 'sawtooth', v: 0.2, a: 0.06, filt: AGIZ }); }
  function hav(t, k) { ton(t, 0.15, [[0, 520 * k], [0.25, 640 * k], [1, 230 * k]], { tip: 'sawtooth', v: 0.26, filt: [['bandpass', 900, 2, 1.6], ['lowpass', 600, 1, 0.5]] }); hisir(t, 0.09, 1100, { v: 0.16 }); }
  function huu(t, d) { ton(t, d, [[0, 340], [0.3, 400], [1, 350]], { v: 0.28, a: 0.04, vib: [7, 6] }); }
  function kukre(t, d, v) { ton(t, d, [[0, 90], [0.3, 170], [1, 60]], { tip: 'sawtooth', v: v, a: 0.12, vib: [34, 40], filt: [['lowpass', 700, 2, 1], ['bandpass', 420, 2, 0.8]] }); hisir(t, d, [700, 220], { v: v * 1.1, a: 0.12, q: 0.6 }); }
  S.hayvan = function (id, h) { if (ac && V[id]) V[id](h); };
  var PERDE = { kedi: 620, papagan: 1500, pug: 420, zurafa: 230, fil: 190, aslan: 160, tavsan: 1000, kaplumbaga: 210, yunus: 1300, karinca: 1700, ahtapot: 380, kanguru: 460, iguana: 330, baykus: 360, fok: 300 };
  S.konus = function (id, d) { if (!ac) return; var p = PERDE[id] || 400, n = Math.floor(d / 0.115); for (var i = 0; i < n; i++) if (Math.random() > 0.14) { var f = p * (0.86 + Math.random() * 0.36); ton(i * 0.115, 0.09, [[0, f], [1, f * (0.9 + Math.random() * 0.25)]], { tip: 'sawtooth', v: 0.055, filt: AGIZ }); } };

  /* --- Şampiyon şarkısı: özgün beste, Do majör, 2/4 neşeli marş --- */
  var BPM = 132, N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function hz(s) { return 440 * Math.pow(2, (N[s[0]] + 12 * (+s[1] + 1) - 69) / 12); }
  var EZGI = [ /* [nota, vuruş] ; 16 ölçü × 4 vuruş */
    'E5 1,G5 .5,E5 .5,C5 1,E5 1', 'A5 1.5,G5 .5,E5 2', 'F5 1,A5 .5,F5 .5,D5 1,F5 1', 'G5 3,- 1', 'E5 1,G5 .5,E5 .5,C5 1,E5 1', 'C6 1.5,B5 .5,A5 2', 'A5 1,G5 1,F5 1,D5 1', 'C5 3,- 1',
    'A5 .5,A5 .5,A5 1,C6 1,A5 1', 'G5 .5,G5 .5,G5 1,E5 2', 'F5 .5,F5 .5,F5 1,B5 1,D6 1', 'C6 2,G5 2', 'A5 .5,A5 .5,A5 1,C6 1,A5 1', 'G5 1,C6 1,E6 2', 'D6 1,B5 1,A5 1,B5 1', 'C6 3,- 1'];
  var AKOR = ['CEG', 'ACE', 'FAC', 'GBD', 'CEG', 'ACE', 'FAC', 'CEG', 'FAC', 'CEG', 'GBD', 'CEG', 'FAC', 'CEG', 'GBD', 'CEG'];
  S.sarkiBasla = function () {
    S.sarkiDur(); if (!ac) { sarki = { t0: performance.now() / 1000, yok: true }; return; }
    var ck = ac.createGain(); ck.gain.value = 0.7; ck.connect(ana); sarki = { t0: ac.currentTime + 0.15, olcu: 0, ck: ck };
    sarki.id = setInterval(cizelge, 120); cizelge();
  };
  function cizelge() {
    if (!sarki || sarki.yok) return; var b = 60 / BPM, O = b * 4;
    while (sarki.t0 + sarki.olcu * O < ac.currentTime + 0.6) { S.olcuCal(sarki.olcu, sarki.t0 + sarki.olcu * O, sarki.ck); sarki.olcu++; }
  }
  S.olcuCal = function (m, t, ck) {
    var b = 60 / BPM, i = m % 16, tur = Math.floor(m / 16), a = AKOR[i], koro = i >= 8 || tur % 2 === 1, x = 0, k;
    EZGI[i].split(',').forEach(function (p) {
      var q = p.split(' '), d = parseFloat(q[1]); if (q[0] !== '-') {
        var f = hz(q[0]), o = { abs: t + x * b, cik: ck, tut: true };
        ton(0, d * b * 0.92, f, { abs: o.abs, cik: ck, tut: true, tip: 'sawtooth', v: 0.09, a: 0.02, vib: [5.5, f * 0.006], filt: [['lowpass', 2400, 1]] });
        ton(0, d * b * 0.9, f, { abs: o.abs, cik: ck, tip: 'triangle', v: 0.09 });
        if (koro) [0.5, 1].forEach(function (z, y) { ton(0, d * b * 0.95, f * z, { abs: o.abs + 0.012 * y, cik: ck, tut: true, tip: 'sawtooth', v: 0.1, a: 0.04, vib: [5, f * z * 0.012], filt: AGIZ }); });
        ton(0, 0.5, f * 2, { abs: o.abs, cik: ck, v: 0.028 });
      } x += d;
    });
    for (k = 0; k < 4; k++) {
      var tk = t + k * b, bas = hz(a[k % 2 ? 2 : 0] + '2');
      ton(0, b * 0.8, bas, { abs: tk, cik: ck, tip: 'triangle', v: 0.26 });
      a.split('').forEach(function (n) { ton(0, b * 0.34, hz(n + '4'), { abs: tk + b / 2, cik: ck, tip: 'square', v: 0.03, filt: [['lowpass', 1800, 1]] }); });
      ton(0, 0.16, [[0, 130], [1, 46]], { abs: tk, cik: ck, v: k % 2 ? 0.18 : 0.42 });
      if (k % 2) hisir(0, 0.13, 1900, { abs: tk, cik: ck, v: 0.2, tip: 'highpass' });
      hisir(0, 0.04, 7000, { abs: tk, cik: ck, v: 0.06, tip: 'highpass' }); hisir(0, 0.05, 7000, { abs: tk + b / 2, cik: ck, v: 0.1, tip: 'highpass' });
    }
    if (i % 4 === 3) for (k = 0; k < 4; k++) hisir(0, 0.07, 1500 + k * 200, { abs: t + 3 * b + k * b / 4, cik: ck, v: 0.14 });
    if (i === 0) hisir(0, 1, 6000, { abs: t, cik: ck, v: 0.12, tip: 'highpass' });
  };
  S.sarkiDur = function () { if (!sarki) return; clearInterval(sarki.id); if (sarki.ck) { var g = sarki.ck.gain, s = sarki.ck; g.setTargetAtTime(0.0001, ac.currentTime, 0.08); setTimeout(function () { s.disconnect(); }, 600); } sarki = null; };
  S.sarkiCaliyor = function () { return !!sarki; };
  /* Şarkıdaki vuruş sayısı (animasyon eşlemesi) */
  S.vurus = function () { if (!sarki) return 0; var n = sarki.yok ? performance.now() / 1000 : ac.currentTime; return Math.max(0, (n - sarki.t0) * BPM / 60); };
  return S;
})();
