// 第134回 B1: 何回も 当たる 攻撃の 文（1体ずつ 回数と 合計）・数の ポップ・気／分身／ため／構えの 札と 文・卵の 歩数 2倍
//   （家族の 声 2026-12-21。docs/plan-r118-trim.md の「R134 メモ」）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Battle, pub } from '../public/js/shared/battle.js';
import { newCharacter, fullHeal } from '../public/js/shared/stats.js';
import { JOBS, jobBattlesForLevel } from '../public/js/shared/data/jobs.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { makeRng } from '../public/js/shared/rng.js';
import { hitMark, hitLead, takeHitLead, mergeHits, hitSummary, shiftHits, maxHits, hitPopGap } from '../public/js/shared/battle-hits.js';
import { stateR134Pub } from '../public/js/shared/battle-state-r134.js';
import { stateMarks } from '../public/js/client/battle-state-r134.js';
import { unitMarks } from '../public/js/client/battle-buffs.js';
import { hitPops, hitPopOffset, totalPopOffset, HIT_POP_GAP } from '../public/js/client/battle-hitpop.js';
import { EGG_RARITIES, EGG_STEP_MULT, makeEgg, repairEggs, eggNeed, eggStage } from '../public/js/shared/data/eggs.js';
import { checkText } from '../tools/kanji-check.mjs';

const textOk = (s, what) => assert.deepEqual(checkText(s), [], `${what}: ${s}`);

function char(job, level = 40, id = job) {
  const c = newCharacter({ id, name: id, look: {}, job });
  c.level = level;
  c.jobs[job] = { lv: 5, b: jobBattlesForLevel(5, JOBS[job].tier) };
  fullHeal(c);
  return c;
}
function setup({ jobs = ['monk'], names = ['ユウ', 'ミナ'], enemies = ['goldoon'], seed = 3 } = {}) {
  const b = new Battle({ rng: makeRng(seed), allies: jobs.map((j, i) => ({ char: char(j, 40, names[i]), controller: `s${i}` })), enemies, canFlee: false });
  for (const e of b.enemies) e.actions = [{ w: 1, id: 'm_nothing' }];
  for (const a of b.allies) a.mp = a.maxMp = 999;
  return b;
}
// 1回 行動させて、まとめた あとの ev（executeNext と 同じく emit を 通す）
function act(b, c, cmd) {
  const ev = { t: 'act', id: c.id, lines: [], upd: [], fx: null };
  b.cur = ev;
  b.perform(c, cmd, ev);
  b.resolveCounters(ev);
  if (ev.postLines) ev.lines.push(...ev.postLines);
  delete ev.postLines;
  b.emit(ev);
  b.cur = null;
  b.flush();
  return ev;
}
const useAb = (b, c, id, target) => act(b, c, { type: 'ability', id, target: target ?? (c.side === 'ally' ? b.enemies[0].id : b.allies[0].id) });
const sumOn = (ev, id) => (ev.results || []).filter((r) => r.id === id && r.dmg > 0).reduce((s, r) => s + r.dmg, 0);

// ───────────── 何回も 当たる 文 ─────────────
test('R134: 7回 当たる 技は「7回当たって、合計◯のダメージ！」の 1行（前は 同じ 行が 7つ・スマホでは さいごの 3つ だけ 見えた）', () => {
  const b = setup();
  const me = b.allies[0];
  const ev = useAb(b, me, 'hf_hyakka');
  const e = b.enemies[0];
  assert.equal(ev.results.length, 7, '数の ポップ（results）は 1回ずつ の まま');
  const hits = ev.results.filter((r) => r.dmg > 0).length;
  const line = ev.lines.find((l) => l.includes('回当たって'));
  assert.ok(line, ev.lines.join(' / '));
  assert.equal(line, hits === 7 ? `${e.name}に7回当たって、合計${sumOn(ev, e.id)}のダメージ！` : `${e.name}に7回中${hits}回当たって、合計${sumOn(ev, e.id)}のダメージ！`);
  assert.ok(!ev.lines.some((l) => /^ゴルドーンに\d+のダメージ！$/.test(l)), '1回ずつの 行は 出ない');
  assert.ok(ev.lines.length <= 4, ev.lines.join(' / '));
  assert.ok(!('hitMarks' in ev) && !('hitLead' in ev), 'しるしは 画面へ 送らない');
  textOk(line, 'まとめの 行');
});

