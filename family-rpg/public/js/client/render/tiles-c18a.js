// 第6部 第1章 第1幕の じめん（2011〜2070。第173回 土地の 係）。render/tiles-c9a.js が まぜる ※ ネタバレ注意
//   吹きだまりの 浜 c18a_drift … 白い 砂（風の あとは ぜんぶ 同じ 向き）: SAND・HARD（かたく しまった 砂 ＝ 歩く 道すじ）・WAVE（寄った 物の 線）・LETTER（手紙の 雪）・BOARD（船の 板）・SEA・BANK（砂の 土手）
//   ・variant = ばしょ（4×4マス）、mask = となりの 地面の 入りこみ（作り方は tiles-c17a.js と おなじ）
//   ・色は 灰・砂・色あせた 布。強い 色は、だれかの 物（c18a-scene-parts.js）だけ
import { T } from '../../shared/tiles.js';
import { C15A_EXT, C15A_STAND, C15A_MOVE, wide, mod, near, H } from './tiles-c15a.js';
import { C16A_WALLS } from './tiles-c16a.js';
import { over, wallOf } from './tiles-c16bc.js';

const t = (k) => T[`C18A_${k}`], of = (...l) => new Set(l.map(t)), TOP = 17, SIDE = 18, TAU = Math.PI * 2;
const n2 = (X, Y, s) => wide(X, Y, 8, s) * 0.6 + wide(X, Y, 16, s + 1) * 0.4;
// 白い 砂: 風の すじは 右上へ 流れる 細い 線。強い 所と、消える 所が ある
const sandPx = (X, Y) => {
  const n = n2(X, Y, 1801), g = mod(Y + X * 0.25 + Math.sin(X * TAU / 32) * 1.6 + Math.sin(Y * TAU / 64) * 2, 8), k = wide(X, Y, 8, 1803), h = H(X, Y, 1805);
  if (k > 0.44 && g < 1) return '#b6a88f'; if (k > 0.44 && g < 2) return '#e0d4bc'; if (k > 0.62 && g < 3) return '#d8ccb4';
  if (h > 0.994) return '#94866f'; if (h > 0.985) return '#e8dec9'; return n > 0.62 ? '#d3c6ad' : n < 0.36 ? '#c2b49b' : '#cbbda4';
};
// かたく しまった 砂: 少し こい 灰。水の 引いた あとの、細かい 光
const hardPx = (X, Y) => { const n = n2(X, Y, 1811), h = H(X, Y, 1813); return h > 0.985 ? '#cfc2a9' : h < 0.012 ? '#8e806b' : n > 0.62 ? '#b3a58e' : n < 0.34 ? '#a2947e' : '#ab9d86'; };
// 寄った 物の 線: 黒い 海草・木の 皮・貝の かけら。よこに 長い
const wavePx = (X, Y) => {
  const y = mod(Y, 16), c = 8 + Math.sin(X * TAU / 64) * 2.6 + (wide(X, 0, 16, 1821) - 0.5) * 5, d = Math.abs(y - c) / (2.6 + wide(X, Y, 8, 1823) * 3), h = H(X >> 1, Y, 1825);
  if (d < 1 && h > d * 0.8) { const q = H(X >> 1, Y, 1827); return q > 0.93 ? '#f4f0e4' : q > 0.86 ? '#a8745c' : q > 0.5 ? '#7a7066' : q > 0.22 ? '#5e564f' : '#948a7c'; } if (d < 1.5 && y > c) return '#b0a28b'; return sandPx(X, Y);
};
// 手紙の 雪: 紙が かさなって、砂が 見えない。1まい ずつ 向きが ちがう。字は 線に 見える だけ
const SHEETS = Array.from({ length: 74 }, (_, i) => ({ x: H(i, 1, 1831) * 64, y: H(i, 2, 1831) * 64, a: (H(i, 3, 1831) - 0.5) * 2.4 + (i % 3 ? 0 : 1.57), w: 5.4 + H(i, 4, 1831) * 2.4, h: 3.6 + H(i, 5, 1831) * 1.6, c: Math.floor(H(i, 6, 1831) * 6) }));
const PAPER = [['#f2efe6', '#fbf9f2'], ['#e8e3d6', '#f4f0e6'], ['#ddd7c8', '#ebe6d9'], ['#efeadd', '#f8f5ec'], ['#d6d3cb', '#e6e4dd'], ['#e6dcc6', '#f2ebda']];
const letterPx = (X, Y) => {
  for (let i = SHEETS.length - 1; i >= 0; i--) { const s = SHEETS[i], co = Math.cos(s.a), si = Math.sin(s.a); let dx = mod(X - s.x + 32, 64) - 32, dy = mod(Y - s.y + 32, 64) - 32; const u = dx * co + dy * si, v = -dx * si + dy * co; if (Math.abs(u) > s.w + 0.8 || Math.abs(v) > s.h + 0.8) continue; const e = Math.abs(u) > s.w || Math.abs(v) > s.h; if (e) { if (dx + dy > 0) return '#b4afa4'; continue; }
    if (Math.abs(u) > s.w - 1 || Math.abs(v) > s.h - 1) return PAPER[s.c][1]; const r = Math.floor(v + 20); return i % 4 !== 3 && r % 2 === 0 && Math.abs(u) < s.w - 1.6 && u < s.w * (0.3 + H(r, i, 1833) * 0.6) ? '#b9b8b8' : i % 9 === 4 && Math.abs(u - s.w * 0.5) < 1 && Math.abs(v + s.h * 0.4) < 1 ? '#b06a58' : PAPER[s.c][0]; }
  return '#b8ab94';
};
// 船の 板: 灰色に かわいた 木
const boardPx = (X, Y) => { const r = Y >> 3, y = Y & 7, u = mod(X + H(r, 1, 1841) * 40, 64), n = wide(X, r * 8 + 4, 16, 1843), g = H(X >> 3, Y, 1845); if (y === 7) return '#5e554c'; if (Math.floor(u) === 0) return '#6c6258'; if ((Math.floor(u) === 2 || Math.floor(u) === 62) && y === 3) return '#7c5a48'; if (y === 0) return '#bcb1a0'; return g > 0.78 ? '#8c8072' : n > 0.6 ? '#aea291' : n < 0.36 ? '#938777' : '#a09484'; };
// 灰色の 海: 風で 同じ 向きに 流れる 細い 光
const seaPx = (X, Y, f = 0) => { const n = wide(X, Y, 8, 1851) * 0.6 + wide(X, Y, 16, 1853) * 0.4, g = mod(Y + X * 0.25 + Math.sin(X * TAU / 32) * 2 + f * 2, 8), k = wide(X + f * 2, Y, 8, 1855); return k > 0.6 && g < 1 ? '#d8e0e0' : k > 0.52 && g < 2 ? '#aab8bc' : n > 0.62 ? '#8c9da4' : n < 0.36 ? '#768890' : '#81939b'; };
// ═════ 船の 山 ═════
// 横倒しの 船の 腹: よこに 長い 板と、32ドットごとの 太い あばら（たて）。かわいた 灰色の 木に、くぎの さび
const hullPx = (X, Y) => { const r = Y >> 3, y = Y & 7, u = X & 31, n = wide(X, r * 8 + 4, 16, 1901), g = H(X >> 3, Y, 1903), j = mod(X + H(r & 7, 1, 1905) * 64, 64); if (u < 7) { if (u === 0) return '#a98a68'; if (u === 6) return '#2c1f1a'; return y === 3 && u === 3 ? '#a8643c' : g > 0.7 ? '#785a42' : '#886a50'; } if (u < 9) return '#3c2b23'; if (y === 7) return '#2f211b'; if (Math.floor(j) === 0) return '#35261f'; if (y === 0) return '#80634b'; return g > 0.8 ? '#5a4232' : n > 0.62 ? '#6f533f' : n < 0.36 ? '#563f30' : '#634938'; };
const portPx = (X, Y, x, y) => { const d = Math.hypot(x - 7.5, y - 7.5); return d > 7.4 ? hullPx(X, Y) : d > 6.4 ? '#4a3a30' : d > 5 ? (x + y < 13 ? '#d8bc8c' : x + y > 18 ? '#7c5c40' : '#ac8a60') : d > 4.4 ? '#5c6870' : Math.abs(x - 7.5) < 0.6 || Math.abs(y - 7.5) < 0.6 ? '#8c98a0' : x + y < 11 ? '#eef2f0' : y > 9 ? '#a8b8bc' : '#cfd8d8'; };
const gapPx = (X, Y) => { const n = wide(X, Y, 8, 1911); return n > 0.68 ? '#22232c' : '#15161c'; };
// 食堂の 天井: 白い 板の ます目（ふちどり つき）。角に 金の 花の かざり。ところどころ はげて いる
const ceilPx = (X, Y) => { const x = X & 31, y = Y & 31, e = Math.min(x, y, 31 - x, 31 - y), n = wide(X, Y, 8, 1921), l = x + y < 31; if (e === 0) return '#8c8474'; if (e === 1) return l ? '#f0ebdc' : '#a89e8a'; if (e === 4) return l ? '#a89e8a' : '#efe9d8'; if (e === 5) return '#bab09a'; const d = Math.hypot(x - 15.5, y - 15.5); if (d < 4.6) return d > 3.6 ? '#94804c' : Math.abs(Math.cos(Math.atan2(y - 15.5, x - 15.5) * 3)) > 0.5 ? '#d8c078' : '#b09658'; if (n > 0.72) return '#a89c86'; return e < 5 ? '#d8d0ba' : n < 0.34 ? '#c6bda6' : '#d0c8b2'; };
const cabinPx = (X, Y) => { const u = X & 15, r = Y >> 5, y = Y & 31, n = wide(X, Y, 16, 1931), g = H(X, Y >> 2, 1933); if (y < 5) return y === 0 ? '#d0b08c' : y === 4 ? '#503a30' : '#8c6c54'; if (u === 0) return '#5c4438'; if (u === 1) return '#c0a080'; void r; return g > 0.8 ? '#94765c' : n > 0.6 ? '#b49474' : n < 0.36 ? '#967860' : '#a4866a'; };
const deckPx = (X, Y) => { const x = X & 7, k = X >> 3, j = mod(Y + H(k, 2, 1941) * 64, 32), n = wide(k * 8 + 4, Y, 16, 1943), g = H(X, Y >> 3, 1945); if (x === 7) return '#5a5048'; if (x === 0) return '#c8bca8'; if (Math.floor(j) === 0) return '#6c6056'; if (Math.floor(j) === 2 && x === 3) return '#7c5848'; return g > 0.82 ? '#988b7a' : n > 0.62 ? '#b8ac98' : n < 0.36 ? '#a09382' : '#ac9f8c'; };
const stepsPx = (X, Y) => { const y = Y & 3; return y === 3 ? '#4c4038' : y === 0 ? '#e0d4be' : wide(X, Y, 16, 1951) > 0.55 ? '#c0b29c' : '#b0a28c'; };
const fogPx = (X, Y) => { const n = wide(X, Y, 4, 1961) * 0.6 + wide(X, Y, 8, 1963) * 0.4; return n > 0.66 ? '#dfe2e1' : n > 0.54 ? '#d6dada' : n < 0.34 ? '#c2c8ca' : '#cdd2d3'; };
// 階ごとの かべ: 0・1 こげ茶（もとの 床板が たてに ならぶ）・2 あせた 赤と 金（食堂）・3 青緑の 壁紙（船長室）
const wwface = (X, Y) => { const u = X & 15, n = wide(X, Y, 16, 1971), g = H(X, Y >> 2, 1973); if (u === 0 || u === 8) return '#2b1e19'; if (u === 1 || u === 9) return '#7e5f47'; if ((u === 3 || u === 13) && (Y & 15) === 4) return '#a8784c'; return g > 0.84 ? '#46332a' : n > 0.6 ? '#63493a' : n < 0.36 ? '#48352b' : '#553e31'; };
const paper18 = (A, B, gold, dark, seed) => (X, Y) => { const u = X & 15, y = Y & 15, n = wide(X, Y, 16, seed), d = Math.abs(u - 8) + Math.abs(y - 8); if (u === 0) return gold; if (u === 1 || u === 15) return dark; if (d < 2) return dark; if (d === 3 || (d === 5 && (u === 8 || y === 8))) return gold; if (n > 0.74) return B[2]; return u > 3 && u < 13 ? (n < 0.34 ? A[1] : A[0]) : n < 0.34 ? B[1] : B[0]; };
const redPaper = paper18(['#8c4c46', '#7e423e'], ['#7a3f3b', '#6d3634', '#a4746a'], '#c0a060', '#5a2a2a', 1974), tealPaper = paper18(['#4d7a76', '#446e6c'], ['#426a69', '#395d5e', '#7c9c94'], '#a89458', '#29484a', 1976);
const wwtop = (X, Y) => { const n = wide(X, Y, 8, 1975), g = mod(Y, 8); return g === 0 ? '#282425' : n > 0.62 ? '#3e3836' : n < 0.34 ? '#2e2a2b' : '#35302f'; };
// 下がった 帆: たての ひだ。上は 帆げたと 折りこんだ 布
const swface = (X, Y, y) => { const a = Math.sin(X * TAU / 16) + Math.sin(X * TAU / 32 + 1.3) * 0.7, n = wide(X, Y, 8, 1981); if (y < 1) return '#6c5e50'; if (y > 13 && Math.sin(X * TAU / 32) > 0.2) return y > 14 ? '#5c544c' : '#a89d8a'; if (a > 1.1) return '#f2ebda'; if (a > 0.4) return n > 0.6 ? '#e6dcc6' : '#ddd2bc'; if (a < -1) return '#9a907e'; return a < -0.3 ? '#b8ac98' : '#cabfaa'; };
const swtop = (X, Y) => { const n = wide(X, Y, 8, 1983), g = mod(Y + Math.sin(X * TAU / 32) * 1.4, 8); return g < 1 ? '#5e574e' : g < 2 ? '#a69c8a' : n > 0.6 ? '#857c70' : '#786f64'; };
const all = (px) => (p, v, f) => { const X = (v & 3) * 16, Y = ((v >> 2) & 3) * 16; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p.set(x, y, px(X + x, Y + y, f)); };
const sand = all(sandPx), wave = all(wavePx), letter = all(letterPx), board = over(boardPx, sandPx, ['#ded2ba', 0.12, '#786e62', 0.16], 0.5), hard = over(hardPx, sandPx, ['#d8ccb4', 0.1, '#998b75', 0.1], 0.5), sea = over(seaPx, [hardPx], ['#f4f5f0', 0.17, '#b4c2c4', 0.16], 0.5);
const sandG = over(sandPx, letterPx, ['#e2d8c2', 0.08, '#a89a84', 0.1], 0.5);
// 砂の 土手: 風の けずった 横の しま。ところどころ、板の はし・布・ロープが うまって いる
const bface = (X, Y, y) => {
  const n = wide(X, Y, 8, 1861), l = mod(y + Math.sin(X * TAU / 64) * 1.8 + Math.sin(X * TAU / 32) * 0.8, 5), i = X >> 4, u = X & 15, q = H(i & 3, 3, 1863); if (y < 1) return '#ded2ba';
  if (q > 0.74 && u > 3 && u < 13 && y > 5 && y < 9) return y === 6 ? '#b0a492' : y === 8 ? '#5c534a' : '#85796b'; if (q < 0.24 && u > 5 && u < 11 && y > 3 && y < 12) return u === 6 ? '#e2dac8' : u > 9 ? '#9c9484' : '#c4baa6';
  if (l < 1) return '#8f826d'; return y > 13 ? '#918470' : n > 0.6 ? '#bcae95' : n < 0.36 ? '#a09279' : '#aea088';
};
const btop = (X, Y) => { const h = H(X >> 1, Y, 1865), n = n2(X, Y, 1867), g = mod(Y + X * 0.25 + Math.sin(X * TAU / 32) * 1.6, 8); return h > 0.965 ? '#8c7d69' : h > 0.955 ? '#74675a' : g < 1 && n > 0.45 ? '#a99b83' : g < 2 && n > 0.45 ? '#cfc2a9' : n > 0.6 ? '#c0b299' : n < 0.36 ? '#b0a28a' : '#b8aa92'; };
const portT = (p, v) => { const X = (v & 3) * 16, Y = ((v >> 2) & 3) * 16; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p.set(x, y, portPx(X + x, Y + y, x, y)); };
const hull = all(hullPx), gap = over(gapPx, [hullPx, deckPx, ceilPx], ['#8a7d6e', 0.1, '#2c2826', 0.2], 0.5), ceil = all(ceilPx), cabin = all(cabinPx), deck = all(deckPx), steps = all(stepsPx), fog = all(fogPx), WF = [wwface, wwface, redPaper, tealPaper].map((f, i) => wallOf(f, wwtop, [i > 1 ? '#d0b878' : '#a98a68', '#5c4638', '#181517'])), wwall = (p, v, f, m) => WF[v >> 4 & 3](p, v & 15, f, m), sailw = wallOf(swface, swtop, ['#8a7a66', '#e8decb', '#5c544a']);
const sailo = (p, v) => { deck(p, v); for (let y = 0; y < 16; y++) for (const x of [0, 1, 2, 13, 14, 15]) p.set(x, y, x === 0 || x === 15 ? '#8c8271' : x === 1 || x === 13 ? '#efe7d6' : '#cabfaa'); };
const bank = wallOf(bface, btop, ['#ded2ba', '#bcae96', '#74685a']);

