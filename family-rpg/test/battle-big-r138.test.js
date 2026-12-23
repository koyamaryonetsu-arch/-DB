// 第138回 W: 大技の 後の 待ちを 短く・同じ 形の 文は 1行に・文と 画面の 数を 合わせる・札と 数が ほかの 物に 重ならない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tidyLines, groupName, hitPopGap, HIT_POP_GAP, maxHits, leadLines } from '../public/js/shared/battle-hits.js';
import { BIG, PACE, fullLock } from '../public/js/shared/battle-pace.js';
import { Battle, BATTLE_SPEEDS, TEXT_SPEEDS } from '../public/js/shared/battle.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { JOBS } from '../public/js/shared/data/jobs.js';
import { AX_TIME, axPlan } from '../public/js/shared/ax-time.js';
import { makeRng } from '../public/js/shared/rng.js';
import { jobChar } from '../tools/sim-jobs.mjs';
import { plateFit } from '../public/js/client/battle-hitpop.js';

const E = (name, alive = true) => ({ name, side: 'enemy', alive });
const A = (name, alive = true) => ({ name, side: 'ally', alive });
const foes = [E('はぐれウルフA'), E('はぐれウルフB'), E('いたずらゴブリン')], we = [A('ユウ'), A('ミナ')];

test('文の まとめ: ダメージは 合わせて 1行・弱点は 後ろに 1回・会心は 回数・倒した 文は 残る', () => {
  const L = ['ユウの大技！', '会心の一撃！', 'はぐれウルフAに100のダメージ！', '弱点をついた！', 'はぐれウルフBに3回当たって、合計50のダメージ！', '会心の一撃が2回！', 'いたずらゴブリンに5のダメージ！'];
  assert.deepEqual(tidyLines(L, [...foes, ...we]), ['ユウの大技！', '会心の一撃が3回！', '敵みんなに、合わせて155のダメージ！', '弱点をついた！']);
  const dead = foes.map((f) => ({ ...f, alive: false }));
  assert.deepEqual(tidyLines(['技！', 'はぐれウルフAに9のダメージ！', 'はぐれウルフAを倒した！', 'はぐれウルフBに8のダメージ！', 'はぐれウルフBを倒した！', 'いたずらゴブリンに7のダメージ！', 'いたずらゴブリンを倒した！'], [...dead, ...we]),
    ['技！', '敵みんなに、合わせて24のダメージ！', '敵をみんな倒した！']);
  // 1体だけ 倒れた: だれか わかる
  assert.deepEqual(tidyLines(['技！', 'はぐれウルフAに9のダメージ！', 'はぐれウルフAを倒した！', 'はぐれウルフBに8のダメージ！'], [dead[0], foes[1], foes[2], ...we]),
    ['技！', 'はぐれウルフAを倒した！', '敵2体に、合わせて17のダメージ！']);
});

test('文の まとめ: 味方・状態異常・回復。せりふ・（ ）・数の ちがう 文・味方が 倒れた 知らせは けさない', () => {
  const all = [...foes, ...we];
  assert.deepEqual(tidyLines(['敵の大技！', 'ユウは10のダメージを受けた！', 'ミナは20のダメージを受けた！', 'ミナは死んでしまった！'], [...foes, we[0], A('ミナ', false)]), ['敵の大技！', '仲間全員は、合わせて30のダメージを受けた！', 'ミナは死んでしまった！']);
  assert.deepEqual(tidyLines(['技！', 'はぐれウルフAはねむってしまった！', 'はぐれウルフBはねむってしまった！', 'しかしいたずらゴブリンには効かなかった！'], all), ['技！', 'はぐれウルフA・Bはねむってしまった！', 'しかしいたずらゴブリンには効かなかった！']);
  assert.deepEqual(tidyLines(['技！', 'ユウのHPが10回復した！', 'ミナのHPが30回復した！', 'ユウのMPが5回復した！', 'ミナのMPは満タンだ。'], all), ['技！', '仲間全員のHPが、合わせて40回復した！', 'ユウのMPが5回復した！']);
  const keep = ['ユウ「くらえ！」', 'ミナ「くらえ！」', '（ユウの力が3上がる）', '（ミナの力が3上がる）'];
  assert.equal(tidyLines(keep, all), keep, 'かえる 所が なければ そのまま');
  assert.equal(groupName([foes[0], foes[1]], false), 'はぐれウルフA・B');
  assert.equal(groupName([E('とても長い名前の魔物A'), E('もっと長い名前の魔物B')], false), '敵2体');
});

