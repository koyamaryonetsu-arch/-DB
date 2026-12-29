// 第6部 第1章 第4幕を 幕を 開けた 形で 通す（node --import ./test/c18d-open-hook.mjs test/c18d-story.mjs spots|one|two|late|cuts|cut|stand。test/c18d-story.test.js から べつの node で）※ ネタバレ注意
//   形と 画面の 点検は c18c-story.mjs と 同じ。STOP=印 … その 印まで
import { putBackScripts } from './c18d-real.mjs'; // いちばん 先に
import assert from 'node:assert/strict';
import { person, YES as YES0 } from './c18a-play.mjs';
import { place, stepOn, talkTo, fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty, answers } from './qb-helpers.js';
import { twins, crowd, seats, frame } from './c18b-story.mjs';
import { NEXT as NEXTC, cast, bare } from './c18c-story.mjs';
import { Bot } from './helpers.js';
import { record, resume } from './c17-cuts.mjs';
import { go18, walked18 } from './walk18.mjs';
import { MAPS, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { C18A_LINE } from '../public/js/shared/maps/c18a-flags.js';
import { C18B_LINE } from '../public/js/shared/maps/c18b-flags.js';
import { C18B_MARK as KB } from '../public/js/shared/maps/c18b-names.js';
import { C18C as C3, C18C_LINE, C18C_MAP as W3 } from '../public/js/shared/maps/c18c-flags.js';
import { C18C_MARK as K3 } from '../public/js/shared/maps/c18c-names.js';
import * as NM18 from '../public/js/shared/maps/c18c-names.js';
import { C18D as C, C18D_LINE, C18D_MAP as W, C18D_BATTLE } from '../public/js/shared/maps/c18d-flags.js';
import { C18D_MARK as K } from '../public/js/shared/maps/c18d-names.js';
import { HILL17D } from '../public/js/shared/maps/c17d-names.js';
import { RAFT18D } from '../public/js/shared/maps/c18d-rows.js';
import { TN, ED, FN, TK, UR, DOORS18D, OK } from '../public/js/shared/maps/c18d-spots.js';
import { spr18d } from '../public/js/shared/maps/c18d-looks.js';
import { objective18a } from '../public/js/shared/data/c18a-objective.js';
import { C18D_OBJ } from '../public/js/shared/data/c18d-objective.js';
import { isNightFor } from '../public/js/shared/world/clock.js';
import { span18 } from '../public/js/shared/c18d-rules.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
putBackScripts();

export const FIGHTS = [C18D_BATTLE.karisu, C18D_BATTLE.ikizumari].filter((k) => FIXED_ENCOUNTERS[k]);
export const print = (o) => console.log(JSON.stringify({ ok: true, ...o })), others = (l) => l.slice(1);
export const YES = () => [...YES0, ['ご飯にする', 0], ['ハルカの隣に座る', () => 2], ['ついて行く', 0]];
export const steps = (b, from = 0) => b.msgs.slice(from).filter((m) => m.t === 'script').flatMap((m) => m.steps), saw = (b, txt, from) => steps(b, from).some((q) => ['say', 'voice18'].includes(q[0]) && (String(q[2]).includes(txt) || String(q[1]).includes(txt)));
const obj = (c) => assert.equal(c.objective, objective18a((f) => !!c.flags[f]));
export const until = async (w, bots, ok, max = 9000) => { for (let k = 0; k < max; k++) { if (ok()) return true; await step(w, bots); } return false; };
export const cut = (b) => { b.queue = []; b.world.disconnect(b.s, b.conn); }, back = async (b) => { const n = new Bot(b.world, b.name); await n.login(); n.send({ t: 'play', id: b.s.char.id }); n.s.repelUntil = 1e15; return n; };
const at = (b) => [Math.floor(b.s.x), Math.floor(b.s.y)]; export const stands = (b) => !isBlocked(MAPS[b.s.map], ...at(b), b.world.hasFlagFn(b.s));
export const WALK = { on: false }; // 通しの 時は、出口を ふんで 歩く（walk18.mjs）
export const all = async (l, map, x, y, o = {}) => { if (WALK.on && await go18(l, map, x, y, o)) return; for (const [i, q] of l.entries()) if (i) await place(q, map, x, y, 'up', { bots: l.filter((e) => e !== q), ...o }); await place(l[0], map, x, y, 'up', { bots: others(l), ...o }); };
const done = async (l, what) => assert.ok(await quiet(l[0].world, l, 12000), `${what} 終わらない（${l[0].s.map}）`);
export const on = async (l, map, x, y, o = {}, from = [0, 2]) => { await all(l, map, x + from[0], y + from[1]); if (l[0].s.busy) { await done(l, `${map} ${x},${y}`); return; } await stepOn(l[0], x, y, { bots: others(l), ...o }); await done(l, `${map} ${x},${y}`); };
export const talk = async (l, map, id, o = {}) => { const n = MAPS[map].npcById[id], has = l[0].world.hasFlagFn(l[0].s); assert.ok(n, id); assert.ok(condOk(n.show, has), `${id} が いない`); const side = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([p, r]) => [Math.floor(n.x) + p, Math.floor(n.y) + r]).find(([p, r]) => !isBlocked(MAPS[map], p, r, has)); assert.ok(side, `${id} の となり`); await all(l, map, ...side); if (l[0].s.busy) { await done(l, id); return; } await talkTo(l[0], map, id, 0, { bots: others(l), ...o }); await done(l, id); };
export const line = (l, map, r, o) => { const has = l[0].world.hasFlagFn(l[0].s), free = (x, y) => !isBlocked(MAPS[map], x, y, has); for (let y = r.y + (r.h || 1) - 1; y >= r.y; y--) for (let d = 0; d < (r.w || 1); d++) { const m = Math.floor((r.w || 1) / 2), x = r.x + (m + (d % 2 ? -1 : 1) * Math.ceil(d / 2) + (r.w || 1)) % (r.w || 1); const f = free(x, y) && [[0, 1], [1, 0], [-1, 0], [0, -1]].find(([a, b]) => free(x + a, y + b)); if (f) return on(l, map, x, y, o, f); } assert.fail(`${map} ${JSON.stringify(r)} が ふめない`); };
const road = (l) => on(l, W3.town, TN.road.x, TN.road.y - 1), door = (k) => async (l) => { const f = l[0].s.char.flags; if (f[K[`l${k}`]]) return line(l, W3.town, DOORS18D[k].area); await talk(l, W3.town, `c18d_tomo_${k}`); };
// 今の 印の つぎの 1つを する（どこで 切れても、ここから つづけられる）
export const NEXT = [
  [C.start, (l) => (l[0].s.char.flags[K.bowl] ? road(l) : talk(l, W3.town, 'c18d_seto_b'))],
  [K.ha, door('a')], [K.hb, door('b')], [K.hc, door('c')],
  [C.doors, road],
  [C.told, (l) => (l[0].s.char.flags[K.shut] ? road(l) : line(l, W3.town, TN.stage))],
  [K.mori, (l) => on(l, W.n1, FN[0].start.x, FN[0].start.y)], [K.perch, (l) => line(l, W.n1, FN[0].perch)], [K.two, (l) => line(l, W.n1, FN[0].two)], [K.eda, (l) => line(l, W.n1, FN[0].eda)],
  [K.seat, (l) => line(l, W.n2, FN[1].seatTrig)], [K.raft, (l) => line(l, W.n2, RAFT18D.step)], [C.kari, (l, o) => line(l, W.n3, FN[2].bossTrig, o)], [C.nest, (l) => line(l, W.n3, FN[2].trig)],
  [K.eight, (l) => on(l, W.t1, TK[0].start.x, TK[0].start.y)], [K.ha1, (l) => line(l, W.t1, TK[0].leaf)], [K.words, (l) => line(l, W.t1, TK[0].words)], [K.tsugi, (l) => talk(l, W.t2, 'c18d_tsugi_n')], [K.twig, (l) => line(l, W.t2, TK[1].twigTrig)], [C.iki, (l, o) => line(l, W.t2, TK[1].bossTrig, o)],
  [C.act4, (l) => { const f = l[0].s.char.flags; return !f[K.uro] ? on(l, W.top, UR.stop.x, UR.stop.y) : talk(l, W.top, f[K.shima] ? 'c18d_haruka_s' : 'c18d_towa_s'); }], [K.oruka, (l) => talk(l, HILL17D.map, 'c18d_orca_o')],
];
const STOP = process.env.STOP; if (STOP) NEXT.length = NEXT.findIndex(([k]) => k === STOP) + 1;
export const INNER = { [C.start]: [K.bowl, K.sew], [K.ha]: [K.la], [K.hb]: [K.lb], [K.hc]: [K.lc], [C.doors]: [K.walk], [C.told]: [K.shut, K.out], [C.kari]: [K.try1, K.won1], [C.iki]: [K.try2, K.won2], [C.act4]: [K.uro, K.hari, K.shima] }; // 場面の 中で 先に つく 印
export const BEFORE = [...C18A_LINE, ...C18B_LINE, KB.met, KB.shelf, ...C18C_LINE, K3.came, ...NEXTC.map(([k]) => k), K3.foot, K3.hand], UPTO = (f) => [...new Set([...BEFORE, ...(f ? NEXT.slice(0, NEXT.findIndex(([k]) => k === f) + 1).flatMap(([k]) => [...(INNER[k] || []), k]) : [])])];

