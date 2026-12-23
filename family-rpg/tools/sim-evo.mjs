// 第139回 M1: 進化した 仲間（data/monsters-evo.js）・配合だけの 8しゅ（data/monsters-breed8.js。breed8）の 強さを、今の A・S ランクの 仲間と くらべる
// つかいかた: node tools/sim-evo.mjs [1ボスの 回数] [しゅぞく,しゅぞく|all|pow]
//   人2人（勇者・大神官）＋ しらべる 魔物 1ぴき ＋ 相ぼう 1ぴき（MATE。ない 時は ヴァルドラゴン）で、
//   職業クエストの ボス（パーティーの Lv に 合わせて 強く なる。tools/sim-job-quests.mjs と 同じ）4つと 完全オートで 戦う
//   LVS=60,100,130 … レベル（ない 時）/ KIT=shop … 人の 装備 / TAC=best … 魔物の 作戦（best … ガンガン・いろいろ・いのちだいじに の 一番 よい もの。相ぼうは ガンガン） / PLUS=15 … ＋ / HPK=1・ATKK=1 … ボスの HP・攻撃の 倍率 / USES=1 … しらべる 魔物の 技の 回数
//   pow … powerScore（装備・受けつぎ なし・＋10）だけ
import { kitChar, storyHooks } from './gear-kits.mjs';
import { monsterChar } from './sim-monster-party.mjs';
import { jobChar } from './sim-jobs.mjs';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { scaleByPeople, peopleCount } from '../public/js/shared/data/quests-v2.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { fullHeal, monsterPower } from '../public/js/shared/stats.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { MONSTER_FRIENDS, rankOf } from '../public/js/shared/data/companions.js';
import { MONSTERS_EVO } from '../public/js/shared/data/monsters-evo.js';
import { MONSTERS_BREED8 } from '../public/js/shared/data/monsters-breed8.js';
import { MONSTERS_NUSHI } from '../public/js/shared/data/monsters-nushi.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { jqBattleMod, jqPartyLv } from '../public/js/shared/data/jq-monsters.js';

const N = Number(process.argv[2] || 8);
const WHAT = process.argv[3] || 'all';
const LVS = (process.env.LVS || '60,100,130').split(',').map(Number);
const BOSSES = (process.env.BOSS || 'war,mag,pri,mon').split(',');
const MATE = process.env.MATE || 'great_dragon', KIT = process.env.KIT || 'shop', TAC = process.env.TAC || 'best', PLUS = Number(process.env.PLUS || 15);
// ボスの きびしさ [HP・攻撃 の 倍率]（ヴァルドラゴンの 組で 5わり くらいに なる ように。HPK・ATKK で かえられる）
const HARD = { 60: [3, 3.6], 100: [1.45, 1.2], 130: [1.9, 1.33] };
const hard = (lv) => [Number(process.env.HPK || HARD[lv]?.[0] || 1.5), Number(process.env.ATKK || HARD[lv]?.[1] || 1.2)];
const groupOf = (enc) => FIXED_ENCOUNTERS[enc].group.flatMap(([sp, n]) => Array(n).fill(sp));
export const refs = (rank) => Object.keys(MONSTER_FRIENDS).filter((sp) => MONSTERS[sp] && !MONSTERS_EVO[sp] && !MONSTERS_BREED8[sp] && !MONSTERS_NUSHI[sp] && rankOf(sp, MONSTERS) === rank);

