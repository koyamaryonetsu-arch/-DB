// 横から見る 冒険の ★4「嵐の夜の 海橋」・★5「空飛ぶ 巨竜の 背中」: 道の 組み立て・しかけ・ボス
import test from 'node:test';
import assert from 'node:assert/strict';
import { levelOf, SIDE_STARS, SIDE_H, FOES, ARMS, DOWN, SIDE_MAPS } from '../public/js/shared/data/famact.js';
import { NEB, GAR, SKY, BOLT, SKYLY } from '../public/js/shared/data/famact-high.js';
import { boltsAt, gustAt, skyAt, ballsAt, garAt, garDur, garAir } from '../public/js/shared/famact-high.js';
import { cellAt, JUMP_H, newBody, stepBody } from '../public/js/shared/famact-phys.js';
import { BOSS_HIGH } from '../public/js/shared/world/famact-high.js';
import { fdOf } from '../public/js/shared/data/family-dungeon.js';
import { startFdRun } from '../public/js/shared/world/family-dungeon.js';
import { crew } from './famdun-play.js';
import { playSide, cutLine, comeBack } from './famact-play.js';

const HIGH = SIDE_STARS.map((s, i) => (s.make ? i + 1 : 0)).filter(Boolean), seeds = Array.from({ length: 40 }, (_, i) => i * 7919 + 3);
const toBoss = (p) => { for (const q of p.ps) { const s = q.g.st, z = s.L.starts.at(-1); q.g.warp(z.x + s.me * 0.8, z.y, true); } };