const S16B = { FILLW: '#8a7d70', ROPE: '#b69c6c', ROPEON: '#b69c6c', FLAG: '#a03e30', BOXES: '#98886c', LUSTER: '#c8b47c', PLATES: '#ece8dc', MENU: '#6c5c4c', CLOCK: '#c8b48c', DESK: '#7c5c44', HAMMOCK: '#c2b9a7', WLAMP: '#ffc46c', BSHIP: '#34689e', SPOUT: '#30323a', PATCH: '#c2b9a7' };
const S16 = { DOOR: '#8c5a48', DOOR1: '#34689e', DOOR2: '#90867a', DOOR3: '#646c56', DOOR4: '#5c6269', DOOR5: '#685e56', DOOR6: '#96706c', DOOR7: '#b69c6c', PERCH: '#5c544c', KITES: '#b8402c', UROCK: '#5c6269', HATS: '#b89c6c', MAST: '#7a7068', STUB: '#7a7068', ROOF: '#8a6a58', FLOT: '#8c7c68', UMB: '#5a6c7c', LETS: '#f4f0e6', BOTTLE: '#8cb0a8', ANCHOR: '#4c4e56', BOAT: '#a89a84', CRATE: '#98886c', KITE: '#b8402c', DUNE: '#cfc2a9', GATE: '#5c5048' };
const dot = (c) => (p, v) => { sand(p, v & 15); p.ellipse(8, 9, 6.4, 5, c); };
const G16 = { SAND: sandG, HARD: hard, WAVE: wave, LETTER: letter, BOARD: board, SEA: sea, BANK: bank, HULL: hull, PORT: portT, GAP: gap, CEIL: ceil, CABIN: cabin, DECK: deck, STEPS: (q, v) => steps(q, v & 15), FOG: fog, WWALL: wwall, SAILW: sailw, SAILO: sailo, RAILW: deck };
export const C18A_PAINTERS = Object.fromEntries([...Object.entries(S16B).map(([k, c]) => [t(k), (p, v) => { [deck, hull, ceil, cabin][v >> 4 & 3](p, v & 15); if (k !== 'FILLW') p.ellipse(8, 9, 6, 5, c); }]), ...Object.entries(S16).map(([k, c]) => [t(k), dot(c)]), [t('FILL'), (p, v) => sand(p, v & 15)], ...Object.entries(G16).map(([k, f]) => [t(k), f])]), C18A_FRAMES = { [t('SEA')]: 4 }, C18A_SPEED = { [t('SEA')]: 620 };

