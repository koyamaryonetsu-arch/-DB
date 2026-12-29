// 第6部 第1章 第3幕を 幕を 開けた 形で 通す（node --import ./test/c18c-open-hook.mjs test/c18c-story.mjs spots|one|two|late|cuts|cut|lose|sees|errand|side|night|old|after。test/c18c-story.test.js から べつの node で）※ ネタバレ注意
//   しかけ（巻き上げ機・引っ越し屋・屋根番）は c18c-play-run.mjs
import assert from 'node:assert/strict';
import { person, YES as YES0 } from './c18a-play.mjs';
import { place, stepOn, talkTo, examine, fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty, answers } from './qb-helpers.js';
import { twins, crowd, seats, frame } from './c18b-story.mjs';
import { spr18c } from '../public/js/shared/maps/c18c-looks.js';
import * as NM18 from '../public/js/shared/maps/c18c-names.js';
import { Bot } from './helpers.js';
import { record, resume } from './c17-cuts.mjs';
import { MAPS, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { HILL17D } from '../public/js/shared/maps/c17d-names.js';
import { partyOf } from '../public/js/shared/world/party.js';
import { C18A_LINE } from '../public/js/shared/maps/c18a-flags.js';
import { C18B as B, C18B_LINE, C18B_MAP as WB } from '../public/js/shared/maps/c18b-flags.js';
import { C18B_MARK as KB } from '../public/js/shared/maps/c18b-names.js';
import { C18C as C, C18C_LINE, C18C_MAP as W, C18C_BATTLE } from '../public/js/shared/maps/c18c-flags.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { C18C_ITEM, C18C_MARK as K, C18C_GIFT as G, C18C_CHESTS } from '../public/js/shared/maps/c18c-names.js';
import { TN, ED, SL, TT, PIERC as Q, GS, OK, WN } from '../public/js/shared/maps/c18c-spots.js';
import { RP } from '../public/js/shared/maps/c18b-spots.js';
import { objective18a } from '../public/js/shared/data/c18a-objective.js';
import { C18C_OBJ } from '../public/js/shared/data/c18c-objective.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { CALLS18C, LATER18C, SEES18C } from '../public/js/shared/data/c18c-sees.js';
import { runScript } from '../public/js/shared/world/scripts.js';
import { lateFlag } from '../public/js/shared/world/owner-sees.js';
import { isNightFor } from '../public/js/shared/world/clock.js';
import { screenOld, knownActs } from '../public/js/shared/screen-maps.js';
import { go18, walked18 } from './walk18.mjs';

const FIGHTS = Object.values(C18C_BATTLE).filter((k) => FIXED_ENCOUNTERS[k]), noFight = Object.values(C18C_BATTLE).filter((k) => !FIXED_ENCOUNTERS[k]); // 戦いの 係が まだ 入れて いない 間は、戦い なしで 進む
const print = (o) => console.log(JSON.stringify({ ok: true, ...o })), others = (l) => l.slice(1);
// 家を 引く 滑車: 左 1回・右 2回（どこから はじめても そろう）
const YES = () => { let n = 0; return [...YES0, ['左の滑車を回す', () => [0, 1, 1][n++ % 3]], ['二つの輪が、組んである', 2], ['町へ行く', 0], ['夜を待つ', 0], ['カモメ港へ行く', 0], ['上る', 0]]; };
const steps = (b, from = 0) => b.msgs.slice(from).filter((m) => m.t === 'script').flatMap((m) => m.steps), saw = (b, txt, from) => steps(b, from).some((q) => ['say', 'voice18'].includes(q[0]) && (String(q[2]).includes(txt) || String(q[1]).includes(txt)));
const obj = (c) => assert.equal(c.objective, objective18a((f) => !!c.flags[f]));
const until = async (w, bots, ok, max = 9000) => { for (let k = 0; k < max; k++) { if (ok()) return true; await step(w, bots); } return false; };
const cut = (b) => { b.queue = []; b.world.disconnect(b.s, b.conn); }, back = async (b) => { const n = new Bot(b.world, b.name); await n.login(); n.send({ t: 'play', id: b.s.char.id }); n.s.repelUntil = 1e15; return n; };
const at = (b) => [Math.floor(b.s.x), Math.floor(b.s.y)], stands = (b) => !isBlocked(MAPS[b.s.map], ...at(b), b.world.hasFlagFn(b.s));
const WALK = { on: false }; // 通しの 時は、出口を ふんで 歩く（walk18.mjs）
const all = async (l, map, x, y, o = {}) => { if (WALK.on && await go18(l, map, x, y, o)) return; for (const [i, q] of l.entries()) if (i) await place(q, map, x, y, 'up', { bots: l.filter((e) => e !== q), ...o }); await place(l[0], map, x, y, 'up', { bots: others(l), ...o }); };
const done = async (l, what) => assert.ok(await quiet(l[0].world, l, 9000), `${what} 終わらない（${l[0].s.map}）`);
const on = async (l, map, x, y, o = {}, from = [0, 2]) => { await all(l, map, x + from[0], y + from[1]); await stepOn(l[0], x, y, { bots: others(l), ...o }); await done(l, `${map} ${x},${y}`); };
const talk = async (l, map, id, o = {}) => { const n = MAPS[map].npcById[id]; assert.ok(n, id); assert.ok(condOk(n.show, l[0].world.hasFlagFn(l[0].s)), `${id} が いない`); const has = l[0].world.hasFlagFn(l[0].s), side = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([p, r]) => [Math.floor(n.x) + p, Math.floor(n.y) + r]).find(([p, r]) => !isBlocked(MAPS[map], p, r, has)); assert.ok(side, `${id} の となり`); await all(l, map, ...side); if (l[0].s.busy) { await done(l, id); return; } await talkTo(l[0], map, id, 0, { bots: others(l), ...o }); await done(l, id); };
const line = (l, map, r, o) => { const has = l[0].world.hasFlagFn(l[0].s), free = (x, y) => !isBlocked(MAPS[map], x, y, has); for (let y = r.y + (r.h || 1) - 1; y >= r.y; y--) for (let d = 0; d < (r.w || 1); d++) { const m = Math.floor((r.w || 1) / 2), x = r.x + (m + (d % 2 ? -1 : 1) * Math.ceil(d / 2) + (r.w || 1)) % (r.w || 1); const f = free(x, y) && [[0, 1], [1, 0], [-1, 0], [0, -1]].find(([a, b]) => free(x + a, y + b)); if (f) return on(l, map, x, y, o, f); } assert.fail(`${map} ${JSON.stringify(r)} が ふめない`); };
// 今の 印の つぎの 1つを する（どこで 切れても、ここから つづけられる）
export const NEXT = [
  [C.start, async (l) => { if (l[0].s.char.flags[K.came]) await on(l, W.town, TN.road.x, TN.road.y - 1); else await talk(l, WB.r3, 'c18c_seto_g'); }],
  [K.room, (l) => on(l, W.inguest, GS.near.x, GS.near.y)],
  [K.blue, (l) => talk(l, W.inguest, 'c18c_sawara_g')], [K.shelf, (l) => talk(l, W.inguest, 'c18c_kanna_g')], [K.floor, (l) => talk(l, W.inguest, 'c18c_yonaga_g')],
  [K.talk, (l) => on(l, W.inguest, GS.near.x, GS.near.y)],
  [K.pot, (l) => talk(l, W.town, 'c18c_taizou_t')], [K.knot, (l) => talk(l, W.town, 'c18c_sawara_t')], [K.say, (l) => talk(l, W.town, 'c18c_kozue_t')],
  [C.guest, (l) => on(l, W.town, TN.road.x, TN.road.y - 1)],
  [K.went, (l) => on(l, W.edge, ED.chairs.x + 1, ED.row, {}, [0, 1])],
  [C.home, (l) => on(l, 'sea', Q.stand.x, Q.stand.y, {}, [0, 3])],
  [K.foot, (l) => on(l, W.inguest, GS.corr.x, GS.corr.y, {}, [0, -1])],
  [K.letter, (l) => on(l, W.town, TN.window.x, TN.window.y + 1)], [C.window, (l) => on(l, W.town, TN.road.x, TN.road.y - 1)],
  [K.kane, async (l) => { for (const id of ['c18c_kassha_n', 'c18c_ko_n', 'c18c_shoe']) if (!l[0].s.char.flags[K.up]) await talk(l, W.town, id); }],
  [K.up, (l) => on(l, W.town, TN.road.x, TN.road.y - 1)],
  [K.hill, (l) => on(l, W.s1, SL[0].arrive.x, SL[0].arrive.y - 1, {}, [0, 1])],
  [K.n1, (l) => line(l, W.s1, SL[0].names[0])], [K.n2, (l) => line(l, W.s1, SL[0].names[1])], [K.n3, (l) => line(l, W.s1, SL[0].names[2])], [K.n4, (l) => line(l, W.s2, SL[1].names[0])],
  [K.tsugi, (l) => talk(l, W.s2, 'c18c_tsugi_n')],
  [C.moth, (l, o) => line(l, W.s3, SL[2].bossTrig, o)],
  [C.act3, async (l, o) => { if (l[0].s.char.flags[C.tear]) return on(l, W.top, TT.start.x, TT.line.y + 5); await line(l, W.top, TT.trig, o); }],
];
const INNER = { [C.start]: [K.came], [K.kane]: [K.ask1, K.ask2, K.ask3], [C.moth]: [K.won1], [C.act3]: [K.hand, K.try2, C.tear] }; // 場面の 中で 先に つく 印
const BEFORE = [...C18A_LINE, ...C18B_LINE, KB.met, KB.shelf], UPTO = (f) => [...BEFORE, ...(f ? NEXT.slice(0, NEXT.findIndex(([k]) => k === f) + 1).flatMap(([k]) => [...(INNER[k] || []), k]) : [])];
// 場面が 終わった 画面に、何も のこって いない（暗い まま・絵・役者・かくした 人・見えない 自分・夜の 色）
const clean = (b, where, from = 0) => {
  const s = { act: new Set(), hide: new Set(), fade: false, me: false, pic: null, night: null, bgm: 0 };
  for (const st of steps(b, from)) { const [k, a, v] = st; if (k === 'actor') s.act.add(a); else if (k === 'remove') s.act.delete(a); else if (k === 'hideNpc') v === false ? s.hide.delete(a) : s.hide.add(a); else if (k === 'fade') s.fade = a === 'out'; else if (k === 'hideMe') s.me = a; else if (k === 'pic18') s.pic = a || null; else if (k === 'night') s.night = a ?? null; else if (k === 'bgm') s.bgm = a === undefined ? 0 : a === null ? 'none' : a; }
  assert.deepEqual([[...s.act], [...s.hide], s.fade, !!s.me, s.pic, s.night], [[], [], false, false, null, null], where); assert.ok(!s.bgm || s.bgm === 'resume', `${where} 曲 ${s.bgm}`);
  view(b, where, from);
};
// スピカ・ノクトは いつも 1人ずつ: 役者が 立って いる 間は、ついて 来る 人を かくす（guestHide）・話す 時は どちらかが いる・終わったら もどる
export const cast = (b, where, from = 0) => {
  const on = new Set(), NAME = { sp: 'スピカ', no: 'ノクト' }; let hid = false, dark = false; const bad = new Set();
  for (const st of steps(b, from)) { const [k, a] = st; if (k === 'actor') on.add(a); else if (k === 'remove') on.delete(a); else if (k === 'guestHide') hid = !!a; else if (k === 'fade') dark = a === 'out';
    if (k === 'say' || k === 'wait') for (const [id, name] of Object.entries(NAME)) { if (!hid && !dark && on.has(id)) bad.add(`${name} が 2人`); if (k === 'say' && a === name && hid && !dark && !on.has(id)) bad.add(`${name} が いない: ${st[2]}`); } }
  if (hid) bad.add('ついて 来る 人が 消えた まま'); assert.deepEqual([...bad], [], where);
};
// 画面の 点検（c18b-story.mjs の 物を、この 幕の 人で）: 同じ 人が 2人・人の 上に 立つ・家族の 立つ 所・話す 人が 画面の 中
const PEOPLE = { ...NM18.FOLK18C, ...NM18.SHIP18C, ...NM18.PORT18C, towa: NM18.TOWA18, hatome: NM18.HATOME18, mado: NM18.MADO18, narabi: NM18.NARABI18, hatsuse: NM18.HATSUSE18, namari: NM18.NAMARI18, mohei: NM18.MOHEI18, seto: 'セト', isaki: 'イサキ', hata: '旗を持った子', hatahaha: '旗を持った子の母', gamon: '港長ガモン', marina: '船長マリナ' }, WHO = { スピカ: 'sp', ノクト: 'no', ハルカ: 'hk', オルカじいさん: 'or', チズ: 'cz' }; for (const [k, v] of Object.entries(PEOPLE)) WHO[v] = k;
const BASE = Object.keys(PEOPLE).map((k) => spr18c(k, '')).sort((a, b) => b.length - a.length), who18 = (sp) => { const q = String(sp); return /^c18a_haruka/.test(q) ? 'haruka' : BASE.find((k) => q === k || q.startsWith(`${k}_`)); };
export const AFAR18C = [], LOST = new Set();
// 家族 4人が べつべつの 所に 立てるか（ふさがった マスの 人は、まん中の 人と 重なる。world/scripts.js の teleport）。かくして いる 間は 見ない
const packed = (b, n) => { const bad = new Set(), h = b.world.hasFlagFn(b.s); let at = null, hid = false, dark = false; for (const st of steps(b, n)) { const [k, a] = st; if (k === 'teleport') at = st; else if (k === 'hideMe') hid = a; else if (k === 'fade') dark = a === 'out'; if (!at || hid || dark || k !== 'wait') continue; for (const [i, [ox, oy]] of [[-1, 0], [1, 0], [0, 1]].entries()) if (isBlocked(MAPS[at[1]], Math.floor(at[2] + ox), Math.floor(at[3] + oy), h)) bad.add(`${at[1]} ${at[2].toFixed(1)},${at[3].toFixed(1)} ${i + 2}人目 が 重なる`); } assert.deepEqual([...bad], []); };
// 話す 人は 足もとまで・家族と スピカ・ノクト・ハルカは 半分より 多く、文の 窓の 上（縦・横・小さい 画面・PC）。通りがかりの 人は、窓に かくれても よい。LOST … 名前から 役者が 見つからない せりふ
export const view = (b, f, n) => { try { frame(b, f, n, { find: (a, on) => on.get(WHO[a]) || null, afar: AFAR18C, full: true, lost: LOST }); } catch (e) { if (!Array.isArray(e.actual)) throw e; assert.deepEqual(e.actual.filter((q) => !/^＋(?!家族|sp |no |hk )/.test(q)), [], f); } };
const looks = (b, f, n, has) => { const bad = []; for (const g of [() => twins(b, f, n, has, who18), () => crowd(b, f, n, has), () => seats(b, f, n), () => packed(b, n), () => view(b, f, n)]) try { g(); } catch (e) { if (!Array.isArray(e.actual)) throw e; bad.push(...e.actual.filter((q) => !/c18c_ato_/.test(q))); } return bad.map((q) => `${f}: ${q}`); };
// 戦いに 入る 時、画面 いっぱいの 絵は しまって ある（戦いの 上に かぶさらない）
export const bare = (b, where, from = 0) => { let pic = null, n = 0; for (const m of b.msgs.slice(from)) { if (m.t === 'script') for (const st of m.steps) if (st[0] === 'pic18') pic = st[1] || null; if (m.t === 'battleStart') { n++; assert.equal(pic, null, `${where}: 絵を 出した まま 戦い`); } } return n; };
export const whole = async (l, o = {}) => {
  o.looks = []; const c = l[0].s.char, w = l[0].world, t0 = w.now(), fought = []; for (const b of l) answers(b, YES());
  for (const [f, go] of NEXT) {
    if (c.flags[f]) continue; const n = l.map((b) => b.msgs.length), f0 = { ...c.flags }, night = isNightFor(w, l[0].s); await go(l, { fought, ...o }); if (o.lose && !c.flags[f]) return { c, fought, stop: f }; assert.ok(c.flags[f], `${f} まで 行けない（${l[0].s.map}）`); obj(c); assert.ok(!w.runs.size, f);
    for (const [i, b] of l.entries()) { assert.ok(!b.s.busy, `${f} ${b.name} 動けない`); assert.ok(stands(b), `${f} ${b.name} かべの 中 ${b.s.map} ${at(b)}`); if (!o.loose) { clean(b, `${f} ${b.name}`, n[i]); cast(b, `${f} ${b.name}`, n[i]); (o.looks ||= []).push(...looks(b, f, n[i], [(q) => (q === '@night' ? night : !!f0[q]), (q) => (q === '@night' ? night : !!c.flags[q])])); } bare(b, `${f} ${b.name}`, n[i]); }
  }
  return { c, fought, looks: o.looks, sec: Math.round((w.now() - t0) / 1000) };
};
const TEXT = ['出口は、ありません。', '四回目です', '……豆だ。', '……はい。ただいま。', '返した。こがしてない。', 'せーの。', '……三十八年、前だ。', '開けておいて。', 'あの窓、歩いてる。', '来るな！', '押さえていてください。', '一本、お借りします。', '……借り物だ。', '行って来ます。'];
const PICS = ['cloth18', 'knots18', 'cut_c_isu', 'cut_c_nafuda', 'cut_c_sanbashi', 'cut_c_tegami', 'cut_c_mado0', 'cut_c_mado', 'cut_c_hari', 'cut_c_massugu', 'cut_c_hodoku', 'cut_c_ana', 'cut_c_sora', 'cut_c_osoi', 'cut_c_oka', 'title'];

