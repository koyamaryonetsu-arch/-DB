// 第5部: 話しかけた 人 1人に わたす お礼（見た目の 品 26こ・発見帳の ごほうび）は、どこで 切れても ちょうど 1回（data/gift18.js の handMe）
//   前は 品の 後で しるしが ついて いて、もらい始めた その 時に 切れると、もどって 話した 時に もう 1つ もらえた
//   本物の 台本を 流し、切る 所を 1処理ずつ ずらして → もどる → もう一度 話す（通信が 切れた だけ／その場で 抜けた の 両方）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { runScript } from '../public/js/shared/world/scripts.js';
import { C16B_MARK as B } from '../public/js/shared/maps/c16b-names.js';
import { C16C_MARK as C } from '../public/js/shared/maps/c16c-names.js';
import { C16D_MARK as D } from '../public/js/shared/maps/c16d-names.js';
import { C17D_GIFT as G } from '../public/js/shared/maps/c17d-names.js';
import { C15A_BOOK } from '../public/js/shared/maps/c15a-names.js';
import { BOOK2 } from '../public/js/shared/data/story-c16-finds.js';
import { FIND_KEYS, FIND2_KEYS } from '../public/js/shared/land-names.js';
import { person } from './c18a-play.mjs';
import { fixedWorld } from './c9a-play.js';
import { Bot } from './helpers.js';
import { step, quiet, joinParty } from './qb-helpers.js';

// 台本 → [しるし, 品]（船の番 c17d_keeper は、じゅん番に 話す うちの 1つで 出る）
const GIFTS = {
  c16b_x_lamper: [[B.g1, 'c16bf_hanabi']], c16b_x_kid: [[B.g2, 'c16bf_match']], c16b_x_doro: [[B.g3, 'c16bf_koura']],
  c16c_x_wool: [[C.g1, 'c16cf_kasa']], c16c_x_kid: [[C.g2, 'c16cf_sori']], c16c_x_mofu: [[C.g3, 'c16cf_kigurumi']],
  c16d_x_hiemoe: [[D.g1, 'c16df_hiemoe']], c16d_x_drum: [[D.g2, 'c16df_bachi']], c16d_x_mouse: [[D.g3, 'c16df_kinoko']],
  c17d_keeper: [[G.moufu, 'c17df_moufu']], c17d_x_home: [[G.boushi, 'c17df_boushi']], c17d_x_robo: [[G.mobile, 'c17bf_mobile']], c17d_x_tags: [[G.brooch, 'c17df_brooch']],
  c17d_x_tsuma: [[G.hat, 'c17cf_boushi'], [G.kozutsumi, 'c17cf_kigurumi'], [G.bag, 'c17cf_bag']],
  c17a_x_pika: [[G.makura, 'c17af_makura']], c17b_x_kazo: [[G.kubi, 'c17bf_kubi'], [G.nemuri, 'c17bf_boushi']], c17b_x_up: [[G.robo, 'c17af_kigurumi'], [G.kasa, 'c17af_kasa']],
  c15a_orca: [['c15a_gf_board', 'c15af_board']], c15a_koji: [['c15a_gf_bone', 'c15af_bone']], c15a_pool: [['c15a_gf_float', 'c15af_float']], c15a_x_shell2: [['c15a_gf_star', 'c15af_star']], c15a_x_bath: [['c15a_gf_claw', 'c15af_claw']],
};
const have = (c, id) => c.items.find((q) => q.id === id)?.n || 0, setN = (c, id, n) => { c.items = c.items.filter((q) => q.id !== id); if (n) c.items.push({ id, n }); };
const cut = (b) => { b.queue = []; b.world.disconnect(b.s, b.conn); }, back = async (b) => { const n = new Bot(b.world, b.name); await n.login(); n.send({ t: 'play', id: b.s.char.id }); n.s.repelUntil = 1e15; assert.ok(await quiet(b.world, [n])); return n; };
const talk = async (b, id, times = 1) => { for (let i = 0; i < times; i++) { runScript(b.world, b.s, id); assert.ok(await quiet(b.world, [b]), `${id} 終わらない`); } };
const world = async (offline) => { const w = fixedWorld(16795, ...(offline ? [] : [{ offline }])); return person(w, 'ソラ'); };
const TIMES = (id) => (id === 'c17d_keeper' ? 12 : 2), clear = (c, l) => { for (const [f, item] of l) { delete c.flags[f]; setN(c, item, 0); } };

