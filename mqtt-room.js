// Zero-dependency MQTT 3.1.1 over WSS + BroadcastChannel bridge for serverless multiplayer rooms
// Works on static GitHub Pages, mobile 4G/5G, and same-browser multi-tab testing.

const BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt'
];

const TOPIC_PREFIX = 'larpou-br/v2/r';
const encoder = new TextEncoder();
const decoder = new TextDecoder();

// ===== Exported MQTT 3.1.1 binary helpers (testable in Node) =====
export function encodeRemainingLength(len) {
  const out = [];
  let x = len;
  do {
    let encodedByte = x % 128;
    x = Math.floor(x / 128);
    if (x > 0) encodedByte |= 128;
    out.push(encodedByte);
  } while (x > 0);
  return out;
}

export function decodeRemainingLength(buf, offset = 1) {
  let multiplier = 1;
  let value = 0;
  let bytesRead = 0;
  let encodedByte;
  do {
    if (offset + bytesRead >= buf.length) return null; // incomplete
    encodedByte = buf[offset + bytesRead];
    value += (encodedByte & 127) * multiplier;
    multiplier *= 128;
    bytesRead += 1;
    if (bytesRead > 4) throw new Error('Malformed MQTT remaining length');
  } while ((encodedByte & 128) !== 0);
  return { length: value, bytesRead };
}

function encodeString(str) {
  const bytes = encoder.encode(String(str));
  const out = new Uint8Array(2 + bytes.length);
  out[0] = (bytes.length >> 8) & 0xff;
  out[1] = bytes.length & 0xff;
  out.set(bytes, 2);
  return out;
}

function concatBytes(...arrays) {
  let total = 0;
  for (const a of arrays) total += a.length;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const a of arrays) {
    out.set(a, pos);
    pos += a.length;
  }
  return out;
}

function wrapPacket(headerByte, body) {
  const rem = encodeRemainingLength(body.length);
  const out = new Uint8Array(1 + rem.length + body.length);
  out[0] = headerByte;
  out.set(rem, 1);
  out.set(body, 1 + rem.length);
  return out;
}

export function buildConnectPacket(clientId, keepAliveSec = 45) {
  // Variable header: Protocol Name ("MQTT"), Level (4 = 3.1.1), Flags (0x02 clean session), KeepAlive
  const vh = new Uint8Array([
    0x00, 0x04, 0x4d, 0x51, 0x54, 0x54, // "MQTT"
    0x04, // MQTT 3.1.1
    0x02, // Clean Session
    (keepAliveSec >> 8) & 0xff,
    keepAliveSec & 0xff
  ]);
  const body = concatBytes(vh, encodeString(clientId));
  return wrapPacket(0x10, body);
}

export function buildSubscribePacket(packetId, topics) {
  const pid = new Uint8Array([(packetId >> 8) & 0xff, packetId & 0xff]);
  const parts = [pid];
  for (const t of topics) {
    parts.push(encodeString(t), new Uint8Array([0x00])); // QoS 0
  }
  return wrapPacket(0x82, concatBytes(...parts));
}

export function buildPublishPacket(topic, payloadStr) {
  const t = encodeString(topic);
  const p = encoder.encode(payloadStr);
  return wrapPacket(0x30, concatBytes(t, p)); // QoS 0, retain false
}

export function buildPingReqPacket() {
  return new Uint8Array([0xc0, 0x00]);
}

export function buildDisconnectPacket() {
  return new Uint8Array([0xe0, 0x00]);
}

