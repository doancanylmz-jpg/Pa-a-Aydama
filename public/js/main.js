import * as THREE from 'three';
import { World } from './world.js';
import { buildCarModel, setCarColor, CarPhysics, COLORS, RIDE } from './car.js';
import { Net } from './net.js';
import { Engine } from './sound.js';
import { IS_MOBILE, touch, setupTouch, goFullscreenLandscape } from './touch.js';

const $ = (id) => document.getElementById(id);

// ------------------------------------------------------------------ sahne
// Telefonda: kenar yumuşatma kapalı, piksel oranı sınırlı, gölge haritası yok (aracın altındaki yumuşak gölge yeter)
const renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: !IS_MOBILE, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, IS_MOBILE ? 1.25 : 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = !IS_MOBILE;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const skyCol = new THREE.Color(0xa9c6e3);
scene.background = skyCol;
scene.fog = IS_MOBILE ? new THREE.Fog(0xb9cde0, 250, 1800) : new THREE.Fog(0xb9cde0, 400, 3200);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.3, IS_MOBILE ? 9000 : 9000);
addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
});

scene.add(new THREE.HemisphereLight(0xdbe8ff, 0x6b6450, 1.15));
const sun = new THREE.DirectionalLight(0xfff1dd, 2.0);
sun.castShadow = !IS_MOBILE;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 300 });
sun.shadow.bias = -0.0005;
scene.add(sun, sun.target);
const SUN_DIR = new THREE.Vector3(-0.45, 0.8, 0.35).normalize();
scene.add(makeSky());
// araç boyası için gökyüzü yansıma haritası
{
  const envScene = new THREE.Scene();
  const sky = makeSky(); sky.onBeforeRender = () => {}; envScene.add(sky);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(20000, 20000).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x55584f }));
  gnd.position.y = -20; envScene.add(gnd);
  const sunBall = new THREE.Mesh(new THREE.SphereGeometry(300, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  sunBall.position.copy(new THREE.Vector3(-0.45, 0.8, 0.35).normalize().multiplyScalar(6000)); envScene.add(sunBall);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(envScene, 0.02).texture;
}

// ------------------------------------------------------------------ giriş ekranı
let color = localStorage.getItem('mkp_color') || COLORS[0].c;
$('inName').value = localStorage.getItem('mkp_name') || '';
$('inRoom').value = new URLSearchParams(location.search).get('oda') || localStorage.getItem('mkp_room') || 'genel';
for (const c of COLORS) {
  const d = document.createElement('div');
  d.className = 'sw' + (c.c === color ? ' on' : '');
  d.style.background = c.c; d.title = c.n;
  d.onclick = () => { color = c.c; document.querySelectorAll('.sw').forEach(e => e.classList.remove('on')); d.classList.add('on'); if (car) setCarColor(car, color); };
  $('colors').appendChild(d);
}
$('btnGo').disabled = true;

// ------------------------------------------------------------------ dünya yükleme
let world, car, phys, started = false;
const status = (t) => $('loadState').textContent = t;
(async () => {
  try {
    status('Harita verisi indiriliyor…');
    const data = await (await fetch('data/map.json')).json();
    world = new World(scene, data, { mobile: IS_MOBILE });
    await world.build(status);
    car = buildCarModel(color);
    scene.add(car);
    phys = new CarPhysics(world);
    const sp = world.randomSpawn();
    phys.place(sp.x, sp.z, sp.heading);
    phys.apply(car);
    status('Hazır — kontağı çevirebilirsin.');
    $('btnGo').disabled = false;
    // giriş ekranının arkasında yavaş dönen tanıtım kamerası
  } catch (e) {
    console.error(e);
    status('Harita yüklenemedi: ' + e.message);
  }
})();

// ------------------------------------------------------------------ ağ
const remotes = new Map();   // id -> {obj, label, buf:[], name, color}
let net = null, spawnedNear = false;
const engine = new Engine();

$('btnGo').onclick = () => start();
$('inRoom').addEventListener('keydown', e => e.key === 'Enter' && !$('btnGo').disabled && start());
$('inName').addEventListener('keydown', e => e.key === 'Enter' && !$('btnGo').disabled && start());

function start() {
  if (started) return;
  started = true;
  const name = $('inName').value.trim() || 'Sürücü';
  const room = $('inRoom').value.trim() || 'genel';
  localStorage.setItem('mkp_name', name); localStorage.setItem('mkp_room', room); localStorage.setItem('mkp_color', color);
  $('lobby').classList.add('hidden'); $('hud').classList.remove('hidden');
  engine.start();   // kullanıcı dokunuşu/tıklaması içinde: iOS ve Android ses kısıtı
  if (IS_MOBILE) { goFullscreenLandscape(); $('help').classList.add('hidden'); }
  net = new Net({
    onWelcome: (m) => {
      $('roomInfo').textContent = `Oda: ${m.room}  ·  bağlı`;
      for (const r of remotes.values()) scene.remove(r.obj); remotes.clear();
      for (const p of m.players) addRemote(p);
      refreshPlayers();
      // odada biri varsa onun yanında doğ
      const other = m.players.find(p => p.s && (p.s[0] || p.s[2]));
      if (other && !spawnedNear) {
        spawnedNear = true;
        const [x, , z, h] = other.s;
        const bx = x - Math.sin(h) * 14, bz = z + Math.cos(h) * 14;
        const r = world.nearestRoad(bx, bz, 40);
        phys.place(r ? r.x : bx, r ? r.z : bz, h);
        camInit = false;
      }
      toast(`"${m.room}" odasına katıldın`);
    },
    onJoin: (p) => { addRemote(p); refreshPlayers(); toast(`${p.name} tura katıldı`); },
    onLeave: (id) => { const r = remotes.get(id); if (r) { scene.remove(r.obj); toast(`${r.name} ayrıldı`); remotes.delete(id); refreshPlayers(); } },
    onState: (ps) => {
      const t = performance.now();
      for (const s of ps) {
        if (s[0] === net.id) continue;
        const r = remotes.get(s[0]);
        if (r) { r.buf.push({ t, s }); if (r.buf.length > 30) r.buf.shift(); }
      }
    },
    onChat: (m) => chatLine(m.name, m.m),
    onColor: (m) => { const r = remotes.get(m.id); if (r) { r.color = m.color; setCarColor(r.obj, m.color); refreshPlayers(); } },
    onStatus: (t) => { $('roomInfo').textContent = t; },
  });
  net.connect(room, name, color);
}

function addRemote(p) {
  if (remotes.has(p.id) || (net && p.id === net.id)) return;
  const obj = buildCarModel(p.color);
  obj.userData.blob.visible = true;
  const label = nameSprite(p.name);
  label.position.y = 2.4;
  obj.add(label);
  scene.add(obj);
  obj.visible = false;   // ilk geçerli konum gelene kadar gizli
  const r = { obj, label, buf: [], name: p.name, color: p.color, wheelRot: 0 };
  if (p.s) { r.buf.push({ t: performance.now(), s: [p.id, ...p.s] }); }
  remotes.set(p.id, r);
}

function refreshPlayers() {
  const el = $('players');
  const list = [`<div><i style="background:${color}"></i><b>${esc($('inName').value || 'Sen')}</b>&nbsp;(sen)</div>`];
  for (const r of remotes.values()) list.push(`<div><i style="background:${r.color}"></i>${esc(r.name)}</div>`);
  el.innerHTML = `<div style="opacity:.7;font-size:11px">OYUNCULAR (${remotes.size + 1})</div>` + list.join('');
}
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ------------------------------------------------------------------ girdi
const keys = {};
let camMode = 0, showHelp = true;
addEventListener('keydown', (e) => {
  if (document.activeElement === $('chatIn')) {
    if (e.key === 'Enter') { const v = $('chatIn').value.trim(); if (v && net) net.chat(v); $('chatIn').value = ''; $('chatIn').classList.add('hidden'); $('chatIn').blur(); }
    if (e.key === 'Escape') { $('chatIn').classList.add('hidden'); $('chatIn').blur(); }
    return;
  }
  if (!started) return;
  keys[e.code] = true;
  if (e.code === 'Enter') { $('chatIn').classList.remove('hidden'); setTimeout(() => $('chatIn').focus(), 0); }
  if (e.code === 'KeyC') camMode = (camMode + 1) % 4;
  if (e.code === 'KeyR') resetToRoad();
  if (e.code === 'KeyM') toast(engine.toggle() ? 'Ses açık' : 'Ses kapalı');
  if (e.code === 'KeyH') { showHelp = !showHelp; $('help').classList.toggle('hidden', !showHelp); }
  if (e.code === 'KeyK') {
    const i = (COLORS.findIndex(c => c.c === color) + 1) % COLORS.length;
    color = COLORS[i].c; setCarColor(car, color); net && net.setColor(color); localStorage.setItem('mkp_color', color);
    toast('Renk: ' + COLORS[i].n); refreshPlayers();
  }
  if (['ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
});
addEventListener('keyup', (e) => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

function resetToRoad() {
  const r = world.nearestRoad(phys.x, phys.z, 400);
  if (r) {
    let h = r.heading;
    // mevcut yöne en yakın yol yönünü seç
    const diff = Math.atan2(Math.sin(h - phys.h), Math.cos(h - phys.h));
    if (Math.abs(diff) > Math.PI / 2) h += Math.PI;
    phys.place(r.x, r.z, h);
  } else { const s = world.randomSpawn(); phys.place(s.x, s.z, s.heading); }
  toast('Yola geri dönüldü');
}

// ------------------------------------------------------------------ kamera
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
let camInit = false;
function updateCamera(dt) {
  const fx = Math.sin(phys.h), fz = -Math.cos(phys.h);
  const p = new THREE.Vector3(phys.x, phys.y + RIDE, phys.z);
  let want, look;
  if (camMode === 0 || camMode === 1) {
    const dist = camMode === 0 ? 8.5 : 15, hgt = camMode === 0 ? 3.0 : 6.5;
    // hız yönüne biraz yaslan
    want = new THREE.Vector3(p.x - fx * dist, p.y + hgt, p.z - fz * dist);
    look = new THREE.Vector3(p.x + fx * 4, p.y + 1.2, p.z + fz * 4);
    const groundY = world.heightAt(want.x, want.z) + 1.2;
    if (want.y < groundY) want.y = groundY;
  } else if (camMode === 2) {
    // sürücü koltuğu
    const rx = Math.cos(phys.h), rz = Math.sin(phys.h);
    want = new THREE.Vector3(p.x - rx * 0.38 + fx * 0.1, p.y + 1.25 + phys.pitch * 0.2, p.z - rz * 0.38 + fz * 0.1);
    look = new THREE.Vector3(want.x + fx * 20, want.y - 0.4 + Math.sin(phys.pitch) * 20, want.z + fz * 20);
  } else {
    want = new THREE.Vector3(p.x - fx * 2, p.y + 70, p.z - fz * 2);
    look = p.clone();
  }
  if (!camInit || camMode >= 2) { camPos.copy(want); camLook.copy(look); camInit = true; }
  else {
    const k = 1 - Math.exp(-dt * 5.5);
    camPos.lerp(want, k); camLook.lerp(look, 1 - Math.exp(-dt * 10));
  }
  camera.position.copy(camPos);
  camera.lookAt(camLook);
  const targetFov = 60 + Math.min(14, phys.speed * 0.22) * (camMode < 2 ? 1 : 0.5);
  camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix();
  // gölge kamerası aracı takip eder
  sun.position.copy(p).addScaledVector(SUN_DIR, 150);
  sun.target.position.copy(p);
}

// ------------------------------------------------------------------ HUD
const speedo = $('speedo').getContext('2d');
function drawSpeedo(kmh, rpm) {
  const c = speedo, W = 260, cx = 130, cy = 130;
  c.clearRect(0, 0, W, W);
  c.beginPath(); c.arc(cx, cy, 124, 0, Math.PI * 2); c.fillStyle = 'rgba(8,12,18,.78)'; c.fill();
  c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.18)'; c.stroke();
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25, max = 260;
  // devir yayı
  c.beginPath(); c.arc(cx, cy, 112, a0, a0 + (a1 - a0) * Math.min(1, rpm / 5500)); c.lineWidth = 5;
  c.strokeStyle = rpm > 4300 ? '#ff4d4d' : '#1c69d4'; c.stroke();
  // çentikler
  for (let v = 0; v <= max; v += 10) {
    const a = a0 + (a1 - a0) * v / max, big = v % 20 === 0;
    c.beginPath();
    c.moveTo(cx + Math.cos(a) * (big ? 92 : 97), cy + Math.sin(a) * (big ? 92 : 97));
    c.lineTo(cx + Math.cos(a) * 104, cy + Math.sin(a) * 104);
    c.strokeStyle = v >= 220 ? '#ff6b6b' : '#cfd8e3'; c.lineWidth = big ? 2.5 : 1; c.stroke();
    if (v % 40 === 0) {
      c.fillStyle = '#9fb0c4'; c.font = '12px Segoe UI'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(v, cx + Math.cos(a) * 78, cy + Math.sin(a) * 78);
    }
  }
  const a = a0 + (a1 - a0) * Math.min(1, kmh / max);
  c.beginPath(); c.moveTo(cx + Math.cos(a + Math.PI) * 14, cy + Math.sin(a + Math.PI) * 14);
  c.lineTo(cx + Math.cos(a) * 100, cy + Math.sin(a) * 100);
  c.strokeStyle = '#ff5a36'; c.lineWidth = 3.5; c.stroke();
  c.beginPath(); c.arc(cx, cy, 7, 0, Math.PI * 2); c.fillStyle = '#ddd'; c.fill();
  c.fillStyle = '#fff'; c.font = 'bold 40px Segoe UI'; c.textAlign = 'center';
  c.fillText(Math.round(kmh), cx, cy + 22 + 0 * 1);
  c.font = '11px Segoe UI'; c.fillStyle = '#9fb0c4'; c.fillText('km/s', cx, cy - 22);
}

const mini = $('minimap').getContext('2d');
function drawMinimap() {
  const M = world.mini, c = mini, S = 220, half = S / 2;
  const zoom = 1.6 - Math.min(0.9, phys.speed / 50);   // hızlanınca uzaklaş
  c.save();
  c.clearRect(0, 0, S, S);
  c.beginPath(); c.arc(half, half, half, 0, Math.PI * 2); c.clip();
  c.fillStyle = '#1d2633'; c.fillRect(0, 0, S, S);
  c.translate(half, half);
  c.rotate(-phys.h);
  c.scale(zoom, zoom);
  const px = (phys.x - M.ox) * M.scale, pz = (phys.z - M.oz) * M.scale;
  c.drawImage(M.cv, -px, -pz);
  // diğer oyuncular
  for (const r of remotes.values()) {
    if (!r.obj.visible) continue;
    const o = r.obj.position;
    const x = (o.x - M.ox) * M.scale - px, z = (o.z - M.oz) * M.scale - pz;
    c.beginPath(); c.arc(x, z, 4.5 / zoom, 0, Math.PI * 2); c.fillStyle = '#ff9f1c'; c.fill();
    c.lineWidth = 1.5 / zoom; c.strokeStyle = '#fff'; c.stroke();
    c.save(); c.translate(x, z); c.rotate(phys.h); c.scale(1 / zoom, 1 / zoom);
    c.fillStyle = '#fff'; c.font = 'bold 11px Segoe UI'; c.textAlign = 'center'; c.fillText(r.name, 0, -8);
    c.restore();
  }
  c.restore();
  // kendi aracımız (her zaman yukarı bakan ok)
  c.beginPath(); c.moveTo(half, half - 9); c.lineTo(half + 6, half + 7); c.lineTo(half, half + 3); c.lineTo(half - 6, half + 7); c.closePath();
  c.fillStyle = '#3d8bff'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke();
  // kuzey işareti
  const na = -phys.h - Math.PI / 2;
  c.fillStyle = '#ff5a5a'; c.font = 'bold 13px Segoe UI'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('K', half + Math.cos(na) * (half - 12), half + Math.sin(na) * (half - 12));
}

let streetTimer = 0;
function updateStreet() {
  const r = world.nearestRoad(phys.x, phys.z, 25);
  let txt;
  if (r && r.seg.n) txt = r.seg.n;
  else if (r) txt = 'İsimsiz sokak';
  else txt = 'Yol dışı · Mustafakemalpaşa';
  $('street').textContent = txt;
}

let toastT;
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2200); }
function chatLine(name, m) {
  const d = document.createElement('div'); d.innerHTML = `<b>${esc(name)}:</b> ${esc(m)}`;
  $('chatLog').appendChild(d); while ($('chatLog').children.length > 6) $('chatLog').firstChild.remove();
}

function nameSprite(name) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
  const c = cv.getContext('2d');
  c.font = 'bold 30px Segoe UI'; const w = Math.min(250, c.measureText(name).width + 28);
  c.fillStyle = 'rgba(10,14,20,.75)'; roundRect(c, 128 - w / 2, 8, w, 46, 12); c.fill();
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, 128, 32);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set(3.2, 0.8, 1); s.renderOrder = 10;
  return s;
}
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

