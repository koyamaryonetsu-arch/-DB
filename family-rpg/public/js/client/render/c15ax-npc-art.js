// 第5部 第1章 第1幕（第150回 物語の 係）の 小物の 絵: 発見帳の 花・虫・魚（10）・流木・煙・四角い 足跡。絵の 係の 絵（c15a-npc-art.js）が ない 間の かわり（paintC15aStub）も ここ
// ※ ネタバレ注意（docs/plan-part5.md）
import { Painter } from './pixel.js';

const G = '#3f8a4a', GL = '#6cc06a';
const stem = (p, y0 = 9) => { p.vline(8, y0, 16, G); p.rect(5, 13, 3, 1, GL); p.rect(9, 12, 3, 1, GL); };
const FLOWERS = {
  // ラッパの 形（ゆれると 音の 線）
  flower1: (p, f) => { stem(p); p.ellipse(8, 6, 5, 4, '#e8604a'); p.ellipse(8, 5, 4, 2.6, '#ff9a6a'); p.ellipse(8, 4.6, 2, 1.2, '#7a2430'); if (f % 2) { p.set(2, 2, '#fff4c8'); p.set(14, 2, '#fff4c8'); p.set(8, 0, '#fff4c8'); } },
  // 顔より 大きい 花（中で 虫が ねて いる）
  flower2: (p) => { stem(p, 11); for (const [x, y] of [[4, 4], [12, 4], [3, 9], [13, 9], [8, 2], [8, 11]]) p.ellipse(x, y, 3.4, 3, '#f4a0c8'); p.ellipse(8, 7, 4, 3.6, '#ffe07a'); p.ellipse(8, 8, 2, 1.2, '#7a5ac0'); p.set(7, 8, '#fff'); },
  // さわると しゃらん（鈴の 花）
  flower3: (p, f) => { stem(p, 3); for (const [x, y] of [[4, 6], [12, 6], [5, 10], [11, 10]]) { p.ellipse(x + (f % 2 ? 0.6 : 0), y, 2, 2.2, '#c8d8ff'); p.set(x, y + 2, '#fff8c0'); } p.ellipse(8, 3, 2, 2, '#e8f0ff'); },
  // 貝の てっぺんの 花
  flower4: (p, f) => { p.ellipse(8, 15, 5, 1.6, '#d8b8a8'); stem(p, 8); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; p.ellipse(8 + Math.cos(a) * 3.4, 6 + Math.sin(a) * 3.2, 2, 2, '#ffffff'); } p.ellipse(8, 6, 1.8, 1.8, f % 2 ? '#ffe89a' : '#ffd24a'); },
};
const BUGS = {
  // せんべいの 虫
  bug1: (p, f) => { p.ellipse(8, 11, 6.4, 4, '#a8683c'); p.ellipse(8, 10.4, 5.4, 3.2, '#d89a5a'); for (const [x, y] of [[5, 10], [9, 9], [11, 11], [7, 12]]) p.set(x, y, '#7a4420'); p.set(2, 7 - (f % 2), '#4a2a18'); p.set(4, 6, '#4a2a18'); },
  // 羽が 4色
  bug2: (p, f) => { const w = f % 2 ? 3 : 4; p.ellipse(8 - w, 6, w, 3, '#58b0f0'); p.ellipse(8 + w, 6, w, 3, '#ffb84a'); p.ellipse(8 - w + 1, 11, w - 1, 2.4, '#7ad07a'); p.ellipse(8 + w - 1, 11, w - 1, 2.4, '#f08ab0'); p.rect(8, 4, 1, 9, '#3a2a40'); },
  // 火の粉の 虫（夜だけ）
  bug3: (p, f) => { for (const [x, y, k] of [[8, 7, 0], [3, 11, 1], [13, 12, 0]]) { p.ellipse(x, y, 2.6, 2.6, (f + k) % 2 ? 'rgba(255,180,80,0.5)' : 'rgba(255,220,120,0.35)'); p.ellipse(x, y, 1.1, 1.1, '#fff0a8'); } },
};
const fish = (c, l, more) => (p, f) => { const x = f % 2; p.ellipse(8, 14, 6.6, 2.2, 'rgba(180,240,255,0.55)'); p.ellipse(7 + x, 9, 5, 3.4, c); p.ellipse(7 + x, 8, 4, 1.8, l); p.rect(12 + x, 7, 2, 1, c); p.rect(12 + x, 10, 2, 1, c); p.rect(11 + x, 8, 2, 2, c); p.set(4 + x, 8, '#20303a'); more(p, x); };
const FISH = {
  fish1: fish('#f0c04a', '#ffe48a', (p, x) => { for (const q of [6, 8, 10]) p.vline(q + x, 6, 11, '#3a5ab0'); }),
  fish2: fish('#5ab08a', '#a0e0b8', (p, x) => { for (const q of [5, 9]) { p.vline(q + x, 12, 14, '#3a7a5a'); p.set(q - 1 + x, 14, '#3a7a5a'); } }),
  fish3: fish('#cfeaf2', '#eafaff', (p, x) => { p.hline(4 + x, 10 + x, 9, '#7a9ab0'); for (const q of [5, 7, 9]) p.vline(q + x, 8, 10, '#7a9ab0'); p.set(8 + x, 11, '#e87a5a'); }),
};
function wood() { const p = new Painter(18, 12); p.rect(2, 6, 14, 4, '#a88860'); p.hline(2, 15, 6, '#d8bc92'); p.hline(3, 15, 9, '#7a5c3a'); p.ellipse(2.5, 7.6, 1.6, 2, '#e0c8a0'); p.set(2, 8, '#a88860'); p.rect(9, 3, 2, 3, '#a88860'); p.set(9, 3, '#d8bc92'); return { p, oc: '#3a2a1c' }; }
function smoke(f) { const p = new Painter(20, 44); for (let i = 0; i < 9; i++) { const y = 40 - ((i * 5 + (f % 2) * 2.5) % 42), t = (40 - y) / 42; p.ellipse(10 + Math.sin(y / 6) * (1 + t * 3), y, 2 + t * 3, 2 + t * 2, `rgba(236,240,246,${(0.75 - t * 0.55).toFixed(2)})`); } return { p, oc: null }; }
// 四角い 足跡（だれの 物かは だれも 言わない）
function iron() { const p = new Painter(18, 24); p.rect(2, 2, 14, 12, '#9a8a8e'); p.rect(3, 3, 12, 10, '#6e6066'); p.rect(4, 16, 10, 6, '#9a8a8e'); p.rect(5, 17, 8, 4, '#6e6066'); for (const [x, y] of [[4, 4], [13, 4], [4, 11], [13, 11]]) p.set(x, y, '#4a4046'); return { p, oc: null }; }
// 小さな 三本指の 足跡（攻めの クエスト「夜食どろぼうの足跡」）
function track() { const p = new Painter(24, 18), C = '#a8855a', D = '#8a6a44'; for (const [x, y] of [[4, 13], [11, 8], [18, 4]]) { p.rect(x, y, 3, 3, C); p.hline(x, x + 2, y + 2, D); for (const [a, b] of [[-1, -2], [1, -3], [3, -2]]) p.set(x + a, y + b, C); p.set(x + 1, y - 2, D); } return { p, oc: null }; }
const small = (fn, f) => { const p = new Painter(17, 18); p.ellipse(8, 16.4, 4.5, 1.1, 'rgba(20,30,20,0.25)'); fn(p, f); return { p, oc: '#2a2430' }; };

