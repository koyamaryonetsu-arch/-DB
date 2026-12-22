// 第135回 F6: 公開の 後の 直し（docs/plan-r135-review.md の「F6 実装メモ」）
//   1. 職業クエスト・手配の ボス: 前ぶれなしで 満タンから 1発で 倒さない・味方の 番が 来る 前に つづけて 動きすぎない
//   2. 2人で 遊んだ 時の ごほうび（ほかの 寄り道と 同じ 形）  4. 大きい 文字の いらい板  6. 合計の 数が 重ならない
//   7. 人形さがしの お手玉  8. 負けた ボスの 絵  9.「作れる魔物から選ぶ」が 6秒で あきらめない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Bot, tickN } from './helpers.js';
import { setup as setup0, CLEAR, place, talkTo, npcAnywhere } from './fq-helpers.js';
import { softHit } from '../public/js/shared/battle.js';
import { foeRest, foeTurn, foeMax, foeActs } from '../public/js/shared/battle-pace.js';
import { feelRun, TOLD } from '../tools/sim-boss-feel.mjs';
import { JQ_SIM_JOB } from '../tools/sim-job-quests.mjs';
import { QV_SIM } from '../tools/sim-quests-v2.mjs';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { MONSTERS_JQ, JQ_SOFT } from '../public/js/shared/data/jq-monsters.js';
import { MONSTERS_QV } from '../public/js/shared/data/qv-monsters.js';
import { JOB_QUESTS, JQ_BY_LINE, jqf } from '../public/js/shared/data/job-quests.js';
import { PER_GUESTS } from '../public/js/shared/data/jq-puzzles.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { clearPop, totalPopOffset } from '../public/js/client/battle-hitpop.js';
import { itemCount } from '../public/js/shared/stats.js';

const src = (f) => readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8');
const OPEN = [...CLEAR, ...new Set(JOB_QUESTS.flatMap((q) => q.open))];
const steps = (msgs) => msgs.filter((m) => m.t === 'script').flatMap((m) => m.steps);

// ───────────── 1. ボス ─────────────
test('前ぶれの ない 1回の 行動は、満タンの 人を 倒さない（何回も 当たる 技は 合計）。前ぶれの ある 大技は そのまま・強くも できる', () => {
  const c = { id: 'e1', side: 'enemy', soft: JQ_SOFT, tellK: 1.5 }, t = { id: 'a1', maxHp: 1000 };
  assert.equal(softHit(c, t, 500, { id: 'e1' }), 500, '6わり までは かわらない');
  assert.equal(softHit(c, t, 1000, { id: 'e1' }), 760);
  assert.equal(softHit(c, t, 5000, { id: 'e1' }), 900);
  const ev = { id: 'e1' };
  let sum = 0;
  for (let i = 0; i < 6; i++) sum += softHit(c, t, 400, ev);
  assert.ok(sum < 1000 && sum > 850, `6回 当たっても 合計 ${sum}`);
  assert.equal(JSON.stringify(ev), '{"id":"e1"}', '画面に 送る 物は ふえない');
  assert.equal(softHit(c, t, 1000, { id: 'e1', big: true }), 1500, '前ぶれの ある 大技');
  assert.equal(softHit({ ...c, tellK: 0 }, t, 1000, { id: 'e1', big: true }), 1000);
  assert.equal(softHit(c, { ...t, defending: true }, 1000, { id: 'e1', big: true }), 900, '身を 守って いれば、大技でも 満タンから 倒れない');
  assert.equal(softHit(c, t, 1200, { id: 'a1' }), 1200, '味方の 行動の 中の やり返し（構えの 前ぶれが ある）');
  assert.equal(softHit({ id: 'e1', side: 'enemy' }, t, 5000, { id: 'e1' }), 5000, 'ほかの 魔物は 今までどおり');
});

test('敵だけが つづけて 動きすぎない: 味方の 番が 来るまで 待つ。これから 番が 来る 人が いない（みんな 選んで いる）時は 待たない', () => {
  const e = { id: 'e1', side: 'enemy', turns: 2, rest: true, alive: true };
  const a = [1, 2].map((i) => ({ id: `a${i}`, side: 'ally', alive: true }));
  const b = { enemies: [e], allies: a };
  assert.equal(foeMax(b), 2);
  // はじめ: さいしょの 味方の 番までは、2回行動の ボスも 1回だけ
  assert.ok(!foeRest(b, e));
  assert.equal(foeActs(b, e), 1);
  foeTurn(b, e);
  assert.ok(foeRest(b, e), 'はじめの 1回の あとは 味方の 番を 待つ');
  assert.equal(foeActs(b, { ...e, rest: false }), 2, 'ほかの ボスは 今までどおり');
  foeTurn(b, a[0]);
  assert.equal(foeActs(b, e), 2);
  assert.ok(!foeRest(b, e));
  foeTurn(b, e);
  assert.ok(foeRest(b, e), '2回 動いた → 待つ');
  a[0].ready = true;
  assert.ok(foeRest(b, e), 'もう 1人の 番が これから 来る');
  a[1].ready = true;
  assert.ok(!foeRest(b, e), 'みんな 選んで いる 間は 止まらない');
  a[1].ready = false; a[1].alive = false;
  assert.ok(!foeRest(b, e));
  a[1].alive = true;
  foeTurn(b, a[1]);
  assert.ok(!foeRest(b, e), '味方の 番が 来た → 動ける');
  assert.ok(!foeRest({ ...b, foeRun: 9 }, { ...e, rest: false }), 'ほかの ボスは 今までどおり');
  assert.equal(foeMax({ enemies: [e, { ...e, turns: 1 }, { ...e, turns: 1 }, { ...e, turns: 1 }], allies: a }), 4);
});

