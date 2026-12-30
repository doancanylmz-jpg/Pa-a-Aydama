#!/usr/bin/env python3
"""Tüm kaynakları tek, internetsiz çalışan HTML dosyasında birleştirir.

  python3 derle.py            -> veri/ogrenciler.js varsa onu, yoksa örnek listeyi kullanır
  python3 derle.py --ornek    -> örnek listeyle derler
Çıktı: cikti/Hayvanlar-Soruyor.html
"""
import base64, os, sys

KOK = os.path.dirname(os.path.abspath(__file__))
JS = ['cizim', 'ogrenci', 'hayvan', 'ses', 'davranis', 'sorular', 'turnuva', 'sahne', 'oyun']


def oku(*p):
    with open(os.path.join(KOK, *p), encoding='utf-8') as f:
        return f.read()


def yazi_tipi(ad, aralik):
    with open(os.path.join(KOK, 'font', ad), 'rb') as f:
        b = base64.b64encode(f.read()).decode()
    return ('@font-face{font-family:"Baloo 2";font-weight:400 800;src:url(data:font/woff2;base64,%s) format("woff2");unicode-range:%s}' % (b, aralik))


def main():
    gercek = os.path.join(KOK, 'veri', 'ogrenciler.js')
    ornek = '--ornek' in sys.argv or not os.path.exists(gercek)
    liste = oku('veri', 'ogrenciler.ornek.js' if ornek else 'ogrenciler.js')
    font = '/* Baloo 2, SIL Open Font License 1.1 */' + yazi_tipi('baloo-2-latin-wght-normal.woff2', 'U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+2190-2193,U+2212') \
        + yazi_tipi('baloo-2-latin-ext-wght-normal.woff2', 'U+0100-0130,U+0132-0151,U+0154-017F')
    html = oku('sablon.html').replace('/*__STIL__*/', oku('stil.css').replace('/*__FONT__*/', font))
    html = html.replace('/*__KOD__*/', '\n'.join([liste] + [oku('js', j + '.js') for j in JS]))
    os.makedirs(os.path.join(KOK, 'cikti'), exist_ok=True)
    yol = os.path.join(KOK, 'cikti', 'Hayvanlar-Soruyor-ornek.html' if ornek else 'Hayvanlar-Soruyor.html')
    with open(yol, 'w', encoding='utf-8') as f:
        f.write(html)
    print(yol, '%d KB' % (len(html.encode()) // 1024))


main()
