// 第6部 第1章 第1幕の 地図の 形（第173回 土地の 係）※ ネタバレ注意
//   *_POS18A の 名前（arrive・north・south・back…）は 台本が 使うので、形を かえても のこす。文字の 表は c18a.js の LEG
//   浜: # 砂の 土手 / g 白い 砂 / p かたい 砂（歩く 道すじ）/ v 寄った 物の 線 / l 手紙の 雪 / b 船の 板 / ~ 海 / . 足もと
//       D 立つ ドア / h ぼうし / H ぼうしの 丘の 上（通れる）/ 1〜7 七つの ドア / P フウラの 帆柱 / k 凧の 木 / u かさの 岩かげ（よこ5の まん中）/ M 帆柱 / K 赤い 凧の 帆柱 / t 折れた 帆柱 / R 屋根 / F 寄った 物 / U かさ / m 手紙の 山 / B びん（よこ3の まん中） / A いかり / O 小舟 / c 木箱 / N 砂の 小山（よこ5の まん中）
import { grid, toRows, fill, put, disc } from './c16b-rows.js';
import { hash2 } from '../rng.js';
const rnd = (x, y) => Math.floor(hash2(x, y, 1731) * 100);

// ───── 吹きだまりの 浜（64×78）─────  風が 無い ＝ 何も ゆれない。動くのは、はるか 上の 雲の かげ だけ（air18）
//   西: ぼうしの 丘（落ちる 所）・フウラの 帆柱 → 東: ドアの 原（七つの ドア）→ まん中: 手紙の 雪 → 西: 凧の 木・かさの 岩かげ → 北: 帆柱の 林 → 船の 山の 口。北東の おくに びん（行かなくて よい）
export const DRIFT_POS18A = {
  arrive: { x: 17, y: 51 }, south: { x: 31, y: 70 }, north: { x: 32, y: 6 }, back: { x: 32, y: 9 }, stand: { x: 17, y: 51 },
  fall: { x: 17, y: 51 }, noct: { x: 15, y: 52 }, spica: { x: 19, y: 52 }, flower: { x: 13, y: 53 }, // 7-1 ぼうしの 丘の 上（flower … ノクトが もどす 花の ぼうし）
  fuura: { x: 24, y: 54 }, run: { x: 27, y: 55 }, perch: { x: 28, y: 50 }, perchTop: 150, // 7-2 フウラ・走って 止まる 所・フウラの 帆柱（perchTop … 根もとから とまる 横木まで。ドット）
  call: { x: 24, y: 9, w: 17, h: 1 }, callStand: { x: 32, y: 11 }, // 7-3 帆柱の 林を ぬけた 所
  zones: { hats: [6, 44, 19, 13], doors: [37, 36, 21, 18], letters: [17, 26, 27, 15], masts: [8, 9, 46, 15] }, // 7-4 はじめて 入った 時の 字
  hill: { x: 13, y: 47 }, vane: { x: 13, y: 48 }, hats: [{ x: 10, y: 52 }, { x: 20, y: 48 }, { x: 13, y: 53 }], lost: [{ x: 8, y: 50 }, { x: 22, y: 52 }, { x: 16, y: 55 }], // hats … 学生帽・麦わら・花の ぼうし、lost … 持ち主の いる 3つ（トーマ・マリナ・ピピ）
  doors: [{ x: 40, y: 47 }, { x: 45, y: 43 }, { x: 51, y: 46 }, { x: 47, y: 50 }, { x: 41, y: 40 }, { x: 50, y: 40 }, { x: 55, y: 50 }], // 七つの ドア（1〜7 の じゅん）
  letters: [{ x: 24, y: 37 }, { x: 34, y: 38 }, { x: 21, y: 31 }, { x: 37, y: 30 }, { x: 29, y: 28 }], kites: { x: 12, y: 27 }, umbrella: { x: 11, y: 36 }, mast: { x: 27, y: 19 }, bottles: { x: 58, y: 10 },
};
// 目を 引く 色: 歩く 画面 1つに 1つか 2つ
export const DRIFT_COLOR18A = [['wyumb', 24, 49], ['wyumb', 35, 56], ['wyumb', 27, 35], ['wyumb', 42, 17], ['wrkite', 21, 57], ['wrkite', 36, 34], ['wrkite', 29, 13], ['wbhat', 30, 64], ['wbhat', 35, 24], ['wbhat', 14, 32], ['wbhat', 51, 16], ['wglass', 43, 45], ['wglass', 53, 43]];
// ぼうしの 丘の 上に しきつめた ぼうし（1まいの 絵）
export const DRIFT_PRINTS18A = [{ art: 'hats18', x: 15.5, y: 51, w: 23, h: 14 }];
// 地図に 直に 置く 絵: ぼうしの 丘・調べる ぼうし・船の 山の 正面。ドアの すき間の 明かり（wdlit・wdlit7）と 持ち主の いる ぼうし（whq1〜3）・風見（wvane）は、物語の 係が 印を つけて 足す
export const DRIFT_SCENERY18A = (() => { const P = DRIFT_POS18A, c = (q, k) => ({ k, x: q.x + 0.5, y: q.y + 0.84 }); return [c(P.hill, 'whill'), ...P.hats.map((q, i) => c(q, `whx${i + 1}`)), { k: 'wfar1', x: 21, y: 0.6, s: 1.7 }, { k: 'wfar1', x: 47, y: 0.7, s: 1.6, flip: true }, { k: 'wfar1', x: 34, y: 0.8, s: 2.1 }, { k: 'wfar0', x: 26, y: 2.2, s: 1.35, flip: true }, { k: 'wfar0', x: 42, y: 2.3, s: 1.3 }, { k: 'wfar0', x: 11, y: 2.4, s: 1.15 }, { k: 'wfar0', x: 55, y: 2.5, s: 1.1, flip: true }, { k: 'wpile0', x: 17, y: 5.6 }, { k: 'wpile1', x: 48.5, y: 5.6 }, { k: 'wgate18', x: 32.5, y: 6.2 }, ...DRIFT_COLOR18A.map(([k, x, y]) => ({ k, x: x + 0.5, y: y + 0.84 }))]; })();
export const DRIFT_ROWS18A = (() => {
  const W = 64, H = 78, g = grid(W, H, '~'), P = DRIFT_POS18A, A = ['~'], G = ['g'];
  disc(g, 31.5, 52, 29, 19, 'g', A); disc(g, 31, 30, 27, 18, 'g', A); disc(g, 32, 14, 25, 12, 'g', A); disc(g, 56, 13, 7, 7, 'g', A); // 島の 形
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === 'g' && y < 60) { let e = 9; for (let b = -2; b < 3; b++) for (let a = -2; a < 3; a++) if ((g[y + b]?.[x + a] ?? '~') === '~') e = Math.min(e, Math.hypot(a, b)); if (e < 2.1) g[y][x] = 'e'; } for (const r of g) r.forEach((c, x) => { if (c === 'e') r[x] = '#'; });
  fill(g, 7, 0, 57, 5, '#'); // 北は 船の 山の すそ
  for (const [x, y] of [[29, 45], [44, 27], [20, 24], [47, 13]]) { fill(g, x - 2, y, x + 2, y, '.', G); g[y][x] = 'N'; } // 砂の 小山（よこ 5）
  disc(g, P.letters[4].x + 1.5, 33, 13, 7.4, 'l', G); disc(g, 16, 51.5, 9, 5, 'H', G);
  // 歩く 道すじ（かたい 砂。2〜3マス）
  const walk = (l) => { for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, d] = l[i], n = Math.max(Math.abs(c - a), Math.abs(d - b)) * 2; for (let k = 0; k <= n; k++) { const x = a + (c - a) * k / n, y = b + (d - b) * k / n; disc(g, x + 0.5, y + 0.5, 1.5, 1.3, 'p', ['g']); } } };
  walk([[31, 69], [31, 60], [33, 52], [32, 44], [31, 38]]); walk([[32, 54], [25, 53]]); walk([[33, 51], [42, 49], [48, 47], [54, 52]]); walk([[45, 47], [46, 41]]); walk([[32, 27], [33, 20], [32, 14], [32, 7]]); walk([[34, 17], [44, 18], [53, 14], [57, 13]]); walk([[24, 40], [16, 38], [13, 31]]);
  for (let x = 0; x < W; x++) for (let y = 60; y < 74; y++) if (g[y][x] === 'g' && g[y + 1]?.[x] === '~') { g[y][x] = 'p'; if (g[y - 1][x] === 'g') g[y - 1][x] = 'p'; } // なみうちぎわ
  // 寄った 物の 波: 南の 浜に 4本の 線
  for (const [y0, x0, x1] of [[67, 10, 53], [63, 6, 57], [59, 4, 59], [55, 38, 58]]) for (let x = x0; x <= x1; x++) { const y = Math.round(y0 - ((x - 31) / 24) ** 2 * 2 + Math.sin(x * 0.7) * 0.6); if (g[y]?.[x] === 'g') g[y][x] = 'v'; }
  const free = (x, y, r = 1) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (!'gvl'.includes(g[y + b]?.[x + a])) return false; return true; }, spots = [...P.doors, ...P.letters, ...P.hats, ...P.lost], quiet = [[P.stand, 3], [P.fuura, 4], [P.perch, 3], [P.kites, 3], [P.umbrella, 4], [P.bottles, 3], [P.back, 3], ...spots.map((q) => [q, 1])], calm = (x, y) => quiet.every(([q, r]) => Math.abs(q.x - x) > r || Math.abs(q.y - y) > r);
  P.doors.forEach((q, i) => { g[q.y][q.x] = String(i + 1); }); // 七つの ドア。ほかの ドアは 間に たがいちがい（手前 1マスは あける）
  for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const x = 37 + i * 2 + (j & 1), y = 36 + j * 2; if (g[y]?.[x] === 'g' && calm(x, y) && 'gl'.includes(g[y + 1][x]) && ((x - 47.5) / 9.5) ** 2 + ((y - 45) / 9) ** 2 < 1 && rnd(i, j + 9) < 62) g[y][x] = 'D'; }
  fill(g, P.hill.x - 3, P.hill.y - 2, P.hill.x + 3, P.hill.y, '.', ['g', 'p', 'v', 'H']); for (const q of P.hats) g[q.y][q.x] = '.'; put(g, [[6, 47], [25, 49], [23, 57], [10, 57]].filter(([x, y]) => free(x, y, 0)), 'h'); // 丘の 足もと（よこ 7・たて 3）と、こぼれた ぼうし
  const wide = (q, r, k) => { fill(g, q.x - r, q.y, q.x + r, q.y, '.'); g[q.y][q.x] = k; }; wide(P.umbrella, 2, 'u'); wide(P.bottles, 1, 'B'); g[P.perch.y][P.perch.x] = 'P'; g[P.kites.y][P.kites.x] = 'k';
  for (const [k, x, y] of DRIFT_COLOR18A) if (k !== 'wbhat' && k !== 'wrkite') g[y][x] = '.'; else if (!'gvl'.includes(g[y][x])) g[y][x] = 'g';
  // 帆柱の 林
  for (let y = 10; y < 25; y++) for (let x = 8; x < 56; x++) { const r = rnd(x * 3, y * 5); if (free(x, y) && calm(x, y) && r < 62 && (x + y * 2) % 5 === 0 && DRIFT_COLOR18A.every(([, a, b]) => Math.abs(a - x) > 1 || Math.abs(b - y) > 1)) g[y][x] = r < 40 ? 'M' : 't'; }
  g[P.mast.y][P.mast.x] = 'M'; for (const [x0, y0] of [[36, 12], [24, 15], [45, 21]]) { let b = null, e = 99; g.forEach((r, y) => r.forEach((c, x) => { const d = Math.hypot(x - x0, y - y0); if (c === 'M' && d < e && !(x === P.mast.x && y === P.mast.y)) { e = d; b = [x, y]; } })); if (b) g[b[1]][b[0]] = 'K'; } // 赤い 凧の 帆柱 3本
  // 大きな 物（よこ 3マスの まん中）
  const three = (x, y, k) => { if ([-1, 0, 1].every((a) => 'gvl'.includes(g[y][x + a]))) { g[y][x - 1] = g[y][x + 1] = '.'; g[y][x] = k; } }; three(24, 63, 'R'); three(48, 62, 'R'); three(49, 33, 'R'); three(17, 61, 'O'); three(44, 66, 'O'); three(18, 19, 'O'); three(9, 41, 'O');
  put(g, [[38, 58], [40, 21], [14, 41]].filter(([x, y]) => free(x, y, 0)), 'A');
  for (let y = 26; y < 41; y++) for (let x = 17; x < 45; x++) if (g[y][x] === 'l' && calm(x, y) && rnd(x, y) < 5 && free(x, y)) g[y][x] = 'm';
  // 線の 上の 物・ちらばる 物
  for (let y = 26; y < 71; y++) for (let x = 3; x < 61; x++) { if (!calm(x, y) || !free(x, y, 0)) continue; const r = rnd(x * 7 + 1, y * 3 + 2), v = g[y][x] === 'v'; if ('FURO'.includes(g[y][x - 1]) || 'FURO'.includes(g[y][x - 2]) || 'FURO.'.includes(g[y - 1][x])) continue; if (v && r < 62) g[y][x] = r < 45 ? 'F' : r < 54 ? 'U' : 'c'; else if (g[y][x] === 'g' && free(x, y) && r < 2) g[y][x] = r ? 'U' : 'F'; }
  fill(g, P.north.x - 1, 6, P.north.x + 1, 8, 'b'); return toRows(g);
})();