// 場面が 終わった 画面に、何も のこって いない
export const clean = (b, where, from = 0) => {
  const s = { act: new Set(), hide: new Set(), fade: false, me: false, stage: false, pic: null, night: null, bgm: 0 };
  for (const st of steps(b, from)) { const [k, a, v] = st; if (k === 'actor') s.act.add(a); else if (k === 'remove') s.act.delete(a); else if (k === 'hideNpc') v === false ? s.hide.delete(a) : s.hide.add(a); else if (k === 'fade') s.fade = a === 'out'; else if (k === 'hideMe') s.me = a; else if (k === 'stage') s.stage = a !== undefined; else if (k === 'pic18') s.pic = a || null; else if (k === 'night') s.night = a ?? null; else if (k === 'bgm') s.bgm = a === undefined ? 0 : a === null ? 'none' : a; }
  assert.deepEqual([[...s.act], [...s.hide], s.fade, !!s.me, s.stage, s.pic, s.night], [[], [], false, false, false, null, null], where); assert.ok(!s.bgm || s.bgm === 'resume', `${where} 曲 ${s.bgm}`);
};
const PEOPLE = { ...NM18.FOLK18C, towa: NM18.TOWA18, hatome: NM18.HATOME18, mado: NM18.MADO18, narabi: NM18.NARABI18, hatsuse: NM18.HATSUSE18, namari: NM18.NAMARI18, mohei: NM18.MOHEI18, tsugi: '帆守りの若い者ツギ', seto: 'セト', kuga: 'クガ' }, WHO = { スピカ: 'sp', ノクト: 'no', ハルカ: 'hk', オルカじいさん: 'or', チズ: 'cz', ドコ: 'dk', 草を抜く人: 'hakobe', ハコベ: 'hakobe', 草を抜く人ハコベ: 'hakobe', おばあさん: 'toyo', おばあさんトヨ: 'toyo', トヨ: 'toyo', ねむらない子: 'tsuyu', ツユ: 'tsuyu', 行商のオクミ: 'okumi', 石に耳を当てる人: 'sae', サエ: 'sae', 塩をほる人: 'shio', 鳴りやまず: 'na', くすぶり: 'ku', 宿の主人: 'touji', 宿の主人トウジ: 'touji' }; for (const [k, v] of Object.entries(PEOPLE)) WHO[v] = k;
const BASE = Object.keys(PEOPLE).map((k) => spr18d(k, '')).sort((a, b) => b.length - a.length), who18 = (sp) => { const q = String(sp); return /^c18a_haruka/.test(q) ? 'haruka' : BASE.find((k) => q === k || q.startsWith(`${k}_`)); };
export const LOST = new Set(), AFAR18D = ['来たのかい！', '何て、書いてある！', '読みな、アサギ！', '聞こえないよ！']; // 二軒先の 窓からの 声
const packed = (b, n) => { const bad = new Set(), h = b.world.hasFlagFn(b.s); let p = null, hid = false, dark = false; for (const st of steps(b, n)) { const [k, a] = st; if (k === 'teleport') p = st; else if (k === 'hideMe') hid = a; else if (k === 'fade') dark = a === 'out'; if (!p || hid || dark || k !== 'wait') continue; for (const [i, [ox, oy]] of [[-1, 0], [1, 0], [0, 1]].entries()) if (isBlocked(MAPS[p[1]], Math.floor(p[2] + ox), Math.floor(p[3] + oy), h)) bad.add(`${p[1]} ${p[2].toFixed(1)},${p[3].toFixed(1)} ${i + 2}人目 が 重なる`); } assert.deepEqual([...bad], []); };
export const view = (b, f, n) => { try { frame(b, f, n, { find: (a, m) => m.get(WHO[a]) || null, afar: AFAR18D, full: true, lost: LOST }); } catch (e) { if (!Array.isArray(e.actual)) throw e; assert.deepEqual(e.actual.filter((q) => !/^＋(?!家族|sp |no |hk )/.test(q)), [], f); } };
// 役者（人の 絵）が 立つ・歩いて 着く 所が、かべ・家具の 中で ない
const HUMAN = /^(c18[abcd]_(?!mon|x|fuura|shiro|ichiwa)|c19a_|c9a_spica|nocto)/, walls = (b, n) => { const out = new Set(), who = new Set(); let map = null; for (const st of steps(b, n)) { const [k, a, v] = st; if (k === 'teleport') { map = MAPS[a]; continue; } if (k === 'remove') { who.delete(a); continue; } if (!map) continue; let l = []; if (k === 'actor' && HUMAN.test(v.sprite)) { who.add(a); l = [[v.x, v.y]]; } else if (k === 'move' && who.has(a)) l = v; for (const p of l) if (isBlocked(map, Math.floor(p[0]), Math.floor(p[1]), b.world.hasFlagFn(b.s))) out.add(`かべ ${map.id} ${a} ${p.map((q) => q.toFixed(1))}`); } assert.deepEqual([...out], []); };
export const looks = (b, f, n, has) => { const bad = []; for (const g of [() => twins(b, f, n, has, who18), () => crowd(b, f, n, has), () => seats(b, f, n), () => packed(b, n), () => view(b, f, n), () => walls(b, n)]) try { g(); } catch (e) { if (!Array.isArray(e.actual)) throw e; bad.push(...e.actual.filter((q) => !/c18[cd]_(ato|tomo)_|かべ c18d_trunk_1 hk 9\.0,29\.5|と c19a_ishi|かべ c19a_ame_1 tsuyu|tsuyu と c19a_nedoko_0|かべ c19a_dock (hk|sp|no) 1[23]|かべ c19a_\w+ no [\d.]+,[\d.]+,5/.test(q))); } return [...new Set(bad)].map((q) => `${f}: ${q}`); };
const HAS = (fl, night) => { const h = (q) => (q === '@night' ? night : span18(q, (k) => !!fl[k]) ?? !!fl[q]); return h; };
export const whole = async (l, o = {}) => {
  o.looks = []; const c = l[0].s.char, w = l[0].world, t0 = w.now(), fought = []; for (const b of l) answers(b, YES());
  for (const [f, go] of NEXT) {
    if (c.flags[f]) continue; const n = l.map((b) => b.msgs.length), f0 = { ...c.flags }, night = isNightFor(w, l[0].s); await go(l, { fought, ...o }); if (o.lose && !c.flags[f]) return { c, fought, stop: f }; assert.ok(c.flags[f], `${f} まで 行けない（${l[0].s.map}）`); obj(c); assert.ok(!w.runs.size, f);
    for (const [i, b] of l.entries()) { assert.ok(!b.s.busy, `${f} ${b.name} 動けない`); assert.ok(stands(b), `${f} ${b.name} かべの 中 ${b.s.map} ${at(b)}`); if (!o.loose) { clean(b, `${f} ${b.name}`, n[i]); cast(b, `${f} ${b.name}`, n[i]); (o.looks ||= []).push(...looks(b, f, n[i], [HAS(f0, night), HAS({ ...c.flags }, night)])); } bare(b, `${f} ${b.name}`, n[i]); }
  }
  return { c, fought, looks: o.looks, sec: Math.round((w.now() - t0) / 1000) };
};
const TEXT = ['ご飯の時間です。', 'だめ。', '四十三本。', '戸口を、照らしてください。', 'おそくなりました。', '…………青いね。', '……書けてない。', 'この顔で。', 'ありませんでした。', '……存じております。', 'わたしが、閉じました。', '知ってたよ、おかみ。', '……開けて来ます。', '一つ、多いよ。', '……最初の年の、ですね。', '……全部、からだな。', '……二回、落ちて、覚えた。', 'わたしは、四十年です。', '借りるなら、その大きさにしておけ。', '八つ目が、ありません。', '…………なんでもない。', '……返事、だれも書いてない。', '……これは、売りません。', '……それ、', '行く所が、ないんだ。', '二十六の時の、わたしです。', 'ほどけません。', '……かもしれねえ。', '…………見てた。', '借り物です。', '……そうか。', '寝たんだ。', 'なら、いい。'];
const PICS = ['kago', 'bin', 'tegata', 'machi', 'juunana', 'ashi', 'nade', 'mori', 'su', 'kabe', 'ho', 'uro', 'futari', 'hitohari', 'todoku', 'modosu', 'e', 'mittsu', 'robo', 'hansin'].map((k) => `cut_d_${k}`);

