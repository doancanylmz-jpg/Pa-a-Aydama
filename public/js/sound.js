// Sentezlenmiş dizel V6/I6 motor sesi (WebAudio). Ses dosyası gerekmez.
export class Engine {
  constructor() { this.on = true; this.ctx = null; }
  start() {
    if (this.ctx) return;
    try {
      const C = new (window.AudioContext || window.webkitAudioContext)();
      this.ctx = C;
      this.master = C.createGain(); this.master.gain.value = 0.0; this.master.connect(C.destination);
      const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 0.8;
      lp.connect(this.master); this.lp = lp;
      this.o1 = C.createOscillator(); this.o1.type = 'sawtooth';
      this.o2 = C.createOscillator(); this.o2.type = 'square';
      const g1 = C.createGain(); g1.gain.value = 0.5; const g2 = C.createGain(); g2.gain.value = 0.18;
      this.o1.connect(g1).connect(lp); this.o2.connect(g2).connect(lp);
      // yol/lastik gürültüsü
      const buf = C.createBuffer(1, C.sampleRate * 2, C.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noise = C.createBufferSource(); this.noise.buffer = buf; this.noise.loop = true;
      const nf = C.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 700; nf.Q.value = 0.6;
      this.ng = C.createGain(); this.ng.gain.value = 0;
      this.noise.connect(nf).connect(this.ng).connect(C.destination);
      this.o1.start(); this.o2.start(); this.noise.start();
      if (C.state !== 'running') C.resume().catch(() => {});
      // iOS: sessiz bir tampon çalmak bağlamın kilidini açar
      const sil = C.createBufferSource(); sil.buffer = C.createBuffer(1, 1, 22050); sil.connect(C.destination); sil.start(0);
    } catch (e) { this.ctx = null; }
  }
  // iOS/Android: ses bağlamı yalnızca bir dokunuş içinde açılabilir; her dokunuşta yeniden dene
  resume() {
    if (!this.ctx) { this.start(); return; }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }
  toggle() { this.on = !this.on; this.resume(); return this.on; }
  update(rpm, thr, speed) {
    if (!this.ctx) return;
    if (!Number.isFinite(rpm)) rpm = 800;
    if (!Number.isFinite(speed)) speed = 0;
    const t = this.ctx.currentTime;
    const f = rpm / 60 * 3;          // 6 silindir, 4 zamanlı -> devir başına 3 ateşleme
    this.o1.frequency.setTargetAtTime(f, t, 0.05);
    this.o2.frequency.setTargetAtTime(f * 0.5, t, 0.05);
    this.lp.frequency.setTargetAtTime(300 + rpm * 0.12 + thr * 300, t, 0.08);
    this.master.gain.setTargetAtTime(this.on ? 0.05 + thr * 0.05 : 0, t, 0.1);
    this.ng.gain.setTargetAtTime(this.on ? Math.min(0.05, speed * 0.0012) : 0, t, 0.2);
  }
}