function makeSky() {
  const g = new THREE.SphereGeometry(8000, 32, 16);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x3f7cc4) }, bot: { value: new THREE.Color(0xc9dbea) } },
    vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying vec3 vp; void main(){ float h = clamp(vp.y*2.2,0.,1.); gl_FragColor = vec4(mix(bot,top,pow(h,.7)),1.); }',
  });
  const s = new THREE.Mesh(g, m); s.renderOrder = -1;
  s.onBeforeRender = () => s.position.copy(camera.position);
  return s;
}

// ------------------------------------------------------------------ uzak oyuncu interpolasyonu
const DELAY = 120; // ms
function updateRemotes(now) {
  const t = now - DELAY;
  for (const r of remotes.values()) {
    const b = r.buf;
    if (!b.length) { r.obj.visible = false; continue; }
    r.obj.visible = true;
    while (b.length > 2 && b[1].t <= t) b.shift();
    let s;
    if (b.length >= 2 && b[0].t <= t) {
      const k = Math.min(1, (t - b[0].t) / Math.max(1, b[1].t - b[0].t));
      const A = b[0].s, B = b[1].s;
      s = A.map((v, i) => i === 4 ? lerpAngle(v, B[i], k) : v + (B[i] - v) * k);
    } else s = b[b.length - 1].s;
    const [, x, y, z, h, pitch, roll, speed] = s;
    r.obj.position.set(x, y + RIDE, z);
    r.obj.rotation.order = 'YXZ';
    r.obj.rotation.set(pitch, -h, roll);
    r.wheelRot += speed * 0.016 / 0.37;
    for (const w of r.obj.userData.wheels) w.spin.rotation.x = -r.wheelRot;
  }
}
const lerpAngle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

