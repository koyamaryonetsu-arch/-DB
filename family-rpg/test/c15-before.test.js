// 第5部に まだ 入って いない 人の 画面が 前と 同じ・古い 版の 画面を 第5部の 地図へ 入れない（第154回）
//   node --test test/c15-before.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { MONSTER_FRIENDS, breedCandidates, breedRumors, breedOutcome } from '../public/js/shared/data/companions.js';
import { breedMatrix } from '../public/js/shared/breed-finder.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { itemSources, sourceText, UNSEEN_LAND } from '../public/js/shared/item-sources.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { C15A, C15A_MAP } from '../public/js/shared/maps/c15a-flags.js';
import { PART5_C16A_OPEN } from '../public/js/shared/maps/c16a-flags.js';
import { PART5_C17A_OPEN } from '../public/js/shared/maps/c17a-flags.js';
import { PART6_C18A_OPEN } from '../public/js/shared/maps/c18a-flags.js';
import { PART6_C19A_OPEN } from '../public/js/shared/maps/c19a-flags.js';
import { screenOld, knownChapter, chapterOfId, CHAPTER_START, SCREEN_OLD_TEXT } from '../public/js/shared/screen-maps.js';
import { runScript, runSteps, ScriptRun } from '../public/js/shared/world/scripts.js';
import { player15 } from './c15a-play.js';
import { place, fixedWorld } from './c9a-play.js';
import { step, joinParty } from './qb-helpers.js';

const isNew = (sp) => (MONSTERS[sp].region || 0) >= 8;
const before = { items: [], keyItems: [], flags: {} }, after = { items: [], keyItems: [], flags: { [C15A.start]: true } };
const LATER = [16, 17, 18, 19].filter((n) => knownChapter(MAPS) >= n); // 第1章より 先の 開いて いる 章

test('配合: 第5部の 前は 第5部の 子が 出ない・ほかの 子と ならびは 1つも かわらない。始まった 人は 全部', () => {
  const old = Object.keys(MONSTER_FRIENDS).filter((sp) => MONSTERS[sp] && !isNew(sp)), lv = (species) => ({ species, level: 60, plus: 10 });
  let hid = 0, top = 0;
  for (let i = 0; i < old.length; i++) for (let j = i; j < old.length; j += 3) {
    const A = lv(old[i]), B = lv(old[j]), a = breedCandidates(A, B, MONSTERS, before).list, b = breedCandidates(A, B, MONSTERS, after).list;
    assert.deepEqual(a, b.filter((sp) => !isNew(sp)), `${old[i]}＋${old[j]}`);
    assert.ok(a.length, '候補が なくならない');
    if (a.length !== b.length) hid++;
    if (a[0] !== b[0]) top++;
  }
  assert.ok(hid > 100 && top > 50, `前は かわって いた 組が ある（${hid}・${top}）`);
});

test('配合: 第5部の 魔物を もう 仲間に した 人（手伝いで 会った）は、その 子を 前と 同じに 作れる。さがし表・うわさも 同じ きまり', () => {
  const n = Object.keys(MONSTER_FRIENDS).find((sp) => MONSTERS[sp] && isNew(sp)), A = { species: n, level: 40, plus: 0 };
  assert.ok(breedCandidates(A, { ...A }, MONSTERS, before).list.includes(n));
  assert.ok(breedOutcome(A, { species: 'wolf', level: 40 }, MONSTERS, before).list.length);
  const ps = ['wolf', 'great_dragon', 'golem', 'chibi_dragon', 'lava_lizard', 'fire_hound'].map((species, i) => ({ key: `k${i}`, species, level: 60, plus: 5, where: 'party' }));
  assert.ok(![...breedMatrix(ps, MONSTERS, before).kids.keys()].some(isNew));
  assert.ok([...breedMatrix(ps, MONSTERS, after).kids.keys()].some(isNew));
  const all = Object.fromEntries(Object.keys(MONSTERS).filter((sp) => !isNew(sp)).map((sp) => [sp, { seen: 1, friend: 1 }]));
  assert.deepEqual(breedRumors({ ...before, bestiary: all }, MONSTERS, 9), [], '第5部の 魔物の うわさは 出ない');
});

