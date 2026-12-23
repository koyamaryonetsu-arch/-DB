// 第142回 M: 地図の しるし（4色と 形・これから 受けられる「！」・家族が 別の 地図に いる 知らせ）
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS, PLACES } from '../public/js/shared/maps/index.js';
import { questMarks, npcSpots, innerExits, mergeMarks, exitToward } from '../public/js/shared/data/quest-targets.js';
import { questOffers, offerMarks, insideMeet } from '../public/js/shared/data/quest-offers.js';
import { availableSubQuests, subQuestHints } from '../public/js/shared/data/subquest-hints.js';
import { QV_MEET, QV_WANTED, qvFlag } from '../public/js/shared/data/quests-v2.js';
import { visibleMarks } from '../public/js/shared/data/difficulty.js';
import { joinAsks, spreadMarks, MARK_COLORS } from '../public/js/client/render/map-marks.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { Bot } from './helpers.js';

const on = (...l) => Object.fromEntries(l.map((k) => [k, true]));
const ch = (flags = {}, more = {}) => ({ flags, items: [], keyItems: [], quests: {}, kills: {}, ...more });
const env = (c, { night = false, meet = null, inside } = {}) => ({ has: (f) => (f === '@night' ? night : !!c.flags[f]), meet, inside });
const ids = (l) => l.map((o) => o.id);

test('受けられる 物: 物語の すすみ・夜だけ・受けた 物を 守る', () => {
  const c = ch(on('c1_town'));
  assert.deepEqual(ids(questOffers(c, env(c))), ['mike', 'jelly', 'wolf'], '昼は 幽霊の 女の子は 出ない');
  assert.ok(ids(questOffers(c, env(c, { night: true }))).includes('ghost'), '夜だけ 出る');
  c.flags.q_mike_start = true;
  assert.ok(!ids(questOffers(c, env(c))).includes('mike'), '受けた 物は 消える');
  assert.deepEqual(questOffers(ch(), env(ch())), []);
  // 手紙を ひろうと 始まる 物は、人の 所に「！」を 出さない
  const p = ch(on('c2_port'));
  assert.ok(availableSubQuests(p).some((q) => q.id === 'bottle') && !ids(questOffers(p, env(p))).includes('bottle'));
});

test('受けられる 物: 一らんの 人は みんな 地図に いて、お話で 始まる 物・もう 受けられない 物は 出ない', () => {
  const flags = {};
  for (const q of subQuestHints()) for (const f of q.open) flags[f] = true;
  const c = ch(flags);
  const all = ids(questOffers(c, env(c, { night: true })));
  for (const q of subQuestHints()) {
    if (q.auto || q.retired) { assert.ok(!all.includes(q.id), q.id); continue; }
    assert.ok(npcSpots(q.npc).length, `${q.id}: ${q.npc} が 地図に いない`);
  }
});

test('出会いクエスト: 会う 前は 条件が そろった 時だけ 町に、会った あとは その 人の 所に。受けたら 消える', () => {
  for (const q of QV_MEET) {
    const c = ch(on(q.need));
    const ok = { flag: (f) => !!c.flags[f], night: q.night === true, chars: [{ job: q.roots?.[0] }], famN: 5, level: 200, races: new Set([q.race]), has: () => true };
    const no = { ...ok, chars: [{ job: 'none' }], famN: 1, level: 1, races: new Set(), has: () => false };
    const find = (e) => questOffers(c, env(c, e)).find((o) => o.id === q.id);
    const o = find({ meet: ok });
    assert.ok(o && o.map === q.map, `${q.id}: 条件が そろうと 出る`);
    if (!q.wait) {
      assert.ok(!find({ meet: no }) || !(q.roots || q.race || q.fam), `${q.id}: 条件が ない 時は 出ない`);
      assert.ok(!find({ meet: ok, inside: () => true }), `${q.id}: もう 町の 中に いる 時は 出ない`);
      c.flags[qvFlag.met(q.id)] = true;
      assert.equal(find({ meet: no })?.npc, q.npc, `${q.id}: 会った あとは その 人`);
    }
    c.flags[qvFlag.on(q.id)] = true;
    assert.ok(!find({ meet: ok }), `${q.id}: 受けたら 消える`);
  }
  const v = PLACES.village;
  assert.equal(insideMeet({ map: 'overworld', place: 'village' }, 'overworld', v.x + 1, v.y + 1), true);
  assert.equal(insideMeet({ map: 'overworld', place: 'village' }, 'overworld', v.x - 5, v.y + 1), false);
  assert.equal(insideMeet({ map: 'c12c_capital', place: 'c12c_capital' }, 'overworld', 1, 1), false);
});

test('手配書: まだ 受けて いない 物が 板に「！」と 数（1回 倒したら 数えない）', () => {
  const c = ch(on('c5_clear'));
  const at = () => questOffers(c, env(c)).filter((o) => o.id.startsWith('poster:'));
  assert.deepEqual(at().map((o) => [o.map, o.n]), [['overworld', QV_WANTED.filter((w) => w.need === 'c5_clear').length]]);
  c.flags.qw1s = true;
  assert.equal(at().length, 0);
});

