// 第6部 第2章 第1幕を 幕を 開けた 形で 通す（node --import ./test/c19a-open-hook.mjs test/c19a-story.mjs one|two|late|cuts|cut|side|sees）※ ネタバレ注意
//   しくみは c18d-story.mjs と 同じ（NEXT だけ この 幕の 物に かえる）。FROM=印 … その 印から
import * as D from './c18d-story.mjs';
import assert from 'node:assert/strict';
import { person } from './c18a-play.mjs';
import { fixedWorld, place } from './c9a-play.js';
import { quiet, joinParty, answers } from './qb-helpers.js';
import { record, resume } from './c17-cuts.mjs';
import { Bot } from './helpers.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { C18D as C4, C18D_MAP as W4, C18D_LINE } from '../public/js/shared/maps/c18d-flags.js';
import { C18D_MARK as K4 } from '../public/js/shared/maps/c18d-names.js';
import { C18C_MAP as W3 } from '../public/js/shared/maps/c18c-flags.js';
import { C19A as C, C19A_MAP as W } from '../public/js/shared/maps/c19a-flags.js';
import { C19A_MARK as K } from '../public/js/shared/maps/c19a-names.js';
import { C19A_POS as P } from '../public/js/shared/maps/c19a-rows.js';

const { on, line, talk, NEXT, INNER, whole, saw, steps, print, YES: YES4, until } = D, BEFORE = [...D.UPTO(K4.oruka), ...C18D_LINE];
export const YES = () => [...YES4(), ['残す', 0], ['引き受ける', 0], ['手伝う', 0]];
const sea = (l) => on(l, W.sea, P[W.sea].arrive.x, P[W.sea].arrive.y - 2), wide = (r) => ({ ...r, x: 10, w: 30 });
export const TANE = [
  [K.t1, (l) => on(l, W.t1, 22, 38)], [K.t2, (l) => line(l, W.t1, P[W.t1].tsuchi)], [K.t3, (l) => line(l, W.t1, P[W.t1].fuusen)], [K.t5, (l) => line(l, W.t2, wide(l[0].s.char.flags[K.t4] ? P[W.t2].kyou : P[W.t2].hana))],
  [C.tane, (l, o) => line(l, W.t3, P[W.t3].bossTrig, o)],
], AME = [
  [K.a1, (l) => on(l, W.a1, 22, 40)], [K.a2, (l) => line(l, W.a1, { x: 5, y: 7, w: 2, h: 2 })], [K.a4, (l) => line(l, W.a2, P[W.a2].koshi)], [C.ame, (l, o) => line(l, W.a3, P[W.a3].bossTrig, o)],
];
const HEAD = [[K.neta, (l) => talk(l, W4.top, 'c19a_haruka_u')], [C.start, (l) => talk(l, W.dock, 'c19a_haruka_d')], [K.umi, sea]], TAIL = [[C.act1, sea]];
export const order = (first = 'tane') => { NEXT.length = 0; NEXT.push(...HEAD, ...(first === 'tane' ? [...TANE, ...AME] : [...AME, ...TANE]), ...TAIL); for (const k of Object.keys(INNER)) delete INNER[k]; Object.assign(INNER, { [K.t5]: [K.t4], [C.tane]: [K.t6, C.taneBoss, K.tmai], [K.a4]: [K.a3], [C.ame]: [K.a5, C.ameBoss, K.amai], [C.act1]: [K.nami] }); };
order();
export const UPTO = (f) => [...new Set([...BEFORE, ...(f ? NEXT.slice(0, NEXT.findIndex(([k]) => k === f) + 1).flatMap(([k]) => [...(INNER[k] || []), k]) : [])])];
const TEXT = ['それ、前かけです。', '……二百と、ちょっと。', '……乗る前から、しずんでるぞ。', '……行く、だけ言っとく。', '……線、消えないよ。', 'それ、ふまないで。', '今度は、おれが先だ。', '……忘れろ。', '……見れば、分かる。', '今日の分が、まだ。', '……毎日か、これ。', '育ててる。', '無いなら、外に、ある。', '……水を、やってない。', '抜き残し。', '……ほら、今、やんだ。', '下りると、上がれます。', '四十年、同じ味です。', '……起きてたの。', '……こわい人？', '……でかい、ぬれぞうきんだな。', 'おばあちゃんの、息。', '……困りました。', 'だから。', '……まいてないぞ、おれ。', '……来た。', '……三十二。', '上出来です。'];
const PICS = ['nuime', 'te', 'dock', 'umi', 'yottsu', 'chigau', 'kadan', 'ippon', 'hodoku', 'mau', 'hana', 'fude', 'chizu', 'dan', 'hara', 'sora', 'yamu', 'hi', 'nami', 'nami_te', 'soto_hata', 'soto_hamil', 'soto_kare', 'shiwa'].map((k) => `cut_e_${k}`);
const go = async (l, o) => { for (const b of l) answers(b, YES()); return whole(l, o); };

