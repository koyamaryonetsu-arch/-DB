// 第110回 T班: 第1部・第2部の ボスと フィールドの 魔物の 手ごたえを「前（メイン）」と「後（新しい 強さの しくみ）」で くらべる
//   同じ 道具を 前の コード（git archive で 出した メインの family-rpg）と 今の コードの 両方で 回して くらべる
//   （この 道具は どちらの コードでも 動く 物だけ 使う。装備の えらび方も 前の sim-jobs.mjs の bestGear と 同じ 物を ここに 持つ）
//   つかいかた: node tools/sim-r110-era.mjs [boss|field] [回数] [JSON]
//     boss  … 第1部・第2部の 物語の ボス（完全オート・ボスの Lv＋2 の 4人）。勝率・長さ・受けた ダメージ・ボスの のこり
//     field … フィールドの 出現表（その 表の 魔物の Lv＋1 の 4人・ランダムな むれ）。長さ・受けた ダメージ
//   4人 … Lv50 まで: 戦士・僧侶・魔法使い・武闘家（職業Lv10・tools/sim.js の その ころの 装備）
//          Lv51 から: 勇者・大神官・大賢者・ゴッドハンド（職業Lv10・系統マスター・店の 品 ランク9〜10）
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { fullHeal, canEquip } from '../public/js/shared/stats.js';
import { ITEMS, PART3_LATE_ITEMS } from '../public/js/shared/data/items.js';
import { JOBS } from '../public/js/shared/data/jobs.js';
import { FIXED_ENCOUNTERS, ENCOUNTER_TABLES } from '../public/js/shared/data/encounters.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { makeChar } from './sim.js';
import { jobChar } from './sim-jobs.mjs';

const SHOP = Object.entries(ITEMS).filter(([id, it]) => it && !it.base && !it.star && !it.src && it.price > 0 && !(it.rarity > 0) && !PART3_LATE_ITEMS.has(id)
  && ['weapon', 'armor', 'shield', 'head', 'acc'].includes(it.type)).map(([id]) => id);
// 前の bestGear（つえを えらぶ 前）
function gearOf(job, R) {
  const m = JOBS[job].mods;
  const b = (it, k) => it.bonus?.[k] || 0;
  const score = (it) => {
    const extra = b(it, 'mag') * m.mag + b(it, 'heal') * m.heal * 0.5 + b(it, 'agi') * 0.3 + b(it, 'str') * m.str + b(it, 'def') * 0.5 + b(it, 'hp') * 0.2;
    if (it.type === 'weapon') return (it.atk || 0) * m.str + extra;
    return (it.def || 0) + extra;
  };
  const eq = {};
  for (const slot of ['weapon', 'armor', 'shield', 'head', 'acc']) {
    const list = SHOP.filter((id) => ITEMS[id].type === slot && ITEMS[id].rank <= R && canEquip(job, id));
    list.sort((x, y) => score(ITEMS[y]) - score(ITEMS[x]) || (x < y ? -1 : 1));
    eq[slot] = list[0] || null;
  }
  return eq;
}
const TIERS = [1, 4, 7, 10, 14, 20, 23, 33, 38, 42, 45, 48, 50, 52, 56, 58];
export function eraParty(L) {
  if (L <= 50) {
    const t = TIERS.filter((x) => x <= L).pop();
    return ['warrior', 'priest', 'mage', 'monk'].map((j, i) => makeChar(j, L, 10, `p${i}`, t));
  }
  return ['hero', 'high_priest', 'daikenja', 'god_hand'].map((j, i) => {
    const c = jobChar(j, L, 10, `p${i}`);
    c.equip = gearOf(j, L < 60 ? 9 : 10);
    fullHeal(c);
    return c;
  });
}

function fight(party, enemies, seed, boss) {
  const b = new Battle({ rng: makeRng(seed), boss, canFlee: false, allies: party.map((c) => ({ char: c, kind: 'support', auto: true, tactics: 'balanced' })), enemies });
  let real = 0;
  while (!b.over && real < 20 * 60 * 1000) {
    b.tick(50);
    real += 50;
  }
  const al = b.allies;
  const foes = b.enemies.filter((e) => e.boss).length ? b.enemies.filter((e) => e.boss) : b.enemies;
  return {
    win: b.result?.outcome === 'win' ? 1 : 0, sec: real / 1000,
    lost: 1 - al.reduce((s, a) => s + a.hp, 0) / al.reduce((s, a) => s + a.maxHp, 0),
    left: foes.reduce((s, e) => s + Math.max(0, e.hp), 0) / Math.max(1, foes.reduce((s, e) => s + e.maxHp, 0)),
  };
}
const avg = (rs, k) => rs.reduce((s, r) => s + r[k], 0) / rs.length;

// 第1部・第2部の 物語の ボス（きまった 戦い）
export const ERA_BOSSES = ['treant', 'goldoon', 'giant_squid', 'storm_general', 'blizzard_mammoth', 'magma_golem', 'flame_knight', 'flame_witch_true', 'armor_scorpion', 'mummy_king', 'zaid_demon', 'sand_whale', 'morgana_true', 'argos', 'gaia_eater', 'nocto_shadow', 'solitus',
  'sand_clock', 'geardon', 'star_eater', 'pendula', 'carillon', 'zenmai', 'c7_gate', 'c7_temple', 'c7_reef', 'c7_light', 'c7_witch', 'c7_shadow', 'c8_vizier_pet', 'c8_jafar', 'c8_painpanic', 'c8_hades', 'c8_kamek', 'c8_bowser', 'c8_gatekeeper', 'c8_solitus'];
