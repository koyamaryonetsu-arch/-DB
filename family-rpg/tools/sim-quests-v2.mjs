// より道 2.0（攻めの クエスト。docs/plan-quests-v2.md）の 手配の 魔物 4体の 強さを 見る
// つかいかた: node tools/sim-quests-v2.mjs [回数] [w1,w2,w3,w4,bug]
//   物さし … その ころの 4人（完全オート・職業Lv10・その ころの 店の いちばん よい 品）
//     w1（黄金の角の大ジカ・第1部 クリアの ころ Lv58）… せんし・そうりょ・まほう・ぶとう（tools/sim-boss.mjs の shopT）
//     w2（青い火の鳥・第2部 第7章の あと Lv84）… 勇者・大賢者・ゴッドハンド・大神官（店の ランク 14）
//     w3（雨よびの大ガエル・Lv133）・w4（七色こうらの大ガニ・Lv136）… 同じ 4人（店の ランク 17 ＋ 第4部 第1章 までの 店の 品）
//   ならべて 出す: 4人・2人（前の 2人）・ひとつ 上の レベルの 4人
//   めやす（docs/plan-quests-v2.md の Q1の 実装メモ）: 4人の 完全オートで 5わり いじょう・9わり いか（ボスより 少し 下〜同じ）
//   比べる ボス（同じ 物さし・完全オート）: w1 … ふつうの 4人では ない ので くらべない／w3・w4 … ワイダムマシン・ガブリュウ（しくみを 知らない 人）
import { runBattle } from './sim.js';
import { bossParty } from './sim-boss.mjs';
import { jobChar } from './sim-jobs.mjs';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { fullHeal } from '../public/js/shared/stats.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';

// ためし用: PATCH='{"qv_w_deer":{"str":300}}' … 魔物の 数を かえて はかる
if (process.env.PATCH) for (const [id, v] of Object.entries(JSON.parse(process.env.PATCH))) Object.assign(MONSTERS[id], v);

const N = Number(process.argv[2] || 40);
const ONLY = (process.argv[3] || 'w1,w2,w3,w4,bug').split(',');
const JOBS4 = ['hero', 'daikenja', 'god_hand', 'high_priest'];
const LATE = ['9a', '9b', '9c', '9d', '10a', '10b', '10c', '10d', '11a', '11b', '11c', '11d', '12a', '12b', '12c', '12d'];
const lateShop = Object.keys(ITEMS).filter((id) => {
  const m = /^c(\d+)([a-d])s_/.exec(id);
  return m && LATE.includes(`${m[1]}${m[2]}`) && !ITEMS[id].star;
});
const groupOf = (enc) => FIXED_ENCOUNTERS[enc].group.flatMap(([sp, n]) => Array(n).fill(sp));
export const QV_SIM = {
  w1: { enc: 'qv_w1', lv: 58, party: (lv) => bossParty(lv, 'shopT') },
  w2: { enc: 'qv_w2', lv: 84, party: (lv) => JOBS4.map((j) => jobChar(j, lv, 14, j)) },
  w3: { enc: 'qv_w3', lv: 133, party: (lv) => JOBS4.map((j) => jobChar(j, lv, 17, j, lateShop)) },
  w4: { enc: 'qv_w4', lv: 136, party: (lv) => JOBS4.map((j) => jobChar(j, lv, 17, j, lateShop)) },
  bug: { enc: 'qv_a1_bug', lv: 56, party: (lv) => bossParty(lv, 'shopT') },
};
const pct = (x) => `${String(Math.round(x * 100)).padStart(3)}%`;
// 1つの 戦いを n 回（mk … 味方を 作る）
export function qvBatch(id, n = N, mk = null, lv = null) {
  const s = QV_SIM[id];
  const L = lv ?? s.lv;
  const enc = FIXED_ENCOUNTERS[s.enc];
  const out = [];
  for (let i = 0; i < n; i++) {
    const party = (mk || s.party)(L);
    for (const c of party) fullHeal(c);
    out.push(runBattle(party, groupOf(s.enc), { seed: 9001 + i * 7919, boss: !!enc.boss, enemyLv: enc.enemyLv, enemyPow: enc.enemyPow }));
  }
  const win = out.filter((r) => r.outcome === 'win').length / n;
  const avg = (k) => out.reduce((a, r) => a + (r[k] || 0), 0) / n;
  return { win, sec: avg('seconds'), hp: avg('hpLeft'), deaths: avg('deaths') };
}
const row = (label, r) => console.log(`  ${label.padEnd(16)} 勝率 ${pct(r.win)}  平均${r.sec.toFixed(0).padStart(4)}秒  HP残${pct(r.hp)}  たおれた人${r.deaths.toFixed(2)}`);

if (process.argv[1].endsWith('sim-quests-v2.mjs')) {
  for (const id of ONLY) {
    const s = QV_SIM[id];
    if (!s) continue;
    console.log(`■ ${id}（${FIXED_ENCOUNTERS[s.enc].group.map(([sp]) => sp).join('・')}・物さし Lv${s.lv}）`);
    row('4人', qvBatch(id));
    row('2人', qvBatch(id, N, (lv) => s.party(lv).slice(0, 2)));
    row(`4人 Lv${s.lv + 3}`, qvBatch(id, N, null, s.lv + 3));
  }
}
