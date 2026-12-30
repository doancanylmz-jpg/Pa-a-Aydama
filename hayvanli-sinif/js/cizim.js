/* Ortak çizim araçları: kalın mürekkep konturlu çizgi film stili. */
var INK = '#2b2140';
var D = (function () {
  var TAU = Math.PI * 2, D = {};
  var yolCache = {};
  D.TAU = TAU;
  D.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  D.lerp = function (a, b, t) { return a + (b - a) * t; };
  D.smooth = function (t) { t = D.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  D.out = function (t) { t = D.clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
  D.back = function (t) { t = D.clamp(t, 0, 1); var c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  /* a..b aralığında 0→1 ilerleme */
  D.seg = function (t, a, b) { return D.clamp((t - a) / (b - a), 0, 1); };
  /* a'da yüksel, b'de in: 0→1→0 */
  D.bell = function (t, a, b, k) { k = k || 0.25; return D.smooth(D.seg(t, a, a + k)) * (1 - D.smooth(D.seg(t, b - k, b))); };

  var mixCache = {};
  D.mix = function (a, b, t) {
    if (t <= 0.01) return a; if (t >= 0.99) return b;
    var q = Math.round(t * 32), key = a + b + q;
    if (mixCache[key]) return mixCache[key];
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), f = q / 32;
    var r = Math.round(D.lerp(pa >> 16, pb >> 16, f)), g = Math.round(D.lerp(pa >> 8 & 255, pb >> 8 & 255, f)), l = Math.round(D.lerp(pa & 255, pb & 255, f));
    return mixCache[key] = '#' + ((1 << 24) + (r << 16) + (g << 8) + l).toString(16).slice(1);
  };

  function bitir(c, fill, lw, ink) {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (lw) { c.lineWidth = lw; c.strokeStyle = ink || INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  }
  D.bitir = bitir;
  D.e = function (c, x, y, rx, ry, fill, lw, rot, ink) {
    c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); bitir(c, fill, lw === undefined ? 4 : lw, ink);
  };
  D.p = function (c, d, fill, lw, ink) {
    var p = yolCache[d] || (yolCache[d] = new Path2D(d));
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (lw === undefined) lw = 4;
    if (lw) { c.lineWidth = lw; c.strokeStyle = ink || INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(p); }
  };
  D.rr = function (c, x, y, w, h, r, fill, lw, ink) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); bitir(c, fill, lw === undefined ? 4 : lw, ink);
  };
  D.line = function (c, pts, w, col) {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    if (pts.length === 6) c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
    else if (pts.length === 8) c.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]);
    else for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.lineWidth = w; c.strokeStyle = col || INK; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  };
  /* Kontürlü uzuv */
  D.limb = function (c, pts, w, col, lw) {
    lw = lw === undefined ? 4 : lw;
    D.line(c, pts, w + lw * 2, INK); D.line(c, pts, w, col);
  };
  /* Bezier boyunca incelen şekil: hortum, kuyruk, kol, boyun */
  D.taper = function (c, p, w0, w1, fill, lw, n) {
    n = n || 14; var i, t, u, x, y, dx, dy, l, w, L = [], R = [];
    for (i = 0; i <= n; i++) {
      t = i / n; u = 1 - t;
      x = u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6];
      y = u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7];
      dx = 3 * u * u * (p[2] - p[0]) + 6 * u * t * (p[4] - p[2]) + 3 * t * t * (p[6] - p[4]);
      dy = 3 * u * u * (p[3] - p[1]) + 6 * u * t * (p[5] - p[3]) + 3 * t * t * (p[7] - p[5]);
      l = Math.sqrt(dx * dx + dy * dy) || 1; w = D.lerp(w0, w1, t) / 2;
      L.push(x - dy / l * w, y + dx / l * w); R.push(x + dy / l * w, y - dx / l * w);
    }
    c.beginPath(); c.moveTo(L[0], L[1]);
    for (i = 2; i < L.length; i += 2) c.lineTo(L[i], L[i + 1]);
    var a = Math.atan2(L[L.length - 1] - p[7], L[L.length - 2] - p[6]);
    c.arc(p[6], p[7], w1 / 2, a, a - Math.PI, true);
    for (i = R.length - 2; i >= 0; i -= 2) c.lineTo(R[i], R[i + 1]);
    a = Math.atan2(R[1] - p[1], R[0] - p[0]); c.arc(p[0], p[1], w0 / 2, a, a - Math.PI, true);
    c.closePath(); bitir(c, fill, lw === undefined ? 4 : lw);
  };
  D.bez = function (p, t) {
    var u = 1 - t;
    return [u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6],
      u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7]];
  };

  /* ---- Yüz ---- s: {joy,sad,mad,shut,talk,lx,ly,t} */
  D.eye = function (c, x, y, r, s, o) {
    o = o || {};
    var side = o.side || 1, lid = o.lid || '#ffffff', rx = r * (o.rx || 0.88), ry = r;
    if (s.joy > 0.55 && s.mad < 0.3 && s.sad < 0.3) {
      c.beginPath(); c.arc(x, y + r * 0.45, r * 0.8, Math.PI * 1.1, Math.PI * 1.9);
      c.lineWidth = Math.max(4, r * 0.3); c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); return;
    }
    c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = D.mix('#ffffff', '#ffd9cf', s.mad); c.fill(); c.clip();
    var pr = r * (0.64 + 0.1 * s.sad - 0.22 * s.mad), px = x + s.lx * r * 0.3, py = y + s.ly * r * 0.3 + s.sad * r * 0.15;
    c.fillStyle = o.iris || '#5b3a29'; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill();
    c.fillStyle = '#17101f'; c.beginPath();
    if (o.slit && s.sad < 0.4) c.ellipse(px, py, pr * 0.42, pr * 0.92, 0, 0, TAU); else c.arc(px, py, pr * 0.66, 0, TAU);
    c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(px - pr * 0.3, py - pr * 0.38, pr * 0.32, 0, TAU); c.fill();
    c.beginPath(); c.arc(px + pr * 0.32, py + pr * 0.36, pr * (0.14 + 0.14 * s.sad), 0, TAU); c.fill();
    var outer = Math.max(s.shut, 0.42 * s.sad, 0.14 * s.mad), inner = Math.max(s.shut, 0.1 * s.sad, 0.5 * s.mad);
    if (outer > 0.02 || inner > 0.02) {
      var yO = y - ry + 2 * ry * outer, yI = y - ry + 2 * ry * inner;
      var yL = side < 0 ? yO : yI, yR = side < 0 ? yI : yO;
      c.beginPath(); c.moveTo(x - rx - 6, y - ry - 6); c.lineTo(x + rx + 6, y - ry - 6); c.lineTo(x + rx + 6, yR); c.lineTo(x - rx - 6, yL); c.closePath();
      c.fillStyle = lid; c.fill(); D.line(c, [x - rx - 6, yL, x + rx + 6, yR], 4);
    }
    c.restore();
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.lineWidth = o.lw || 4; c.strokeStyle = INK; c.stroke();
    if (s.sad > 0.5) {
      var k = (s.t * 0.9 + (side > 0 ? 0.45 : 0)) % 1;
      D.damla(c, x + side * rx * 0.6, y + ry * 0.7 + k * r * 2.4, r * 0.34 * (1 - k * 0.4), 1 - k);
    }
  };
  D.damla = function (c, x, y, r, a) {
    c.save(); c.globalAlpha *= D.clamp(a, 0, 1); c.beginPath(); c.moveTo(x, y - r * 1.7);
    c.bezierCurveTo(x + r * 1.2, y - r * 0.2, x + r, y + r, x, y + r); c.bezierCurveTo(x - r, y + r, x - r * 1.2, y - r * 0.2, x, y - r * 1.7);
    c.fillStyle = '#6fc7ff'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#2f7fc4'; c.stroke(); c.restore();
  };
  D.brow = function (c, x, y, w, s, side, col, lw) {
    var tilt = (s.mad * 0.62 - s.sad * 0.5) * side * -1, dy = s.mad * w * 0.32 - s.sad * w * 0.12 - s.joy * w * 0.25;
    D.line(c, [x - w / 2, y + dy + tilt * w / 2 * -1, x, y + dy - w * 0.16 * (1 - s.mad), x + w / 2, y + dy + tilt * w / 2], lw || 6, col || INK);
  };
  D.eyes = function (c, xl, xr, y, r, s, o) {
    o = o || {};
    D.eye(c, xl, y, r, s, { side: -1, lid: o.lid, iris: o.iris, slit: o.slit, rx: o.rx, lw: o.lw });
    D.eye(c, xr, y, r, s, { side: 1, lid: o.lid, iris: o.iris, slit: o.slit, rx: o.rx, lw: o.lw });
    if (o.brow !== false) {
      var by = y - r * (o.by || 1.45), bw = r * (o.bw || 1.25);
      if (s.mad > 0.12 || s.sad > 0.12 || o.browAlways) { D.brow(c, xl, by, bw, s, -1, o.brow, o.blw); D.brow(c, xr, by, bw, s, 1, o.brow, o.blw); }
    }
  };
  D.mouth = function (c, x, y, w, s, o) {
    o = o || {};
    var bad = Math.max(s.sad, s.mad), k = D.clamp(0.55 + s.joy * 0.6 - bad * 1.35, -0.8, 1.1), h = w * 0.5, op = s.talk;
    if (s.joy > 0.5 && op < 0.55 && bad < 0.3) op = 0.55;
    if (s.mad > 0.6 && op < 0.3) {   /* dişlerini sıkar */
      c.save(); c.beginPath(); c.moveTo(x - h, y + h * 0.3); c.quadraticCurveTo(x, y - h * 0.5, x + h, y + h * 0.3); c.quadraticCurveTo(x, y + h * 0.35, x - h, y + h * 0.3); c.closePath();
      bitir(c, '#ffffff', 4); c.clip(); for (var i = -2; i <= 2; i++) D.line(c, [x + i * h * 0.36, y - h, x + i * h * 0.36, y + h], 2.5); c.restore(); return;
    }
    if (op > 0.08) {
      var bot = h * (0.5 + op * 1.05), ty = y - (bad > 0.3 ? -h * 0.15 : h * 0.12), q = bad > 0.3 ? 0.72 : 1;
      var yol = function () { c.beginPath(); c.moveTo(x - h * q, ty); c.quadraticCurveTo(x, ty + (bad > 0.3 ? -h * 0.5 : h * 0.22), x + h * q, ty); c.bezierCurveTo(x + h * 1.05, ty + bot * 1.3, x - h * 1.05, ty + bot * 1.3, x - h * q, ty); c.closePath(); };
      c.save(); yol(); c.fillStyle = '#7a1f38'; c.fill(); c.save(); c.clip();
      D.e(c, x, ty + bot * 1.05, h * 0.62, bot * 0.42, '#ff7f91', 0);
      if (o.teeth) { c.fillStyle = '#fff'; c.fillRect(x - h, ty - h * 0.4, h * 2, h * 0.72); }
      if (o.fang) for (var f = -1; f <= 1; f += 2) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + f * h * 0.78, ty - 6); c.lineTo(x + f * h * 0.28, ty - 6); c.lineTo(x + f * h * 0.5, ty + h * 0.62); c.closePath(); c.fill(); }
      c.restore(); yol(); c.lineWidth = o.lw || 4; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.restore(); return;
    }
    D.line(c, [x - h, y - k * h * 0.4, x, y + k * h * 0.75, x + h, y - k * h * 0.4], o.lw || 4.5);
  };
  D.cheek = function (c, x, y, r, col, a) { c.save(); c.globalAlpha *= a === undefined ? 0.5 : a; D.e(c, x, y, r, r * 0.68, col || '#ff8f9c', 0); c.restore(); };
  D.kalp = function (c, x, y, r, col, a, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.globalAlpha *= a === undefined ? 1 : a; c.beginPath(); c.moveTo(0, r * 0.9);
    c.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.8, -r * 1.2, 0, -r * 0.45); c.bezierCurveTo(r * 0.8, -r * 1.2, r * 1.5, -r * 0.1, 0, r * 0.9);
    bitir(c, col || '#ff5470', 3.5); c.restore();
  };
  D.yildiz = function (c, x, y, r, col, rot, lw) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
    c.closePath(); bitir(c, col || '#ffc93c', lw === undefined ? 3.5 : lw); c.restore();
  };
  D.font = function (px, w) { return (w || 700) + ' ' + px + 'px "Baloo 2", "Trebuchet MS", sans-serif'; };
  /* Genişliğe sığan yazı */
  D.text = function (c, str, x, y, px, maxW, fill, w, align, stroke, slw) {
    c.textAlign = align || 'center'; c.textBaseline = 'alphabetic'; c.font = D.font(px, w);
    var tw = c.measureText(str).width; if (maxW && tw > maxW) { px = px * maxW / tw; c.font = D.font(px, w); }
    if (stroke) { c.lineJoin = 'round'; c.lineWidth = slw || 8; c.strokeStyle = stroke; c.strokeText(str, x, y); }
    c.fillStyle = fill || INK; c.fillText(str, x, y); return px;
  };
  D.golge = function (c, x, y, rx, a) { c.save(); c.globalAlpha *= a === undefined ? 0.22 : a; D.e(c, x, y, rx, rx * 0.16, INK, 0); c.restore(); };
  return D;
})();
