// そうびの 札の 絵（武器・よろい・たて・頭・アクセサリー）を 画面に 出す
//   gearIcon(id, size) → <img>。すぐに かえる: まだ ない 絵は 灰色の りんかく、できたら 自分で 入れかわる（きえたり ちらついたり しない）
//   ・鍛えた 物（+3 など）・写しの 品は もとの 品の 絵。知らない id は 灰色の ふくろ
//   ・絵は 画面の うら（hero-worker.js を「gear」の 名前で もう 1つ）で かく。見えて いる 分だけ、あとから 見えた 物が 先
//     しばらく 仕事が なければ うらを 止めて メモリを かえす。うらが 使えない 機械は 手の あいた 時に 1まいずつ
//   ・おぼえて おくのは PNG（1まい 約8KB）。上限を こえたら、長く 使って いなくて 画面にも ない 物から すてる
import { ITEMS, lookBaseId } from '../../shared/data/items.js';

export const GEAR_TYPES = new Set(['weapon', 'armor', 'shield', 'head', 'acc']);
const PX = 168; // 絵の ドット（gear-icon-paint.js の ICON と おなじ。72px の 札を 2〜3ばいの 画面で）
const REST_MS = 15000, AT_ONCE = 2;
const mem = () => globalThis.navigator?.deviceMemory || 4;
export const capBytes = (m = mem()) => (m <= 2 ? 4 : m <= 4 ? 9 : 14) * 1048576;

