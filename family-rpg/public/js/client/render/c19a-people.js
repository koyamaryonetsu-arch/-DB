// 第6部 第2章 第1幕の 人たち ※ ネタバレ注意。体の 組み立ては c18b-npc-art.js、服と 頭は c18c-folk-art.js
//   名前: c19a_ + 人 + 形 + 気もち（_warau・_odoroku・_tojiru・_nayamu・_kuchi）。形の 一覧は docs/part6-c19a-art.md
//   hakobe ハコベ（草を 抜く 人。背中が いつも 丸い・土の ついた 大きな 手）・toyo トヨ・tsuyu ツユ・okumi オクミ
import { kit, renderNpc } from './c15-buddy-art.js';
import { HEADS18B, so, SK, HR, CANV } from './c18b-heads.js';
import { figure, stand, sit, V, LG, WOOD, ROPE, BOOT, BOOTB, IRON, TROB } from './c18b-npc-art.js';
import { dye, W, P0, F0, head, garb } from './c18c-folk-art.js';
const { sin, cos, PI } = Math;
const SOILH = so(['#4e3022', '#6c4632', '#8e6246', '#ac7e5a', '#c99c74', '#e8c49c'], '#2e1a14'), LEAFC = so(['#2c5234', '#3f7042', '#5a9152', '#7fb266', '#aed28a', '#dcefb8'], '#1a3322'), ROOTC = so(['#8c7a5c', '#b09c78', '#cfbd98', '#e6d8b6', '#f6edd4', '#ffffff'], '#54462f'), WET = dye('#4c4238'), PAPR = so(['#a89c84', '#c4b89e', '#ddd2b8', '#efe6cf', '#faf4e4', '#ffffff'], '#5a4c3c'), WATER = so(['#4f86a0', '#6ba4ba', '#8cc0d0', '#b2d9e2', '#d8eff2', '#ffffff'], '#315a70'), CUP = dye('#8fa8b4'), TUB = so(['#5c4028', '#7c5a3a', '#a07850', '#c09868', '#dcba8a', '#f4deb4'], '#33221a'), BLANK = dye('#b9a98c'), SILV = dye('#7f97aa'), SKYB = dye('#a9c0cc'), STRI = dye('#c65a44'), KASA = dye('#6a4a5c'), HOKI = dye('#b89858');
const min = Math.min;
const WHO = { // 体・頭・服
  hakobe: [{ ...P0, hk: 0.93, st: 0.32, nk: 0.2, hr: 2.5, ar: [2.9, 2.6, 2.3], old: 1, skin: SK.tan, glove: SOILH, slv: W.moss, roll: 1, trou: TROB, boot: BOOTB, slow: 1 }, { skin: SK.tan, hc: HR.iron, hs: 'short', br: 0.95, bt: 0.12, age: 1, eh: 0.82, jw: 1, cl: 0.2, nose: 1.15, blush: 0.16, iris: '#4a4030' }, { m: W.moss, vest: W.fawn, len: 6, r: 1.08, belt: ROPE, patch: W.sand }],
  toyo: [{ ...F0, hk: 0.88, st: 0.13, hr: 1.8, old: 1, skin: SK.pale, slv: SILV, cuff: W.cream, trou: SILV, slow: 1 }, { skin: SK.pale, hc: W.white, hs: 'bun', br: 0.55, bt: -0.3, age: 2, eh: 0.88, jw: 0.94, cl: 0.2, blush: 0.22, iris: '#4c5c6c' }, { m: SILV, len: 14.4, skirt: 1, shawl: W.ink, apron: W.cream }],
  tsuyu: [{ ...F0, hk: 0.68, hs: 1.26, hr: 2, ar: [2.4, 2.1, 1.8], skin: SK.pale, slv: SKYB, roll: 1, trou: SK.pale, boot: SK.pale, bs: 0.8 }, { skin: SK.pale, hc: HR.dark, hs: 'bob', br: 0.5, bt: -0.4, eh: 1.16, ew: 1, ir: 1.08, nose: 0.75, cl: -0.7, by: -0.4, blush: 0.16, iris: '#5a6f7c' }, { m: SKYB, len: 10, skirt: 1, belt: ROPE }],
  okumi: [{ ...F0, hk: 0.91, st: -0.02, skin: SK.tan, slv: W.cream, roll: 1, trou: W.ink, boot: BOOTB }, { skin: SK.tan, hc: HR.brown, hs: 'bun', hat: 'band', hm: STRI, br: 0.75, bt: 0.2, eh: 1.06, ew: 1.02, jw: 0.94, blush: 0.28 }, { m: W.cream, str: STRI, vest: W.teal, belt: BOOTB, len: 3 }],
};
WHO.okuminure = [WHO.okumi[0], { ...WHO.okumi[1], hc: WET, hs: 'long', hat: '', tie: STRI }, WHO.okumi[2]]; // 海に 落ちた 後
// 丸い 背中: 服の 上に、背の 丸みを 足す
const hump = (b, m) => (K, v, S) => { b(K, v, S); if (S.sugu) return; if (v === 's') { const id = K.poly([[1.6, -16], [5.4, -14.6], [7.6, -10.6], [7.4, -6], [5, -2.6], [2.4, -3.4], [2.6, -9]], m, { cast: true, sph: [3, -10, 8, 9] }, 4); K.crease([[4.6, -13], [5.8, -9], [4.8, -5]], 0.7, -0.22, [id]); } else if (v === 'b') { const id = K.poly([[-6.4, -14.4], [0, -17.4], [6.4, -14.4], [7, -9], [4.6, -4.6], [-4.6, -4.6], [-7, -9]], m, { cast: true, sph: [-1, -11, 9, 9] }, 4); K.crease([[0, -14], [0.4, -9], [0, -6]], 0.7, -0.2, [id]); } };
const C19 = Object.fromEntries(Object.entries(WHO).map(([k, [p, h, b]]) => { HEADS18B[`e_${k}`] = head(h); const g = garb(b); return [k, { ...p, body: k === 'hakobe' ? hump(g, W.fawn) : g }]; })), HK_UP = { ...C19.hakobe, st: -0.02, nk: 0.9 };
const wdOf = (C) => C.ar[0] + 3.2, on = (who, fn) => (K0, dir, f, S = {}) => { const C = C19[who]; return fn(K0.sub(0, 0, 0, C.hk), C, V[dir], f ? 1 : 0, S, (P) => figure(P.K, P.C || C, `e_${who}`, P)); };
const tatsu = (who) => (K0, dir, f, S) => stand(K0.sub(0, 0, 0, C19[who].hk), C19[who], `e_${who}`, dir, f, S);
// ───── 手に 持つ 物 ─────
const weed = (K, x, y, a, k = 1) => { const T = K.sub(x, y, a, k); for (const [b, l] of [[-0.7, 3], [0, 3.6], [0.7, 3]]) T.tube([[0, 0], [sin(b) * l * 0.6, l * 0.6], [sin(b) * l + 0.4, l]], [0.5, 0.35, 0.15], ROOTC, { cast: false }); for (const [b, l] of [[-0.9, 5.6], [-0.3, 7.4], [0.35, 7], [0.95, 5.2]]) T.lock([0, 0], [sin(b) * l * 0.5, -l * 0.6], [sin(b) * l, -l * 0.94], 1.3, LEAFC); };
const oke = (K, x, y, a = 0, k = 1) => { const T = K.sub(x, y, a, k), id = T.poly([[-5.4, 2], [5.4, 2], [4.4, 10], [-4.4, 10]], TUB, { cast: true, sph: [-1.6, 5, 8, 9] }, 1); for (const q of [-3, -1, 1, 3]) T.crease([[q * 1.2, 2.6], [q, 9.6]], 0.5, -0.24, [id]); T.tube([[-5.3, 4.2], [0, 5], [5.3, 4.2]], 0.6, IRON, { cast: false }); T.poly([[-5.4, 2], [-3, 0.8], [3, 0.8], [5.4, 2], [3, 3.2], [-3, 3.2]], WATER, { cast: false }, 3); T.tube([[-5, 2], [-3, -4.4], [0, -6], [3, -4.4], [5, 2]], 0.55, ROPE, { cast: false }); };
const hoki = (K, x0, y0, x1, y1) => { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), T = K.sub(x0, y0, a); T.tube([[-7, 0], [L - 7, 0]], 0.8, WOOD, { cast: true }); const id = T.poly([[L - 8, -1.2], [L - 6, -2], [L + 1.6, -4.2], [L + 2.4, 0], [L + 1.6, 4.2], [L - 6, 2], [L - 8, 1.2]], HOKI, { cast: true }, 3); for (const q of [-2, 0, 2]) T.crease([[L - 6, q * 0.5], [L + 1, q]], 0.5, -0.26, [id]); T.tube([[L - 6.4, -2], [L - 6.4, 2]], 0.6, STRI, { cast: false }); };
const fuda = (K, x, y, a, k = 1) => { const T = K.sub(x, y, a, k); T.poly([[-1.8, -6], [1.8, -6], [1.8, 3], [0, 5.4, 1], [-1.8, 3]], PAPR, { cast: true }, 0); for (const q of [-4, -1.8, 0.4]) T.ink([[-0.8, q], [0.9, q + 0.3]], 2, '#4c3c34', 0); };
const cup = (K, x, y, st = 1) => { const T = K.sub(x, y); T.poly([[-2.4, -2.4], [2.4, -2.4], [2, 2], [-2, 2]], CUP, { cast: true, sph: [-0.6, 0, 4, 4] }, 2); T.poly([[-2.4, -2.4], [0, -3.1], [2.4, -2.4], [0, -1.7]], W.sand, { cast: false }, 3); if (st) { K.glow(x + 0.6, y - 6.4, 1.8, 3, '#ffffff', 0.34); K.glow(x - 0.6, y - 10, 1.4, 2.6, '#ffffff', 0.2); } };
// たたんだ 大きな かさ（x, y は 柄を にぎる 所）
const kasa = (K, x, y, a, k = 1) => { const T = K.sub(x, y, a, k); T.tube([[8, 0], [-15, 0]], 0.7, WOOD, { cast: false }); T.tube([[8, 0], [10.4, 0.2], [11, 2.4], [9.6, 3.6]], 0.8, WOOD, { cast: true }); const id = T.poly([[4.6, -1.2], [2, -2.8], [-10, -1.9], [-15.6, -0.7, 1], [-15.6, 0.7, 1], [-10, 1.9], [2, 2.8], [4.6, 1.2]], KASA, { cast: true }, 3); T.crease([[3, -0.9], [-5, -0.5], [-14, 0]], 0.6, -0.3, [id]); T.crease([[2.4, 1.2], [-5, 0.9], [-13, 0.3]], 0.6, 0.24, [id]); T.tube([[-3.6, -2.4], [-3.2, 0], [-3.6, 2.4]], 0.6, ROPE, { cast: false }); };
const cloth = (K, x, y, a = 0, k = 1) => { const T = K.sub(x, y, a, k), id = T.poly([[-5, -2.4], [0, -3.2], [5.2, -2], [6, 3], [2, 5.6], [-3, 4.6], [-6, 2]], CANV, { cast: true }, 4); T.crease([[-2, -2], [-1, 2], [-3, 4]], 0.7, -0.24, [id]); T.ink([[-2.6, 0.4], [0, 0.2], [2.8, 0.6]], 2, '#6d7580', 0); };
// ───── しゃがむ ─────  hands … 手の 先（f の コマごと）、top … 持つ 物
const shagamu = (who, o = {}) => on(who, (K, C, v, f, S, go) => {
  const Q = o.at?.[f] || [-11, -2.4], u = o.up?.[f] || 0, s = { ...S, w: 0, sit: 1, down: 1, look: o.look || [-0.2, 0.9], mood: S.mood || o.mood || '' }, sm = C.hs > 1.2 ? 1 : 0, B = o.b ?? 0;
  if (v === 's') return go({ K, v, S: s, hip: [4.4, C.hs > 1.2 ? -12.6 : -8.4], lean: -0.62 - B * 0.1, hd: [0.4, 1 + sm + B, -0.22 - B * 0.1], arms: [[[-5.6, -10.6 - u * 0.5], Q, { grip: o.grip }], [[-8, -11 - u * 0.5], [Q[0] + 2.6, Q[1] - 1], { grip: o.grip }]], legs: [[[-4.6, -9.8], [-0.8, 0]], [[-2.8, -10.4], [2.4, 0]]], top: o.top && ((q) => o.top(q, v, f, Q)) });
  const d = v === 'f' ? 1 : -1, y = Q[1]; return go({ K, v, S: s, hip: [0, -8.2], hd: [0, 3 + sm + B * 1.4, 0], arms: v === 'f' ? [[[-9.4, -11], [-2.2, y - 0.8], { grip: o.grip }], [[9.4, -11], [2.2, y - 0.8], { grip: o.grip }]] : [[[-9.4, -12], [-5, -6]], [[9.4, -12], [5, -6]]], legs: [[[-6, -9.4], [-4.6, 0]], [[6, -9.4], [4.6, 0]]], hf: v === 'f' ? 1 : 0, top: o.top && v === 'f' ? (q) => o.top(q, v, f, [0, y * 0.9]) : undefined, mid: undefined }) || d;
});
const kusa = shagamu('hakobe', { at: [[-11, -4], [-10, -8]], up: [0, 1], grip: 1, top: (q, v, f, [x, y]) => weed(q, x - (v === 's' ? 1.6 : 0), y + (f ? 1.4 : 0.4), f ? (v === 's' ? -0.5 : 0.3) : 0, f ? 1 : 0.8) });
const miru = shagamu('hakobe', { at: [[-7.6, -5.4], [-7.6, -5.2]], b: 1 });
const ueru = shagamu('hakobe', { at: [[-10.4, -1.6], [-10.4, -3.4]] }); // 土を 軽く たたく
const nozoku = shagamu('tsuyu', { at: [[-6, -4.6], [-6, -4.4]], b: 0.6, look: [-0.1, 1] });
// ───── ハコベ ─────
const sugu = on('hakobe', (K, C, v, f, S, go) => { // 背中が まっすぐ。上を 見る。髪に 種が 1つ
  const wd = wdOf(C), s = { ...S, w: f ? 0.5 : -0.5, sugu: 1, look: [-0.1, -0.9], tane: 1 }, seed = (q) => { const x = v === 's' ? 1 : 2.4, y = -54.6; q.ink([[x, y + 3], [x + 0.2, y]], 2, '#8a6a44', 0); for (const a of [-0.9, -0.3, 0.3, 0.9]) q.ink([[x + 0.2, y], [x + sin(a) * 3.4 + f * 0.3, y - cos(a) * 3]], 2, '#ffffff', 0); };
  if (v === 's') return go({ K, C: HK_UP, v, S: s, hip: [0, -20], lean: 0.05, hd: [0.6, -0.4, 0.34], arms: [[[-1.6, -25.6], [-2.6, -19]], [[2.6, -25.6], [2.4, -19]]], legs: LG.s, top: S.notane ? undefined : seed });
  return go({ K, C: HK_UP, v, S: s, hip: [0, -20], hd: [0, v === 'b' ? 0.6 : -0.6, 0], arms: [[[-wd - 1.8, -26], [-wd - 1.4, -19.4]], [[wd + 1.8, -26], [wd + 1.4, -19.4]]], legs: LG.f, top: S.notane ? undefined : seed });
});
const yubi = on('hakobe', (K, C, v, f, S, go) => { // 森の 奥を 指す
  const wd = wdOf(C), y = f ? 0.4 : 0, s = { ...S, w: 0 }; if (v === 's') return go({ K, v, S: s, hip: [0, -19.4 + y], arms: [[[-11.4, -26.6 + y], [-18.6, -26 + y], { a: -0.1 }], [[0.6, -23.6], [-0.4, -17.6]]], legs: LG.s });
  if (v === 'b') return go({ K, v, S: s, hip: [0, -19.4 + y], arms: [[[-wd - 2, -25.4], [-wd - 1.6, -19]], [[wd + 4, -29], [wd + 6, -35.4 + y]]], legs: LG.f, up: 1 });
  return go({ K, v, S: s, hip: [0, -19.4 + y], arms: [[[-wd - 5.4, -27 + y], [-wd - 10, -30 + y]], [[wd + 2, -25.4], [wd + 1.6, -19]]], legs: LG.f });
});
const fuku = on('hakobe', (K, C, v, f, S, go) => { // 手を ふく。指を 1本ずつ
  const wd = wdOf(C), k = f ? 1 : -1, s = { ...S, w: 0, down: 1, look: [-0.1, 0.9] }; if (v === 's') return go({ K, v, S: s, hip: [0, -19.4], hd: [0, 0.6, -0.1], arms: [[[-4, -21.4], [-10.6 + k * 0.6, -22.6]], [[-6, -22], [-11, -21.4 + k * 0.6]]], legs: LG.s, top: (q) => cloth(q, -10.6, -20.8, 0.2, 0.62) });
  if (v === 'b') return go({ K, v, S: s, hip: [0, -19.4], hd: [0, 1.4, 0], arms: [[[-wd - 1.6, -25.6], [-wd + 1, -21.6]], [[wd + 1.6, -25.6], [wd - 1, -21.6]]], legs: LG.f });
  return go({ K, v, S: s, hip: [0, -19.4], hd: [0, 1, 0], arms: [[[-wd - 2, -25], [-1.4 + k * 0.5, -22]], [[wd + 2, -25], [1.6, -22.6 + k * 0.5]]], legs: LG.f, top: (q) => cloth(q, 0.2, -20.4, 0, 0.62) });
});
const hakobu = (what) => on('hakobe', (K, C, v, f, S, go) => { // おけを 下げて 急いで 歩く / 札を 持つ
  const wd = wdOf(C), y = f ? 0.7 : 0, a = f ? 1 : -1, s = { ...S, w: a, down: what === 'fuda' ? 1 : 0 }, big = what === 'oke';
  if (v === 's') return go({ K, v, S: s, hip: [0, -19.6 + y], arms: big ? [[[-6.6, -22], [-7, -15 + y], { grip: 1 }], [[-1 + a, -22.6], [0.6 + a * 2, -17]]] : [[[-4.6, -21.6], [-11, -24.4 + y], { grip: 1 }], [[0, -23], [-0.6, -17.4]]], legs: big ? (f ? [[[-3.4, -10.6], [-6, 0]], [[2.8, -10], [6.4, -0.6], 0.3]] : [[[-1.2, -10.4], [-1, 0]], [[-0.4, -10.6], [1.6, -1.4]]]) : LG.s, top: (q) => (big ? oke(q, -7, -10 + y, a * 0.06, 0.94) : fuda(q, -12, -26 + y, 0.16, 1.1)) });
  const F = v === 'f', x = -wd - 1.6; return go({ K, v, S: s, hip: [0, -19.6 + y], arms: big ? [[[x - 0.8, -25], [x, -16 + y], { grip: 1 }], [[wd + 2, -25], [wd + 2.4, -19 + y]]] : [[[-wd - 2, -25], [F ? -1.6 : -wd + 1, -22.6]], [[wd + 2, -25], [F ? 1.8 : wd - 1, -22.4]]], legs: big && f ? [[[-3.1, -11.2], [-3.1, -1.4]], [[3.1, -10.4], [3.2, 0]]] : LG.f, top: big ? (q) => oke(q, x, -10.6 + y, 0, 0.94) : F ? (q) => fuda(q, 0, -24.4, 0.05, 1.1) : undefined });
});
const haku = on('hakobe', (K, C, v, f, S, go) => { // 道を はく
  const k = f ? 1 : -1, s = { ...S, w: 0, down: 1, look: [-0.2, 0.8] }; if (v === 's') return go({ K, v, S: s, hip: [0.6, -19.4], hd: [0, 0.6, -0.08], arms: [[[-4.4, -22], [-9 + k, -20.4], { grip: 1 }], [[-6.6, -25], [-8 + k * 0.4, -28], { grip: 1 }]], legs: LG.s, mid: (q) => hoki(q, -7 + k * 0.4, -30, -14 + k * 2.6, -4.4) });
  const d = v === 'f' ? 1 : -1, wd = wdOf(C); return go({ K, v, S: s, hip: [0, -19.4], hd: [0, 1, 0], arms: [[[-wd - 1.6, -25.4], [-3 * d + k * 0.6, -26], { grip: 1 }], [[wd + 1.6, -24.6], [0.6 * d + k, -20], { grip: 1 }]], legs: LG.f, [d > 0 ? 'top' : 'mid']: (q) => hoki(q, -3.4 * d + k * 0.4, -28, 4 * d + k * 3, -3) });
});
// ───── トヨ ─────  いすや 寝台は 置き物。こしかける 高さ 11
const suwaru = (who, o) => on(who, (K, C, v, f, S, go) => {
  const k = f ? 1 : 0, s = { ...S, w: 0, sit: 1, down: o.down, look: o.look, mood: S.mood || o.mood || '' }, wd = wdOf(C), A = o.arms(v, k, wd), hy = o.hy ?? -11; if (v === 's') return go({ K, v, S: s, hip: [2, hy], hd: [o.hx || 0, k * 0.3 + (o.dn || 0), o.tilt || 0], lean: -C.st - (o.lean || 0), arms: A, legs: o.legs?.s || [[[-7.4, hy + 0.2], [-7.2, 0]], [[-6, hy], [-5, 0]]], top: o.top && ((q) => o.top(q, v, k)) });
  return go({ K, v, S: s, hip: [0, hy], hd: [0, k * 0.3 + (o.dn || 0) * (v === 'b' ? 1.4 : 1), 0], arms: A, legs: v === 'f' ? o.legs?.f || [[[-3.8, hy + 2], [-3.8, 0]], [[3.8, hy + 2], [3.8, 0]]] : [[[-3, -6], [-3, 0]], [[3, -6], [3, 0]]], top: o.top && v !== 'b' ? (q) => o.top(q, v, k) : undefined });
});
const lapArms = (v, k, wd) => (v === 's' ? [[[-1.4, -16], [-7.4, -13]], [[-3, -16.4], [-8, -13.6]]] : v === 'f' ? [[[-wd - 1.6, -16.6], [-1.2, -11.6]], [[wd + 1.6, -16.6], [1.2, -12]]] : [[[-wd - 2, -17], [-wd - 0.4, -11.4]], [[wd + 2, -17], [wd + 0.4, -11.4]]]);
const hari = suwaru('toyo', { down: 1, look: [-0.1, 0.8], dn: 1, arms: (v, k, wd) => (v === 's' ? [[[-2, -17], [-8.4 - k * 1.6, -17.4 - k * 3.4], { grip: 1 }], [[-3.4, -16.4], [-9, -14]]] : v === 'f' ? [[[-wd - 2, -17], [-2.4, -14.6]], [[wd + 2, -17], [2 + k * 2, -15.6 - k * 3], { grip: 1 }]] : lapArms(v, k, wd)), top: (q, v, k) => { const s = v === 's', x = s ? -9 : 0, y = -13.4; const id = q.poly(s ? [[-13, -14.4], [-8, -15.6], [-3, -14.6], [-3.4, -10], [-7, -6.6], [-12.6, -5], [-13.6, -9]] : [[-6, -14.4], [0, -15.4], [6, -14.4], [7.4, -8], [6.6, -3.4], [0, -2.6], [-6.8, -3.6], [-7.4, -8]], CANV, { cast: true }, 3); q.crease([[x - 2, y], [x - 2.6, -7]], 0.7, -0.24, [id]); q.crease([[x + 2.6, y], [x + 2, -9]], 0.6, -0.2, [id]); for (const i of [-2, -1, 0, 1]) q.ink([[x + i * 1.6 - 0.2, y - 1.2], [x + i * 1.6 + 0.6, y - 0.2]], 2, '#6d7580', 0); q.ink([[x, y - 0.6], s ? [-9.6 - k * 1.8, -18.6 - k * 3.6] : [3 + k * 2, -17 - k * 3]], 2, '#f8fbff', 0); } });
const yunomi = on('toyo', (K, C, v, f, S, go) => { // 茶を さしだす
  const wd = wdOf(C), y = f ? 0.3 : 0, s = { ...S, w: 0 }; if (v === 's') return go({ K, v, S: s, hip: [0, -20 + y], arms: [[[-4, -23.6], [-10.4, -26 + y]], [[-5.6, -24.4], [-10, -26.6 + y]]], legs: LG.s, top: (q) => cup(q, -11.6, -28.4 + y) });
  return go({ K, v, S: s, hip: [0, -20 + y], arms: v === 'f' ? [[[-wd - 2, -25.6], [-2.4, -24.6]], [[wd + 2, -25.6], [2.4, -24.6]]] : [[[-wd - 2, -26], [-wd + 1.2, -25]], [[wd + 2, -26], [wd - 1.2, -25]]], legs: LG.f, top: v === 'f' ? (q) => cup(q, 0, -26.4 + y) : undefined });
});
const fukin = on('toyo', (K, C, v, f, S, go) => { // 茶わんを ふく
  const wd = wdOf(C), k = f ? 1 : -1, s = { ...S, w: 0, down: 1, look: [-0.1, 0.8] }; if (v === 's') return go({ K, v, S: s, hip: [0, -20], hd: [-0.3, 0.6, -0.08], arms: [[[-3, -23], [-8.6 + k * 0.8, -25.4]], [[-5, -24], [-9.4, -24]]], legs: LG.s, top: (q) => { cup(q, -9.6, -26, 0); cloth(q, -9 + k * 0.8, -24.6, 0.4, 0.4); } });
  return go({ K, v, S: s, hip: [0, -20], hd: [0, 1, 0], arms: v === 'f' ? [[[-wd - 2, -25.6], [-2, -24]], [[wd + 2, -25.6], [2 + k * 0.7, -24.6]]] : [[[-wd - 2, -26], [-wd + 1.4, -24]], [[wd + 2, -26], [wd - 1.4, -24]]], legs: LG.f, top: v === 'f' ? (q) => { cup(q, -0.4, -25.4, 0); cloth(q, 1.6 + k * 0.7, -24, 0.3, 0.4); } : undefined });
});
const watasu = on('toyo', (K, C, v, f, S, go) => { // かさを 両手で さしだす
  const wd = wdOf(C), y = f ? 0.3 : 0, s = { ...S, w: 0 }; if (v === 's') return go({ K, v, S: s, hip: [0, -20 + y], arms: [[[-4, -24.4], [-11, -26.4 + y], { grip: 1 }], [[-6, -25], [-7.6, -25.6 + y], { grip: 1 }]], legs: LG.s, mid: (q) => kasa(q, -7, -26.2 + y, -0.1) });
  return go({ K, v, S: s, hip: [0, -20 + y], arms: v === 'f' ? [[[-wd - 2.4, -25.6], [-5.6, -24.6], { grip: 1 }], [[wd + 2.4, -25.6], [5.4, -24], { grip: 1 }]] : [[[-wd - 2, -26], [-wd + 1, -25]], [[wd + 2, -26], [wd - 1, -25]]], legs: LG.f, [v === 'f' ? 'mid' : 'pre']: (q) => kasa(q, 5, -24.8 + y, 0.04) });
});
const furu = on('toyo', (K, C, v, f, S, go) => { // 手を 振る（いりませんよ）
  const wd = wdOf(C), k = f ? 1.6 : -1.6, s = { ...S, w: 0, mood: S.mood || 'warau' }; if (v === 's') return go({ K, v, S: s, hip: [0, -20], arms: [[[-6, -26], [-10.4 + k, -32.4], { a: -1.4 + k * 0.1 }], [[1, -25], [0, -19]]], legs: LG.s });
  return go({ K, v, S: s, hip: [0, -20], arms: [[[-wd - 2, -26], [-wd - 1.6, -19.6]], [[wd + 3.4, -26.4], [wd + 2.4 + k, -33], { a: -1.5 + k * 0.1 }]], legs: LG.f });
});
// ───── ツユ ─────
const ukiashi = suwaru('tsuyu', { hy: -15.4, arms: (v, k, wd) => (v === 's' ? [[[1.6, -20.8], [0.4, -15.4]], [[-1, -20.8], [-3.6, -16]]] : [[[-wd - 2, -21.4], [-wd - 0.8, -15]], [[wd + 2, -21.4], [wd + 0.8, -15]]]), legs: { s: [[[-6.6, -14.6], [-7.6, -4.6]], [[-5.4, -14.8], [-5.4, -5.2]]], f: [[[-3.4, -12], [-3.6, -2.4]], [[3.4, -12], [3.4, -3]]] } }); // 足が 床に 着かない
const shii = suwaru('tsuyu', { hy: -15.4, look: [0.1, -0.2], arms: (v, k, wd) => (v === 's' ? [[[-4, -22], [-7, -27.8], { grip: 1, a: -1.4 }], [[-1, -20.8], [-3.6, -16]]] : v === 'f' ? [[[-wd - 2.4, -21.8], [-1.6, -27], { grip: 1, a: -1.3 }], [[wd + 2, -21.4], [wd + 0.8, -15]]] : [[[-wd - 2, -22.4], [-wd + 1, -25.4]], [[wd + 2, -21.4], [wd + 0.8, -15]]]), legs: { s: [[[-6.6, -14.6], [-7.6, -4.6]], [[-5.4, -14.8], [-5.4, -5.2]]], f: [[[-3.4, -12], [-3.6, -2.4]], [[3.4, -12], [3.4, -3]]] }, top: (q, v) => { if (v === 'b') return; const x = v === 's' ? -7.4 : -1.2; q.tube([[x, -28.8], [x + 0.2, -32]], 0.75, SK.pale, { cast: true }); } });
const ue = on('tsuyu', (K, C, v, f, S, go) => { // 上を 見る（雨の 来る 方）
  const wd = wdOf(C), s = { ...S, w: f ? 0.4 : -0.4, look: [-0.1, -0.9] }; if (v === 's') return go({ K, v, S: s, hip: [0, -20], lean: 0.06, hd: [0.8, 0, 0.36], arms: [[[-1.4, -26], [-2.2, -20]], [[2.8, -26], [2.2, -20]]], legs: LG.s });
  return go({ K, v, S: s, hip: [0, -20], hd: [0, v === 'b' ? 1.2 : -0.6, v === 'f' ? 0.08 : 0], arms: [[[-wd - 2, -26], [-wd - 1.6, -20]], [[wd + 2, -26], [wd + 1.6, -20]]], legs: LG.f });
});
const kashige = on('tsuyu', (K, C, v, f, S, go) => { // 首を かしげて 聞く
  const wd = wdOf(C), s = { ...S, w: 0, mood: S.mood || 'odoroku', look: [0.4, -0.3] }; if (v === 's') return go({ K, v, S: s, hip: [0, -20], hd: [0, 0.4, 0.12], arms: [[[-1.4, -26], [-2.2, -20]], [[2.8, -26], [2.2, -20]]], legs: LG.s });
  return go({ K, v, S: s, hip: [0, -20], hd: [1.4, 0.4, 0.24], arms: [[[-wd - 2, -26], [-wd - 1.6, -20]], [[wd + 2, -26], [wd + 1.6, -20]]], legs: LG.f });
});
const sode = on('tsuyu', (K, C, v, f, S, go) => { // 隣の 人の そでを 持つ（右手を 上へ）
  const wd = wdOf(C), y = f ? 0.4 : 0, s = { ...S, w: 0 }; if (v === 's') return go({ K, v, S: s, hip: [0, -20 + y], arms: [[[-6, -28], [-11, -34 + y], { grip: 1 }], [[2.4, -26], [2, -20]]], legs: LG.s });
  return go({ K, v, S: s, hip: [0, -20 + y], arms: [[[-wd - 2, -26], [-wd - 1.6, -20]], [[wd + 4.4, -29], [wd + 6.6, -35.4 + y], { grip: 1 }]], legs: LG.f, up: 1 });
});
// よこに なって、上を 向いて ねむる。futon … 毛布つき（寝台の 上）。頭は 右（dir が right なら 左）
const neru = (who, futon) => (K0, dir, f, S = {}) => { const C = C19[who], K = K0.sub(0, 0, 0, C.hk), b = f ? 0.5 : 0, s = { ...S, w: 0, mood: 'tojiru' }, sm = C.hs > 1.2;
  const Q = K.sub(sm ? 6 : 2, -8.6, PI / 2); // 立った 体を 横に たおす
  figure(Q, C, `e_${who}`, { v: 's', S: { ...s, rei: 1 }, hip: [0, 13], lean: 0, hd: [-0.6, 1, 0.06], arms: [[[-3.4, 4], [-5.4, 9]], [[-1.4, 5], [-4, 10]]], legs: [[[-3, 19], [-1, 28]], [[-2, 20], [0, 29]]] });
  if (futon) { const x0 = sm ? 5.4 : 3, id = K.poly([[-23, -9], [-20, -14 - b], [-8, -16.6 - b], [x0 - 2, -16 - b], [x0 + 1.4, -9], [x0, -1.4], [-22, -1]], BLANK, { cast: true, sph: [-8, -11, 20, 15] }, 4); K.tube([[x0 - 1.6, -15.8 - b], [x0 + 1.6, -9], [x0 + 0.2, -1.6]], 1.2, W.cream, { cast: true }); for (const [x, y] of [[-4, -12], [-11, -12.6], [-17, -10]]) K.crease([[x, y], [x + 1.4, -7], [x - 0.4, -2.6]], 0.8, -0.2, [id]); K.poly([[-9, -12.6], [-4, -12.6], [-4, -8.2], [-9, -8.2]], SKYB, { clip: id, cast: false, ol: 'soft' }, 0); }
};
// ───── オクミ ─────  洗濯の たらい（自分の 分）。へりを 両手で つかむ。k … ゆれ
const tubB = (K, w) => { K.poly([[-w, -9], [-w * 0.6, -11.6], [w * 0.6, -11.6], [w, -9], [w * 0.6, -6.6], [-w * 0.6, -6.6]], so(['#3c2a1c', '#4e3826', '#644a32', '#7a5c40', '#947252', '#b08c68'], '#241710'), { cast: false }, 4); };
const tubF = (K, w, k) => { const id = K.poly([[-w, -9.4], [-w * 0.62, -6.8], [0, -6], [w * 0.62, -6.8], [w, -9.4], [w * 0.92, 0], [w * 0.55, 3], [0, 3.8], [-w * 0.55, 3], [-w * 0.92, 0]], TUB, { cast: true, sph: [-w * 0.3, -3, w * 1.5, 13] }, 2); for (let i = -3; i <= 3; i++) K.crease([[i * w * 0.27, -6.6 - Math.abs(i) * 0.6], [i * w * 0.24, 3]], 0.6, i % 2 ? -0.3 : -0.18, [id]); K.tube([[-w * 0.95, -4], [-w * 0.55, -1.2], [0, -0.4], [w * 0.55, -1.2], [w * 0.95, -4]], 0.8, IRON, { cast: false }); K.tube([[-w, -9.4], [-w * 0.62, -6.8], [0, -6], [w * 0.62, -6.8], [w, -9.4]], 1.1, TUB, { cast: true, bias: 0.16 }); for (const [r, a] of [[1.12, 0.5], [1.34, 0.26]]) K.ink(Array.from({ length: 13 }, (_, i) => { const t = PI * (0.04 + i / 13.4); return [cos(t) * w * r, sin(t) * w * 0.27 * r + k * 0.3]; }), 2, a > 0.4 ? '#f2fcfb' : '#cdeaec', 0); };
const tarai = (who) => (K0, dir, f, S = {}) => {
  const C = C19[who], K1 = K0.sub(0, 0, 0, C.hk), v = V[dir], k = f ? 1 : -1, K = K1.sub(0, (f ? 0.6 : 0) - 7, k * 0.022), w = 17, s = { ...S, w: k * 0.6, sit: 1, mood: S.mood || '' }, wd = wdOf(C); tubB(K, w);
  if (v === 's') figure(K, C, `e_${who}`, { v, S: s, hip: [2, -9.6], lean: 0.02, hd: [0, 0.4, 0], arms: [[[-6, -16], [-12.4, -9.4], { grip: 1 }], [[7, -16], [11.4, -9.8], { grip: 1 }]], legs: null });
  else figure(K, C, `e_${who}`, { v, S: s, hip: [0, -9.6], hd: [0, 0.4, 0], arms: [[[-wd - 4, -16], [-w + 3, -9], { grip: 1 }], [[wd + 4, -16], [w - 3, -9], { grip: 1 }]], legs: null });
  tubF(K, w, k); const g = v === 's' ? [[-12.4, -9.2], [11.4, -9.4]] : [[-w + 3, -8.6], [w - 3, -8.6]]; for (const [x, y] of g) for (const q of [-1.3, 0, 1.3]) K.tube([[x + q, y - 1.2], [x + q * 1.05, y + 1.5]], 0.72, C.skin, { cast: false, ol: 'soft' }); // へりの 外へ かけた 指
};
export const C19A_MOODS = ['', 'warau', 'odoroku', 'tojiru', 'nayamu', 'kuchi'];
const ACT = {
  c19a_hakobe: { '': [tatsu('hakobe'), [44, 32]], kusa: [kusa, [48, 28]], miru: [miru, [46, 28]], ueru: [ueru, [46, 28]], sugu: [sugu, [40, 36]], yubi: [yubi, [56, 32]], fuku: [fuku, [44, 32]], oke: [hakobu('oke'), [48, 32]], fuda: [hakobu('fuda'), [46, 32]], haku: [haku, [56, 32]], sit: [(K, d, f, S) => sit(K.sub(0, 0, 0, C19.hakobe.hk), C19.hakobe, 'e_hakobe', d, f, S), [44, 30]] },
  c19a_toyo: { '': [tatsu('toyo'), [40, 32]], sit: [suwaru('toyo', { arms: lapArms }), [42, 30]], hari: [hari, [44, 30]], yunomi: [yunomi, [44, 32]], sityunomi: [suwaru('toyo', { dn: 0.6, arms: lapArms, top: (q, v) => cup(q, v === 's' ? -8.4 : 0, -15.4) }), [42, 30]], fukin: [fukin, [42, 32]], kasa: [watasu, [58, 32]], furu: [furu, [44, 32]] },
  c19a_tsuyu: { '': [tatsu('tsuyu'), [34, 26]], sit: [ukiashi, [34, 27]], shii: [shii, [34, 27]], ne: [neru('tsuyu', 1), [56, 20]], yoko: [neru('tsuyu', 0), [56, 20]], ue: [ue, [34, 28]], kashige: [kashige, [36, 26]], sode: [sode, [40, 28]], nozoku: [nozoku, [36, 22]] },
  c19a_okumi: { '': [tatsu('okumi'), [38, 32]], tarai: [tarai('okumi'), [56, 30]], nure: [tatsu('okuminure'), [38, 32]], tarainure: [tarai('okuminure'), [56, 30]] },
}, memo = new Map(); void min; void BOOT;
export function paintC19aPeople(kind, dir, f) {
  const p = Object.keys(ACT).find((k) => kind === k || kind.startsWith(`${k}_`)); if (!p) return null; const l = kind.slice(p.length + 1).split('_'); if (!Object.hasOwn(ACT[p], l[0])) l.unshift(''); const a = ACT[p][l[0]], mood = l[1] || ''; if (l.length > 2 || !C19A_MOODS.includes(mood)) return null;
  const key = `${kind}|${dir}|${f % 2}`; if (memo.has(key)) return { done: memo.get(key) }; let q = renderNpc(a[1], 2, (cv, F) => a[0](kit(cv, F), dir === 'right' ? 'left' : dir, f % 2, { mood })); if (dir === 'right') q = q.flipX(); if (memo.size > 60) memo.clear(); memo.set(key, q); return { done: q };
}
export const C19A_PEOPLE = Object.entries(ACT).flatMap(([p, o]) => Object.keys(o).map((a) => (a ? `${p}_${a}` : p)));
export const draw19 = (K, who, act = '', dir = 'left', f = 0, S = {}) => ACT[`c19a_${who}`][act][0](K, dir, f, S); // 大写しで 大きく かく（S.notane … 髪の 種 なし）
export { on as on19, suwaru as suwaru19, shagamu as shagamu19, tatsu as tatsu19, lapArms as lapArms19, wdOf as wdOf19, cloth as cloth19, hoki as hoki19 }; // 第2幕の 人（c19b-people.js）で つかう
export { neru as neru19, C19 as WHO19, tubB as tubB19, tubF as tubF19, kasa as kasa19, weed as weed19, oke as oke19 }; // 大写し・置き物で つかう
