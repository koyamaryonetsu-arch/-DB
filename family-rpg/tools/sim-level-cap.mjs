// 家族と 一緒の 時の レベルの 上限（shared/level-cap.js）: 手伝う 人が まだ 強すぎないかを はかる
//   つかいかた: node tools/sim-level-cap.mjs [回数] [リーダーの レベル,…]
//   手伝う 人 … Lv155（上限が 155 より 上なら 上限の レベル）・手に 入る いちばん よい 装備（鍛えられる だけ 鍛えた 物）・全部の 職業を マスター（今の 職業は 突破3）
//   なし … 上限 なし／同じ … リーダーと 同じ レベル（前の きまり）／上限 … リーダーの 1.2倍（今の きまり。capFor）／ふつう … リーダーと 同じ レベルの 人（その ころの 店の 装備・その 職業の 系統だけ）
//   数 … その 敵 1体を 倒すまでの 回数（ふつうの 攻撃・その 人の いちばん 強い 技）と、敵の ふつうの 攻撃 1回で へる HP の わりあい
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { fullHeal, learnedAbilities, battleAbilityOk, computeStats } from '../public/js/shared/stats.js';
import { ALL_JOBS, JOB_MAX_LEVEL, JOBS } from '../public/js/shared/data/jobs.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { FIXED_ENCOUNTERS, ENCOUNTER_TABLES } from '../public/js/shared/data/encounters.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { CAP, capFor } from '../public/js/shared/level-cap.js';
import { upgradeId } from '../public/js/shared/data/items-forge.js';
import { isShopForge, maxPlus } from '../public/js/shared/data/forge.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { bestOf, starIdsAt, shopIdsAt, kitChar, assertRealEquip } from './gear-kits.mjs';
import { eraParty } from './sim-r110-era.mjs';
import { jobChar } from './sim-jobs.mjs';

const N = Number(process.argv[2] || 12), LEADS = (process.argv[3] || '10,30,60,100').split(',').map(Number), BASE_LV = 155;
const NO_ERASE = (id) => !/^(はかい|気まぐれ|マダンテ)$/.test(ABILITIES[id]?.name || ''); // かくりつで 消し去る・運だけ・MP を ぜんぶ 使う 技は 数えない
const PAIRS = [['物理', 'god_hand', 3], ['呪文', 'daikenja', 2]]; // 名前・手伝う 人の 職業・eraParty の 何番目

function helper(job, HELP_LV) {
  const c = jobChar(job, HELP_LV, 10, '手伝い');
  c.equip = bestOf(job, [...starIdsAt(HELP_LV), ...shopIdsAt(HELP_LV)]);
  for (const [s, id] of Object.entries(c.equip)) if (id && !isShopForge(id)) { const up = upgradeId(id, maxPlus(id, {})); if (ITEMS[up]) c.equip[s] = up; }
  assertRealEquip(c);
  for (const j of ALL_JOBS) c.jobs[j] = { lv: JOB_MAX_LEVEL, b: 9999 };
  c.jobs[job] = { lv: 25, b: 9999, tr: 3 };
  fullHeal(c);
  return c;
}
const capped = (c, cap) => { const x = { ...c, [CAP]: cap }; fullHeal(x); return x; };
const normal = (i, job, L) => (L <= 50 ? eraParty(L)[i] : kitChar(jobChar, job, L, 'shop', 'ふつう'));

