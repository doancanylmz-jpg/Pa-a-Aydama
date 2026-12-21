"""OSM + yükseklik verisini oyunun kullandığı kompakt JSON'a dönüştürür.

Kullanım:  python tools/build_data.py
Girdi:     raw/osm.json  (Overpass API çıktısı)
Çıktı:     public/data/map.json
Yükseklik: AWS Terrain Tiles (terrarium, açık veri) indirilip önbelleğe alınır.
"""
import base64, json, math, os, struct, urllib.request, zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "raw")
OUT = os.path.join(ROOT, "public", "data", "map.json")

LAT0, LON0 = 40.035, 28.413           # ilçe merkezi (yaklaşık Cumhuriyet Meydanı çevresi)
S, W, N, E = 40.013, 28.384, 40.057, 28.442
MLAT = 111320.0
MLON = 111320.0 * math.cos(math.radians(LAT0))


def proj(lat, lon):
    # x = doğu (m), z = -kuzey (m)   (three.js: kuzey = -z)
    return round((lon - LON0) * MLON, 1), round(-(lat - LAT0) * MLAT, 1)


# ---------------------------------------------------------------- PNG çözücü
def png_decode(data):
    assert data[:8] == b"\x89PNG\r\n\x1a\n"
    pos, idat, w, h, ct = 8, b"", 0, 0, 0
    while pos < len(data):
        ln, = struct.unpack(">I", data[pos:pos + 4]); typ = data[pos + 4:pos + 8]
        chunk = data[pos + 8:pos + 8 + ln]; pos += 12 + ln
        if typ == b"IHDR":
            w, h, bd, ct = struct.unpack(">IIBB", chunk[:10])
            assert bd == 8
        elif typ == b"IDAT":
            idat += chunk
        elif typ == b"IEND":
            break
    bpp = {2: 3, 6: 4}[ct]
    raw = zlib.decompress(idat)
    stride = w * bpp
    out = bytearray(h * stride)
    prev = bytearray(stride)
    i = 0
    for y in range(h):
        f = raw[i]; i += 1
        line = bytearray(raw[i:i + stride]); i += stride
        for x in range(stride):
            a = line[x - bpp] if x >= bpp else 0
            b = prev[x]
            c = prev[x - bpp] if x >= bpp else 0
            if f == 1: line[x] = (line[x] + a) & 255
            elif f == 2: line[x] = (line[x] + b) & 255
            elif f == 3: line[x] = (line[x] + ((a + b) >> 1)) & 255
            elif f == 4:
                p = a + b - c; pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                pr = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
                line[x] = (line[x] + pr) & 255
        out[y * stride:(y + 1) * stride] = line
        prev = line
    return w, h, bpp, out


def tile_xy(lat, lon, z):
    n = 2 ** z
    x = (lon + 180) / 360 * n
    y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    return x, y


def build_elevation(step=25):
    z = 13
    cache = os.path.join(RAW, "terrain"); os.makedirs(cache, exist_ok=True)
    tiles = {}

    def tile(tx, ty):
        k = (tx, ty)
        if k not in tiles:
            fn = os.path.join(cache, f"{z}_{tx}_{ty}.png")
            if not os.path.exists(fn):
                url = f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{tx}/{ty}.png"
                req = urllib.request.Request(url, headers={"User-Agent": "MKPTuru/1.0"})
                open(fn, "wb").write(urllib.request.urlopen(req, timeout=60).read())
            tiles[k] = png_decode(open(fn, "rb").read())
        return tiles[k]

    def elev(lat, lon):
        fx, fy = tile_xy(lat, lon, z)
        tx, ty = int(fx), int(fy)
        w, h, bpp, px = tile(tx, ty)
        x = min(w - 1, int((fx - tx) * w)); y = min(h - 1, int((fy - ty) * h))
        o = (y * w + x) * bpp
        r, g, b = px[o], px[o + 1], px[o + 2]
        return r * 256 + g + b / 256 - 32768

    # Yükseklik ızgarası: çekirdek z14 döşemeleri + çevresinde 1 döşemelik halka
    tx0, ty0 = [int(v) for v in tile_xy(N, W, 14)]
    tx1, ty1 = [int(v) for v in tile_xy(S, E, 14)]
    def t2ll(tx, ty, zz=14):
        n = 2 ** zz
        return math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * ty / n)))), tx / n * 360 - 180
    nlat, wlon = t2ll(tx0 - 1, ty0 - 1)
    slat, elon = t2ll(tx1 + 2, ty1 + 2)
    x0, z0 = proj(nlat, wlon)
    x1, z1 = proj(slat, elon)
    nx = int((x1 - x0) / step) + 1
    nz = int((z1 - z0) / step) + 1
    vals = []
    for j in range(nz):
        zz = z0 + j * step
        lat = LAT0 - zz / MLAT
        for i in range(nx):
            xx = x0 + i * step
            lon = LON0 + xx / MLON
            vals.append(elev(lat, lon))
    sm = vals[:]
    for j in range(1, nz - 1):
        for i in range(1, nx - 1):
            s_ = 0
            for dj in (-1, 0, 1):
                for di in (-1, 0, 1):
                    s_ += vals[(j + dj) * nx + i + di]
            sm[j * nx + i] = s_ / 9
    base = min(sm)
    arr = struct.pack("<%dH" % len(sm), *[max(0, min(65535, int(round((v - base) * 10)))) for v in sm])
    return {"x0": x0, "z0": z0, "step": step, "nx": nx, "nz": nz, "base": round(base, 1),
            "core14": [tx0, tx1, ty0, ty1], "h16": base64.b64encode(arr).decode()}


