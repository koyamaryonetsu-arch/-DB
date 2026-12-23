// 第139回 M1: 幻の主（data/monsters-nushi.js）の 強さと、会うまでの 時間を ためす
//   node tools/sim-nushi.mjs 40 all        … 勝率（KIT=shop,star,prep、PARTY=m2,p4,p2,solo,k1mon、LV=…）
//   node tools/sim-nushi.mjs 60 walk       … 会うまでの 時間（夜に その わくの 中を 歩き回る 人）
//   m2 … 人2＋仲間の 魔物2（めやす 60〜80%）・p4 … 家族4人（少し 余裕）。ぜんぶ 完全オート。魔物は 同じ Lv の S ランク
//   ためし用: PATCH='{"nushi_ginga_w":{"hp":20000}}'
import { kitChar, GEAR_KITS, storyHooks } from './gear-kits.mjs';
import { monsterChar } from './sim-monster-party.mjs';
import { jobChar } from './sim-jobs.mjs';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { fullHeal } from '../public/js/shared/stats.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { NUSHI, nushiFoe, nushiScale } from '../public/js/shared/data/monsters-nushi.js';

if (process.env.PATCH) for (const [id, v] of Object.entries(JSON.parse(process.env.PATCH))) Object.assign(MONSTERS[id], v);
const P4 = ['hero', 'high_priest', 'daikenja', 'god_hand'], MON = [['great_dragon', 'balanced'], ['killer_karakuri', 'aggressive'], ['yggdra_child', 'heal']];
const PARTIES = { m2: ['人2＋仲間2', 2, 2], p4: ['家族4人', 4, 0], p3: ['人3人', 3, 0], p2: ['人2人', 2, 0], solo: ['1人だけ', 1, 0], k1mon: ['1人＋仲間3', 1, 3] };
const chars = new Map();
const human = (j, lv, kit) => { const k = `${j}:${lv}:${kit}`; if (!chars.has(k)) chars.set(k, kitChar(jobChar, j, lv, kit)); return structuredClone(chars.get(k)); };
export function nushiRun(n, key, seed, kit, lv = n.lv, log = null) {
  const [, h, m] = PARTIES[key];
  const party = [...P4.slice(0, h).map((j) => human(j, lv, kit)), ...MON.slice(0, m).map(([sp, tac]) => { const c = monsterChar(sp, lv, 15, 10); c.tactics = tac; return c; })];
  for (const c of party) fullHeal(c);
  const b = new Battle({ rng: makeRng(seed), allies: party.map((c) => ({ char: c, kind: c.species ? 'monster' : 'support', auto: true, tactics: c.tactics || 'balanced' })), enemies: [nushiFoe(n.sp)], boss: true, canFlee: false, hooks: storyHooks(lv) });
  nushiScale(b);
  if (log) { const pf = b.perform.bind(b); b.perform = (c, cmd, ev) => { const r = pf(c, cmd, ev); if (c.side === 'enemy') { const k = cmd.type === 'ability' ? ABILITIES[cmd.id]?.name : cmd.type, l = (log[k] ||= { n: 0, d: 0, c: 0, m: 0 }); l.n++; for (const x of ev.results || []) if (x.dmg > 0 && b.get(x.id)?.side === 'ally') { l.d += x.dmg / b.get(x.id).maxHp; l.c++; l.m = Math.max(l.m, x.dmg / b.get(x.id).maxHp); } } return r; }; }
  let t = 0;
  while (!b.over && t < 20 * 60 * 1000) { b.tick(50); t += 50; }
  return { win: b.result?.outcome === 'win', t: t / 1000, left: Math.max(0, b.enemies[0].hp) / b.enemies[0].maxHp, dead: b.allies.filter((x) => !x.alive).length };
}
export function nushiRate(n, key, N, kit, lv, log) {
  const o = []; for (let i = 0; i < N; i++) o.push(nushiRun(n, key, 9001 + i * 7919, kit, lv, log));
  const av = (f) => o.reduce((s, r) => s + f(r), 0) / N;
  return { win: av((r) => +r.win), t: av((r) => r.t), left: av((r) => r.left), dead: av((r) => r.dead) };
}
// 会うまで: 本当の 世界（GameWorld）で、夜の 間だけ わくの 中を 歩き回る
async function walk(n, N) {
  const { GameWorld } = await import('../public/js/shared/world/world.js');
  const { MAPS } = await import('../public/js/shared/maps/index.js');
  const { mapState } = await import('../public/js/shared/world/monsters.js');
  const { nushiTick, nushiTiles, nushiReach } = await import('../public/js/shared/world/nushi.js');
  const { nushiSym } = await import('../public/js/shared/data/monsters-nushi.js');
  const out = [];
  for (let i = 0; i < N; i++) {
    let now = 0;
    const world = new GameWorld({ offline: true, rng: makeRng(700 + i), rateLimit: false });
    world.now = () => 14.2 * 60 * 1000 + (now % (4.9 * 60 * 1000)); // いつも 夜（1晩 5分の くりかえし）
    const tiles = nushiTiles(n), rng = makeRng(31 + i);
    // 閉じた すき間（人が 入れない 所）からは はじめない
    const map = MAPS[n.map]; let x, y; do { [x, y] = rng.pick(tiles); } while (nushiReach(map, { x, y }, 40).length < 200);
    const p = { id: 'p', char: { flags: { [n.need]: true } }, x: x + 0.5, y: y + 0.5, map: n.map };
    world.send = () => {};
    const ms = mapState(world, n.map);
    let path = [], seen = null;
    // 道のり（マスごと）。気配に 気づいたら そちらへ
    const route = (to) => { const q = nushiReach(map, p, 60), at = new Map(q.map(([a, b, d]) => [b * map.w + a, d])); let [a, b] = to, d = at.get(b * map.w + a); if (d === undefined) return []; const o = [[a, b]]; while (d > 0) { const nx = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([u, v]) => [a + u, b + v]).find(([u, v]) => at.get(v * map.w + u) === d - 1); [a, b] = nx; d--; o.unshift(nx); } return o.slice(1); };
    for (; now < 40 * 60 * 1000; now += 250) { // 1びょう 4マス
      const sym = ms.symbols.get(nushiSym(n));
      if (sym) { seen ??= now; if (Math.hypot(sym.x - p.x, sym.y - p.y) < 1.2) break; if (!path.length || now % 2000 === 0) path = route([Math.floor(sym.x), Math.floor(sym.y)]); }
      if (!path.length) { const near = tiles.filter(([a, b]) => Math.hypot(a - p.x, b - p.y) < 20); path = route(rng.pick(near.length ? near : tiles)); }
      const nx = path.shift();
      if (nx) { p.x = nx[0] + 0.5; p.y = nx[1] + 0.5; }
      nushiTick(world, ms, [p], 250);
    }
    out.push({ seen: (seen ?? now) / 60000, met: now / 60000 });
  }
  return out;
}