test('R134: 外れた 回が ある 時は「3回中2回」・ぜんぶ 外れたら「3回とも」・会心が 何回も 出たら「会心の一撃が2回！」', () => {
  assert.equal(hitSummary({ name: 'スライム', side: 'enemy', n: 3, hit: 3, sum: 90 }), 'スライムに3回当たって、合計90のダメージ！');
  assert.equal(hitSummary({ name: 'スライム', side: 'enemy', n: 3, hit: 2, sum: 60 }), 'スライムに3回中2回当たって、合計60のダメージ！');
  assert.equal(hitSummary({ name: 'スライム', side: 'enemy', n: 3, hit: 0, sum: 0 }), 'ミス！スライムは3回とも素早く身をかわした！');
  assert.equal(hitSummary({ name: 'ユウ', side: 'ally', n: 3, hit: 3, sum: 45 }), 'ユウは3回攻撃を受けて、合計45のダメージ！');
  assert.equal(hitSummary({ name: 'ユウ', side: 'ally', n: 3, hit: 1, sum: 7 }), 'ユウは3回中1回攻撃を受けて、合計7のダメージ！');
  assert.equal(hitSummary({ name: 'ユウ', side: 'ally', n: 2, hit: 0, sum: 0 }), 'ユウは2回ともひらりと身をかわした！');
  for (const s of [hitSummary({ name: 'ユウ', side: 'ally', n: 2, hit: 2, sum: 0 }), hitSummary({ name: 'スライム', side: 'enemy', n: 2, hit: 2, sum: 0 })]) textOk(s, 'ダメージ 0');
  // しるしを 手で つけて まとめる（会心 2回・弱点の 文は 1回・倒した 文は 合計の あと）
  const ev = { lines: ['ユウの連続斬り！'] };
  const hit = (crit, dmg, post = []) => {
    const from = ev.lines.length;
    if (crit) ev.lines.push('会心の一撃！');
    const main = ev.lines.length;
    ev.lines.push(`スライムに${dmg}のダメージ！`, ...post);
    hitMark(ev, { from, main, to: ev.lines.length, id: 'e1', name: 'スライム', side: 'enemy', dmg });
  };
  hit(true, 30, ['弱点をついた！']);
  hit(true, 31, ['弱点をついた！']);
  const from = ev.lines.length;
  ev.lines.push('ミス！スライムは素早く身をかわした！');
  hitMark(ev, { from, main: from, to: from + 1, id: 'e1', name: 'スライム', side: 'enemy', miss: true });
  hit(false, 12, ['スライムを倒した！']);
  assert.equal(mergeHits(ev), true);
  assert.deepEqual(ev.lines, ['ユウの連続斬り！', '会心の一撃が2回！', 'スライムに4回中3回当たって、合計73のダメージ！', '弱点をついた！', 'スライムを倒した！']);
});

test('R134: ランダムに 何体にも 当たる 技・全体に 何回も 当たる 技は 1体ずつ 合計（1回 だけの 敵は 今までの 行）', () => {
  // 手で しるし（A・B・A の じゅん。B は 1回）
  const ev = { lines: ['ケンは手裏剣を投げた！'] };
  const one = (id, name, dmg) => { const i = ev.lines.length; ev.lines.push(`${name}に${dmg}のダメージ！`); hitMark(ev, { from: i, main: i, to: i + 1, id, name, side: 'enemy', dmg }); };
  one('e1', 'ぷるりんA', 20); one('e2', 'ぷるりんB', 21); one('e1', 'ぷるりんA', 22);
  mergeHits(ev);
  assert.deepEqual(ev.lines, ['ケンは手裏剣を投げた！', 'ぷるりんAに2回当たって、合計42のダメージ！', 'ぷるりんBに21のダメージ！']);
  // ほんとうの 戦い: 手裏剣（ランダム 3回）で 1体だけの 時
  const b = setup({ jobs: ['ninja'] });
  const ev2 = useAb(b, b.allies[0], 'nj_shuriken');
  const n = ev2.results.filter((r) => r.id === b.enemies[0].id).length;
  assert.equal(n, 3);
  assert.ok(ev2.lines.some((l) => l.startsWith('ゴルドーンに3回')), ev2.lines.join(' / '));
});

