/* Oyun akışı ve arayüz */
(function () {
  var $ = function (i) { return document.getElementById(i); }, T = Turnuva, KAYIT = 'hayvanlar-soruyor-2';
  var ogr = {}, d = null, kul = [], torba = [], sonTema = 0, soru = null, yoklar = [], jeton = 0, kilit = 0, eminIs = null, kartIs = null, sonBakis = false, yokMod = 'bas', finalHayvan = null, tamBekle = null;
  OGRENCILER.forEach(function (g) { ogr[g.no] = g; });
  var IMZA = OGRENCILER.map(function (g) { return g.no; }).join(',');
  var EKRAN = { acilis: 1, yoklama: 1, kart: 1, panel: 1, sampiyon: 1 };
  /* Ekran değişince kısa süre dokunma alınmaz: çift dokunuş yeni açılan ekrandaki bir şeye basmasın */
  function kilitle(ms) { kilit = Math.max(kilit, Date.now() + ms); }
  function kilitli() { return Date.now() < kilit; }
  function goster(id, b) { if (EKRAN[id] && $(id).hidden === !!b) kilitle(450); $(id).hidden = !b; }
  function bekle(ms, f) { var j = jeton; setTimeout(function () { if (j === jeton) f(); }, ms); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function tamAd(id) { return ogr[id].ad + ' ' + ogr[id].soyad; }

  /* ---- Ekrana sığdırma, kalite ---- */
  var kalite = 1, tuval = $('tuval'), olcek = 1;
  function sigdir() { var w = window.innerWidth, h = window.innerHeight; olcek = Math.min(w / 1920, h / 1080); $('sahne').style.transform = 'translate(' + (w - 1920 * olcek) / 2 + 'px,' + (h - 1080 * olcek) / 2 + 'px) scale(' + olcek + ')'; cozunurluk(); }
  function cozunurluk() { var f = Math.max(0.5, Math.min(1.4, olcek * (window.devicePixelRatio || 1))) * kalite, w = Math.round(1920 * f); if (Math.abs(tuval.width - w) > 8) { tuval.width = w; tuval.height = Math.round(w * 9 / 16); } }
  window.addEventListener('resize', sigdir);
  var son = 0, say = 0, top = 0;
  function dongu(ts) {
    var gecen = ts - son; son = ts; var dt = Math.min(0.05, Math.max(0.001, gecen / 1000)); Sahne.kare(dt);
    if (gecen < 400) { say++; top += gecen; if (say >= 50) { if (top / say > 30 && kalite > 0.55) { kalite *= 0.82; cozunurluk(); } say = 0; top = 0; } }
    if (Ses.sarkiCaliyor()) sozGuncelle();
    requestAnimationFrame(dongu);
  }

  /* ---- Kayıt (tarayıcı izin verirse) ---- */
  function kaydet() { try { localStorage.setItem(KAYIT, JSON.stringify({ imza: IMZA, d: d, kul: kul, torba: torba, sonTema: sonTema, fh: finalHayvan })); } catch (e) { } }
  function kayitOku() { try { var k = JSON.parse(localStorage.getItem(KAYIT)); return k && k.imza === IMZA && k.d && k.d.asama !== 'bitti' ? k : null; } catch (e) { return null; } }
  function kayitSil() { try { localStorage.removeItem(KAYIT); } catch (e) { } }

  /* ---- Yoklama ---- */
  var kartlar = {};
  function listeKur() {
    OGRENCILER.forEach(function (g) {
      var b = document.createElement('button'), k = document.createElement('canvas'), c; k.width = 240; k.height = 244; c = k.getContext('2d'); c.scale(1.5, 1.5); c.translate(80, 88); c.scale(0.86, 0.86); c.translate(0, 205);
      var s = Ogrenci.yarim(); s.joy = 0; c.save(); c.beginPath(); c.rect(-110, -330, 220, 240); c.clip(); Ogrenci.ust(c, g, s); c.restore();
      b.type = 'button'; b.appendChild(k); var ad = document.createElement('b'), sy = document.createElement('span'); ad.textContent = g.ad; sy.textContent = g.no + ' ' + g.soyad; b.appendChild(ad); b.appendChild(sy);
      if (g.ad.length > 12) ad.style.fontSize = '19px'; if (sy.textContent.length > 13) sy.style.fontSize = '18px';
      b.onclick = function () { yokDegis(g.no); }; $('liste').appendChild(b); kartlar[g.no] = b;
    });
  }
  function yokMu(id) { return yokMod === 'bas' ? yoklar.indexOf(id) >= 0 : d.yok.indexOf(id) >= 0; }
  var sonDokunus = {};
  function yokDegis(id) {
    var z = Date.now(); if (z - (sonDokunus[id] || 0) < 400) return; sonDokunus[id] = z; /* tahtanın çift algıladığı dokunuş */
    Ses.dokun(); var i;
    if (yokMod === 'bas') { i = yoklar.indexOf(id); if (i >= 0) yoklar.splice(i, 1); else yoklar.push(id); }
    else if (yokMu(id)) T.geriGel(d, id); else if (d.asama !== 'final') T.yokYaz(d, id);
    yokYenile();
  }
  function yokYenile() {
    var n = 0; OGRENCILER.forEach(function (g) { var y = yokMu(g.no); if (!y) n++; kartlar[g.no].className = (y ? 'yok' : '') + (yokMod === 'oyun' && (y ? !T.donebilir(d, g.no) : d.asama === 'final') ? ' kilit' : ''); kartlar[g.no].setAttribute('aria-pressed', y ? 'true' : 'false'); });
    $('sayac').textContent = n + ' öğrenci sınıfta' + (n < OGRENCILER.length ? ', ' + (OGRENCILER.length - n) + ' öğrenci yok' : '');
    $('bYokTamam').disabled = yokMod === 'bas' && n < 2;
  }
  function yoklamaAc(mod) {
    yokMod = mod; $('yokAlt').textContent = mod === 'bas' ? 'Bugün sınıfta olmayanlara dokun. Yanlış dokunursan bir daha dokun, geri gelir.' : 'Sınıftan ayrılana dokun; geri gelirse bir daha dokun. Soluk görünenler bu turda geri alınamaz.';
    $('bYokTamam').textContent = mod === 'bas' ? 'Oyunu başlat' : 'Oyuna dön'; goster('yoklama', true); yokYenile();
  }

  /* ---- Oyun başlangıcı ---- */
  function oyunaGir() { goster('acilis', false); goster('yoklama', false); goster('sampiyon', false); goster('ust', true); goster('bYoklama', true); Sahne.siniflandir(OGRENCILER); Sahne.mod = 'sinif'; Sahne.aktor = null; Sahne.odak = null; Sahne.k = Sahne.kHedef = 0; }
  function yeniOyun() {
    jeton++; kul = []; torba = []; sonTema = 0; finalHayvan = null; d = T.yeni(OGRENCILER.map(function (g) { return g.no; }).filter(function (i) { return yoklar.indexOf(i) < 0; })); d.yok = yoklar.slice();
    oyunaGir(); durumla(); kaydet(); if (d.havuz.length === 2) return ilerlet(T.ilerle(d));
    kart('1. tur', 'Sınıftaki ' + d.havuz.length + ' öğrencinin her birine bir soru. Doğru cevaplayan sonraki tura geçer.' + (d.yok.length ? ' Yok yazılanlar:' : ''), d.yok.length ? d.yok : null, 'Başla', siradaki);
  }
  function devamEt() {
    var k = kayitOku(); if (!k) return; jeton++; d = k.d; kul = k.kul; torba = k.torba; sonTema = k.sonTema; finalHayvan = k.fh; oyunaGir(); durumla();
    if (d.asama === 'final') finalKur(); kart('Kaldığımız yerden', d.asama === 'final' ? 'Final devam ediyor.' : turAdi() + ', sırada ' + d.sira.length + ' öğrenci var.', null, 'Devam et', siradaki);
  }
  function turAdi() { return d.asama === 'final' ? 'Final' : d.asama === 'bilet' ? 'Finale son bilet' : d.tur + '. tur'; }

  /* Sıralardaki isim kartları ve üst şerit */
  function durumla(simdi) {
    OGRENCILER.forEach(function (g) { var q = Sahne.idx[g.no], i = g.no; if (!q) return; q.durum = d.yok.indexOf(i) >= 0 ? 'yok' : i === simdi ? 'simdi' : d.asama === 'final' ? 'bekliyor' : d.bilen.indexOf(i) >= 0 || d.finalist.indexOf(i) >= 0 ? 'gecti' : d.sira.indexOf(i) >= 0 ? 'bekliyor' : 'elendi'; });
    var f = d.asama === 'final' || (d.asama === 'bitti' && d.final); goster('skor', !!f); $('turAd').textContent = f ? 'Final' : turAdi(); $('ilerleme').textContent = f ? '' : 'Sorulan ' + (d.havuz.length - d.sira.length) + ' / ' + d.havuz.length + (d.yok.length ? ', yok ' + d.yok.length : '');
    if (f) $('skor').innerHTML = d.final.ikili.map(function (id, i) { var k = d.final.kayit[id], n = Math.max(T.FINAL_SORU, k.length, d.final.kayit[d.final.ikili[1 - i]].length), h = ''; for (var j = Math.max(0, n - 6); j < n; j++) h += '<i class="' + (j < k.length ? k[j] ? 'd' : 'y' : '') + '"></i>'; return '<div class="t' + i + '"><span>' + esc(ogr[id].ad) + '</span><span class="nokta">' + T.puan(d.final, id) + h + '</span></div>'; }).join('');
  }
  function kart(b, y, isim, dugme, f, vs, sec) {
    sonBakis = !!sec; $('kartBaslik').textContent = b; $('kartYazi').textContent = y; $('kartIsim').className = vs ? 'vs' + (ogr[isim[0]].ad.length + ogr[isim[1]].ad.length > 20 ? ' uzun' : '') : ''; goster('kartIsim', !!isim);
    $('kartIsim').innerHTML = !isim ? '' : vs ? '<span class="t0">' + esc(ogr[isim[0]].ad) + '</span><em>ve</em><span class="t1">' + esc(ogr[isim[1]].ad) + '</span>' : isim.map(function (i) { return '<span>' + esc(tamAd(i)) + '</span>'; }).join('');
    if (sec) { $('kartIsim').innerHTML = ''; isim.forEach(function (i) { var e = document.createElement('button'); e.type = 'button'; e.textContent = tamAd(i); e.onclick = function () { sec(i, e); }; $('kartIsim').appendChild(e); }); }
    $('bKart').textContent = dugme; kartIs = f; goster('kart', true); $('kart').style.top = vs ? '360px' : Math.max(110, 560 - $('kart').offsetHeight / 2) + 'px';
  }

  /* ---- Sıradaki öğrenci ---- */
  function hayvanSec(liste) { if (liste) { var h = liste.shift(); liste.push(h); return h; } if (!torba.length) torba = T.karistir(Hayvan.sira); return torba.shift(); }
  function siradaki() {
    jeton++; soru = null; goster('kart', false); goster('panel', false); Sahne.vurgu = null;
    if (d.asama === 'bitti') return d.sampiyon !== null ? kutla() : basaDon();
    if (d.asama === 'final') return finalSira();
    Sahne.uzaklas(); durumla();
    if (T.bitti(d)) { bekle(Sahne.k > 0 ? 900 : 100, turBitir); return; }
    bekle(Sahne.k > 0 ? 850 : 100, function () { rulet(T.simdiki(d)); });
  }
  /* Kimse habersiz elenmesin: tur kapanmadan, soru sorulmadan yok yazılanlar bir kez gösterilir */
  function turBitir() {
    var a = T.sorulmayan(d).filter(function (i) { return !(d.gecilen && d.gecilen[i] === d.turNo); }), n = 0;
    if (!a.length) { ozet = { ad: turAdi(), n: d.bilen.length + d.bilmeyen.length, b: d.bilen.length }; return ilerlet(T.ilerle(d)); }
    kart('Tur kapanmadan', 'Bu öğrencilere soru sorulmadı, çünkü yok yazıldılar. Sınıfta olanın adına dokun, sorusunu alsın.', a, 'Hepsi yok, devam et', function () { d.gecilen = d.gecilen || {}; a.forEach(function (i) { if (d.yok.indexOf(i) >= 0) d.gecilen[i] = d.turNo; }); kaydet(); siradaki(); }, false, function (i, e) {
      Ses.dokun(); if (d.yok.indexOf(i) >= 0) { T.geriGel(d, i); n++; e.className = 'geldi'; } else { T.yokYaz(d, i); n--; e.className = ''; } kaydet(); durumla(); $('bKart').textContent = n ? n + ' öğrenciye soru sor' : 'Hepsi yok, devam et';
    });
  }
  function rulet(id) {   /* ışık sıralar arasında dolaşır, seçilende durur */
    var a = d.sira.slice(), n = a.length === 1 ? 1 : Math.min(17, 7 + a.length), i = 0, onc = null; if (n > 3) Ses.trampet(1.5);
    (function adim() {
      var x = i >= n - 1 ? id : a[Math.floor(Math.random() * a.length)]; if (i < n - 1 && a.length > 2) while (x === onc) x = a[Math.floor(Math.random() * a.length)];
      onc = x; Sahne.vurgu = x; Sahne.duygu(x, { hop: 1 }, 0.25); Ses.tik(i % 5); i++;
      if (i < n) bekle(55 + Math.pow(i / n, 3) * 260, adim);
      else { Ses.secildi(); durumla(id); Sahne.duygu(id, { hop: 1, joy: 1 }, 0.8); bekle(800, function () { Sahne.vurgu = null; sor(id, hayvanSec()); }); }
    })();
  }
  function sor(id, hayvan) {
    var q = soruSec(T.zorluk(d), kul, sonTema); sonTema = q.tema; var sec = T.karistir(q.o);
    if (q.o.length === 3 && !q.v) sec = T.karistir(q.o);
    soru = { q: q, sec: sec, id: id, h: hayvan, bitti: false };
    if (d.asama === 'final') Sahne.finalSor(d.final.ikili.indexOf(id), hayvan); else Sahne.odakla(id, hayvan);
    bekle((Davranis.B[hayvan].gS - 0.25) * 1000, function () { panelAc(); Ses.hayvan(hayvan, 'sor'); var a = Sahne.aktor; bekle(620, function () { a.konus = 2.1; Ses.konus(hayvan, 2); }); });
  }

  /* ---- Soru balonu ---- */
  var GUN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], DERS = [['09:00', 'Maths', 'English', 'Science', 'IT', 'Social Studies'], ['10:00', 'English', 'Maths', 'IT', 'Science', 'Music'], ['11:00', 'Science', 'Social Studies', 'Maths', 'English', 'Art'], ['12:00', 'P.E', 'Music', 'Art', 'P.E', 'Maths'], ['13:00', 'IT', 'Science', 'Social Studies', 'Art', 'English']];
  function gorsel(v) {
    var el = $('pGorsel'), k, c, i, a, h; el.innerHTML = ''; if (!v) return;
    if (v.t === 'metin' || v.t === 'tahta') el.innerHTML = '<div class="' + v.t + '" lang="en">' + esc(v.b) + '</div>';
    else if (v.t === 'sayi') el.innerHTML = '<div class="sayi">' + v.n + '</div>';
    else if (v.t === 'dijital') el.innerHTML = '<div class="dij">' + v.s + '<small lang="en">' + esc(v.y) + '</small></div>';
    else if (v.t === 'tablo') el.innerHTML = '<table lang="en"><tr><th>Time</th>' + GUN.map(function (g) { return '<th>' + g + '</th>'; }).join('') + '</tr>' + DERS.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
    else if (v.t === 'saat') {
      h = '<svg width="330" height="330" viewBox="-110 -110 220 220"><circle r="102" fill="#fff" stroke="#2b2140" stroke-width="9"/>';
      for (i = 0; i < 60; i++) { a = i * Math.PI / 30; h += '<line x1="' + Math.sin(a) * 94 + '" y1="' + -Math.cos(a) * 94 + '" x2="' + Math.sin(a) * (i % 5 ? 89 : 84) + '" y2="' + -Math.cos(a) * (i % 5 ? 89 : 84) + '" stroke="#2b2140" stroke-width="' + (i % 5 ? 1.5 : 4) + '"/>'; }
      for (i = 1; i <= 12; i++) { a = i * Math.PI / 6; h += '<text x="' + Math.sin(a) * 69 + '" y="' + (-Math.cos(a) * 69 + 8) + '" text-anchor="middle" font-family="Baloo 2" font-weight="700" font-size="24" fill="#2b2140">' + i + '</text>'; }
      h += '<line x2="0" y2="-44" stroke="#2f6fde" stroke-width="10" stroke-linecap="round" transform="rotate(' + (v.h % 12 * 30 + v.m / 2) + ')"/><line x2="0" y2="-80" stroke="#d8323f" stroke-width="6" stroke-linecap="round" transform="rotate(' + v.m * 6 + ')"/><circle r="8" fill="#2b2140"/></svg>'; el.innerHTML = h;
    } else {
      k = document.createElement('canvas'); k.width = 640; k.height = 600; k.style.width = '320px'; k.style.height = '300px'; c = k.getContext('2d'); c.scale(2, 2); el.appendChild(k);
      if (v.t === 'kisi') { var s = Ogrenci.yarim(); s.joy = 0.3; c.translate(160, 142); c.scale(1.6, 1.6); c.translate(0, 205); c.beginPath(); c.rect(-100, -300, 200, 204); c.clip(); Ogrenci.ust(c, v.g, s); }
      else { var top = function (x, y) { D.e(c, x, y, 25, 25, '#ff5b6e', 5); D.line(c, [x - 24, y, x, y - 9, x + 24, y], 4, '#fff'); }, masa = function (x, w) { D.rr(c, x - w / 2 + 6, 150, 13, 120, 3, '#3e6fb8', 4); D.rr(c, x + w / 2 - 19, 150, 13, 120, 3, '#3e6fb8', 4); D.rr(c, x - w / 2, 132, w, 24, 6, '#f6cb84', 5); };
        D.e(c, 160, 272, 155, 16, '#dde4e8', 0); if (v.k === 'on') { masa(160, 170); top(160, 105); } if (v.k === 'under') { masa(160, 170); top(160, 243); } if (v.k === 'next') { masa(110, 150); top(236, 243); } if (v.k === 'between') { masa(62, 108); masa(258, 108); top(160, 243); } }
    }
  }
  function panelAc() {
    var q = soru.q, p = $('panel'), f = d.asama === 'final', uzun, y; soru.acik = true; kilitle(600); eminSil();
    p.className = (f ? 'final ' + (d.final.ikili.indexOf(soru.id) ? 'sag ' : '') : '') + 'ac'; goster('panel', true); goster('bYok', true);
    $('pAd').textContent = f ? ogr[soru.id].ad : tamAd(soru.id); $('pAd').style.fontSize = ''; $('pSoz').textContent = Hayvan[soru.h].ad + ': ' + Davranis.SOZ[soru.h][0];
    gorsel(q.v); $('pSoru').innerHTML = esc(q.q).replace(/___/g, '<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>'); $('pSoru').className = q.q.length > 42 ? 'uzun' : '';
    uzun = Math.max.apply(null, soru.sec.map(function (s) { return s.length; })); $('pSec').className = soru.sec.length === 3 && uzun <= 13 ? 'uc' : ''; $('pSec').innerHTML = '';
    soru.sec.forEach(function (s, i) { var b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<i>' + 'ABCD'[i] + '</i><span>' + esc(s) + '</span>'; if (s.length > (soru.sec.length === 3 && uzun <= 13 ? 11 : 16)) b.className = 'kucuk'; b.onclick = function () { cevapla(i); }; $('pSec').appendChild(b); });
    $('pSonuc').className = ''; var w = $('pAd').parentNode.offsetWidth - $('bYok').offsetWidth - 30, sw = $('pAd').scrollWidth; if (sw > w) $('pAd').style.fontSize = Math.floor(parseFloat(getComputedStyle($('pAd')).fontSize) * w / sw) + 'px';
    y = p.offsetHeight; var tam = y + 158; /* sonuç satırı açılınca da ekrana sığsın, şıklar yerinden oynamasın */
    p.style.top = Math.max(98, f ? Math.min(590 - y / 2, 1066 - tam) : 104 + (962 - tam) / 2) + 'px';
    $('kuyruk').style.top = Math.max(60, Math.min(y - 130, Sahne.kafaY() - parseFloat(p.style.top))) + 'px';
  }
  function cevapla(i) {
    if (!soru || soru.bitti || !soru.acik || kilitli()) return; var ok = soru.sec[i] === soru.q.o[0], b = $('pSec').children, id = soru.id, f = d.asama === 'final', t = f ? d.final.ikili.indexOf(id) : -1; if (!T.cevap(d, ok, id)) return siradaki(); soru.bitti = true;
    for (var j = 0; j < b.length; j++) b[j].className = (b[j].className.indexOf('kucuk') >= 0 ? 'kucuk ' : '') + (soru.sec[j] === soru.q.o[0] ? 'dogru' : j === i ? 'yanlis' : 'soluk'); $('pSec').className += ' bitti';
    kaydet(); Ses[ok ? 'dogru' : 'yanlis'](); durumla(id); var a = Sahne.aktor; a.konus = 0; a.gec(ok ? 'iyi' : 'kotu'); $('pSoz').textContent = Hayvan[soru.h].ad + ': ' + Davranis.SOZ[soru.h][ok ? 1 : 2];
    if (ok) { Sahne.duygu(id, { joy: 1, lx: t === 1 ? -0.8 : 0.8 }); bekle(2100, function () { Sahne.duygu(id, { joy: 1, kol: 1, hop: 0.7 }, 2.4); }); } else { Sahne.duygu(id, { sad: 0.62, lx: t === 1 ? -0.7 : 0.7 }, 2.6); }
    if (f) { Sahne.taraftar(t, ok ? 1 : 0, ok ? 0 : 1); if (ok) Ses.alkis(1.6, 0.13); } else if (ok) OGRENCILER.forEach(function (g) { if (g.no !== id && Math.random() < 0.5) Sahne.duygu(g.no, { joy: 1 }, 2.5); });
    goster('bYok', false); $('pKarar').className = ok ? 'd' : 'y'; $('pKarar').textContent = ok ? 'Doğru!' : 'Olmadı. Doğrusu: ' + soru.q.o[0]; $('pNot').textContent = soru.q.n;
    $('bSonraki').textContent = d.asama === 'bitti' ? 'Şampiyonu açıkla' : f ? 'Sıradaki soru' : T.bitti(d) ? 'Turu bitir' : 'Sıradaki öğrenci'; $('bSonraki').disabled = true; bekle(700, function () { $('bSonraki').disabled = false; }); $('pSonuc').className = 'gor';
  }
  function geriAl() { /* yanlışlıkla dokunulduysa cevabı siler, aynı soru yeniden açılır */
    if (!soru || !soru.bitti || !T.cevapSil(d, soru.id)) return; Ses.dokun(); jeton++; soru.bitti = false; kaydet(); durumla(soru.id);
    Sahne.aktor = new Davranis.Aktor(Hayvan[soru.h]); Sahne.aktor.gec('sor'); Sahne.murekkep = 0; Sahne.duygu(soru.id, { lx: d.asama === 'final' && d.final.ikili.indexOf(soru.id) ? -0.9 : 0.9 }); if (d.asama === 'final') Sahne.taraftar(-1, 0.6, 0); panelAc();
  }
  function eminSil() { clearTimeout(eminIs); eminIs = null; $('bYok').className = ''; $('bYok').textContent = 'Sınıfta yok, geç'; }
  function yokGec() {
    if (!soru || soru.bitti) return; Ses.dokun();
    if (!eminIs) { $('bYok').className = 'emin'; $('bYok').textContent = 'Yok, eminim'; kilitle(350); eminIs = setTimeout(eminSil, 4000); return; }
    eminSil(); T.yokYaz(d, soru.id); kaydet(); durumla(); if (Sahne.aktor) Sahne.aktor.evre = 'gitti'; siradaki();
  }

  /* ---- Tur sonu ---- */
  var ozet = { ad: '', n: 0, b: 0 };
  function ilerlet(r) {
    kaydet(); durumla();
    if (r === 'eksik') return siradaki(); if (r === 'bos') return basaDon(); if (r === 'sampiyon') return kutla();
    if (r === 'final') { finalHayvan = null; finalKur(); Ses.fanfar(); Ses.alkis(3, 0.16); return kart('Büyük final', 'Hayvanlar tarafını seçti. Her finaliste ' + T.FINAL_SORU + ' soru, eşitlikte altın soru.', d.final.ikili, 'Finali başlat', siradaki, true); }
    Ses.fanfar();
    if (r === 'tekrar') return kart('Tur tekrar!', ozet.n + ' öğrenciye soru soruldu, kimse bilemedi. Kimse elenmedi, herkes yeniden yarışıyor.', null, 'Turu tekrarla', siradaki);
    d.havuz.forEach(function (i) { if (r !== 'bilet') Sahne.duygu(i, { joy: 1, kol: 1, hop: 1 }, 3); });
    if (r === 'bilet') return kart('Finale son bilet', 'İlk finalist ' + tamAd(d.finalist[0]) + '. Son finalist yeri için ' + d.havuz.length + ' öğrenci yarışıyor.', d.havuz.length > 18 ? null : d.havuz, 'Turu başlat', siradaki);
    kart(turAdi(), ozet.ad + ' bitti: ' + ozet.n + ' öğrencinin hepsine soru soruldu, ' + ozet.b + ' öğrenci geçti.', d.havuz, 'Turu başlat', siradaki);
  }

  /* ---- Final ---- */
  function finalKur() {
    if (!finalHayvan) { var h = T.karistir(Hayvan.sira); finalHayvan = { hepsi: h, q: [h.filter(function (x, i) { return i % 2 === 0; }), h.filter(function (x, i) { return i % 2 === 1; })] }; }
    Sahne.finalKur(d.final.ikili, finalHayvan.hepsi); Sahne.k = Sahne.kHedef = 0; Sahne.aktor = null; Sahne.isik = false; goster('bYoklama', false); durumla(); kaydet();
  }
  function finalSira() {
    var id = T.simdiki(d), i = d.final.ikili.indexOf(id), altin = T.altin(d.final) && d.final.kayit[d.final.ikili[0]].length === d.final.kayit[d.final.ikili[1]].length;
    Sahne.aktor = null; Sahne.finalSira = i; Sahne.isik = true; Sahne.taraftar(-1, 0.6, 0); Sahne.taraftar(i, 1, 0); durumla(); Ses.alkis(1.4, 0.09);
    if (altin && !d.altinGoster) { d.altinGoster = true; Ses.fanfar(); return kart('Altın soru', 'Puanlar eşit. Biri bilip diğeri bilemeyince şampiyon belli olur.', null, 'Devam', siradaki); }
    if (d.final.kayit[id].length === 0 || altin) Ses.secildi();
    bekle(1300, function () { sor(id, hayvanSec(finalHayvan.q[i])); });
  }

  /* ---- Kutlama ---- */
  var SOZLER;
  function kutla() {
    jeton++; soru = null; var id = d.sampiyon, ad = ogr[id].ad; kayitSil(); goster('ust', false); goster('panel', false); goster('kart', false); $('sAd').textContent = tamAd(id); $('sAd').style.fontSize = tamAd(id).length > 21 ? '96px' : '';
    SOZLER = ['Haydi hayvanlar, hep beraber!', 'Kutluyoruz seni, ' + ad + '!', 'Bravo, bravo, ' + ad + '!', 'Şampiyon sensin bugün!', 'Bravo, bravo, ' + ad + '!', 'Sınıfın yıldızı sensin!'];
    Sahne.kutlamaKur(id, T.karistir(Hayvan.sira)); goster('sampiyon', true); $('bSarki').textContent = 'Şarkıyı durdur'; Ses.fanfar(); Ses.alkis(4, 0.16); bekle(1500, function () { Ses.sarkiBasla(); });
  }
  var sonSoz = -1;
  function sozGuncelle() { var o = Math.floor(Ses.vurus() / 4) % 16, i = o < 4 ? 0 : o < 8 ? 1 : 2 + Math.floor((o - 8) / 2); if (i !== sonSoz && SOZLER) { sonSoz = i; $('sozler').textContent = SOZLER[i]; } }
  function basaDon() { jeton++; Ses.sarkiDur(); soru = null; d = null; yoklar = []; ['ust', 'yoklama', 'kart', 'panel', 'sampiyon'].forEach(function (i) { goster(i, false); }); Sahne.mod = 'acilis'; Sahne.aktor = null; goster('acilis', true); goster('bDevam', !!kayitOku()); }

  /* ---- Düğmeler ---- */
  function tikla(id, f) { $(id).addEventListener('click', function (e) { Ses.baslat(); f(e); }); }
  tikla('bBasla', function () { Ses.dokun(); goster('acilis', false); Sahne.siniflandir(OGRENCILER); Sahne.mod = 'sinif'; yoklamaAc('bas'); });
  tikla('bDevam', function () { Ses.dokun(); devamEt(); });
  tikla('bYokTamam', function () { Ses.dokun(); if (yokMod === 'bas') return yeniOyun(); goster('yoklama', false); kaydet(); durumla(soru && soru.id); if (soru && !soru.bitti && d.yok.indexOf(soru.id) >= 0) { if (Sahne.aktor) Sahne.aktor.evre = 'gitti'; return siradaki(); } if (!soru && ($('kart').hidden || sonBakis)) siradaki(); });
  tikla('bYoklama', function () { if (!d || (soru && !soru.acik)) return; Ses.dokun(); if (!soru) jeton++; Sahne.vurgu = null; yoklamaAc('oyun'); });
  tikla('bKart', function () { Ses.dokun(); goster('kart', false); var f = kartIs; kartIs = null; if (f) f(); });
  tikla('bSonraki', function () { Ses.dokun(); siradaki(); });
  tikla('bGeri', geriAl); tikla('bYok', yokGec);
  tikla('bSes', function () { Ses.sustur(!Ses.sessiz); $('bSes').textContent = Ses.sessiz ? 'Sesi aç' : 'Sesi kapat'; $('bSes').setAttribute('aria-pressed', Ses.sessiz ? 'true' : 'false'); });
  tikla('bTam', function () { var e = document.documentElement, b = document; if (b.fullscreenElement || b.webkitFullscreenElement || b.mozFullScreenElement) (b.exitFullscreen || b.webkitExitFullscreen || b.mozCancelFullScreen).call(b); else { var f = e.requestFullscreen || e.webkitRequestFullscreen || e.mozRequestFullScreen; if (f) f.call(e); } });
  tikla('bSarki', function () { if (Ses.sarkiCaliyor()) { Ses.sarkiDur(); $('bSarki').textContent = 'Şarkıyı çal'; } else { Ses.sarkiBasla(); $('bSarki').textContent = 'Şarkıyı durdur'; } });
  tikla('bYeni', basaDon);
  document.addEventListener('keydown', function (e) {
    if (e.repeat || !$('yoklama').hidden) return; var k = e.key; Ses.baslat();
    if (soru && !soru.bitti && soru.acik) { var i = '1234'.indexOf(k); if (i < 0) i = 'abcd'.indexOf(k.toLowerCase()); if (k.length === 1 && i >= 0 && i < soru.sec.length) { cevapla(i); e.preventDefault(); } }
    else if ((k === ' ' || k === 'Enter') && document.activeElement.tagName !== 'BUTTON') { var b = !$('kart').hidden ? $('bKart') : soru && soru.bitti && !$('bSonraki').disabled ? $('bSonraki') : null; if (b) { b.click(); e.preventDefault(); } }
  });
  document.addEventListener('click', function (e) { if (kilitli()) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  /* ---- Açılış ---- */
  function basla() { Sahne.kur(tuval); sigdir(); listeKur(); $('acAlt').textContent = SINIF_ADI + ' İngilizce: School Life, Classroom Life, Personal Life'; basaDon(); requestAnimationFrame(dongu); }
  var basladi = false, bas1 = function () { if (!basladi) { basladi = true; basla(); } };
  if (document.fonts && document.fonts.load) { Promise.all([document.fonts.load('800 20px "Baloo 2"', 'aA'), document.fonts.load('800 20px "Baloo 2"', 'ğş')]).then(bas1, bas1); setTimeout(bas1, 1500); } else bas1();
  window.OYUN = { durum: function () { return { d: d, soru: soru }; } };
})();