if (process.argv[1]?.endsWith('sim-nushi.mjs')) {
  const N = Number(process.argv[2] || 30), what = process.argv[3] || 'all';
  if (what === 'walk') {
    for (const n of NUSHI) {
      const r = await walk(n, N), q = (k, f) => r.map((x) => x[k]).sort((a, b) => a - b)[Math.min(N - 1, Math.floor(N * f))].toFixed(1);
      console.log(`${MONSTERS[n.sp].name.padEnd(8, '　')} 会うまで（夜に歩いた分）: まん中 ${q('met', 0.5)}分・9割 ${q('met', 0.9)}分・いちばん長い ${q('met', 1)}分 ｜ 15分までに会えた ${Math.round(r.filter((x) => x.met <= 15).length / N * 100)}%`);
    }
  } else {
    for (const n of NUSHI.filter((x) => what === 'all' || what.split(',').includes(x.id))) {
      const lv = Number(process.env.LV) || n.lv;
      for (const kit of (process.env.KIT || 'star').split(',')) {
        const row = [];
        for (const k of (process.env.PARTY || 'm2,p4').split(',')) { const log = process.env.LOG ? {} : null, r = nushiRate(n, k, N, kit, lv, log); row.push(`${PARTIES[k][0]} ${Math.round(r.win * 100)}%（${Math.round(r.t)}秒・残${Math.round(r.left * 100)}%）`); if (log) console.log('   ', Object.entries(log).map(([a, l]) => `${a}×${l.n}:${Math.round(l.d / Math.max(1, l.c) * 100)}%/${Math.round(l.m * 100)}%`).join(' ')); }
        console.log(`${MONSTERS[n.sp].name.padEnd(8, '　')} Lv${lv} ${GEAR_KITS[kit].label}｜${row.join(' ｜ ')}`);
      }
    }
  }
}
