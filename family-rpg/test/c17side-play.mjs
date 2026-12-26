// 第5部 第3章の より道（第159回）を 幕を 開けた 形で 遊ぶ（node --import ./test/c17b-open-hook.mjs test/c17side-play.mjs。test/c17side.test.js から べつの node で）
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { place, talkTo, fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty, answers } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { C15D_LINE } from '../public/js/shared/maps/c15d-flags.js';
import { C16A_LINE } from '../public/js/shared/maps/c16a-flags.js';
import { C16B_LINE } from '../public/js/shared/maps/c16b-flags.js';
import { C16C_LINE } from '../public/js/shared/maps/c16c-flags.js';
import { C16D_LINE } from '../public/js/shared/maps/c16d-flags.js';
import { C17A_LINE, C17A_MAP } from '../public/js/shared/maps/c17a-flags.js';
import { C17B_LINE, C17B_MAP } from '../public/js/shared/maps/c17b-flags.js';
import { QV_MEET_BY_ID, qvFlag, setQv } from '../public/js/shared/data/quests-v2.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { ROBO29, TUNE_LEN, openTune, packTune, way17, near17 } from '../public/js/shared/c17side.js';
import { ANC30 } from '../public/js/shared/data/quests-c17-scripts.js';
import { SPOT29, SPOT30 } from '../public/js/shared/world/qv-scenes-c17side.js';
import { CHIME17 } from '../public/js/shared/maps/c17side.js';
import { sceneSnap } from '../public/js/shared/world/qv-scenes.js';

const FL1 = [...C15D_LINE, ...C16A_LINE, ...C16B_LINE, ...C16C_LINE, ...C16D_LINE, ...C17A_LINE], FL2 = [...FL1, ...C17B_LINE], { iron: IRON } = C17A_MAP, { cradle: HALL } = C17B_MAP, out = {};
const NAMES = ['ソラ', 'ハナ', 'リク', 'ユイ', 'アオ'];
async function family(seed, n, flags) {
  const world = fixedWorld(seed), bots = []; world.data.names = { ...(world.data.names || {}), keeper: { n: 'もこけ', by: 'ソラ', t: 1, ch: 0 } };
  for (let i = 0; i < n; i++) { const P = await player15(world, NAMES[i], 'c15_act2', flags); P.bot.s.repelUntil = world.now() + 1e9; if (i) joinParty(world, bots[0], P.bot); bots.push(P.bot); }
  return { world, bots, bot: bots[0], c: bots[0].s.char };
}
const st = (E, id) => E.world.qvScenes?.get(`${E.c.id}:${id}`)?.st, others = (E, b) => E.bots.filter((q) => q !== b);
const steps = (b, from = 0) => b.msgs.slice(from).filter((m) => m.t === 'script').flatMap((m) => m.steps);
const until = async (E, ok, max = 900) => { for (let i = 0; i < max; i++) { if (ok()) return; await step(E.world, E.bots); } assert.fail('待っても 来ない'); };
async function accept(E, id) {
  const q = QV_MEET_BY_ID[id], n = MAPS[q.map].npcById[q.npc]; assert.ok(n?.bang, `${id} が「！」で 待つ`);
  for (const [i, b] of E.bots.entries()) await place(b, q.map, Math.floor(n.x) + (i % 3) - 1, Math.floor(n.y) + 1 + Math.floor(i / 3), 'up', { bots: others(E, b) });
  await talkTo(E.bot, q.map, q.npc, 0, { bots: others(E, E.bot) }); assert.ok(E.c.flags[qvFlag.on(id)], id); await step(E.world, E.bots, 5);
}
// 葉の 南に 立って 押す
const ring = async (E, b, i) => { const x = Math.floor(SPOT29[i].x), y = Math.floor(SPOT29[i].y) + 1; if (Math.floor(b.s.x) !== x || Math.floor(b.s.y) !== y) await place(b, IRON, x, y, 'up', { bots: others(E, b) }); b.send({ t: 'interact', kind: 'tile', x, y: y - 1 }); await step(E.world, E.bots, 2); };
const glow = (E, b) => (sceneSnap(E.world, b.s)?.o || []).some((o) => /_glow$/.test(o[1]));
const tones = (E, b) => (sceneSnap(E.world, b.s)?.x || []).filter(([, n]) => n.startsWith('tone:')).length;

