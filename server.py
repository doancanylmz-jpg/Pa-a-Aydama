"""MKPaşa Turu — statik dosya + WebSocket çok oyunculu sunucu.

Yalnızca Python standart kütüphanesi kullanır (ek kurulum gerekmez).
Çalıştırma:  python server.py            (varsayılan port 8080)
             PORT=10000 python server.py (barındırma servisleri için)
"""
import asyncio, base64, hashlib, json, mimetypes, os, struct, time, urllib.parse

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "public")
PORT = int(os.environ.get("PORT", "8080"))
HOST = os.environ.get("HOST", "0.0.0.0")
GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"
TICK = 1 / 15          # yayın sıklığı (saniyede 15)
MAX_PER_ROOM = 24

mimetypes.add_type("application/javascript", ".js")
mimetypes.add_type("application/json", ".json")

rooms = {}             # oda adı -> {id: Player}
next_id = 1


class Player:
    def __init__(self, pid, writer):
        self.id = pid
        self.writer = writer
        self.name = "Sürücü"
        self.color = "#1b2a3a"
        self.room = None
        self.state = None                     # x y z yaw pitch roll speed (ilk konum gelene kadar yok)
        self.last = time.time()
        self.queue = asyncio.Queue(maxsize=64)


# ------------------------------------------------------------------ WebSocket çerçeveleri
def ws_frame(text):
    data = text.encode("utf8")
    n = len(data)
    if n < 126:
        head = struct.pack("!BB", 0x81, n)
    elif n < 65536:
        head = struct.pack("!BBH", 0x81, 126, n)
    else:
        head = struct.pack("!BBQ", 0x81, 127, n)
    return head + data


async def ws_read(reader):
    """Bir mesaj döndürür: (opcode, payload). Bağlantı kapanırsa (8, b'')."""
    h = await reader.readexactly(2)
    op = h[0] & 0x0F
    masked = h[1] & 0x80
    n = h[1] & 0x7F
    if n == 126:
        n, = struct.unpack("!H", await reader.readexactly(2))
    elif n == 127:
        n, = struct.unpack("!Q", await reader.readexactly(8))
    if n > 1 << 16:
        raise ConnectionError("çerçeve çok büyük")
    mask = await reader.readexactly(4) if masked else b"\0\0\0\0"
    payload = bytearray(await reader.readexactly(n))
    for i in range(n):
        payload[i] ^= mask[i & 3]
    return op, bytes(payload)


def clean(s, n):
    s = "".join(ch for ch in str(s) if ch.isprintable()).strip()
    return s[:n]


def send(p, obj):
    try:
        p.queue.put_nowait(ws_frame(json.dumps(obj, ensure_ascii=False, separators=(",", ":"))))
    except asyncio.QueueFull:
        pass


def broadcast(room, obj, skip=None):
    for p in rooms.get(room, {}).values():
        if p is not skip:
            send(p, obj)


def info(p):
    return {"id": p.id, "name": p.name, "color": p.color, "s": p.state}


async def writer_loop(p):
    try:
        while True:
            data = await p.queue.get()
            if data is None:
                break
            p.writer.write(data)
            await p.writer.drain()
    except Exception:
        pass