test('職業クエストの 16体・手配の 4体（全部の 段）: 前ぶれなしで 満タンから 1発が ない・つづけて 動く 数（Lv145 の 4人・★の 装備）', () => {
  for (const id of Object.keys(JQ_SIM_JOB)) {
    const lv = Math.max(145, FIXED_ENCOUNTERS[`jq_${id}_boss`].partyLv);
    for (const seed of [11, 7001]) {
      const r = feelRun(id, seed, lv);
      assert.equal(r.fullKo, 0, `${id}: 満タンから 1発`);
      assert.equal(r.big, 0, `${id}: 最大HPの 95% いじょう`);
      assert.ok(r.start <= 1, `${id}: はじめの 味方の 番の 前に ${r.start}回`);
      const many = ['pol', 'jester', 'gamer'].includes(id); // 子分・トランプの兵が いる・みんなを 止める 技
      assert.ok(r.run <= (many ? 6 : id === 'kid' ? 3 : 2), `${id}: ${r.run}回 つづけて 動いた`);
    }
  }
  for (const id of Object.keys(QV_SIM).filter((k) => /^w/.test(k))) assert.equal(feelRun(id, 5, QV_SIM[id].lv).fullKo, 0, id);
});

test('ボスの 表: 前ぶれの ある 技が 名前で わかる・大ゴーレムと がいこつ王は みんなに 当たる 技が ある・手配は どれも 頭打ちが ある', () => {
  assert.ok(TOLD.has('大ぶり') && TOLD.has('王の呪い') && TOLD.has('炎の竜巻'));
  const all = (id) => MONSTERS_JQ[id].actions.map((x) => ABILITIES[x.id] || {});
  assert.ok(all('jq_b_golem').some((a) => a.target === 'enemies'));
  assert.equal(ABILITIES[ABILITIES.mjq_pri_curse_charge.effect.next].name, '王の呪い');
  assert.ok(all('jq_b_bone').some((a) => a.effect?.next === 'mjq_pri_curse'));
  for (const [id, m] of Object.entries(MONSTERS_QV)) assert.ok(m.soft?.top < 1, id);
});

// ───────────── 2. 2人で 遊んだ 時 ─────────────
test('2人で 遊んだ 職業クエスト: 品・種・お金は 2人とも、称号・メダル・「すんだ」は リーダー（ほかの 寄り道と 同じ）。2人目は あとで 自分の 物語でも 遊べて、その 時も もらえる', async () => {
  const { world, bot, c } = await setup0(1396, { flags: OPEN });
  const yui = new Bot(world, 'ユイ');
  await yui.login();
  await yui.createAndPlay('mage');
  await yui.settle();
  const cy = world.data.characters[yui.char.id];
  for (const k of OPEN) cy.flags[k] = true;
  yui.s.repelUntil = 1e15;
  bot.send({ t: 'party', action: 'invite', sid: yui.sid });
  yui.send({ t: 'party', action: 'accept', from: bot.sid });
  const q = JQ_BY_LINE.war;
  const stage = (x) => { for (const k of ['on', 'c1', 'c2', 'c3', 'skill', 'boss']) x.flags[jqf(q, k)] = true; };
  const seed = q.reward.goods[0][0], medals = (x) => Object.keys(x.medalSpots || {}).filter((k) => k.includes(q.id)).length;
  stage(c);
  const h = npcAnywhere(q.npc);
  world.placeSession(yui.s, h.map, h.n.x - 0.5, h.n.y + 2, 'up', true);
  const g0 = cy.gold;
  const pump = setInterval(() => yui.flushQueue(), 1);
  await talkTo(bot, q.npc);
  for (let i = 0; i < 40; i++) { yui.flushQueue(); await tickN(world, 1); }
  clearInterval(pump);
  assert.ok(c.flags[jqf(q, 'done')] && itemCount(c, q.reward.item) === 1);
  assert.deepEqual([itemCount(cy, q.reward.item), itemCount(cy, seed) > 0, cy.gold - g0], [1, true, q.reward.gold]);
  assert.ok(!cy.flags[jqf(q, 'done')] && medals(cy) === 0 && medals(c) === q.reward.medals);
  // あとで 自分の 冒険で
  bot.send({ t: 'party', action: 'leave' });
  yui.send({ t: 'party', action: 'leave' });
  await yui.settle();
  stage(cy);
  await talkTo(yui, q.npc);
  assert.ok(cy.flags[jqf(q, 'done')] && medals(cy) === q.reward.medals, '称号と メダルは 自分の 物語で');
  assert.equal(itemCount(cy, q.reward.item), 2, '品は もう 1つ（今の きまり。ほかの 寄り道も 同じ）');
});

