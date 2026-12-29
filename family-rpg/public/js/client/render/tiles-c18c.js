// 第6部 第1章 第3幕の じめん（2201〜2270。土地の 係）。render/tiles-c9a.js が まぜる ※ ネタバレ注意
//   町: SKYW 帆の かべ（空に つづく 白い 布）・HEM 帆の すそ・SHAFT 吹きぬけ・FLOOR みがいた 板・MAT しき布の 道・RAIL 手すり・FRONT 段の 正面・STEP 階段・FILL 物・DOOR 家の 戸
//   帆の 上: NSKY 夜の 空・HILL 布の 丘・SAIL 布・SEAM ぬい目（安全）・TAUT 張った 面・SLACK ゆるんだ 面・TEAR 破れ目・PROP 物
//   大きな 絵は c18c-cloth.js（地図の 1まい絵）。ここは その 下じきと、かべの 面
import { T } from '../../shared/tiles.js';
import { C15A_EXT, C15A_STAND, wide, mod, H } from './tiles-c15a.js';
import { C16A_WALLS } from './tiles-c16a.js';
import { wallOf } from './tiles-c16bc.js';
const t = (k) => T[`C18C_${k}`], of = (...l) => new Set(l.map(t)), TOP = 17, SIDE = 18, TAU = Math.PI * 2;
const all = (px) => (p, v, f) => { const X = (v & 3) * 16, Y = ((v >> 2) & 3) * 16; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p.set(x, y, px(X + x, Y + y, f)); };
// 帆の 内がわ: つぎはぎの 布（64ドットで つながる）。外の 光が、一めんに やわらかく すける。川の ように 通る ぬい目
const PATCH = [[0, 0, 24, 22], [24, 0, 22, 30], [46, 0, 18, 22], [0, 22, 24, 24], [46, 22, 18, 26], [24, 30, 22, 20], [0, 46, 24, 18], [24, 50, 22, 14], [46, 48, 18, 16]], PC = [['#f3e6cc', '#e9d9ba'], ['#f8eeda', '#eee0c4'], ['#efe0c6', '#e4d2b2'], ['#f6e8c8', '#ecd9b2'], ['#ece6da', '#dfd7c8'], ['#f7ecd8', '#ecdec2'], ['#f2ddc6', '#e6cdb2'], ['#f5e9d0', '#eadabb'], ['#e8e6e0', '#dad7d0']];
const skyPx = (X, Y) => { const x = mod(X, 64), y = mod(Y, 64), r = mod(X + Math.sin(Y * TAU / 64) * 5, 64); if (r > 59) return r > 62.6 || r < 60.2 ? '#b99f7c' : mod(Y, 4) < 2 ? '#fffdf4' : '#e6d3ae'; let i = PATCH.findIndex(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h); if (i < 0) i = 0; const [a, b] = PATCH[i], u = x - a, v = y - b; if (u === 0 || v === 0) return '#c8b08a'; if ((u === 2 && mod(Y, 4) < 2) || (v === 2 && mod(X, 4) < 2)) return '#fffaf0'; const n = wide(X, Y, 4, 2411) * 0.6 + 0.4 * (0.5 + 0.5 * Math.sin((X + Math.sin(Y * TAU / 64) * 6) * TAU / 16)); return n > 0.6 ? PC[i][0] : n < 0.34 ? PC[i][1] : ((X + Y) & 1 ? PC[i][0] : PC[i][1]); };
const skyT = (X, Y) => { const c = skyPx(X, Y); return c; };
// みがいた 板: 明るい 蜜色。すき間が そろい、ごみ 1つ ない
const PL = [['#e4cda4', '#ead6b0'], ['#e0c89d', '#e7d2ab'], ['#e7d2ac', '#edd9b6'], ['#ddc498', '#e4cea6']], SEAM = ['#d0b68a', '#d3ba8f', '#c9ad80', '#dcc499']; // 場所で つながる ので、継ぎ目と 明暗の 差は おだやかに
const floorPx = (X, Y) => { const r = Y >> 3, y = Y & 7, j = mod(X + (r & 1) * 16, 32), q = Math.floor(mod(X + (r & 1) * 16, 64) / 32), P = PL[Math.floor(H(r & 7, q, 2421) * 4)]; if (y === 7) return SEAM[0]; if (j === 0) return SEAM[1]; if ((j === 2 || j === 30) && y === 3) return SEAM[2]; return y === 0 ? P[1] : H(X >> 3, Y, 2423) > 0.9 ? SEAM[3] : P[0]; };
const matPx = (X, Y) => { const s = mod(Y, 32), c = s < 14 ? ['#cf8a6a', '#c57e5f'] : s < 18 ? ['#f2e2c0', '#e6d3ac'] : s < 28 ? ['#d9a878', '#cf9c6c'] : ['#f2e2c0', '#e6d3ac']; return (X + Y) & 1 ? c[0] : c[1]; };
const railF = (X, Y, y) => { const u = X & 15; if (y < 3) return ['#fbeccb', '#e6cc9c', '#a98456'][y]; if (u < 3) return ['#f0dcb4', '#dcc194', '#a88658'][u]; if (y > 12) return y === 13 ? '#eed8ae' : '#b9966a'; return mod(X + y, 8) < 1 ? '#fff6e0' : mod(X - y, 8) < 1 ? '#f3e4c4' : '#9b7146'; };
const frontPx = (X, Y) => ((X & 15) < 3 ? '#dcc194' : (Y & 15) < 3 ? '#cbae80' : '#8a5a34'), stepPx = (X, Y) => { const y = mod(Y, 5); return y === 4 ? '#b0905f' : y === 0 ? '#f6e8ca' : '#e2caa0'; };
const shaftPx = (X, Y) => (wide(X, Y, 8, 2431) > 0.5 ? '#d6a268' : '#c8925a');
// 帆の 上
const nskyPx = (X, Y) => { const n = wide(X, Y, 2, 2441); return n > 0.6 ? '#161f3e' : n < 0.36 ? '#111832' : '#131b38'; };
const sailPx = (X, Y) => { const n = wide(X, Y, 4, 2443) * 0.6 + wide(X, Y, 8, 2445) * 0.4; return n > 0.62 ? '#a6b2d2' : n < 0.36 ? '#7583ad' : '#8e9bc0'; }, tautPx = (X, Y) => (mod(X + Y, 16) === 0 ? '#ffffff' : '#d3dcf0'), slackPx = (X, Y) => { const s = Math.sin((Y + Math.sin(X * TAU / 64) * 6) * TAU / 16); return s > 0.6 ? '#7885b0' : s < -0.4 ? '#252e54' : '#475383'; };
const seamPx = (X, Y) => { const x = mod(X, 16); return x === 8 ? '#5c6890' : (x === 4 || x === 12) && mod(Y, 8) < 5 ? '#fff8e8' : '#cbd4e8'; }, tearPx = (X, Y) => (wide(X, Y, 8, 2447) > 0.6 ? '#ffb466' : '#5a3226');
// 布の 丘の 南の 面: たてに 下がる 大きな ひだ。下ほど、町の 灯が すける
const hillF = (X, Y, y) => { const f = Math.sin((X + Math.sin(Y * TAU / 64) * 1.6) * TAU / 16) * 0.6 + Math.sin(X * TAU / 32 + 1) * 0.4, k = y / 15; if (y < 2) return y ? '#aab6d6' : '#f2f5fd'; if (k > 0.62 + f * 0.16) return f > 0.2 ? '#d8b496' : f < -0.4 ? '#6d5a72' : '#a88c90'; return f > 0.5 ? '#c2cce6' : f > 0 ? '#95a2c8' : f > -0.55 ? '#65719c' : '#434d7a'; };
const hillT = (X, Y) => { const n = wide(X, Y, 4, 2451); return n > 0.6 ? '#dfe6f5' : n < 0.36 ? '#aab6d6' : '#c5cfe6'; };
const highT = (X, Y) => { const x = X & 15, y = Y & 15; return (x === 0 && y % 4 < 2) || (y === 0 && x % 4 < 2) ? '#8a96be' : hillT(X, Y + 7) === '#aab6d6' ? '#d4dcf0' : '#f0f4fc'; }; // 丘の 上の、歩ける 所
const hatchPx = (X, Y) => { const x = X & 15, y = Y & 15; if (x < 2 || x > 13 || y < 2 || y > 13) return x === 0 || y === 0 ? '#f6e8ca' : '#b48c5c'; if ((x === 5 || x === 10) || y % 4 === 1) return x > 4 && x < 11 ? '#e8cc94' : '#4a2c1c'; return y < 5 ? '#2c1a12' : '#4a2c1c'; };
// 家の 中・しおり場・綱倉
const iwallF = (X, Y, y) => { const r = mod(Y, 8); return y > 12 ? (y === 13 ? '#f6e8ca' : '#b48c5c') : r === 7 ? '#b9966a' : r === 0 ? '#f2dfba' : H(X >> 4, Y >> 3, 2461) > 0.5 ? '#e0c698' : '#d6ba8a'; };
const grey = new Map(), eclothPx = (X, Y) => { const c = skyPx(X + 9, Y + 17); if (!grey.has(c)) { const q = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), g = q[0] * 0.3 + q[1] * 0.6 + q[2] * 0.1; grey.set(c, `#${q.map((v) => Math.round((v + g) * 0.42).toString(16).padStart(2, '0')).join('')}`); } return grey.get(c); }; // 灰色の 空の 下の、同じ つぎはぎ
const efogPx = (X, Y) => { const n = wide(X, Y, 2, 2463); return n > 0.62 ? '#aeb7bd' : n < 0.36 ? '#96a1a9' : '#a2acb3'; };
const DARKER = { [SEAM[0]]: '#6f4d30', [SEAM[1]]: '#6f4d30', [SEAM[2]]: '#5c3f28', [SEAM[3]]: '#835c36' }, lfloorPx = (X, Y) => DARKER[floorPx(X, Y)] || (H((X + ((Y >> 3) & 1) * 16) >> 5, Y >> 3, 2465) > 0.5 ? '#936a42' : '#875f3a'), lwallF = (X, Y, y) => ((X & 15) < 3 ? '#8a6440' : y < 3 ? '#6e4c30' : mod(Y, 8) === 7 ? '#3a2416' : '#523622'), holePx = (X, Y) => (wide(X, Y, 8, 2467) > 0.55 ? '#6a3a24' : '#2b1a1c');
const doorPx = (X, Y) => { const y = Y & 15; return y > 11 ? '#c98a66' : floorPx(X, Y); };
const G = { SKYW: wallOf(skyPx, skyT, ['#fffdf4', '#e2cda6', '#a98a62']), HEM: wallOf((X, Y, y) => (y < 3 ? ['#fffdf4', '#d9c096', '#8d6c48'][y] : skyPx(X, Y)), skyT, ['#fffdf4', '#e2cda6', '#a98a62']), SHAFT: all(shaftPx), FLOOR: all(floorPx), MAT: all(matPx), RAIL: wallOf(railF, (X, Y) => (mod(X, 16) === 0 ? '#c9a878' : '#f0dab0'), ['#fff2d4', '#c9a878', '#7f5a38']), FRONT: all(frontPx), STEP: all(stepPx), DOOR: all(doorPx),
  NSKY: all(nskyPx), HILL: wallOf(hillF, hillT, ['#ffffff', '#dfe6f5', '#39436e']), HIGH: wallOf(hillF, highT, ['#ffffff', '#dfe6f5', '#39436e']), HPROP: wallOf(hillF, highT, ['#ffffff', '#dfe6f5', '#39436e']), HATCH: all(hatchPx), IWALL: wallOf(iwallF, (X, Y) => (mod(X, 16) === 0 ? '#b9966a' : '#a9845a'), ['#e6cc9c', '#c9a878', '#7f5a38']), ECLOTH: all(eclothPx), EFOG: all(efogPx), LFLOOR: all(lfloorPx), LWALL: wallOf(lwallF, () => '#2c1c12', ['#6e4c30', '#4a3020', '#1c120c']), HOLE: all(holePx), SAIL: all(sailPx), SEAM: all(seamPx), TAUT: all(tautPx), SLACK: all(slackPx), TEAR: all(tearPx) };