const groupOf = (id) => FIXED_ENCOUNTERS[id].group.flatMap(([sp, n]) => Array(n).fill(sp));
const lvOfGroup = (list) => Math.max(...list.map((sp) => MONSTERS[sp]?.lv || 1));

export function bossRows(N) {
  return ERA_BOSSES.filter((id) => FIXED_ENCOUNTERS[id]).map((id) => {
    const list = groupOf(id);
    const L = lvOfGroup(list) + 2;
    const rs = [...Array(N).keys()].map((i) => fight(eraParty(L), list, 500 + i * 7919, true));
    return { id, L, win: avg(rs, 'win'), sec: avg(rs, 'sec'), lost: avg(rs, 'lost'), left: avg(rs, 'left') };
  });
}
// フィールド: 出現表ごと（魔物の Lv の 平均。Lv が ちがう 魔物が まざる 表も その まま）
export function fieldRows(N, step = Number(process.env.STEP || 6)) {
  const tabs = Object.entries(ENCOUNTER_TABLES).map(([k, t]) => {
    const sps = t.flatMap((e) => e.group.map(([sp]) => sp)).filter((sp) => MONSTERS[sp]);
    if (!sps.length || sps.some((sp) => MONSTERS[sp].boss)) return null;
    return [k, Math.round(sps.reduce((s, sp) => s + MONSTERS[sp].lv, 0) / sps.length)];
  }).filter(Boolean).sort((a, b) => a[1] - b[1]);
  // 同じ くらいの Lv の 表は 1つだけ（step ごと）
  const pick = [];
  for (const t of tabs) if (!pick.length || t[1] >= pick[pick.length - 1][1] + step) pick.push(t);
  return pick.map(([k, lv]) => {
    const rng = makeRng(lv * 31 + 7);
    const rs = [...Array(N).keys()].map((i) => {
      const e = rng.weighted(ENCOUNTER_TABLES[k]);
      const list = [];
      for (const [sp, mn, mx] of e.group) for (let j = rng.int(mn, mx); j > 0; j--) list.push(sp);
      if (!list.length) list.push(e.group[0][0]);
      return fight(eraParty(lv + 1), list, 900 + i * 7919, false);
    });
    return { id: k, L: lv + 1, win: avg(rs, 'win'), sec: avg(rs, 'sec'), lost: avg(rs, 'lost'), left: avg(rs, 'left') };
  });
}

if (process.argv[1]?.endsWith('sim-r110-era.mjs')) {
  // ERA='{"boss":[[1,1,1],…],"field":[…]}' … 倍率の 表を おきかえて ためす（今の コードだけ）
  if (process.env.ERA) {
    const E = await import('../public/js/shared/data/era-r110.js');
    const p = JSON.parse(process.env.ERA);
    if (p.boss) E.ERA_BOSS.splice(0, E.ERA_BOSS.length, ...p.boss);
    if (p.field) E.ERA_FIELD.splice(0, E.ERA_FIELD.length, ...p.field);
  }
  const what = process.argv[2] || 'boss';
  const N = Number(process.argv[3] || 10);
  const rows = what === 'field' ? fieldRows(N) : bossRows(N);
  if (process.argv[4] === 'JSON') console.log(JSON.stringify(rows));
  else if (process.argv[4]) {
    // 前の 結果（JSON の ファイル）と くらべる
    const { readFileSync } = await import('node:fs');
    const old = JSON.parse(readFileSync(process.argv[4], 'utf8'));
    for (const r of rows) {
      const o = old.find((x) => x.id === r.id);
      if (!o) continue;
      const f = (x) => `勝${(x.win * 100).toFixed(0).padStart(3)}% ${x.sec.toFixed(0).padStart(4)}秒 受け${(x.lost * 100).toFixed(0).padStart(3)}% のこり${(x.left * 100).toFixed(0).padStart(3)}%`;
      console.log(`${r.id.padEnd(18)} Lv${String(r.L).padStart(3)}  前 ${f(o)}  →  後 ${f(r)}`);
    }
    // まとめ（時代ごとの 平均。前 → 後）
    const groups = what === 'field' ? [['第1部のころ（Lv55 まで）', 1, 55], ['第2部のころ（Lv56〜96）', 56, 96], ['第3部のころ（Lv97〜）', 97, 999]] : [['第1部（Lv50 まで）', 1, 50], ['第2部（Lv51〜）', 51, 999]];
    for (const [label, lo, hi] of groups) {
      const rs = rows.filter((r) => r.L >= lo && r.L <= hi && old.some((x) => x.id === r.id));
      const os = rs.map((r) => old.find((x) => x.id === r.id));
      if (!rs.length) continue;
      const m = (a, k) => a.reduce((s, x) => s + x[k], 0) / a.length;
      const g = (k, pct = true) => `${pct ? (m(os, k) * 100).toFixed(0) + '%' : m(os, k).toFixed(0) + '秒'} → ${pct ? (m(rs, k) * 100).toFixed(0) + '%' : m(rs, k).toFixed(0) + '秒'}（${((m(rs, k) / Math.max(1e-9, m(os, k))) * 100).toFixed(0)}%）`;
      console.log(`  ${label}: 勝率 ${g('win')}・長さ ${g('sec', false)}・受けた ダメージ ${g('lost')}・のこり ${g('left')}`);
    }
  } else for (const r of rows) console.log(`${r.id.padEnd(18)} Lv${String(r.L).padStart(3)} 勝${(r.win * 100).toFixed(0).padStart(4)}% ${r.sec.toFixed(0).padStart(4)}秒 受け${(r.lost * 100).toFixed(0).padStart(3)}% のこり${(r.left * 100).toFixed(0).padStart(3)}%`);
}