// ------------------------------------------------------------------ döngü
let last = performance.now(), sendT = 0, introA = 0, lastHitToast = 0;
function loop(now) {
  requestAnimationFrame(loop);
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!world || !phys) { renderer.render(scene, camera); return; }
  if (!started) {
    // tanıtım: aracın etrafında dönen kamera
    introA += dt * 0.15;
    camera.position.set(phys.x + Math.sin(introA) * 11, phys.y + 3.2, phys.z + Math.cos(introA) * 11);
    camera.lookAt(phys.x, phys.y + 0.9, phys.z);
    if (window.__camFix) window.__camFix(camera, phys);
    sun.position.set(phys.x, phys.y, phys.z).addScaledVector(SUN_DIR, 150); sun.target.position.set(phys.x, phys.y, phys.z);
    world.updateDetail(phys.x, phys.z);
    renderer.render(scene, camera);
    return;
  }
  const kSteer = ((keys.KeyD || keys.ArrowRight) ? 1 : 0) - ((keys.KeyA || keys.ArrowLeft) ? 1 : 0);
  const inp = {
    throttle: Math.max((keys.KeyW || keys.ArrowUp) ? 1 : 0, touch.throttle),
    brake: Math.max((keys.KeyS || keys.ArrowDown) ? 1 : 0, touch.brake),
    steer: kSteer || touch.steer,
    handbrake: !!keys.Space || touch.handbrake,
  };
  // sabit adımlı fizik
  const sub = Math.ceil(dt / 0.008), h = dt / sub;
  for (let i = 0; i < sub; i++) phys.step(h, inp);
  phys.apply(car);
  car.userData.tail.emissiveIntensity = inp.brake && phys.u > 0.5 ? 3.0 : 0.9;
  if (phys.hit > 3 && now - lastHitToast > 1500) { lastHitToast = now; toast('Dikkat! Çarptın.'); }
  phys.hit = 0;

  updateCamera(dt);
  updateRemotes(now);
  world.updateDetail(phys.x, phys.z);
  try { engine.update(phys.rpm, inp.throttle, phys.speed); } catch (e) { /* ses hatası oyunu durdurmasın */ }

  drawSpeedo(phys.speed * 3.6, phys.rpm);
  $('gear').textContent = phys.gear < 0 ? 'R' : (phys.speed < 0.3 && !inp.throttle ? 'D' : 'D' + phys.gear);
  drawMinimap();
  streetTimer -= dt;
  if (streetTimer <= 0) { streetTimer = 0.4; updateStreet(); }

  sendT -= dt;
  if (net && sendT <= 0) {
    sendT = 1 / 15;
    net.sendState([phys.x, phys.y, phys.z, phys.h, phys.pitch + phys.bodyPitch, phys.roll + phys.bodyRoll, phys.u]);
  }
  renderer.render(scene, camera);
}
requestAnimationFrame(loop);

// ------------------------------------------------------------------ telefon
if (IS_MOBILE) {
  setupTouch({
    gesture: () => engine.resume(),
    cam: () => { camMode = (camMode + 1) % 4; },
    reset: () => resetToRoad(),
    chat: () => { $('chatIn').classList.remove('hidden'); $('chatIn').focus(); },
    sound: () => toast(engine.toggle() ? 'Ses açık' : 'Ses kapalı'),
    full: () => goFullscreenLandscape(),
  });
  $('chatIn').addEventListener('blur', () => setTimeout(() => $('chatIn').classList.add('hidden'), 150));
}
const portraitHint = () => $('rotateHint') && $('rotateHint').classList.toggle('hidden', !(IS_MOBILE && started && innerHeight > innerWidth));
addEventListener('resize', portraitHint);
setInterval(portraitHint, 1000);

// hata ayıklama ve otomatik test için
window.__mkp = { get phys() { return phys; }, get world() { return world; }, remotes, keys, touch, start, IS_MOBILE, get net() { return net; } };