// ───────────── 灰色の りんかく ─────────────
const SHAPE = {
  sword: 'M140 14 152 28 72 112 84 128 74 136 58 122 30 152 16 138 46 110 32 94 42 84 58 98Z',
  axe: 'M96 20C126 16 148 34 154 62L130 78 114 62 34 152 18 138 98 48 84 34Z',
  staff: 'M136 14a26 26 0 1 1-6 48L30 156 16 142 112 44a26 26 0 0 1 24-30Z',
  claw: 'M150 14 118 84 134 98 74 154 26 112 82 52 92 62 96 18 108 58Z',
  whip: 'M112 16h20v44h-8c10 40-20 64-50 52-34-14-22-64 14-62l-2 18c-16 0-20 24-4 28 20 4 32-14 28-36h-2ZM40 92l18 10c-4 20-2 34 8 48H46c-12-18-14-36-6-58Z',
  fan: 'M66 104C30 70 40 26 88 18c40-4 66 30 66 74l-62 26-26 38-16-10Z',
  round: 'M84 20a64 64 0 1 1 0 128 64 64 0 0 1 0-128Z',
  armor: 'M54 18h60l36 26-14 44-16-6 4 72H44l4-72-16 6-14-44Z',
  shield: 'M84 14 144 32 138 98 84 154 30 98 24 32Z',
  head: 'M24 108c0-60 26-84 60-84s60 24 60 84l12 22H12Z',
  acc: 'M84 14 110 34 98 56a48 48 0 1 1-28 0L58 34ZM84 76a28 28 0 1 0 0 56 28 28 0 0 0 0-56Z',
  bag: 'M64 20h40l-8 26c34 14 48 44 48 74 0 24-20 30-60 30s-60-6-60-30c0-30 14-60 48-74Z',
};
const CAT = { sword: 'sword', dagger: 'sword', axe: 'axe', staff: 'staff', spear: 'staff', bat: 'staff', claw: 'claw', whip: 'whip', fan: 'fan', boomerang: 'round' };
const ghosts = new Map();
export function ghostOf(id) {
  const it = ITEMS[id] || ITEMS[lookBaseId(id)], k = !it || !GEAR_TYPES.has(it.type) ? 'bag' : it.type === 'weapon' ? CAT[it.cat] || 'sword' : it.type;
  let u = ghosts.get(k);
  if (!u) ghosts.set(k, u = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${PX}" height="${PX}" viewBox="0 0 168 168"><path d="${SHAPE[k]}" fill="#8b90a6" fill-opacity=".34" stroke="#8b90a6" stroke-opacity=".7" stroke-width="5" stroke-linejoin="round" fill-rule="evenodd"/></svg>`)}`);
  return u;
}

// ───────────── つくる・おぼえる ─────────────
export class GearIcons {
  constructor(o = {}) {
    this.cap = o.cap || capBytes();
    this.makeWorker = o.makeWorker || gearWorker;
    this.paint = o.paint || (async (id) => (await import('./gear-icon-paint.js')).paintGear(id));
    this.url = o.url || ((b) => URL.createObjectURL(b));
    this.free = o.free || ((u) => URL.revokeObjectURL(u));
    this.done = new Map(); // もとの 品 → { url, size }（うしろほど 新しく 使った）
    this.none = new Set(); // 絵の ない 品
    this.bytes = 0;
    this.els = new Map(); // もとの 品 → まって いる img
    this.want = new Map(); // もとの 品（うしろほど 先に かく）
    this.busy = new Map();
    this.state = 'none'; // none → loading → ready / dead
    this.seen = null;
    this.stat = { made: 0, evicted: 0 };
  }
  // 画面に 入れる 絵
  icon(id, size = 72) {
    if (typeof document === 'undefined') return null;
    const im = document.createElement('img'), base = lookBaseId(id), has = GEAR_TYPES.has(ITEMS[base]?.type);
    im.className = 'gear-icon';
    im.alt = '';
    im.width = im.height = size;
    im.draggable = false;
    if (im.style) { im.style.width = im.style.height = `${size}px`; im.style.objectFit = 'contain'; }
    im.dataset.gear = base;
    const d = has && this.get(base);
    if (d) { im.src = d.url; return im; }
    im.src = ghostOf(id);
    if (has && !this.none.has(base)) this.watch(im);
    return im;
  }
  get(id) {
    const d = this.done.get(id);
    if (d) { this.done.delete(id); this.done.set(id, d); } // 新しく 使った 物を うしろへ
    return d;
  }
  // 見えたら たのむ・見えなく なったら（まだ なら）とりけす
  watch(im) {
    if (typeof IntersectionObserver === 'undefined') { this.ask(im); return; }
    this.seen ??= new IntersectionObserver((list) => { for (const e of list) { if (e.isIntersecting) this.ask(e.target); else this.drop(e.target); } }, { rootMargin: '160px' });
    this.seen.observe(im);
  }
  ask(im) {
    const id = im.dataset.gear, d = this.get(id);
    if (d) { this.show(im, d.url); return; }
    if (!this.els.has(id)) this.els.set(id, new Set());
    this.els.get(id).add(im);
    this.want.delete(id);
    if (!this.busy.has(id)) this.want.set(id, 1);
    this.later();
  }
  // 画面に 出る 前に たのんで おく（いま 見えて いる 物の あとで。はじめの 物ほど 先に かく）
  warm(ids) {
    const list = [...new Set(ids.map((id) => lookBaseId(id)))].filter((id) => GEAR_TYPES.has(ITEMS[id]?.type) && !this.done.has(id) && !this.none.has(id) && !this.busy.has(id) && !this.want.has(id));
    if (!list.length) return;
    this.want = new Map([...list.reverse().map((id) => [id, 1]), ...this.want]);
    this.later();
  }
  drop(im) {
    const id = im.dataset.gear, s = this.els.get(id);
    if (!s?.delete(im) || s.size) return;
    this.els.delete(id);
    this.want.delete(id);
  }
  later() { if (this.timer) return; this.timer = setTimeout(() => { this.timer = 0; this.tick(); }, 0); } // ひとまとめに 見えた 物を そろえて から
  next() { let id = null; for (const k of this.want.keys()) id = k; if (id !== null) this.want.delete(id); return id; }
  tick() {
    if (this.state === 'none' && this.want.size) this.start();
    if (this.state === 'loading') return;
    if (this.state === 'dead') { this.slow(); return; }
    while (this.busy.size < AT_ONCE && this.want.size) {
      const id = this.next();
      this.busy.set(id, 1);
      this.worker.postMessage({ id, gear: { id, size: PX } });
    }
    clearTimeout(this.rest);
    if (!this.busy.size && this.state === 'ready') this.rest = setTimeout(() => { if (!this.busy.size && !this.want.size) this.stop('none'); }, REST_MS);
  }
  start() {
    let w = null;
    try { w = this.makeWorker(); } catch { /* */ }
    if (!w) { this.state = 'dead'; return; }
    this.worker = w;
    this.state = 'loading';
    const dead = () => { if (this.worker !== w) return; for (const id of this.busy.keys()) this.want.set(id, 1); this.stop('dead'); this.tick(); };
    const t = setTimeout(() => { if (this.state === 'loading') dead(); }, 20000);
    w.onerror = dead;
    w.onmessage = (e) => {
      const m = e.data;
      if (m.ready) { clearTimeout(t); this.state = 'ready'; this.tick(); return; }
      this.busy.delete(m.id);
      this.take(m.id, m.f);
      this.tick();
    };
  }
  stop(s) { this.worker?.terminate?.(); this.worker = null; this.busy.clear(); this.state = s; }
  // うらが 使えない: 手の あいた 時に 1まいずつ
  slow() {
    if (this.busy.size || !this.want.size) return;
    const id = this.next();
    this.busy.set(id, 1);
    const go = async () => { let f = null; try { f = await this.paint(id); } catch { /* */ } this.busy.delete(id); await this.take(id, f); this.later(); };
    if (globalThis.requestIdleCallback) requestIdleCallback(go, { timeout: 400 }); else setTimeout(go, 30);
  }
  // できた 絵を うけとる
  async take(id, f) {
    if (!f || f.none) { this.none.add(id); this.forget(id); return; }
    let b = f.blob;
    if (!b) b = await pngOf(f);
    if (!b) { this.none.add(id); this.forget(id); return; }
    const url = this.url(b);
    this.stat.made++;
    this.keep(id, url, b.size || 9000);
    const s = this.els.get(id);
    this.els.delete(id);
    if (s) for (const im of s) this.show(im, url);
  }
  forget(id) { const s = this.els.get(id); this.els.delete(id); if (s) for (const im of s) this.seen?.unobserve(im); }
  // 絵の ひらき（デコード）が すんでから 入れかえる → 白く ちらつかない
  show(im, url) {
    this.seen?.unobserve(im);
    const put = () => { if (im.src !== url) im.src = url; };
    const t = document.createElement('img');
    t.src = url;
    if (t.decode) t.decode().then(put, put); else put();
  }
  keep(id, url, size) {
    this.done.set(id, { url, size });
    this.bytes += size;
    if (this.bytes <= this.cap) return;
    const live = new Set();
    if (typeof document !== 'undefined' && document.querySelectorAll) for (const e of document.querySelectorAll('img.gear-icon')) live.add(e.dataset.gear);
    for (const [k, d] of this.done) {
      if (this.bytes <= this.cap * 0.9) break;
      if (k === id || live.has(k)) continue;
      this.done.delete(k);
      this.bytes -= d.size;
      this.stat.evicted++;
      this.free(d.url);
    }
  }
}
async function pngOf(f) {
  try {
    const c = document.createElement('canvas');
    c.width = f.w; c.height = f.h;
    c.getContext('2d').putImageData(new ImageData(f.rgba, f.w, f.h), 0, 0);
    return await new Promise((ok) => c.toBlob(ok, 'image/png'));
  } catch { return null; }
}
function gearWorker() {
  if (typeof Worker === 'undefined') return null;
  const here = new URL(import.meta.url); // 版（?v=）を そろえる
  return new Worker(new URL(`./hero-worker.js${here.search}`, here), { type: 'module', name: 'gear' });
}

let icons = null;
export const gearIcons = () => (icons ??= new GearIcons());
export const gearIcon = (id, size = 72) => gearIcons().icon(id, size);