// ───────────── 4. 大きい 文字 ─────────────
test('大きい 文字の いらい板: 「つぎのページへ」「やめる」は いつも 下に 見える', () => {
  assert.match(src('js/client/ui/script.js'), /hasInfo && !info\[i\] && typeof o === 'string' \? \{ label: o, value: i, cls: 'ch-nav' \}/);
  assert.match(src('css/style.css'), /body\.big-text \.choice\.has-info \.menu \.item\.ch-nav \{[^}]*position: sticky; bottom: 0;/);
});

// ───────────── 6. 数の 重なり ─────────────
test('となりの 敵の「合計」と 重ならない だんに 出る・古い 数は くらべない', () => {
  const live = [], got = [];
  const [, oy] = totalPopOffset('enemy');
  // 1回ずつの 数が まだ 見えて いる 所へ、50px ずつ ならんだ 5体の 合計（はば 64）
  for (let i = 0; i < 5; i++) for (const k of [0, 1]) clearPop(live, { id: `e${i}`, x: 40 + i * 50 + (k ? 28 : -28), y: 80 + k * 22, w: 28, h: 22 }, 0, { top: 0, bottom: 200 });
  for (let i = 0; i < 5; i++) {
    const b = { id: `e${i}`, x: 40 + i * 50, y: 90 + oy, w: 64, h: 23 };
    got.push({ ...b, y: b.y + clearPop(live, b, 300, { own: true, top: 0, bottom: 200 }) });
  }
  for (let i = 0; i < 5; i++) for (let j = 0; j < i; j++) assert.ok(Math.abs(got[i].x - got[j].x) >= 64 || Math.abs(got[i].y - got[j].y) >= 23, `${i} と ${j}`);
  for (const g of got) assert.ok(g.y - 11.5 >= 0 && g.y + 11.5 <= 200, '画面の 中');
  assert.equal(clearPop(live, { id: 'e0', x: 40, y: 90 + oy, w: 64, h: 23 }, 5000, { own: true }), 0);
  assert.equal(live.length, 1);
});

// ───────────── 7. 人形さがし ─────────────
test('人形さがしの お手玉: 球が 止まって から みんなが いっせいに 向く・反対を 向くのは 人形だけ・ねて いる 人は「Z」・夜でも 明るい', async () => {
  const { bot, c } = await setup0(1397, { job: 'performer', flags: OPEN });
  c.job = 'performer';
  const q = JQ_BY_LINE.per;
  for (const k of ['on', 'c1', 'c2', 'c3']) c.flags[jqf(q, k)] = true;
  c.flags.jq_per_show = true;
  const st = steps(await talkTo(bot, 'jq_per_stage', [0]));
  const i0 = st.findIndex((s) => s[0] === 'night'), end = st.findIndex((s) => s[0] === 'actor' && /ball/.test(s[2].sprite));
  assert.ok(i0 >= 0 && i0 < end && st[i0][1] === 'day');
  assert.ok(st.some((s) => s[0] === 'actor' && s[2].sprite === 'mon:jq_zzz') && st.some((s) => s[0] === 'remove' && s[1] === 'jq:zz') && MONSTER_ART.jq_zzz);
  const who = Object.fromEntries(PER_GUESTS.map((g) => [`jq:c${g.id}`, g]));
  let dirs = null, t = 0, thrown = -1, rounds = 0;
  for (const s of st) {
    if (s[0] === 'move' && s[1] === 'jq:ba') { dirs = Math.sign(s[2].at(-1)[0] - npcAnywhere('jq_per_stage').n.x) > 0 ? 'right' : 'left'; thrown = t; rounds++; }
    if (s[0] === 'wait') t += s[1];
    if (s[0] === 'face' && /left|right/.test(s[2])) {
      const g = who[s[1]];
      assert.ok(!g.sleepy);
      assert.equal(s[2] === dirs, g.puppet !== 0, `${g.name}: 球は ${dirs}・向きは ${s[2]}`);
      assert.ok(t - thrown >= 800, '球が 着いて から 向く');
    }
  }
  assert.equal(rounds, 3);
});