// ───── a29 風鈴合わせ: 1人（まちがえてから）・2人・5人（1音ずつ） ─────
for (const n of [1, 2, 5]) {
  const E = await family(15900 + n, n, FL1), { bot, c } = E; assert.ok(!MAPS[IRON].npcById.qv_a29_host.show.not); const gold = c.gold; await accept(E, 'a29'); assert.equal(st(E, 'a29').ph, 'demo');
  for (const [i, q] of SPOT29.entries()) assert.ok(!isBlocked(MAPS[IRON], Math.floor(q.x), Math.floor(q.y), () => true) && !isBlocked(MAPS[IRON], Math.floor(q.x), Math.floor(q.y) + 1, () => true), `葉${i} の 所`);
  let miss = 0;
  for (let r = 0; r < 3; r++) {
    await until(E, () => st(E, 'a29').ph === 'play'); assert.equal(st(E, 'a29').r, r);
    if (n === 1) { // 5回 まちがえても 手がかりは 出ない → 頼むと しるし → もう一度 頼むと 葉が 光って、続きから
      const bad = (ROBO29[r][0] + 1) % 5, mark = () => sceneSnap(E.world, bot.s).h.s.split('\n')[0].includes('・'), wrong = async (v, h) => {
        bot.choice = v; const from = bot.msgs.length; await ring(E, bot, bad); await until(E, () => st(E, 'a29').ph === 'play'); await quiet(E.world, E.bots); bot.choice = 0; miss++;
        const q = steps(bot, from).find((o) => o[0] === 'choice'); assert.deepEqual(q[2], ['お手本を、もう一度聞く', '手掛かりを聞く']); assert.equal(st(E, 'a29').j, 0); assert.equal(mark(), h < 1, `しるし ${h}`); assert.equal(glow(E, bot), h > 1, `光 ${h}`);
      };
      for (let i = 0; i < (r ? 1 : 5); i++) await wrong(0, 0); await wrong(1, 1); await wrong(0, 1); await wrong(1, 2);
      await ring(E, bot, ROBO29[r][0]); await ring(E, bot, ROBO29[r][0] === ROBO29[r][1] ? 4 : ROBO29[r][0]); assert.equal(st(E, 'a29').ph, 'play', 'お手本に もどらない'); assert.equal(st(E, 'a29').j, 1, '続きから'); assert.ok(glow(E, bot), '次の 葉が 光る'); miss++;
      for (const i of ROBO29[r].slice(1)) await ring(E, bot, i);
    } else if (n === 2 && r === 0) { // 頼んだ 人の 画面にだけ 出る
      const [a, b] = E.bots, bad = (ROBO29[r][0] + 1) % 5, seen = (q) => !sceneSnap(E.world, q.s).h.s.split('\n')[0].includes('・'); b.choice = 1;
      for (const h of [1, 2]) { await ring(E, b, bad); await until(E, () => st(E, 'a29').ph === 'play'); await quiet(E.world, E.bots); assert.ok(seen(b) && !seen(a), `しるしは 頼んだ 人だけ ${h}`); assert.equal(glow(E, b), h > 1); assert.ok(!glow(E, a)); }
      b.choice = 0; for (const i of ROBO29[r]) await ring(E, a, i);
    } else for (const [j, i] of ROBO29[r].entries()) await ring(E, E.bots[j % n], i);
    assert.ok(c.quests.qa29b & (1 << r), `${r + 1}つめの しるし`);
    if (n === 2 && r === 1) { // とちゅうで 森を はなれる → もどると 続きから
      for (const b of E.bots) await place(b, 'c15a_beach', 40, 46, 'down', { bots: others(E, b) }); await step(E.world, E.bots, 60); assert.ok(!st(E, 'a29')); for (const b of E.bots) await place(b, IRON, 50, 16, 'up', { bots: others(E, b) }); await step(E.world, E.bots, 5); assert.equal(st(E, 'a29').r, 2);
    }
  }
  await until(E, () => st(E, 'a29').ph === 'free'); let mine = [4, 4, 2, 0, 1, 3];
  bot.choice = 0; for (const b of E.bots) b.choice = 0;
  if (n > 1) { // 作り直す → もう一度聞く → 決めた。最後に 鳴らした 人が えらぶ
    const w = E.bots[1]; w.choice = 2; for (const [j, i] of [0, 0, 0, 0, 0, 0].entries()) await ring(E, E.bots[j % 2], i); assert.equal(st(E, 'a29').ph, 'demo', 'できた ふしを 聞く'); await until(E, () => st(E, 'a29').ph === 'free' && !st(E, 'a29').tune.length); await quiet(E.world, E.bots); w.choice = 0;
  }
  if (n === 2) { // えらぶ 人が 切れても、のこった 人に 聞く
    const cut = E.bots[1]; for (const [j, i] of mine.entries()) { if (j === 5) { await place(cut, IRON, Math.floor(SPOT29[i].x), Math.floor(SPOT29[i].y) + 1, 'up', { bots: [bot] }); E.bots = [bot, bot]; } await ring(E, j === 5 ? cut : E.bots[j % 2], i); } await until(E, () => st(E, 'a29').ask?.id === cut.s.id); cut.queue = []; E.world.disconnect(cut.s, cut.conn); E.bots = [bot];
  } else for (const [j, i] of mine.entries()) await ring(E, E.bots[j % n], i);
  for (let i = 0; i < 400 && !c.flags[qvFlag.done('a29')]; i++) { await step(E.world, E.bots, 3); await quiet(E.world, E.bots); }
  assert.ok(c.flags[qvFlag.done('a29')], 'おわる'); assert.ok(c.gold >= gold + 12000); assert.deepEqual(openTune(c.quests.qa29n), mine); assert.ok(!c.quests.qa29b); await step(E.world, E.bots, 80); assert.ok(!st(E, 'a29') && E.bots.every((b) => !b.s.busy));
  // 野営地の 風鈴
  const from = bot.msgs.length; await talkTo(bot, CHIME17.map, 'c17s_chime', 0, { bots: others(E, bot) }); assert.equal(steps(bot, from).filter((q) => q[0] === 'sfx' && /^tone:/.test(q[1])).length, TUNE_LEN, '作った ふしが 鳴る');
  if (n === 1) { // 作り直し: ごほうびは 1回だけ。とちゅうで やめても 前の ふしは のこる
    const g1 = c.gold; await talkTo(bot, IRON, 'qv_a29_host', 1); await step(E.world, E.bots, 5); assert.equal(st(E, 'a29').ph, 'free'); await ring(E, bot, 0); await place(bot, 'c15a_beach', 40, 46); await step(E.world, E.bots, 60); assert.equal(bot.s.qvAgain, null); assert.deepEqual(openTune(c.quests.qa29n), mine);
    await talkTo(bot, IRON, 'qv_a29_host', 1); await step(E.world, E.bots, 5); mine = [1, 1, 1, 2, 2, 4]; for (const i of mine) await ring(E, bot, i); for (let i = 0; i < 400 && packTune(mine) !== c.quests.qa29n; i++) { await step(E.world, E.bots, 3); await quiet(E.world, E.bots); } assert.deepEqual(openTune(c.quests.qa29n), mine); for (let i = 0; i < 40; i++) { await step(E.world, E.bots, 3); await quiet(E.world, E.bots); } assert.equal(c.gold, g1); assert.ok(!st(E, 'a29'));
  }
  out[`a29 ${n}人`] = `${miss}回 まちがえ`;
}
// えらぶ 人が 手を はなす（40びょう）・切れる: のこった 人は お手本から 続けられる。おそい 答えは 何も しない
for (const mode of ['wait', 'cut']) {
  const E = await family(15910, 2, FL1), [a, b] = E.bots; await accept(E, 'a29'); await until(E, () => st(E, 'a29').ph === 'play'); const l = ROBO29[0], x = Math.floor(SPOT29[(l[0] + 1) % 5].x), y = Math.floor(SPOT29[0].y) + 1;
  await place(b, IRON, x, y, 'up', { bots: [a] }); b.queue = []; b.choice = 1; b.send({ t: 'interact', kind: 'tile', x, y: y - 1 }); await step(E.world, [a], 3); assert.equal(st(E, 'a29').ph, 'miss'); await ring({ ...E, bots: [a] }, a, l[0]); assert.equal(st(E, 'a29').ph, 'miss', '選んで いる 間は 鳴らない');
  if (mode === 'cut') { E.world.disconnect(b.s, b.conn); E.bots = [a]; } let i = 0; for (; i < 1200 && st(E, 'a29').ph !== 'play'; i++) await step(E.world, [a]); assert.ok(i < (mode === 'cut' ? 200 : 1000), `${mode} ${i}`);
  await ring({ ...E, bots: [a] }, a, l[0]); assert.equal(st(E, 'a29').j, 1); if (mode === 'wait') { await quiet(E.world, E.bots); assert.equal(st(E, 'a29').ph, 'play'); assert.equal(st(E, 'a29').j, 1, 'おそい 答え'); }
  for (const q of l.slice(1)) await ring(E, a, q); assert.ok(E.c.quests.qa29b & 1, mode); out[`a29 ${mode}`] = i;
}
// ───── a30 ご先祖さがし ─────
const REACH = { l: null }; // 歩いて 行ける 所（1つの かたまり）
{ const m = MAPS[HALL], seen = new Set(), q = [[32, 92]]; while (q.length) { const [x, y] = q.pop(), k = y * m.w + x; if (x < 0 || y < 0 || x >= m.w || y >= m.h || seen.has(k) || isBlocked(m, x, y, () => true)) continue; seen.add(k); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); } REACH.l = seen; }
const beside = (q) => { const m = MAPS[HALL], X = Math.floor(q.x), Y = Math.floor(q.y); return [[X, Y + 1, 'up'], [X - 1, Y, 'right'], [X + 1, Y, 'left'], [X, Y - 1, 'down']].find(([x, y]) => REACH.l.has(y * m.w + x)); };
for (const q of SPOT30) { assert.ok(beside(q), `${q.n}番の となりに 行ける`); assert.equal(near17(q)[0], q.n); }
// 矢印の とおりに 歩くと、入り口から どの 番号の そばまでも 着く（あばらの かべで 止まらない）
for (const q of SPOT30) {
  const m = MAPS[HALL]; let p = { x: 32.5, y: 92.5 }, n = 0; const dist = new Map(), goal = beside(q);
  for (; n < 900 && Math.hypot(p.x - q.x, p.y - q.y) > 2.4; n++) { const t = way17(p, q), D = new Map(), k = (x, y) => y * m.w + x; const T = [Math.floor(t.x), Math.floor(t.y)]; const qd = REACH.l.has(k(...T)) ? [T] : [[-1, 0], [1, 0], [0, 1], [0, -1]].map(([a, b]) => [T[0] + a, T[1] + b]).filter((c) => REACH.l.has(k(...c))); for (const c of qd) D.set(k(...c), 0); for (let i = 0; i < qd.length; i++) { const [x, y] = qd[i]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = k(x + a, y + b); if (!D.has(c) && REACH.l.has(c)) { D.set(c, D.get(k(x, y)) + 1); qd.push([x + a, y + b]); } } } const [x, y] = [Math.floor(p.x), Math.floor(p.y)], o = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter((c) => D.has(k(...c))).sort((a, b) => D.get(k(...a)) - D.get(k(...b)))[0]; p = { x: o[0] + 0.5, y: o[1] + 0.5 }; }
  assert.ok(n < 900, `${q.n}番へ ${n}歩`); void dist; void goal;
}
const guess = async (E, b, i, right) => { const [x, y, d] = beside(SPOT30[i]); await place(b, HALL, x, y, d, { bots: others(E, b) }); await step(E.world, E.bots, 3); const S = st(E, 'a30'), l = S.opts[i]; assert.equal(l.length, 3); b.choice = l.findIndex((o) => (o === ANC30[i].a) === right); b.send({ t: 'interact', kind: 'tile', x: Math.floor(SPOT30[i].x), y: Math.floor(SPOT30[i].y) }); await quiet(E.world, E.bots); b.choice = 0; await step(E.world, E.bots, 6); await quiet(E.world, E.bots); };
for (const n of [1, 2, 5]) {
  const E = await family(15920 + n, n, FL2), { bot, c } = E; const gold = c.gold; await accept(E, 'a30'); assert.ok(sceneSnap(E.world, bot.s).h.s.includes('77番'), JSON.stringify(sceneSnap(E.world, bot.s).h));
  for (let i = 0; i < 5; i++) {
    const b = E.bots[i % n]; if (n === 1) { for (let j = 0; j < 4; j++) await guess(E, b, i, false); assert.equal(st(E, 'a30').miss.has(i), true); assert.ok(sceneSnap(E.world, bot.s).o.some((o) => o[1] === `shade17:${ANC30[i].mon}`), '影'); }
    await guess(E, b, i, true); assert.ok(st(E, 'a30')?.done.has(i) || c.flags[qvFlag.done('a30')], `${i}`);
    if (i === 2) { for (const o of E.bots) await place(o, 'c15a_beach', 40, 46, 'down', { bots: others(E, o) }); await step(E.world, E.bots, 60); assert.ok(!st(E, 'a30')); for (const o of E.bots) await place(o, HALL, 32, 92, 'up', { bots: others(E, o) }); await step(E.world, E.bots, 5); assert.equal(st(E, 'a30').done.size, 3, '当てた 分は のこる'); }
  }
  for (let i = 0; i < 60 && !c.flags[qvFlag.done('a30')]; i++) { await step(E.world, E.bots, 3); await quiet(E.world, E.bots); }
  assert.ok(c.flags[qvFlag.done('a30')]); assert.ok(c.gold >= gold + 12000 && !c.quests.qa30b); await step(E.world, E.bots, 60); assert.ok(!st(E, 'a30') && E.bots.every((b) => !b.s.busy)); out[`a30 ${n}人`] = 'ok';
}
// 手がかりは 頼んだ 時だけ: はじめは 選べない・まちがえても 文に 出ない・頼むと 1つずつ・何度でも・ほかの 人には 出ない
{
  const E = await family(15929, 2, FL2), [a, b] = E.bots; await accept(E, 'a30'); const q = ANC30[0], asks = (w, from) => steps(w, from).filter((o) => o[0] === 'choice'), any = (l) => l.some((o) => q.hint.some((h) => String(o[1]).includes(h)));
  let from = b.msgs.length; await guess(E, b, 0, false); let l = asks(b, from); assert.equal(l.length, 1); assert.ok(!l[0][2].includes('手掛かりを聞く')); from = b.msgs.length; await guess(E, b, 0, false); l = asks(b, from); assert.ok(l[0][2].includes('手掛かりを聞く') && !any(l)); assert.ok(!JSON.stringify(sceneSnap(E.world, b.s)).includes(q.hint[0]));
  let n = 0; const pick = (o) => (n++ < 3 ? o[2].indexOf('手掛かりを聞く') : o[2].findIndex((t) => q.no.includes(t))), plain = b.onMsg; answers(b, [['だれの、ご先祖', pick]]); from = b.msgs.length;
  const [x, y, d] = beside(SPOT30[0]); await place(b, HALL, x, y, d, { bots: [a] }); b.send({ t: 'interact', kind: 'tile', x: Math.floor(SPOT30[0].x), y: Math.floor(SPOT30[0].y) }); await quiet(E.world, E.bots); await step(E.world, E.bots, 6); b.onMsg = plain; b.choice = 0;
  l = asks(b, from); assert.deepEqual(l.map((o) => q.hint.findIndex((h) => o[1].includes(h))), [-1, 0, 1, 0]); assert.ok(!st(E, 'a30').done.has(0) && !st(E, 'a30').busy.size);
  from = a.msgs.length; await guess(E, a, 0, true); assert.ok(!any(asks(a, from)), 'ほかの 人には 出ない'); assert.ok(st(E, 'a30').done.has(0)); out['a30 手がかり'] = l.length;
}
// えらんで いる 人が 切れても、つなぎ直して 続きから・ほかの 人は 同じ ゆりかごを 当てられる
{
  const E = await family(15930, 2, FL2); await accept(E, 'a30'); const [a, b] = E.bots, [x, y, d] = beside(SPOT30[0]); b.choice = null; await place(b, HALL, x, y, d, { bots: [a] }); b.send({ t: 'interact', kind: 'tile', x: Math.floor(SPOT30[0].x), y: Math.floor(SPOT30[0].y) }); await step(E.world, [a], 3); assert.ok(st(E, 'a30').busy.has(0)); b.queue = []; E.world.disconnect(b.s, b.conn); E.bots = [a]; await step(E.world, E.bots, 30); assert.ok(!st(E, 'a30').busy.has(0)); await guess(E, a, 0, true); assert.ok(st(E, 'a30').done.has(0));
  const n = new Bot(E.world, a.name); a.queue = []; E.world.disconnect(a.s, a.conn); await n.login(); n.send({ t: 'play', id: E.c.id }); await step(E.world, [n], 10); assert.ok(n.s.map === HALL && !n.s.busy); assert.equal(E.c.quests.qa30b, 1);
}
// おかしな 数の ふしでも 風鈴は 止まらない
{ const E = await family(15931, 1, [...FL1, qvFlag.done('a29')]); for (const v of [0, -3, 99999, 1.5]) { setQv(E.c, 'qa29n', v); const from = E.bot.msgs.length; await talkTo(E.bot, CHIME17.map, 'c17s_chime', 0); assert.ok(steps(E.bot, from).some((q) => /ちりん/.test(q[2] || '')), `${v}`); } }
console.log('@@' + JSON.stringify(out)); process.exit(0);
