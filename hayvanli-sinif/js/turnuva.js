/* Turnuva kuralları (ekrandan bağımsız, test edilebilir).
   Tur: herkese bir soru → bilenler sonraki tura. 2 kişi kalınca final.
   Havuzdaki HERKESE sorulmadan tur kapanmaz ('eksik'); cevap her zaman sorulan öğrencinin numarasına yazılır.
   Bilet: turda tek kişi bildiyse o finalist olur; kalan finalist yeri için diğerleri yarışır.
   Final: sırayla 3'er soru, eşitlikte altın soru. */
var Turnuva = (function () {
  var FINAL_SORU = 3;
  function karistir(a, rng) { a = a.slice(); rng = rng || Math.random; for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cikar(a, x) { var i = a.indexOf(x); if (i >= 0) a.splice(i, 1); return i >= 0; }

  function turAc(d, havuz, rng) { d.havuz = havuz.slice(); d.sira = karistir(havuz, rng); d.bilen = []; d.bilmeyen = []; d.turNo++; d.disarida = {}; }

  function yeni(idler, rng) {
    var d = { asama: 'tur', tur: 1, turNo: 0, havuz: [], sira: [], bilen: [], bilmeyen: [], finalist: [], disarida: {}, yok: [], final: null, sampiyon: null };
    turAc(d, idler, rng); return d;
  }
  function simdiki(d) { return d.asama === 'final' ? finalSirasi(d.final) : d.sira.length ? d.sira[0] : null; }
  function bitti(d) { return d.asama !== 'final' && d.sira.length === 0; }

  function cevap(d, dogru, id) {
    if (d.asama === 'final') { id = finalSirasi(d.final); d.final.kayit[id].push(!!dogru); var k = finalKazanan(d.final); if (k !== null) { d.sampiyon = k; d.asama = 'bitti'; } return true; }
    if (id === undefined) id = d.sira[0];
    if (!cikar(d.sira, id)) return false;
    (dogru ? d.bilen : d.bilmeyen).push(id); return true;
  }
  /* Yalnızca o öğrencinin son cevabını siler; arada yapılan yoklama değişiklikleri kalır */
  function cevapSil(d, id) {
    if (d.final) { if (!d.final.kayit[id].length) return false; d.final.kayit[id].pop(); d.sampiyon = null; d.asama = 'final'; return true; }
    if (!cikar(d.bilen, id) && !cikar(d.bilmeyen, id)) return false;
    d.sira.unshift(id); return true;
  }

  /* Tur bitince sıradaki aşamayı belirler */
  function ilerle(d, rng) {
    var ikiKisi = d.turNo === 1 && d.havuz.length <= 2 && !d.bilen.length && !d.bilmeyen.length; /* sınıfta 2 kişi: doğrudan final */
    if (d.sira.length && !ikiKisi) return 'eksik';
    var b = d.bilen, n = d.bilmeyen, yer = 2 - d.finalist.length, hepsi = b.concat(n, d.sira);  /* sira: 2 kişiyle başlanınca kimseye sorulmadan finale geçilir */
    function finaleGec() {
      if (d.finalist.length === 2) { d.asama = 'final'; d.final = finalAc(d.finalist, rng); return 'final'; }
      if (d.finalist.length === 1) { d.sampiyon = d.finalist[0]; d.asama = 'bitti'; return 'sampiyon'; }
      d.asama = 'bitti'; return 'bos';
    }
    if (hepsi.length <= yer) { d.finalist = d.finalist.concat(hepsi); return finaleGec(); }
    if (b.length === 0) { turAc(d, n, rng); return 'tekrar'; }
    if (b.length > yer) { if (d.asama === 'tur') d.tur++; turAc(d, b, rng); return d.asama; }
    d.finalist = d.finalist.concat(b); yer = 2 - d.finalist.length;
    if (yer === 0) return finaleGec();
    if (n.length <= yer) { d.finalist = d.finalist.concat(n); return finaleGec(); }
    d.asama = 'bilet'; turAc(d, n, rng); return 'bilet';
  }

  function yokYaz(d, id) {
    if (d.yok.indexOf(id) < 0) d.yok.push(id);
    var nerede = null; ['sira', 'bilen', 'bilmeyen', 'finalist'].forEach(function (k) { var i = d[k].indexOf(id); if (i >= 0) { d[k].splice(i, 1); nerede = { k: k, i: i }; } });
    cikar(d.havuz, id);
    if (nerede) d.disarida[id] = nerede;
    if (d.asama === 'final' && nerede && nerede.k === 'finalist') { d.sampiyon = d.finalist[0]; d.asama = 'bitti'; }
  }
  /* Aynı turda yok yazıldıysa kaldığı yere döner; 1. turda geç gelen sıraya eklenir. */
  function donebilir(d, id) { return d.asama !== 'final' && d.asama !== 'bitti' && (!!d.disarida[id] || (d.asama === 'tur' && d.tur === 1)); }
  function geriGel(d, id) {
    if (!donebilir(d, id)) return false;
    var n = d.disarida[id] || { k: 'sira', i: d.sira.length }; delete d.disarida[id]; cikar(d.yok, id); d[n.k].splice(n.i, 0, id); if (n.k !== 'finalist') d.havuz.push(id); return true;
  }
  /* Bu turda soru sorulmadan yok yazılmış, hâlâ geri alınabilecek öğrenciler */
  function sorulmayan(d) { return d.yok.filter(function (id) { return donebilir(d, id) && (!d.disarida[id] || d.disarida[id].k === 'sira'); }); }

  function finalAc(ikili, rng) { var s = karistir(ikili, rng), k = {}; k[s[0]] = []; k[s[1]] = []; return { ikili: s, kayit: k }; }
  function finalSirasi(f) { return f.kayit[f.ikili[0]].length <= f.kayit[f.ikili[1]].length ? f.ikili[0] : f.ikili[1]; }
  function puan(f, id) { return f.kayit[id].filter(Boolean).length; }
  function altin(f) { return Math.min(f.kayit[f.ikili[0]].length, f.kayit[f.ikili[1]].length) >= FINAL_SORU; }
  function finalKazanan(f) {
    var a = f.ikili[0], b = f.ikili[1], pa = puan(f, a), pb = puan(f, b), na = f.kayit[a].length, nb = f.kayit[b].length;
    if (na <= FINAL_SORU && nb <= FINAL_SORU) { if (pa > pb + FINAL_SORU - nb) return a; if (pb > pa + FINAL_SORU - na) return b; return null; }
    return na === nb && pa !== pb ? (pa > pb ? a : b) : null;
  }
  function zorluk(d) { return d.asama === 'final' ? 3 : d.asama === 'bilet' ? Math.min(3, d.tur + 1) : Math.min(3, d.tur); }

  var T = { FINAL_SORU: FINAL_SORU, yeni: yeni, simdiki: simdiki, bitti: bitti, cevap: cevap, cevapSil: cevapSil, sorulmayan: sorulmayan, ilerle: ilerle, yokYaz: yokYaz, donebilir: donebilir, geriGel: geriGel, puan: puan, altin: altin, zorluk: zorluk, karistir: karistir };
  if (typeof module !== 'undefined') module.exports = T;
  return T;
})();