async def handle_ws(reader, writer, key):
    global next_id
    accept = base64.b64encode(hashlib.sha1((key + GUID).encode()).digest()).decode()
    writer.write(("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\n"
                  "Connection: Upgrade\r\nSec-WebSocket-Accept: " + accept + "\r\n\r\n").encode())
    await writer.drain()
    p = Player(next_id, writer); next_id += 1
    wtask = asyncio.create_task(writer_loop(p))
    try:
        while True:
            op, data = await asyncio.wait_for(ws_read(reader), timeout=150)
            if op == 8:
                break
            if op == 9:      # ping -> pong
                writer.write(struct.pack("!BB", 0x8A, len(data)) + data); continue
            if op != 1:
                continue
            try:
                m = json.loads(data.decode("utf8"))
            except Exception:
                continue
            t = m.get("t")
            if t == "join" and p.room is None:
                room = clean(m.get("room", "genel"), 24).lower() or "genel"
                if len(rooms.get(room, {})) >= MAX_PER_ROOM:
                    send(p, {"t": "full"}); continue
                p.name = clean(m.get("name", ""), 18) or f"Sürücü {p.id}"
                col = str(m.get("color", ""))
                if len(col) == 7 and col[0] == "#":
                    p.color = col
                p.room = room
                rooms.setdefault(room, {})
                send(p, {"t": "welcome", "id": p.id, "room": room,
                         "players": [info(o) for o in rooms[room].values()]})
                rooms[room][p.id] = p
                broadcast(room, {"t": "join", "p": info(p)}, skip=p)
                print(f"[+] {p.name} -> oda '{room}' ({len(rooms[room])} oyuncu)")
            elif t == "s" and p.room:
                s = m.get("s")
                if isinstance(s, list) and len(s) == 7:
                    try:
                        p.state = [round(float(v), 3) for v in s]
                        p.last = time.time()
                    except (TypeError, ValueError):
                        pass
            elif t == "chat" and p.room:
                txt = clean(m.get("m", ""), 120)
                if txt:
                    broadcast(p.room, {"t": "chat", "id": p.id, "name": p.name, "m": txt})
            elif t == "color" and p.room:
                col = str(m.get("color", ""))
                if len(col) == 7 and col[0] == "#":
                    p.color = col
                    broadcast(p.room, {"t": "color", "id": p.id, "color": col})
    except (asyncio.IncompleteReadError, ConnectionError, asyncio.TimeoutError, OSError):
        pass
    finally:
        if p.room and p.id in rooms.get(p.room, {}):
            del rooms[p.room][p.id]
            broadcast(p.room, {"t": "leave", "id": p.id})
            print(f"[-] {p.name} odadan ayrıldı '{p.room}'")
            if not rooms[p.room]:
                del rooms[p.room]
        p.queue.put_nowait(None) if not p.queue.full() else None
        wtask.cancel()
        try:
            writer.close()
        except Exception:
            pass


async def tick_loop():
    while True:
        await asyncio.sleep(TICK)
        for room, ps in list(rooms.items()):
            if len(ps) < 2:
                continue
            snap = [[p.id] + p.state for p in ps.values() if p.state]
            if not snap:
                continue
            broadcast(room, {"t": "w", "ps": snap})


# ------------------------------------------------------------------ HTTP
async def handle(reader, writer):
    try:
        head = await asyncio.wait_for(reader.readuntil(b"\r\n\r\n"), timeout=15)
    except Exception:
        writer.close(); return
    lines = head.decode("latin1").split("\r\n")
    try:
        method, path, _ = lines[0].split(" ", 2)
    except ValueError:
        writer.close(); return
    hdr = {}
    for ln in lines[1:]:
        if ":" in ln:
            k, v = ln.split(":", 1); hdr[k.strip().lower()] = v.strip()
    path = urllib.parse.unquote(path.split("?", 1)[0])
    if path == "/ws" and "websocket" in hdr.get("upgrade", "").lower():
        await handle_ws(reader, writer, hdr.get("sec-websocket-key", ""))
        return
    if path == "/health":
        body = json.dumps({"ok": True, "rooms": {k: len(v) for k, v in rooms.items()}}).encode()
        writer.write(b"HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: "
                     + str(len(body)).encode() + b"\r\nConnection: close\r\n\r\n" + body)
        await writer.drain(); writer.close(); return
    if path.endswith("/"):
        path += "index.html"
    fp = os.path.normpath(os.path.join(ROOT, path.lstrip("/")))
    if not fp.startswith(ROOT) or not os.path.isfile(fp):
        body = b"404"
        writer.write(b"HTTP/1.1 404 Not Found\r\nContent-Length: 3\r\nConnection: close\r\n\r\n" + body)
    else:
        body = open(fp, "rb").read()
        ctype = mimetypes.guess_type(fp)[0] or "application/octet-stream"
        if ctype.startswith("text/") or ctype.endswith(("javascript", "json")):
            ctype += "; charset=utf-8"
        cache = "no-cache" if fp.endswith((".html", ".js", ".css")) else "public, max-age=3600"
        writer.write((f"HTTP/1.1 200 OK\r\nContent-Type: {ctype}\r\nContent-Length: {len(body)}\r\n"
                      f"Cache-Control: {cache}\r\nConnection: close\r\n\r\n").encode())
        if method != "HEAD":
            writer.write(body)
    try:
        await writer.drain()
    finally:
        writer.close()


async def main():
    server = await asyncio.start_server(handle, HOST, PORT)
    asyncio.create_task(tick_loop())
    print(f"MKPaşa Turu sunucusu çalışıyor:  http://localhost:{PORT}")
    print("Aynı ağdaki arkadaşlar için: http://<bu-bilgisayarın-IP-adresi>:%d" % PORT)
    async with server:
        await server.serve_forever()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        pass
