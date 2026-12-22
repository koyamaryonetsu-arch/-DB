// 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1）の クエストだけの ボスの 強さを 見る
// つかいかた: node tools/sim-job-quests.mjs [回数] [war,mag,…]
//   LVS=58,100,180 … パーティーの Lv（ボスは その 平均Lv に 合わせて 強く なる … data/jq-monsters.js の jqLvScale。J2）。なければ 58
//   PARTY=p4,solo … 人数（なければ 全部）
//   KIT=shop,star,prep … 物さし（tools/gear-kits.mjs。店・★・準備。なければ shop,star。第135回）
//   物さしの 人（完全オート・作戦「バランス」・職業Lv10）:
//     Lv70 より 下 … 先頭は いつも その クエストの 系統の 基本職。あとは 戦士・僧侶・魔法使い・武闘家・旅芸人の じゅんに 人数ぶん（同じ 職業は 入れない）
//     Lv70 から … 超級職（先頭は その 系統の 超級職〈JQ_SIM_LEAD〉。あとは 勇者・大神官・大賢者・ゴッドハンド・ガーディアン）
//   ROAD=1 … ボスでは なく 道を ふさぐ 魔物（めやす: 店の 4人で 30〜60びょう・ほとんど 負けない・少しは へる）
//   人数（data/quests-v2.js の scaleByPeople。魔物の 仲間は 半人ぶん）
//   めやす（docs/plan-job-quests-v2.md の 1-3・J2 実装メモ）: どの Lv でも 4人・完全オートで 店 4〜6わり・★ 6〜8わり（第135回）
import { kitChar, GEAR_KITS, storyHooks } from './gear-kits.mjs';
import { monsterChar } from './sim-monster-party.mjs';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { scaleByPeople, peopleCount } from '../public/js/shared/data/quests-v2.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { fullHeal } from '../public/js/shared/stats.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { jqBattleMod, jqRoadMod, jqPartyLv, JQ_LV_K } from '../public/js/shared/data/jq-monsters.js';
import { jobChar } from './sim-jobs.mjs';

// ためし用: JQK='[[58,1,1],[100,3,2],…]' … Lv に 合わせる 表を かえて はかる
if (process.env.JQK) JQ_LV_K.splice(0, JQ_LV_K.length, ...JSON.parse(process.env.JQK));
if (process.env.PATCH) for (const [id, v] of Object.entries(JSON.parse(process.env.PATCH))) Object.assign(MONSTERS[id], v);

