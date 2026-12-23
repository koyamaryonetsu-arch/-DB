// 第138回: 「ほかの人が 1回 動く 前に 2回 動く」が どれくらい 起きるか（docs/plan-r138-speed.md）
// つかいかた: node tools/sim-speed.mjs [table|why|order] [回数]
//   table … Lv ごとの 表 / why … 何が 原因か（1つずつ 止めて はかる）/ order … 1戦ぶんの 行動の 順
//   REACT=2500 … 人が 選ぶ 時間（ミリびょう。0 ＝ オート）・HUMANS=4 … 人の 数
// 数え方: B の 番から つぎの B の 番までの 間（はじめは 戦いの 始まりから）に、A の 番が 2回 いじょう 来た わりあい。
//   みんな「たたかう」だけ・バフ なし・HP は へらない。ボスの 2回行動は 1つの 番と 数える
import { Battle, ATB, atbRate } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { canEquip } from '../public/js/shared/stats.js';
import { kitChar, isRealGear } from './gear-kits.mjs';
import { jobChar } from './sim-jobs.mjs';

export const LVS = [10, 30, 58, 100, 145, 180];
// 遅い 人 → 速い 人 の 4人（味方）
const PARTY = (lv) => (lv < 58 ? ['warrior', 'priest', 'mage', 'monk'] : lv < 100 ? ['paladin', 'high_priest', 'daikenja', 'god_hand'] : ['guardian', 'high_priest', 'hero', 'sword_saint']);
// ふつうの 魔物（Lv が 近い 物から 遅い・ふつう・速い）と ボス
const near = (lv, boss) => Object.entries(MONSTERS).filter(([, m]) => !!m.boss === boss && m.lv > 1 && !m.metal && Math.abs(m.lv - Math.min(lv, boss ? 145 : 150)) <= (boss ? 6 : 5) && (boss || !m.speed));
export function foesAt(lv) {
  const l = near(lv, false).sort((a, b) => a[1].agi - b[1].agi);
  return [l[Math.floor(l.length * 0.1)][0], l[l.length >> 1][0], l[Math.floor(l.length * 0.9)][0]];
}
export function bossAt(lv) {
  const l = near(lv, true).sort((a, b) => (a[1].speed || ATB.boss) - (b[1].speed || ATB.boss));
  return l[l.length >> 1][0];
}
const fastAcc = (job) => Object.keys(ITEMS).filter((id) => ITEMS[id].type === 'acc' && !ITEMS[id].plus && isRealGear(id) && canEquip(job, id)).sort((a, b) => (ITEMS[b].bonus?.agi || 0) - (ITEMS[a].bonus?.agi || 0))[0];
const chars = new Map();
function partyAt(lv) {
  if (!chars.has(lv)) {
    chars.set(lv, PARTY(lv).map((j, i) => {
      const c = JSON.parse(JSON.stringify(kitChar(jobChar, j, lv, lv >= 58 ? 'star' : 'shop', j)));
      if (i === 3 && lv >= 58) c.equip.acc = fastAcc(j);
      return c;
    }));
  }
  return JSON.parse(JSON.stringify(chars.get(lv)));
}
// 1戦。o: { lv, seed, foes, humans, react, ms, bonus（いちばん 速い 人の 行動ゲージの はやさ）, tweak(b), init(b) }
export function speedRun(o) {
  const { lv, seed, humans = 0, react = 0, ms = 150000 } = o;
  const foes = o.foes || foesAt(lv);
  const boss = !!MONSTERS[foes[0]].boss;
  const b = new Battle({
    rng: makeRng(seed), boss, canFlee: false, speed: 0.85, textSpeed: 0.8, wait: humans <= 1, enemies: foes,
    allies: partyAt(lv).map((char, i) => ({ char, tactics: 'balanced', ...(i >= 4 - humans ? { kind: 'player', controller: `h${i}`, auto: false } : { kind: 'support', auto: true }) })),
  });
  const bonus = o.bonus ?? (lv >= 100 ? 0.1 : lv >= 58 ? 0.05 : 0);
  b.allies.forEach((a, i) => { a.jb = { speed: i === 3 ? bonus : i === 2 ? bonus / 2 : 0 }; });
  for (const c of b.combatants) { c.maxHp = c.hp = 1e9; c.atk = 1; c.onHit = null; c.regen = 0; }
  o.tweak?.(b);
  b.initAtb();
  o.init?.(b);
  const order = [];
  const ex = b.executeNext;
  b.executeNext = function () {
    const q = this.queue[0], c = this.get(q.id);
    if (q.cmd.type === 'ai') q.cmd = { type: 'attack', target: this.rng.pick(c.side === 'ally' ? this.enemies : this.allies).id };
    if (q.last) order.push(q.id);
    return ex.call(this);
  };
  const rdy = new Map();
  let t = 0;
  for (; t < ms; t += 50) {
    b.tick(50);
    for (const c of b.combatants) { c.hp = c.maxHp; c.status = {}; c.buffs = {}; c.debuffs = {}; }
    for (const a of b.allies) {
      if (!a.controller || !a.ready) { rdy.delete(a.id); continue; }
      if (!rdy.has(a.id)) rdy.set(a.id, t);
      if (t - rdy.get(a.id) >= react) b.command(a.id, { type: 'attack', target: b.enemies[0].id }, a.controller);
    }
  }
  return { b, order, acts: order.length, time: b.time, t };
}
// A が B の 1回の 前に 2回: すべての（A,B）の 組
export function doubles(order, ids) {
  const out = new Map(); // 'A>B' → { n, d, early, firsts }
  for (const B of ids) {
    let k = 0;
    const cnt = Object.fromEntries(ids.map((i) => [i, 0]));
    for (const x of order) {
      if (x !== B) { cnt[x]++; continue; }
      k++;
      for (const A of ids) {
        if (A === B) continue;
        const e = out.get(`${A}>${B}`) || { n: 0, d: 0, early: 0 };
        e.n++;
        if (cnt[A] >= 2) { e.d++; if (k <= 3) e.early++; }
        out.set(`${A}>${B}`, e);
        cnt[A] = 0;
      }
    }
  }
  return out;
}
const KINDS = ['ally', 'foe', 'boss', 'round'];
export function measure(lv, n, o = {}) {
  const s = Object.fromEntries([...KINDS, 'allyBoss'].map((k) => [k, { n: 0, d: 0 }]));
  let early = 0, tempo = 0, cnt = 0, spread = 0;
  const add = (k, e) => { s[k].n += e.n; s[k].d += e.d; };
  for (const boss of o.only === 'boss' ? [1] : o.only === 'foe' ? [0] : [0, 1]) {
    for (let i = 0; i < n; i++) {
      const r = speedRun({ lv, seed: 5001 + i * 7919, foes: boss ? [bossAt(lv)] : foesAt(lv), ...o });
      const al = r.b.allies.map((x) => x.id), en = r.b.enemies.map((x) => x.id);
      const D = doubles(r.order, [...al, ...en]);
      if (boss) {
        for (const a of al) { add('boss', D.get(`${a}>${en[0]}`) || { n: 0, d: 0 }); add('allyBoss', D.get(`${en[0]}>${a}`) || { n: 0, d: 0 }); }
      } else {
        add('ally', D.get(`${al[3]}>${al[0]}`)); // いちばん 速い 味方 ＞ いちばん 遅い 味方
        for (const a of al) for (const e of en) { add('foe', D.get(`${a}>${e}`) || { n: 0, d: 0 }); add('foe', D.get(`${e}>${a}`) || { n: 0, d: 0 }); }
        early += [...D].some(([, e]) => e.early > 0) ? 1 : 0;
        const rs = r.b.combatants.map(atbRate);
        spread += Math.max(...rs) / Math.min(...rs);
        tempo += r.acts / r.time * 1000 / r.b.combatants.length; cnt++;
      }
    }
  }
  const p = (k) => (s[k].n ? s[k].d / s[k].n : 0);
  return { ally: p('ally'), foe: p('foe'), boss: p('boss'), bossTwice: p('allyBoss'), early: cnt ? early / cnt : 0, spread: spread / cnt, tempo: tempo / cnt };
}
const pc = (x) => `${(x * 100).toFixed(0)}%`.padStart(4);