const humanMemo = new Map();
function human(job, lv) {
  const k = `${job}:${lv}`;
  if (!humanMemo.has(k)) humanMemo.set(k, kitChar(jobChar, job, lv, KIT));
  return structuredClone(humanMemo.get(k));
}
export function fight(sp, lv, boss, seed, uses = null, tac = TAC) {
  const encId = `jq_${boss}_boss`, enc = FIXED_ENCOUNTERS[encId];
  const mons = [sp, MATE].map((s) => { const c = monsterChar(s, lv, PLUS, 10); c.tactics = s === sp ? tac : 'aggressive'; return c; });
  mons[0].id = 'subject';
  const party = [human('hero', lv), human('high_priest', lv), ...mons];
  for (const c of party) fullHeal(c);
  const L = jqPartyLv(party, enc.partyLv || enc.roadLv);
  const allies = party.map((c) => ({ char: c, kind: c.species ? 'monster' : 'support', auto: true, tactics: c.tactics || 'balanced' }));
  const b = new Battle({ rng: makeRng(seed), allies, enemies: groupOf(encId), boss: true, canFlee: false, hooks: storyHooks(lv), enemyMod: jqBattleMod(L, peopleCount(allies)) });
  scaleByPeople(b);
  const [HPK, ATKK] = hard(lv);
  for (const e of b.enemies) { e.hp = Math.round(e.hp * HPK); e.maxHp = Math.round(e.maxHp * HPK); e.atk = Math.round(e.atk * ATKK); e.mag = Math.round(e.mag * ATKK); }
  const me = b.allies[2], perf = b.perform.bind(b);
  if (uses) b.perform = (c, cmd, ...r) => {
    if (c === me) { const k = cmd.type === 'ability' ? ABILITIES[cmd.id]?.name : cmd.type; uses[k] = (uses[k] || 0) + 1; }
    return perf(c, cmd, ...r);
  };
  let t = 0;
  while (!b.over && t < 20 * 60 * 1000) { b.tick(50); t += 50; }
  const foes = b.enemies.filter((e) => e.boss);
  const left = foes.reduce((s, x) => s + Math.max(0, x.hp), 0) / Math.max(1, foes.reduce((s, x) => s + x.maxHp, 0));
  return { win: b.result?.outcome === 'win', t: t / 1000, left, hp: b.allies.reduce((a, x) => a + x.hp, 0) / b.allies.reduce((a, x) => a + x.maxHp, 0) , mp: me.mp / Math.max(1, me.maxMp) };
}
const TACS = TAC === 'best' ? ['aggressive', 'variety', 'heal'] : [TAC];
export function rate(sp, lv, n = N, uses = null) {
  return TACS.map((tac) => ({ ...rateOf(sp, lv, n, uses, tac), tac })).sort((a, b) => b.win - a.win || a.left - b.left)[0];
}
function rateOf(sp, lv, n, uses, tac) {
  let w = 0, t = 0, left = 0, k = 0;
  for (const boss of BOSSES) for (let i = 0; i < n; i++) { const r = fight(sp, lv, boss, 9001 + i * 7919, uses, tac); w += r.win; t += r.t; left += r.left; k++; }
  return { win: w / k, sec: t / k, left: left / k };
}

if (process.argv[1]?.endsWith('sim-evo.mjs')) {
  const pow = (sp, lv) => Math.round(monsterPower(sp, lv, 10, {}));
  if (WHAT === 'pow') {
    for (const r of ['A', 'S', 'SS']) {
      for (const lv of LVS) { const v = refs(r).map((sp) => pow(sp, lv)).sort((a, b) => a - b); console.log(`${r} Lv${lv}: ${v[0]}〜${v.at(-1)}（まん中 ${v[v.length >> 1]}）`); }
    }
    for (const sp of [...Object.keys(MONSTERS_EVO), ...Object.keys(MONSTERS_BREED8), ...Object.keys(MONSTERS_NUSHI)]) console.log(MONSTERS[sp].name, rankOf(sp, MONSTERS), LVS.map((lv) => pow(sp, lv)).join(' / '));
  } else {
    const list = WHAT === 'all' ? [...Object.keys(MONSTERS_EVO), ...refs('S')] : WHAT === 'A' || WHAT === 'S' ? refs(WHAT) : WHAT === 'evo' ? Object.keys(MONSTERS_EVO) : WHAT === 'breed8' ? Object.keys(MONSTERS_BREED8) : WHAT === 'nushi' ? Object.keys(MONSTERS_NUSHI) : WHAT === 'SS' ? refs('SS') : WHAT.split(',');
    for (const sp of list) {
      const out = [], uses = {};
      for (const lv of LVS) { const r = rate(sp, lv, N, process.env.USES ? uses : null); out.push(`Lv${lv} ${String(Math.round(r.win * 100)).padStart(3)}% ${r.sec.toFixed(0)}秒 残${(r.left * 100).toFixed(0)}%${TAC === 'best' ? `(${{ aggressive: 'ガ', variety: 'い', heal: '命' }[r.tac]})` : ''}`); }
      console.log(`${rankOf(sp, MONSTERS)} ${MONSTERS[sp].name.padEnd(9, '　')} ${out.join(' ｜ ')}`);
      if (process.env.USES) console.log('    ', Object.entries(uses).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}${v}`).join(' '));
    }
  }
}
