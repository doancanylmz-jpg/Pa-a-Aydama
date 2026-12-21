// Dünya: arazi (yükseklik), uydu zemin döşemeleri, OSM yolları, binalar, su.
import * as THREE from 'three';

const SAT_URL = (z, x, y) =>
  `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;

export class World {
  constructor(scene, data, opts = {}) {
    this.scene = scene;
    this.mobile = !!opts.mobile;
    // telefonda: yakın ayrıntı yarıçapı ve örgü sıklığı düşük
    this.detailR = this.mobile ? 380 : 650;
    this.detailDropR = this.mobile ? 700 : 1200;
    this.d = data;
    const [lat0, lon0] = data.center;
    this.lat0 = lat0; this.lon0 = lon0; this.mlat = data.mlat; this.mlon = data.mlon;
    this._initElevation();
    this.roadSegs = [];          // sokak adı ve yola dönüş için
    this.grid = new Map();       // bina çarpışma ızgarası
    this.cell = 40;
    this._hiLoading = 0;
  }

  // ---------------------------------------------------------------- koordinatlar
  proj(lat, lon) { return [(lon - this.lon0) * this.mlon, -(lat - this.lat0) * this.mlat]; }
  tileLL(z, x, y) {
    const n = 2 ** z;
    return [Math.atan(Math.sinh(Math.PI * (1 - 2 * y / n))) * 180 / Math.PI, x / n * 360 - 180];
  }
  tileRect(z, x, y) {   // [x0, z0, x1, z1]  (kuzeybatı, güneydoğu)
    const [la0, lo0] = this.tileLL(z, x, y), [la1, lo1] = this.tileLL(z, x + 1, y + 1);
    const a = this.proj(la0, lo0), b = this.proj(la1, lo1);
    return [a[0], a[1], b[0], b[1]];
  }

  // ---------------------------------------------------------------- yükseklik
  _initElevation() {
    const e = this.d.elev;
    const bin = atob(e.h16);
    const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const u16 = new Uint16Array(u8.buffer);
    this.H = new Float32Array(u16.length);
    for (let i = 0; i < u16.length; i++) this.H[i] = u16[i] / 10;
    this.ex0 = e.x0; this.ez0 = e.z0; this.es = e.step; this.enx = e.nx; this.enz = e.nz;
    const [tx0, tx1, ty0, ty1] = e.core14;
    const a = this.tileRect(14, tx0, ty0), b = this.tileRect(14, tx1, ty1);
    this.core = [a[0], a[1], b[2], b[3]];
    this.core14 = e.core14;
  }
  heightAt(x, z) {
    let fx = (x - this.ex0) / this.es, fz = (z - this.ez0) / this.es;
    fx = Math.max(0, Math.min(this.enx - 1.001, fx));
    fz = Math.max(0, Math.min(this.enz - 1.001, fz));
    const i = fx | 0, j = fz | 0, tx = fx - i, tz = fz - j, n = this.enx, H = this.H;
    const h00 = H[j * n + i], h10 = H[j * n + i + 1], h01 = H[(j + 1) * n + i], h11 = H[(j + 1) * n + i + 1];
    return (h00 * (1 - tx) + h10 * tx) * (1 - tz) + (h01 * (1 - tx) + h11 * tx) * tz;
  }

  // ---------------------------------------------------------------- inşa
  async build(progress = () => {}) {
    progress('Uydu zemini hazırlanıyor…');
    this._buildGround();
    await tick();
    progress('Yollar çiziliyor…');
    this._buildRoads();
    await tick();
    progress('Binalar yükseltiliyor…');
    this._buildBuildings();
    await tick();
    this._buildWater();
    this._buildTrees();
    this._buildMinimapBase();
    progress('Hazır');
  }

  _groundChunk(z, x, y, seg, mat) {
    const [x0, z0, x1, z1] = this.tileRect(z, x, y);
    const g = new THREE.PlaneGeometry(1, 1, seg, seg);
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i), v = uv.getY(i);
      const px = x0 + (x1 - x0) * u, pz = z0 + (z1 - z0) * (1 - v);
      pos.setXYZ(i, px, this.heightAt(px, pz), pz);
    }
    g.computeVertexNormals();
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    m.userData = { z, x, y, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, size: Math.abs(x1 - x0) };
    this.scene.add(m);
    return m;
  }

  _buildGround() {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    this.loader = loader;
    const [tx0, tx1, ty0, ty1] = this.core14;
    const fallback = new THREE.Color(0x7d8a5a);
    this.chunks = [];
    // çekirdek: z16 (≈1,8 m/piksel), yakına gelince z18'e yükseltilir
    for (let X = tx0 * 4; X < (tx1 + 1) * 4; X++) {
      for (let Y = ty0 * 4; Y < (ty1 + 1) * 4; Y++) {
        const mat = new THREE.MeshLambertMaterial({ color: fallback });
        const m = this._groundChunk(16, X, Y, this.mobile ? 16 : 32, mat);
        m.userData.level = 0;
        this.chunks.push(m);
        this._loadTex(SAT_URL(16, X, Y), mat);
      }
    }
    // çevre halkası: z14
    for (let X = tx0 - 1; X <= tx1 + 1; X++) {
      for (let Y = ty0 - 1; Y <= ty1 + 1; Y++) {
        if (X >= tx0 && X <= tx1 && Y >= ty0 && Y <= ty1) continue;
        const mat = new THREE.MeshLambertMaterial({ color: fallback });
        this._groundChunk(14, X, Y, this.mobile ? 24 : 48, mat);
        this._loadTex(SAT_URL(14, X, Y), mat);
      }
    }
    // ufka kadar uzanan düzlem
    const far = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000).rotateX(-Math.PI / 2),
      new THREE.MeshLambertMaterial({ color: 0x6f7c55 }));
    far.position.y = -2;
    this.scene.add(far);
  }

  _loadTex(url, mat, onload) {
    this.loader.load(url, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      mat.map = t; mat.color.set(0xffffff); mat.needsUpdate = true;
      onload && onload();
    }, undefined, () => {});
  }

  // Oyuncunun yakınındaki döşemeleri z18 (≈0,45 m/piksel) çözünürlüğe yükselt
  updateDetail(px, pz) {
    if (!this.chunks) return;
    const now = performance.now();
    if (this._lastDetail && now - this._lastDetail < 500) return;
    this._lastDetail = now;
    for (const m of this.chunks) {
      const u = m.userData, d = Math.hypot(u.cx - px, u.cz - pz);
      if (d < this.detailR && u.level === 0 && !u.loading && this._hiLoading < (this.mobile ? 2 : 4)) {
        this._hiLoading++;
        u.loading = true;
        this._loadHi(m);
      } else if (d > this.detailDropR && u.level === 1) {
        // belleği koru: uzaklaşınca düşük çözünürlüğe dön
        const old = m.material.map;
        m.material.map = m.userData.lowTex; m.material.needsUpdate = true;
        old && old.dispose();
        u.level = 0;
      }
    }
  }
  _loadHi(m) {
    const { x, y } = m.userData;
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024;
    const cx = cv.getContext('2d');
    let left = 16, failed = false;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const img = new Image(); img.crossOrigin = 'anonymous';
      img.onload = () => { cx.drawImage(img, i * 256, j * 256); done(); };
      img.onerror = () => { failed = true; done(); };
      img.src = SAT_URL(18, x * 4 + i, y * 4 + j);
    }
    const done = () => {
      if (--left) return;
      m.userData.loading = false;
      this._hiLoading--;
      if (failed) return;
      const t = new THREE.CanvasTexture(cv);
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      if (!m.userData.lowTex) m.userData.lowTex = m.material.map;
      m.material.map = t; m.material.color.set(0xffffff); m.material.needsUpdate = true;
      m.userData.level = 1;
    };
  }

  // ---------------------------------------------------------------- yollar
  _buildRoads() {
    const major = new Set(['primary', 'secondary', 'tertiary', 'trunk', 'motorway', 'primary_link', 'secondary_link', 'tertiary_link']);
    const groups = { major: new GeoBuf(), minor: new GeoBuf(), path: new GeoBuf(), edge: new GeoBuf() };
    const lift = { major: 0.32, minor: 0.26, path: 0.2, edge: 0.22 };
    for (const r of this.d.roads) {
      const kind = major.has(r.t) ? 'major' : (['footway', 'path', 'cycleway', 'steps', 'track', 'pedestrian'].includes(r.t) ? 'path' : 'minor');
      const pts = densify(r.p, 6);
      if (pts.length < 4) continue;
      this._ribbon(groups[kind], pts, r.w, lift[kind], true);
      if (kind !== 'path') this._ribbon(groups.edge, pts, r.w + 1.6, lift.edge, false);
      // sokak adı ve yola dönüş için segmentler
      for (let i = 0; i + 3 < r.p.length; i += 2) {
        this.roadSegs.push({ ax: r.p[i], az: r.p[i + 1], bx: r.p[i + 2], bz: r.p[i + 3], n: r.n || '', t: r.t, k: kind });
      }
    }
    const tex = roadTexture(true), tex2 = roadTexture(false);
    const mats = {
      major: new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
      minor: new THREE.MeshLambertMaterial({ map: tex2, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
      path: new THREE.MeshLambertMaterial({ color: 0xb9ab95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 , side: THREE.DoubleSide }),
      edge: new THREE.MeshLambertMaterial({ color: 0x9c9a93, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    };
    for (const k in groups) {
      const m = new THREE.Mesh(groups[k].geometry(), mats[k]);
      m.receiveShadow = true;
      this.scene.add(m);
    }
    // yol segment ızgarası (hızlı en yakın yol araması)
    this.segGrid = new Map();
    this.roadSegs.forEach((s, i) => {
      const c0x = Math.floor(Math.min(s.ax, s.bx) / 60), c1x = Math.floor(Math.max(s.ax, s.bx) / 60);
      const c0z = Math.floor(Math.min(s.az, s.bz) / 60), c1z = Math.floor(Math.max(s.az, s.bz) / 60);
      for (let x = c0x; x <= c1x; x++) for (let z = c0z; z <= c1z; z++) {
        const key = x + ',' + z;
        if (!this.segGrid.has(key)) this.segGrid.set(key, []);
        this.segGrid.get(key).push(i);
      }
    });
  }

  _ribbon(buf, p, w, lift, withUV) {
    const n = p.length / 2, hw = w / 2;
    let dist = 0;
    const base = buf.count;
    for (let i = 0; i < n; i++) {
      const x = p[i * 2], z = p[i * 2 + 1];
      const pi = Math.max(0, i - 1), ni = Math.min(n - 1, i + 1);
      let dx = p[ni * 2] - p[pi * 2], dz = p[ni * 2 + 1] - p[pi * 2 + 1];
      const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      const nx = -dz, nz = dx;
      if (i > 0) dist += Math.hypot(x - p[i * 2 - 2], z - p[i * 2 - 1]);
      const lx = x + nx * hw, lz = z + nz * hw, rx = x - nx * hw, rz = z - nz * hw;
      buf.v(lx, this.heightAt(lx, lz) + lift, lz, withUV ? 0 : 0, dist / 8);
      buf.v(rx, this.heightAt(rx, rz) + lift, rz, withUV ? 1 : 1, dist / 8);
    }
    for (let i = 0; i < n - 1; i++) {
      const a = base + i * 2;
      buf.tri(a, a + 1, a + 2); buf.tri(a + 1, a + 3, a + 2);
    }
  }

  nearestRoad(x, z, maxD = 60) {
    const cx = Math.floor(x / 60), cz = Math.floor(z / 60);
    let best = null, bd = maxD * maxD;
    const seen = new Set();
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const arr = this.segGrid.get((cx + i) + ',' + (cz + j));
      if (!arr) continue;
      for (const k of arr) {
        if (seen.has(k)) continue; seen.add(k);
        const s = this.roadSegs[k];
        const vx = s.bx - s.ax, vz = s.bz - s.az, L = vx * vx + vz * vz || 1;
        let t = ((x - s.ax) * vx + (z - s.az) * vz) / L; t = Math.max(0, Math.min(1, t));
        const px = s.ax + vx * t, pz = s.az + vz * t, d = (px - x) ** 2 + (pz - z) ** 2;
        if (d < bd) { bd = d; best = { seg: s, x: px, z: pz, d: Math.sqrt(d), heading: Math.atan2(vx, -vz) }; }
      }
    }
    return best;
  }

  randomSpawn() {
    const good = this.roadSegs.filter(s => (s.t === 'tertiary' || s.t === 'secondary' || s.t === 'primary') &&
      Math.hypot(s.ax, s.az) < 700);
    const pool = good.length ? good : this.roadSegs;
    const s = pool[(Math.random() * pool.length) | 0];
    const t = Math.random();
    return { x: s.ax + (s.bx - s.ax) * t, z: s.az + (s.bz - s.az) * t, heading: Math.atan2(s.bx - s.ax, -(s.bz - s.az)) };
  }

  // ---------------------------------------------------------------- binalar
  _buildBuildings() {
    const walls = new GeoBuf(true), roofs = new GeoBuf(true);
    const wallCols = [0xefe6d8, 0xe9dcc6, 0xf3efe6, 0xdcd2c0, 0xe8d5bf, 0xd9c8b4, 0xf1e3d3, 0xcfd6d9, 0xe6cfc0, 0xd4c3a3];
    const tmp = new THREE.Color();
    for (let bi = 0; bi < this.d.buildings.length; bi++) {
      const b = this.d.buildings[bi];
      let p = b.p.slice();
      if (p[0] === p[p.length - 2] && p[1] === p[p.length - 1]) p = p.slice(0, -2);
      const n = p.length / 2;
      if (n < 3) continue;
      // saat yönü kontrolü (alan işareti)
      let area = 0;
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; area += p[i * 2] * p[j * 2 + 1] - p[j * 2] * p[i * 2 + 1]; }
      if (area < 0) { const q = []; for (let i = n - 1; i >= 0; i--) q.push(p[i * 2], p[i * 2 + 1]); p = q; area = -area; }
      area /= 2;
      const rnd = hash(bi);
      let h = b.h;
      if (!h) {
        if (area < 45) h = 3 + rnd * 1.5;
        else if (area < 120) h = 3.6 + Math.floor(rnd * 3) * 3.1;
        else if (area < 450) h = 7 + Math.floor(rnd * 4) * 3.1;
        else h = 6 + rnd * 6;
        if (b.k === 'mosque') h = 12;
        if (b.k === 'industrial' || b.k === 'warehouse') h = 7;
      }
      let minY = Infinity;
      for (let i = 0; i < n; i++) minY = Math.min(minY, this.heightAt(p[i * 2], p[i * 2 + 1]));
      const y0 = minY - 0.8, y1 = minY + h;
      tmp.setHex(wallCols[(rnd * 997 | 0) % wallCols.length]);
      const wc = [tmp.r, tmp.g, tmp.b];
      let per = 0;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const ax = p[i * 2], az = p[i * 2 + 1], bx = p[j * 2], bz = p[j * 2 + 1];
        const L = Math.hypot(bx - ax, bz - az);
        const u0 = per / 3.2, u1 = (per + L) / 3.2; per += L;
        const v1 = (h + 0.8) / 3.1;
        const s = walls.count;
        // dış yüz normali için sıralama: CCW (y yukarı, z güney) -> dışa bakan
        walls.v(ax, y0, az, u0, 0, wc); walls.v(bx, y0, bz, u1, 0, wc);
        walls.v(bx, y1, bz, u1, v1, wc); walls.v(ax, y1, az, u0, v1, wc);
        walls.tri(s, s + 2, s + 1); walls.tri(s, s + 3, s + 2);
      }
      // çatı
      const contour = [];
      for (let i = 0; i < n; i++) contour.push(new THREE.Vector2(p[i * 2], p[i * 2 + 1]));
      let tris;
      try { tris = THREE.ShapeUtils.triangulateShape(contour, []); } catch (e) { tris = []; }
      const roofCol = (area < 140 && rnd > 0.35) ? [0.62, 0.30, 0.22] : [0.55, 0.55, 0.55 + rnd * 0.05];
      if (b.k === 'mosque') { roofCol[0] = 0.55; roofCol[1] = 0.6; roofCol[2] = 0.62; }
      const s = roofs.count;
      for (let i = 0; i < n; i++) roofs.v(p[i * 2], y1, p[i * 2 + 1], 0, 0, roofCol);
      for (const t of tris) roofs.tri(s + t[0], s + t[2], s + t[1]);
      // çarpışma için kaydet
      const poly = { p, minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity };
      for (let i = 0; i < n; i++) {
        poly.minX = Math.min(poly.minX, p[i * 2]); poly.maxX = Math.max(poly.maxX, p[i * 2]);
        poly.minZ = Math.min(poly.minZ, p[i * 2 + 1]); poly.maxZ = Math.max(poly.maxZ, p[i * 2 + 1]);
      }
      for (let x = Math.floor(poly.minX / this.cell); x <= Math.floor(poly.maxX / this.cell); x++)
        for (let z = Math.floor(poly.minZ / this.cell); z <= Math.floor(poly.maxZ / this.cell); z++) {
          const key = x + ',' + z;
          if (!this.grid.has(key)) this.grid.set(key, []);
          this.grid.get(key).push(poly);
        }
    }
    const wallMat = new THREE.MeshLambertMaterial({ map: facadeTexture(), vertexColors: true, side: THREE.DoubleSide });
    const roofMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const wm = new THREE.Mesh(walls.geometry(), wallMat);
    const rm = new THREE.Mesh(roofs.geometry(), roofMat);
    wm.castShadow = false; wm.receiveShadow = true; rm.receiveShadow = true;
    this.scene.add(wm, rm);
  }

  // Aracı uzunlamasına dizili dairelerle temsil eder; her daireyi bina kenarlarından
  // sırayla dışarı iter (itmeler birbirini sıfırlayamaz). Toplam düzeltmeyi ve
  // ortalama temas normalini döndürür: {dx, dz, nx, nz} ya da null.
  collideCar(x, z, h, offsets, radius) {
    const fx = Math.sin(h), fz = -Math.cos(h);
    let cx = x, cz = z, nX = 0, nZ = 0, hit = false;
    for (let iter = 0; iter < 3; iter++) {
      let moved = false;
      for (const off of offsets) {
        const px = cx + fx * off, pz = cz + fz * off;
        const c = this._circlePush(px, pz, radius);
        if (!c) continue;
        cx += c[0]; cz += c[1];
        const l = Math.hypot(c[0], c[1]);
        if (l > 1e-6) { nX += c[0] / l; nZ += c[1] / l; }
        hit = moved = true;
      }
      if (!moved) break;
    }
    if (!hit) return null;
    const nl = Math.hypot(nX, nZ);
    return { dx: cx - x, dz: cz - z, nx: nl > 1e-6 ? nX / nl : 0, nz: nl > 1e-6 ? nZ / nl : 0 };
  }

  _circlePush(x, z, r) {
    const cs = this.cell;
    let best = null, bestPen = 0;
    const i0 = Math.floor((x - r) / cs), i1 = Math.floor((x + r) / cs);
    const j0 = Math.floor((z - r) / cs), j1 = Math.floor((z + r) / cs);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const arr = this.grid.get(i + ',' + j);
      if (!arr) continue;
      for (const poly of arr) {
        if (x + r < poly.minX || x - r > poly.maxX || z + r < poly.minZ || z - r > poly.maxZ) continue;
        const p = poly.p, n = p.length / 2;
        let bd = Infinity, qx = 0, qz = 0;
        for (let a = 0; a < n; a++) {
          const b = (a + 1) % n;
          const ax = p[a * 2], az = p[a * 2 + 1], vx = p[b * 2] - ax, vz = p[b * 2 + 1] - az;
          const L = vx * vx + vz * vz || 1;
          let t = ((x - ax) * vx + (z - az) * vz) / L; t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = ax + vx * t, ez = az + vz * t, d = (ex - x) ** 2 + (ez - z) ** 2;
          if (d < bd) { bd = d; qx = ex; qz = ez; }
        }
        const d = Math.sqrt(bd);
        const inside = pointInPoly(x, z, p);
        if (!inside && d >= r) continue;
        let dirx, dirz, pen;
        if (d > 1e-6) {
          dirx = (inside ? qx - x : x - qx) / d; dirz = (inside ? qz - z : z - qz) / d;
          pen = inside ? d + r : r - d;
        } else {   // tam kenar üstünde: poligon merkezinden dışarı
          dirx = x - (poly.minX + poly.maxX) / 2; dirz = z - (poly.minZ + poly.maxZ) / 2;
          const l = Math.hypot(dirx, dirz) || 1; dirx /= l; dirz /= l; pen = r;
        }
        if (pen > bestPen) { bestPen = pen; best = [dirx * (pen + 0.01), dirz * (pen + 0.01)]; }
      }
    }
    return best;
  }

  // (eski) nokta tabanlı itme — artık kullanılmıyor
  collide(points) {
    let px = 0, pz = 0, hit = false;
    for (const [x, z] of points) {
      const arr = this.grid.get(Math.floor(x / this.cell) + ',' + Math.floor(z / this.cell));
      if (!arr) continue;
      for (const poly of arr) {
        if (x < poly.minX || x > poly.maxX || z < poly.minZ || z > poly.maxZ) continue;
        if (!pointInPoly(x, z, poly.p)) continue;
        // en yakın kenara doğru dışarı it
        const p = poly.p, n = p.length / 2;
        let bd = Infinity, bx = 0, bz = 0;
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n;
          const ax = p[i * 2], az = p[i * 2 + 1], vx = p[j * 2] - ax, vz = p[j * 2 + 1] - az;
          const L = vx * vx + vz * vz || 1;
          let t = ((x - ax) * vx + (z - az) * vz) / L; t = Math.max(0, Math.min(1, t));
          const qx = ax + vx * t, qz = az + vz * t, d = Math.hypot(qx - x, qz - z);
          if (d < bd) { bd = d; bx = qx - x; bz = qz - z; }
        }
        const l = Math.hypot(bx, bz) || 1;
        px += bx + bx / l * 0.05; pz += bz + bz / l * 0.05; hit = true;
      }
    }
    return hit ? [px, pz] : null;
  }

  // ---------------------------------------------------------------- su ve ağaçlar
  _buildWater() {
    const mat = new THREE.MeshLambertMaterial({ color: 0x3f6f86, transparent: true, opacity: 0.85,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 , side: THREE.DoubleSide });
    const buf = new GeoBuf();
    for (const w of this.d.waterways) this._ribbon(buf, densify(w.p, 8), w.w, 0.15, false);
    for (const w of this.d.water) {
      let p = w.p; const n = p.length / 2 - 1;
      if (n < 3) continue;
      const contour = []; let minY = Infinity;
      for (let i = 0; i < n; i++) { contour.push(new THREE.Vector2(p[i * 2], p[i * 2 + 1])); minY = Math.min(minY, this.heightAt(p[i * 2], p[i * 2 + 1])); }
      const tris = THREE.ShapeUtils.triangulateShape(contour, []);
      const s = buf.count;
      for (let i = 0; i < n; i++) buf.v(p[i * 2], minY + 0.3, p[i * 2 + 1], 0, 0);
      for (const t of tris) { buf.tri(s + t[0], s + t[1], s + t[2]); buf.tri(s + t[0], s + t[2], s + t[1]); }
    }
    this.scene.add(new THREE.Mesh(buf.geometry(), mat));
  }

  _buildTrees() {
    // Park alanlarına basit ağaçlar (instanced)
    const pts = [];
    for (const a of this.d.areas) {
      if (!['park', 'garden', 'cemetery', 'grass', 'recreation_ground'].includes(a.k)) continue;
      const p = a.p, n = p.length / 2;
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (let i = 0; i < n; i++) { minX = Math.min(minX, p[i * 2]); maxX = Math.max(maxX, p[i * 2]); minZ = Math.min(minZ, p[i * 2 + 1]); maxZ = Math.max(maxZ, p[i * 2 + 1]); }
      const count = Math.min(120, ((maxX - minX) * (maxZ - minZ)) / 180);
      for (let k = 0; k < count * 2 && pts.length < (this.mobile ? 600 : 2500); k++) {
        const x = minX + Math.random() * (maxX - minX), z = minZ + Math.random() * (maxZ - minZ);
        if (pointInPoly(x, z, p) && !this.nearestRoad(x, z, 5)) pts.push([x, z]);
      }
    }
    if (!pts.length) return;
    const trunk = new THREE.CylinderGeometry(0.18, 0.25, 2.4, 5).translate(0, 1.2, 0);
    const crown = new THREE.IcosahedronGeometry(2.2, 0).translate(0, 3.8, 0);
    const it = new THREE.InstancedMesh(trunk, new THREE.MeshLambertMaterial({ color: 0x5a4330 }), pts.length);
    const ic = new THREE.InstancedMesh(crown, new THREE.MeshLambertMaterial({ color: 0x3d6b35, flatShading: true }), pts.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3();
    pts.forEach(([x, z], i) => {
      const sc = 0.7 + Math.random() * 0.6;
      m.compose(v.set(x, this.heightAt(x, z), z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.random() * 6), s.set(sc, sc, sc));
      it.setMatrixAt(i, m); ic.setMatrixAt(i, m);
    });
    ic.castShadow = true;
    this.scene.add(it, ic);
  }

  // ---------------------------------------------------------------- mini harita
  _buildMinimapBase() {
    const [x0, z0, x1, z1] = this.d.bounds;
    const scale = 0.5;   // piksel / metre
    const pad = 300;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil((x1 - x0 + pad * 2) * scale); cv.height = Math.ceil((z1 - z0 + pad * 2) * scale);
    const c = cv.getContext('2d');
    c.fillStyle = '#1d2633'; c.fillRect(0, 0, cv.width, cv.height);
    const X = x => (x - x0 + pad) * scale, Z = z => (z - z0 + pad) * scale;
    const poly = (p, fill) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) (i ? c.lineTo : c.moveTo).call(c, X(p[i]), Z(p[i + 1])); c.fillStyle = fill; c.fill(); };
    for (const a of this.d.areas) poly(a.p, '#24402c');
    for (const w of this.d.water) poly(w.p, '#2d5a73');
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const w of this.d.waterways) { c.strokeStyle = '#2d5a73'; c.lineWidth = Math.max(2, w.w * scale); line(c, w.p, X, Z); }
    for (const b of this.d.buildings) poly(b.p, '#3a4352');
    const order = ['path', 'minor', 'major'];
    for (const kind of order) for (const r of this.d.roads) {
      const k = ['primary', 'secondary', 'tertiary', 'trunk', 'primary_link', 'secondary_link', 'tertiary_link'].includes(r.t) ? 'major'
        : (['footway', 'path', 'cycleway', 'steps', 'track', 'pedestrian'].includes(r.t) ? 'path' : 'minor');
      if (k !== kind) continue;
      c.strokeStyle = k === 'major' ? '#f2c14e' : k === 'minor' ? '#c9d1dc' : '#6c7684';
      c.lineWidth = Math.max(1.5, r.w * scale * (k === 'major' ? 1.6 : 1.3));
      line(c, r.p, X, Z);
    }
    this.mini = { cv, scale, ox: x0 - pad, oz: z0 - pad };
  }
}

// ------------------------------------------------------------------ yardımcılar
const tick = () => new Promise(r => setTimeout(r, 0));
function hash(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function line(c, p, X, Z) { c.beginPath(); for (let i = 0; i < p.length; i += 2) (i ? c.lineTo : c.moveTo).call(c, X(p[i]), Z(p[i + 1])); c.stroke(); }

export function pointInPoly(x, z, p) {
  let inside = false;
  for (let i = 0, n = p.length / 2, j = n - 1; i < n; j = i++) {
    const xi = p[i * 2], zi = p[i * 2 + 1], xj = p[j * 2], zj = p[j * 2 + 1];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

function densify(p, maxLen) {
  const out = [p[0], p[1]];
  for (let i = 2; i < p.length; i += 2) {
    const ax = p[i - 2], az = p[i - 1], bx = p[i], bz = p[i + 1];
    const L = Math.hypot(bx - ax, bz - az), k = Math.ceil(L / maxLen);
    for (let s = 1; s <= k; s++) out.push(ax + (bx - ax) * s / k, az + (bz - az) * s / k);
  }
  return out;
}

class GeoBuf {
  constructor(colors = false) { this.pos = []; this.uv = []; this.idx = []; this.col = colors ? [] : null; this.count = 0; }
  v(x, y, z, u, v, c) { this.pos.push(x, y, z); this.uv.push(u, v); if (this.col) this.col.push(c[0], c[1], c[2]); return this.count++; }
  tri(a, b, c) { this.idx.push(a, b, c); }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    if (this.col) g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setIndex(this.count > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
    g.computeVertexNormals();
    return g;
  }
}

function roadTexture(centerLine) {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256;
  const c = cv.getContext('2d');
  c.fillStyle = '#3b3d40'; c.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 1800; i++) { const g = 45 + Math.random() * 30 | 0; c.fillStyle = `rgb(${g},${g},${g + 2})`; c.fillRect(Math.random() * 128, Math.random() * 256, 1.5, 1.5); }
  c.fillStyle = 'rgba(230,230,225,.85)';
  c.fillRect(3, 0, 3, 256); c.fillRect(122, 0, 3, 256);
  if (centerLine) { c.fillStyle = '#e8e4d8'; c.fillRect(62, 0, 4, 128); }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function facadeTexture() {
  // 1 kat x 1 pencere aralığı (3,2 m x 3,1 m)
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
  const c = cv.getContext('2d');
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, 64, 64);
  c.fillStyle = '#e4e0da'; c.fillRect(0, 56, 64, 8);           // kat silmesi
  c.fillStyle = '#3a4656'; c.fillRect(16, 16, 32, 30);          // pencere
  c.fillStyle = '#6d7f94'; c.fillRect(18, 18, 13, 26); c.fillRect(33, 18, 13, 26);
  c.fillStyle = '#d0ccc4'; c.fillRect(14, 45, 36, 3);           // denizlik
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