// 役者（人の 絵）が 立つ・歩いて 着く 所: かべ・家具の 中に 入って いないか
const HUMAN = /^c18[abc]_(?!mon|x)/, wallSpots = (b) => { const out = new Set(), who = new Map(); let map = null; for (const st of steps(b)) { const [k, a] = st; if (k === 'teleport') { map = MAPS[a]; continue; } if (k === 'remove') { who.delete(a); continue; } if (!map) continue; let p = null; if (k === 'actor' && HUMAN.test(st[2]?.sprite || st[2] || '')) { who.set(a, 1); p = JSON.stringify(st).match(/"x":([\d.-]+),"y":([\d.-]+)/)?.slice(1).map(Number); } else if (k === 'move' && who.has(a)) p = st[2].at(-1); if (p && isBlocked(map, Math.floor(p[0]), Math.floor(p[1]), b.world.hasFlagFn(b.s))) out.add(`${map.id} ${a} ${p}`); } return [...out]; };

async function main(mode) {
  if (mode === 'spots') {
    // 台本で 人・家族が 立つ 所: その 時に 歩ける 所か（役者の 所は、ふさがって いたら 名前を 出す）。置いた 人が、いっしょの 時に 同じ マスに 2人 いない・通り道
    const bad = [], F = new Set(); let n = 0;
    for (const [f] of [[null], ...NEXT]) {
      const fl = UPTO(f); for (const night of [false, true]) { F.clear(); for (const k of [...fl, ...(night ? ['@night'] : [])]) F.add(k); const has = (k) => F.has(k);
        for (const id of [...Object.values(W), 'sea', WB.r3, WB.kuga]) { const m = MAPS[id], here = new Map(); for (const q of m.npcs) { if (!condOk(q.show, has)) continue; const k = `${Math.floor(q.x)},${Math.floor(q.y)}`; if (/^c18c_/.test(q.id)) { n++; if (here.has(k) && !/^c18c_(isu|ato|fuda)/.test(q.id) && !/^c18c_(isu|ato|fuda)/.test(here.get(k))) bad.push(`${f} ${id} ${k}: ${here.get(k)}＋${q.id}`); if (isBlocked(m, Math.floor(q.x), Math.floor(q.y), has) && !m.npcs.some((e) => e.solid !== false && Math.floor(e.x) === Math.floor(q.x) && Math.floor(e.y) === Math.floor(q.y) && condOk(e.show, has))) bad.push(`${f} ${id} ${q.id} が 通れない 所 ${k}`); if (q.script && ![[0, 1], [0, -1], [1, 0], [-1, 0]].some(([p, r]) => !isBlocked(m, Math.floor(q.x) + p, Math.floor(q.y) + r, has))) bad.push(`${f} ${id} ${q.id} に 話せない`); } here.set(k, q.id); } }
      }
    }
    assert.deepEqual([...new Set(bad.map((q) => q.replace(/^\S+ /, '')))], []); print({ spots: n });
  }
  if (['one', 'two', 'late'].includes(mode)) WALK.on = !process.env.JUMP;
  if (mode === 'one') {
    const w = fixedWorld(18501), b = await person(w, 'ソラ', BEFORE), r = await whole([b]); assert.deepEqual(r.fought, FIGHTS); for (const f of C18C_LINE) assert.ok(r.c.flags[f], f);
    for (const t of TEXT) assert.ok(saw(b, t), t); for (const k of PICS) assert.ok(steps(b).some((q) => q[0] === 'pic18' && q[1] === k), k); assert.equal(r.c.objective, C18C_OBJ.act3); if (process.env.LOOKS) console.log([...r.looks, ...[...LOST].map((q) => `LOST ${q}`)].join('\n')); assert.deepEqual(r.looks, []); print({ one: r.sec, noFight, inWall: wallSpots(b) });
  }
  if (mode === 'two') {
    const w = fixedWorld(18502), a = await person(w, 'ソラ', BEFORE), b = await person(w, 'ママ'); await joinParty(w, a, b); const r = await whole([a, b]);
    for (const q of [a, b]) for (const t of TEXT) assert.ok(saw(q, t), `${q.name} ${t}`); assert.ok(!Object.keys(b.s.char.flags).some((f) => /^c18c_(start|guest|home|window|moth|tear|m_)|^c18_act3$/.test(f)), '印は リーダーに'); print({ two: r.sec });
  }
  if (mode === 'late') {
    // 後から 来た 3人目が、とちゅうから 入って、おしまいまで
    const w = fixedWorld(18503), a = await person(w, 'ソラ', UPTO(C.guest)), b = await person(w, 'ママ'); await joinParty(w, a, b); answers(a, [['カモメ港へ行く', 1], ...YES()]); answers(b, YES()); await NEXT.find(([f]) => f === K.went)[1]([a, b], {}); assert.ok(a.s.char.flags[K.went]);
    const c = await person(w, 'パパ'); await joinParty(w, a, c); const r = await whole([a, b, c]); assert.ok(r.c.flags[C.act3]); for (const t of ['……豆だ。', '開けておいて。', '行って来ます。']) assert.ok(saw(c, t), t); assert.ok(!saw(c, 'なんで、豆を入れるんだ')); print({ late: 1 });
  }
  if (mode === 'cuts') {
    const w0 = fixedWorld(18550), a = await person(w0, 'ソラ', BEFORE), list = record(a); await whole([a]); assert.ok(list.length >= NEXT.length, `${list.length}`); let seed = 18551;
    const make = async (q) => { const w = fixedWorld(seed++), b = await person(w, 'ソラ', q.flags); answers(b, YES()); await place(b, q.map, Math.floor(q.x), Math.floor(q.y)); await quiet(w, [b], 9000); return b; };
    const from = process.env.CUT_FROM ? list.findIndex((q) => q.flags.includes(process.env.CUT_FROM)) : 0; // CUT_FROM=印 … その 印から 後だけ
    print({ saves: list.length, from, tries: await resume(list.slice(from), make, NEXT.map(([f, go]) => [f, (b) => go([b], {})])) });
  }
  if (mode === 'cut') {
    // 2人: 場面の いろいろな 所で 切れる → のこった 人は 自由に → もどったら つづき。who 0 リーダー・1 家族
    const LIST = [[null, '出口は、ありません。'], [C.start, '豆'], [K.talk, '隣の家で、借りたんだ'], [K.pot, '四回目です'], [K.knot, '四回目です'], [C.guest, 'なんで、豆を入れるんだ'], [C.guest, 'わたしは、いいんです。'], [K.went, '返した。こがしてない。'], [C.home, 'どこに、行ったの。'], [K.foot, '……三十八年、前だ。'], [K.foot, 'うちにも、'], [K.kane, '……お願いいたします。'], [K.n4, 'おなか、すいてたのかな'], [C.moth, '来るな！'], [C.moth, '一本、お借りします。'], [C.moth, 'おかしいですね。']];
    for (const who of [0, 1]) for (const [f, txt] of LIST) {
      const at0 = `${who ? '家族' : 'リーダー'} ${txt}`, w = fixedWorld(18516, { offline: false }), a = await person(w, 'ソラ', UPTO(f)), b = await person(w, 'ママ'); await joinParty(w, a, b); const l = [a, b]; answers(a, YES()); answers(b, YES()); let hit = false; const x = l[who], om = x.onMsg;
      x.onMsg = (m) => { om(m); if (!hit && m.t === 'script' && JSON.stringify(m.steps).includes(txt)) { hit = true; cut(x); } };
      const nx = NEXT.findIndex(([k]) => !a.s.char.flags[k]); for (let k = nx; k < NEXT.length && !hit; k++) { if (a.s.char.flags[NEXT[k][0]]) continue; try { await NEXT[k][1](l, { max: 6000 }); } catch (e) { if (!hit) throw e; } } assert.ok(hit, txt);
      const rest = l[1 - who]; await until(w, [rest], () => !rest.s.busy, 9000); assert.ok(!rest.s.busy, `${at0}: のこった 人は 自由に`); assert.ok(stands(rest), `${at0} ${rest.s.map} ${at(rest)}`); l[who] = await back(x); answers(l[who], YES()); await quiet(w, l, 9000); for (const q of l) assert.ok(!q.s.busy, `${at0} もどった 後`);
      const r = await whole(l, { loose: true }); assert.ok(r.c.flags[C.act3], `${at0}: つづき`); assert.ok(!w.runs.size, at0);
    }
    print({ cut: LIST.length * 2 });
  }
  if (mode === 'lose') {
    for (const [id, f] of [[C18C_BATTLE.hikui, C.moth], [C18C_BATTLE.hokorobi, C.act3]].filter(([k]) => FIGHTS.includes(k))) { const w = fixedWorld(18520), b = await person(w, 'ソラ', UPTO(K.tsugi)); let n = 0; const r = await whole([b], { lose: (k) => k === id && n++ === 0 }); assert.equal(r.stop, f); assert.ok(!b.s.busy && !w.runs.size && stands(b)); const r2 = await whole([b], { loose: true }); assert.ok(r2.c.flags[C.act3]); }
    print({ lose: FIGHTS.length });
  }
  if (mode === 'sees') {
    // リーダーが いない 間に 大事な 場面は 始まらない（need）・小さい 場面は 後で 見られる・待つ 所は 歩ける 所
    const FAR = [[null, C.start], [C.guest, K.went], [K.foot, K.letter], [K.kane, K.up], [C.moth, C.act3]];
    for (const [f, to] of FAR) { const w = fixedWorld(18540), a = await person(w, 'ソラ', UPTO(f)), b = await person(w, 'ママ'); await joinParty(w, a, b); answers(a, [['行く', 1]]); answers(b, [['後にする', 1], ...YES()]); await place(a, 'overworld', 50, 58); const go = NEXT.find(([k]) => k === to)[1], q = b.s, l = [Object.assign(Object.create(b), { s: q })]; try { await go(l, {}); } catch (e) { if (!/終わらない|いない/.test(e.message)) throw e; } await quiet(w, [a, b]); assert.ok(!a.s.char.flags[to] && !b.s.char.flags[to], `${to} リーダーなしで 始まった`); assert.ok(!b.s.busy && !a.s.busy, to); }
    for (const [id, o] of Object.entries(CALLS18C)) { assert.ok(SCRIPTS[id], id); for (const m of [...Object.values(W), WB.r3, 'sea']) { const p = typeof o.at === 'function' ? o.at({ map: m }) : o.at; if (!p || ![...MAPS[m].triggers, ...(MAPS[m].actions || [])].some((t) => t.script === id)) continue; assert.ok(!isBlocked(MAPS[m], p[0], p[1], () => false), `${id} ${m} ${p}`); } }
    for (const id of Object.keys(LATER18C)) assert.ok(SCRIPTS[id], id); for (const id of Object.keys(SEES18C)) assert.ok(SCRIPTS[id], id);
    // 小さい 場面を 家族だけで 見た → リーダーが 後で 見る
    const w = fixedWorld(18541), a = await person(w, 'ソラ', UPTO(C.start)), b = await person(w, 'ママ'); await joinParty(w, a, b); answers(a, YES()); answers(b, YES()); await place(a, 'overworld', 50, 58); await place(b, W.inguest, GS.near.x, GS.near.y + 1); await stepOn(b, GS.near.x, GS.near.y); await quiet(w, [a, b]); const c = a.s.char; assert.ok(c.flags[K.room]); assert.ok(c.flags[lateFlag('c18c_room_event')]);
    const n = a.msgs.length; answers(a, [['話だけ、見る', 0]]); await place(a, W.inguest, GS.near.x, GS.near.y); await until(w, [a, b], () => !c.flags[lateFlag('c18c_room_event')], 4000); assert.ok(steps(a, n).filter((q) => q[0] === 'say').length > 2); await quiet(w, [a, b]); assert.ok(!a.s.busy); print({ sees: 1 });
  }
  const go = async (w, b, id) => { const n = b.msgs.length; runScript(w, b.s, id); assert.ok(await quiet(w, [b], 9000), id); assert.ok(!b.s.busy, id); return n; };
  if (mode === 'errand') {
    // より道1: 三つの 返事 → しおり場の 夜 → えり止め
    const w = fixedWorld(18560), b = await person(w, 'ソラ', [...UPTO(C.act3), KB.pack, KB.lend, KB.l1, KB.l2, KB.l3]), c = b.s.char; answers(b, [['預かる', 0], ...YES()]); await place(b, WB.kuga, 14, 17); await go(w, b, 'c18b_x_kuga'); assert.ok(c.flags[K.ya]);
    for (const [k, map, id] of [[K.y1, W.inhall, 'c18c_mohei_n'], [K.y2, W.town, 'c18c_hatsuse_n'], [K.y3, W.town, 'c18c_namari_n']]) { await talk([b], map, id); assert.ok(c.flags[k], id); }
    let n = b.msgs.length; await on([b], W.edge, ED.chairs.x + 1, ED.row, {}, [0, 1]); assert.ok(c.flags[K.yend]); assert.ok(saw(b, 'ハツセさん。', n) && saw(b, '……はい。今、開けます。', n)); clean(b, 'より道1', n); for (let i = 0; i < 6 && !c.flags[G.eri]; i++) await go(w, b, 'c18b_x_kuga'); assert.ok(c.flags[G.eri] || !ITEMS[C18C_ITEM.eri]); assert.ok(!condOk(MAPS[W.town].npcById.c18c_hatsuse_n.show, w.hasFlagFn(b.s))); assert.ok(condOk(MAPS.overworld.npcById.c18c_hatsuse_h.show, w.hasFlagFn(b.s)));
    for (const id of ['c8rd_last_host', 'fq_galley_v1', 'c17d_x_uki', 'c18c_t_hatsuse_h', 'c18c_t_mohei_e', 'c18c_t_namari_e']) { n = await go(w, b, id); assert.ok(steps(b, n).length, id); } print({ errand: 1 });
  }
  if (mode === 'gifts') {
    // 見た目の 品: 灯の 番（腰の 灯）・クガ（えり止め）・滑車番（耳飾り）から、1人 1つ。2回目は 出ない（屋根番の 外とうは c18c-play-run.mjs の yane）
    const have = (b, id) => b.s.char.items.find((q) => q.id === id)?.n || 0, w = fixedWorld(18580), I = C18C_ITEM, l = [await person(w, 'ソラ', [...UPTO(C.act3), KB.pack, KB.lend, KB.l1, KB.l2, KB.l3, K.ya, K.y1, K.y2, K.y3, K.yend, K.h1, K.h2, K.h3, K.h4, K.h5]), await person(w, 'ママ')]; await joinParty(w, ...l); for (const q of l) answers(q, YES());
    for (const id of [I.akari, I.eri, I.mado, I.gaitou]) assert.ok(ITEMS[id], id); const run = async (q, id) => { runScript(w, q.s, id); assert.ok(await quiet(w, l, 9000), id); };
    await all(l, WB.kuga, 14, 17); for (let i = 0; i < 6; i++) for (const q of l) await run(q, 'c18b_x_kuga'); await all(l, W.town, TN.road.x, TN.road.y - 3); for (let i = 0; i < 2; i++) for (const q of l) await run(q, 'c18c_hikkoshi');
    { const n = l[1].msgs.length; await run(l[0], 'c18c_t_hi'); assert.ok(saw(l[0], '足元は、へらさん方がいい')); for (const q of l) assert.equal(have(q, I.akari), 1, `${q.name} いっしょに いる 家族にも`); assert.ok(l[1].msgs.slice(n).some((m) => m.t === 'toast' && m.text.includes(ITEMS[I.akari].name))); for (let i = 0; i < 2; i++) for (const q of l) await run(q, 'c18c_t_hi'); }
    for (const q of l) assert.deepEqual([I.eri, I.mado, I.akari].map((id) => have(q, id)), [1, 1, 1], q.name);
    // 宝箱: 表の とおりの 物が 出る（装備は 入れない）
    { const q = l[0], c = q.s.char, seen = []; for (const map of Object.values(W)) for (const e of MAPS[map].chests || []) { assert.ok(!e.was, `${map} ${e.id}: ${e.was} が かわって いる`); const want = C18C_CHESTS[e.id], gold = c.gold, had = have(q, want.item); q.s.map = map; w.openChest(q.s, e); assert.ok(await quiet(w, l)); if (want.gold) assert.equal(c.gold - gold, want.gold, e.id); else assert.equal(have(q, want.item) - had, want.n, e.id); seen.push(e.id); } assert.deepEqual(seen.sort(), Object.keys(C18C_CHESTS).sort()); }
    // 人が 手渡す 3つ（腰の 灯・まだ もらって いない 綱の 帯〈港の メバル〉・コート〈オルカ〉）: 家族 みんなに・いなかった 人は 後で・切れても 二重に ならない
    for (const [id, item, map, p, line, shy] of [['c18c_t_hi', I.akari, W.town, [TN.road.x, TN.road.y - 3], '足元は、へらさん方がいい', C.window], ['c18c_t_mebaru_h', 'c18bf_obi', 'sea', [22, 43], '……帯に、なりました。'], ['c18a_orca_h', 'c18af_coat', HILL17D.map, [HILL17D.stand.x - 2, HILL17D.stand.y + 1], 'すそは、見るな']]) {
      const is = (g, ...n) => g.forEach((q, i) => assert.equal(have(q, item), n[i], `${id} ${q.name}`)), ask = async (q, g) => { const n = q.msgs.length; runScript(q.world, q.s, id); assert.ok(await quiet(q.world, g, 9000), id); return n; }, near = (q, g) => place(q, map, ...p, 'up', { bots: g.filter((e) => e !== q) }), again = async (z, a, b) => { if (!partyOf(z, b.s)?.members.includes(a.s.id)) await joinParty(z, a, b); };
      if (shy) { const z = fixedWorld(18581), a = await person(z, 'ソラ', UPTO(shy)); await ask(a, [a]); is([a], 0); }
      { const z = fixedWorld(18582), a = await person(z, 'ソラ', UPTO(C.act3)), b = await person(z, 'ママ'), d = await person(z, 'パパ'), g = [a, b, d]; await joinParty(z, a, b); await joinParty(z, a, d); await near(a, g); await near(b, g); await place(d, 'overworld', 50, 58, 'up', { bots: [a, b] }); const n = await ask(a, g); assert.ok(saw(a, line, n), id); assert.ok(!saw(a, '……帰ったか。', n)); is(g, 1, 1, 0); assert.ok(!saw(a, line, await ask(a, g))); await near(d, g); await ask(d, g); is(g, 1, 1, 1); for (const q of g) await ask(q, g); is(g, 1, 1, 1); }
      { const z = fixedWorld(18583), a = await person(z, 'ソラ', UPTO(C.act3)), b = await person(z, 'ママ'), g = [a, b]; await joinParty(z, a, b); for (const q of g) await near(q, g); if (item === I.akari) { b.s.conn.web = true; b.s.conn.maps = 18; b.s.conn.c18b = 1; b.s.conn.c18c = 0; await ask(a, g); is(g, 1, 0); b.s.conn.c18c = 1; await ask(b, g); is(g, 1, 1); } }
      for (const k of [0, 1, 2, 4, 8]) for (const who of [0, 1]) { const z = fixedWorld(18584), a = await person(z, 'ソラ', UPTO(C.act3)), b = await person(z, 'ママ'), g = [a, b]; await joinParty(z, a, b); for (const q of g) await near(q, g); runScript(z, a.s, id); for (let i = 0; i < k; i++) await step(z, g); cut(g[who]); for (let i = 0; i < 40; i++) await step(z, [g[1 - who]]); g[who] = await back(g[who]); assert.ok(await quiet(z, g)); await again(z, ...g); for (const q of g) { await ask(q, g); await ask(q, g); } is(g, 1, 1); }
    }
    print({ gifts: 1 });
  }
  if (mode === 'side') {
    let t = 0, i = 0; const w = fixedWorld(18561), pass = /^c18c_(reel|t_ichi|t_hako|tsugi$)/;
    for (const f of [C.start, K.talk, C.guest, K.went, C.home, K.foot, C.window, K.up, C.moth, C.act3]) {
      const b = await person(w, `ソラ${i++}`, UPTO(f)); answers(b, [['預かる', 1], ['夜を待つ', 1], ['上る', 1], ['町へ行く', 1], ['カモメ港へ行く', 1], ['引き受ける', 1]]); const has = w.hasFlagFn(b.s);
      for (const id of [...Object.values(W), 'sea', WB.kuga, 'overworld']) { const map = MAPS[id]; for (const q of [...map.npcs, ...(map.actions || [])]) {
        if (!/^c18c_(x|t)_/.test(q.script || '') || !condOk(q.show, has)) continue; const same = [...map.npcs, ...(map.actions || [])].filter((e) => e.script === q.script); assert.ok(same.some((e) => [[0, 1], [0, -1], [1, 0], [-1, 0], [0, 2], [0, 0]].some(([p, r]) => !isBlocked(map, Math.floor(e.x) + p, Math.floor(e.y) + r, has))), `${id} ${q.script} に 近づけない`);
        if (pass.test(q.script)) continue; const n = await go(w, b, q.script); assert.ok(steps(b, n).length, `${f} ${q.script} 何も 言わない`); clean(b, `${f} ${q.script}`, n); t++;
      } }
      if (f === C.act3) { let k = 0; for (const id of Object.values(W)) for (const q of MAPS[id].chests) { assert.ok(C18C_CHESTS[q.id] && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([p, r]) => !isBlocked(MAPS[id], q.x + p, q.y + r, has)), `${id} ${q.id}`); k++; } assert.equal(k, 11); }
    }
    // 同じ 人が 2人 いない（同じ 名前の 人は、どの 印でも 地図 ぜんぶで 1人）
    for (const f of [null, K.came, ...NEXT.map(([k]) => k)]) for (const night of [false, true]) { const fl = new Set([...(f === K.came ? [...BEFORE, K.came] : UPTO(f)), ...(night ? ['@night'] : [])]), names = new Map(); for (const id of [...Object.values(W), WB.r3, WB.kuga, 'sea']) for (const q of MAPS[id].npcs) if (/^c18[abc]_/.test(q.id) && !/c18x_/.test(q.sprite || '') && condOk(q.show, (k) => fl.has(k))) { if (names.has(q.name) && !/^帆守り$|^くつ|^いす|^カモメ/.test(q.name) && /c18c_\w+$/.test(names.get(q.name) + (/^c18c/.test(q.id) ? ' c18c_x' : ''))) assert.fail(`${f} ${q.name}: ${names.get(q.name)}・${id} ${q.id}`); names.set(q.name, `${id} ${q.id}`); } }
    print({ side: t });
  }
  if (mode === 'night') {
    // 夜の 声: home の 後は「名前の、分からん人。」・act3 の 後は ハルカへも
    for (const [f, txt] of [[C.home, '……茶は、あるぞ。'], [C.act3, 'ハルカさん。']]) { const w = fixedWorld(18570), b = await person(w, 'ソラ', UPTO(f)); await place(b, WB.r1, 22, 35); for (let i = 0; i < 40000 && !isNightFor(w, b.s); i++) await step(w, [b]); assert.ok(isNightFor(w, b.s)); await place(b, WB.r1, 22, 36); const n = b.msgs.length; await stepOn(b, 22, 35); assert.ok(!b.s.busy); assert.ok(saw(b, 'フウラ。', n) && saw(b, txt, n), txt); if (f === C.act3) { const k = await go(w, b, 'c18c_t_haruka'); assert.ok(saw(b, '……知り合い、一人、できた。', k)); } }
    print({ night: 1 });
  }
  if (mode === 'old') {
    // 幕の 見分け: 章の 番号だけ・第2幕まで・第3幕も（あいさつから）
    { const q = new Bot(fixedWorld(18583), 'ソラ'); q.conn.web = true; for (const [m, b2, c2] of [[{}, true, true], [{ c18b: 1 }, false, true], [{ c18b: 1, c18c: 0 }, false, true], [knownActs(), false, false]]) { q.send({ t: 'hello', pw: '', maps: 18, ...m }); for (const id of [...Object.values(W), 'c18c_start_event', 'c18c_side']) assert.equal(screenOld(q.s, id), c2, id); assert.equal(screenOld(q.s, 'c18b_call_event'), b2); assert.ok(!screenOld(q.s, 'c18a_top')); } }
    // 第2幕までの 画面の 人: この 幕の 場面は 始まらない・前からの 人の 用事は 動く・止まらない
    const w = fixedWorld(18580), b = await person(w, 'ソラ', [...UPTO(C.act3), KB.pack, KB.lend, KB.l1, KB.l2, KB.l3]); Object.assign(b.s.conn, { web: true, maps: 18, c18b: true, c18c: false }); assert.ok(screenOld(b.s, 'c18c_side') && !screenOld(b.s, 'c18b_side')); for (const id of ['c18b_x_kuga', 'c18a_orca_h', 'c17d_ship', 'harbor_master', 'c8rd_last_host']) await go(w, b, id); assert.ok(!b.s.char.flags[K.ya]); assert.ok(b.msgs.some((m) => m.t === 'toast' && /開き直/.test(m.text)));
    for (const [f, id, map, x, y] of [[null, 'c18c_start_event', WB.r3, RP[2].seto.x, RP[2].seto.y + 1], [K.went, 'c18c_pier_event', 'sea', Q.stand.x, Q.stand.y + 1]]) {
      { const w1 = fixedWorld(18581), p = await person(w1, 'ソラ', UPTO(f)); Object.assign(p.s.conn, { web: true, maps: 18, c18b: true, c18c: false }); answers(p, YES()); await place(p, map, x, y); const n = p.msgs.length; runScript(w1, p.s, id); await quiet(w1, [p]); assert.equal(steps(p, n).length, 0, id); assert.ok(!p.s.busy && !p.s.char.flags[f ? C.home : K.came]); }
      { const w2 = fixedWorld(18582), a = await person(w2, 'ソラ', UPTO(f)), c = await person(w2, 'ママ'); await joinParty(w2, a, c); Object.assign(c.s.conn, { web: true, maps: 18, c18b: true, c18c: false }); answers(a, YES()); await place(c, map, x, y); await place(a, map, x, y, 'up', { bots: [c] }); const n = c.msgs.length; runScript(w2, a.s, id); assert.ok(await quiet(w2, [a, c], 9000)); assert.equal(steps(c, n).length, 0, `${id} 家族`); assert.ok(!c.s.busy && c.s.map === map); assert.ok(a.s.char.flags[f ? C.home : C.start]); }
    }
    print({ old: 1 });
  }
  if (mode === 'after') {
    const { warpWorld, enterMap, useWarp } = await import('../tools/warp-table.mjs'), ctx = await warpWorld(), { c } = ctx, p = await person(fixedWorld(18590), 'ソラ', UPTO(C.act3)); Object.assign(c.flags, p.s.char.flags);
    for (const id of Object.values(W)) { for (const how of ['ルーラ', '羽']) { enterMap(ctx, id); const r = useWarp(ctx, how); assert.ok(r.ok && r.to?.[3], `${id} ${how} ${r.text}`); } for (const rec of [true, false]) for (const how of ['リレミト', '糸']) { enterMap(ctx, id, rec); const r = useWarp(ctx, how); assert.ok(r.ok && r.to?.[3], `${id} ${how} ${r.text}`); assert.match(r.text, /吹きだまりの浜へもどってきた！/, `${id} ${how}`); } }
    for (const [id, x, y] of [[W.town, TN.road.x, TN.road.y], [W.edge, ED.watch.x, ED.watch.y], [W.intowa, OK.door.x, OK.door.y], [W.inwin, WN.seat.x, WN.seat.y], [W.s2, SL[1].arrive.x, SL[1].arrive.y], [W.top, TT.start.x, TT.start.y]]) { const w2 = fixedWorld(18591, { offline: false }), q = await person(w2, 'ソラ', UPTO(C.act3)); await place(q, id, x, y); await step(w2, [q], 200); w2.disconnect(q.s, q.conn); await step(w2, [], 6000); assert.ok(!w2.sessions.size); const n = await back(q); await quiet(w2, [n]); assert.equal(n.s.map, id); }
    print({ after: 1 });
  }
}
if (process.argv[1].endsWith('c18c-story.mjs')) {
  await main(process.argv[2] || 'one');
  if (WALK.on && process.argv[2] !== 'late') walked18(['overworld → c18b_rope_3', 'sea → c18c_in_guest'], [W.town, W.inguest, null, W.edge, W.town, W.s1, W.s2, W.s3, W.top]); process.exit(0); // 港からは ルーラで 帰る
}
void examine; void B;
