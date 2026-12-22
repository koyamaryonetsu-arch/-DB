// ボスの「手ごたえ」を 見る: 前ぶれなしで 満タンから 1発・つづけて 動く 回数（第135回 F6。docs/plan-r135-review.md の「F6 実装メモ」）
// つかいかた: node tools/sim-boss-feel.mjs [回数] [mon,mag,…／w1,w1:4,…]
//   LVS=58,100,145,180 … 職業クエストの Lv（なければ この 4つ。手配は 段の おすすめLv）・KIT=star,prep … 物さし（なければ 職業クエストは star・手配は 段に 合わせる）
//   HAND=1 … はじめの 1人を「2秒 まってから 選ぶ 人」にする（1人で 遊ぶ 時の 形。選ぶ 間は 止まる）
//   出る 数:
//     1発 … 前ぶれの ない 攻撃が 当たった 時、満タン（HP 95% いじょう）の 人が その 1回の 行動で たおれた わりあい（満タンだった 人に 当たった 数で わる）
//     大 … 前ぶれの ない 1回の 行動の ダメージが 最大HPの 95% いじょう だった わりあい（HPの のこりに よらない）
//     中／9割 … 前ぶれの ない 1回の 行動の ダメージ ÷ 最大HP の まん中と 上から 1割の 所
//     続 … 味方が だれも 動かない うちに 敵が つづけて 動いた 回数の いちばん 長い 所の 平均（と その 中の 最大）・5回 いじょう つづいた 数（1戦 あたり）
//     大技 … 前ぶれの ある 大技の ダメージ ÷ 最大HP（まん中・上から 1割）・守って最大 … 身を 守って いた 人が 受けた いちばん 大きい わりあい
//     始 … 戦いの はじめ、味方が 1人も 動く 前に 敵が 動いた 回数の 平均
import { kitChar, GEAR_KITS, storyHooks } from './gear-kits.mjs';
import { jobChar } from './sim-jobs.mjs';
import { JQ_SIM_JOB, JQ_SIM_LEAD } from './sim-job-quests.mjs';
import { QV_SIM } from './sim-quests-v2.mjs';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { scaleByPeople, peopleCount } from '../public/js/shared/data/quests-v2.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { fullHeal } from '../public/js/shared/stats.js';
import { scaleEnemy } from '../public/js/shared/data/treasure.js';
import { jqBattleMod, jqPartyLv } from '../public/js/shared/data/jq-monsters.js';

const BASIC5 = ['warrior', 'priest', 'mage', 'monk', 'performer'];
const SUPER5 = ['hero', 'high_priest', 'daikenja', 'god_hand', 'guardian'];
const isQv = (id) => /^(w\d|bug)/.test(id);
// 前ぶれの あとに 出る 技（telegraph・burrow の next）と、前ぶれの ある 構え の 名前
export const TOLD = new Set(Object.values(ABILITIES).filter((a) => /^(telegraph|burrow)$/.test(a.effect?.type) && a.effect.next).map((a) => ABILITIES[a.effect.next]?.name));
const encOf = (id) => FIXED_ENCOUNTERS[isQv(id) ? QV_SIM[id].enc : `jq_${id}_boss`];
// その 段の 物さし（手配は 伝説・幻だけ 準備した 4人）
const kitOf = (id) => (/:[34]$/.test(id) ? 'prep' : 'star');

