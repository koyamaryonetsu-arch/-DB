// より道 2.0（攻めの クエスト。docs/plan-quests-v2.md）の 手配の 魔物 4体の 強さを 見る
// つかいかた: node tools/sim-quests-v2.mjs [回数] [w1,w2,w3,w4,bug]（強さの 段は w1:1〜w1:4 … 上級〜幻。H 係）
//   物さし … その ころの 4人（完全オート・職業Lv10・その ころの 店の いちばん よい 品）
//     w1（黄金の角の大ジカ・第1部 クリアの ころ Lv58）… せんし・そうりょ・まほう・ぶとう（tools/sim-boss.mjs の shopT）
//     w2（青い火の鳥・第2部 第7章の あと Lv84）… 勇者・大賢者・ゴッドハンド・大神官（店の ランク 14）
//     w3（雨よびの大ガエル・Lv133）・w4（七色こうらの大ガニ・Lv136）… 同じ 4人（店の ランク 17 ＋ 第4部 第1章 までの 店の 品）
//   人数（戦いの 人数で 強さを 合わせる … data/quests-v2.js の scaleByPeople。魔物の 仲間は 半人ぶん）:
//     ひとりだけ・人2人・人3人・人4人・人5人・1人＋魔物の 仲間3（半人ぶん × 3 → 3人ぶん）。4人・5人は 合わせる 前と 同じ
//   めやす（docs/plan-quests-v2.md の Q1の 実装メモ）: どの 人数でも 完全オートで 5わり いじょう・4人は 9わり いか（ボスより 少し 下〜同じ）
//   比べる ボス（同じ 物さし・完全オート）: w1 … ふつうの 4人では ない ので くらべない／w3・w4 … ワイダムマシン・ガブリュウ（しくみを 知らない 人）
import { runBattle, makeChar } from './sim.js';
import { tierFor } from './sim-tm.mjs';
import { monsterChar } from './sim-monster-party.mjs';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { scaleByPeople } from '../public/js/shared/data/quests-v2.js';
import { bossParty } from './sim-boss.mjs';
import { jobChar } from './sim-jobs.mjs';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { fullHeal } from '../public/js/shared/stats.js';
import { scaleEnemy } from '../public/js/shared/data/treasure.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { QV_TIER_TOP, tierEnc } from '../public/js/shared/data/qv-tiers.js';

// ためし用: PATCH='{"qv_w_deer":{"str":300}}' … 魔物の 数を かえて はかる
if (process.env.PATCH) for (const [id, v] of Object.entries(JSON.parse(process.env.PATCH))) Object.assign(MONSTERS[id], v);