test('R134: 敵が 使う 何回も 当たる 技も 同じ（味方は「3回攻撃を受けて」）', () => {
  const b = setup({ jobs: ['warrior'] });
  const e = b.enemies[0];
  const ev = useAb(b, e, 'm_ar8_fist', b.allies[0].id);
  const me = b.allies[0];
  assert.equal(ev.results.filter((r) => r.id === me.id).length, 3);
  const line = ev.lines.find((l) => l.startsWith(`${me.name}は3回`));
  assert.ok(line, ev.lines.join(' / '));
  assert.match(line, /攻撃を受けて、合計\d+のダメージ！|ひらりと身をかわした！/);
  if (sumOn(ev, me.id) > 0) assert.ok(line.includes(`合計${sumOn(ev, me.id)}の`));
});

test('R134: れんけい！の 行が 前に 入っても まとまる・行が 入れかわった 時は まとめない（こわさない）', () => {
  const b = setup({ jobs: ['ninja', 'ninja'] });
  useAb(b, b.allies[0], 'nj_shuriken');
  const ev = useAb(b, b.allies[1], 'nj_shuriken');
  assert.ok(ev.lines.some((l) => /^れんけい\d！$/.test(l)), ev.lines.join(' / '));
  assert.ok(ev.lines.some((l) => l.startsWith('ゴルドーンに3回')), ev.lines.join(' / '));
  // shiftHits: 行を 入れた 所より 後ろの しるしだけ ずれる
  const x = { lines: ['a', 'X1', 'X2'], hitMarks: [{ from: 1, main: 1, to: 2, text: 'X1' }, { from: 2, main: 2, to: 3, text: 'X2' }] };
  x.lines.splice(1, 0, 'れんけい2！');
  shiftHits(x, 1, 1);
  assert.deepEqual(x.hitMarks.map((m) => [m.from, m.main, m.to]), [[2, 2, 3], [3, 3, 4]]);
  // しるしと 行が 合わない
  const bad = { lines: ['a', 'スライムに1のダメージ！', 'スライムに2のダメージ！'] };
  hitMark(bad, { from: 1, main: 1, to: 2, id: 'e1', name: 'スライム', side: 'enemy', dmg: 1 });
  hitMark(bad, { from: 2, main: 2, to: 3, id: 'e1', name: 'スライム', side: 'enemy', dmg: 2 });
  bad.lines.unshift('前に 足した 行');
  assert.equal(mergeHits(bad), false);
  assert.equal(bad.lines.length, 4);
  // 追撃！の 行は その 1回の 文（hitLead）
  const ch = { lines: ['ユウの攻撃！', 'スライムに9のダメージ！'] };
  hitMark(ch, { from: 1, main: 1, to: 2, id: 'e1', name: 'スライム', side: 'enemy', dmg: 9 });
  hitLead(ch);
  ch.lines.push('ユウの追撃！');
  const f = takeHitLead(ch);
  ch.lines.push('スライムに5のダメージ！');
  hitMark(ch, { from: f, main: 3, to: 4, id: 'e1', name: 'スライム', side: 'enemy', dmg: 5 });
  mergeHits(ch);
  assert.deepEqual(ch.lines, ['ユウの攻撃！', 'ユウの追撃！', 'スライムに2回当たって、合計14のダメージ！']);
});

test('R134・R138: 行動の 時間（lock）は、数の ポップを ずらして 出しおわって「合計」を 読む まで まつ（行の 数だけ のびない）', () => {
  const b = setup();
  const me = b.allies[0];
  // ならびに じかに 入れる（覚えて いるか などの たしかめは ほかの テスト）
  b.queue.push({ id: me.id, cmd: { type: 'ability', id: 'hf_hyakka', target: b.enemies[0].id }, last: true });
  let ev = null;
  for (let i = 0; i < 400 && !ev; i++) ev = b.tick(50).find((e) => e.t === 'act' && e.id === me.id) || null;
  assert.ok(ev);
  assert.ok(ev.lines.some((l) => l.includes('回当たって')) || ev.hirameki, ev.lines.join(' / '));
  const n = maxHits(ev.results);
  assert.ok(n > 1 && ev.dur >= ((n - 1) * hitPopGap(n) + 760) / b.speed, `dur ${ev.dur}`);
  assert.ok(ev.dur < b.pace(450, 380, ev.results.length + 1, 900));
});

