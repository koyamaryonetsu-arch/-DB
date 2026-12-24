// 第4部 第3章 第3幕の より道 2つ（第147回 A役）: a11「返しに来ました」・a12「ころころ、どんぐり大行進」
//   幕が 閉じて いても、ここでは 旗（PART4_C14C_OPEN）を true に して 読む
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({ load(url, c, next) { const r = next(url, c); return url.endsWith('/maps/c14c-flags.js') ? { ...r, source: String(r.source).replace('PART4_C14C_OPEN = false', 'PART4_C14C_OPEN = true') } : r; } });
const { addPlayer, fixedWorld, talkTo, place, said } = await import('./c9a-play.js');
const { step, quiet, joinParty, pathTo, stride } = await import('./qb-helpers.js');
const { MAPS, condOk, isBlocked } = await import('../public/js/shared/maps/index.js');
const { QV_MEET_BY_ID, qvFlag, meetText } = await import('../public/js/shared/data/quests-v2.js');
const { QV_MEET_C14C, A11, A11_TALK } = await import('../public/js/shared/data/quests-v2-c14c.js');
const { C13D_ACT0, C13D_LINE, C13D_NEED } = await import('../public/js/shared/maps/c13d-flags.js');
const { C13_KINGDOMS } = await import('../public/js/shared/maps/c13-flags.js');
const { C14A_LINE } = await import('../public/js/shared/maps/c14a-flags.js');
const { C14B_LINE } = await import('../public/js/shared/maps/c14b-flags.js');
const { C14C, C14C_HOSHI, PART4_C14C_OPEN } = await import('../public/js/shared/maps/c14c-flags.js');
const { A12 } = await import('../public/js/shared/world/qv-scenes-c14c.js');
const { C9A_SPECIALS } = await import('../public/js/client/render/c9a-npc-art.js');
const PRE = [...C13_KINGDOMS.flatMap((k) => [k.start, k.clear]), ...C13D_NEED, ...C13D_LINE, ...C14A_LINE, ...C14B_LINE, C14C.start];
const NOW = 'c14a_town';

test('a11 返しに来ました: 4人の となりを 歩く（すきな じゅん・2人で 分かれて）・本人は 2人に ならない・せりふの 長さ・ごほうび', async () => {
  assert.ok(PART4_C14C_OPEN && QV_MEET_BY_ID.a11 && QV_MEET_BY_ID.a12);
  for (const T of Object.values(A11_TALK)) for (const [, t] of [...T.door, ...T.meet]) assert.ok(t.split('\n').length <= 2 && t.split('\n').every((l) => [...l].length <= 32), t);
  const world = fixedWorld(14750);
  const A = await addPlayer(world, 'ソラ', C13D_ACT0, PRE), B = await addPlayer(world, 'ハナ', C13D_ACT0, PRE);
  joinParty(world, A.bot, B.bot);
  const c = A.c, o = { bots: [B.bot] };
  await talkTo(A.bot, NOW, 'qv_a11_host', 0, o);
  assert.ok(c.flags[qvFlag.on('a11')] && meetText(QV_MEET_C14C[0], c).includes('0/4'));
  const has = world.hasFlagFn(A.bot.s);
  for (const e of A11) {
    const m = MAPS[e.map];
    assert.equal(m.npcs.filter((n) => n.sprite === e.art && condOk(n.show, has)).length, 1, `${e.short} は 1人`);
    const n = m.npcById[e.id], t = m.npcById[`${e.id}_to`];
    assert.deepEqual([Math.floor(n.x), Math.floor(n.y), Math.floor(t.x), Math.floor(t.y)], [...e.at, ...e.to], `${e.town}: 決めた 所に 立つ`);
    for (let x = e.to[0] + 1; x <= e.at[0]; x++) for (const y of [e.at[1], e.at[1] + 1]) assert.ok(!isBlocked(m, x, y, has), `${e.town} ${x},${y} は 歩ける`);
  }
  await talkTo(A.bot, A11[0].map, A11[0].id, 1, o);
  assert.ok(meetText(QV_MEET_C14C[0], c).includes('0/4'), 'また今度');
  for (const [i, e] of A11.entries()) {
    const [x, y] = i % 2 ? [B, { bots: [A.bot] }] : [A, o];
    await talkTo(x.bot, e.map, e.id, 0, y);
    assert.ok(said(x.bot, `${e.short}のとなりを歩いた！（${i + 1}/4）`), e.short);
    await talkTo(x.bot, e.map, `${e.id}_to`, 0, y);
    assert.ok(said(x.bot, A11_TALK[e.k].after.split('\n')[0]));
  }
  await talkTo(A.bot, NOW, 'qv_a11_host', 0, o);
  assert.ok(c.flags[qvFlag.done('a11')] && !c.flags[qvFlag.on('a11')]);
});

test('a12 どんぐり大行進: 小学生が いないと 始まらない・走って 受け止めて 終わる・いがぐりで 落としても 終わる・絵が ある', async () => {
  for (const s of ['c14cx_don', 'c14cx_bigdon', 'c14cx_iga']) assert.ok(C9A_SPECIALS.includes(s));
  for (const [seed, job] of [[14751, 'schoolkid'], [14752, 'warrior']]) {
    const world = fixedWorld(seed), { bot, c } = await addPlayer(world, 'ツキ', C13D_ACT0, [...PRE, C14C_HOSHI.bread], 'schoolkid');
    await talkTo(bot, 'c13a_town', 'qv_a12_host', 0, {});
    assert.ok(c.flags[qvFlag.on('a12')]);
    await talkTo(bot, 'c13a_town', 'qv_a12_host', 0, {});
    c.job = job; // 始まった あとは だれでも 遊べる
    const g = () => world.qvScenes?.get(`${c.id}:a12`);
    assert.equal(g()?.st.ph, 'go');
    await place(bot, 'c13a_town', 19, 26, 'up', {});
    const t0 = world.now();
    for (let i = 0; i < 4000 && !c.flags[qvFlag.done('a12')]; i++) {
      const st = g()?.st;
      if (st?.ph !== 'go' || bot.s.busy) { await step(world, [bot]); continue; }
      const o = st.l.filter((q) => (q.t !== 'iga' || i % 9 === 0) && q.y < 29).sort((a, b) => Math.hypot(a.x - bot.s.x, a.y - bot.s.y) - Math.hypot(b.x - bot.s.x, b.y - bot.s.y))[0];
      const p = o && pathTo(world, bot.s, Math.floor(o.x), Math.min(29, Math.max(22, Math.floor(o.y + 0.8))));
      if (p?.length) stride(world, bot, p, 5);
      await step(world, [bot]);
    }
    await quiet(world, [bot]);
    const sec = Math.round((world.now() - t0) / 1000);
    assert.ok(c.flags[qvFlag.done('a12')] && sec > 12 && sec < 150, `${job} ${sec}びょう`);
    assert.ok(A12.need > 0);
  }
  // 小学生が いない
  const world = fixedWorld(14753), { bot, c } = await addPlayer(world, 'リク', C13D_ACT0, [...PRE, C14C_HOSHI.bread], 'warrior');
  await talkTo(bot, 'c13a_town', 'qv_a12_host', 0, {}); await talkTo(bot, 'c13a_town', 'qv_a12_host', 0, {});
  assert.ok(said(bot, '小学生の人が、パーティーにいてくれたら') && !world.qvScenes?.get(`${c.id}:a12`)?.st?.need);
});
