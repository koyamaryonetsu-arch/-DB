// 第6部 第2章 第2幕を 幕を 開けた 形で 通す（node --import ./test/c19b-open-hook.mjs test/c19b-story.mjs one|two|late|cuts|cut）※ ネタバレ注意
//   しくみは c18d-story.mjs と 同じ（NEXT だけ この 幕の 物に かえる）。FROM=印 … その 印から・ONE=1 … 音の 島が 先だけ
import * as D from './c18d-story.mjs';
import * as A19 from './c19a-story.mjs';
import assert from 'node:assert/strict';
import { person } from './c18a-play.mjs';
import { fixedWorld, place } from './c9a-play.js';
import { quiet, joinParty, answers } from './qb-helpers.js';
import { record, resume } from './c17-cuts.mjs';
import { Bot } from './helpers.js';
import { C18C_MAP as W3 } from '../public/js/shared/maps/c18c-flags.js';
import { C19A as C1, C19A_MAP as W1 } from '../public/js/shared/maps/c19a-flags.js';
import { C19A_MARK as K1 } from '../public/js/shared/maps/c19a-names.js';
import { C19B as C, C19B_MAP as W } from '../public/js/shared/maps/c19b-flags.js';
import { C19B_MARK as K } from '../public/js/shared/maps/c19b-names.js';
import { C19B_POS as P } from '../public/js/shared/maps/c19b-rows.js';

const { on, line, talk, NEXT, INNER, whole, saw, steps, print, until } = D;
export const BEFORE = [...A19.UPTO(C1.act1), K1.pt];
export const YES = () => [...A19.YES(), ['行く', 0]];
const wide = (r) => ({ ...r, x: 10, w: 20 }), toSea = async (l, x, y) => { await D.all(l, W1.dock, 13, 13); await until(l[0].world, l, () => !l[0].world.boats19?.size, 3); await on(l, W1.sea, x, y); }, sea = (l) => toSea(l, 48, 24); // 舟は、いったん 下りて 乗り直す（道具で 跳ぶと、もとの 所へ もどされる）
export const OTO = [
  [K.o1, (l) => on(l, W.o1, 22, 38)], [K.o2, (l) => line(l, W.o1, { x: 20, y: 36, w: 6, h: 1 })], [K.o3, (l) => line(l, W.o1, { x: 20, y: 31, w: 6, h: 1 })], [K.o4, (l) => line(l, W.o2, { x: 33, y: 42, w: 6, h: 3 })], [K.yuka, (l) => line(l, W.o2, P[W.o2].yuka)], [C.oto, (l, o) => line(l, W.o3, P[W.o3].bossTrig, o)],
], KEM = [
  [K.k1, (l) => on(l, W.k1, 23, 38)], [K.k2, (l) => line(l, W.k1, wide({ y: 29, h: 1 }))], [K.k4, (l) => line(l, W.k2, { x: 36, y: 20, w: 2, h: 1 })], [C.kemuri, (l, o) => line(l, W.k3, P[W.k3].bossTrig, o)],
];
const HEAD = [[K.asa, (l) => talk(l, W3.town, 'c19b_towa_0')], [C.start, (l) => talk(l, W1.dock, 'c19b_haruka_d')], [K.moya, (l) => toSea(l, 48, 20)]], TAIL = [[C.act2, sea]];
export const order = (first = 'oto') => { NEXT.length = 0; NEXT.push(...HEAD, ...(first === 'oto' ? [...OTO, ...KEM] : [...KEM, ...OTO]), ...TAIL); for (const k of Object.keys(INNER)) delete INNER[k]; Object.assign(INNER, { [C.oto]: [K.o5, C.otoBoss, K.shizuka], [K.k4]: [K.k3], [C.kemuri]: [K.k5, C.kemuriBoss, K.hare], [C.act2]: [K.iki] }); };
order();
export const UPTO = (f) => [...new Set([...BEFORE, ...(f ? NEXT.slice(0, NEXT.findIndex(([k]) => k === f) + 1).flatMap(([k]) => [...(INNER[k] || []), k]) : [])])];
export const TEXT = [
  '……いっぺんに、かわいたねえ。', '見本だよ。', '残りは、固い。', '手は、いそがしい。', 'ゆれるやも、しれません。', 'そのまま、持って帰って来い。', '……今のは、見物だ。', '……どこかの家が、魚を焼いてる。',
  '留守か。', 'お客は、これで、二度目です。', 'いつもの分です。', '……うまいぞ。', '……お代わりは。', '汁が、冷めます。', '夕飯の、後という物を、', '洗い物は、水で、できます。', '……燃えられないの。', '……足りません。わんが。', '少し、しょっぱい。', '……おそまつさま、でした。', '……トウジです。わたしは。',
  '……こいで。', '来たか。', '……上を、見て来い。', 'ねえ。これ、風？', '……お帰りなさいませ。', '……四十一。四つで。', '見せなさい。', '……冷まさない事。',
];
export const PICS = ['shiwa', 'musubu', 'nihon', 'entotsu', 'taku', 'hiotoshi', 'hareru', 'isu', 'ippon', 'chizu', 'yonhon', 'yadorigi', 'soto', 'ho', 'hikie', 'te'].map((k) => `cut_f_${k}`);
export const go = async (l, o) => { for (const b of l) answers(b, YES()); return whole(l, o); };

