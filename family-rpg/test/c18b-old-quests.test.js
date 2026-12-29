// 第6部 第1章 第2幕: 前からの 人（たのまれごとの 人）が 新しい 一言・より道を もらっても、前からの たのまれごとは 今までどおり（data/story-c18b-side.js の wrap）
//   ・幕の 前: 話は 1字も かわらない ／ 幕の 後: 受ける・進む・渡す・終わる が 全部 できる。受けて いる とちゅうは、手がかりの 話も そのまま
//   ・より道の 話は、1回だけ 先に 出る（その 次に 話すと 前の 続き）／ 手伝いの 家族が 話しても 同じ
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { C8RD_SCRIPTS, LAST9_PLAN } from '../public/js/shared/data/sidequests-c8rd.js';
import { C8RD_OPEN, LAST9, LAST9_KIDS } from '../public/js/shared/maps/c8rd-side.js';
import { WORK_SCRIPTS, BALL_MENU, BALL_PLAY_ANSWER } from '../public/js/shared/data/sidequests-work.js';
import { WQ, BALL_KIDS } from '../public/js/shared/maps/work-quests.js';
import { WORK11_SCRIPTS } from '../public/js/shared/data/sidequests-work11.js';
import { WQ11, WQ11_OPEN } from '../public/js/shared/maps/work-quests11.js';
import { WXQ, WXQ_FOLKS, WXQ_SCRIPTS } from '../public/js/shared/data/weather-quest.js';
import { C18B, PART6_C18B_OPEN } from '../public/js/shared/maps/c18b-flags.js';
import { C18B_MARK as K } from '../public/js/shared/maps/c18b-names.js';
import { C18C, PART6_C18C_OPEN } from '../public/js/shared/maps/c18c-flags.js';
import { C18C_MARK } from '../public/js/shared/maps/c18c-names.js';
import { C18D, PART6_C18D_OPEN } from '../public/js/shared/maps/c18d-flags.js';
import { C18D_MARK } from '../public/js/shared/maps/c18d-names.js';
import { setup, talkTo, said, CLEAR } from './fq-helpers.js';
import { joinParty } from './qb-helpers.js';
import { Bot } from './helpers.js';

const OLD = { fq_galley_v1: WORK11_SCRIPTS, c8rd_last_host: C8RD_SCRIPTS, fq_ball_kid2: WORK_SCRIPTS, wxq_rui: WXQ_SCRIPTS };
const FLAGS = { // その 人の 話が 見る しるし・受けて いる とちゅう
  fq_galley_v1: [[WQ11.galleyStart, WQ11.galleyDone], (f) => f(WQ11.galleyStart) && !f(WQ11.galleyDone)],
  c8rd_last_host: [[C8RD_OPEN, ...Object.values(LAST9).filter((v) => typeof v === 'string'), ...LAST9_KIDS], (f) => f(LAST9.start) && !f(LAST9.done)],
  fq_ball_kid2: [[WQ.ballStart, BALL_KIDS[1], WQ.ballPlan, WQ.ballDone], (f) => f(WQ.ballStart) && !f(WQ.ballDone)],
  wxq_rui: [[WXQ.on, WXQ_FOLKS[2].id], (f) => f(WXQ.on) && !f(WXQ_FOLKS[2].id)],
};
const ACT2 = [...Object.values(C18B), ...Object.values(K)]; // この 幕を 全部 終えた 人
const ACT3 = PART6_C18C_OPEN ? [C18C, C18C_MARK].flatMap((t) => Object.values(t)).filter((k) => typeof k === 'string') : []; // 第3幕も 全部 終えた 人（幕を 開けた 形で 流す 時）
const ACT4 = PART6_C18D_OPEN ? [...ACT3, ...[C18D, C18D_MARK].flatMap((t) => Object.values(t)).filter((k) => typeof k === 'string')] : []; // 第4幕も
const QUEST = { fq_galley_v1: [K.pack, K.l1], c8rd_last_host: [K.pack, K.l2], fq_ball_kid2: [K.o2, K.r2], wxq_rui: [K.o1, K.r1] }; // より道の 印（始まる・終わり）
const ctx = (on) => ({ c: { flags: on, job: 'warrior' }, here: null, name: 'ソラ', night: false, flag: (k) => !!on[k], has: () => false, count: () => 0, quest: () => null, partyChars: () => [{ name: 'ソラ', job: 'warrior' }] });
const text = (l) => JSON.stringify(l, (k, v) => (typeof v === 'function' ? String(v) : v));
const ops = (l) => (l || []).flatMap((s) => [s, ...(s[0] === 'if' ? [...ops(s[2]), ...ops(s[3])] : s[0] === 'choice' ? s[3].flatMap(ops) : [])]);