test('芸の 間は、客席の 関係の ない 人・ついて 来る 仲間・もう 1人の 人を かくす。さいごに かならず もどす', async () => {
  const { Field } = await import('../public/js/client/field.js');
  const { bot, c } = await setup0(1399, { job: 'performer', flags: OPEN });
  c.job = 'performer';
  for (const k of ['on', 'c1', 'c2', 'c3']) c.flags[jqf(JQ_BY_LINE.per, k)] = true;
  for (const [show, picks] of [[false, [0]], [true, [0]], [true, [1]], [true, [2]]]) {
    if (show) c.flags.jq_per_show = true;
    const st = steps(await talkTo(bot, 'jq_per_stage', picks));
    const ops = st.filter((s) => s[0] === 'stage');
    assert.ok(ops.length >= 2 && ops[0].length === 6 && ops.at(-1).length === 1, 'かくす … もどす');
    const on = st.findIndex((s) => s[0] === 'stage');
    assert.ok(on < st.findIndex((s) => s[0] === 'actor') && st.map((s) => s[0]).lastIndexOf('stage') > st.map((s) => s[0]).lastIndexOf('actor'));
    // 画面: お客さんの 席は ぜんぶ 客席の 中・座長と 芸を する 人は 見える
    const f = Object.assign(Object.create(Field.prototype), { stageView: { box: ops[0].slice(1, 5), keep: ops[0][5], by: 's1' } });
    for (const g of PER_GUESTS) { const n = npcAnywhere(`jq_per_g_${g.id}`).n; assert.ok(f.offStage(n.x + 0.5, n.y + 0.5) && n.id.startsWith(ops[0][5])); }
    for (const id of ['jq_per_host', 'jq_per_stage']) { const n = npcAnywhere(id).n; assert.ok(!f.offStage(n.x + 0.5, n.y + 0.5), id); }
    const s = npcAnywhere('jq_per_stage').n;
    assert.ok(!f.offStage(s.x + 0.5, s.y + 1.5, 's1') && f.offStage(s.x + 0.5, s.y + 1.5, 's2') && f.offStage(s.x + 3, s.y - 2, 's2'), '芸を する 人だけ のこす');
    f.stageView = null;
    assert.ok(!f.offStage(s.x, s.y + 4, 's2'));
  }
});

// ───────────── 8. 結末の 絵 ─────────────
test('野球・小学生・料理人の ボスに 勝った 後: 目を 回した ボスが 画面に いる（文だけに しない）・役者は のこらない', async () => {
  for (const [line, sprite] of [['ball', 'monv:jq_b_frog'], ['kid', 'mon:jq_b_monkey'], ['cook', 'monv:jq_b_mole']]) {
    const { bot, c } = await setup0(1398, { flags: OPEN });
    const q = JQ_BY_LINE[line];
    for (const k of ['on', 'c1', 'c2', 'c3', 'skill']) c.flags[jqf(q, k)] = true;
    const st = steps(await talkTo(bot, q.boss.at, [0]));
    assert.ok(c.flags[jqf(q, 'boss')], line);
    const on = new Set();
    let seen = false;
    for (const s of st) {
      if (s[0] === 'actor') on.add(`${s[1]}|${s[2].sprite}`);
      if (s[0] === 'remove') for (const k of on) if (k.startsWith(`${s[1]}|`)) on.delete(k);
      if (s[0] === 'say' && /目を回して|ひっくり返った/.test(s[2])) seen = [...on].some((k) => k.endsWith(`|${sprite}`)) && [...on].some((k) => k.endsWith('|mon:jq_dizzy'));
    }
    assert.ok(seen, `${line}: 文と いっしょに 絵が 出て いる`);
    assert.equal(on.size, 0, `${line}: のこった 役者 ${[...on]}`);
  }
  assert.ok(MONSTER_ART.jq_dizzy);
});

// ───────────── 9. 作れる魔物から選ぶ ─────────────
test('店の 画面の request: 待つ 長さ（ミリ秒）を わたして いる 所は、その 関数が 本当に うけとる（前は 60秒の つもりが 6秒で あきらめて いた）', () => {
  const dir = new URL('../public/js/client/ui/', import.meta.url);
  let used = 0;
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.js'))) {
    const s = readFileSync(new URL(f, dir), 'utf8');
    const def = /function request\(game, msg([^)]*)\) \{/.exec(s);
    if (!def) continue;
    if (/request\(game, \{[^\n]*\}, \d{4,}\)/.test(s)) { used++; assert.match(def[1], /ms = \d+/, f); }
    if (/ms = /.test(def[1])) assert.match(s.slice(def.index, def.index + 900), /\}, ms\);/, f);
  }
  assert.ok(used >= 1);
});
