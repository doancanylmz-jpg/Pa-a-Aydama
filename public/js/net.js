// WebSocket istemcisi: oda katılımı, durum gönderimi, otomatik yeniden bağlanma.
export class Net {
  constructor(h) { this.h = h; this.id = null; this.ws = null; this.retry = 0; }

  connect(room, name, color) {
    this.room = room; this.name = name; this.color = color;
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = (window.MKP_SERVER || `${proto}//${location.host}`) + '/ws';
    let ws;
    try { ws = new WebSocket(url); } catch (e) { this.h.onStatus('Sunucuya bağlanılamadı — tek başına sürüyorsun'); return; }
    this.ws = ws;
    this.h.onStatus('Sunucuya bağlanılıyor…');
    ws.onopen = () => { this.retry = 0; ws.send(JSON.stringify({ t: 'join', room, name, color: this.color })); };
    // canlılık sinyali: sekme arka planda / telefon ekranı kilitliyken de bağlantı düşmesin
    clearInterval(this.hb);
    this.hb = setInterval(() => { if (ws.readyState === 1) ws.send('{"t":"hb"}'); }, 15000);
    ws.onmessage = (ev) => {
      let m; try { m = JSON.parse(ev.data); } catch { return; }
      switch (m.t) {
        case 'welcome': this.id = m.id; this.h.onWelcome(m); if (this.lastState) this.sendState(this.lastState); break;
        case 'join': this.h.onJoin(m.p); break;
        case 'leave': this.h.onLeave(m.id); break;
        case 'w': this.h.onState(m.ps); break;
        case 'chat': this.h.onChat(m); break;
        case 'color': this.h.onColor(m); break;
        case 'full': this.h.onStatus('Oda dolu (en fazla 24 kişi) — başka bir oda dene'); break;
      }
    };
    ws.onclose = () => {
      if (this.id !== null) { for (const id of [...(this.knownIds || [])]) this.h.onLeave(id); }
      this.id = null;
      this.h.onStatus('Bağlantı koptu — yeniden deneniyor…');
      const wait = Math.min(10000, 1000 * 2 ** this.retry++);
      setTimeout(() => this.connect(this.room, this.name, this.color), wait);
    };
    ws.onerror = () => {};
  }
  sendState(s) {
    this.lastState = s;
    if (this.ws && this.ws.readyState === 1 && this.id !== null)
      this.ws.send(JSON.stringify({ t: 's', s: s.map(v => Math.round(v * 1000) / 1000) }));
  }
  chat(m) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify({ t: 'chat', m })); }
  setColor(c) { this.color = c; if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify({ t: 'color', color: c })); }
}
