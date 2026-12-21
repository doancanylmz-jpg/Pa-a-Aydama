// Özgün low-poly lüks sedan modeli (uzun şaseli, M Sport tamponlu, dört çeker havası)
// ve basit ama hissiyatlı araç fiziği. Marka logosu / ticari model dosyası içermez.
import * as THREE from 'three';

export const COLORS = [
  { n: 'Karbon Siyahı', c: '#14181f' },
  { n: 'Mineral Beyaz', c: '#e9ebee' },
  { n: 'Tanzanit Mavi', c: '#1d2c4f' },
  { n: 'Oksit Gri', c: '#5b6067' },
  { n: 'Aventurin Kırmızı', c: '#5e1620' },
  { n: 'Gümüş', c: '#a9adb3' },
  { n: 'Portimao Mavi', c: '#1f63c4' },
  { n: 'Zeytin Yeşili', c: '#3c4a36' },
];

const CAR_CIRCLES = [-1.75, -0.6, 0.6, 1.75];   // ağırlık merkezinden boyuna konumlar (m)
export const RIDE = 0.3;   // yol şeridi araziden ~0,3 m yukarıda çizilir
const L = 5.39, W = 1.95, WB = 3.21, FA = 1.74, RA = FA - WB, WR = 0.37;

function extrudeProfile(pts, depth, bevel) {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  const b = bevel || 0;
  const g = new THREE.ExtrudeGeometry(s, { depth: depth - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 4 });
  g.translate(0, 0, -(depth - 2 * b) / 2);
  g.rotateY(Math.PI / 2);   // profilde +X = ön  ->  dünyada -Z = ön
  return g;
}