export function parseIncomingBuffer(buf) {
  const packets = [];
  let offset = 0;
  while (offset < buf.length) {
    if (buf.length - offset < 2) break;
    const header = buf[offset];
    const type = (header >> 4) & 0x0f;
    const rem = decodeRemainingLength(buf, offset + 1);
    if (!rem) break;
    const packetStart = offset + 1 + rem.bytesRead;
    const packetEnd = packetStart + rem.length;
    if (buf.length < packetEnd) break;

    if (type === 2) {
      // CONNACK
      const returnCode = rem.length >= 2 ? buf[packetStart + 1] : 0;
      packets.push({ type: 'CONNACK', returnCode });
    } else if (type === 3) {
      // PUBLISH
      const qos = (header >> 1) & 0x03;
      const tLen = (buf[packetStart] << 8) | buf[packetStart + 1];
      const tStart = packetStart + 2;
      const topic = decoder.decode(buf.subarray(tStart, tStart + tLen));
      const payloadStart = tStart + tLen + (qos > 0 ? 2 : 0);
      const payload = decoder.decode(buf.subarray(payloadStart, packetEnd));
      packets.push({ type: 'PUBLISH', topic, payload });
    } else if (type === 9) {
      packets.push({ type: 'SUBACK' });
    } else if (type === 13) {
      packets.push({ type: 'PINGRESP' });
    }
    offset = packetEnd;
  }
  return { packets, remaining: buf.subarray(offset) };
}

// ===== RoomClient =====
export class RoomClient {
  constructor() {
    this.ws = null;
    this.bc = null;
    this.roomCode = '';
    this.playerId = '';
    this.clientId = `lp_${Math.random().toString(36).slice(2, 10)}`;
    this.packetId = 1;
    this.seq = 0;
    this.brokerIndex = 0;
    this.pingTimer = null;
    this.reconnectTimer = null;
    this.closed = true;
    this.rxBuf = new Uint8Array(0);
    this.seenIds = new Set();
    this.seenQueue = [];
    this.status = 'idle'; // idle | connecting | online | reconnecting | local-only
    this.statusListeners = new Set();
    this.messageListeners = new Set();
    this.attempts = 0;
  }

  onStatus(cb) {
    this.statusListeners.add(cb);
    cb(this.status);
    return () => this.statusListeners.delete(cb);
  }

  onMessage(cb) {
    this.messageListeners.add(cb);
    return () => this.messageListeners.delete(cb);
  }

  emitStatus(next) {
    if (this.status === next) return;
    this.status = next;
    for (const cb of this.statusListeners) {
      try { cb(next); } catch {}
    }
  }

  markSeen(mid) {
    if (!mid) return false;
    if (this.seenIds.has(mid)) return true;
    this.seenIds.add(mid);
    this.seenQueue.push(mid);
    if (this.seenQueue.length > 500) {
      const oldest = this.seenQueue.shift();
      this.seenIds.delete(oldest);
    }
    return false;
  }

  handleEnvelope(channel, rawJson) {
    let env;
    try {
      env = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
    } catch {
      return;
    }
    if (!env || typeof env !== 'object') return;
    if (env.from === this.playerId && env.mid && this.seenIds.has(env.mid)) return;
    if (env.mid && this.markSeen(env.mid)) return;

    for (const cb of this.messageListeners) {
      try {
        cb({ channel, target: env.target || null, from: env.from || null, data: env.data });
      } catch (e) {
        console.error('RoomClient listener error:', e);
      }
    }
  }

  getTopics() {
    const base = `${TOPIC_PREFIX}/${this.roomCode}`;
    return {
      pub: `${base}/pub`,
      act: `${base}/act`,
      priv: `${base}/priv/${this.playerId}`
    };
  }

