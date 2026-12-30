/* node test/test.js */
var assert = require('assert'), T = require('../js/turnuva.js'), Q = require('../js/sorular.js');
var S = Q.SORULAR, i;
/* --- Soru bankası --- */
var idler = {};
S.forEach(function (q) {
  assert(!idler[q.id], 'tekrarlı id ' + q.id); idler[q.id] = 1;
  assert(q.o.length >= 3 && q.o.length <= 4, q.q); assert.strictEqual(new Set(q.o).size, q.o.length, 'aynı seçenek: ' + q.q + ' ' + q.o);
  assert(q.n && q.tema >= 1 && q.tema <= 3 && q.zor >= 1 && q.zor <= 3, q.q);
});
var ayni = {}; S.forEach(function (q) { var k = q.q + JSON.stringify(q.v) + q.o[0]; assert(!ayni[k], 'aynı soru: ' + q.q); ayni[k] = 1; });
/* --- Saat okuma --- */
[[3, 0, "three o'clock"], [6, 10, 'ten past six'], [12, 15, 'quarter past twelve'], [4, 45, 'quarter to five'], [9, 30, 'half past nine'], [8, 0, "eight o'clock"], [12, 50, 'ten to one'], [11, 35, 'twenty-five to twelve']].forEach(function (a) { assert.strictEqual(S.saatYaz(a[0], a[1]), a[2]); });
[[56, 'fifty-six'], [70, 'seventy'], [89, 'eighty-nine'], [18, 'eighteen']].forEach(function (a) { assert.strictEqual(S.sayiYaz(a[0]), a[1]); });
/* --- Soru seçici: banka bitene kadar tekrar yok --- */
var kul = [], son = 0; for (i = 0; i < S.length; i++) { var q = Q.soruSec(1 + i % 3, kul, son); son = q.tema; } assert.strictEqual(new Set(kul).size, S.length);
Q.soruSec(1, kul, 0); assert.strictEqual(kul.length, 1);

/* --- Turnuva: rastgele binlerce oyun --- */
function oyna(n, p, pYok) {
  var ids = [], d, tur = 0, adim = 0, olay = {}; for (var k = 0; k < n; k++) ids.push(k + 1); d = T.yeni(ids);
  while (d.asama !== 'bitti') {
    assert(++adim < 100000, 'bitmedi');
    if (d.asama !== 'final' && T.bitti(d)) { var r = T.ilerle(d); olay[r] = (olay[r] || 0) + 1; assert(new Set(d.havuz).size === d.havuz.length); if (d.asama === 'final') { assert.strictEqual(d.finalist.length, 2); assert(d.finalist[0] !== d.finalist[1]); } tur++; continue; }
    var id = T.simdiki(d); assert(id !== null && d.yok.indexOf(id) < 0);
    if (Math.random() < pYok) { T.yokYaz(d, id); if (Math.random() < 0.3 && T.donebilir(d, id)) { T.geriGel(d, id); assert(d.yok.indexOf(id) < 0); } } else T.cevap(d, Math.random() < p);
  }
  return { d: d, tur: tur, adim: adim, olay: olay };
}
var top = {}, soru = [];
for (i = 0; i < 6000; i++) { var r = oyna(2 + i % 28, [0.15, 0.5, 0.7, 0.9][i % 4], i % 3 ? 0 : 0.05); if (i % 3) assert(r.d.sampiyon !== null); for (var k in r.olay) top[k] = (top[k] || 0) + r.olay[k]; }
['tur', 'tekrar', 'bilet', 'final', 'sampiyon'].forEach(function (k) { assert(top[k] > 0, 'hiç olmadı: ' + k); });
for (i = 0; i < 2000; i++) soru.push(oyna(26, 0.7, 0).adim); soru.sort(function (a, b) { return a - b; });

/* --- Belirli senaryolar --- */
var d = T.yeni([1, 2, 3, 4]); var bilen = T.simdiki(d); T.cevap(d, true); T.cevap(d, false); T.cevap(d, false); T.cevap(d, false);
assert.strictEqual(T.ilerle(d), 'bilet'); assert.deepStrictEqual(d.finalist, [bilen]); assert.strictEqual(d.sira.length, 3);
T.cevap(d, false); T.cevap(d, false); T.cevap(d, false); assert.strictEqual(T.ilerle(d), 'tekrar'); assert.strictEqual(d.asama, 'bilet');
T.cevap(d, true); T.cevap(d, false); T.cevap(d, false); assert.strictEqual(T.ilerle(d), 'final');
var f = d.final, a = f.ikili[0], b = f.ikili[1]; assert.strictEqual(T.simdiki(d), a); T.cevap(d, true); assert.strictEqual(T.simdiki(d), b); T.cevap(d, false); T.cevap(d, true); assert.strictEqual(d.asama, 'final'); T.cevap(d, false); assert.strictEqual(d.sampiyon, a);
d = T.yeni([1, 2]); T.cevap(d, true); T.cevap(d, true); assert.strictEqual(T.ilerle(d), 'final');
for (i = 0; i < 6; i++) T.cevap(d, true); assert(T.altin(d.final) && d.asama === 'final'); T.cevap(d, true); assert.strictEqual(d.asama, 'final'); T.cevap(d, false); assert.strictEqual(d.sampiyon, d.final.ikili[0]);

var say = {}; S.forEach(function (q) { var k = 'tema' + q.tema + ' zor' + q.zor; say[k] = (say[k] || 0) + 1; });
console.log('TAMAM —', S.length, 'soru', say); console.log('26 kişilik oyunda (%70 doğru) adım sayısı medyan/%90:', soru[1000], soru[1800]);

/* Sınıfta yalnızca 2 kişi varsa kimseye tur sorusu sorulmadan final başlar */
(function () {
  var d = T.yeni([7, 9]); assert.strictEqual(T.ilerle(d), 'final'); assert.strictEqual(d.asama, 'final');
  assert.deepStrictEqual(d.final.ikili.slice().sort(), [7, 9]); console.log('2 kişilik başlangıç: tamam');
})();