const STAND = { FILL: [floorPx, '#c69a6a'], PROP: [sailPx, '#8a7a68'], EPROP: [eclothPx, '#8a929c'], LPROP: [lfloorPx, '#c8a468'] };
export const C18C_PAINTERS = Object.fromEntries([...Object.entries(G), ...Object.entries(STAND).map(([k, [px]]) => [k, all(px)])].map(([k, f]) => [t(k), f]));
const W = of('SKYW', 'HEM', 'HILL', 'HIGH', 'HPROP', 'IWALL', 'LWALL'), RAIL = t('RAIL');
function look(k, at, x, y) { const p = ((y & 3) << 2) | (x & 3); if (!W.has(k) && k !== RAIL) return [p, 0]; const same = (q) => (k === RAIL ? q === k : W.has(q)), o = (i, j) => { const q = at(i, j); return q !== -1 && !same(q); }; return [p, 64 | (o(x, y - 1) ? 1 : 0) | (o(x + 1, y) ? 2 : 0) | (o(x, y + 1) ? 4 : 0) | (o(x - 1, y) ? 8 : 0)]; }
const prev = C15A_EXT.look; C15A_EXT.look = (k, at, x, y) => (k >= 2201 && k <= 2270 ? look(k, at, x, y) : prev?.(k, at, x, y));
C15A_EXT.under.push([of('IWALL'), t('FLOOR')], [of('EPROP'), t('ECLOTH')], [of('LWALL', 'LPROP'), t('LFLOOR')], [of('SKYW', 'HEM', 'FLOOR', 'RAIL', 'FILL'), t('FLOOR')], [of('HILL', 'HIGH', 'HPROP', 'SAIL', 'PROP'), t('SAIL')], ...['MAT', 'STEP', 'SEAM', 'TAUT', 'SLACK', 'HATCH', 'ECLOTH', 'LFLOOR'].map((k) => [of(k), t(k)]));
for (const k of Object.keys(STAND)) C15A_STAND.add(t(k)); for (const k of W) if (k !== t('HIGH') && k !== t('HPROP')) C16A_WALLS.add(k);
const HI = { [t('SKYW')]: 3.4, [t('HEM')]: 0.5, [RAIL]: 0.42, [t('HILL')]: 1, [t('HIGH')]: 1, [t('HPROP')]: 1, [t('IWALL')]: 1.7, [t('LWALL')]: 1.5 };
export function c18cBlockSpec(id, v) { const h = HI[id]; return h ? { h, top: ['t', id, v & 15, TOP], side: ['t', id, v & 15, SIDE], south: ['t', id, v & 15, SIDE] } : null; }
