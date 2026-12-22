// 第135回 F5: 戦いの 待ち時間を 短くする（shared/battle-pace.js。docs/plan-r135-review.md の「F5 実装メモ」）
// ・軽い 行動（ふつうの 攻撃・ミス・小さい 呪文・回復）の 間は 前の 半分 ほど。大技・ボスの 技・何回も 当たる 技・味方が 倒れた・さいごの 行動は 前の まま
// ・動く じゅんばん・らんすうは 前と まったく 同じ（強さの つり合いは かわらない）
// ・家族の 戦いで 選んで いる 人は 損を しない（次の ゲージが たまる・先に 出る・ボス戦は みんな ゆっくり。止めは しない）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Battle, BATTLE_SPEEDS, TEXT_SPEEDS } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { decideAlly } from '../public/js/shared/ai.js';
import { PACE, lightAct, lightMs, lineKinds, actLock, deciding, someoneChoosing, liveFight, keepGauge, takeKeep, choosePace, queueAt, KEEP_MAX } from '../public/js/shared/battle-pace.js';
import { AX_LOCK_BASE } from '../public/js/shared/ax-time.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { makeChar } from '../tools/sim.js';
import { nextPopOffset } from '../public/js/client/battle-hitpop.js';


const JOBS4 = ['warrior', 'warrior', 'priest', 'mage'];
const groupOf = (id) => FIXED_ENCOUNTERS[id].group.flatMap(([sp, n]) => Array(n).fill(sp));
function setup({ humans = 0, enemies = ['wolf', 'wolf', 'wolf'], lv = 3, seed = 7, speed = 0.85, textSpeed = 0.8, wait = humans === 1, boss = false } = {}) {
  return new Battle({
    rng: makeRng(seed), boss, canFlee: false, speed, textSpeed, wait, enemies,
    allies: JOBS4.map((j, i) => ({ char: makeChar(j, lv, 2, `人${i}`, lv >= 4 ? 4 : 1), ...(i < humans ? { kind: 'player', controller: `h${i}`, auto: false } : { kind: 'support', auto: true }), tactics: 'balanced' })),
  });
}
// 今までの 長さに もどして 回す（PACE は 1つの 表 ＝ もとに もどす）
function withPace(over, fn) {
  const was = { ...PACE };
  Object.assign(PACE, over);
  try { return fn(); } finally { Object.assign(PACE, was); }
}
const OLD = { fx: 1e6, flow: 1, minor: PACE.long, echo: PACE.long }; // 軽い 行動も full（Math.min）に なる
// 1回 戦う。react … 人が 選ぶ 時間
function play(o, react = 2000) {
  const b = setup(o);
  const seq = [], gaps = [], last = new Map(), rdy = new Map();
  let t = 0, first = null;
  const me = b.allies[0].id;
  while (!b.over && t < 20 * 60000) {
    for (const e of b.tick(50)) {
      if (e.t !== 'act') continue;
      seq.push(`${e.id}|${e.lines.join('/')}`);
      if (e.id === me) {
        if (first === null) first = t;
        if (last.has(me)) gaps.push(t - last.get(me));
        last.set(me, t);
      }
    }
    t += 50;
    for (const a of b.allies) {
      if (!a.controller || !a.ready || !a.alive) { rdy.delete(a.id); continue; }
      if (!rdy.has(a.id)) rdy.set(a.id, t);
      if (t - rdy.get(a.id) < react) continue;
      const cmd = decideAlly(b, a);
      if (cmd && b.validate(a, cmd).ok) b.command(a.id, cmd, a.controller);
      if (a.ready) { a.ready = false; b.enqueue(a, { type: 'ai' }); }
    }
  }
  return { seq, t, first, gaps, out: b.result?.outcome, hp: b.allies.map((a) => a.hp) };
}
const avg = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);

test('F5: 4人 対 3びき・速さ「普通」で、次の 番までは 前の 6割 いか。オートの 戦いは 動く じゅんばん・ダメージ・けっかが 前と まったく 同じ', () => {
  const now = [], was = [], fNow = [], fWas = [];
  for (let seed = 1; seed <= 12; seed++) {
    const o = { seed: seed * 101, enemies: seed % 3 ? ['wolf', 'wolf', 'wolf'] : ['wolf', 'wolf', 'wolf', 'wolf', 'wolf'] };
    const a = play(o), b = withPace(OLD, () => play(o));
    assert.deepEqual(a.seq, b.seq, `seed ${seed}: じゅんばん`);
    assert.deepEqual(a.hp, b.hp);
    assert.equal(a.out, b.out);
    assert.ok(a.t < b.t);
    now.push(...a.gaps); was.push(...b.gaps); fNow.push(a.first); fWas.push(b.first);
  }
  assert.ok(avg(now) < avg(was) * 0.62, `次の 番まで ${avg(was)} → ${avg(now)}`);
  assert.ok(avg(fNow) < avg(fWas) * 0.65, `最初の 番まで ${avg(fWas)} → ${avg(fNow)}`);
});

