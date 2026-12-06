// 第3部 第1章 第1幕「星ふるえの夜」（A: 世界と 物語）の マップを まとめる（maps/index.js の buildMaps で まぜる）
// ※ ネタバレ注意（docs/plan-part3.md の 9）
// ・maps/c9a-forest.js … 星ふるえの森 c9a_forest・ながれ星のくぼ地 c9a_crater
// ・maps/c9a-cave.js … 星の石の地下道 c9a_b1〜c9a_b4（光の輪。形は maps/c9a-rows.js、光の 計算は maps/c9a-light.js）
// ・maps/c9a-field.js … 今の ミドリナ地方の ホシフル村・星見の丘・ささやきの森の 入口に たす もの
// ・maps/c9a-flags.js … フラグ・マップの ID（9-4 の 名前の 約束。Z班）
import { buildC9aCaves, C9A_CAVE_IDS } from './c9a-cave.js?v=068592c500cd';
import { buildC9aForest, buildC9aCrater } from './c9a-forest.js?v=068592c500cd';
import { attachC9aField } from './c9a-field.js?v=068592c500cd';
import { C9A, C9A_MAP, C9A_MAP_IDS } from './c9a-flags.js?v=068592c500cd';
import { CRATER, CRATER_POS } from './c9a-rows.js?v=068592c500cd';
import { SEA_PLACES } from './ch2.js?v=068592c500cd';

// 第3部 第1章 第1幕の マップの ID（セーブに のこるので かえない）
export const CH9A_MAPS = [...C9A_MAP_IDS];
export { C9A_CAVE_IDS };

// ルーラの 行き先の id（セーブの visited に のこるので かえない）
export const RURA_CRATER9A = 'c9a_crater';
export function attachC9a(maps) {
  maps[C9A_MAP.forest] = buildC9aForest(maps.overworld);
  maps[C9A_MAP.crater] = buildC9aCrater();
  Object.assign(maps, buildC9aCaves());
  attachC9aField(maps);
  // 第108回: ルーラ（行った 所）… ながれ星のくぼ地（第3部の 宿と 店の ある 所。くぼ地の 中では ルーラを 唱えられる）
  //   出すのは 第1幕の あと（c9_act1。職人の テントが 立つ）。着く 所は 森から 着く 所（data/rura-places.js）
  const E = CRATER_POS.enter;
  SEA_PLACES[RURA_CRATER9A] = { name: 'ながれ星のくぼ地', map: C9A_MAP.crater, x: E.x, y: E.y, rect: [0, 0, CRATER[0].length, CRATER.length], cast: true, need: C9A.act1 };
}
