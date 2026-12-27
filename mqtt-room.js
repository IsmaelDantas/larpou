// Dual-homed MQTT 3.1.1 over WSS + BroadcastChannel bridge for rock-solid serverless multiplayer
// Connects to BOTH EMQX and HiveMQ simultaneously (zero split-brain!), queues outbound msgs until SUBACK,
// suppresses self-echoes, and auto-resyncs on visibilitychange/online.

const BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt'
];

const TOPIC_PREFIX = 'larpou-br/v3/r';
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
    if (offset + bytesRead >= buf.length) return null;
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

export function buildConnectPacket(clientId, keepAliveSec = 40) {
  const vh = new Uint8Array([
    0x00, 0x04, 0x4d, 0x51, 0x54, 0x54,
    0x04, // MQTT 3.1.1
    0x02, // Clean Session
    (keepAliveSec >> 8) & 0xff,
    keepAliveSec & 0xff
  ]);
  return wrapPacket(0x10, concatBytes(vh, encodeString(clientId)));
}

export function buildSubscribePacket(packetId, topics) {
  const pid = new Uint8Array([(packetId >> 8) & 0xff, packetId & 0xff]);
  const parts = [pid];
  for (const t of topics) parts.push(encodeString(t), new Uint8Array([0x00]));
  return wrapPacket(0x82, concatBytes(...parts));
}