test('F5: ボス（大きな木の 魔物）の オートも、じゅんばん・けっかが 前と 同じ', () => {
  for (const seed of [11, 12, 13]) {
    const o = { seed, lv: 5, boss: true, enemies: groupOf('treant') };
    const a = play(o), b = withPace(OLD, () => play(o));
    assert.deepEqual(a.seq, b.seq);
    assert.ok(a.t < b.t * 0.8, `${b.t} → ${a.t}`);
  }
});

// 番を 1人に わたす（ほかは 動かない）
function openTurn(o = {}) {
  const b = setup({ humans: 2, seed: 3, ...o });
  b.flush(); b.lock = 0; b.queue = [];
  for (const c of b.combatants) c.atb = 0;
  const h = b.allies[0];
  h.atb = 99.99; b.tick(50);
  assert.equal(h.ready, true);
  return { b, h };
}
const others = (b) => { for (const c of b.combatants) if (!c.ready) c.atb = 0; };

test('F5: 家族の 戦い: 選んで いる 間も 時間は 進み、その 人の 次の ゲージが ふだんの 速さで たまる。選んだ 行動の あとは そこから 始まる', () => {
  for (const cmd of ['attack', 'defend']) {
    const { b, h } = openTurn();
    const t0 = b.time;
    let g = null;
    for (let i = 0; i < 40; i++) { others(b); for (const e of b.tick(50)) if (e.t === 'g') g = e; }
    assert.ok(b.time - t0 >= 2000 * b.speed - 1, '止まらない');
    assert.ok(h.keep > 20 && h.keep < 80, String(h.keep));
    assert.equal(g.k[h.id] > 0, true, '画面へも 送る');
    const keep = h.keep;
    assert.ok(b.command(h.id, { type: cmd, target: b.enemies[0].id }, 'h0').ok);
    for (let i = 0; i < 3 && h.queued; i++) b.tick(50);
    assert.ok(Math.abs(h.atb - keep) < 1e-6, `${cmd}: ${h.atb} / ${keep}`);
    assert.equal(h.keep, 0);
  }
});

test('F5: 抜け道が ない: 長く 選んでも たまるのは かぎりまで・1回ぶんより 多くは ない・オートより 多く 動けない・番が なくなったら 消える・オートには たまらない', () => {
  const { b, h } = openTurn();
  const run = (ms) => { for (let t = 0; t < ms; t += 50) { others(b); b.tick(50); } };
  run(PACE.keep);
  const top = h.keep;
  run(20000);
  assert.ok(h.keep - top < 3, `${top} → ${h.keep}`);
  assert.ok(h.keep <= KEEP_MAX);
  h.keep = 90;
  assert.equal(takeKeep({ keep: 90 }, 60), KEEP_MAX);
  assert.equal(takeKeep({ keep: 30 }, -40), -10);
  assert.equal(takeKeep({}, 60), 60);
  // 番が なくなって（ねむり など）また 番が 来た
  h.ready = false; h.atb = 99.99;
  b.tick(50);
  assert.equal(h.keep, 0);
  // オートの 人・自動の 仲間
  const a = { controller: 'x', auto: true }, n = { controller: null };
  keepGauge(b, a, 100, 100, 0.03); keepGauge(b, n, 100, 100, 0.03);
  assert.ok(!a.keep && !n.keep);
  // 3びょうずつ 選ぶ 人の 1びょう（戦いの 時間）あたりの 行動の 回数は、オートを こえない・9割 より 下がらない
  const rate = (humans) => {
    let acts = 0, time = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const x = setup({ humans, seed: seed * 17, enemies: ['wolf'] });
      x.enemies[0].hp = x.enemies[0].maxHp = 1e6; x.enemies[0].atk = 1; x.enemies[0].actions = [{ w: 1, id: 'm_nothing' }];
      const rdy = new Map();
      for (let t = 0; t < 120000; t += 50) {
        for (const e of x.tick(50)) if (e.t === 'act' && e.id === x.allies[0].id) acts++;
        for (const p of x.allies) {
          if (!p.controller || !p.ready) { rdy.delete(p.id); continue; }
          if (!rdy.has(p.id)) rdy.set(p.id, t);
          if (t - rdy.get(p.id) >= 3000) x.command(p.id, { type: 'attack', target: x.enemies[0].id }, p.controller);
        }
      }
      time += x.time;
    }
    return acts / time;
  };
  const r = rate(4) / rate(0);
  assert.ok(r > 0.9 && r <= 1.02, String(r));
});