export function paintC15axSpecial(kind, dir, f) {
  if (!kind.startsWith('c15ax_')) return null;
  const k = kind.slice(6);
  if (FLOWERS[k]) return small(FLOWERS[k], f);
  if (BUGS[k]) return small(BUGS[k], f);
  if (FISH[k]) return small(FISH[k], f);
  if (k === 'wood') return wood();
  if (k === 'smoke') return smoke(f);
  if (k === 'iron') return iron();
  if (k === 'track') return track();
  return null;
}
export const C15AX_SPECIALS = [...Object.keys(FLOWERS), ...Object.keys(BUGS), ...Object.keys(FISH), 'wood', 'smoke', 'iron', 'track'].map((k) => `c15ax_${k}`);

// ───── 絵の 係の 絵が ない 間の かわり ─────
const B = { d: '#3e7a68', b: '#5aa88e', l: '#8ad4b4', y: '#fff0c8', o: '#f0a85a' };
function buddy(dir, f, mood) {
  const p = new Painter(20, 18), k = f % 2, sit = mood === 'sit' || mood === 'nemui';
  const flip = dir === 'right', X = (x) => (flip ? 19 - x : x), R = (x, y, w, h, c) => p.rect(flip ? 20 - x - w : x, y, w, h, c), E = (x, y, rx, ry, c) => p.ellipse(X(x), y, rx, ry, c);
  E(16, 12, 3, 1.5, B.b); E(11, sit ? 13 : 11, 5, 3.8, B.b); E(11, sit ? 14.4 : 12.6, 3.6, 2, B.y);
  if (!sit) { R(8 - k, 14, 2, 3, B.d); R(13 + k, 14, 2, 3, B.d); }
  E(6, 8, 4.4, 4, B.b); E(8.4, 5.4, 3, 3.4, B.o); E(8.4, 5.6, 2, 2.4, '#ffd08a'); E(5.4, 7.6, 3.4, 3, B.b); E(4, 10, 2.4, 1.6, B.l);
  p.set(X(2), 7, '#fff6e0'); p.set(X(5), 3, '#fff6e0'); p.set(X(7), 3, '#fff6e0'); // 小さな つの 3本
  if (mood === 'nemui') p.hline(Math.min(X(4), X(5)), Math.max(X(4), X(5)), 8, '#20303a'); else { p.rect(flip ? X(5) : 4, 7, 2, 2, '#20303a'); p.set(X(4), 7, '#fff'); }
  if (mood === 'roar') p.ellipse(X(3), 11, 1.6, 1.4, '#c8484a');
  return { p, oc: '#1a2c30' };
}
function egg(crack) { const p = new Painter(14, 17); p.ellipse(7, 9.5, 5.4, 6.6, '#e8dcc0'); p.ellipse(6, 8, 3.6, 4.6, '#fbf4e0'); for (const [x, y] of [[4, 5], [9, 7], [6, 12], [10, 12]]) p.ellipse(x, y, 1.2, 1.1, '#6ab8a0'); if (crack) for (const [x, y] of [[4, 8], [5, 9], [6, 8], [7, 9], [8, 8], [9, 9], [10, 8]]) p.set(x, y, '#4a3a2a'); return { p, oc: '#3a2e24' }; }
function leaf() { const p = new Painter(92, 46); p.ellipse(45, 26, 42, 17, '#2f7a46'); p.ellipse(44, 24, 40, 15.4, '#4aa458'); p.ellipse(38, 20, 26, 7, '#78c662'); p.rect(4, 24, 84, 2, '#b0e684'); for (let i = 0; i < 7; i++) for (const d of [-1, 1]) for (let k = 0; k < 12; k++) p.set(16 + i * 10 + Math.round(k * 0.6), 25 + d * k, '#98d464'); return { p, oc: '#163e2c' }; }
function chizu(dir, f, mood) {
  const p = new Painter(16, 22), k = f % 2;
  p.rect(5, 18 - k, 2, 3, '#5a4030'); p.rect(9, 17 + k, 2, 3, '#5a4030'); p.rect(4, 11, 8, 7, '#4aa0a8'); p.hline(4, 11, 14, '#f0a040'); p.rect(12, 5, 3, 11, '#fff0cc'); p.vline(14, 5, 15, '#d8c090');
  p.ellipse(8, 8, 4.4, 4, '#f4d0a8');
  if (dir !== 'up') { p.rect(5, 7, 2, mood === 'warau' ? 1 : 2, '#20303a'); p.rect(9, 7, 2, mood === 'warau' ? 1 : 2, '#20303a'); if (mood === 'odoroku') p.rect(7, 10, 2, 2, '#a84a3a'); else p.hline(7, 9, 10, '#a86a4a'); }
  p.ellipse(8, 4, 7, 2, '#c89458'); p.rect(5, 1, 6, 3, '#dca868'); p.vline(11, 0, 3, '#e8506a'); p.vline(12, 0, 3, '#4a90d8');
  return { p, oc: '#3a2424' };
}
export function paintC15aStub(kind, dir, f) {
  if (!kind.startsWith('c15_')) return null;
  const [name, a = '', b = ''] = kind.slice(4).split('_'), mood = a === 'face' ? b : a;
  if (name === 'buddy') return buddy(mood === 'spin' ? ['left', 'right'][f % 2] : dir, f, mood);
  if (name === 'egg') return egg(mood === 'crack' || mood === 'hatch');
  if (name === 'leaf') return leaf();
  if (name === 'chizu') return chizu(dir, f, mood);
  return null;
}