if (process.argv[1].endsWith('sim-speed.mjs')) {
  const mode = process.argv[2] || 'table', N = Number(process.argv[3] || 6);
  const o = { react: Number(process.env.REACT || 0), humans: Number(process.env.HUMANS || 0) };
  if (mode === 'table') {
    console.log(`Lv   速い人＞遅い人  味方⇔魔物  味方＞ボス  ボス＞味方  始め3巡に起きた戦い  最大の差  テンポ（1人1びょう）  （人${o.humans}・選ぶ${o.react}ミリびょう）`);
    for (const lv of LVS) {
      const r = measure(lv, N, o);
      console.log(`${String(lv).padStart(3)}      ${pc(r.ally)}        ${pc(r.foe)}      ${pc(r.boss)}      ${pc(r.bossTwice)}          ${pc(r.early)}           ${r.spread.toFixed(2)}倍     ${r.tempo.toFixed(4)}   ボス ${bossAt(lv)} ×${MONSTERS[bossAt(lv)].speed || ATB.boss}`);
    }
  } else if (mode === 'why') {
    const lv = Number(process.env.LV || 145);
    const row = (name, x, y = null) => { const r = y ? y() : measure(lv, N, { ...o, ...x }); console.log(`${name.padEnd(24, '　')} 速い人＞遅い人 ${pc(r.ally)}  味方⇔魔物 ${pc(r.foe)}  味方＞ボス ${pc(r.boss)}  始め3巡 ${pc(r.early)}`); };
    row('そのまま', {});
    row('素早さの差なし', { tweak: (b) => { for (const c of b.combatants) c.agi = 300; } });
    row('職業ボーナスなし', { bonus: 0 });
    row('両方なし', { bonus: 0, tweak: (b) => { for (const c of b.combatants) c.agi = 300; } });
    row('はじめの運なし', { init: (b) => { for (const c of b.combatants) c.atb = 25; } });
    row('ボス0.7をなくす', { tweak: (b) => { for (const c of b.combatants) if (c.boss) c.speed = 1; } });
    row('人4人・選ぶ1.5びょう', { humans: 4, react: 1500 });
    row('人4人・選ぶ3びょう', { humans: 4, react: 3000 });
    row('人4人・選ぶ6びょう', { humans: 4, react: 6000 });
    row('人1人（待つ）・選ぶ3びょう', { humans: 1, react: 3000 });
  } else {
    const lv = Number(process.env.LV || 145);
    const r = speedRun({ lv, seed: N, foes: process.env.BOSS ? [bossAt(lv)] : undefined, ms: 60000, ...o });
    for (const c of r.b.combatants) console.log(c.id, c.name, '素早さ', c.agi, '速さ', (atbRate(c) * ATB.base / 100).toFixed(3));
    console.log(r.order.map((id) => r.b.get(id).name).join(' → '));
  }
}
