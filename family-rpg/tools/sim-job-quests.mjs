// 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1）の クエストだけの ボス 6体の 強さを 見る
// つかいかた: node tools/sim-job-quests.mjs [回数] [war,mag,pri,mon,per,biz]
//   物さし … 第1部 クリアの ころ（Lv58）の 人（完全オート・職業Lv10・その ころの 店の いちばん よい 品。tools/sim-quests-v2.mjs と 同じ）
//     先頭は いつも その クエストの 系統の 職業（見せ場は その 系統の 人が いないと できないので、ボスの 時は かならず いる）。
//     あとは 戦士・僧侶・魔法使い・武闘家・旅芸人の じゅんに 人数ぶん（同じ 職業は 入れない）
//   人数（data/quests-v2.js の scaleByPeople。魔物の 仲間は 半人ぶん）
//   めやす（docs/plan-job-quests-v2.md の 1-3）: どの 人数でも 完全オートで 6〜8わり くらい（物語の ボスより 少し やさしい）
import { makeChar } from './sim.js';
import { tierFor } from './sim-tm.mjs';
import { monsterChar } from './sim-monster-party.mjs';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { scaleByPeople } from '../public/js/shared/data/quests-v2.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { fullHeal } from '../public/js/shared/stats.js';
import { scaleEnemy } from '../public/js/shared/data/treasure.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { jobChar } from './sim-jobs.mjs';

if (process.env.PATCH) for (const [id, v] of Object.entries(JSON.parse(process.env.PATCH))) Object.assign(MONSTERS[id], v);

const N = Number(process.argv[2] || 40);
const ONLY = (process.argv[3] || 'war,mag,pri,mon,per,biz').split(',');
const LV = 58;
const BASIC5 = ['warrior', 'priest', 'mage', 'monk', 'performer'];
// その クエストの 系統の 職業（先頭に 入れる）
export const JQ_SIM_JOB = { war: 'warrior', mag: 'mage', pri: 'priest', mon: 'monk', per: 'performer', biz: 'salaryman' };
const groupOf = (enc) => FIXED_ENCOUNTERS[enc].group.flatMap(([sp, n]) => Array(n).fill(sp));
const MONS = [['killer_karakuri', 'aggressive'], ['yggdra_child', 'heal'], ['great_dragon', 'balanced']];
export const JQ_PARTIES = { solo: 'ひとりだけ', p2: '人2人', p3: '人3人', p4: '人4人', p5: '人5人', k1mon: '1人＋魔物3' };
function partyFor(id, key) {
  // ボスまで 行けるのは その 系統の 人が いる 時だけ（見せ場が できない）なので、先頭は いつも その 系統の 職業
  const own = JQ_SIM_JOB[id];
  const order = [own, ...BASIC5.filter((j) => j !== own)];
  // 会社員は tools/sim.js の 物さしの 表に ないので、その ころの 店の ランクの いちばん よい 品で（tools/sim-jobs.mjs）
  const mk = (list) => list.map((j, i) => (BASIC5.includes(j) ? makeChar(j, LV, 10, `p${i}`, tierFor(LV)) : jobChar(j, LV, 10, `p${i}`)));
  if (key === 'solo') return mk(order.slice(0, 1));
  if (key === 'k1mon') return [...mk(order.slice(0, 1)), ...MONS.map(([sp, tac]) => { const c = monsterChar(sp, LV, 15, 10); c.tactics = tac; return c; })];
  return mk(order.slice(0, Number(key.slice(1))));
}
export function jqRun(id, key, seed) {
  const enc = FIXED_ENCOUNTERS[`jq_${id}_boss`];
  const party = partyFor(id, key);
  for (const c of party) fullHeal(c);
  const b = new Battle({
    rng: makeRng(seed),
    allies: party.map((c) => ({ char: c, kind: c.species ? 'monster' : 'support', auto: true, tactics: c.tactics || 'balanced' })),
    enemies: groupOf(`jq_${id}_boss`), boss: !!enc.boss, canFlee: false,
    enemyMod: enc.enemyLv ? (m) => scaleEnemy(m, enc.enemyLv, enc.enemyPow) : null,
  });
  const n = scaleByPeople(b);
  let t = 0;
  while (!b.over && t < 30 * 60 * 1000) { b.tick(50); t += 50; }
  const al = b.allies;
  return { n, outcome: b.result?.outcome || 'timeout', seconds: t / 1000, hpLeft: al.reduce((a, x) => a + x.hp, 0) / al.reduce((a, x) => a + x.maxHp, 0) };
}
export function jqBatch(id, key = 'p4', n = N) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(jqRun(id, key, 7001 + i * 7919));
  const avg = (k) => out.reduce((a, r) => a + (r[k] || 0), 0) / n;
  return { win: out.filter((r) => r.outcome === 'win').length / n, sec: avg('seconds'), hp: avg('hpLeft'), n: out[0]?.n };
}
const pct = (x) => `${String(Math.round(x * 100)).padStart(3)}%`;
if (process.argv[1].endsWith('sim-job-quests.mjs')) {
  const keys = (process.env.PARTY || Object.keys(JQ_PARTIES).join(',')).split(',');
  for (const id of ONLY) {
    console.log(`■ ${id}（${MONSTERS[FIXED_ENCOUNTERS[`jq_${id}_boss`].group[0][0]].name}・物さし Lv${LV}）`);
    for (const k of keys) {
      const r = jqBatch(id, k);
      console.log(`  ${JQ_PARTIES[k].padEnd(10)}（${r.n}人ぶん） 勝率 ${pct(r.win)}  平均${r.sec.toFixed(0).padStart(4)}秒  HP残${pct(r.hp)}`);
    }
  }
}
