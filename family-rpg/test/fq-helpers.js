// お仕事いらい板の たのまれごとの テストの どうぐ（test/family-quests.test.js・test/work-quests.test.js）
// 第1部クリアの キャラを 作る・NPC の となりへ 行って 話す（選たくしを じゅんに えらぶ）・戦いは すぐ 勝たせる
import assert from 'node:assert/strict';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { DAY_MS } from '../public/js/shared/world/clock.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { gainExp, expForLevel, computeStats } from '../public/js/shared/stats.js';
import { Bot, tickN } from './helpers.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { FAMILY_QUESTS, takeFlag, boardList, boardPage } from '../public/js/shared/data/sidequests-family.js';
import { JOB_QUESTS } from '../public/js/shared/data/job-quests.js';

export const CLEAR = ['c5_clear', 'c4_clear', 'c3_clear', 'c2_clear', 'c1_clear', 'c3_onsen'];
// 職業クエスト 2.0: その しるしで いらい板に 出る 職業クエスト（J2 の 6こは その 町に 行ける ころから。c … { flags } か flags か しるしの ならび）
//   J3: いらい板と 同じ ならび（町の ころ〈めやす Lv〉の じゅん・すんだ 物は うしろ）
export const jqOpenList = (c) => {
  const f = Array.isArray(c) ? Object.fromEntries(c.map((k) => [k, true])) : c?.flags || c || {};
  const list = JOB_QUESTS.filter((q) => q.open.every((k) => f[k])).map((q, i) => ({ q, i, d: f[q.done] ? 1 : 0 }));
  return list.sort((a, b) => a.d - b.d || a.q.lv - b.q.lv || a.i - b.i).map((e) => e.q);
};
export const jqOpenCount = (c) => jqOpenList(c).length;

export async function setup(seed = 39, { job = 'warrior', flags = CLEAR } = {}) {
  // 時計は 昼から（おみやげ屋は 夜に にぎわう）
  const t0 = Date.now();
  const world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false, now: () => 50 * DAY_MS + Math.round(0.3 * DAY_MS) + (Date.now() - t0) });
  const bot = new Bot(world, 'ソラ');
  await bot.login();
  await bot.createAndPlay(job);
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  for (const f of flags) c.flags[f] = true;
  gainExp(c, expForLevel(56) - c.exp);
  c.hp = computeStats(c).maxHp;
  c.gold = 1000;
  world.sendSelf(bot.s);
  bot.s.repelUntil = 1e15;
  return { world, bot, c };
}
// 職業クエスト 2.0: 前の お仕事いらい（67こ）は 新しくは 受けられない。前の テストは「いらい板で 受けて いた セーブ」で 始める
//   （たのむ 人に 話すと 今まで どおり 始まる。docs/plan-job-quests-v2.md の J1 実装メモ）
export async function setupLegacy(seed, opts) {
  const r = await setup(seed, opts);
  for (const q of FAMILY_QUESTS) r.c.flags[takeFlag(q)] = true;
  r.world.sendSelf(r.bot.s);
  return r;
}
// 戦いは すぐ 勝つ
export async function play(bot, max = 30000) {
  const world = bot.world;
  for (let i = 0; i < max; i++) {
    for (const c2 of world.battles.values()) {
      if (c2.battle.over || c2.done) continue;
      c2.done = true;
      for (let k = 0; k < 20; k++) {
        const alive = c2.battle.enemies.filter((e) => e.alive);
        if (!alive.length) break;
        for (const e of alive) c2.battle.kill(e);
      }
      c2.battle.checkEnd();
    }
    bot.flushQueue();
    await tickN(world, 1);
    bot.flushQueue();
    if (!bot.s.busy && !bot.queue.length && !bot.inBattle && !world.battles.size) {
      await tickN(world, 2);
      bot.flushQueue();
      if (!bot.s.busy && !bot.queue.length && !world.battles.size) return true;
    }
  }
  return false;
}
export const place = async (bot, map, x, y) => {
  bot.world.placeSession(bot.s, map, x + 0.5, y + 0.5, 'up', true);
  await play(bot);
};
export const npcAnywhere = (id) => {
  for (const m of Object.values(MAPS)) {
    const n = m.npcs.find((x) => x.id === id);
    if (n) return { map: m.id, n };
  }
  return null;
};
// NPC の となりへ 行って 話す。choices … 選たくしが 来るたびに 1つずつ（たりない 時は 0）
//   choices が null … えらび方は 外で（talkPick）
export async function talkTo(bot, id, choices = []) {
  const list = [...(choices || [])];
  const orig = bot.onMsg;
  bot.onMsg = (m) => {
    if (m.t === 'script' && !m.spectator) {
      const last = m.steps[m.steps.length - 1];
      if (last?.[0] === 'choice' && choices) bot.choice = list.length ? list.shift() : 0;
    }
    orig.call(bot, m);
  };
  const { map, n } = npcAnywhere(id);
  const m = MAPS[map];
  const nx = Math.floor(n.x), ny = Math.floor(n.y);
  const has = () => true;
  let spot = null;
  for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [0, 2], [2, 0], [-2, 0], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const x = nx + dx, y = ny + dy;
    if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue;
    if (!isBlocked(m, x, y, has) && !m.warpAt.has(y * m.w + x) && !m.npcs.some((o) => o !== n && o.solid && Math.floor(o.x) === x && Math.floor(o.y) === y)) { spot = [x, y]; break; }
  }
  assert.ok(spot, `${id} の となりに 立てる`);
  await place(bot, map, spot[0], spot[1]);
  const before = bot.msgs.length;
  bot.send({ t: 'interact', kind: 'npc', id });
  await play(bot);
  bot.onMsg = orig;
  bot.choice = 0;
  return bot.msgs.slice(before);
}
// 台本が story.js に まざって いる。後の 章が 前からの 人を 包んだ 時（raw が ある。第6部の より道・一言）は、その 章の 前の 話が 1字も かわらない 事を 見る（章の 後は test/c18b-old-quests.test.js）
export function sameScript(id, old) {
  const f = SCRIPTS[id];
  if (f === old) return;
  assert.ok(f?.raw, `${id} の だいほん`);
  const text = (l) => JSON.stringify(l, (k, v) => (typeof v === 'function' ? String(v) : v));
  for (const on of [[], CLEAR, null]) { // 何も ない・第1部クリア・前の しるしが 全部（第6部は まだ）
    const x = { c: { flags: {}, job: 'warrior' }, here: null, name: 'ソラ', night: false, flag: (k) => (on ? on.includes(k) : !/^c18/.test(k)), has: () => false, count: () => 0, quest: () => null, partyChars: () => [] };
    assert.equal(text(f(x)), text(old(x)), `${id} の 話`);
  }
}
// 話の 中の ことば
export const said = (msgs, re) => msgs.some((m) => m.t === 'script' && m.steps.some((st) => (st[0] === 'say' || st[0] === 'choice') && re.test(String(st[0] === 'say' ? st[2] : st[1]))));
export const spoke = (msgs, who) => msgs.some((m) => m.t === 'script' && m.steps.some((st) => st[0] === 'say' && st[1] === who));
export const battled = (msgs, id) => msgs.some((m) => m.t === 'battleStart' || (m.t === 'script' && m.steps.some((st) => st[0] === 'battle' && st[1] === id)));

