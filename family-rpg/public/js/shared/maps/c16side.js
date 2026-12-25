// 第5部 第2章の より道（第158回）の 地図: 溶岩すべりの 川 c16b_race・発見帳のつづき 10（谷 3・火の 山 3・氷の 山 3・地下 1）※ ネタバレ注意（docs/plan-part5-ch2.md の 5）
//   ・溶岩すべりの 川は クエスト a27 の 間だけ 来る 所。よう岩の マスに 立てる（race16。maps/index.js の isBlocked）→ 遊びが 切れても、岸まで 歩いて、南か 北の はしから 帰れる
//   ・発見帳の 物は、その 地図が ある 時だけ おく（谷・地下の 地図は べつの 係の 物。まだ なければ 何も しない）
import { TB } from './c16-tiles.js';
import { npc, after, warp, base, add } from './c16-kit.js';
import { C15A } from './c15a-flags.js';
import { C16B_MAP, C16B_TRACKS, PART5_C16B_OPEN } from './c16b-flags.js';
import { PART5_C16C_OPEN, C16C_MAP } from './c16c-flags.js';
import { river16, RACE16, RACE_MAP16, RACE_BACK16 } from '../c16side.js';

export const RACE_NAME16 = '溶岩すべりの川';

// ───── 溶岩すべりの 川（25×280。南から 北へ）─────
const RH = 280, LAVA0 = 9, LAVA1 = 270; // よう岩の 行
export const RACE_ROWS16 = (() => {
  const g = [], h = (x, y) => ((x * 73 + y * 151 + x * y * 19 + (x ^ y) * 7) >>> 0) % 101;
  for (let y = 0; y < RH; y++) {
    const [a, b] = river16(Math.max(LAVA0, Math.min(LAVA1, y))), row = [];
    for (let x = 0; x < RACE16.W; x++) {
      const n = h(x, y), river = y >= LAVA0 && y <= LAVA1 && x >= a && x <= b;
      const bank = x >= a - 3 + (n % 3 === 0 && x < a ? 1 : 0) && x <= b + 3 - (n % 3 === 1 && x > b ? 1 : 0);
      row.push(river ? 'L' : !bank || x < 1 || x > RACE16.W - 2 ? 'W' : 'k');
    }
    g.push(row);
  }
  // 岸の かざり（川に ふれない 所。大きな 木は 2マス いじょう はなす）
  for (let y = 14; y < RH - 14; y += 3) { const [a, b] = river16(y), l = h(3, y) % 7, r = h(9, y) % 7; if (g[y][a - 2] === 'k') g[y][a - 2] = 'cC*Tr*g'[l]; if (g[y + 1][b + 2] === 'k') g[y + 1][b + 2] = '*Tgc*Cr'[r]; }
  for (const y of [LAVA0 - 1, LAVA1 + 1]) { const [a, b] = river16(y < 99 ? LAVA0 : LAVA1); for (const x of [a - 1, b + 1]) g[y][x] = 'l'; } // 出発と ゴールの 灯ろう
  for (const y of [0, RH - 1]) for (let x = 11; x <= 14; x++) g[y][x] = 'p';
  return g.map((r) => r.join(''));
})();
const LEG = { W: TB.CLIFF, k: TB.GROUND, g: TB.GEMFLOOR, '*': TB.FLOWER, p: TB.PATH, C: TB.GEM, c: TB.GEMS, r: TB.ROCK, T: TB.TREE, l: TB.LAMP_ON, L: TB.LAVA };
export const CHEER16 = [[60, -1], [118, 1], [176, -1], [226, 1]]; // 岸の お湯で 応援する 竜（進んだ 長さ・岸の がわ）
function buildRace() {
  const m = base(RACE_MAP16, RACE_NAME16, RACE_ROWS16, LEG, 'safe:c16b', { ground: TB.GROUND, outside: 'c16rock', bg2d: '#3a2028', bgm: C16B_TRACKS.river, flow: 'n', race16: true, morning: {}, noRura: { text: '溶岩すべりの、とちゅうだ' } });
  const home = { x: RACE_BACK16.x - 0.5, y: RACE_BACK16.y - 0.5 };
  for (const y of [0, RH - 1]) for (let x = 11; x <= 14; x++) warp(m, { x, y }, RACE_BACK16.map, home, 'down');
  CHEER16.forEach(([d, side], i) => { const y = Math.round(RACE16.Y0 - d), [a, b] = river16(y), cx = side < 0 ? a - 3 : b + 3;
    for (let j = -3; j < 2; j++) for (let i = -3; i < 4; i++) { const x = cx + i, k = (y + j) * m.w + x; if (x >= 0 && x < m.w && m.tiles[k] !== TB.LAVA) m.tiles[k] = TB.GROUND; } // お湯の まわりは 平らに
    m.npcs.push(npc(`c16race_${i}`, '応援の竜', [cx, y], 'c16sx_tub', 'c16side_cheer', { dir: side < 0 ? 'right' : 'left', solid: false })); });
  return m;
}

// ───── 発見帳のつづき ─────  [地図, かぎ, x, y]（相棒が かえって 発見帳を もらった あと。山の 中の 物も、そこまで 行ければ 見つかる）
export const FINDS16 = [
  ['c16a_valley', 'flower5', 36, 48], ['c16a_valley', 'bug4', 31, 35], ['c16a_valley', 'fish4', 30, 47],
  [C16B_MAP.foot, 'flower6', 20, 45], [C16B_MAP.river, 'bug5', 31, 47], [C16B_MAP.river, 'fish5', 28, 58],
  [C16C_MAP.foot, 'flower7', 22, 19], [C16C_MAP.foot, 'bug6', 37, 18], [C16C_MAP.cave, 'fish6', 36, 34],
  ['c16d_2', 'mush1', 33, 9],
];
export function attachC16Side(maps, openB = PART5_C16B_OPEN, openC = PART5_C16C_OPEN) {
  if (openB) add(maps, [buildRace()]);
  if (!openB && !openC) return;
  for (const [id, k, x, y] of FINDS16) if (maps[id]) maps[id].npcs.push(npc(`c16_f_${k}`, '名もない物', [x, y], `c16sx_${k}`, `c16_f_${k}`, { dir: 'down', solid: false, show: after(C15A.hatch) }));
}

