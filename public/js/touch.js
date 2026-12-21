// Telefon/tablet: cihaz algılama ve dokunmatik kontroller (çoklu dokunuş, Pointer Events).
const q = new URLSearchParams(location.search);
const UA_MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
const COARSE = matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0;
export const IS_MOBILE = q.has('mobil') ? q.get('mobil') !== '0' : (UA_MOBILE || COARSE);

// Dokunmatik girdi durumu (main.js klavyeyle birleştirir)
export const touch = { steer: 0, throttle: 0, brake: 0, handbrake: false };

const capture = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch (_) { /* yoksay */ } };

export function setupTouch(actions) {
  document.body.classList.add('mobile');
  const root = document.createElement('div');
  root.id = 'touch';
  root.innerHTML = `
    <div id="tSteer"><div class="tTrack"><span>◀</span><div id="tKnob"></div><span>▶</span></div><small>direksiyon: sürükle</small></div>
    <div id="tSmall">
      <button data-a="cam" title="Kamera">🎥</button>
      <button data-a="reset" title="Yola dön">↺</button>
      <button data-a="chat" title="Sohbet">💬</button>
      <button data-a="sound" title="Ses">🔊</button>
      <button data-a="full" title="Tam ekran">⛶</button>
    </div>
    <div id="tPedals">
      <button id="tHand" data-k="handbrake">EL<br>FRENİ</button>
      <button id="tBrake" data-k="brake">FREN<br><small>geri</small></button>
      <button id="tGas" data-k="throttle">GAZ</button>
    </div>`;
  document.getElementById('hud').appendChild(root);

  // pedallar: her biri kendi parmağını takip eder
  for (const b of root.querySelectorAll('[data-k]')) {
    const k = b.dataset.k;
    const on = (e) => { e.preventDefault(); capture(b, e); touch[k] = k === 'handbrake' ? true : 1; b.classList.add('on'); actions.gesture(); };
    const off = (e) => { e.preventDefault(); touch[k] = k === 'handbrake' ? false : 0; b.classList.remove('on'); };
    b.addEventListener('pointerdown', on);
    b.addEventListener('pointerup', off);
    b.addEventListener('pointercancel', off);
    b.addEventListener('lostpointercapture', off);
  }
  for (const b of root.querySelectorAll('[data-a]')) {
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); actions.gesture(); actions[b.dataset.a](); });
  }

  // direksiyon: sol alandaki yatay sürükleme -> analog -1..1
  const zone = root.querySelector('#tSteer'), knob = root.querySelector('#tKnob');
  let pid = null, x0 = 0;
  const range = () => Math.min(110, zone.clientWidth * 0.4);
  const setKnob = (v) => { knob.style.transform = `translateX(${v * range()}px)`; };
  zone.addEventListener('pointerdown', (e) => {
    e.preventDefault(); actions.gesture();
    if (pid !== null) return;
    pid = e.pointerId; capture(zone, e);
    const r = zone.getBoundingClientRect(); x0 = r.left + r.width / 2;
    move(e);
  });
  const move = (e) => {
    if (e.pointerId !== pid) return;
    let v = (e.clientX - x0) / range();
    v = Math.max(-1, Math.min(1, v));
    touch.steer = Math.sign(v) * Math.min(1, Math.abs(v) ** 1.15);
    setKnob(v);
  };
  zone.addEventListener('pointermove', move);
  const end = (e) => { if (e.pointerId !== pid) return; pid = null; touch.steer = 0; setKnob(0); };
  zone.addEventListener('pointerup', end);
  zone.addEventListener('pointercancel', end);
  zone.addEventListener('lostpointercapture', end);

  // uzun basmada menü/seçim çıkmasın
  root.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('blur', () => { Object.assign(touch, { steer: 0, throttle: 0, brake: 0, handbrake: false }); setKnob(0); });
}

export function goFullscreenLandscape() {
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  try {
    const p = req && req.call(el, { navigationUI: 'hide' });
    Promise.resolve(p).then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
  } catch (e) { /* iOS Safari tam ekranı desteklemez */ }
}