function perform(char, sp, cmd, seed) {
  const b = new Battle({ rng: makeRng(seed), allies: [{ char, kind: 'support', auto: true, tactics: 'balanced' }], enemies: [sp], boss: !!MONSTERS[sp].boss, canFlee: false });
  const a = b.allies[0], e = b.enemies[0], real = e.maxHp;
  e.hp = e.maxHp = 1e8;
  const ev = { t: 'act', id: a.id, lines: [], upd: [], fx: null };
  b.cur = ev;
  if (cmd === 'hit') { b.perform(e, { type: 'attack', target: a.id }, ev); return (ev.results || []).filter((r) => r.id === a.id && r.dmg > 0).reduce((s, r) => s + r.dmg, 0) / a.maxHp; }
  b.perform(a, { ...cmd, target: e.id }, ev);
  return (ev.results || []).filter((r) => r.id === e.id && r.dmg > 0).reduce((s, r) => s + r.dmg, 0) / real;
}
const mean = (f, n = N) => { let s = 0; for (let i = 0; i < n; i++) s += f(4001 + i * 97); return s / n; };
// いちばん 強い 技（1回の 平均の ダメージが いちばん 大きい 物。となえる・ためる などの 特別な 物は 使えなければ 0 に なる）
function best(char, sp) {
  const cat = computeStats(char).weaponCat;
  const ids = learnedAbilities(char).filter((id) => NO_ERASE(id) && battleAbilityOk(char, id, cat) && !ABILITIES[id].field && (ABILITIES[id].mp || 0) <= computeStats(char).maxMp);
  const top = ids.map((id) => { let d = 0; try { d = mean((s) => perform(char, sp, { type: 'ability', id }, s), 2); } catch { /* その 技だけでは 使えない */ } return [id, d]; }).sort((x, y) => y[1] - x[1]).slice(0, 3);
  return top.map(([id]) => [id, mean((s) => perform(char, sp, { type: 'ability', id }, s))]).sort((x, y) => y[1] - x[1])[0] || ['-', 0];
}
const near = (list, L) => list.sort((x, y) => Math.abs(MONSTERS[x].lv - L) - Math.abs(MONSTERS[y].lv - L) || MONSTERS[y].hp - MONSTERS[x].hp)[0];
const ordinary = [...new Set(Object.values(ENCOUNTER_TABLES).flatMap((t) => t.flatMap((e) => e.group.map(([sp]) => sp))))].filter((sp) => MONSTERS[sp] && !MONSTERS[sp].boss && !MONSTERS[sp].metal && !MONSTERS[sp].flying);
const bosses = [...new Set(Object.entries(FIXED_ENCOUNTERS).filter(([id]) => !/^(rival|trial|jq|qv|fd|sg|phantom|pm|tm|nushi|arena)/.test(id)).map(([, e]) => e).filter((e) => e.boss && !e.partyLv && !e.roadLv && !e.arena && !e.solo && e.group).flatMap((e) => e.group.map(([sp]) => sp)))].filter((sp) => MONSTERS[sp]?.boss && MONSTERS[sp].hp > 200 && !/まぼろし/.test(MONSTERS[sp].name));
const times = (d) => (d > 0 ? (d >= 1 ? '1' : (1 / d) < 10 ? (1 / d).toFixed(1) : String(Math.round(1 / d))) : '—');
for (const L of LEADS) {
  const foes = [['ふつうの敵', near([...ordinary], L)], ['ボス', near([...bosses], L)]];
  for (const [kind, sp] of foes) {
    console.log(`\n■ リーダー Lv${L}・${kind} ${MONSTERS[sp].name}（Lv${MONSTERS[sp].lv}）　手伝いの 上限 Lv${capFor(L)}`);
    for (const [label, job, i] of PAIRS) {
      const h = helper(job, Math.max(BASE_LV, capFor(L)));
      for (const [who, c] of [['なし  ', h], ['同じ  ', capped(h, L)], ['上限  ', capped(h, capFor(L))], ['ふつう', normal(i, job, L)]]) {
        const [id, d] = best(c, sp), st = computeStats(c);
        console.log(`  ${label} ${who}（${JOBS[c.job].name}） 攻撃 ${times(mean((s) => perform(c, sp, { type: 'attack' }, s))).padStart(5)}回　技 ${times(d).padStart(5)}回〔${ABILITIES[id]?.name || id}〕　受ける ${(mean((s) => perform(c, sp, 'hit', s)) * 100).toFixed(1)}%　HP${st.maxHp} 攻${st.atk} 魔${st.mag} 守${st.dfn}`);
      }
    }
  }
}