test('道: 毎回 ちがう 組み立て・宝箱 1つ・強敵 1体・旗と ボスの 部屋・穴は とべる はば', () => {
  for (const star of HIGH) {
    const all = new Set();
    for (const seed of seeds) {
      const L = levelOf(star, seed); all.add(L.parts.map((p) => p.id).join());
      assert.equal(L.chests.length, 1); assert.equal(L.foes.filter((f) => FOES[f.kind].elite).length, 1); assert.equal(L.stages.length, 4); assert.ok(L.stages.at(-1).boss); assert.ok(L.flags.length >= 6); assert.equal(L.doors.length, 3);
      // 足場（くずれる 板・動く 床も）の ない 列が、つづけて 5つより 多く ならない
      let gap = 0; for (let x = L.stages[0].x0; x < L.stages.at(-1).x1; x++) { const on = [...Array(SIDE_H).keys()].some((y) => cellAt(L, x, y)) || L.crums.some((c) => x >= c.x0 && x < c.x1) || L.moves.some((m) => x >= Math.min(m.x0, m.x1) && x < Math.max(m.x0, m.x1) + m.w); gap = on ? 0 : gap + 1; assert.ok(gap <= 5, `★${star} 種${seed} x${x}`); }
    }
    assert.ok(all.size > 30, `★${star} ${all.size}`);
  }
});
test('地面の 敵は、はじめから 床の 上に いる（穴の 中に 立たない）', () => {
  for (const star of HIGH) for (const seed of seeds) {
    const L = levelOf(star, seed); for (const f of L.foes) { if (FOES[f.kind].move === 'fly') continue; assert.ok([0, 1].some((d) => cellAt(L, Math.floor(f.x), Math.floor(f.y + 0.05) + d)), `★${star} ${L.parts.find((p) => f.x >= p.x0 && f.x < p.x1)?.id} ${f.kind} ${f.x}`); }
  }
});
test('★4: 突風で ふんばる 間は、同じ 所に 雷が 落ちない', () => {
  let hits = 0;
  for (const seed of seeds.slice(0, 8)) for (const z of levelOf(4, seed).bolts.filter((q) => q.w)) for (let t = 0; t < 60000; t += 40) if (boltsAt(z, t).some((o) => o.on)) { hits++; const g = gustAt(z.w, t); assert.ok(!g.on && !g.warn); }
  assert.ok(hits > 100); assert.ok(BOLT.mark >= 1200);
});
test('★5: 前ぶれ → かたむき・急降下。鉄球は 床の 上だけを 転がり、はしまで 行く', () => {
  for (const seed of seeds.slice(0, 6)) for (const z of levelOf(5, seed).skies) {
    let was = null; const kinds = new Set();
    for (let t = 0; t < 66000; t += 50) { const h = skyAt(z, t); if (t > 9000 && h?.on && !was?.on) assert.ok(was?.warn > 0.9, '前ぶれが ある'); if (h) kinds.add(h.k); if (h?.k === 'tilt') for (const o of ballsAt(z, h)) assert.ok(o.x >= z.x0 - 0.1 && o.x <= z.x1 + 0.1 && o.y <= z.y + 0.01); was = h; }
    assert.deepEqual([...kinds].sort(), [...new Set(z.kinds)].sort());
    const far = SKY.tilt.v * ((SKY.tilt.on + 500 - SKY.tilt.at.at(-1)) / 1000 - 0.28); if (z.kinds.includes('tilt')) assert.ok(far >= z.x1 - z.x0, `とちゅうで きえない ${far} ${z.x1 - z.x0}`);
  }
  assert.ok(Object.keys(SKYLY).length >= 8);
  // 急降下の 間は 3ばい 高く とべる
  const L = { w: 40, cell: new Uint8Array(40 * SIDE_H).fill(0) }; for (let x = 0; x < 40; x++) L.cell[(SIDE_H - 2) * 40 + x] = 1;
  const top = (g) => { const b = newBody(20, SIDE_H - 2); let m = b.y; for (let i = 0; i < 240; i++) { stepBody(b, { dx: 0, jump: !i, held: true, g, fall: g ? SKY.dive.fall : undefined }, 1 / 60, L); m = Math.min(m, b.y); } return SIDE_H - 2 - m; };
  assert.ok(top(SKY.dive.g) > top() * 2.6, `${top()} ${top(SKY.dive.g)}`);
});
test('★5の ボス: 空では ふつうの とびでは とどかない。はじき返す・技で 落ちる。落とさなくても 自分から おりて 来る', () => {
  const sword = JUMP_H + ARMS.sword.up; const o = garAt({ w: 'gar', m: 'hover', t: 0, x: 10, to: 10, y: 11, d: -1, a: 0, b: 28, dur: 800 }, 400);
  assert.ok(11 - o.box.y1 > sword - 0.12, `${11 - o.box.y1} ${sword}`); assert.ok(o.sky.y1 >= 11);
  let r = 5; const rng = () => (r = (r * 16807) % 2147483647) / 2147483647, g = BOSS_HIGH.gar;
  const run = (n, act) => { let now = 1e6; const seen = {}, st = { n, out: { e: [] }, boss: { hp: g.hp(n), max: g.hp(n), order: 0 } }; st.boss.seg = g.first({ x0: 0, x1: 28 }, 11, now); const up = Array.from({ length: n }, (_, i) => ({ x: 6 + i * 4, y: 11, vx: 0 })); let was = null; for (let i = 0; i < 60 * 90; i++) { now += 1000 / 60; g.think(st, now, up, rng); const s = st.boss.seg; if (s !== was) { seen[s.m] = (seen[s.m] || 0) + 1; was = s; assert.equal(s.dur > 0, true, s.m); if (s.m !== 'roar' && s.m !== 'rest' && s.m !== 'hover' && s.m !== 'rise') assert.ok(Math.abs(s.dur - garDur(s)) < 1, s.m); } const q = garAt(s, now); for (const h of q.hurt) assert.ok([h.x0, h.x1, h.y0, h.y1].every(Number.isFinite)); act?.(st, now, i); } return { seen, st }; };
  const a = run(1).seen; assert.ok(a.axe >= 3 && a.rest >= 3 && !a.fall, JSON.stringify(a));
  const b = run(2, (st, now, i) => { if (i % 60 === 0 && garAir(st.boss.seg)) g.parry(st, now); }).seen; assert.ok(b.fall >= 4, JSON.stringify(b));
  const ways = new Set(); for (let i = 0; i < 12; i++) { const c = run(3, (st, now, k) => { if (k === 60) st.boss.hp = 10; }).st; ways.add(c.boss.way); assert.ok(c.boss.hz); } assert.equal(ways.size, GAR.ways.length);
  assert.ok(NEB.hp.every((v, i) => !i || v > NEB.hp[i - 1]) && GAR.hp.every((v, i) => !i || v > GAR.hp[i - 1]));
});
test('ボスまで 行って 勝てる（絵の 計算も 通す）: 全員に 印。1人でも', { timeout: 900000 }, async () => {
  for (const star of HIGH) for (const n of [1, 3]) {
    const r = await playSide({ n, star, seed: 21, skill: 1, again: false, draw: true, up: 60, down: 60, jit: 30, maxMin: 6, on: (k, p) => { if (k === 90) toBoss(p); for (const q of p.run.st?.ps.values() || []) if (q.hp && q.hp < 3) q.hp = 3; for (const q of p.ps) if (q.g.st && !q.g.st.down) q.g.st.hp = 3; } });
    assert.ok(r.ok, `★${star} ${n}人 ${JSON.stringify(r.marks)}`); assert.ok(r.bots.every((b) => (b.s.char.quests.fdStar?.side ?? b.s.char.quests.fdClr) > 0));
  }
});
test('元気な 家族の 回線が 切れて いる 間: のこりが 倒れても 終わらず、自分で もどれる。出て 行った 人・1分 もどらない 人は 待たない', async () => {
  for (const [kind, star] of [['cut', 1], ['cut', 4], ['quit', 1], ['long', 1]]) {
    const see = []; let t0 = 0, k0 = 0;
    await playSide({ n: 2, star, seed: 4, again: false, skill: 0.7, maxMin: 2.5, on: (k, p) => {
      if (!k) for (const q of p.ps) q.g.read = () => ({ dx: 0 });
      const st = p.run.st, a = st && [...st.ps.values()][0], fall = () => { a.hp = 1; a.inv = 0; const g = p.ps[0].g; g.st.hp = 1; g.st.inv = 0; g.hurt(performance.now(), -1); };
      if (k === 120) { if (kind === 'quit') { p.ps[1].g.ev(['q']); p.ps[1].g.send(true); } else p.ps[1].off = true; }
      const at = kind === 'long' ? 120 + 63 * 60 : 480;
      if (k === at) { k0 = k; fall(); }
      if (k > at && k0) { if (st.over) { see.push('over'); return false; } if (a.down) t0 = k; else if (t0) { see.push(Math.round((t0 - k0) / 60)); return false; } }
    } });
    assert.deepEqual(see, [kind === 'cut' ? DOWN[star - 1] / 1000 : 'over'], `${kind} ★${star}`);
  }
});
test('切れては もどる くり返し: 切れて いた 時間の 合計が 90秒を こえたら、もう 待たない。1回目が 短ければ、2回目も 今までどおり 待つ', async () => {
  for (const [first, end] of [[58, 'over'], [15, DOWN[3] / 1000]]) {
    const see = [], on1 = 120 + first * 60, off2 = on1 + 300, at = off2 + 30 * 60; let t0 = 0;
    await playSide({ n: 2, star: 4, seed: 4, again: false, skill: 0.7, maxMin: 3.5, on: (k, p) => {
      if (!k) for (const q of p.ps) q.g.read = () => ({ dx: 0 });
      const st = p.run.st, a = st && [...st.ps.values()][0];
      if (k === 120 || k === off2) p.ps[1].off = true; if (k === on1) p.ps[1].off = false;
      if (k === off2 - 1) assert.ok([...st.ps.values()][1].hp > 0 && p.ps[1].g.st, 'もどって いる');
      if (k === at) { a.hp = 1; a.inv = 0; const g = p.ps[0].g; g.st.hp = 1; g.st.inv = 0; g.hurt(performance.now(), -1); }
      if (k > at) { if (st.over) { see.push('over'); return false; } if (a.down) t0 = k; else if (t0) { see.push(Math.round((t0 - at) / 60)); return false; } }
      return true;
    } });
    assert.deepEqual(see, [end], `1回目 ${first}秒`);
  }
});
test('本当に 回線を 切る（さそった 側・さそわれた 側）: のこった 人は とりでに のこり、倒れても 続く。もどれば いっしょに 続き', async () => {
  for (const who of [0, 1]) {
    let ok = false;
    await playSide({ n: 2, star: 4, seed: 4, again: false, skill: 0.7, maxMin: 1, on: async (k, p) => {
      if (!k) for (const q of p.ps) q.g.read = () => ({ dx: 0 });
      const st = p.run.st, o = 1 - who, a = st && [...st.ps.values()][o]; if (!st) return true;
      if (k === 120) cutLine(p, who);
      if (k === 480) { a.hp = 1; a.inv = 0; const g = p.ps[o].g; g.st.hp = 1; g.st.inv = 0; g.hurt(performance.now(), -1); }
      if (k === 600) { assert.equal(a.hp, 0); assert.equal(st.over, null); assert.ok(SIDE_MAPS.includes(p.bots[o].s.map), p.bots[o].s.map); await comeBack(p, who, {}); }
      if (k === 720) { assert.ok(p.ps.every((q) => q.g.st && SIDE_MAPS.includes(q.bot.s.map))); assert.equal([...st.ps.values()].filter((q) => q.s).length, 2); ok = true; return false; }
      return true;
    } });
    assert.ok(ok, `${who}`);
  }
});
test('★3までしか 知らない 前の 画面の 人は、★4からに 入らず、わけが 分かる 文が 出る。★3までは 入れる', async () => {
  const d = fdOf('side'); assert.equal(d.lines.length, SIDE_STARS.length); assert.ok(d.lv.length <= SIDE_STARS.length); while (d.lv.length < SIDE_STARS.length) d.lv.push(1);
  for (const [star, inn] of [[3, true], ...HIGH.map((s) => [s, false])]) {
    const c = await crew(5, 2), [a, b] = c.bots; for (const q of c.bots) { q.s.conn.web = true; Object.assign(q.s.conn, { maps: 99, fd: 1, fdSide: 1, fdRace: 1, sideLv: q === a ? SIDE_STARS.length : undefined }); }
    const got = [], send = b.s.conn.send; b.s.conn.send = (m) => { got.push(m); send(m); };
    startFdRun(c.world, [a.s, b.s], 'side', star);
    assert.ok(a.s.map.startsWith('famdun_side')); assert.equal(b.s.map.startsWith('famdun_side'), inn, `★${star}`);
    if (!inn) assert.ok(got.some((m) => JSON.stringify(m).includes('新しい冒険')), JSON.stringify(got).slice(0, 300));
  }
});