async function main(mode) {
  if (['one', 'two', 'late'].includes(mode)) WALK.on = !process.env.JUMP;
  if (mode === 'one') {
    const w = fixedWorld(18601), b = await person(w, 'ソラ', process.env.FROM ? UPTO(process.env.FROM) : BEFORE), r = await whole([b]); if (process.env.LOOKS) console.log([...r.looks, ...[...LOST].map((q) => `LOST ${q}`)].join('\n'));
    if (!process.env.FROM) for (const t of TEXT) assert.ok(saw(b, t), t); if (!process.env.FROM) for (const k of PICS) assert.ok(steps(b).some((q) => q[0] === 'pic18' && q[1] === k), k); assert.deepEqual(r.looks, []); assert.deepEqual([...LOST], []); print({ one: r.sec });
  }
  if (mode === 'two') {
    const w = fixedWorld(18602), a = await person(w, 'ソラ', BEFORE), b = await person(w, 'ママ'); await joinParty(w, a, b); const r = await whole([a, b]);
    for (const q of [a, b]) for (const t of TEXT) if (q === a || t !== '……二回、落ちて、覚えた。') assert.ok(saw(q, t), `${q.name} ${t}`); assert.ok(!Object.keys(b.s.char.flags).some((f) => /^c18d_|^c18_act4$/.test(f)), '印は リーダーに'); print({ two: r.sec });
  }
  if (mode === 'late') {
    const w = fixedWorld(18603), a = await person(w, 'ソラ', UPTO(C.start)), b = await person(w, 'ママ'); await joinParty(w, a, b); const c = await person(w, 'パパ'); await joinParty(w, a, c); const r = await whole([a, b, c]); assert.ok(r.c.flags[NEXT.at(-1)[0]]); assert.ok(saw(c, 'わたしが、閉じました。')); print({ late: 1 });
  }
  if (mode === 'cuts') {
    const w0 = fixedWorld(18650), a = await person(w0, 'ソラ', BEFORE), list = record(a); await whole([a]); assert.ok(list.length >= NEXT.length, `${list.length}`); let seed = 18651;
    const make = async (q) => { const w = fixedWorld(seed++), b = await person(w, 'ソラ', q.flags); answers(b, YES()); await place(b, q.map, Math.floor(q.x), Math.floor(q.y)); await quiet(w, [b], 12000); return b; };
    const from = process.env.CUT_FROM ? list.findIndex((q) => q.flags.includes(process.env.CUT_FROM)) : 0;
    print({ saves: list.length, from, tries: await resume(list.slice(from), make, NEXT.map(([f, go]) => [f, (b) => go([b], {})])) });
  }
  if (mode === 'spots') {
    const bad = [], F = new Set(); let n = 0;
    for (const [f] of [[null], ...NEXT]) for (const night of [false, true]) {
      F.clear(); for (const k of [...UPTO(f), ...(night ? ['@night'] : [])]) F.add(k); const b = await person(fixedWorld(18610), 'ソラ', UPTO(f)), h = b.world.hasFlagFn(b.s), has = (k) => F.has(k) || (k.startsWith('@') && k !== '@night' && h(k));
      for (const id of [...Object.values(W3), ...Object.values(W)]) { const m = MAPS[id], here = new Map(); for (const q of m.npcs) { if (!condOk(q.show, has) || !/^c18[cd]_/.test(q.id)) continue; const k = `${Math.floor(q.x)},${Math.floor(q.y)}`; n++; const deco = (e) => /^c18[cd]_(isu|ato|fuda|uwagi|tomo|fuura)/.test(e); if (here.has(k) && !deco(q.id) && !deco(here.get(k))) bad.push(`${f} ${id} ${k}: ${here.get(k)}＋${q.id}`); here.set(k, q.id); if (isBlocked(m, Math.floor(q.x), Math.floor(q.y), has) && !/_(kuro_n|shiro|fuura_t)$/.test(q.id) && !m.npcs.some((e) => e.solid !== false && Math.floor(e.x) === Math.floor(q.x) && Math.floor(e.y) === Math.floor(q.y) && condOk(e.show, has))) bad.push(`${f} ${id} ${q.id} が 通れない 所 ${k}`); } }
    }
    assert.deepEqual([...new Set(bad.map((q) => q.replace(/^\S+ /, '')))], []); print({ spots: n });
  }
  if (mode === 'stand') {
    // 4-4 立つ 所: 1人ずつ べつの 所へ・選ばない 人は 20秒で「ここにいる」・切れた 人が いても 進む
    const w = fixedWorld(18620, { offline: false }), l = [await person(w, 'ソラ', UPTO(C.doors)), await person(w, 'ママ'), await person(w, 'パパ')]; await joinParty(w, l[0], l[1]); await joinParty(w, l[0], l[2]); for (const b of l) answers(b, YES());
    l[0].standPick = 0; l[1].standPick = 2; l[2].standPick = 'none';
    await line(l, W3.town, TN.stage); assert.ok(l[0].s.char.flags[C.told]); const st = steps(l[0]), i = st.findIndex((q) => q[0] === 'walk18'); assert.ok(i > 0); assert.equal(st[i][1].length, 2, 'パパは 動かない'); const t = st.slice(i).find((q) => q[0] === 'teleport'), p = t[5].map((e) => `${e[1].toFixed(1)},${e[2].toFixed(1)}`); assert.equal(new Set(p).size, 3); for (const e of t[5]) assert.ok(!isBlocked(MAPS[W3.town], Math.floor(e[1]), Math.floor(e[2]), w.hasFlagFn(l[0].s)), `${e}`);
    print({ stand: p });
  }
  if (mode === 'cut') {
    const LIST = [[null, 'ご飯の時間です。'], [null, '……半日、ぬったんだが。'], [null, '四十三本。'], [C.start, 'どこ行くの？'], [K.ha, '…………青いね。'], [K.hb, 'だれの。'], [K.hc, 'この顔で。'], [K.hc, 'ありませんでした。'], [K.hc, '……存じております。'], [C.doors, '残った子が、九人、いました。'], [C.doors, '…………三十年だぞ。'], [C.doors, '行けば、また、十七が。'], [C.doors, '歩いて来たの？'], [C.told, '……全部、からだな。'], [K.eda, 'わたしは、四十年です。'], [K.raft, '……お家の人？'], [C.nest, '八つ目が、ありません。'], [K.eight, '待って。わたしが先。'], [K.ha1, '……返事、だれも書いてない。'], [K.words, '……これは、売りません。'], [K.tsugi, '……それ、'], [K.twig, '……苦しそう。'], [C.iki, '……へたですね。'], [C.iki, '……もう一針、いけないのか。'], [C.iki, '借り物です。'], [C.iki, '寝たんだ。'], [C.act4, '……折れたか、あいつの針。']];
    for (const who of [0, 1]) for (const [f, txt] of LIST) { if (process.env.CUT_TXT && !txt.includes(process.env.CUT_TXT)) continue;
      const at0 = `${who ? '家族' : 'リーダー'} ${txt}`, w = fixedWorld(18616, { offline: false }), a = await person(w, 'ソラ', UPTO(f)), b = await person(w, 'ママ'); await joinParty(w, a, b); const l = [a, b]; answers(a, YES()); answers(b, YES()); let hit = false; const x = l[who], om = x.onMsg;
      x.onMsg = (m) => { om(m); if (!hit && m.t === 'script' && JSON.stringify(m.steps).includes(txt)) { hit = true; cut(x); } };
      for (const [k, go] of NEXT) { if (hit) break; if (a.s.char.flags[k]) continue; try { await go(l, { max: 6000 }); } catch (e) { if (!hit) throw e; } } assert.ok(hit, txt);
      const rest = l[1 - who]; await until(w, [rest], () => !rest.s.busy, 12000); assert.ok(!rest.s.busy, `${at0}: のこった 人は 自由に`); assert.ok(stands(rest), `${at0} ${rest.s.map} ${at(rest)}`); l[who] = await back(x); answers(l[who], YES()); await quiet(w, l, 12000); for (const q of l) assert.ok(!q.s.busy, `${at0} もどった 後`);
      const r = await whole(l, { loose: true }); assert.ok(r.c.flags[NEXT.at(-1)[0]], `${at0}: つづき`); assert.ok(!w.runs.size, at0);
    }
    print({ cut: LIST.length * 2 });
  }
}
if (process.argv[1].endsWith('c18d-story.mjs')) {
  await main(process.argv[2] || 'one');
  if (WALK.on && !process.env.FROM && !STOP) walked18([`overworld → ${W3.town}`, `${W.top} → ${HILL17D.map}`], [W3.town, W3.edge, W.n1, W.n2, W.n3, W.t1, W.t2, W.top]); process.exit(0); // 始まる 前の 所から 町へ・題の 後に 丘へは ルーラ
}
void C3; void C18D_LINE; void C18D_OBJ; void ED; void OK;