// ───── 船の 山（1〜4階）─────  ここから 風が ある。# 船の 中の かべ / g 船の 腹（床）/ o 足元の 丸窓 / x 板の 抜けた 穴 / c 食堂の 天井（床）/ a 船長室の 天井（床）/ d 甲板 / S 下がった 帆 / f 灰色の 空 / = 手すり / T 階段
//   Y シャンデリア / q 重ねた 皿 / n 献立の 札 / C 逆さの 時計 / k 机 / L ランプ / W つり床（よこ3の まん中）/ B 青い 帆の 船（よこ5の まん中）/ e 倒れた 荷 / i 風の 見える 布 / u 風の 抜ける あな / Z 星の つぎの 帆 / . 足もと
// 綱: 引くと 印が つき、もう一度 引くと 消える（どちらの 向きでも、出られなく なる 所は ない。test/c18a-land.test.js）。印の 名前は ROPES18A の flag
export const ROPES18A = [
  { floor: 1, flag: 'c18a_rope1', x: 24, y: 24 }, { floor: 2, flag: 'c18a_rope2', x: 37, y: 15 },
  { floor: 4, flag: 'c18a_rope3', x: 8, y: 34 }, { floor: 4, flag: 'c18a_rope4', x: 38, y: 20 }, { floor: 4, flag: 'c18a_rope5', x: 6, y: 18 },
];
// 帆の とびら（x・y・w・h の マス）。open: true … 印が つくと 開く、false … 印が つくと 下りる
export const SAILS18A = [
  { floor: 1, flag: 'c18a_rope1', x: 9, y: 22, w: 4, h: 1, open: true }, { floor: 1, flag: 'c18a_rope1', x: 35, y: 22, w: 4, h: 1, open: false },
  { floor: 2, flag: 'c18a_rope2', x: 21, y: 13, w: 4, h: 1, open: true }, { floor: 2, flag: 'c18a_rope2', x: 9, y: 26, w: 4, h: 1, open: true },
  { floor: 4, flag: 'c18a_rope3', x: 20, y: 28, w: 4, h: 1, open: true }, { floor: 4, flag: 'c18a_rope3', x: 6, y: 14, w: 4, h: 1, open: false },
  { floor: 4, flag: 'c18a_rope4', x: 14, y: 20, w: 1, h: 4, open: true }, { floor: 4, flag: 'c18a_rope4', x: 6, y: 28, w: 4, h: 1, open: true }, { floor: 4, flag: 'c18a_rope4', x: 34, y: 14, w: 4, h: 1, open: false },
  { floor: 4, flag: 'c18a_rope5', x: 20, y: 14, w: 4, h: 1, open: true }, { floor: 4, flag: 'c18a_rope5', x: 29, y: 33, w: 1, h: 4, open: true },
];
// 突風の 道（shared/c18a-wind.js）。階ごと。back … 当たった 人が 落ちる、一つ 下の 足場
export const WIND18A = [
  [{ id: 'w1a', at: 0, x: 15, y: 31, w: 19, h: 2, dir: 'right', flag: { x: 20, y: 30 }, back: { x: 24, y: 37 } },
    { id: 'w1b', at: 1900, x: 5, y: 17, w: 12, h: 2, dir: 'left', flag: { x: 14, y: 16 }, back: { x: 11, y: 26 }, on: 'c18a_rope1' },
    { id: 'w1c', at: 3100, x: 31, y: 17, w: 12, h: 2, dir: 'right', flag: { x: 33, y: 16 }, back: { x: 36, y: 26 }, off: 'c18a_rope1' }],
  [{ id: 'w2a', at: 0, x: 6, y: 20, w: 34, h: 2, dir: 'left', flag: { x: 31, y: 19 }, back: { x: 34, y: 29 } },
    { id: 'w2b', at: 2600, x: 6, y: 9, w: 34, h: 2, dir: 'right', flag: { x: 14, y: 8 }, back: { x: 10, y: 16 } }],
  [],
  [{ id: 'w4a', at: 0, x: 16, y: 24, w: 13, h: 2, dir: 'right', flag: { x: 18, y: 23 }, back: { x: 22, y: 34 }, on: 'c18a_rope3' },
    { id: 'w4b', at: 2100, x: 31, y: 23, w: 9, h: 2, dir: 'left', flag: { x: 37, y: 22 }, back: { x: 22, y: 34 }, off: 'c18a_rope4' },
    { id: 'w4c', at: 3700, x: 16, y: 9, w: 13, h: 2, dir: 'left', flag: { x: 27, y: 8 }, back: { x: 22, y: 21 } }],
];
export const WRECK_POS18A = [
  { arrive: { x: 24, y: 41 }, south: { x: 24, y: 43 }, north: { x: 24, y: 3 }, back: { x: 24, y: 5 }, talk: { x: 24, y: 38 }, window: { x: 23, y: 39 }, rope: { x: 24, y: 24 }, cargo: { x: 29, y: 38 }, blueShip: { x: 10, y: 11 }, steps: { x: 16, y: 11 }, barrel: { x: 22, y: 31 }, spouts: [{ x: 28, y: 10 }, { x: 33, y: 9 }], spoutTo: { x: 24, y: 37 } }, // 1階 荷船の 腹（barrel … 飛んで 行く たる。穴は x 33〜34・y 31〜32）
  { arrive: { x: 8, y: 36 }, south: { x: 8, y: 38 }, north: { x: 36, y: 3 }, back: { x: 36, y: 5 }, talk: { x: 12, y: 35 }, plates: { x: 23, y: 31 }, menu: { x: 28, y: 28 }, rope: { x: 37, y: 15 }, spouts: [{ x: 38, y: 6 }], spoutTo: { x: 10, y: 34 } }, // 2階 客船の 食堂
  { arrive: { x: 22, y: 37 }, south: { x: 22, y: 39 }, north: { x: 22, y: 4 }, back: { x: 22, y: 9 }, talk: { x: 22, y: 35 }, desk: { x: 17, y: 32 }, log: { x: 17, y: 32 }, lamp: { x: 19, y: 32 }, hammock: { x: 27, y: 34 }, clock: { x: 25, y: 29 }, rest: { x: 24, y: 34 }, deck: { x: 7, y: 7, w: 30, h: 14 }, boss: { x: 22, y: 12 }, bossStart: { x: 22, y: 18 }, bossTrig: { x: 20, y: 20, w: 5, h: 1 }, bossAfter: { x: 17, y: 11 } }, // 3階 逆さの 船長室（休み所）と 平らな 甲板
  { arrive: { x: 22, y: 36 }, south: { x: 22, y: 38 }, north: { x: 22, y: 3 }, back: { x: 22, y: 5 }, talk: { x: 22, y: 33 }, patch: { x: 25, y: 18 }, spouts: [{ x: 7, y: 6 }, { x: 37, y: 6 }, { x: 37, y: 33 }, { x: 11, y: 18 }, { x: 27, y: 6 }], spoutTo: { x: 22, y: 34 } }, // 4階 帆の 迷路（spouts … 風の 抜ける あな。はじめの 部屋へ もどれる）
];
export const WRECK_CHESTS18A = [[[8, 38], [40, 11]], [[7, 16], [7, 6]], [], [[10, 6], [40, 7], [40, 35]]]; // 宝箱の 所（中身は 物語の 係）
export const WRECK_PRINTS18A = [
  [{ art: 'steps18', x: 17, y: 8, w: 18, h: 14, pts: [[-6, 4], [-1, 3.4], [3, -0.6], [6.6, -2.6], [7, -5.6]] }, { art: 'light18', x: 24, y: 41, w: 9, h: 7 }, ...[[29, 35], [16, 23], [8, 6], [21, 4], [40, 7]].map(([x, y]) => ({ art: 'beam18', x: x + 1.6, y: y + 3.6, w: 8, h: 5.4 }))], // 丸窓から さす 光の すじ
  [...[[10, 31.6, 9, 4], [27, 32, 13, 4], [22, 20, 24, 4], [22, 8.6, 22, 3.4]].map(([x, y, w, h]) => ({ art: 'rug18', x, y, w, h })), { art: 'shade18', x: 10, y: 33, w: 7, h: 3 }], // はがれて 落ちた 赤い じゅうたん
  [{ art: 'light18', x: 19, y: 33, w: 9, h: 6 }, { art: 'light18', x: 22, y: 13, w: 26, h: 13, a: 0.3 }, { art: 'chain18', x: 22, y: 13, w: 30, h: 15 }],
  [[22, 34], [9, 32], [22, 22], [36, 19], [8, 20], [22, 8], [36, 8], [8, 8]].map(([x, y]) => ({ art: 'light18', x, y, w: 8, h: 6 })),
];
const at = (k, x, y, o = {}) => ({ k, x: x + 0.5, y: y + 0.84, ...o });
const wallAt = (k, x, y) => at(k, x, y, { y: y + 1.03 }); // かべの 面の すぐ 前（y … かべの 一番 下の 列）
export const WRECK_SCENERY18A = [
  [[19, 35, 'wdeckw'], [29, 35, 'wports'], [9, 35, 'wbunkw'], [16, 23, 'wports'], [21, 23, 'wbunkw'], [30, 23, 'wstairw'], [8, 6, 'wports'], [15, 6, 'wdeckw'], [21, 4, 'wports'], [27, 4, 'wdeckw'], [34, 7, 'wstairw'], [40, 7, 'wports']].map(([x, y, k]) => wallAt(k, x, y)), // 横倒し: かべに 付いた 床板と 家具・横向きの 階段・丸窓
  [at('wtables', 10, 34), ...[[17, 27], [27, 27], [16, 14], [30, 14], [10, 4], [19, 4], [28, 4]].map(([x, y]) => wallAt('whangt', x, y))], // 逆さ: 部屋の 上の 辺から ぶら下がる 長い テーブルと いす
  [wallAt('wcapl', 16.4, 28), wallAt('wcapr', 28, 28)], [], // 逆さの 船長室: 舵輪・本だな・机・ランプ
];
export const WRECK_ROWS18A = (() => {
  const make = (w, h, bg, rects, extra) => { const g = grid(w, h, bg); for (const [x0, y0, x1, y1, c] of rects) fill(g, x0, y0, x1, y1, c); extra(g); return toRows(g); }, P = WRECK_POS18A;
  const scat = (g, on, n, ch, s, keep) => { let k = 0; for (let i = 0; i < 4000 && k < n; i++) { const x = 2 + Math.floor(hash2(i, 1, s) * (g[0].length - 4)), y = 2 + Math.floor(hash2(i, 2, s) * (g.length - 4)); let ok = true; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (!on.includes(g[y + b][x + a])) ok = false; if (!ok || keep(x, y)) continue; g[y][x] = ch; k++; } };
  const busy = (n) => (x, y) => { const q = Object.values(P[n]).flat().filter((v) => v.x !== undefined), L = WIND18A[n]; return q.some((v) => Math.abs(v.x - x) < 3 && Math.abs(v.y - y) < 3) || L.some((l) => (x >= l.x - 1 && x <= l.x + l.w && y >= l.y - 1 && y <= l.y + l.h) || (Math.abs(l.flag.x - x) < 2 && Math.abs(l.flag.y - y) < 2) || (Math.abs(l.back.x - x) < 2 && Math.abs(l.back.y - y) < 2)) || WRECK_CHESTS18A[n].some(([a, b]) => Math.abs(a - x) < 2 && Math.abs(b - y) < 2) || SAILS18A.some((s) => s.floor === n + 1 && x >= s.x - 2 && x <= s.x + s.w + 1 && y >= s.y - 3 && y <= s.y + s.h + 2); };
  const flags = (g, n) => { for (const l of WIND18A[n]) g[l.flag.y][l.flag.x] = 'i'; for (const r of ROPES18A) if (r.floor === n + 1) g[r.y][r.x] = 'r'; for (const q of [P[n].north, P[n].south]) g[q.y][q.x] = 'T'; for (const q of P[n].spouts || []) g[q.y][q.x] = 'u'; }, wide = (g, q, r, k) => { fill(g, q.x - r, q.y, q.x + r, q.y, '.'); g[q.y][q.x] = k; };
  return [
    make(48, 46, '#', [[17, 36, 31, 42, 'g'], [24, 43, 24, 43, 'g'], [5, 36, 14, 41, 'g'], [15, 38, 16, 40, 'g'], [22, 30, 26, 35, 'g'], [15, 30, 34, 33, 'g'], [5, 24, 42, 29, 'g'], [9, 14, 12, 23, 'g'], [35, 14, 38, 23, 'g'], [5, 15, 16, 20, 'g'], [31, 15, 42, 20, 'g'], [5, 7, 18, 14, 'g'], [31, 8, 42, 14, 'g'], [19, 5, 29, 11, 'g'], [24, 3, 24, 4, 'g']], (g) => {
      fill(g, 33, 31, 34, 32, 'x'); fill(g, 5, 17, 5, 18, 'x'); fill(g, 42, 17, 42, 18, 'x'); fill(g, 22, 39, 24, 39, 'o'); put(g, [[19, 41], [29, 40], [8, 27], [16, 26], [32, 27], [40, 26], [26, 8], [36, 11], [10, 39]], 'o'); flags(g, 0); wide(g, P[0].blueShip, 2, 'B'); g[P[0].cargo.y][P[0].cargo.x] = 'e'; scat(g, 'go', 20, 'e', 1741, busy(0));
    }),
    make(46, 42, '#', [[6, 28, 39, 37, 'c'], [8, 38, 8, 38, 'c'], [6, 15, 39, 25, 'c'], [6, 5, 39, 12, 'c'], [33, 26, 36, 27, 'c'], [9, 26, 12, 27, 'c'], [9, 13, 12, 14, 'c'], [21, 13, 24, 14, 'c'], [36, 3, 36, 4, 'c']], (g) => { flags(g, 1); g[P[1].plates.y][P[1].plates.x] = 'q'; g[P[1].menu.y][P[1].menu.x] = 'n'; put(g, [[13, 30], [33, 33], [19, 35], [16, 17], [27, 24], [31, 6], [21, 11]].flatMap(([x, y]) => [[x - 1, y], [x + 1, y]]), '.'); put(g, [[13, 30], [33, 33], [19, 35], [16, 17], [27, 24], [31, 6], [21, 11]], 'Y'); fill(g, 38, 20, 39, 21, 'x', ['c']); scat(g, 'c', 7, 'e', 1743, busy(1)); }),
    make(44, 42, '#', [[14, 29, 30, 38, 'a'], [22, 39, 22, 39, 'a'], [20, 22, 24, 28, 'g'], [0, 0, 43, 21, 'f'], [6, 6, 37, 21, 'd'], [20, 4, 24, 5, 'd']], (g) => { fill(g, 6, 21, 37, 21, '='); fill(g, 20, 21, 24, 21, 'd'); fill(g, 6, 6, 6, 21, '='); fill(g, 37, 6, 37, 21, '='); fill(g, 6, 6, 37, 6, '='); fill(g, 21, 5, 23, 6, 'd'); fill(g, 20, 4, 20, 5, '='); fill(g, 24, 4, 24, 5, '='); fill(g, 21, 4, 23, 4, '='); flags(g, 2); g[P[2].desk.y][P[2].desk.x] = 'k'; g[P[2].lamp.y][P[2].lamp.x] = 'L'; wide(g, P[2].hammock, 1, 'W'); g[P[2].clock.y][P[2].clock.x] = 'C'; put(g, [[15, 30], [29, 30], [15, 37]], 'e'); }),
    make(44, 41, 'S', [[4, 30, 13, 36, 'd'], [16, 30, 28, 37, 'd'], [31, 30, 41, 36, 'd'], [4, 16, 13, 26, 'd'], [16, 16, 28, 26, 'd'], [31, 16, 41, 26, 'd'], [4, 5, 13, 12, 'd'], [16, 5, 28, 12, 'd'], [31, 5, 41, 12, 'd'], [22, 3, 22, 4, 'd'], [22, 38, 22, 38, 'd'], [14, 32, 15, 35, 'd'], [29, 20, 30, 23, 'd']], (g) => { // 部屋 3×3。とびらは SAILS18A
      for (const s of SAILS18A) if (s.floor === 4) fill(g, s.x - (s.h > 1 ? 1 : 0), s.y - (s.w > 1 ? 1 : 0), s.x + s.w - 1 + (s.h > 1 ? 1 : 0), s.y + s.h - 1 + (s.w > 1 ? 1 : 0), 'd', ['S']); flags(g, 3); g[P[3].patch.y][P[3].patch.x] = 'Z'; scat(g, 'd', 9, 'e', 1747, busy(3));
    }),
  ];
})();
// ───── 頂上（44×36）─────  灰色の 空に、甲板が 1まい。船首が 右上へ 突き出す。鳥の 帆柱は 印 c18a_eater の あと
export const TOP_POS18A = { arrive: { x: 20, y: 29 }, south: { x: 20, y: 31 }, north: { x: 22, y: 2 }, back: { x: 20, y: 28 }, bow: { x: 32, y: 10 }, tip: { x: 30, y: 11 }, boss: { x: 22, y: 9 }, bossStart: { x: 22, y: 17 }, bossTrig: { x: 12, y: 20, w: 21, h: 1 }, fuura: { x: 25, y: 13 }, fuuraMast: { x: 24, y: 11 }, haruka: { x: 17, y: 12 }, harukaMast: { x: 15, y: 11 }, fire: { x: 28, y: 14 }, sit: [{ x: 26, y: 15 }, { x: 28, y: 16 }, { x: 30, y: 15 }] };
export const TOP_SCENERY18A = [
  at('wbow', 32, 10, { s: 1.7 }), ...[[8, 15, 0], [12, 9, 1], [34, 19, 2], [31, 25, 0], [9, 24, 2], [15, 11, 2], [24, 11, 0]].flatMap(([x, y, s]) => [at(`wmast${s}`, x, y, { s: 1.3, not: 'c18a_eater' }), at(`wbmast${s}`, x, y, { s: 1.3, flag: 'c18a_eater' })]),
];
export const TOP_ROWS18A = (() => { const g = grid(44, 36, 'f'); disc(g, 21, 18, 15, 12.6, 'd'); fill(g, 27, 10, 33, 16, 'd'); fill(g, 18, 28, 22, 30, 'd'); g[31][20] = 'T'; g[30][20] = 'd'; const o = g.map((r) => [...r]); o.forEach((r, y) => r.forEach((c, x) => { if (c === 'd' && !(x >= 18 && x <= 22 && y > 27) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => o[y + b]?.[x + a] === 'f')) g[y][x] = '='; })); fill(g, 30, 10, 34, 10, '.'); for (const [x, y] of [[8, 15], [12, 9], [34, 19], [31, 25], [9, 24], [15, 11], [24, 11]]) g[y][x] = '.'; return toRows(g); })();
export const DRIFT_CHESTS18A = [[6, 53], [56, 11], [10, 29]];