const N = Number(process.argv[2] || 40);
const ONLY = (process.argv[3] || 'w1,w2,w3,w4,bug').split(',');
const LATE = ['9a', '9b', '9c', '9d', '10a', '10b', '10c', '10d', '11a', '11b', '11c', '11d', '12a', '12b', '12c', '12d'];
const lateShop = Object.keys(ITEMS).filter((id) => {
  const m = /^c(\d+)([a-d])s_/.exec(id);
  return m && LATE.includes(`${m[1]}${m[2]}`) && !ITEMS[id].star;
});
const groupOf = (enc) => FIXED_ENCOUNTERS[enc].group.flatMap(([sp, n]) => Array(n).fill(sp));
// 人の 職業（先頭から 人数ぶん）。第1部の ころは 基本職・あとは 超級職（5人めは まもり）
const BASIC5 = ['warrior', 'priest', 'mage', 'monk', 'performer'];
const SUPER5 = ['hero', 'high_priest', 'daikenja', 'god_hand', 'guardian'];
const basic = (lv, n) => BASIC5.slice(0, n).map((j, i) => makeChar(j, lv, 10, `p${i}`, tierFor(lv)));
const sup = (R, extra = []) => (lv, n) => SUPER5.slice(0, n).map((j) => jobChar(j, lv, R, j, extra));
const MONS = [['killer_karakuri', 'aggressive'], ['yggdra_child', 'heal'], ['great_dragon', 'balanced']];
export const QV_SIM = {
  w1: { enc: 'qv_w1', lv: 58, people: basic },
  w2: { enc: 'qv_w2', lv: 84, people: sup(14) },
  w3: { enc: 'qv_w3', lv: 133, people: sup(17, lateShop) },
  w4: { enc: 'qv_w4', lv: 136, people: sup(17, lateShop) },
  bug: { enc: 'qv_a1_bug', lv: 56, people: basic },
};
// 強さの 段（H 係。data/qv-tiers.js）: 'w1:3' … w1 の 伝説。物さしの Lv は その 段の 魔物の Lv（おすすめLv）・人は その Lv の ころの 4人
//   Lv100 まで … 店の ランク 14／Lv130 まで … 16／それより 上 … 17 ＋ 第4部 第1章 までの 店の 品
const tierPeople = (lv) => (lv < 70 ? basic : lv <= 100 ? sup(14) : lv <= 130 ? sup(16) : sup(17, lateShop));
for (const id of ['w1', 'w2', 'w3', 'w4']) {
  for (let t = 1; t <= QV_TIER_TOP; t++) {
    const enc = tierEnc(QV_SIM[id].enc, t);
    const lv = MONSTERS[FIXED_ENCOUNTERS[enc].group[0][0]].lv;
    QV_SIM[`${id}:${t}`] = { enc, lv, people: tierPeople(lv) };
  }
}
// やり方: solo … ひとりだけ / p2〜p5 … 人の 数 / k1mon … 1人＋魔物の 仲間3
export const QV_PARTIES = { solo: 'ひとりだけ', p2: '人2人', p3: '人3人', p4: '人4人', p5: '人5人', k1mon: '1人＋魔物3' };
function partyFor(id, key, lv) {
  const s = QV_SIM[id];
  if (key === 'solo') return s.people(lv, 1);
  if (key === 'k1mon') return [...s.people(lv, 1), ...MONS.map(([sp, tac]) => { const c = monsterChar(sp, lv, 15, 10); c.tactics = tac; return c; })];
  return s.people(lv, Number(key.slice(1)));
}
// 1回 戦う（world と 同じ: 戦いを 作った すぐ あとに 人数で 合わせる）
export function qvRun(id, key, seed, lv = null) {
  const s = QV_SIM[id];
  const enc = FIXED_ENCOUNTERS[s.enc];
  const party = partyFor(id, key, lv ?? s.lv);
  for (const c of party) fullHeal(c);
  const b = new Battle({
    rng: makeRng(seed),
    allies: party.map((c) => ({ char: c, kind: c.species ? 'monster' : 'support', auto: true, tactics: c.tactics || 'balanced' })),
    enemies: groupOf(s.enc), boss: !!enc.boss, canFlee: false,
    enemyMod: enc.enemyLv ? (m) => scaleEnemy(m, enc.enemyLv, enc.enemyPow) : null,
  });
  const n = scaleByPeople(b);
  let t = 0;
  while (!b.over && t < 30 * 60 * 1000) { b.tick(50); t += 50; }
  const al = b.allies;
  return { n, outcome: b.result?.outcome || 'timeout', seconds: t / 1000, hpLeft: al.reduce((a, x) => a + x.hp, 0) / al.reduce((a, x) => a + x.maxHp, 0), deaths: al.filter((x) => !x.alive).length };
}
const pct = (x) => `${String(Math.round(x * 100)).padStart(3)}%`;
export function qvBatch(id, key = 'p4', n = N, lv = null) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(qvRun(id, key, 9001 + i * 7919, lv));
  const avg = (k) => out.reduce((a, r) => a + (r[k] || 0), 0) / n;
  return { win: out.filter((r) => r.outcome === 'win').length / n, sec: avg('seconds'), hp: avg('hpLeft'), deaths: avg('deaths'), n: out[0]?.n };
}
const row = (label, r) => console.log(`  ${label.padEnd(12)}（${r.n}人ぶん） 勝率 ${pct(r.win)}  平均${r.sec.toFixed(0).padStart(4)}秒  HP残${pct(r.hp)}  たおれた人${r.deaths.toFixed(2)}`);

if (process.argv[1].endsWith('sim-quests-v2.mjs')) {
  const keys = (process.env.PARTY || Object.keys(QV_PARTIES).join(',')).split(',');
  for (const id of ONLY) {
    const s = QV_SIM[id];
    if (!s) continue;
    console.log(`■ ${id}（${FIXED_ENCOUNTERS[s.enc].group.map(([sp]) => sp).join('・')}・物さし Lv${s.lv}）`);
    for (const k of keys) row(QV_PARTIES[k], qvBatch(id, k));
  }
}