export function buildPublishPacket(topic, payloadStr) {
  return wrapPacket(0x30, concatBytes(encodeString(topic), encoder.encode(payloadStr)));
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
      packets.push({ type: 'CONNACK', returnCode: rem.length >= 2 ? buf[packetStart + 1] : 0 });
    } else if (type === 3) {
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

// ===== Dual-homed RoomClient =====
export class RoomClient {
  constructor() {
    this.slots = [];
    this.bc = null;
    this.roomCode = '';
    this.playerId = '';
    this.baseClientId = `lp_${Math.random().toString(36).slice(2, 9)}`;
    this.packetId = 1;
    this.seq = 0;
    this.closed = true;
    this.seenIds = new Set();
    this.seenQueue = [];
    this.pendingQueue = [];
    this.status = 'idle'; // idle | connecting | online | reconnecting | local-only
    this.statusListeners = new Set();
    this.messageListeners = new Set();
    this.readyListeners = new Set();
    this.boundVisibility = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible' && !this.closed) {
        this.ensureAllConnected(true);
      }
    };
    this.boundOnline = () => {
      if (!this.closed) this.ensureAllConnected(true);
    };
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

  onReady(cb) {
    this.readyListeners.add(cb);
    return () => this.readyListeners.delete(cb);
  }

  emitStatus(next) {
    if (this.status === next) return;
    this.status = next;
    for (const cb of this.statusListeners) {
      try { cb(next); } catch {}
    }
  }

  emitReady(slotUrl) {
    for (const cb of this.readyListeners) {
      try { cb(slotUrl); } catch {}
    }
  }

  getOnlineBrokerCount() {
    return this.slots.filter((s) => s.subscribed && s.ws && s.ws.readyState === WebSocket.OPEN).length;
  }

  refreshStatus() {
    if (this.closed) {
      this.emitStatus('idle');
      return;
    }
    const onlineCount = this.getOnlineBrokerCount();
    if (onlineCount > 0) {
      this.emitStatus('online');
    } else if (this.slots.some((s) => s.attempts >= 2)) {
      this.emitStatus('local-only');
    } else if (this.slots.some((s) => s.attempts >= 1)) {
      this.emitStatus('reconnecting');
    } else {
      this.emitStatus('connecting');
    }
  }

  markSeen(mid) {
    if (!mid) return false;
    if (this.seenIds.has(mid)) return true;
    this.seenIds.add(mid);
    this.seenQueue.push(mid);
    if (this.seenQueue.length > 1000) {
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
    // Always deduplicate by mid (self-sent msgs are pre-marked in sendRaw)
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
    this.seenIds.clear();
    this.seenQueue = [];
    this.pendingQueue = [];

    // Same-browser BroadcastChannel bridge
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

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.boundVisibility);
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('online', this.boundOnline);
    }

    // Create dual-homed broker slots (connect to BOTH concurrently)
    this.slots = BROKERS.map((url, idx) => ({
      url,
      idx,
      clientId: `${this.baseClientId}_${idx}`,
      ws: null,
      rxBuf: new Uint8Array(0),
      subscribed: false,
      attempts: 0,
      pingTimer: null,
      reconnectTimer: null
    }));

    this.emitStatus('connecting');
    for (const slot of this.slots) {
      this.openSlot(slot);
    }
  }

  ensureAllConnected(emitReadyIfOnline = false) {
    if (this.closed) return;
    let alreadyOnline = false;
    for (const slot of this.slots) {
      if (!slot.ws || slot.ws.readyState === WebSocket.CLOSED || slot.ws.readyState === WebSocket.CLOSING) {
        clearTimeout(slot.reconnectTimer);
        slot.reconnectTimer = null;
        this.openSlot(slot);
      } else if (slot.subscribed && slot.ws.readyState === WebSocket.OPEN) {
        alreadyOnline = true;
      }
    }
    if (emitReadyIfOnline && alreadyOnline) {
      this.emitReady('resume');
    }
  }

  openSlot(slot) {
    if (this.closed) return;
    slot.rxBuf = new Uint8Array(0);
    slot.subscribed = false;

    let ws;
    try {
      ws = new WebSocket(slot.url, ['mqtt']);
      ws.binaryType = 'arraybuffer';
    } catch {
      this.scheduleSlotReconnect(slot);
      return;
    }
    slot.ws = ws;

    const connectTimeout = setTimeout(() => {
      if (ws.readyState !== WebSocket.OPEN || !slot.subscribed) {
        try { ws.close(); } catch {}
      }
    }, 7000);

    ws.onopen = () => {
      try {
        ws.send(buildConnectPacket(slot.clientId, 40));
      } catch {
        try { ws.close(); } catch {}
      }
    };

    ws.onmessage = (event) => {
      try {
        const chunk = new Uint8Array(event.data);
        slot.rxBuf = concatBytes(slot.rxBuf, chunk);
        const { packets, remaining } = parseIncomingBuffer(slot.rxBuf);
        slot.rxBuf = remaining;

        for (const pkt of packets) {
          if (pkt.type === 'CONNACK') {
            if (pkt.returnCode === 0) {
              const t = this.getTopics();
              const pid = (this.packetId++ % 65500) + 1;
              ws.send(buildSubscribePacket(pid, [t.pub, t.act, t.priv]));
            } else {
              try { ws.close(); } catch {}
            }
          } else if (pkt.type === 'SUBACK') {
            clearTimeout(connectTimeout);
            slot.attempts = 0;
            slot.subscribed = true;
            this.startSlotPing(slot);
            this.refreshStatus();
            this.flushPendingQueue(slot);
            this.emitReady(slot.url);
          } else if (pkt.type === 'PUBLISH') {
            const t = this.getTopics();
            const ch = pkt.topic === t.pub ? 'pub' : pkt.topic === t.act ? 'act' : pkt.topic === t.priv ? 'priv' : null;
            if (ch) this.handleEnvelope(ch, pkt.payload);
          }
        }
      } catch {}
    };

    ws.onerror = () => {
      clearTimeout(connectTimeout);
    };

    ws.onclose = () => {
      clearTimeout(connectTimeout);
      this.stopSlotPing(slot);
      slot.subscribed = false;
      if (slot.ws === ws) slot.ws = null;
      if (!this.closed) {
        this.scheduleSlotReconnect(slot);
      }
    };
  }

  startSlotPing(slot) {
    this.stopSlotPing(slot);
    slot.pingTimer = setInterval(() => {
      if (slot.ws && slot.ws.readyState === WebSocket.OPEN) {
        try { slot.ws.send(buildPingReqPacket()); } catch {}
      }
    }, 22000);
  }

  stopSlotPing(slot) {
    if (slot.pingTimer) {
      clearInterval(slot.pingTimer);
      slot.pingTimer = null;
    }
  }

  scheduleSlotReconnect(slot) {
    if (this.closed) return;
    slot.attempts += 1;
    this.refreshStatus();
    const delay = Math.min(10000, 1200 * Math.pow(1.4, Math.min(slot.attempts, 5)));
    clearTimeout(slot.reconnectTimer);
    slot.reconnectTimer = setTimeout(() => this.openSlot(slot), delay);
  }

  flushPendingQueue(slot) {
    if (!slot.subscribed || !slot.ws || slot.ws.readyState !== WebSocket.OPEN) return;
    const queue = this.pendingQueue;
    this.pendingQueue = [];
    for (const item of queue) {
      for (const s of this.slots) {
        if (s.subscribed && s.ws && s.ws.readyState === WebSocket.OPEN) {
          try { s.ws.send(buildPublishPacket(item.topic, item.json)); } catch {}
        }
      }
    }
  }

  sendRaw(channel, topic, target, data) {
    const mid = `${this.baseClientId}_${++this.seq}_${Date.now()}`;
    // CRITICAL: pre-mark own message ID so broker echoes never trigger self-handling!
    this.markSeen(mid);

    const envelope = { mid, from: this.playerId, target: target || null, data };
    const json = JSON.stringify(envelope);

    // Mirror locally via BroadcastChannel
    if (this.bc) {
      try {
        this.bc.postMessage({ channel, target: target || null, envelope });
      } catch {}
    }

    // Broadcast to ALL currently-subscribed MQTT broker slots
    let sentCount = 0;
    for (const slot of this.slots) {
      if (slot.subscribed && slot.ws && slot.ws.readyState === WebSocket.OPEN) {
        try {
          slot.ws.send(buildPublishPacket(topic, json));
          sentCount += 1;
        } catch {}
      }
    }

    // Queue if no broker is subscribed yet
    if (sentCount === 0 && !this.closed) {
      this.pendingQueue.push({ topic, json });
      if (this.pendingQueue.length > 24) this.pendingQueue.shift();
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
    this.pendingQueue = [];
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.boundVisibility);
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', this.boundOnline);
    }
    for (const slot of this.slots) {
      this.stopSlotPing(slot);
      clearTimeout(slot.reconnectTimer);
      slot.reconnectTimer = null;
      slot.subscribed = false;
      if (slot.ws) {
        try {
          if (slot.ws.readyState === WebSocket.OPEN) slot.ws.send(buildDisconnectPacket());
          slot.ws.close();
        } catch {}
        slot.ws = null;
      }
    }
    this.slots = [];
    if (this.bc) {
      try { this.bc.close(); } catch {}
      this.bc = null;
    }
    this.emitStatus('idle');
  }
}