// 職業クエスト 2.0: 前の お仕事いらい（list … その 回の 物）は、いらい板に 受けて いる とちゅうの 物だけ のこる。
//   張り紙の 中み（boardPage）は 今まで どおり。とちゅうの 物を 板で 読むと「続きは たのむ 人へ」（やめる ボタンは 出ない）
export async function checkRetiredBoard(list, seed) {
  const flags = [...new Set([...CLEAR, ...list.flatMap((q) => q.open || [])])];
  const x = { flag: (k) => flags.includes(k) };
  assert.deepEqual(boardList(x).map((q) => q.id), jqOpenList(flags).map((q) => q.id), '受けて いない 前の お仕事いらいは 板に ない');
  for (const qd of list) {
    const text = boardPage(x, qd).map((st) => st[2]).join('\n');
    assert.ok(text.includes(qd.paper) && text.includes(qd.who), qd.id);
  }
  const qd = list[list.length - 1];
  const { bot, c } = await setup(seed, { flags });
  c.flags[qd.start] = true;
  const all = boardList({ flag: (k) => !!c.flags[k] });
  assert.ok(all.includes(qd), '受けて いる とちゅうの 物は 板に のこる');
  // その はり紙の ページまで「つぎのページへ」→ その はり紙 → もどる → やめる（J2: 職業クエストが ふえても ページを 数えて 進む）
  const at = all.indexOf(qd), page = Math.floor(at / 6), onPage = all.slice(page * 6, page * 6 + 6).length;
  const hasNext = (page + 1) * 6 < all.length;
  const msgs = await talkTo(bot, 'fq_board', [...Array(page).fill(6), at % 6, 0, onPage + (hasNext ? 1 : 0) + (page > 0 ? 1 : 0)]);
  const menus = msgs.filter((m) => m.t === 'script' && m.steps.at(-1)?.[0] === 'choice').map((m) => m.steps.at(-1));
  assert.ok(page > 0 && menus[page][2].includes(`${qd.name}（受けている）`) && menus[page][2].includes('前のページへ') && menus[page][2].at(-1) === 'やめる');
  assert.match(menus[page + 1][1], /途中まで進んでいる/);
  assert.ok(c.flags[qd.start] && !bot.s.busy);
}

// 台本が その 場で 作る 選たくし（ならびが かわる・くせを 見る など）を、文を 見て えらぶ。pick(選たくし, 問い, それまでの 文) … 番号（ラベルの 文字でも よい）
export async function talkPick(bot, id, pick, max = 60) {
  const orig = bot.onMsg;
  const texts = [];
  let n = 0;
  bot.onMsg = (m) => {
    if (m.t === 'script' && !m.spectator) {
      for (const st of m.steps) if (st[0] === 'say') texts.push(String(st[2]));
      const last = m.steps[m.steps.length - 1];
      if (last?.[0] === 'choice') {
        assert.ok(++n <= max, '選たくしが 終わらない');
        const labels = last[2].map((o) => (o && typeof o === 'object' ? o.label : o));
        const r = pick(labels, String(last[1]), texts);
        bot.choice = typeof r === 'string' ? labels.findIndex((l) => l.includes(r)) : r;
        assert.ok(bot.choice >= 0 && bot.choice < labels.length, `えらべない: ${r} / ${labels}`);
      }
    }
    orig.call(bot, m);
  };
  const msgs = await talkTo(bot, id, null);
  bot.onMsg = orig;
  bot.choice = 0;
  return msgs;
}
