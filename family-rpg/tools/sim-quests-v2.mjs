// より道 2.0（攻めの クエスト。docs/plan-quests-v2.md）の 手配の 魔物 4体の 強さを 見る
// つかいかた: node tools/sim-quests-v2.mjs [回数] [w1,w2,w3,w4,bug]（強さの 段は w1:1〜w1:4 … 上級〜幻。H 係）
//   KIT=shop,star,prep … 物さし（tools/gear-kits.mjs。店・★・準備。なければ shop,star。第135回）
//   物さしの 人 … その ころの 4人（完全オート・職業Lv10）
//     Lv70 より 下 … せんし・そうりょ・まほう・ぶとう ／ Lv70 から … 勇者・大賢者・ゴッドハンド・大神官
//   人数（戦いの 人数で 強さを 合わせる … data/quests-v2.js の scaleByPeople。魔物の 仲間は 半人ぶん）:
//     ひとりだけ・人2人・人3人・人4人・人5人・1人＋魔物の 仲間3（半人ぶん × 3 → 3人ぶん）。4人・5人は 合わせる 前と 同じ
//   めやす（docs/plan-r135-review.md）: 基本 店50〜70%・★70〜90%／上級 ★60〜75%／超級 ★45〜60%／伝説 準備65〜80%／幻 準備45〜60%
import { kitChar, GEAR_KITS, storyHooks } from './gear-kits.mjs';
import { monsterChar } from './sim-monster-party.mjs';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { scaleByPeople } from '../public/js/shared/data/quests-v2.js';
import { jobChar } from './sim-jobs.mjs';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { fullHeal } from '../public/js/shared/stats.js';
import { scaleEnemy } from '../public/js/shared/data/treasure.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { QV_TIER_TOP, tierEnc } from '../public/js/shared/data/qv-tiers.js';

// ためし用: PATCH='{"qv_w_deer":{"str":300}}' … 魔物の 数を かえて はかる
if (process.env.PATCH) for (const [id, v] of Object.entries(JSON.parse(process.env.PATCH))) Object.assign(MONSTERS[id], v);

const N = Number(process.argv[2] || 40);
const ONLY = (process.argv[3] || 'w1,w2,w3,w4,bug').split(',');
const groupOf = (enc) => FIXED_ENCOUNTERS[enc].group.flatMap(([sp, n]) => Array(n).fill(sp));
// 人の 職業（先頭から 人数ぶん）。第1部の ころは 基本職・あとは 超級職（5人めは まもり）
const BASIC5 = ['warrior', 'priest', 'mage', 'monk', 'performer'];
const SUPER5 = ['hero', 'high_priest', 'daikenja', 'god_hand', 'guardian'];
const people = (lv, n, kit) => (lv < 70 ? BASIC5 : SUPER5).slice(0, n).map((j) => kitChar(jobChar, j, lv, kit));
const MONS = [['killer_karakuri', 'aggressive'], ['yggdra_child', 'heal'], ['great_dragon', 'balanced']];
export const QV_SIM = {
  w1: { enc: 'qv_w1', lv: 58 },
  w2: { enc: 'qv_w2', lv: 84 },
  w3: { enc: 'qv_w3', lv: 133 },
  w4: { enc: 'qv_w4', lv: 136 },
  bug: { enc: 'qv_a1_bug', lv: 56 },
};
// 強さの 段（H 係。data/qv-tiers.js）: 'w1:3' … w1 の 伝説。物さしの Lv は その 段の 魔物の Lv（おすすめLv）・人は その Lv の ころの 4人
for (const id of ['w1', 'w2', 'w3', 'w4']) {
  for (let t = 1; t <= QV_TIER_TOP; t++) {
    const enc = tierEnc(QV_SIM[id].enc, t);
    const lv = MONSTERS[FIXED_ENCOUNTERS[enc].group[0][0]].lv;
    QV_SIM[`${id}:${t}`] = { enc, lv };
  }
}
// やり方: solo … ひとりだけ / p2〜p5 … 人の 数 / k1mon … 1人＋魔物の 仲間3
export const QV_PARTIES = { solo: 'ひとりだけ', p2: '人2人', p3: '人3人', p4: '人4人', p5: '人5人', k1mon: '1人＋魔物3' };
function partyFor(id, key, lv, kit) {
  if (key === 'solo') return people(lv, 1, kit);
  if (key === 'k1mon') return [...people(lv, 1, kit), ...MONS.map(([sp, tac]) => { const c = monsterChar(sp, lv, 15, 10); c.tactics = tac; return c; })];
  return people(lv, Number(key.slice(1)), kit);
}
// 1回 戦う（world と 同じ: 戦いを 作った すぐ あとに 人数で 合わせる）
export function qvRun(id, key, seed, lv = null, kit = 'shop') {
  const s = QV_SIM[id];
  const enc = FIXED_ENCOUNTERS[s.enc];
  const party = partyFor(id, key, lv ?? s.lv, kit);
  for (const c of party) fullHeal(c);
  const b = new Battle({
    rng: makeRng(seed),
    allies: party.map((c) => ({ char: c, kind: c.species ? 'monster' : 'support', auto: true, tactics: c.tactics || 'balanced' })),
    enemies: groupOf(s.enc), boss: !!enc.boss, canFlee: false, hooks: storyHooks(lv ?? s.lv),
    enemyMod: enc.enemyLv ? (m) => scaleEnemy(m, enc.enemyLv, enc.enemyPow) : null,
  });
  const n = scaleByPeople(b);
  let t = 0;
  while (!b.over && t < 30 * 60 * 1000) { b.tick(50); t += 50; }
  const al = b.allies;
  return { n, outcome: b.result?.outcome || 'timeout', seconds: t / 1000, hpLeft: al.reduce((a, x) => a + x.hp, 0) / al.reduce((a, x) => a + x.maxHp, 0), deaths: al.filter((x) => !x.alive).length };
}
const pct = (x) => `${String(Math.round(x * 100)).padStart(3)}%`;
export function qvBatch(id, key = 'p4', n = N, lv = null, kit = 'shop') {
  const out = [];
  for (let i = 0; i < n; i++) out.push(qvRun(id, key, 9001 + i * 7919, lv, kit));
  const avg = (k) => out.reduce((a, r) => a + (r[k] || 0), 0) / n;
  return { win: out.filter((r) => r.outcome === 'win').length / n, sec: avg('seconds'), hp: avg('hpLeft'), deaths: avg('deaths'), n: out[0]?.n };
}
const row = (label, r) => console.log(`  ${label.padEnd(12)}（${r.n}人ぶん） 勝率 ${pct(r.win)}  平均${r.sec.toFixed(0).padStart(4)}秒  HP残${pct(r.hp)}  たおれた人${r.deaths.toFixed(2)}`);

if (process.argv[1].endsWith('sim-quests-v2.mjs')) {
  const kits = (process.env.KIT || 'shop,star').split(',');
  const keys = (process.env.PARTY || Object.keys(QV_PARTIES).join(',')).split(',');
  for (const id of ONLY) {
    const s = QV_SIM[id];
    if (!s) continue;
    console.log(`■ ${id}（${FIXED_ENCOUNTERS[s.enc].group.map(([sp]) => sp).join('・')}・物さし Lv${s.lv}）`);
    for (const kit of kits) for (const k of keys) row(`${GEAR_KITS[kit].label}・${QV_PARTIES[k]}`, qvBatch(id, k, N, null, kit));
  }
}
