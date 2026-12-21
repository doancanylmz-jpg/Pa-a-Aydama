# MKPaşa Turu

Bursa'nın Mustafakemalpaşa ilçesinde, gerçek yol ağı ve uydu görüntüsü üzerinde, 740d xDrive M Sport'tan esinlenen özgün low-poly lüks sedanla çok oyunculu tarayıcı turu.

## Yerelde çalıştırma (tek tık)

1. `Baslat.bat` dosyasına çift tıklayın. Bilgisayarda Python 3 kurulu olmalı (ek paket gerekmez).
2. Tarayıcı `http://localhost:8080` adresinde açılır. Adınızı ve oda adını yazıp **Kontağı çevir**'e basın.
3. Aynı oda adını yazan herkes aynı haritada sürer. Bağlantı adresine oda adını da ekleyebilirsiniz: `http://localhost:8080/?oda=arkadaslar`

**Aynı Wi-Fi'daki arkadaşlarınız** için: `ipconfig` komutuyla IPv4 adresinizi bulun (ör. `192.168.1.25`), arkadaşlarınız `http://192.168.1.25:8080` adresini açsın. Windows Güvenlik Duvarı sorarsa Python'a izin verin.

## Kontroller

| Tuş | İşlev |
|---|---|
| W / ↑ | Gaz |
| S / ↓ | Fren, durunca geri vites |
| A D / ← → | Direksiyon |
| Boşluk | El freni |
| C | Kamera: takip, uzak takip, sürücü koltuğu, kuşbakışı |
| R | En yakın yola geri dön |
| K | Renk değiştir |
| M | Motor sesini aç/kapat |
| Enter | Sohbet |
| H | Yardımı gizle/göster |

## Arkadaşlara bağlantı gönder (kurulumsuz)

`Paylas.bat` dosyasına çift tıklayın. Oyun sunucusunu başlatır ve Windows'ta hazır gelen `ssh` ile localhost.run üzerinden herkese açık bir `https://….lhr.life` adresi açar. Hesap ya da indirme gerekmez. Bu adresi oda adıyla birlikte gönderin, ör. `https://xxxx.lhr.life/?oda=sadiclarim`. Bilgisayar ve iki pencere açık kaldıkça çalışır. Adres her açılışta değişir.

## Kalıcı adres (bilgisayar kapalıyken de çalışır): GitHub + Render, adım adım

`yayin` klasörü yüklemeye hazırdır (15 dosya, 3,4 MB).

1. github.com'da ücretsiz hesap açın → sağ üstte **+ → New repository** → ad: `mkpasa-turu`, **Public** → *Create repository*.
2. Açılan sayfada **uploading an existing file** bağlantısına tıklayın; `yayin` klasörünün **içindekileri** (klasörün kendisini değil) sürükleyip bırakın → *Commit changes*.
3. render.com'da **GitHub ile giriş yapın** → **New + → Blueprint** → `mkpasa-turu` deposunu seçin → *Apply*. (`render.yaml` her şeyi ayarlar; kart bilgisi istenmez.)
4. Birkaç dakika sonra `https://mkpasa-turu-xxxx.onrender.com` adresi çıkar. Arkadaşlara `…onrender.com/?oda=sadiclarim` şeklinde gönderin.

Not: Ücretsiz planda sunucu 15 dakika kimse girmezse uyur; ilk açılış 30-60 saniye sürebilir, sonra normal çalışır.

## Telefonda oynamak

Aynı bağlantıyı telefondan açın; PC ve telefondaki oyuncular aynı odada birlikte sürer. Telefon kendiliğinden algılanır (zorlamak için adrese `?mobil=1` ekleyin).
- **Sol alt:** direksiyon. Mavi topu sağa-sola sürükleyin.
- **Sağ alt:** GAZ, FREN (durunca geri vites) ve EL FRENİ.
- **Sol üst:** kamera, yola dön, sohbet, ses ve tam ekran.
- Telefonu yan çevirmeniz önerilir. Telefonda gölgeler kapalıdır, görüntü çözünürlüğü ve yakın uydu ayrıntısı düşürülmüştür. Ses ilk dokunuşta açılır.

## İnternette barındırma

Sunucu yalnızca Python standart kütüphanesini kullanır ve `PORT` ortam değişkenine uyar; WebSocket aynı adreste `/ws` yolundadır.

**Render.com (ücretsiz):** Klasörü bir GitHub deposuna yükleyin. Render'da *New → Blueprint* seçip depoyu bağlayın; `render.yaml` dosyası her şeyi ayarlar. Çıkan `https://...onrender.com` adresini arkadaşlarınızla paylaşın. Ücretsiz planda sunucu bir süre boşta kalınca uyur, ilk açılış yaklaşık 30 saniye sürebilir.

**Docker kullanan herhangi bir servis (Fly.io, Railway, kendi VPS'iniz):** `Dockerfile` hazır. Örnek: `docker build -t mkpasa . && docker run -p 8080:8080 mkpasa`

**Hızlı geçici paylaşım:** Yerelde `Baslat.bat` çalışırken `cloudflared tunnel --url http://localhost:8080` komutu size herkese açık geçici bir `https://...trycloudflare.com` adresi verir.

## Veri kaynakları ve lisanslar

- Yollar, binalar, su, parklar: © OpenStreetMap katkıcıları, ODbL ([openstreetmap.org/copyright](https://www.openstreetmap.org/copyright)). `tools/build_data.py`, Overpass API çıktısını (`raw/osm.json`) `public/data/map.json` dosyasına dönüştürür.
- Uydu görüntüsü: Esri World Imagery (Esri, Maxar, Earthstar Geographics). Döşemeler oyun sırasında tarayıcıdan doğrudan Esri sunucusundan yüklenir; diske kopyalanmaz. Kullanım Esri'nin hizmet koşullarına tabidir ve atıf zorunludur (oyunda gösteriliyor). Herkese açık ya da ticari yayından önce Esri koşullarını kontrol edin.
- Yükseklik: AWS Terrain Tiles (Mapzen terrarium, açık veri), önceden işlenip `map.json` dosyasına gömülür.
- Three.js (MIT) `public/lib` klasöründedir.
- Araç modeli kodla üretilen özgün bir low-poly modeldir; marka logosu veya ticari 3D model içermez.

## Haritayı güncellemek ya da genişletmek

1. Overpass sorgusunu `raw/osm.json` olarak yeniden indirin (sınırlar `tools/build_data.py` içindeki `S, W, N, E` değerleridir).
2. `python tools/build_data.py` komutunu çalıştırın.

## Dosyalar

- `server.py`: statik dosya ve WebSocket sunucusu (odalar, saniyede 15 konum yayını, sohbet)
- `public/js/world.js`: arazi, uydu döşemeleri (yakında z18 ayrıntı), yollar, binalar, çarpışma, mini harita
- `public/js/car.js`: sedan modeli ve araç fiziği (tek iz modeli, xDrive tork dağılımı, 8 ileri otomatik şanzıman göstergesi)
- `public/js/main.js`: oyun döngüsü, kamera, gösterge, mini harita, diğer oyuncuların yumuşatılmış hareketi
- `public/js/net.js`, `public/js/sound.js`: ağ istemcisi ve sentezlenmiş motor sesi