test('はじめの 行と けっかの 行を 分ける（けっかは 画面の 数と いっしょに 出す）', () => {
  assert.equal(leadLines(['ユウの大技！', 'れんけい2！', '敵みんなに、合わせて9のダメージ！']), 1);
  assert.equal(leadLines(['ユウのHPが5回復した！', 'ユウは大技を唱えた！', '光がみちた！', 'オオカミに9のダメージ！'], '大技'), 3);
  assert.equal(leadLines(['ユウは大技を唱えた！'], '大技'), 1);
  assert.equal(leadLines([]), 0);
  const src = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8');
  assert.match(src, /const apply = \(only = null\) => \{\n\s+if \(this\.destroyed\) return;\n\s+this\.sayHit\(\);/);
});

test('何回も 当たる 数: 多い 技は 間を つめて 1.4びょうまで', () => {
  assert.equal(hitPopGap(2), HIT_POP_GAP);
  assert.equal(hitPopGap(8), HIT_POP_GAP);
  for (const n of [9, 12, 16, 30]) assert.ok((n - 1) * hitPopGap(n) <= 1401 && hitPopGap(n) >= 40);
  assert.equal(maxHits([{ id: 'a', dmg: 1 }, { id: 'a', miss: true }, { id: 'b', dmg: 0 }, { id: 'a', heal: 3 }]), 2);
});

// 職業の いちばん 強い 技を じっさいに 出す
const CH = {};
function act(id, n, { speed = 0.85, textSpeed = 0.8, kill = false } = {}) {
  const job = ABILITIES[id].job;
  const mk = (j, i) => { const c = structuredClone(CH[j] || (CH[j] = jobChar(j, 60, 10, j))); c.id = c.name = `人${i}`; c.jobs[j].lv = 10; return c; };
  const b = new Battle({ rng: makeRng(5), speed, textSpeed, canFlee: true, enemies: Array(n).fill('wolf'), allies: [job, 'warrior', 'warrior', 'warrior'].map((j, i) => ({ char: mk(j, i), controller: 'h', auto: false })) });
  for (const e of b.enemies) e.hp = e.maxHp = kill ? 1 : 5e6;
  const me = b.allies[0];
  me.mp = me.maxMp = 999;
  b.flush(); b.lock = 0;
  b.queue = [{ id: me.id, cmd: { type: 'ability', id, target: b.enemies[0].id }, last: true }];
  b.executeNext();
  return { b, ev: b.flush().find((e) => e.t === 'act') };
}
const SIGS = Object.keys(ABILITIES).filter((id) => /_sig$/.test(id) && JOBS[ABILITIES[id].job]?.tier >= 2 && /enem/.test(ABILITIES[id].target || ''));

test('大技の 後の 待ち（速さ「普通」）: 1体 3.4・3体 4.8・5体 6.3びょう いか、何回も 当たる 技でも 9びょう いか。平均は 3.4びょう いか', () => {
  assert.ok(SIGS.length > 60);
  const all = [];
  for (const id of SIGS) for (const [n, lim] of [[1, 3400], [3, 4800], [5, 6300]]) {
    const { ev } = act(id, n);
    if (!ev?.fx) continue;
    const many = maxHits(ev.results) > 1;
    assert.ok(ev.dur <= (many ? 9000 : lim) + 30, `${id} ${n}体 ${ev.dur}`);
    all.push(ev.dur);
  }
  assert.ok(all.reduce((a, b) => a + b, 0) / all.length < 3400);
});

test('大技の 絵・数の ポップと「合計」が 出おわる 前に 次の 行動に ならない（5だんの 速さ）', () => {
  for (const id of SIGS.filter((_, i) => i % 6 === 0)) BATTLE_SPEEDS.forEach((speed, i) => {
    const { ev } = act(id, 3, { speed, textSpeed: TEXT_SPEEDS[i] });
    if (!ev?.fx?.ax || !AX_TIME[ev.fx.ax] || !ev.results) return;
    const n = maxHits(ev.results), P = axPlan(ev.fx.ax, { key: ev.fx.axKey || id, n: ev.fx.targets.length, speed, crit: ev.results.some((r) => r.crit) });
    assert.ok(ev.dur >= P.realMs / speed, `${id} ${speed} 絵`);
    if (n > 1) assert.ok(ev.dur >= (P.hit / P.ts + (n - 1) * hitPopGap(n) + 700) / speed, `${id} ${speed} 数`);
  });
});

test('敵が 全滅した 大技: 残りの 文は 短く。文は 1つに まとまり、倒した 知らせは 残る', () => {
  for (const id of ['chaos_creator_sig', 'facility_ai_sig', 'five_star_chef_sig'].filter((x) => ABILITIES[x])) {
    const { b, ev } = act(id, 5, { kill: true });
    assert.ok(b.pendingEnd, id);
    assert.ok(ev.lines.includes('敵をみんな倒した！'), ev.lines.join(' / '));
    assert.ok(ev.dur <= 3600, `${id} ${ev.dur}`);
    assert.equal(b.lock, ev.dur);
  }
});

test('戦いの 中みは 同じ: 文を まとめても HP・乱数・結果は 1つも かわらない', () => {
  const run = (cut) => {
    const was = { ...BIG }, flow = PACE.flow;
    if (cut) Object.assign(BIG, { tail: 4000, first: 2000, more: 2000 });
    try {
      const out = [];
      for (const id of ['smap_sig', 'rekka_sig', 'facility_ai_sig'].filter((x) => ABILITIES[x])) { const { b, ev } = act(id, 4); out.push(b.combatants.map((c) => [c.hp, c.mp]), ev.results.map((r) => [r.id, r.dmg, r.miss]), b.rng.next?.() ?? b.rng()); }
      return out;
    } finally { Object.assign(BIG, was); PACE.flow = flow; }
  };
  assert.deepEqual(run(false), run(true));
  assert.equal(typeof fullLock, 'function');
});

test('技の 名前の 札: 「オート」ボタンに 重ならない（よせる → 小さく → 2行）', () => {
  assert.deepEqual(plateFit(150, 374, 310), { k: 1 });
  for (const w of [260, 300, 340, 420]) {
    const f = plateFit(w, 374, 310);
    assert.ok(f.k >= 0.8 && f.k <= 1);
    assert.ok(f.left + Math.min(w * f.k, f.max) / 2 <= 310 - 5, `${w}`);
    assert.equal(f.two, w * 0.8 > 300);
  }
});