export function buildCarModel(color = '#14181f') {
  const car = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color, metalness: 0.45, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x0e141c, metalness: 0.9, roughness: 0.06, clearcoat: 1, envMapIntensity: 1.4 });
  const black = new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 0.55, metalness: 0.2 });
  const gloss = new THREE.MeshStandardMaterial({ color: 0x050607, roughness: 0.15, metalness: 0.4 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xc9ccd1, roughness: 0.12, metalness: 1 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2d31, roughness: 0.35, metalness: 0.8 });
  const headM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdfeaff, emissiveIntensity: 1.6 });
  const tailM = new THREE.MeshStandardMaterial({ color: 0x400000, emissive: 0xff1a1a, emissiveIntensity: 0.9 });
  car.userData.paint = paint; car.userData.tail = tailM;

  // Alt gövde: kaput – kapı hattı – bagaj silüeti
  const body = [
    [-2.66, 0.24], [-2.70, 0.42], [-2.71, 0.66], [-2.66, 0.92], [-2.52, 1.02], [-2.05, 1.06],
    [-1.0, 1.04], [0.9, 1.02], [1.25, 0.99], [2.15, 0.90], [2.58, 0.80], [2.69, 0.66],
    [2.70, 0.42], [2.62, 0.22], [2.25, 0.18], [FA + 0.48, 0.20], [FA + 0.40, 0.55], [FA, 0.66], [FA - 0.42, 0.55], [FA - 0.48, 0.20],
    [RA + 0.48, 0.20], [RA + 0.42, 0.55], [RA, 0.66], [RA - 0.40, 0.55], [RA - 0.48, 0.22], [-2.3, 0.22],
  ];
  const bodyMesh = new THREE.Mesh(extrudeProfile(body, W, 0.07), paint);
  bodyMesh.castShadow = true;
  car.add(bodyMesh);

  // Kabin (cam) – yanlara doğru daralan tavan hattı
  const cabin = [[-2.02, 1.02], [-1.55, 1.36], [-1.05, 1.50], [0.25, 1.51], [0.68, 1.40], [1.22, 1.03]];
  const cabMesh = new THREE.Mesh(extrudeProfile(cabin, 1.66, 0.05), glass);
  cabMesh.castShadow = true;
  car.add(cabMesh);
  // tavan sacı
  const roof = [[-1.28, 1.42], [-1.05, 1.505], [0.25, 1.515], [0.55, 1.42]];
  const roofMesh = new THREE.Mesh(extrudeProfile(roof, 1.66, 0.035), paint); roofMesh.castShadow = true; car.add(roofMesh);
  // B ve C sütunları (siyah) + kapı çerçevesi krom şerit
  const bp = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.44, 0.10), black); bp.position.set(0, 1.25, 0.05); car.add(bp);
  for (const s of [-1, 1]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.025, 3.15), chrome);
    strip.position.set(s * 0.885, 1.08, 0.42); car.add(strip);
    // ayna
    const mir = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.16), paint);
    mir.position.set(s * 1.06, 1.1, -0.95); car.add(mir);
    // M Sport yan marşpiyel
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 2.3), gloss);
    sill.position.set(s * 1.045, 0.3, 0.12); car.add(sill);
    // kapı kolları
    for (const z of [-0.35, 0.75]) {
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 0.2), chrome);
      h.position.set(s * 1.05, 0.9, z); car.add(h);
    }
  }

  // Ön yüz: geniş çift ızgara, ince LED farlar, agresif hava girişleri
  for (const s of [-1, 1]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.06), chrome);
    frame.position.set(s * 0.2, 0.62, -2.765); car.add(frame);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.31, 0.06), gloss);
    grille.position.set(s * 0.2, 0.62, -2.78); car.add(grille);
    for (let k = -2; k <= 2; k++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.29, 0.02), chrome);
      bar.position.set(s * 0.2 + k * 0.055, 0.62, -2.81); car.add(bar);
    }
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.05), headM);
    hl.position.set(s * 0.66, 0.77, -2.73); hl.rotation.y = s * 0.12; car.add(hl);
    const drl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.025, 0.04), headM);
    drl.position.set(s * 0.64, 0.71, -2.775); car.add(drl);
    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.24, 0.05), gloss);
    intake.position.set(s * 0.66, 0.42, -2.79); car.add(intake);
    // arka: ince, geniş stop lambaları ve çift trapez egzoz
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.11, 0.05), tailM);
    tl.position.set(s * 0.68, 0.86, 2.765); tl.rotation.x = 0.25; car.add(tl);
    const ex = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.09, 0.05), chrome);
    ex.position.set(s * 0.58, 0.30, 2.79); car.add(ex);
    const exi = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.06), black);
    exi.position.set(s * 0.58, 0.30, 2.80); car.add(exi);
  }
  const lowGrille = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.05), gloss);
  lowGrille.position.set(0, 0.34, -2.795); car.add(lowGrille);
  const tlBar = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.02, 0.05), tailM);
  tlBar.position.set(0, 0.88, 2.765); tlBar.rotation.x = 0.25; car.add(tlBar);
  const diff = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.06), gloss);
  diff.position.set(0, 0.25, 2.77); car.add(diff);
  const plateF = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.11, 0.02), new THREE.MeshStandardMaterial({ map: plateTex(), roughness: 0.6 }));
  plateF.position.set(0, 0.55, 2.80); plateF.rotation.y = Math.PI; car.add(plateF);
  const plateR = plateF.clone(); plateR.position.set(0, 0.2, -2.80); plateR.rotation.y = 0; car.add(plateR);

  // Tekerlekler: geniş lastik + çok kollu koyu M jant
  const wheels = [];
  const tireG = new THREE.CylinderGeometry(WR, WR, 0.26, 24).rotateZ(Math.PI / 2);
  const rimG = new THREE.CylinderGeometry(WR * 0.72, WR * 0.72, 0.27, 20).rotateZ(Math.PI / 2);
  const tireM = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.9 });
  for (const [x, z, front] of [[-0.87, -FA, 1], [0.87, -FA, 1], [-0.87, -RA, 0], [0.87, -RA, 0]]) {
    const pivot = new THREE.Group(); pivot.position.set(x, WR, z);
    const spin = new THREE.Group(); pivot.add(spin);
    const tire = new THREE.Mesh(tireG, tireM); tire.castShadow = true; spin.add(tire);
    spin.add(new THREE.Mesh(rimG, dark));
    for (let k = 0; k < 5; k++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.02, WR * 1.32, 0.06), chrome);
      sp.position.x = Math.sign(x) * 0.14; sp.rotation.x = k * Math.PI / 5; spin.add(sp);
    }
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 10).rotateZ(Math.PI / 2), black);
    cap.position.x = Math.sign(x) * 0.15; spin.add(cap);
    car.add(pivot);
    wheels.push({ pivot, spin, front });
  }
  car.userData.wheels = wheels;
  // gövde alt gölgesi (yumuşak temas)
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 5.6).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.75 }));
  sh.position.y = 0.04; sh.renderOrder = 1; car.add(sh);
  car.userData.blob = sh;
  return car;
}