test('F5: 番が 来た あとに ならんだ 敵の 行動より、選んだ 行動が 先（番より 前に ならんで いた 行動は 追いこさない）', () => {
  const { b, h } = openTurn();
  const [e1, e2] = b.enemies;
  b.queue = [{ id: e1.id, cmd: { type: 'ai' }, last: true, at: h.readyAt }, { id: e2.id, cmd: { type: 'ai' }, last: true, at: h.readyAt + 10 }];
  assert.equal(queueAt(b, h), 1);
  b.command(h.id, { type: 'attack', target: e1.id }, 'h0');
  assert.deepEqual(b.queue.map((q) => q.id), [e1.id, h.id, e2.id]);
});

test('F5: ボス戦だけ、選びはじめて 少しの 間 みんなの ゲージが ゆっくり（止まらない・ずっとは つづかない）。1人の 戦い（ウェイト）は 今までどおり 止まって 何も たまらない', () => {
  const boss = openTurn({ boss: true });
  assert.equal(choosePace(boss.b), PACE.bossSlow);
  assert.ok(PACE.bossSlow > 0);
  const t0 = boss.b.time;
  for (let i = 0; i < 20; i++) { others(boss.b); boss.b.tick(50); }
  assert.ok(Math.abs((boss.b.time - t0) / (1000 * boss.b.speed) - PACE.bossSlow) < 0.02);
  for (let t = 0; t < PACE.bossKeep; t += 50) { others(boss.b); boss.b.tick(50); }
  assert.equal(choosePace(boss.b), 1, '長く 選ぶ 人が いても、ずっと ゆっくりには ならない');
  assert.equal(choosePace(openTurn().b), 1, 'ふつうの 戦いは そのまま');
  // 1人の 戦い
  const s = setup({ humans: 1, seed: 3, boss: true });
  assert.equal(liveFight(s), false);
  s.allies[0].ready = true;
  for (let i = 0; i < 40; i++) s.tick(50);
  assert.equal(s.time, 0);
  assert.ok(!s.allies[0].keep);
});

test('F5: 早送りは だれも 選んで いない 間だけ', () => {
  const b = setup({ humans: 2, seed: 3 });
  b.lock = 0;
  for (const c of b.combatants) c.atb = 0;
  const t1 = b.time;
  for (let i = 0; i < 10; i++) b.tick(50);
  assert.ok(Math.abs((b.time - t1) / (500 * b.speed) - PACE.flow) < 0.11, String((b.time - t1) / (500 * b.speed)));
  b.allies[0].ready = true;
  assert.equal(deciding(b), true);
  assert.equal(someoneChoosing(b.combatants), true);
  const t2 = b.time;
  for (let i = 0; i < 10; i++) b.tick(50);
  assert.ok(Math.abs((b.time - t2) / (500 * b.speed) - 1) < 1e-6);
});

const act = (b, over) => ({ t: 'act', id: b.allies[0].id, lines: ['人0の攻撃！', 'オオカミAに5のダメージ！'], upd: [], results: [{ id: b.enemies[0].id, dmg: 5 }], fx: { type: 'attack', actor: b.allies[0].id }, ...over });