# ---------------------------------------------------------------- OSM
ROAD_W = {"motorway": 14, "trunk": 12, "primary": 11, "secondary": 10, "tertiary": 8.5,
          "primary_link": 7, "secondary_link": 7, "tertiary_link": 6.5, "unclassified": 6.5,
          "residential": 6.5, "living_street": 5.5, "service": 4.5, "track": 3.5,
          "pedestrian": 5, "footway": 2, "path": 1.6, "cycleway": 2, "steps": 2}


def main():
    d = json.load(open(os.path.join(RAW, "osm.json"), encoding="utf8"))
    nodes = {e["id"]: (e["lat"], e["lon"]) for e in d["elements"] if e["type"] == "node"}
    roads, buildings, water, waterways, areas, labels = [], [], [], [], [], []

    def pts(way):
        out = []
        for nid in way["nodes"]:
            if nid in nodes:
                x, z = proj(*nodes[nid]); out += [x, z]
        return out

    for e in d["elements"]:
        t = e.get("tags", {})
        if e["type"] == "node":
            name = t.get("name")
            if name and ("place" in t or "amenity" in t):
                x, z = proj(e["lat"], e["lon"])
                labels.append({"n": name, "x": x, "z": z, "k": t.get("place") or t.get("amenity")})
            continue
        if e["type"] != "way":
            continue
        p = pts(e)
        if len(p) < 4:
            continue
        if "highway" in t:
            hw = t["highway"]
            if hw not in ROAD_W:
                continue
            w = ROAD_W[hw]
            try:
                if "lanes" in t and hw not in ("footway", "path"):
                    w = max(w, float(t["lanes"]) * 3.3)
            except ValueError:
                pass
            r = {"t": hw, "w": w, "p": p}
            if t.get("name"): r["n"] = t["name"]
            if t.get("oneway") == "yes": r["o"] = 1
            if t.get("bridge") == "yes": r["b"] = 1
            roads.append(r)
        elif "building" in t:
            h = None
            try:
                if "height" in t: h = float(t["height"].split()[0])
                elif "building:levels" in t: h = float(t["building:levels"]) * 3.1 + 1
            except ValueError:
                pass
            b = {"p": p}
            if h: b["h"] = round(h, 1)
            bt = t["building"]
            if bt not in ("yes",): b["k"] = bt
            if t.get("name"): b["n"] = t["name"]
            buildings.append(b)
        elif t.get("natural") == "water" or t.get("waterway") == "riverbank":
            water.append({"p": p})
        elif "waterway" in t:
            waterways.append({"t": t["waterway"], "w": 18 if t["waterway"] == "river" else 3, "p": p})
        elif t.get("leisure") in ("park", "playground", "pitch", "stadium", "garden") or \
                t.get("landuse") in ("grass", "cemetery", "recreation_ground"):
            areas.append({"k": t.get("leisure") or t.get("landuse"), "p": p, "n": t.get("name", "")})

    print("elevation...")
    elev = build_elevation()
    print("elev grid", elev["nx"], elev["nz"], "base", elev["base"], "core14", elev["core14"])
    x0, z0 = proj(N, W); x1, z1 = proj(S, E)
    out = {"center": [LAT0, LON0], "mlat": MLAT, "mlon": MLON,
           "bounds": [x0, z0, x1, z1], "latlon": [S, W, N, E],
           "roads": roads, "buildings": buildings, "water": water, "waterways": waterways,
           "areas": areas, "labels": labels, "elev": elev}
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump(out, open(OUT, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    print("roads", len(roads), "buildings", len(buildings), "water", len(water),
          "waterways", len(waterways), "areas", len(areas), "labels", len(labels))
    print("size", os.path.getsize(OUT))


if __name__ == "__main__":
    main()