async function main(mode) {
  if (mode === 'one') {
    for (const first of ['oto', 'kemuri']) {
      order(first); const w = fixedWorld(19701), b = await person(w, 'ソラ', process.env.FROM ? UPTO(process.env.FROM) : BEFORE), r = await go([b]); if (process.env.LOOKS) console.log([...r.looks, ...[...D.LOST].map((q) => `LOST ${q}`)].join('\n'));
      const miss = [...TEXT.filter((t) => !saw(b, t)), ...PICS.filter((k) => !steps(b).some((q) => q[0] === 'pic18' && q[1] === k))]; if (process.env.LOOKS) console.log('無い:', miss); else if (!process.env.FROM) assert.deepEqual(miss, []); assert.equal(b.s.map, W3.town);
      const deep = (l) => (Array.isArray(l) ? [...(l[0] === 'voice18' ? [l] : []), ...l.flatMap(deep)] : []), ji = deep(steps(b)).filter((q) => q[2]?.note); // 1人ずつ 選ぶ 所の 中も if (!process.env.FROM) assert.ok(ji.length >= 1, '石の 音の 字'); assert.deepEqual(ji.filter((q) => q[2].delay), [], '場面の 中の 字に delay は 使わない（client/ui/pic18.js は、台本の 間、遅れて 出る 字を 消す）');
      if (!process.env.LOOKS) { assert.deepEqual(r.looks, []); assert.deepEqual([...D.LOST].filter((q) => !/ c19a_sea | null「|鳴りやまず|「……なあに？?。」|手「/.test(q)), []); } console.log(first, r.sec); if (process.env.ONE) break;
    }
    print({ one: 1 });
  }
  if (mode === 'two') { const w = fixedWorld(19702), a = await person(w, 'ソラ', BEFORE), b = await person(w, 'ママ'); await joinParty(w, a, b); const r = await go([a, b]); for (const q of [a, b]) assert.deepEqual(TEXT.filter((t) => !saw(q, t)), [], q.name); assert.ok(!Object.keys(b.s.char.flags).some((f) => /^c19/.test(f)), '印は リーダーに'); print({ two: r.sec }); }
  if (mode === 'late') { const w = fixedWorld(19703), a = await person(w, 'ソラ', UPTO(K.moya)), l = [a]; for (const n of ['ママ', 'パパ', 'ニコ']) { const b = await person(w, n); await joinParty(w, a, b); l.push(b); } const r = await go(l); assert.ok(r.c.flags[C.act2]); assert.ok(saw(l[3], '……冷まさない事。')); print({ late: 1 }); }
  if (mode === 'cuts') {
    for (const first of ['oto', 'kemuri']) {
      order(first); const w0 = fixedWorld(19750), a = await person(w0, 'ソラ', BEFORE), list = record(a); await go([a]); assert.ok(list.length >= NEXT.length, `${list.length}`); let seed = 19751;
      const make = async (q) => { const w = fixedWorld(seed++), b = await person(w, 'ソラ', q.flags); answers(b, YES()); await place(b, q.map, Math.floor(q.x), Math.floor(q.y)); await quiet(w, [b], 12000); return b; };
      console.log(first, list.length, await resume(list, make, NEXT.map(([f, g]) => [f, (b) => g([b], {})])));
    }
    print({ cuts: 1 });
  }
  if (mode === 'cut') {
    const LIST = [[null, '残りは、固い。'], [K.asa, '行け。'], [C.start, '海だよ、ここ。'], [K.moya, 'まねするな。'], [K.o1, 'c19b_kago_warau'], [K.o3, 'cut_f_zurasu'], [K.o4, 'ノクトの声だ。'], [K.o4, '……なあに。'], [K.o4, 'ハルカ。'], [K.k1, '乗れる。'], [K.k2, 'いつもの分です。'], [K.k2, 'まだ、やった事が、ないんです。'], [K.k4, '燃えてるの？'], [K.k4, '少し、しょっぱい。'], [C.kemuri, '来たか。'], [C.kemuri, 'あれ、何。青いの。'], [C.kemuri, '……四十一。四つで。']];
    for (const who of [0, 1]) for (const [f, txt] of LIST) { if (process.env.CUT_WHO && +process.env.CUT_WHO !== who) continue; if (process.env.CUT_TXT && !txt.includes(process.env.CUT_TXT)) continue;
      if (process.env.V) console.log(who, txt); const at0 = `${who ? '家族' : 'リーダー'} ${txt}`, w = fixedWorld(19716, { offline: false }), a = await person(w, 'ソラ', UPTO(f)), b = await person(w, 'ママ'); await joinParty(w, a, b); const l = [a, b]; for (const q of l) answers(q, YES()); let hit = false; const x = l[who], om = x.onMsg;
      x.onMsg = (m) => { om(m); if (!hit && m.t === 'script' && JSON.stringify(m.steps).includes(txt)) { hit = true; D.cut(x); } };
      for (const [k, g] of NEXT) { if (hit) break; if (a.s.char.flags[k]) continue; try { await g(l, { max: 6000 }); } catch (e) { if (!hit) throw e; } } assert.ok(hit, txt);
      const rest = l[1 - who]; await until(w, [rest], () => !rest.s.busy, 12000); assert.ok(!rest.s.busy, `${at0}: のこった 人は 自由に`); assert.ok(D.stands(rest), `${at0} ${rest.s.map}`); const n = new Bot(w, x.name); await n.login(); n.send({ t: 'play', id: x.s.char.id }); n.s.repelUntil = 1e15; l[who] = n; answers(n, YES()); await quiet(w, l, 12000); for (const q of l) assert.ok(!q.s.busy, `${at0} もどった 後`);
      const r = await go(l, { loose: true }); assert.ok(r.c.flags[C.act2], `${at0}: つづき`); assert.ok(!w.runs.size, at0);
    }
    print({ cut: LIST.length * 2 });
  }
}
if (process.argv[1].endsWith('c19b-story.mjs')) { await main(process.argv[2] || 'one'); process.exit(0); }