function plateTex() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 56;
  const c = cv.getContext('2d');
  c.fillStyle = '#f5f5f2'; c.fillRect(0, 0, 256, 56);
  c.fillStyle = '#1d4fb8'; c.fillRect(0, 0, 30, 56);
  c.fillStyle = '#fff'; c.font = 'bold 16px sans-serif'; c.fillText('TR', 3, 46);
  c.fillStyle = '#111'; c.font = 'bold 38px sans-serif'; c.fillText('16 MKP 16', 40, 42);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function blobTex() {
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128;
  const c = cv.getContext('2d');
  const g = c.createRadialGradient(32, 64, 8, 32, 64, 62);
  g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, 64, 128);
  return new THREE.CanvasTexture(cv);
}

export function setCarColor(car, color) { car.userData.paint.color.set(color); }

// ------------------------------------------------------------------ fizik
// Tek iz (bisiklet) modeli + Pacejka benzeri doymalı lastik kuvvetleri.
// xDrive: tork %40 ön / %60 arka dağıtılır, çekiş limiti iki aksın toplamıdır (patinaj yok denecek kadar az).
export class CarPhysics {
  constructor(world) {
    this.world = world;
    this.m = 2050; this.I = 4300;           // kg, kg·m² (yaw)
    this.a = FA - 0.15; this.b = 0.15 - RA; // ağırlık merkezinden akslara (m)
    this.x = 0; this.z = 0; this.y = 0; this.h = 0;
    this.vx = 0; this.vz = 0; this.r = 0;   // dünya hızı, yaw hızı
    this.steer = 0; this.speed = 0; this.u = 0;
    this.pitch = 0; this.roll = 0; this.bodyPitch = 0; this.bodyRoll = 0;
    this.gear = 1; this.rpm = 800; this.wheelRot = 0;
    this.maxSteer = 0.6;
    this.gears = [0, 4.71, 3.14, 2.11, 1.67, 1.29, 1.0, 0.84, 0.67];
    this.finalDrive = 2.81;
    this.lastLong = 0; this.hit = 0;
  }
  place(x, z, h) {
    this.x = x; this.z = z; this.h = h; this.vx = this.vz = this.r = 0; this.steer = 0;
    this.safeX = x; this.safeZ = z; this.stuckT = 0;
    this.y = this.world.heightAt(x, z);
  }