test('前からの 4人の 話: 幕の 前は 1字も 同じ・受けて いる とちゅうは 幕の 後も 同じ・受ける 所と しるし・品は いつも のこる', () => {
  for (const [id, scripts] of Object.entries(OLD)) {
    const [flags, going] = FLAGS[id];
    for (let i = 0; i < 2 ** flags.length; i++) {
      const on = Object.fromEntries(flags.filter((_, j) => (i >> j) & 1).map((k) => [k, true])), f = (k) => !!on[k], was = scripts[id](ctx(on)), tag = `${id} ${Object.keys(on)}`;
      assert.equal(text(SCRIPTS[id](ctx(on))), text(was), `幕の 前 ${tag}`);
      for (const done of [ACT2, [...ACT2, ...ACT3], [...ACT2, ...ACT3, ...ACT4]]) {
        const all = { ...on, ...Object.fromEntries(done.map((k) => [k, true])) }, now = SCRIPTS[id](ctx(all));
        const jobs = (l) => ops(l).filter((s) => !['say', 'sfx', 'wait'].includes(s[0])).map((s) => text(s.slice(0, 2)));
        assert.deepEqual(jobs(now), jobs(was), `用事は 全部 のこる ${tag}`);
        if (going(f)) assert.ok(text(now).includes(text(was).slice(1, -1)), `手がかりは そのまま ${tag}`);
      }
      if (!PART6_C18B_OPEN) continue;
      // より道の 話が 先に 出る のは 1回だけ（終わりの 印が つく）
      const side = SCRIPTS[id](ctx({ ...on, [QUEST[id][0]]: true }));
      assert.ok(ops(side).some((s) => s[0] === 'flag' && s[1] === QUEST[id][1]), `より道 ${tag}`);
      assert.ok(!ops(side).some((s) => s[0] === 'flag' && flags.includes(s[1])), `前の しるしは さわらない ${tag}`);
    }
  }
});

const late = [...CLEAR, C8RD_OPEN, ...ACT2, ...(ACT4.length ? ACT4 : ACT3)];
const mama = async (world, lead) => { const b = new Bot(world, 'ママ'); await b.login(); await b.createAndPlay('priest'); await b.settle(); b.s.repelUntil = 1e15; joinParty(world, lead, b); return b; };

test('時を越える手紙・野球チーム: 第2幕を 終えた 人が 初めて 受けても、受ける → 進む → 渡す → 終わる。より道の 物を 持って いても、次に 話すと 続き。手伝いの 家族が 話しても リーダーの 物語が 進む', async () => {
  const { world, bot, c } = await setup(18271, { job: 'monk', flags: late }), b = await mama(world, bot), hc = b.s.char;
  // 手紙
  await talkTo(bot, 'c8rd_last_host', [0]); assert.ok(c.flags[LAST9.start], '受ける');
  let m = await talkTo(bot, 'c8rd_last_host'); assert.ok(said(m, /今0人/) && said(m, /しるし：/), 'とちゅうの 手がかり');
  if (PART6_C18B_OPEN) {
    delete c.flags[K.l2]; // より道の 手紙を 持って いる
    m = await talkTo(bot, 'c8rd_last_host'); assert.ok(c.flags[K.l2] && !said(m, /今0人/), 'より道が 先');
    m = await talkTo(bot, 'c8rd_last_host'); assert.ok(said(m, /今0人/), '次は 前の 続き');
  }
  for (const id of ['c8rd_last_k1', 'c8rd_last_k2', 'c8rd_last_k3']) await talkTo(b, id); // 手伝いの 人が 聞く
  assert.ok(LAST9_KIDS.every((k) => c.flags[k]) && !LAST9_KIDS.some((k) => hc.flags[k]), 'リーダーの しるし');
  await talkTo(b, 'c8rd_last_host', [LAST9_PLAN[0].ans]); assert.ok(c.flags[LAST9.pick], '手伝いの 人が 決める');
  m = await talkTo(bot, 'c8rd_last_host'); assert.ok(said(m, /村の南の方/));
  await talkTo(bot, 'c8rd_last_k3', [LAST9_PLAN[1].ans]); assert.ok(c.flags[LAST9.given]);
  const gold = c.gold; await talkTo(bot, 'c8rd_last_host'); assert.ok(c.flags[LAST9.done] && c.gold > gold, '終わり・お礼');
  const after = c.gold; await talkTo(bot, 'c8rd_last_host'); assert.equal(c.gold, after, '1回だけ');
  // 野球
  c.flags[WQ.ballStart] = true; c.job = 'nitoryu';
  for (const [i, id] of ['fq_ball_k1', 'fq_ball_k2', 'fq_ball_k3'].entries()) { await talkTo(i === 1 ? b : bot, id); assert.ok(c.flags[BALL_KIDS[i]], id); }
  if (PART6_C18B_OPEN) { delete c.flags[K.r2]; await talkTo(b, 'fq_ball_k2'); assert.ok(c.flags[K.r2], 'より道は 手伝いの 人でも'); }
  await talkTo(bot, 'fq_ball_cap', BALL_MENU.map((x) => x.ans)); assert.ok(c.flags[WQ.ballPlan]);
  m = await talkTo(bot, 'fq_ball_k2'); assert.ok(said(m, /試合は、タイチに/), 'つぎに する 事');
  await talkTo(bot, 'fq_ball_cap', [BALL_PLAY_ANSWER]); assert.ok(c.flags[WQ.ballDone], '終わり');
});

test('船の コックの 腕だめし: 答えの 手がかり（ここでしか 聞けない）は、より道の 返事を 書いて もらった 後でも 聞ける', async () => {
  const { bot, c } = await setup(18272, { job: 'warrior', flags: [...late, WQ11_OPEN, WQ11.galleyStart] });
  assert.ok(said(await talkTo(bot, 'fq_galley_v1'), /しおと、お日様/));
  c.flags[WQ11.galleyDone] = true;
  const m = await talkTo(bot, 'fq_galley_v1'); if (PART6_C18B_OPEN) assert.ok(said(m, ACT3.length ? /呼びに行く/ : /三十年/), '終わった 後は 新しい 一言');
});