// ───────────── 数の ポップ ─────────────
test('R134: 数の ポップは 同じ 相手の 2回目から ずらして 出し、さいごに「合計」（文の 合計と 同じ 数）', () => {
  const res = [{ id: 'e1', dmg: 10 }, { id: 'e1', miss: true }, { id: 'e1', dmg: 12, crit: true }, { id: 'e2', dmg: 5 }];
  const p = hitPops(res);
  assert.deepEqual(res.map((r) => p.nth.get(r)), [0, 1, 2, 0]);
  assert.deepEqual(p.totals, [{ id: 'e1', n: 3, sum: 22 }]);
  assert.ok(p.multi.has('e1') && !p.multi.has('e2'));
  assert.ok(HIT_POP_GAP >= 150);
  // 同時に 見える 4つ（0.8びょう ÷ 0.2びょう）は ちがう 所
  const pos = [0, 1, 2, 3].map((k) => hitPopOffset(k).join(','));
  assert.equal(new Set(pos).size, 4);
  const allyPos = [0, 1, 2, 3].map((k) => hitPopOffset(k, 'ally').join(','));
  assert.equal(new Set(allyPos).size, 4);
  assert.ok(!pos.includes(totalPopOffset().join(',')));
  // ほんとうの 戦いでも 回数と 合計が 文と 合う
  const b = setup();
  const ev = useAb(b, b.allies[0], 'hf_hyakka');
  const t = hitPops(ev.results).totals[0];
  assert.equal(t.n, 7);
  assert.ok(ev.lines.some((l) => l.includes(`合計${t.sum}の`)), ev.lines.join(' / '));
});

// ───────────── 状態の 札と 文 ─────────────
test('R134: 力ため（気を高める・テンションバーン）は「次の一撃の力が◯倍になる！」・使うと「ためた力を解き放った！」', () => {
  const b = setup({ jobs: ['battlemaster'] });
  const me = b.allies[0];
  const ev = useAb(b, me, 'bm_tension', me.id);
  assert.ok(ev.lines.includes(`${me.name}の次の一撃の力が3倍になる！`), ev.lines.join(' / '));
  assert.equal(pub(me).chargeX, 3);
  const ev2 = useAb(b, me, 'bm_tension', me.id);
  assert.ok(ev2.lines.includes(`${me.name}の力は、もうたまっている！`), ev2.lines.join(' / '));
  // 当たるまで ふつうの 攻撃（外れたら ためは のこる）
  let used = null;
  for (let i = 0; i < 6 && !used; i++) {
    const a = act(b, me, { type: 'attack', target: b.enemies[0].id });
    if (a.lines.includes(`${me.name}は、ためた力を解き放った！`)) used = a;
  }
  assert.ok(used, 'ためた力を 使った 文');
  assert.equal(pub(me).chargeX, 0);
  // 敵の 力ためも 札に（kiMarks の「ため2倍」）
  const e = b.enemies[0];
  e.charge = 2;
  assert.equal(pub(e).chargeX, 2);
  assert.ok(unitMarks(pub(e)).some((m) => m.text === 'ため2倍'));
});