  // inp: {throttle 0..1, brake 0..1, steer -1..1, handbrake bool}
  step(dt, inp) {
    const sin = Math.sin(this.h), cos = Math.cos(this.h);
    const fx = sin, fz = -cos;               // ileri
    const rx = cos, rz = sin;                // sağ
    let u = this.vx * fx + this.vz * fz;     // ileri hız
    let v = this.vx * rx + this.vz * rz;     // yanal hız (sağa +)
    const sp = Math.abs(u);

    // direksiyon: hıza göre azalan açı + yumuşatma
    const lim = this.maxSteer * (1 / (1 + sp * 0.055));
    const target = inp.steer * lim;
    this.steer += (target - this.steer) * Math.min(1, dt * (inp.steer ? 6 : 9));

    // motor: 740d ~ 340 BG / 700 Nm (dizel). Basit güç sınırlı itiş.
    const P = 225000, Fmax = 13500;
    let Fx = 0;
    const wantReverse = inp.brake > 0 && u < 0.8 && !inp.throttle;
    if (inp.throttle > 0) {
      if (u < -0.5) Fx = -this.m * 9 * inp.throttle * Math.sign(u);       // geri giderken gaz = fren
      else Fx = Math.min(Fmax, P / Math.max(sp, 3)) * inp.throttle;
    }
    if (inp.brake > 0) {
      if (u > 0.8) Fx -= this.m * 9.5 * inp.brake;                        // ~1g fren
      else if (wantReverse) Fx = -Math.min(7000, 60000 / Math.max(sp, 2)) * inp.brake;
    }
    if (u > 69.4 && Fx > 0) Fx = 0;                                        // 250 km/s elektronik limit
    if (u < -8 && Fx < 0 && !(u > 0)) Fx = Math.max(Fx, 0);               // geri vites limiti
    // sürüklenme ve yuvarlanma direnci
    Fx -= 0.42 * u * sp + 14 * u;
    // eğim (yerçekimi bileşeni)
    Fx -= this.m * 9.81 * Math.sin(this.pitch);

    // lastik yanal kuvvetleri
    const Cf = 95000, Cr = 105000, mu = 1.05, g = 9.81;
    const wF = this.m * g * this.b / (this.a + this.b), wR = this.m * g * this.a / (this.a + this.b);
    let Fyf = 0, Fyr = 0;
    if (sp > 0.5) {
      const af = Math.atan2(v + this.a * this.r, sp) - this.steer * Math.sign(u);
      const ar = Math.atan2(v - this.b * this.r, sp);
      const sat = (alpha, C, Fz, gripMul) => {
        const lim = mu * Fz * gripMul;
        const f = -C * alpha;
        return lim * Math.tanh(f / lim);
      };
      const rearGrip = inp.handbrake ? 0.38 : 1;
      Fyf = sat(af, Cf, wF, 1);
      Fyr = sat(ar, Cr, wR, rearGrip);
      if (u < 0) { Fyf = -Fyf; Fyr = -Fyr; }
      // sürtünme çemberi: çekiş kullanıldıkça arka yanal tutuş azalır (hafif)
      const used = Math.min(0.6, Math.abs(Fx) / (mu * this.m * g) * 0.6);
      Fyr *= (1 - used * 0.35);
    }
    if (inp.handbrake) Fx -= Math.sign(u) * Math.min(this.m * 6, Math.abs(u) * this.m * 4);

    // integrasyon (araç ekseninde)
    const du = (Fx - Fyf * Math.sin(this.steer)) / this.m + v * this.r;
    const dv = (Fyf * Math.cos(this.steer) + Fyr) / this.m - u * this.r;
    let dr = (this.a * Fyf * Math.cos(this.steer) - this.b * Fyr) / this.I;
    u += du * dt; v += dv * dt;
    if (sp > 0.5) {
      this.r += dr * dt;
    } else {
      // düşük hızda kinematik dönüş (titremesiz)
      this.r = u * Math.tan(this.steer) / (this.a + this.b);
      v *= 0.5;
    }
    if (!inp.throttle && !inp.brake && Math.abs(u) < 0.3) { u *= 0.8; }
    // durma bölgesi
    if (inp.brake && Math.abs(u) < 0.8 && !wantReverse) u = 0;
    this.r *= (1 - Math.min(1, dt * 0.6));
    this.lastLong = du;

    this.h += this.r * dt;
    const s2 = Math.sin(this.h), c2 = Math.cos(this.h);
    this.vx = u * s2 + v * c2;
    this.vz = -u * c2 + v * s2;
    let nx = this.x + this.vx * dt, nz = this.z + this.vz * dt;

    // dünya sınırı
    const [bx0, bz0, bx1, bz1] = this.world.core;
    if (nx < bx0 + 20 || nx > bx1 - 20 || nz < bz0 + 20 || nz > bz1 - 20) {
      nx = Math.max(bx0 + 20, Math.min(bx1 - 20, nx)); nz = Math.max(bz0 + 20, Math.min(bz1 - 20, nz));
      this.vx *= -0.3; this.vz *= -0.3;
    }
    // bina çarpışması: araç 4 daireyle (r≈1 m) temsil edilir
    const col = this.world.collideCar(nx, nz, this.h, CAR_CIRCLES, 0.98);
    if (col) {
      nx += col.dx; nz += col.dz;
      const vn = this.vx * col.nx + this.vz * col.nz;
      if (vn < 0) {
        // içe doğru hızı sil, hafif sek (e=0,2), teğet sürtünme
        this.hit = Math.max(this.hit, -vn);
        this.vx -= col.nx * vn * 1.2; this.vz -= col.nz * vn * 1.2;
        const k = Math.min(1, -vn * 0.02);
        this.vx *= 1 - 0.15 * k; this.vz *= 1 - 0.15 * k;
        this.r *= 1 - 0.5 * k;
      }
      if (this.speed < 1.5) this.stuckT = (this.stuckT || 0) + dt; else this.stuckT = 0;
    } else this.stuckT = 0;
    // güvenlik: NaN ya da uzun süre sıkışma -> son temiz konuma dön
    if (!Number.isFinite(nx + nz + this.vx + this.vz + this.h + this.r)) {
      nx = this.safeX ?? this.x; nz = this.safeZ ?? this.z;
      this.vx = this.vz = this.r = 0; this.h = Number.isFinite(this.h) ? this.h : 0;
      if (!Number.isFinite(this.steer)) this.steer = 0;
    } else if (this.stuckT > 2.5) {
      // sıkışma: en yakın yola taşı (yoksa son temiz konuma)
      const rd = this.world.nearestRoad(nx, nz, 300);
      if (rd) { nx = rd.x; nz = rd.z; } else { nx = this.safeX; nz = this.safeZ; }
      this.vx = this.vz = this.r = 0; this.stuckT = 0;
      this.unstuck = (this.unstuck || 0) + 1;
    } else if (!col) {
      this.safeT = (this.safeT || 0) + dt;
      if (this.safeT > 0.5) { this.safeT = 0; this.safeX = nx; this.safeZ = nz; }
    }
    this.x = nx; this.z = nz;

    // arazi: dört tekerlekten eğim
    const wh = this.world;
    const hf = (wh.heightAt(nx + s2 * FA, nz - c2 * FA));
    const hr = (wh.heightAt(nx + s2 * RA, nz - c2 * RA));
    const hl = wh.heightAt(nx - c2 * 0.85, nz - s2 * 0.85);
    const hR = wh.heightAt(nx + c2 * 0.85, nz + s2 * 0.85);
    const ty = (hf + hr + hl + hR) / 4;
    this.y += (ty - this.y) * Math.min(1, dt * 20);
    this.pitch = Math.atan2(hf - hr, WB);
    this.roll = Math.atan2(hR - hl, 1.7);
    // gövde dinamiği (ağırlık transferi görseli)
    const latAcc = u * this.r;
    this.bodyPitch += ((du * 0.004) - this.bodyPitch) * Math.min(1, dt * 6);
    this.bodyRoll += ((latAcc * 0.0075) - this.bodyRoll) * Math.min(1, dt * 6);

    this.u = u; this.v = v;
    this.speed = Math.hypot(this.vx, this.vz);
    this.wheelRot += u * dt / WR;
    // otomatik 8 ileri şanzıman (yalnız gösterge ve ses için)
    const wheelRpm = Math.abs(u) / (2 * Math.PI * WR) * 60;
    if (u < -0.3) { this.gear = -1; this.rpm = 900 + wheelRpm * 4.71 * this.finalDrive; }
    else {
      if (!(this.gear >= 1 && this.gear <= 8)) this.gear = 1;   // geri/boş vitesten ileriye dönüş
      let rpm = wheelRpm * this.gears[this.gear] * this.finalDrive;
      if (rpm > 3900 && this.gear < 8) this.gear++;
      else if (this.gear > 1 && wheelRpm * this.gears[this.gear - 1] * this.finalDrive < 2300) this.gear--;
      rpm = wheelRpm * this.gears[this.gear] * this.finalDrive;
      this.rpm = Math.max(780 + (inp.throttle ? 500 : 0), Math.min(5200, rpm));
    }
    if (!Number.isFinite(this.rpm)) this.rpm = 800;
  }

  apply(obj) {
    obj.position.set(this.x, this.y + RIDE, this.z);
    obj.rotation.set(0, 0, 0);
    obj.rotation.order = 'YXZ';
    obj.rotation.y = -this.h;
    obj.rotation.x = this.pitch + this.bodyPitch;
    obj.rotation.z = this.roll + this.bodyRoll;
    for (const w of obj.userData.wheels) {
      w.spin.rotation.x = -this.wheelRot;
      if (w.front) w.pivot.rotation.y = -this.steer;
    }
  }
}