// ───── となりを 見て、絵を きめる ─────
const W = of('BANK', 'WWALL', 'SAILW'), DRY = of('SAND', 'WAVE', 'LETTER', 'BANK', 'FILL', ...Object.keys(S16)), IDS = new Set(Object.keys(G16).map(t));
const IN = of(...Object.keys(S16B)); IN.add(t('STEPS')); // まわりの 床を 見て、足もとの 床を えらぶ
function look(k, at, x, y) {
  const p = ((y & 3) << 2) | (x & 3); let kind = 0;
  if (k === t('WWALL')) { let c = 0, b = 0; for (let j = -3; j < 4; j++) for (let i = -3; i < 4; i++) { const q = at(x + i, y + j); if (q === t('CEIL')) c++; else if (q === t('CABIN')) b++; } kind = c ? 32 : b ? 48 : 0; }
  if (W.has(k)) { const o = (i, j) => { const q = at(i, j); return q !== -1 && !W.has(q) && !C16A_WALLS.has(q); }; return [p | kind, 64 | (o(x, y - 1) ? 1 : 0) | (o(x + 1, y) ? 2 : 0) | (o(x, y + 1) ? 4 : 0) | (o(x - 1, y) ? 8 : 0)]; }
  if (k === t('SAND')) return [p, near(at, x, y, (q) => q === t('LETTER'))]; if (k === t('HARD') || k === t('BOARD')) return [p, near(at, x, y, (q) => DRY.has(q))]; if (IN.has(k)) { const n = [0, 0, 0, 0]; for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) { const q = at(x + i, y + j); if (q === t('DECK')) n[0]++; if (q === t('HULL')) n[1]++; if (q === t('CEIL')) n[2]++; if (q === t('CABIN')) n[3]++; } return [p | (n.indexOf(Math.max(...n)) << 4), 0]; } if (k === t('GAP')) { let d = 0, c = 0; for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) { const q = at(x + i, y + j); if (q === t('DECK')) d++; if (q === t('CEIL')) c++; } return [p | (c > d ? 32 : d ? 16 : 0), near(at, x, y, (q) => q !== -1 && q !== k)]; } if (k === t('SEA')) return [p, near(at, x, y, (q) => q !== -1 && q !== k)];
  return [p, 0];
}
const prev = C15A_EXT.look;
C15A_EXT.look = (k, at, x, y) => (k >= 2011 && k <= 2070 ? look(k, at, x, y) : prev?.(k, at, x, y));
C15A_EXT.under.push([of('SAND', 'WAVE', 'BANK'), t('SAND')], [of('HULL', 'PORT', 'WWALL', 'GAP'), t('HULL')], [of('DECK', 'RAILW', 'SAILW', 'SAILO', 'STEPS'), t('DECK')], ...['HARD', 'LETTER', 'BOARD', 'CEIL', 'CABIN'].map((k) => [of(k), t(k)]));
for (const k of [...Object.keys(S16), ...Object.keys(S16B), 'FILL']) C15A_STAND.add(t(k)); C15A_MOVE.add(t('SEA')); for (const k of W) C16A_WALLS.add(k);
void IDS;

const HI = { [t('WWALL')]: 2.1, [t('SAILW')]: 1.9, [t('BANK')]: 0.75 };
export function c18aBlockSpec(id, v) { const h = HI[id]; return h ? { h, top: ['t', id, v & 15, TOP], side: ['t', id, v & 51, SIDE], south: ['t', id, v & 51, SIDE] } : null; }