export function feelRun(id, seed, lv, kit = kitOf(id), hand = false) {
  const enc = encOf(id);
  const own = lv < 70 ? JQ_SIM_JOB[id] : JQ_SIM_LEAD[id];
  const rest = lv < 70 ? BASIC5 : SUPER5;
  const jobs = [...(own ? [own] : []), ...rest.filter((j) => j !== own)].slice(0, 4);
  const party = jobs.map((j) => kitChar(jobChar, j, lv, kit));
  party.forEach(fullHeal);
  const allies = party.map((c, i) => ({ char: c, kind: hand && i === 0 ? 'player' : 'support', auto: !(hand && i === 0), controller: hand && i === 0 ? 'p' : undefined, tactics: 'balanced' }));
  const L = isQv(id) ? lv : jqPartyLv(party, enc.partyLv);
  const b = new Battle({
    rng: makeRng(seed), allies, enemies: enc.group.flatMap(([s, k]) => Array(k).fill(s)), boss: !!enc.boss, canFlee: false, hooks: storyHooks(lv), wait: hand,
    enemyMod: isQv(id) ? (enc.enemyLv ? (m) => scaleEnemy(m, enc.enemyLv, enc.enemyPow) : null) : enc.partyLv ? jqBattleMod(L, peopleCount(allies)) : null,
  });
  scaleByPeople(b);
  const r = { fullHits: 0, fullKo: 0, hits: 0, big: 0, part: [], told: [], toldG: [], run: 0, runs5: 0, start: 0, foe: 0, ally: 0 };
  let run = 0, begun = false, last = null;
  const emit = b.emit.bind(b);
  b.emit = (ev) => { if (ev.t === 'act') last = ev; return emit(ev); };
  const orig = b.executeNext.bind(b);
  b.executeNext = () => {
    const q = b.queue[0], c = q && b.get(q.id);
    const pre = b.allies.map((a) => [a, a.hp, a.alive]);
    const guard = new Set(b.allies.filter((a) => a.defending).map((a) => a.id));
    const n0 = b.turnCount;
    last = null;
    orig();
    if (!c || b.turnCount === n0) return;
    if (c.side === 'ally') { r.ally++; run = 0; begun = true; return; }
    r.foe++; run++;
    if (!begun) r.start = run;
    r.run = Math.max(r.run, run);
    if (run === 5) r.runs5++;
    const ev = last || {};
    const told = TOLD.has(ev.name);
    const sum = {};
    for (const x of ev.results || []) if (x.dmg > 0) sum[x.id] = (sum[x.id] || 0) + x.dmg;
    for (const [a, hp, alive] of pre) {
      if (!alive || !sum[a.id]) continue;
      if (told) { (guard.has(a.id) ? r.toldG : r.told).push(sum[a.id] / a.maxHp); continue; }
      r.hits++;
      r.part.push(sum[a.id] / a.maxHp);
      if (sum[a.id] >= a.maxHp * 0.95) r.big++;
      if (hp >= a.maxHp * 0.95) { r.fullHits++; if (sum[a.id] >= hp) r.fullKo++; }
    }
  };
  let t = 0, thinking = 0;
  while (!b.over && t < 30 * 60 * 1000) {
    b.tick(50); t += 50;
    if (hand) {
      const h = b.allies[0];
      thinking = h.ready ? thinking + 50 : 0;
      if (thinking >= 2000) { b.setAuto(h.id, true); b.setAuto(h.id, false); thinking = 0; }
    }
  }
  return { ...r, win: b.result?.outcome === 'win', sec: t / 1000 };
}
export function feelBatch(id, n, lv = isQv(id) ? QV_SIM[id].lv : 145, kit, hand = false, seed0 = 7001) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(feelRun(id, seed0 + i * 7919, lv, kit, hand));
  const sum = (k) => out.reduce((a, r) => a + r[k], 0);
  const part = out.flatMap((r) => r.part).sort((a, b) => a - b);
  const told = out.flatMap((r) => r.told).sort((a, b) => a - b), toldG = out.flatMap((r) => r.toldG).sort((a, b) => a - b);
  return {
    id, lv, n, win: out.filter((r) => r.win).length / n, sec: sum('sec') / n,
    fullKo: sum('fullKo') / Math.max(1, sum('fullHits')), koPer: sum('fullKo') / n, big: sum('big') / Math.max(1, sum('hits')), mid: part[part.length >> 1] || 0, p90: part[Math.floor(part.length * 0.9)] || 0,
    told: told[told.length >> 1] || 0, told90: told[Math.floor(told.length * 0.9)] || 0, toldG: toldG.at(-1) || 0,
    run: sum('run') / n, runMax: Math.max(...out.map((r) => r.run)), runs5: sum('runs5') / n, start: sum('start') / n, startMax: Math.max(...out.map((r) => r.start)), foe: sum('foe') / n, ally: sum('ally') / n,
  };
}
const p = (x) => `${String(Math.round(x * 100)).padStart(3)}%`;
export const feelRow = (r) => `${r.id.padEnd(7)} Lv${String(r.lv).padStart(3)} 勝${p(r.win)} ${String(Math.round(r.sec)).padStart(3)}秒 1発${p(r.fullKo)}（1戦${r.koPer.toFixed(2)}） 大${p(r.big)} 中${p(r.mid)} 9割${p(r.p90)} 続${r.run.toFixed(1)}（最大${r.runMax}・5回〜 ${r.runs5.toFixed(2)}） 始${r.start.toFixed(1)}（最大${r.startMax}） 敵:味方 ${r.foe.toFixed(0)}:${r.ally.toFixed(0)} 大技 中${p(r.told)} 9割${p(r.told90)} 守って最大${p(r.toldG)}`;
if (process.argv[1]?.endsWith('sim-boss-feel.mjs')) {
  const N = Number(process.argv[2] || 40);
  if (process.env.PATCH) for (const [id, v] of Object.entries(JSON.parse(process.env.PATCH))) Object.assign(MONSTERS[id], v);
  const ids = (process.argv[3] || Object.keys(JQ_SIM_JOB).join(',')).split(',');
  const lvs = (process.env.LVS || '58,100,145,180').split(',').map(Number);
  for (const id of ids) for (const lv of isQv(id) ? [QV_SIM[id].lv] : lvs) {
    const r = feelBatch(id, N, lv, process.env.KIT, process.env.HAND === '1');
    console.log(process.env.JSON === '1' ? JSON.stringify(r) : feelRow(r));
  }
}