test('R134: 分身の術は「分身」の 札（かわ↑の かわりに）・分身で よけた・切れた 時の 文', () => {
  const b = setup({ jobs: ['ninja'] });
  const me = b.allies[0];
  const ev = useAb(b, me, 'nj_bunshin', me.id);
  assert.ok(ev.lines.includes(`${me.name}は分身で、攻撃をかわしやすくなった！`), ev.lines.join(' / '));
  assert.ok(me.buffs.eva?.bunshin);
  const p = pub(me);
  assert.ok(p.bunshin > 0);
  const marks = unitMarks(p).map((m) => m.text);
  assert.ok(marks.includes(`分身${p.bunshin}`), marks.join(','));
  assert.ok(!marks.some((t) => t.startsWith('かわ')), 'かわ↑ は 出さない');
  const ev2 = useAb(b, me, 'nj_bunshin', me.id);
  assert.ok(ev2.lines.includes(`${me.name}の分身が、さらに増えた！`), ev2.lines.join(' / '));
  // 敵の 攻撃を よけた 時
  const e = b.enemies[0];
  e.atk = 1;
  let dodge = null;
  for (let i = 0; i < 40 && !dodge; i++) {
    const a = act(b, e, { type: 'attack', target: me.id });
    dodge = a.lines.find((l) => l.startsWith('分身だった！'));
  }
  assert.equal(dodge, `分身だった！${me.name}はひらりと身をかわした！`);
  // 切れる（のこりの 行動が 0）
  const held = b.heldEffects(me);
  me.buffs.eva.left = 1;
  const end = { lines: [], upd: [] };
  b.actEnd(me, held, end);
  assert.deepEqual(end.lines, [`${me.name}の分身が消えた！`]);
  assert.equal(pub(me).bunshin, 0, '札も 消える（0 を 送る）');
  // 影分身の術（かわしやすさ ＋ 攻撃力）も 分身
  const b2 = setup({ jobs: ['konoha'] });
  const k = b2.allies[0];
  useAb(b2, k, 'kh_bunshin', k.id);
  assert.ok(k.buffs.eva?.bunshin);
  // ほかの かわしやすく なる 技は 今までどおり
  assert.ok(!/分身/.test(ABILITIES.mikawashi?.name || ''));
});

test('R134: 影分身（日の火影）は 札「分身×4」・使った あとの のこりの 文・気は「気●●○」（前から）', () => {
  const b = setup({ jobs: ['sun_hokage', 'super_hero'] });
  const me = b.allies[0];
  useAb(b, me, 'sk_bunshin', me.id);
  assert.deepEqual(pub(me).clones, { n: 4, left: 3 });
  assert.ok(unitMarks(pub(me)).some((m) => m.text === '分身×4'));
  const ev = useAb(b, me, 'sk_kasha');
  assert.ok(ev.lines.includes('（影分身は、あと2回一緒に戦える）'), ev.lines.join(' / '));
  const e = b.enemies[0];
  assert.ok(ev.lines.some((l) => l.startsWith(`${e.name}に7回`)), '3回 ＋ 分身 4人 ＝ 7回: ' + ev.lines.join(' / '));
  useAb(b, me, 'sk_kasha');
  const last = useAb(b, me, 'sk_kasha');
  assert.ok(last.lines.includes('分身たちは、火の粉になって消えた。'));
  assert.equal(pub(me).clones, null, '札も 消える（null を 送る）');
  const mina = b.allies[1];
  const k1 = useAb(b, mina, 'sh_ki', mina.id);
  assert.ok(k1.lines.includes(`${mina.name}の気が、1だんかいまでたまった！`));
  assert.ok(unitMarks(pub(mina)).some((m) => m.text === '気●○○'));
});