test('手に入る 所: 第5部の 前は 店・場所の 名前が「まだ見ぬ土地」。始まった 人・ほかの 品は 今まで どおり', () => {
  // 章ごとに: その 章が 始まる 前は、その 章と 先の 章の 名前が 1つも 出ない。始まったら その 章の 名前が 出る。開いて いる 章が 全部 始まった 人は 全部 見える
  const namesOf = (ok) => new Set([...Object.values(MAPS).filter((m) => ok(chapterOfId(m.id))).map((m) => m.name.split('　')[0]), ...Object.entries(SHOPS).filter(([k]) => ok(chapterOfId(k))).map(([, s]) => s.name)]);
  const chapters = [15, ...LATER], starts = chapters.map((ch) => CHAPTER_START[ch]);
  const who = (k) => ({ items: [], keyItems: [], flags: Object.fromEntries(starts.slice(0, k).map((f) => [f, true])) });
  const text = (id, c) => itemSources(id, undefined, c).map((s) => sourceText(s, 99));
  const seenN = [];
  for (let k = 0; k <= chapters.length; k++) {
    const open = namesOf((ch) => ch && ch < 15 + k), names = [...namesOf((ch) => ch >= 15 + k)].filter((x) => !open.has(x)), c = who(k);
    let n = 0;
    for (const id of Object.keys(ITEMS)) {
      const all = text(id, null), a = text(id, c);
      if (k === chapters.length) assert.deepEqual(a, all, id);
      for (const t of a) for (const x of names) assert.ok(!t.includes(x), `${k} ${id}: ${t}`);
      if (!a.some((t) => t.includes(UNSEEN_LAND))) assert.deepEqual(a, all, id); else n++;
      assert.equal(!!a.length, !!all.length);
    }
    seenN.push(n);
  }
  assert.ok(seenN[0] >= 31, `${seenN}品`);
  assert.ok(seenN.every((n, k) => !k || n < seenN[k - 1]) && seenN.at(-1) === 0, `章が 始まる たびに、かくれた 名前が へる ${seenN}`);
});

// 古い 画面（第5部の 前の 版）: hello に maps が ない
const asOld = (l, maps) => { l.bot.s.conn.web = true; if (maps) l.bot.s.conn.maps = maps; };

test('画面の 版: 章の 番号は 地図の id から・番号の ない 画面は 第5部だけ 入れない', () => {
  assert.equal(knownChapter(MAPS), PART6_C19A_OPEN ? 19 : PART6_C18A_OPEN ? 18 : PART5_C17A_OPEN ? 17 : PART5_C16A_OPEN ? 16 : 15); // 開いて いる いちばん 新しい 章
  const s = (maps, web = true) => ({ conn: { web, maps } });
  assert.ok(screenOld(s(0), C15A_MAP.beach) && screenOld(s(undefined), 'c15a_land_event'));
  for (const id of ['overworld', 'c14d_square', 'village', undefined]) assert.ok(!screenOld(s(0), id));
  assert.ok(!screenOld(s(15), C15A_MAP.beach) && !screenOld(s(0, false), C15A_MAP.beach));
  assert.ok(screenOld(s(15), 'c16a_x'), '次の 章でも きく');
});

