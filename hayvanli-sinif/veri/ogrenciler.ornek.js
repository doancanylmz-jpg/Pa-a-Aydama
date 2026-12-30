/* ÖRNEK SINIF LİSTESİ (uydurma isimler). Gerçek liste için bu dosyayı veri/ogrenciler.js adıyla kopyalayıp düzenleyin;
   o dosya .gitignore'dadır, repoya gönderilmez.
   model: kisa, tras, dalgali, percem, yana, diken, kabarik, uzunDuz, uzunKivir, ikiKuyruk, yanKuyruk, toplu, topluDaginik, orgu, kisaKuyruk, kut
   sus: [['bant'|'toka'|'cicek'|'fiyonk'|'kupe'|'sapka', renk]]   isteğe bağlı: gozluk, mont */
var SINIF_ADI = '5. Sınıf';
var OGRENCILER = (function () {
  var M = ['kisa', 'uzunDuz', 'dalgali', 'ikiKuyruk', 'percem', 'uzunKivir', 'diken', 'yanKuyruk', 'yana', 'orgu', 'tras', 'kisaKuyruk'], S = ['#3a2620', '#231a1e', '#4b3024', '#8a5d3b'], U = [['#d9b483', '#5a3530'], ['#4aa8e0', '#26527d'], ['#f7bf2a', '#2e2a33']], a = [];
  for (var i = 1; i <= 24; i++) a.push({ no: i, ad: 'Öğrenci', soyad: 'No ' + i, model: M[i % M.length], sac: S[i % S.length], ten: ['#f3c9a5', '#e3aa7e', '#c98d63'][i % 3], ust: U[i % 3][0], yaka: U[i % 3][1] });
  return a;
})();
