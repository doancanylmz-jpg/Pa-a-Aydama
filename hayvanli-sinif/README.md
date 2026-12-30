# Hayvanlar Soruyor!

Akıllı tahta için internetsiz çalışan 5. sınıf İngilizce sınıf yarışması. On beş hayvan sırayla gelir, rastgele seçilen öğrenciye Tema 1-2-3 konularından soru sorar. Bilen sonraki tura geçer, iki kişi kalınca final yapılır.

## Tahtada açma

1. Üretilen tek HTML dosyasını flash belleğe kopyala.
2. Tahtada dosyaya çift tıkla. Chrome, Edge veya Firefox ile açılır; internet ve kurulum gerekmez.
3. Sağ üstten **Tam ekran**'a dokun.

## Oyun kuralları

- Oyundan önce **Yoklama** ekranında gelmeyenlere dokunulur. Oyun sırasında da **Sınıfta yok, geç** düğmesi vardır; kazaya karşı ikinci bir dokunuşla onay ister.
- Her turda herkese tam bir soru sorulur; soru sayısı sınıftaki öğrenci sayısına göre kendiliğinden ayarlanır. Herkese sorulmadan tur kapanmaz. Yok yazılanlar tur kapanmadan bir kez daha gösterilir; gelen varsa adına dokunulur ve sorusunu alır.
- Kimse bilemezse tur tekrarlanır. Yalnız bir kişi bilirse finale çıkar, diğerleri son finalist yeri için yarışır.
- Finalde her finaliste 3 soru sorulur. Eşitlikte biri bilip diğeri bilemeyene kadar altın soru sorulur.
- **Cevabı geri al** yanlış dokunuşu düzeltir. Tarayıcı kapanırsa **Kaldığın yerden devam et** görünür.
- Klavye varsa: 1-4 veya A-D şık seçer, Enter devam eder.

## Kendi sınıfını ekleme

Gerçek öğrenci adları bu depoya **konmaz**; `veri/ogrenciler.js` ve `cikti/` git tarafından yok sayılır.

```sh
cp veri/ogrenciler.ornek.js veri/ogrenciler.js   # adları burada değiştir
python3 derle.py                                 # cikti/Hayvanlar-Soruyor.html
python3 derle.py --ornek                         # hayalî örnek sınıfla
```

Sorular `js/sorular.js` içindedir. Her satır: tema, zorluk (1-3), soru, şıklar (**ilk şık doğru cevaptır**, ekranda karıştırılır), kısa açıklama.

## Dosyalar

| Dosya | İş |
| --- | --- |
| `js/turnuva.js` | Tur, son bilet ve final kuralları |
| `js/sorular.js` | Soru bankası ve soru seçimi |
| `js/hayvan.js`, `js/davranis.js` | Hayvan çizimleri ve huyları |
| `js/ogrenci.js`, `js/sahne.js` | Öğrenciler, sınıf, tribün, kutlama |
| `js/ses.js` | Ses efektleri ve şampiyon şarkısı (tarayıcıda üretilir) |
| `js/oyun.js` | Oyun akışı ve arayüz |

Test: `node test/test.js`

Yazı tipi: Baloo 2, SIL Open Font License (`font/OFL.txt`).