const MAIN = process.argv[1].endsWith('sim-job-quests.mjs');
const N = Number((MAIN && process.argv[2]) || 40);
const ALL = ['war', 'mag', 'pri', 'mon', 'per', 'biz', 'pol', 'cook', 'idol', 'rail', 'ball', 'kid', 'jester', 'gamer', 'okan', 'kishou'];
const ONLY = ((MAIN && process.argv[3]) || ALL.join(',')).split(',');
const BASIC5 = ['warrior', 'priest', 'mage', 'monk', 'performer'];
const SUPER5 = ['hero', 'high_priest', 'daikenja', 'god_hand', 'guardian'];
// その クエストの 系統の 職業（先頭に 入れる）。Lv70 から は JQ_SIM_LEAD（その 系統の 超級職）
export const JQ_SIM_JOB = {
  war: 'warrior', mag: 'mage', pri: 'priest', mon: 'monk', per: 'performer', biz: 'salaryman',
  pol: 'civil_local', cook: 'cook', idol: 'idol', rail: 'railman', ball: 'ballplayer', kid: 'schoolkid',
  jester: 'jester', gamer: 'gamer', okan: 'okan', kishou: 'kishou',
};
export const JQ_SIM_LEAD = {
  war: 'hero', mag: 'daikenja', pri: 'high_priest', mon: 'god_hand', per: 'star_diva', biz: 'shacho',
  pol: 'career', cook: 'star_chef', idol: 'star_diva', rail: 'keikyu_driver', ball: 'nitoryu', kid: 'highschooler',
  // J3: おかんの 系統には 超級職が ないので 上級職（最強のおかん）
  jester: 'm1_champion', gamer: 'esports_king', okan: 'saikyo_okan', kishou: 'tenkou_tsukai',
};
const groupOf = (enc) => FIXED_ENCOUNTERS[enc].group.flatMap(([sp, n]) => Array(n).fill(sp));
const MONS = [['killer_karakuri', 'aggressive'], ['yggdra_child', 'heal'], ['great_dragon', 'balanced']];
export const JQ_PARTIES = { solo: 'ひとりだけ', p2: '人2人', p3: '人3人', p4: '人4人', p5: '人5人', k1mon: '1人＋魔物3' };
// 人の 並び（先頭は その 系統。同じ 職業は 入れない）と 作り方
function people(id, lv, n, kit) {
  const [own, rest] = lv < 70 ? [JQ_SIM_JOB[id], BASIC5] : [JQ_SIM_LEAD[id], SUPER5];
  return [own, ...rest.filter((j) => j !== own)].slice(0, n).map((j) => kitChar(jobChar, j, lv, kit));
}
function partyFor(id, key, lv, kit) {
  if (key === 'solo') return people(id, lv, 1, kit);
  if (key === 'k1mon') return [...people(id, lv, 1, kit), ...MONS.map(([sp, tac]) => { const c = monsterChar(sp, lv, 15, 10); c.tactics = tac; return c; })];
  return people(id, lv, Number(key.slice(1)), kit);
}
// 1回 戦う（world と 同じ: 平均Lv に 合わせて から 人数で 合わせる）
//   road … 道を ふさぐ 魔物（jq_<系統>_road）
export function jqRun(id, key, seed, lv = 58, kit = 'shop', road = false) {
  const encId = `jq_${id}_${road ? 'road' : 'boss'}`;
  const enc = FIXED_ENCOUNTERS[encId];
  const party = partyFor(id, key, lv, kit);
  for (const c of party) fullHeal(c);
  const L = jqPartyLv(party, enc.partyLv || enc.roadLv);
  const allies = party.map((c) => ({ char: c, kind: c.species ? 'monster' : 'support', auto: true, tactics: c.tactics || 'balanced' }));
  const b = new Battle({
    rng: makeRng(seed),
    allies,
    enemies: groupOf(encId), boss: !!enc.boss, canFlee: false, hooks: storyHooks(lv),
    enemyMod: road ? jqRoadMod(L, peopleCount(allies), enc.roadHp) : enc.partyLv ? jqBattleMod(L, peopleCount(allies)) : null,
  });
  const n = scaleByPeople(b);
  let t = 0;
  while (!b.over && t < 30 * 60 * 1000) { b.tick(50); t += 50; }
  const al = b.allies;
  return { n, L, outcome: b.result?.outcome || 'timeout', seconds: t / 1000, hpLeft: al.reduce((a, x) => a + x.hp, 0) / al.reduce((a, x) => a + x.maxHp, 0) };
}
export function jqBatch(id, key = 'p4', n = N, lv = 58, kit = 'shop', road = false) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(jqRun(id, key, 7001 + i * 7919, lv, kit, road));
  const avg = (k) => out.reduce((a, r) => a + (r[k] || 0), 0) / n;
  return { win: out.filter((r) => r.outcome === 'win').length / n, sec: avg('seconds'), hp: avg('hpLeft'), n: out[0]?.n, L: out[0]?.L };
}
const pct = (x) => `${String(Math.round(x * 100)).padStart(3)}%`;
if (MAIN) {
  const keys = (process.env.PARTY || Object.keys(JQ_PARTIES).join(',')).split(',');
  const kits = (process.env.KIT || 'shop,star').split(',');
  const lvs = (process.env.LVS || '58').split(',').map(Number);
  for (const id of ONLY) {
    console.log(`■ ${id}（${MONSTERS[FIXED_ENCOUNTERS[`jq_${id}_boss`].group[0][0]].name}）`);
    for (const lv of lvs) {
      for (const kit of kits) for (const k of keys) {
        const r = jqBatch(id, k, N, lv, kit, process.env.ROAD === '1');
        console.log(`  Lv${String(lv).padStart(3)} ${GEAR_KITS[kit].label}・${JQ_PARTIES[k].padEnd(10)}（${r.n}人ぶん・ボスLv${r.L}） 勝率 ${pct(r.win)}  平均${r.sec.toFixed(0).padStart(4)}秒  HP残${pct(r.hp)}`);
      }
    }
  }
}
