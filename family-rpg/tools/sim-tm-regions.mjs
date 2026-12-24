// 第142回 T: 新しい 宝の地図を たくさん 作って、地方ごとの 数を かぞえる（node tools/sim-tm-regions.mjs [枚数]）
//   持って いる まだの 地図は 12まいまで（こえたら 古い 1まいを 見つけた ことに する。ふつうの 遊び方に 近い 形）
import { GameWorld } from '../public/js/shared/world/world.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { makeRng } from '../public/js/shared/rng.js';
import { grantTreasureMap } from '../public/js/shared/world/treasure.js';
import { TM_REGIONS } from '../public/js/shared/data/treasure-regions.js';

const N = Number(process.argv[2]) || 1000;
const flags = (...l) => Object.fromEntries(l.map((f) => [f, true]));
export const STAGES = {
  '序盤（第2章のあと）': flags('c1_clear', 'c2_ship', 'c2_clear'),
  '中盤（第5章の里のあと）': flags('c1_clear', 'c2_ship', 'c2_clear', 'c3_start', 'c3_gate', 'c3_mammoth', 'c3_mine', 'c3_onsen', 'c3_flare', 'c4_start', 'c4_zaid', 'c4_whale', 'c4_morgana', 'c5_sky', 'c5_village'),
  '終盤（第4部 第3章）': flags(...TM_REGIONS.map((r) => r.need).filter(Boolean), 'c3_gate', 'c3_mammoth', 'c3_mine', 'c3_onsen', 'c3_flare', 'c4_zaid', 'c4_morgana'),
};
const table = {};
for (const [name, f] of Object.entries(STAGES)) {
  const world = new GameWorld({ offline: true, rng: makeRng(142), rateLimit: false });
  const c = { id: 'x', name: 'ソラ', level: 60, flags: { ...f }, treasureMaps: [] };
  const count = {};
  for (let i = 0; i < N; i++) {
    const t = grantTreasureMap(world, c, { lv: 10 });
    count[t.map] = (count[t.map] || 0) + 1;
    if (c.treasureMaps.length > 12) c.treasureMaps.shift();
  }
  table[name] = count;
}
const names = Object.keys(table);
console.log(`| 地方 | ${names.join(' | ')} |`);
console.log(`|---|${names.map(() => '--:').join('|')}|`);
for (const r of TM_REGIONS) console.log(`| ${MAPS[r.map].name} | ${names.map((n) => table[n][r.map] || '―').join(' | ')} |`);