  connect(roomCode, playerId) {
    this.disconnect();
    this.roomCode = String(roomCode).trim().toUpperCase();
    this.playerId = String(playerId);
    this.closed = false;
    this.attempts = 0;
    this.brokerIndex = 0;
    this.seenIds.clear();
    this.seenQueue = [];

    // Same-browser BroadcastChannel bridge (instant tab-to-tab + offline fallback)
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        this.bc = new BroadcastChannel(`larpou-room-${this.roomCode}`);
        this.bc.onmessage = (event) => {
          const msg = event.data;
          if (!msg || !msg.channel || !msg.envelope) return;
          if (msg.channel === 'priv' && msg.target !== this.playerId) return;
          this.handleEnvelope(msg.channel, msg.envelope);
        };
      }
    } catch {
      this.bc = null;
    }

    this.emitStatus('connecting');
    this.openSocket();
  }

  openSocket() {
    if (this.closed) return;
    const url = BROKERS[this.brokerIndex % BROKERS.length];
    this.rxBuf = new Uint8Array(0);

    let ws;
    try {
      ws = new WebSocket(url, ['mqtt']);
      ws.binaryType = 'arraybuffer';
    } catch {
      this.scheduleReconnect();
      return;
    }
    this.ws = ws;

    const connectTimeout = setTimeout(() => {
      if (ws.readyState !== WebSocket.OPEN) {
        try { ws.close(); } catch {}
      }
    }, 6500);

    ws.onopen = () => {
      clearTimeout(connectTimeout);
      try {
        ws.send(buildConnectPacket(this.clientId, 45));
      } catch {
        try { ws.close(); } catch {}
      }
    };

    ws.onmessage = (event) => {
      try {
        const chunk = new Uint8Array(event.data);
        this.rxBuf = concatBytes(this.rxBuf, chunk);
        const { packets, remaining } = parseIncomingBuffer(this.rxBuf);
        this.rxBuf = remaining;

        for (const pkt of packets) {
          if (pkt.type === 'CONNACK') {
            if (pkt.returnCode === 0) {
              this.attempts = 0;
              const t = this.getTopics();
              const pid = (this.packetId++ % 65500) + 1;
              ws.send(buildSubscribePacket(pid, [t.pub, t.act, t.priv]));
              this.emitStatus('online');
              this.startPing();
            } else {
              try { ws.close(); } catch {}
            }
          } else if (pkt.type === 'PUBLISH') {
            const t = this.getTopics();
            const ch = pkt.topic === t.pub ? 'pub' : pkt.topic === t.act ? 'act' : pkt.topic === t.priv ? 'priv' : null;
            if (ch) this.handleEnvelope(ch, pkt.payload);
          }
        }
      } catch {
        // ignore malformed chunk
      }
    };

    ws.onerror = () => {
      clearTimeout(connectTimeout);
    };

    ws.onclose = () => {
      clearTimeout(connectTimeout);
      this.stopPing();
      if (this.ws === ws) this.ws = null;
      if (!this.closed) {
        this.scheduleReconnect();
      }
    };
  }

  startPing() {
    this.stopPing();
    this.pingTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        try { this.ws.send(buildPingReqPacket()); } catch {}
      }
    }, 25000);
  }

  stopPing() {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  scheduleReconnect() {
    if (this.closed) return;
    this.attempts += 1;
    this.brokerIndex += 1;
    this.emitStatus(this.attempts >= 2 ? 'local-only' : 'reconnecting');
    const delay = Math.min(12000, 1400 * Math.pow(1.4, Math.min(this.attempts, 5)));
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = setTimeout(() => this.openSocket(), delay);
  }

  sendRaw(channel, topic, target, data) {
    const mid = `${this.clientId}_${++this.seq}_${Date.now()}`;
    const envelope = { mid, from: this.playerId, target: target || null, data };
    const json = JSON.stringify(envelope);

    // Mirror locally via BroadcastChannel so multi-tab works instantly too
    if (this.bc) {
      try {
        this.bc.postMessage({ channel, target: target || null, envelope });
      } catch {}
    }

    // Publish over MQTT WebSocket if connected
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(buildPublishPacket(topic, json));
      } catch {}
    }
    return mid;
  }

  publishPublic(data) {
    const t = this.getTopics();
    return this.sendRaw('pub', t.pub, null, data);
  }

  publishAction(data) {
    const t = this.getTopics();
    return this.sendRaw('act', t.act, null, data);
  }

  publishPrivate(targetPlayerId, data) {
    const topic = `${TOPIC_PREFIX}/${this.roomCode}/priv/${targetPlayerId}`;
    return this.sendRaw('priv', topic, targetPlayerId, data);
  }

  disconnect() {
    this.closed = true;
    this.stopPing();
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    if (this.ws) {
      try {
        if (this.ws.readyState === WebSocket.OPEN) {
          this.ws.send(buildDisconnectPacket());
        }
        this.ws.close();
      } catch {}
      this.ws = null;
    }
    if (this.bc) {
      try { this.bc.close(); } catch {}
      this.bc = null;
    }
    this.emitStatus('idle');
  }
}