test('入り口の「！」: 町・洞窟の 中の 物は 入り口に まとめて 数。別の 地方の 物は 出さない', () => {
  const c = ch(on('c9_act2', 'c9_act3', 'c9_act4', 'c4_clear'));
  const inner = innerExits('overworld');
  assert.ok(inner.has('cave_b1') && inner.has('cave_b2'), '洞窟の 奥も 同じ 入り口');
  assert.deepEqual(inner.get('cave_b2'), inner.get('cave_b1'));
  for (const id of ['sea', 'north', 'south', 'overworld']) assert.ok(!inner.has(id), id);
  assert.ok(innerExits('kumoi').has('hoshiyomi'), '小さい 村の 地図は 町と みる');
  assert.ok(!innerExits('cave_b2').has('overworld') && !innerExits('hoshiyomi').has('kumoi'), '外へは もどらない');
  const offers = questOffers(c, env(c));
  const m = offerMarks(offers, 'overworld');
  assert.ok(m.every((x) => x.kind === 'ask'));
  assert.ok(m.some((x) => !x.via && x.npc) && !m.some((x) => x.label === '風の海'));
  const under = [{ id: 'a', label: 'A', map: 'cave_b1', x: 1, y: 1 }, { id: 'b', label: 'B', map: 'cave_b1', x: 5, y: 5 }];
  const e = offerMarks(under, 'overworld');
  assert.equal(e.length, 1);
  assert.ok(e[0].via && e[0].n === 2 && e[0].label === MAPS.cave_b1.name);
});

test('受けて いる 物: しるしは 1つの クエストに 1つ・メインと 同じ 所でも 青は のこる', () => {
  const c = ch(on('c1_town', 'q_mike_start'), { objective: '' });
  const map = npcSpots('mike')[0].map;
  const l = questMarks(c, map).filter((m) => m.label === '迷子のねこミケ');
  assert.equal(l.length, 1);
  assert.equal(l[0].npc, 'mike');
  const g = mergeMarks([{ x: 1, y: 1, kind: 'main', label: 'm' }, { x: 1, y: 1, kind: 'sub', label: 'a' }, { x: 1, y: 1, kind: 'subReady', label: 'b' }, { x: 1, y: 1, kind: 'ask', label: 'p' }, { x: 1, y: 1, kind: 'ask', label: 'p' }]);
  assert.deepEqual(g.map((m) => [m.kind, m.n || 1]), [['main', 1], ['subReady', 2], ['ask', 2]]);
});

test('設定: たのまれごとの しるしを 出さない 時は「！」も 出さない（自分で えらんだ 人だけ 出す）', () => {
  const l = [{ kind: 'main' }, { kind: 'sub' }, { kind: 'ask' }, { kind: 'ask', pin: true }];
  assert.equal(visibleMarks({}, l).length, 4);
  assert.deepEqual(visibleMarks({ difficulty: { subMarks: false } }, l), [{ kind: 'main' }, { kind: 'ask', pin: true }]);
});

test('画面: 近い「！」は まとめる・重なる しるしは ずらす・色は 4つ', () => {
  const j = joinAsks([{ kind: 'ask', px: 10, py: 10 }, { kind: 'ask', px: 12, py: 10, n: 2 }, { kind: 'main', px: 11, py: 10 }], 6);
  assert.deepEqual(j.map((m) => [m.kind, m.n]), [['ask', 3], ['main', undefined]]);
  const s = spreadMarks([0, 1, 2, 3].map(() => ({ px: 40, py: 40 })), 4, 84, 84);
  assert.deepEqual([s[0].px, s[0].py], [40, 40], '先の 物は 動かない');
  for (let a = 0; a < s.length; a++) for (let b = 0; b < a; b++) assert.ok(Math.hypot(s[a].px - s[b].px, s[a].py - s[b].py) > 7);
  assert.equal(new Set(['main', 'sub', 'subReady', 'ask', 'fam'].map((k) => MARK_COLORS[k])).size, 4);
  const css = fs.readFileSync(new URL('../public/css/style.css', import.meta.url), 'utf8');
  for (const [cls, k] of [['qmain', 'main'], ['sub', 'sub'], ['ready', 'subReady'], ['ask', 'ask'], ['fam', 'fam']]) {
    const line = css.split('\n').find((l) => l.startsWith(`.qdot.${cls} `));
    assert.ok(line.includes(MARK_COLORS[k].replace('#', '%23')), `${cls}: 地図と 同じ 色`);
  }
});

test('家族: 別の 地図へ 行ったら、いっしょの 人にだけ 短い 知らせ（pmap）。そこへの 出口も わかる', async () => {
  const world = new GameWorld({ offline: true, rateLimit: false });
  const bots = [];
  for (const n of ['ソラ', 'ママ', 'ハナ']) { const b = new Bot(world, n); await b.login(); await b.createAndPlay('warrior'); await b.settle(); bots.push(b); }
  const [a, b, h] = bots;
  a.send({ t: 'party', action: 'invite', sid: b.s.id });
  b.send({ t: 'party', action: 'accept' });
  assert.equal(world.parties.get(a.s.partyId).members.length, 2);
  const n = bots.map((x) => x.msgs.length);
  world.placeSession(b.s, 'cave_b2', 6.5, 26.5, 'up', true);
  const got = (x, i) => x.msgs.slice(n[i]).filter((m) => m.t === 'pmap');
  assert.deepEqual(got(a, 0), [{ t: 'pmap', sid: b.s.id, map: 'cave_b2' }]);
  assert.equal(got(b, 1).length + got(h, 2).length, 0);
  assert.deepEqual(exitToward(ch(), 'overworld', 'cave_b2'), innerExits('overworld').get('cave_b1'));
  assert.equal(exitToward(ch(), 'overworld', 'nazo'), null);
});