async function main(mode) {
  if (mode === 'one') {
    for (const first of ['tane', 'ame']) {
      order(first); const w = fixedWorld(19601), b = await person(w, 'ソラ', process.env.FROM ? UPTO(process.env.FROM) : BEFORE), r = await go([b]); if (process.env.LOOKS) console.log([...r.looks, ...[...D.LOST].map((q) => `LOST ${q}`)].join('\n'));
      if (!process.env.FROM) { for (const t of TEXT) assert.ok(saw(b, t), t); for (const k of PICS) assert.ok(steps(b).some((q) => q[0] === 'pic18' && q[1] === k), k); } assert.ok(saw(b, '……今のも。')); assert.equal(b.s.map, W3.town);
      if (!process.env.LOOKS) { assert.deepEqual(r.looks, []); assert.deepEqual([...D.LOST].filter((q) => !/ c19a_sea | null「/.test(q)), []); /* 根の 海は、舟の 上（役者は 立たない） */ } console.log(first, r.sec); if (process.env.ONE) break;
    }
    print({ one: 1 });
  }
  if (mode === 'two') { const w = fixedWorld(19602), a = await person(w, 'ソラ', BEFORE), b = await person(w, 'ママ'); await joinParty(w, a, b); const r = await go([a, b]); for (const q of [a, b]) for (const t of TEXT) assert.ok(saw(q, t), `${q.name} ${t}`); assert.ok(!Object.keys(b.s.char.flags).some((f) => /^c19/.test(f)), '印は リーダーに'); print({ two: r.sec }); }
  if (mode === 'late') { const w = fixedWorld(19603), a = await person(w, 'ソラ', UPTO(K.umi)), l = [a]; for (const n of ['ママ', 'パパ', 'ニコ']) { const b = await person(w, n); await joinParty(w, a, b); l.push(b); } const r = await go(l); assert.ok(r.c.flags[C.act1]); assert.ok(saw(l[3], '上出来です。')); print({ late: 1 }); }
  if (mode === 'cuts') {
    for (const first of ['tane', 'ame']) {
      order(first); const w0 = fixedWorld(19650), a = await person(w0, 'ソラ', BEFORE), list = record(a); await go([a]); assert.ok(list.length >= NEXT.length, `${list.length}`); let seed = 19651;
      const make = async (q) => { const w = fixedWorld(seed++), b = await person(w, 'ソラ', q.flags); answers(b, YES()); await place(b, q.map, Math.floor(q.x), Math.floor(q.y)); await quiet(w, [b], 12000); return b; };
      console.log(first, list.length, await resume(list, make, NEXT.map(([f, g]) => [f, (b) => g([b], {})])));
    }
    print({ cuts: 1 });
  }
  if (mode === 'cut') {
    const LIST = [[null, '交代の、お時間で'], [K.neta, '乗らないのか。'], [K.umi, 'どこなら、いい。'], [K.t1, 'はやい！'], [K.t3, 'どれくらい。'], [K.t5, '……ほどくよ。'], [K.t5, 'ふまないで。'], [K.a1, 'こわい？'], [K.a2, '……早い！'], [K.a2, '日って、何。'], [K.a4, 'お願いします。'], [K.a4, '何か、聞こえる。'], [K.a4, '……もう、やみましたよ。'], [C.ame, '……だれか、洗濯物を、'], [C.ame, '……三十二。']];
    for (const who of [0, 1]) for (const [f, txt] of LIST) { if (process.env.CUT_TXT && !txt.includes(process.env.CUT_TXT)) continue;
      const at0 = `${who ? '家族' : 'リーダー'} ${txt}`, w = fixedWorld(19616, { offline: false }), a = await person(w, 'ソラ', UPTO(f)), b = await person(w, 'ママ'); await joinParty(w, a, b); const l = [a, b]; for (const q of l) answers(q, YES()); let hit = false; const x = l[who], om = x.onMsg;
      x.onMsg = (m) => { om(m); if (!hit && m.t === 'script' && JSON.stringify(m.steps).includes(txt)) { hit = true; D.cut(x); } };
      for (const [k, g] of NEXT) { if (hit) break; if (a.s.char.flags[k]) continue; try { await g(l, { max: 6000 }); } catch (e) { if (!hit) throw e; } } assert.ok(hit, txt);
      const rest = l[1 - who]; await until(w, [rest], () => !rest.s.busy, 12000); assert.ok(!rest.s.busy, `${at0}: のこった 人は 自由に`); assert.ok(D.stands(rest), `${at0} ${rest.s.map}`); const n = new Bot(w, x.name); await n.login(); n.send({ t: 'play', id: x.s.char.id }); n.s.repelUntil = 1e15; l[who] = n; answers(n, YES()); await quiet(w, l, 12000); for (const q of l) assert.ok(!q.s.busy, `${at0} もどった 後`);
      const r = await go(l, { loose: true }); assert.ok(r.c.flags[C.act1], `${at0}: つづき`); assert.ok(!w.runs.size, at0);
    }
    print({ cut: LIST.length * 2 });
  }
}
if (process.argv[1].endsWith('c19a-story.mjs')) { await main(process.argv[2] || 'one'); process.exit(0); }
void MAPS; void C4;