test('R134: 敵の 反撃の構え・前ぶれ（職業クエストの ボス など）・バリア・剣気・二重呪文・先読みの 札', () => {
  const e = { side: 'enemy', alive: true, stance: 'counter', telegraph: true, chant: null };
  assert.deepEqual(stateMarks(e).map((m) => m.text), ['反撃', '前触れ']);
  assert.deepEqual(stateMarks({ ...e, stance: null, chant: 0.3, chantSpell: true }).map((m) => m.text), ['呪文']);
  assert.deepEqual(stateMarks({ ...e, stance: null, chant: 0.3, chantSpell: false }).map((m) => m.text), ['前触れ'], '呪文では ない 技（第135回）');
  assert.deepEqual(stateMarks({ side: 'ally', alive: true, stance: 'counter' }).map((m) => m.text), ['反撃'], '味方の かわしてける・見切りの構え');
  assert.deepEqual(stateMarks({ side: 'ally', alive: true, stance: 'hiryu' }), [], 'ほかの 構えは それぞれの 札');
  assert.deepEqual(stateMarks({ side: 'ally', alive: true, barrierN: 120, kenkiN: 3, twinN: 2 }).map((m) => m.text), ['バリア120', '剣気3', '二重2']);
  assert.deepEqual(stateMarks({ side: 'enemy', alive: true, yomiOn: true }).map((m) => m.text), ['先読み']);
  assert.deepEqual(stateMarks({ side: 'enemy', alive: false, stance: 'counter' }), []);
  // pub は ない 時も 0・null（画面は 前の 中みに かさねる）
  assert.deepEqual(stateR134Pub({ side: 'ally', buffs: {} }), { bunshin: 0, barrierN: 0, kenkiN: 0, twinN: 0, yomiOn: false, clones: null });
  assert.deepEqual(stateR134Pub({ side: 'enemy', buffs: {}, charge: 1 }), { bunshin: 0, barrierN: 0, kenkiN: 0, twinN: 0, yomiOn: false, chargeX: 0 });
  // 職業クエストの ボスの 構え（歌い返しの構え）を 使うと 札
  const b = setup({ jobs: ['warrior'] });
  const boss = b.enemies[0];
  useAb(b, boss, 'mjq_idol_stance', boss.id);
  assert.ok(unitMarks(pub(boss)).some((m) => m.text === '反撃'));
  const b2 = setup({ jobs: ['warrior'] });
  useAb(b2, b2.enemies[0], 'mjq_ball_windup', b2.enemies[0].id);
  assert.ok(unitMarks(pub(b2.enemies[0])).some((m) => m.text === '呪文' || m.text === '前触れ'));
  for (const s of ['分身3', '分身×4', '反撃', '前触れ', '呪文', 'バリア120', '剣気3', '二重2', '先読み']) textOk(s, '札');
});

// ───────────── 卵 ─────────────
test('R134: 卵が かえる 歩数は 2倍（新しく 手に 入れた 卵から）・前から 持って いる 卵は 前の 歩数の まま', () => {
  assert.equal(EGG_STEP_MULT, 2);
  assert.deepEqual(Object.fromEntries(Object.entries(EGG_RARITIES).map(([k, v]) => [k, [v.old, v.steps]])), { n: [500, 1000], r: [1500, 3000], sr: [3000, 6000] });
  const egg = makeEgg(makeRng(1), { theme: 'ice' }, 10, 0);
  assert.equal(egg.need, EGG_RARITIES[egg.rar].steps);
  // 前の 卵（need 500・のこり 100）は その まま
  const c = { eggs: [{ id: 'a', theme: 'ice', rar: 'n', lv: 3, steps: 400, need: 500, at: 0 }, { id: 'b', theme: 'ice', rar: 'r', lv: 3, steps: 10, need: 3000, at: 0 }], eggBox: [{ id: 'c', theme: 'ice', rar: 'sr', lv: 3, steps: 0, need: 12345, at: 0 }] };
  repairEggs(c);
  assert.deepEqual(c.eggs.map((e) => [e.need, e.steps]), [[500, 400], [3000, 10]]);
  assert.equal(c.eggBox[0].need, 6000, 'おかしな 数は 今の 数');
  assert.equal(eggStage(c.eggs[0]), 3, 'ひびの 段も 前の まま');
  assert.equal(eggNeed('n', undefined), 1000);
});

test('R134: 新しい 文は 子どもにも 読める 字（まぜ書き・むずかしすぎる 漢字 なし）', () => {
  for (const s of [
    'ユウの次の一撃の力が3倍になる！', 'ユウの力は、もうたまっている！', 'ユウは、ためた力を解き放った！',
    'ユウは分身で、攻撃をかわしやすくなった！', 'ユウの分身が、さらに増えた！', 'ユウの分身が消えた！', '分身だった！ユウはひらりと身をかわした！',
    'ミス！分身だった！スライムは素早く身をかわした！', '（影分身は、あと2回一緒に戦える）', '会心の一撃が2回！', 'つうこんの一撃が3回！', '魔力が2回暴走した！',
    hitSummary({ name: 'スライム', side: 'enemy', n: 3, hit: 2, sum: 60 }), hitSummary({ name: 'ユウ', side: 'ally', n: 3, hit: 1, sum: 7 }),
    '合計360',
  ]) textOk(s, '文');
});
