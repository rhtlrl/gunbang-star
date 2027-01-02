// 휴대폰 두 대를 잇는 부분 (체스 둘이 두기). 무료 공개 중계 서버 네 곳에 같이 붙어서, 하나가 쉬어도 이어져요
// ★ 공개 서버라서 누구나 볼 수 있어요. 말의 움직임만 보내고 이름이나 학교는 절대 보내지 않기!
const RELAYS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt'];
// topic: 방 주소, me: 내 번호, hear(말): 상대가 보낸 것, line(몇 곳에 붙었나)
function openRoom(topic, me, hear, line) {
  const enc = new TextEncoder(), dec = new TextDecoder(), live = new Map(); let shut = false; const timers = new Set();
  const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  const pack = (type, body) => { const n = []; let l = body.length; do { let x = l % 128; l = Math.floor(l / 128); if (l) x |= 128; n.push(x); } while (l); return new Uint8Array([type, ...n, ...body]); };
  const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); if (!shut) f(); }, ms); timers.add(t); };
  const count = () => line([...live.values()].filter(x => x.ok).length);
  function join(url, wait = 1500) {
    if (shut) return; let ws, buf = new Uint8Array(0), beat = 0; const old = live.get(url); if (old && old.ws.readyState < 2) return;
    try { ws = new WebSocket(url, 'mqtt'); } catch { return; } ws.binaryType = 'arraybuffer'; const x = { ws, ok: false, last: Date.now() }; live.set(url, x);
    later(() => { if (!x.ok && ws.readyState < 2) ws.close(); }, 9000);
    ws.onopen = () => ws.send(pack(0x10, [...str('MQTT'), 4, 2, 0, 40, ...str('gb' + me + Math.random().toString(36).slice(2, 8))]));
    ws.onmessage = e => {
      x.last = Date.now(); const a = new Uint8Array(e.data), b = new Uint8Array(buf.length + a.length); b.set(buf); b.set(a, buf.length); buf = b; if (buf.length > 60000) return ws.close();
      for (;;) {
        let n = 0, k = 1, m = 1, c; do { if (k >= buf.length) return; if (k > 4) return ws.close(); c = buf[k++]; n += (c & 127) * m; m *= 128; } while (c & 128); if (buf.length < k + n) return;
        const type = buf[0] >> 4, body = buf.slice(k, k + n); buf = buf.slice(k + n);
        if (type === 2) { if (body[1]) return ws.close(); ws.send(pack(0x82, [0, 1, ...str(topic), 0])); beat = setInterval(() => { if (Date.now() - x.last > 45000) return ws.close(); if (ws.readyState === 1) ws.send(new Uint8Array([0xC0, 0])); }, 15000); }
        else if (type === 9) { x.ok = true; wait = 1500; count(); }
        else if (type === 3 && body.length < 9000) { const t = (body[0] << 8) + body[1]; if (dec.decode(body.slice(2, 2 + t)) !== topic) continue; try { const o = JSON.parse(dec.decode(body.slice(2 + t))); if (o && typeof o === 'object' && o.id !== me) hear(o); } catch {} }
      }
    };
    ws.onclose = ws.onerror = () => { clearInterval(beat); ws.onclose = ws.onerror = null; try { ws.close(); } catch {} if (live.get(url) === x) live.delete(url); if (shut) return; count(); later(() => join(url, Math.min(wait * 2, 20000)), wait); };
  }
  RELAYS.forEach(u => join(u));
  const send = o => { const msg = pack(0x30, [...str(topic), ...enc.encode(JSON.stringify({ ...o, id: me }))]); for (const x of live.values()) if (x.ok && x.ws.readyState === 1) x.ws.send(msg); };
  return { send, wake() { RELAYS.forEach(u => { const x = live.get(u); if (x && Date.now() - x.last > 20000) x.ws.close(); else if (!x) join(u); }); }, close() { shut = true; timers.forEach(clearTimeout); for (const x of live.values()) { try { x.ws.close(); } catch {} } live.clear(); } };
}