for (const offline of [true, false]) test(`お礼の 品: どこで 切れても、もどって 話すと ちょうど 1つ（${offline ? '切れた 人が のこる' : 'その場で 抜ける'}）`, { timeout: 900000 }, async () => {
  const bad = []; let a = await world(offline), mid = 0;
  for (const [id, l] of Object.entries(GIFTS)) {
    for (let k = 0; k < 40; k++) { // k … 話し始めてから 切れるまでの 処理の 数
      if (id === 'c17d_keeper') { for (let t = 0; t < 2; t++) { clear(a.s.char, l); let n = 0; while (!a.s.char.flags[l[0][0]]) { await talk(a, id); assert.ok(++n < 12); } if (t) { clear(a.s.char, l); await talk(a, id, n - 1); assert.ok(!a.s.char.flags[l[0][0]]); } } } // つぎの 話で 品が 出る 所まで
      clear(a.s.char, l); runScript(a.world, a.s, id); for (let i = 0; i < k; i++) await Promise.resolve();
      const all = l.every(([f]) => a.s.char.flags[f]); if (!all) mid++;
      cut(a); for (let i = 0; i < 3; i++) await step(a.world, []); a = await back(a); await talk(a, id, TIMES(id));
      for (const [f, item] of l) if (have(a.s.char, item) !== 1 || !a.s.char.flags[f]) bad.push(`${id} ${item} ${k}: ${have(a.s.char, item)}`);
      if (all) break; // 全部 もらった 後に 切れる 所まで 見た
      assert.ok(k < 39, `${id} もらえない`);
    }
  }
  assert.deepEqual(bad, []); assert.ok(mid >= 25, `とちゅうで 切った 数 ${mid}`);
});

test('今の セーブ: もう 持って いる・人に あげた 人は そのまま。まだの 人は もらえる。家族から 先に もらって いた 人も、自分の 分を もらえる', async () => {
  const a = await world(true), c = a.s.char;
  for (const [id, l] of Object.entries(GIFTS)) for (const [flag, n, want] of [[true, 1, 1], [true, 2, 2], [true, 0, 0], [false, 0, 1], [false, 1, 2]]) {
    for (const [f, item] of l) { assert.ok(ITEMS[item], item); if (flag) c.flags[f] = true; else delete c.flags[f]; setN(c, item, n); }
    await talk(a, id, TIMES(id)); for (const [f, item] of l) { assert.equal(have(c, item), want, `${id} ${item} しるし${flag} ${n}`); assert.ok(c.flags[f], f); }
  }
});

test('家族 2人: 話した 人だけが もらい、もう 1人も 自分で 話せば 1つ', async () => {
  const w = fixedWorld(16796), a = await person(w, 'ソラ'), b = await person(w, 'ママ'); await joinParty(w, a, b);
  for (const [id, l] of Object.entries(GIFTS)) {
    for (const q of [a, b]) clear(q.s.char, l);
    for (const [q, n] of [[a, [1, 0]], [b, [1, 1]]]) { for (let i = 0; i < TIMES(id); i++) { runScript(w, q.s, id); assert.ok(await quiet(w, [a, b]), id); } for (const [, item] of l) assert.deepEqual([have(a.s.char, item), have(b.s.char, item)], n, `${id} ${item}`); }
  }
});

test('発見帳の ごほうび（第1章・つづき）: どこで 切れても、お金も 品も ちょうど 1回', async () => {
  const bad = []; let a = await world(true), mid = 0; const name = (l) => Object.fromEntries(l.map((k) => [k, { n: 'テスト', by: 'ソラ' }]));
  Object.assign(a.world.data.names ||= {}, name([...FIND_KEYS, ...FIND2_KEYS]));
  const all = [...Object.values(C15A_BOOK), ...Object.values(BOOK2)], ITEM = ['c15af_foot', 'c15af_hood', 'c15af_kigu', 'qv_job_seed'], sum = (c) => [c.gold, ...ITEM.map((i) => have(c, i))];
  const zero = (c) => { for (const f of all) delete c.flags[f]; c.gold = 1000; for (const i of ITEM) setN(c, i, 0); };
  zero(a.s.char); a.choice = 0; await talk(a, 'c15a_chizu', 2); const want = sum(a.s.char); assert.ok(want[0] > 1000 && want.slice(1).every((n) => n >= 1), `${want}`); assert.ok(all.some((f) => a.s.char.flags[f]));
  for (let k = 0; k < 60; k++) {
    zero(a.s.char); a.choice = 0; runScript(a.world, a.s, 'c15a_chizu'); for (let i = 0; i < 40 && !a.queue.length; i++) await Promise.resolve(); assert.ok(a.queue.length); a.flushQueue(); // 「発見帳を見る」を えらぶ
    for (let i = 0; i < k; i++) await Promise.resolve(); const done = all.every((f) => a.s.char.flags[f]); if (!done) mid++;
    cut(a); for (let i = 0; i < 3; i++) await step(a.world, []); a = await back(a); a.choice = 0; await talk(a, 'c15a_chizu', 2);
    if (String(sum(a.s.char)) !== String(want)) bad.push(`${k}: ${sum(a.s.char)}`); if (done) break;
  }
  assert.deepEqual(bad, []); assert.ok(mid >= 5, `とちゅうで 切った 数 ${mid}`);
});

test('品の 後で しるしを つける 渡し方は、のこって いない', () => {
  const d = new URL('../public/js/shared/data/', import.meta.url);
  for (const f of readdirSync(d)) if (/\.js$/.test(f)) assert.ok(!/runSteps\([^;]*\);\s*if \(!run\.aborted\) \w+\.flags\[\w+\] = true/.test(readFileSync(new URL(f, d), 'utf8')), f);
});
