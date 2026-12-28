// サーバーとの つうしん
// ・家族サーバーが あれば WebSocket で つなぐ
// ・なければ ブラウザの なかで サーバーを うごかす（ひとりモード）

import { MAPS } from '../shared/maps/index.js';
import { knownChapter } from '../shared/screen-maps.js';
import { PART6_C18B_OPEN } from '../shared/maps/c18b-flags.js';
import { PART6_C18C_OPEN } from '../shared/maps/c18c-flags.js';
import { SIDE_STARS } from '../shared/data/famact.js';

export class Net {
  constructor() {
    this.handlers = new Set();
    this.mode = 'offline';
    this.status = 'connecting';
    this.statusHandlers = new Set();
  }

  static async create() {
    const net = new Net();
    const server = await detectServer();
    if (server) {
      net.mode = 'server';
      net.family = server.family;
      net.urls = Array.isArray(server.urls) ? server.urls : [];
      net.site = server.site || '';
      // 外出先からも 開ける アドレス（Tailscale Funnel の https）
      net.public = /^https:\/\//i.test(server.public || '') ? server.public : '';
      net.version = server.version || '';
      net.connectWS();
      watchDownPage(net.site);
      // iPhone: アプリに もどってきたら すぐに つなぎなおす（きれた つなぎが のこっている ことも ある）
      document.addEventListener('visibilitychange', () => { net.send({ t: 'vis', hidden: document.hidden }); net.onVisible(); });
      addEventListener('pageshow', () => net.onVisible());
    } else {
      net.mode = 'offline';
      const { startOffline } = await import('./offline.js');
      net.local = startOffline((msg) => net.deliver(msg));
      net.setStatus('ok');
    }
    return net;
  }

  on(fn) {
    this.handlers.add(fn);
    return () => this.handlers.delete(fn);
  }

  onStatus(fn) {
    this.statusHandlers.add(fn);
  }

  setStatus(s) {
    this.status = s;
    for (const fn of this.statusHandlers) fn(s);
  }

  deliver(msg) {
    for (const fn of [...this.handlers]) {
      try {
        fn(msg);
      } catch (e) {
        console.error('handler error', msg.t, e);
      }
    }
  }

  send(msg) {
    // 第137回 T: 'self' を 軽い 形（shared/slim-self.js）で うけとれる 画面だと 知らせる
    // maps … この 画面が 知って いる いちばん 新しい 章（shared/screen-maps.js）
    if (msg.t === 'hello') msg = { ...msg, slim: 1, note: 1, maps: knownChapter(MAPS), c18b: PART6_C18B_OPEN ? 1 : 0, c18c: PART6_C18C_OPEN ? 1 : 0, fd: 1, side: 1, sideLv: SIDE_STARS.length, race: 1, tennis: 2, my: 1, night: 2, warpAsk: 1, fdz: 2, kit: 1, calm: 1 };
    if (this.mode === 'offline') {
      this.local?.send(msg);
      return;
    }
    if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(msg));
  }

  connectWS() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${location.host}/ws`);
    this.ws = ws;
    this.setStatus('connecting');
    ws.onopen = () => {
      this.retry = 0;
      this.setStatus('ok');
      this.deliver({ t: '_open' });
    };
    ws.onmessage = (e) => {
      this.lastMsgAt = Date.now();
      let msg;
      try {
        msg = JSON.parse(e.data);
      } catch {
        return;
      }
      if (msg.t === 'pong' && msg.at > 0) this.rtt = Math.max(0, Date.now() - msg.at); // つぎの ping で サーバーへ
      this.deliver(msg);
    };
    ws.onclose = () => {
      if (this.ws !== ws) return;
      this.setStatus('lost');
      this.deliver({ t: '_close' });
      const wait = Math.min(8000, 800 * 2 ** (this.retry || 0));
      this.retry = (this.retry || 0) + 1;
      clearTimeout(this.retryTimer);
      this.retryTimer = setTimeout(() => this.connectWS(), wait);
    };
    ws.onerror = () => {};
    // こまめに ping（スマホの スリープ たいさく）
    clearInterval(this.pingTimer);
    this.pingTimer = setInterval(() => this.send({ t: 'ping', at: Date.now(), ...(this.rtt >= 0 ? { rtt: this.rtt } : {}) }), 10000);
  }

  onVisible() {
    if (document.hidden || this.mode !== 'server') return;
    const ws = this.ws;
    if (!ws || ws.readyState >= 2) {
      clearTimeout(this.retryTimer);
      this.retry = 0;
      this.connectWS();
      return;
    }
    if (ws.readyState !== 1) return;
    // へんじが なければ きれている → すぐ つなぎなおす
    const at = Date.now();
    this.send({ t: 'ping', at });
    setTimeout(() => {
      if (this.ws !== ws || (this.lastMsgAt || 0) >= at) return;
      this.ws = null;
      try { ws.close(); } catch { /* */ }
      this.setStatus('lost');
      this.deliver({ t: '_close' });
      this.retry = 0;
      this.connectWS();
    }, 3500);
  }
}

// 家の PC が 止まっている 時に 開いても、ひとりで遊ぶサイトへの 案内が 出る ように する（sw.js）
// https（Tailscale Funnel）や この PC（localhost）で 開いた 時だけ 使える（ブラウザの きまり）
function watchDownPage(site) {
  try {
    if (!globalThis.isSecureContext || !navigator.serviceWorker) return;
    const q = /^https:\/\//i.test(site || '') ? `?site=${encodeURIComponent(site)}` : '';
    navigator.serviceWorker.register(`sw.js${q}`).catch(() => {});
  } catch { /* */ }
}

// 外出先（Tailscale Funnel の https）からは、こたえが 来るまで 時間が かかる ことが ある（スマホの 4G など）。
// その ときは 長めに まって、とぎれたら やり直す。この PC・家の Wi-Fi・ひとりで遊ぶサイト（404 が すぐ 返る）は 今までどおり
async function detectServer() {
  if (!/^https?:$/.test(location.protocol)) return null;
  const remote = location.protocol === 'https:' && !/^(localhost|127\.|\[::1\])/.test(location.hostname);
  const tries = remote ? 3 : 1;
  const ms = remote ? 6000 : 1500;
  for (let i = 0; i < tries; i++) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), ms);
      const r = await fetch('api/info', { signal: ctrl.signal, cache: 'no-store' });
      clearTimeout(t);
      if (!r.ok) return null;
      const j = await r.json();
      return j && j.app === 'kizuna' && j.server ? j : null;
    } catch {
      if (i < tries - 1) await new Promise((ok) => setTimeout(ok, 800));
    }
  }
  return null;
}