test('古い 画面: 台本の 移動・地図の 移動・場面の はじまりで 入らない。データは そのまま・ほかの 場所では 遊べる', async () => {
  const world = fixedWorld(15501), A = await player15(world, 'ソラ', 'c14_act4', []), s = A.bot.s;
  const said = []; const send = world.send.bind(world); world.send = (x, m) => { said.push([x?.id, m]); return send(x, m); };
  const at = { map: s.map, x: s.x, y: s.y }, flags = JSON.stringify(s.char.flags);
  asOld(A);
  runSteps(world, s, [['say', null, '船が、東へ、向きを変えた。'], ['fade', 'out'], ['teleport', C15A_MAP.sea, 5, 20, 'right'], ['flag', C15A.start], ['fade', 'in'], ['sync']]);
  await step(world, [A.bot], 10);
  assert.deepEqual({ map: s.map, x: s.x, y: s.y }, at);
  assert.equal(s.busy, null, '動ける');
  assert.ok(!said.some(([, m]) => JSON.stringify(m).includes(C15A_MAP.sea)), '知らない 地図の 名前は 画面へ 送らない');
  assert.ok(!said.some(([, m]) => /向きを変えた|"out"/.test(JSON.stringify(m))), '出発の 文・暗転も 見せない');
  assert.ok(said.some(([, m]) => m.t === 'toast' && m.text.replace('\n', '') === SCREEN_OLD_TEXT));
  assert.equal(runScript(world, s, 'c15a_land_event'), false);
  world.placeSession(s, C15A_MAP.beach, 40, 40, 'up', true);
  assert.equal(s.map, at.map);
  assert.equal(JSON.stringify(s.char.flags), flags);
  // 開き直した（新しい 画面）
  s.conn.maps = 15;
  world.placeSession(s, C15A_MAP.beach, 40, 40, 'up', true);
  assert.equal(s.map, C15A_MAP.beach);
});

test('古い 画面の 家族: 新しい 画面の リーダーは 進める・その 人だけ 前の 場所に のこり、動ける', async () => {
  const world = fixedWorld(15502), A = await player15(world, 'ソラ', 'c14_act4', []), B = await player15(world, 'ハナ', 'c14_act4', []);
  await joinParty(world, A.bot, B.bot);
  await place(B.bot, A.bot.s.map, Math.floor(A.bot.s.x), Math.floor(A.bot.s.y), 'up', { bots: [A.bot] });
  asOld(A, 15); asOld(B);
  const b = B.bot.s, from = b.map;
  assert.equal(b.map, A.bot.s.map);
  new ScriptRun(world, A.bot.s, [A.bot.s, b], [['teleport', C15A_MAP.beach, 40, 40, 'up'], ['say', null, 'ここ'], ['sync']], {}).start();
  await step(world, [A.bot, B.bot], 10);
  assert.equal(A.bot.s.map, C15A_MAP.beach);
  assert.equal(b.map, from);
  assert.ok(!b.busy && !b.runId && b.inWorld);
});

test('古い 画面で、第5部の 地図に いる 人を えらぶ: 入らずに 知らせる。データは そのまま・新しい 画面なら つづきから', async () => {
  const world = fixedWorld(15503), A = await player15(world, 'ソラ', 'c15_act1', []), id = A.bot.s.charId;
  await place(A.bot, C15A_MAP.beach, 40, 40, 'up', { bots: [] });
  world.leaveWorld(A.bot.s);
  const was = JSON.stringify(world.data.characters[id]);
  const open = (hello) => { const got = [], conn = { web: true, send: (m) => got.push(m) }, s = world.connect(conn); world.handle(s, hello, conn); return { got, conn, s }; };
  const msg = (o, m) => world.handle(o.s, m, o.conn);
  const o = open({ t: 'hello', slim: 1 });
  msg(o, { t: 'play', id });
  assert.ok(o.got.some((m) => m.t === 'kicked' && m.text === SCREEN_OLD_TEXT) && !o.got.some((m) => m.t === 'enter'));
  assert.equal(JSON.stringify(world.data.characters[id]), was);
  const n = open({ t: 'hello', slim: 1, maps: 15 });
  msg(n, { t: 'play', id });
  assert.equal(n.got.find((m) => m.t === 'enter')?.map, C15A_MAP.beach);
});