test('F5: 軽い 行動だけ 短い（大技・前ぶれ・何回も 当たる 技・合体技・ひらめき・ボスの 技・味方が 倒れた・つうこんの一撃は 前の まま）', () => {
  const b = setup({ enemies: ['wolf', 'wolf', 'treant' in FIXED_ENCOUNTERS ? groupOf('treant')[0] : 'wolf'] });
  const [me] = b.allies, wolf = b.enemies[0], boss = b.enemies[2];
  const full = (ev) => b.pace(450, 380, ev.lines.length, 900) + (ev.extraLock || 0) / b.speed;
  const cut = (c, ev) => full(ev) - actLock(b, c, ev, full(ev));
  assert.ok(cut(me, act(b)) > 600, 'ふつうの 攻撃');
  assert.ok(cut(me, act(b, { lines: ['人0の攻撃！', 'ミス！オオカミAは素早く身をかわした！'], results: [{ id: wolf.id, miss: true }] })) > 600, 'ミス');
  assert.ok(cut(me, act(b, { ability: 'hoimi', lines: ['人0はホイミを唱えた！', '人1のHPが20回復した！'], results: [{ id: b.allies[1].id, heal: 20 }], fx: { type: 'ability', anim: 'heal1' } })) > 600, '小さい 回復');
  assert.ok(cut(boss, act(b, { id: boss.id, results: [{ id: me.id, dmg: 5 }] })) > 600, 'ボスの ふつうの 攻撃');
  const same = {
    multi: act(b, { results: [{ id: wolf.id, dmg: 1 }, { id: wolf.id, dmg: 2 }] }),
    dual: act(b, { dual: { id: 'x' } }), hira: act(b, { hirameki: { name: 'x' } }), big: act(b, { big: true }),
    tele: act(b, { fx: { type: 'telegraph' } }), stance: act(b, { fx: { type: 'stance' } }), counter: act(b, { counter: [{ target: me.id }] }), none: act(b, { fx: null }),
    scene: act(b, { extraLock: 2400 }),
    crit: act(b, { results: [{ id: me.id, dmg: 9, crit: true }] }),
    summon: act(b, { joined: [{}] }),
  };
  for (const [k, ev] of Object.entries(same)) {
    assert.equal(lightAct(b, me, ev), false, k);
    assert.equal(cut(me, ev), 0, k);
  }
  const bossSkill = act(b, { id: boss.id, ability: 'hoimi', fx: { type: 'ability' }, results: [] });
  assert.equal(cut(boss, bossSkill), 0, 'ボスの 技');
  me.alive = false;
  assert.equal(cut(wolf, act(b, { id: wolf.id, results: [{ id: me.id, dmg: 99 }] })), 0, '味方が 倒れた');
  me.alive = true;
  // 大技（fx.ax）: えんしゅつの 長さより 短く ならない
  const ax = act(b, { ability: 'hoimi', extraLock: 1500, fx: { type: 'ability', ax: 'ax_x' }, lines: ['人0の技！', 'れんけい2！', '会心の一撃！', '弱点をついた！', 'オオカミAに5のダメージ！', 'オオカミBに5のダメージ！'] });
  assert.ok(cut(me, ax) > 0);
  assert.ok(actLock(b, me, ax, full(ax)) >= (AX_LOCK_BASE + 1500) / b.speed);
});

test('F5: 行の 重さ・5だんの 速さの じゅんばんは そのまま・どの 速さでも 前より 長く ならない', () => {
  assert.deepEqual(lineKinds(['人0はギラを唱えた！', 'れんけい2！', '敵Aに5のダメージ！', '弱点をついた！', '敵Bに12のダメージ！', '（今なぐりかかると、反撃されそうだ…！）'], ['人0', '敵A', '敵B']),
    ['main', 'minor', 'main', 'minor', 'echo', 'long']);
  const two = ['人0の攻撃！', '敵Aに5のダメージ！'];
  let prev = Infinity;
  BATTLE_SPEEDS.forEach((speed, i) => {
    const v = lightMs(two, { speed, textSpeed: TEXT_SPEEDS[i] });
    assert.ok(v < prev, `${speed}: ${v}`);
    prev = v;
    const b = setup({ speed, textSpeed: TEXT_SPEEDS[i] });
    for (let n = 1; n <= 9; n++) assert.ok(lightMs(Array.from({ length: n }, (_, k) => `文${'あ'.repeat(k + 1)}`), { speed, textSpeed: TEXT_SPEEDS[i] }) <= b.pace(450, 380, n, 900) + 1);
  });
  // 「普通」で 2行 0.7〜1びょう（数が 出てから 読む 時間が のこる: 敵の 攻撃が とどくまで いちばん おそくて 0.47びょう）
  const d = lightMs(two, { speed: 0.85, textSpeed: 0.8 });
  assert.ok(d >= 750 && d <= 1000, String(d));
});

test('F5: 戦いの さいごの 行動は 前の 長さ', () => {
  const b = setup({ enemies: ['wolf'] });
  b.lock = 0; b.enemies[0].hp = 1; b.enemies[0].eva = 0;
  for (let k = 0; k < 40 && !b.pendingEnd; k++) { b.lock = 0; b.queue = [{ id: b.allies[0].id, cmd: { type: 'attack', target: b.enemies[0].id }, last: true }]; b.executeNext(); }
  assert.ok(b.pendingEnd);
  const ev = b.flush().filter((e) => e.t === 'act').pop();
  assert.equal(b.lock, b.pace(450, 380, ev.lines.length, 900));
  assert.equal(ev.dur, b.lock);
});

test('F5: 画面: 続けて 出た 数は ずらす・れんけいの バナーは 1つ・早送りの ゲージ', () => {
  const t = { side: 'enemy' };
  assert.deepEqual(nextPopOffset(t, 0, '12'), [0, 0]);
  const a = nextPopOffset(t, 800, '12'), b = nextPopOffset(t, 1600, '12');
  assert.ok(a[0] > 20 && b[0] < -20);
  assert.deepEqual(nextPopOffset(t, 1600 + 1200, '12'), [0, 0]);
  const src = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8');
  assert.match(src, /c\.keep = ev\.k\?\.\[c\.id\] \|\| 0/);
  assert.match(src, /someoneChoosing\(this\.c\.values\(\)\) \?/);
});
