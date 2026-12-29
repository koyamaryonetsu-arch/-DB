// 第6部 第1章 第2幕を 幕を 開けた 形で 通す（node --import ./test/c18b-open-hook.mjs test/c18b-story.mjs one|two|late|cuts|cut|lose|auto|sees|side|errand|obi|night|old|acts|after。test/c18b-story.test.js から べつの node で）※ ネタバレ注意
//   しかけ（つり合い・落ちる 荷・坂・布・山番）は c18b-play-run.mjs
import assert from 'node:assert/strict';
import { person, YES as YES0 } from './c18a-play.mjs';
import { place, stepOn, talkTo, examine, fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty, answers } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { record, resume } from './c17-cuts.mjs';
import { MAPS, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { HILL17D } from '../public/js/shared/maps/c17d-names.js';
import { C18A_LINE, C18A_MAP as M } from '../public/js/shared/maps/c18a-flags.js';
import { C18A_MARK as KA, C18A_GIFT } from '../public/js/shared/maps/c18a-names.js';
import { TP, DP } from '../public/js/shared/maps/c18a-spots.js';
import { C18B as B, C18B_LINE, C18B_MAP as W, C18B_BATTLE } from '../public/js/shared/maps/c18b-flags.js';
import { C18B_MARK as K, C18B_GIFT as G, C18B_CHESTS } from '../public/js/shared/maps/c18b-names.js';
import { partyOf } from '../public/js/shared/world/party.js';
import { objective18a } from '../public/js/shared/data/c18a-objective.js';
import { C18B_OBJ } from '../public/js/shared/data/c18b-objective.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { CALLS18B, LATER18B } from '../public/js/shared/data/c18b-sees.js';
import { runScript } from '../public/js/shared/world/scripts.js';
import { lateFlag } from '../public/js/shared/world/owner-sees.js';
import { isNightFor } from '../public/js/shared/world/clock.js';
import { fitView, spotOn } from '../public/js/client/render/look-fit.js';
import { viewHalf } from '../public/js/client/render/field-dot.js';
import { WXQ } from '../public/js/shared/data/weather-quest.js';
import { screenOld, knownActs, SCREEN_ACTS } from '../public/js/shared/screen-maps.js';
import { go18, walked18 } from './walk18.mjs';

const print = (o) => console.log(JSON.stringify({ ok: true, ...o })), others = (l) => l.slice(1), YES = [...YES0, ['ついて行く', 0], ['夕方まで待つ', 0], ['丘へ行く', 0], ['下りる', 0]];
const steps = (b, from = 0) => b.msgs.slice(from).filter((m) => m.t === 'script').flatMap((m) => m.steps), saw = (b, txt, from) => steps(b, from).some((q) => ['say', 'voice18'].includes(q[0]) && (String(q[2]).includes(txt) || String(q[1]).includes(txt)));
const obj = (c) => assert.equal(c.objective, objective18a((f) => !!c.flags[f]));
const until = async (w, bots, ok, max = 9000) => { for (let k = 0; k < max; k++) { if (ok()) return true; await step(w, bots); } return false; };
const cut = (b) => { b.queue = []; b.world.disconnect(b.s, b.conn); }, back = async (b) => { const n = new Bot(b.world, b.name); await n.login(); n.send({ t: 'play', id: b.s.char.id }); n.s.repelUntil = 1e15; return n; };
const at = (b) => [Math.floor(b.s.x), Math.floor(b.s.y)], stands = (b) => !isBlocked(MAPS[b.s.map], ...at(b), b.world.hasFlagFn(b.s));
const WALK = { on: false }; // 通しの 時は、出口を ふんで 歩く（walk18.mjs）
const all = async (l, map, x, y, o = {}) => { if (WALK.on && await go18(l, map, x, y, o)) return; for (const [i, q] of l.entries()) if (i) await place(q, map, x, y, 'up', { bots: l.filter((e) => e !== q), ...o }); await place(l[0], map, x, y, 'up', { bots: others(l), ...o }); };
const on = async (l, x, y, o = {}) => { await stepOn(l[0], x, y, { bots: others(l), ...o }); assert.ok(await quiet(l[0].world, l), `${l[0].s.map} ${x},${y} 終わらない`); };
const talk = async (l, map, id, x, y, o = {}) => { await all(l, map, x, y); await talkTo(l[0], map, id, 0, { bots: others(l), ...o }); assert.ok(await quiet(l[0].world, l), `${id} 終わらない`); };
// 今の 印の つぎの 1つを する（どこで 切れても、ここから つづけられる）
export const NEXT = [
  [B.start, (l) => talk(l, M.top, 'c18b_haruka_t', TP.stand.x, TP.line.y + 2)],
  [K.ship, async (l) => { await all(l, W.r1, 22, 35); await on(l, 22, 33); }],
  [K.basket, async (l) => { await all(l, W.r1, 21, 29); await on(l, 21, 27); }],
  [K.drop, async (l) => { await all(l, W.r1, 21, 29); await on(l, 26, 26); }],
  [K.wash, async (l) => { await all(l, W.r2, 9, 35); await on(l, 9, 33); }],
  [B.rope, async (l, o) => { await all(l, W.r3, 12, 15, o); await on(l, 12, 17, o); }],
  [B.kuga, async (l) => { await all(l, W.r3, 17, 8); await on(l, 17, 5); }],
  [B.call, (l) => talk(l, 'sea', 'c18b_hata_n', 23, 42)],
  [K.flown, (l) => talk(l, 'sea', 'c18b_isaki_p', 23, 42)],
  [B.kite, async (l) => { await all(l, W.kuga, 14, 19); await on(l, 14, 18); }],
  [K.norun, async (l) => { await all(l, W.b1, 22, 40); await on(l, 22, 39); }],
  [B.eater, async (l, o) => { await all(l, W.b3, 23, 19, o); await on(l, 23, 16, o); }],
  [K.shelf, async (l) => { await all(l, W.shelf, 11, 14); await on(l, 11, 13); }],
  [B.act2, async (l) => { await all(l, W.shelf, 4, 14); await examine(l[0], 3, 14, { bots: others(l) }); assert.ok(await quiet(l[0].world, l), '11 終わらない'); }],
];
const INNER = { [B.kuga]: [], [B.call]: [K.dusk, K.sent], [B.kite]: [K.window], [K.norun]: [K.moon], [K.shelf]: [K.book] }; // 場面の 中で 先に つく 印
export const UPTO = (f) => [...C18A_LINE, ...(f ? NEXT.slice(0, NEXT.findIndex(([k]) => k === f) + 1).flatMap(([k]) => [...(INNER[k] || []), k]) : [])];
// 場面が 終わった 画面に、何も のこって いない（暗い まま・絵・役者・かくした 人・見えない 自分・夜の 色）
const clean = (b, where, from = 0) => {
  const s = { act: new Set(), hide: new Set(), fade: false, me: false, pic: null, night: null, bgm: 0 };
  for (const st of steps(b, from)) { const [k, a, v] = st; if (k === 'actor') s.act.add(a); else if (k === 'remove') s.act.delete(a); else if (k === 'hideNpc') v === false ? s.hide.delete(a) : s.hide.add(a); else if (k === 'fade') s.fade = a === 'out'; else if (k === 'hideMe') s.me = a; else if (k === 'pic18') s.pic = a || null; else if (k === 'night') s.night = a ?? null; else if (k === 'bgm') s.bgm = a; }
  assert.deepEqual([[...s.act], [...s.hide], s.fade, !!s.me, s.pic, s.night], [[], [], false, false, null, null], where); assert.ok(!s.bgm || s.bgm === 'resume', `${where} 曲 ${s.bgm}`);
};
// スピカ・ノクトは いつも 1人ずつ: 役者が 立って いる 間は、ついて 来る 人を かくす（guestHide）・話す 時は どちらかが いる・終わったら もどる
export const cast = (b, where, from = 0) => {
  const on = new Set(), NAME = { sp: 'スピカ', no: 'ノクト' }; let hid = false, dark = false; const bad = new Set();
  for (const st of steps(b, from)) { const [k, a] = st; if (k === 'actor') on.add(a); else if (k === 'remove') on.delete(a); else if (k === 'guestHide') hid = !!a; else if (k === 'fade') dark = a === 'out';
    if (k === 'say' || k === 'wait') for (const [id, name] of Object.entries(NAME)) { if (!hid && !dark && on.has(id)) bad.add(`${name} が 2人`); if (k === 'say' && a === name && hid && !dark && !on.has(id)) bad.add(`${name} が いない: ${st[2]}`); } }
  if (hid) bad.add('ついて 来る 人が 消えた まま'); assert.deepEqual([...bad], [], where);
};
// 人は いつも 1人ずつ: 役者が 立って いる 間は、地図に いる 同じ 人を かくす（hideNpc）。has … 場面の 前の 印と 後の 印（どちらでも 見えて いる 人だけを 数える）
const FOLK = (sp) => /^(c18a_haruka|c18b_(?:kuga|seto|chichi|haha|nakama|gyosho|ko))(?=_|$)/.exec(String(sp))?.[1];
export const twins = (b, where, from, has, who18 = FOLK) => { const FOLK = who18; // who18 … 絵の 名前 → 人（第3幕は c18c-story.mjs）
  const on = new Map(), hide = new Set(), bad = new Set(), l = steps(b, from); let dark = false, map = l.some((st) => st[0] === 'teleport') ? null : b.s.map;
  for (const st of l) { const [k, a, v] = st; if (k === 'actor') { if (v?.sprite && FOLK(v.sprite)) on.set(a, [FOLK(v.sprite), v.x, v.y]); } else if (k === 'remove') on.delete(a); else if (k === 'fade') dark = a === 'out'; else if (k === 'teleport') map = a; else if (k === 'hideNpc') v === false ? hide.delete(a) : hide.add(a);
    if (!['say', 'wait', 'fade'].includes(k) || dark) continue;
    for (const [who, x, y] of on.values()) for (const n of MAPS[map]?.npcs || []) if (FOLK(n.sprite) === who && !hide.has(n.id) && Math.abs(n.x - x) < 14 && Math.abs(n.y - y) < 14)  if (has.every((h) => condOk(n.show, h))) bad.add(`${n.id} が 2人（${map}）`); }
  assert.deepEqual([...bad], [], where);
};
// 役の 人が、いつも そこに いる 人の 上に 立たない（桟橋の まわりには、仕事の 人・野球の 子・サーカスの 魔物が いる）
export const crowd = (b, where, from, has) => {
  const on = new Map(), hide = new Set(), bad = new Set(), l = steps(b, from); let dark = false, map = l.some((st) => st[0] === 'teleport') ? null : b.s.map;
  for (const st of l) { const [k, a, v] = st; if (k === 'actor') { if (v?.sprite && !/^(c18x_|c18a_mark)/.test(v.sprite)) on.set(a, [v.x, v.y]); } else if (k === 'move') { const p = Array.isArray(v) && v.at(-1); if (p && on.has(a)) on.set(a, [p[0], p[1]]); } else if (k === 'remove') on.delete(a); else if (k === 'fade') dark = a === 'out'; else if (k === 'teleport') map = a; else if (k === 'hideNpc') v === false ? hide.delete(a) : hide.add(a);
    if (!['say', 'wait'].includes(k) || dark) continue;
    for (const [id, [x, y]] of on) for (const n of MAPS[map]?.npcs || []) if (!hide.has(n.id) && Math.hypot(n.x + 0.5 - x, n.y + 0.5 - y) < 0.7 && has.every((h) => condOk(n.show, h))) bad.add(`${id} と ${n.id}（${map} ${x},${y}）`); }
  assert.deepEqual([...bad], [], where);
};
// 場面の 中で 家族（4人まで）が 立つ 所に、役の 人は 立たない（world/scripts.js の teleport の offs と 同じ ならび）
const SEATS = [[0, 0], [-1, 0], [1, 0], [0, 1]];
export const seats = (b, where, from) => {
  const on = new Map(), bad = new Set(), l = steps(b, from); let dark = false, me = true, at0 = null, map = null;
  for (const st of l) { const [k, a, v] = st; if (k === 'actor') { if (v?.sprite && !/^(c18x_|c18a_mark)/.test(v.sprite)) on.set(a, [v.x, v.y]); } else if (k === 'move') { const p = Array.isArray(v) && v.at(-1); if (p && on.has(a)) on.set(a, [p[0], p[1]]); } else if (k === 'remove') on.delete(a); else if (k === 'fade') dark = a === 'out'; else if (k === 'teleport') { map = a; at0 = [st[2], st[3]]; } else if (k === 'hideMe') me = !a;
    if (!['say', 'wait'].includes(k) || dark || !at0 || !me) continue;
    const has = b.s.world?.hasFlagFn?.(b.s) || (() => true);
    SEATS.forEach(([ox, oy], i) => { let x = at0[0] + ox, y = at0[1] + oy; if (isBlocked(MAPS[map], Math.floor(x), Math.floor(y), has)) [x, y] = at0; for (const [id, [p, q]] of on) if (Math.abs(p - x) < 0.6 && Math.abs(q - y) < 0.7) bad.add(`${where} ${map} ${i + 1}人目 と ${id}（${p.toFixed(1)},${q.toFixed(1)}）`); }); }
  assert.deepEqual([...bad], [], where);
};
// 話して いる 人は、どの 画面の 大きさでも、画面の 中・文の 窓より 上に 見える（カメラは ['look', …]。はなれた 所から 声だけ 聞こえる 時は AFAR）
const SIZES = [[390, 844], [360, 640], [844, 390], [667, 375], [640, 360], [1280, 800]], AFAR = ['開けたら、閉めろ。', 'そこは、客のだ。座るな。'], FT = Math.tan(17.5 * Math.PI / 180);
const FACE = { ハルカ: 'c18a_haruka', クガ: 'c18b_kuga', イサキ: 'c18b_chichi', メバル: 'c18b_nakama', セト: 'c18b_seto' }, ID = { スピカ: 'sp', ノクト: 'no' };
// o … { find(名前, 役者の 表) → 役者, afar }（第3幕は c18c-story.mjs）
export const frame = (b, where, from, o = {}) => {
  const find = o.find || ((a, on) => (ID[a] ? on.get(ID[a]) : FACE[a] ? [...on.values()].find((e) => e.s.startsWith(FACE[a])) : null)), afar = o.afar || AFAR;
  const on = new Map(), bad = new Set(), l = steps(b, from); let dark = false, pic = null, look = null, me = true, at0 = null, map = l.some((st) => st[0] === 'teleport') ? null : b.s.map;
  for (const st of l) { const [k, a, v] = st;
    if (k === 'actor') on.set(a, { x: v.x, y: v.y, s: String(v.sprite), lift: v.lift || 0 }); else if (k === 'move') { const p = Array.isArray(v) && v.at(-1); if (p && on.has(a)) Object.assign(on.get(a), { x: p[0], y: p[1] }); } else if (k === 'remove') on.delete(a); else if (k === 'look') look = a == null ? null : [a, v, st[3]]; else if (k === 'fade') dark = a === 'out'; else if (k === 'teleport') { map = a; at0 = [st[2], st[3]]; look = null; } else if (k === 'pic18') pic = a || null; else if (k === 'hideMe') me = !a; else if (k === 'stage') me = false;
    const M = MAPS[map], c = look || at0; if (k !== 'say' || dark || pic || !c || !M || afar.includes(st[2])) continue;
    const q = find(a, on); if (!q) { o.lost?.add(`${where} ${map} ${a}「${st[2]}」`); continue; }
    for (const [W, H] of SIZES) {
      const f = look?.[2], g = f ? fitView({ x: c[0], y: c[1] }, f.pts || [], f.area, { w: W, h: H, mw: M.w, mh: M.h }) : { x: c[0], y: c[1], zoom: 1 }, T = { x: Math.max(3, Math.min(M.w - 3, g.x)), z: Math.max(2, Math.min(M.h - 1, g.y - 0.3)) }, D = viewHalf(W, H) / FT * g.zoom;
      const [hx, hy] = spotOn([q.x, q.y, 1.7, q.lift], T, D, W / H), [, fy] = spotOn([q.x, q.y, 0, q.lift], T, D, W / H), top = 1 - (Math.max(14, Math.min(22, Math.min(W, H) * 0.016 + 8)) * 6 + 8) / H; // top … 文の 窓の 上の はし
      if (hx < 0.02 || hx > 0.98 || hy < 0 || (o.full ? fy > top + 0.004 : (hy + fy) / 2 > top)) bad.add(`${a}「${String(st[2]).slice(0, 12)}」 ${W}x${H} ${hx.toFixed(2)},${hy.toFixed(2)}${o.full ? `〜${fy.toFixed(2)}/${top.toFixed(2)}` : ''}`);
      // まわりの 役者・家族（4人の 立つ 所）も、体の 半分より 多く 窓に 入らない
      if (o.full) for (const [id, e] of [...[...on].filter(([, e]) => /^(c18|c9a_spica|nocto)/.test(e.s) && !/^(c18x_|c18a_mark)/.test(e.s)), ...(me && at0 ? SEATS.map(([ox, oy], i) => [`家族${i + 1}`, { x: at0[0] + ox, y: at0[1] + oy, lift: 0 }]) : [])]) { const [px, hy2] = spotOn([e.x, e.y, 1.7, e.lift], T, D, W / H), [, fy2] = spotOn([e.x, e.y, 0, e.lift], T, D, W / H); if (px > 0 && px < 1 && hy2 < 1 && (hy2 + fy2) / 2 > top) bad.add(`＋${id} が 窓の 下「${String(st[2]).slice(0, 12)}」 ${W}x${H} ${px.toFixed(2)},${hy2.toFixed(2)}〜${fy2.toFixed(2)}/${top.toFixed(2)}`); } } }
  assert.deepEqual([...bad], [], where);
};
// 戦いに 入る 時、画面 いっぱいの 絵は しまって ある（戦いの 上に かぶさらない）
export const bare = (b, where, from = 0) => { let pic = null, n = 0; for (const m of b.msgs.slice(from)) { if (m.t === 'script') for (const st of m.steps) if (st[0] === 'pic18') pic = st[1] || null; if (m.t === 'battleStart') { n++; assert.equal(pic, null, `${where}: 絵を 出した まま 戦い`); } } return n; };
export const whole = async (l, o = {}) => {
  const c = l[0].s.char, w = l[0].world, t0 = w.now(), fought = []; for (const b of l) answers(b, YES);
  for (const [f, go] of NEXT) {
    if (c.flags[f]) continue; const n = new Map(l.map((b) => [b, b.msgs.length])), f0 = { ...c.flags }, night = isNightFor(w, l[0].s); await go(l, { fought, ...o }); if (o.lose && !c.flags[f]) return { c, fought, stop: f }; assert.ok(c.flags[f], `${f} まで 行けない（${l[0].s.map}）`); obj(c); assert.ok(!w.runs.size, f);
    for (const b of l) { assert.ok(!b.s.busy, `${f} ${b.name} 動けない`); assert.ok(stands(b), `${f} ${b.name} かべの 中 ${b.s.map} ${at(b)}`); if (!o.loose) { clean(b, `${f} ${b.name}`); cast(b, `${f} ${b.name}`, n.get(b)); twins(b, `${f} ${b.name}`, n.get(b), [(q) => (q === '@night' ? night : !!f0[q]), (q) => (q === '@night' ? night : !!c.flags[q])]); seats(b, `${f}`, n.get(b)); frame(b, `${f} ${b.name}`, n.get(b)); crowd(b, `${f} ${b.name}`, n.get(b), [(q) => (q === '@night' ? night : !!f0[q]), (q) => (q === '@night' ? night : !!c.flags[q])]); } bare(b, `${f} ${b.name}`, n.get(b)); }
  }
  return { c, fought, sec: Math.round((w.now() - t0) / 1000) };
};
const TEXT = ['ついて来るなら、足元見て', '船が、干してあるみたい', 'はい、二階。', '前は、ここにも、人がいたんだ', '帆守りの、はさみだ', '開けたら、閉めろ', '流れついた物は、書く', '……夜もか', 'イサキ。', '一人もいないもん', '父ちゃんに、会った', 'イサキさん。', '……ごはんですよ。', '……父ちゃん。', '着く所は、その方の', '……おそいよ。', '冷めますよ。', 'なんて書くの。', '落とし物じゃ、ねえな。', '……見せたくは、ねえ。', 'なに、ここ。', '四十年分ある。', 'おれが、しいた。', '……上がって行った。', 'おそかったな。', '六十一人。', '四十四……。', '十七の家が、今夜から', '……いい栓だね。', '病人の家だ', 'おかみが、お会いになります。', 'お弁当、できてますよ。'];
const PICS = ['cut_b_pier', 'cut_b_flag', 'cut_b_kite', 'moon18b', 'cut_b_book', 'cut_b_forty', 'cut_b_seto', 'sails18b', 'title'];

async function main(mode) {
  if (['one', 'two', 'late'].includes(mode)) WALK.on = !process.env.JUMP;
  if (mode === 'one') {
    const w = fixedWorld(18301), b = await person(w, 'ソラ', C18A_LINE), r = await whole([b]); assert.deepEqual(r.fought, [C18B_BATTLE.tsuna, C18B_BATTLE.koe]); for (const f of C18B_LINE) assert.ok(r.c.flags[f], f);
    for (const t of TEXT) assert.ok(saw(b, t), t); for (const k of PICS) assert.ok(steps(b).some((q) => q[0] === 'pic18' && q[1] === k), k); assert.equal(r.c.objective, C18B_OBJ.act2); assert.equal(b.s.map, W.r3); assert.ok(bare(b, '通し') >= 2); print({ one: r.sec });
  }
  if (mode === 'two') {
    const w = fixedWorld(18302), a = await person(w, 'ソラ', C18A_LINE), b = await person(w, 'ママ'); await joinParty(w, a, b); const r = await whole([a, b]);
    for (const q of [a, b]) for (const t of TEXT) assert.ok(saw(q, t), `${q.name} ${t}`); assert.ok(!Object.keys(b.s.char.flags).some((f) => /^c18b_(start|rope|kuga|call|kite|eater|m_)|^c18_act2$/.test(f)), '印は リーダーに'); assert.ok(saw(b, `おかえりなさい、${a.name}`) || saw(b, 'おかえりなさい、')); print({ two: r.sec });
  }
  if (mode === 'late') {
    // 後から 来た 3人目が、とちゅうから 入って、おしまいまで
    const w = fixedWorld(18303), a = await person(w, 'ソラ', UPTO(K.wash)), b = await person(w, 'ママ'); await joinParty(w, a, b); answers(a, YES); answers(b, YES); await NEXT[5][1]([a, b], {}); assert.ok(a.s.char.flags[B.rope]);
    const c = await person(w, 'パパ'); await joinParty(w, a, c); const r = await whole([a, b, c]); assert.ok(r.c.flags[B.act2]); for (const t of ['……ごはんですよ。', '四十年分ある。', 'おかみが、お会いになります。']) assert.ok(saw(c, t), t); assert.ok(!saw(c, '帆守りの、はさみだ')); print({ late: 1 });
  }
  if (mode === 'cuts') {
    const w0 = fixedWorld(18350), a = await person(w0, 'ソラ', C18A_LINE), list = record(a); await whole([a]); assert.ok(list.length >= NEXT.length, `${list.length}`); let seed = 18351;
    const make = async (q) => { const w = fixedWorld(seed++), b = await person(w, 'ソラ', q.flags); answers(b, YES); await place(b, q.map, Math.floor(q.x), Math.floor(q.y)); return b; };
    print({ saves: list.length, tries: await resume(list, make, NEXT.map(([f, go]) => [f, (b) => go([b], {})])) });
  }
  if (mode === 'cut') {
    // 2人: 場面の いろいろな 所で 切れる → のこった 人は 自由に → もどったら つづき。who 0 リーダー・1 家族
    const LIST = [[null, '外の物に、さわるな'], [null, '外って、広いの？'], [B.start, 'うるさいよ'], [K.wash, 'つながってた'], [K.wash, '使ったら、閉じて'], [K.drop, 'お引っ越し？'], [B.rope, '……二針'], [B.rope, '……六日、前です'], [B.rope, '一人もいないもん'], [B.kuga, '……歩いてた？'], [B.kuga, '呼ぶやつ。毎日'], [B.kuga, '声が要ります'], [B.kuga, '……ごはんですよ'], [B.kuga, '……父ちゃん。'], [B.kuga, '……おそいよ'], [B.kuga, '冷めますよ'], [B.call, 'なんて書くの'], [B.call, '……放すの？'], [K.flown, 'へたな字だ'], [K.flown, 'なべのふただ'], [B.kite, 'なに、ここ'], [B.kite, '手紙だ。'], [K.norun, '……聞いてるの'], [K.norun, '……上がって行った'], [B.eater, '六十一人'], [B.eater, '四十四……'], [B.eater, '……そうか'], [B.eater, '……いい栓だね'], [K.shelf, '見てない'], [K.shelf, 'おかみが、お会い'], [K.shelf, 'お弁当、できてますよ']];
    for (const who of [0, 1]) for (const [f, txt] of LIST) {
      const at0 = `${who ? '家族' : 'リーダー'} ${txt}`, w = fixedWorld(18316, { offline: false }), a = await person(w, 'ソラ', UPTO(f)), b = await person(w, 'ママ'); await joinParty(w, a, b); const l = [a, b]; answers(a, YES); answers(b, YES); let hit = false; const x = l[who], om = x.onMsg;
      x.onMsg = (m) => { om(m); if (!hit && m.t === 'script' && JSON.stringify(m.steps).includes(txt)) { hit = true; cut(x); } };
      const nx = NEXT.findIndex(([k]) => !a.s.char.flags[k]); for (let k = nx; k < NEXT.length && !hit; k++) { if (a.s.char.flags[NEXT[k][0]]) continue; try { await NEXT[k][1](l, { max: 4000 }); } catch (e) { if (!hit) throw e; } } assert.ok(hit, txt);
      const rest = l[1 - who], tx = rest.msgs.filter((m) => m.t === 'toast' && m.text.includes('通信がとぎれた')).map((m) => m.text); assert.deepEqual(tx, [`${x.name}の通信がとぎれた…\nもどってくるまで、少し待ってね`], at0); await until(w, [rest], () => !rest.s.busy, 6000); assert.ok(!rest.s.busy, `${at0}: のこった 人は 自由に`); assert.ok(stands(rest), `${at0} ${rest.s.map} ${at(rest)}`); l[who] = await back(x); answers(l[who], YES); await quiet(w, l); for (const q of l) assert.ok(!q.s.busy, `${at0} もどった 後`);
      const r = await whole(l, { loose: true }); assert.ok(r.c.flags[B.act2], `${at0}: つづき`); assert.ok(!w.runs.size, at0);
    }
    print({ cut: LIST.length * 2 });
  }
  if (mode === 'lose') {
    for (const [id, f] of [[C18B_BATTLE.tsuna, B.rope], [C18B_BATTLE.koe, B.eater]]) { const w = fixedWorld(18320), b = await person(w, 'ソラ', C18A_LINE); let n = 0; const r = await whole([b], { lose: (k) => k === id && n++ === 0 }); assert.equal(r.stop, f); assert.ok(!b.s.busy && !w.runs.size && stands(b)); const r2 = await whole([b], { loose: true }); assert.ok(r2.c.flags[B.act2]); }
    print({ lose: 1 });
  }
  if (mode === 'auto') {
    // だれも 押さない「綱を、ゆるめる」・選ばない「外って、広いの？」でも 進む
    const w = fixedWorld(18330, { offline: false }), a = await person(w, 'ソラ', C18A_LINE), b = await person(w, 'ママ'); await joinParty(w, a, b); const mute = (q) => { const f = q.onMsg; q.onMsg = (m) => { const n = q.queue.length; f(m); const e = m.t === 'script' && m.steps.at(-1); if (e && (e[0] === 'together' || (e[0] === 'choice' && JSON.stringify(e).includes('広い')))) q.queue.length = n; }; };
    answers(a, YES); answers(b, YES); mute(a); mute(b); const t0 = w.now(); await NEXT[0][1]([a, b], {}); assert.ok(a.s.char.flags[B.start]); assert.ok(w.now() - t0 >= 45000); for (const f of UPTO(K.wash)) a.s.char.flags[f] = true; await NEXT[5][1]([a, b], {}); assert.ok(a.s.char.flags[B.rope]); for (const q of [a, b]) assert.ok(!q.s.busy); print({ auto: 1 });
  }
  if (mode === 'sees') {
    // リーダーが いない 間に 大事な 場面は 始まらない（need）・小さい 場面は 後で 見られる・待つ 所は 歩ける 所
    for (const [f, id, map, go] of [[B.kuga, 'c18b_call_event', 'sea', (b) => talkTo(b, 'sea', 'c18b_hata_n', 1)], [K.norun, 'c18b_top_event', W.b3, (b) => stepOn(b, 23, 16)], [B.eater, 'c18b_shelf_event', W.shelf, (b) => stepOn(b, 11, 13)], [K.shelf, 'c18b_home_event', W.r3, (b) => stepOn(b, 17, 4)]]) {
      const w = fixedWorld(18340), a = await person(w, 'ソラ', UPTO(f)), b = await person(w, 'ママ'); await joinParty(w, a, b); answers(a, [['行く', 1]]); answers(b, [['後にする', 1]]); await place(a, 'overworld', 50, 58); await place(b, map, map === 'sea' ? 23 : map === W.b3 ? 23 : map === W.shelf ? 11 : 17, map === 'sea' ? 42 : map === W.b3 ? 19 : map === W.shelf ? 14 : 8); await go(b); await quiet(w, [a, b]);
      const done = { c18b_call_event: K.dusk, c18b_top_event: K.won2, c18b_shelf_event: K.book, c18b_home_event: B.act2 }[id]; assert.ok(!a.s.char.flags[done], `${id} リーダーなしで 始まった`); assert.ok(CALLS18B[id].need, id); assert.ok(!b.s.busy && !a.s.busy);
    }
    const w = fixedWorld(18341), a = await person(w, 'ソラ', UPTO(B.start)), b = await person(w, 'ママ'); await joinParty(w, a, b); answers(a, YES); answers(b, YES); await place(a, 'overworld', 50, 58); await place(b, W.r1, 22, 35); await stepOn(b, 22, 33); await quiet(w, [a, b]); const c = a.s.char; assert.ok(c.flags[K.ship], '小さい 場面は 家族だけでも'); assert.ok(c.flags[lateFlag('c18b_r1_event')], '後で 見る 印');
    const n = a.msgs.length; answers(a, [['話だけ、見る', 0]]); await place(a, W.r1, 22, 34); await until(w, [a, b], () => saw(a, '船が、干してあるみたい', n), 2000); assert.ok(saw(a, '船が、干してあるみたい', n)); await quiet(w, [a, b]); assert.ok(!c.flags[lateFlag('c18b_r1_event')]); assert.ok(!a.s.busy);
    for (const [id, o] of Object.entries(CALLS18B)) { assert.ok(SCRIPTS[id], id); for (const map of Object.values(W)) { const p = typeof o.at === 'function' ? o.at({ map }) : o.at; if (!p || !MAPS[map].triggers.concat(MAPS[map].actions).some((t) => t.script === id)) continue; assert.ok(!isBlocked(MAPS[map], p[0], p[1], () => false), `${id} ${map} ${p}`); assert.ok(!MAPS[map].triggers.some((t) => t.script === id && p[0] >= t.x && p[0] < t.x + t.w && p[1] >= t.y && p[1] < t.y + t.h), `${id} 待つ 所が 線の 上`); } }
    for (const id of Object.keys(LATER18B)) assert.ok(SCRIPTS[id], id); print({ sees: 1 });
  }
  const go = async (w, b, id) => { const n = b.msgs.length; runScript(w, b.s, id); assert.ok(await quiet(w, [b]), id); assert.ok(!b.s.busy, id); return n; };
  if (mode === 'errand') {
    const w = fixedWorld(18360), b = await person(w, 'ソラ', [...UPTO(K.shelf), KA.d1, KA.d2, KA.d3, KA.d4, KA.d5, KA.d6]), c = b.s.char, sold = answers(b, [['預かる', 0], ['読んでいない', 0], ['座る', 0], ['入る', 0], ['鳴らす', 0]]); void sold;
    // より道1: 三本 → 返事 → クガ
    await go(w, b, 'c18b_x_kuga'); assert.ok(c.flags[K.pack]); for (const [id, f] of [['fq_galley_v1', K.l1], ['c8rd_last_host', K.l2], ['c17d_x_uki', K.l3]]) { assert.ok(SCRIPTS[id], id); const n = await go(w, b, id); assert.ok(c.flags[f], id); assert.ok(steps(b, n).length); await go(w, b, id); }
    await go(w, b, 'c18b_x_kuga'); assert.ok(c.flags[K.lend]); assert.ok(c.flags[G.megane]);
    // より道2: 物 3つ → 持ち主 → 札が へる → いす・前かけ
    for (const [id, f] of [['yellowumb', K.o1], ['whiteball', K.o2], ['starlamp', K.o3]]) { await go(w, b, `c18b_x_${id}`); assert.ok(c.flags[f], id); } for (const [id, f] of [['wxq_rui', K.r1], ['fq_ball_kid2', K.r2], ['elder', K.r3]]) { assert.ok(SCRIPTS[id], id); await go(w, b, id); assert.ok(c.flags[f], id); await go(w, b, id); }
    for (const f of [K.t1, K.t2, K.t3]) { await go(w, b, 'c18b_x_kuga'); assert.ok(c.flags[f], f); } assert.ok(c.flags[G.maekake]); assert.ok(saw(b, 'いい、いすだ')); let n = await go(w, b, 'c18b_x_desk'); assert.ok(saw(b, '三件', n) || saw(b, '三　', n) || saw(b, '「お返し　三件。」', n));
    // 黄色い かさは、雨の 日の かさの 用事の 前・最中・後の どれでも、町に 立って いる ルイに 話して 返せる。用事も そのまま 進む
    for (const [name, add] of [['前', []], ['最中', [WXQ.on]], ['後', [WXQ.done]]]) { const w2 = fixedWorld(18369), q = await person(w2, 'ソラ', [...UPTO(K.shelf), K.o1, ...add]), f = q.s.char.flags, l = MAPS.overworld.npcs.filter((e) => e.script === 'wxq_rui' && condOk(e.show, w2.hasFlagFn(q.s))); assert.equal(l.length, 1, name); await place(q, 'overworld', 50, 58); await talkTo(q, 'overworld', l[0].id); assert.ok(await quiet(w2, [q])); assert.ok(saw(q, '一本前のかさ'), name); assert.ok(f[K.r1], name); if (name === '最中') { answers(q, [['黄色い', '黄色']]); const m = q.msgs.length; await talkTo(q, 'overworld', l[0].id); assert.ok(await quiet(w2, [q])); assert.ok(steps(q, m).some((e) => e[0] === 'choice') || q.msgs.slice(m).some((e) => JSON.stringify(e).includes('どのかさを渡す')), '雨の日の 用事も できる'); } }
    // 後から 来た 家族も 1人 1つ
    const m = await person(w, 'ママ'); await joinParty(w, b, m); for (let i = 0; i < 2; i++) { runScript(w, m.s, 'c18b_x_kuga'); await quiet(w, [b, m]); } assert.ok(m.s.char.flags[G.megane] && m.s.char.flags[G.maekake]);
    n = await go(w, b, 'c18a_x_door7'); assert.equal(b.s.map, W.kuga); assert.ok(c.flags[K.door]); print({ errand: 1 });
  }
  if (mode === 'obi') {
    // 宝箱: 表の とおりの 物が 出る（装備は 入れない）
    { const w = fixedWorld(18362), b = await person(w, 'ソラ', UPTO(B.act2)), c = b.s.char, seen = []; for (const map of Object.values(W)) for (const q of MAPS[map].chests || []) { assert.ok(!q.was, `${map} ${q.id}: ${q.was} が かわって いる`); const want = C18B_CHESTS[q.id], gold = c.gold, own = () => (c.items || []).filter((e) => e.id === want.item).reduce((t, e) => t + (e.n || 1), 0), had = own(); b.s.map = map; w.openChest(b.s, q); assert.ok(await quiet(w, [b])); if (want.gold) assert.equal(c.gold - gold, want.gold, q.id); else assert.equal(own() - had, want.n, q.id); seen.push(q.id); } assert.deepEqual(seen.sort(), Object.keys(C18B_CHESTS).sort()); }
    // 綱の 帯（メバル）・まだ もらって いない コート（オルカ。第2幕の 一言の 後に つづく）: 家族 みんなに 1人 1つ・いなかった 人は 後で・切れても 二重に ならない
    for (const [id, item, flag, map, p, has, line] of [['c18b_x_mebaru', 'c18bf_obi', G.obi, W.kuga, [14, 19], B.call, '……帯に、なりました。'], ['c18a_orca_h', 'c18af_coat', C18A_GIFT.coat, HILL17D.map, [HILL17D.stand.x - 2, HILL17D.stand.y + 1], K.flown, 'すそは、見るな']]) {
      const many = (q) => [...(q.s.char.items || []).map((e) => [e.id, e.n || 1]), ...(q.s.char.gear || []).map((g) => [g.id || g, 1])].filter(([k]) => k === item).reduce((t, [, n]) => t + n, 0), is = (l, ...n) => l.forEach((q, i) => { assert.equal(many(q), n[i], `${id} ${q.name}`); assert.equal(!!q.s.char.flags[flag], !!n[i], q.name); });
      const ask = async (q, l) => { const n = q.msgs.length; runScript(q.world, q.s, id); assert.ok(await quiet(q.world, l)); return n; }, near = async (q, l) => place(q, map, ...p, 'up', { bots: l.filter((e) => e !== q) }), again = async (w, a, b) => { if (!partyOf(w, b.s)?.members.includes(a.s.id)) await joinParty(w, a, b); };
      if (item === 'c18bf_obi') { const w = fixedWorld(18363), b = await person(w, 'ソラ', UPTO(B.kuga)); await ask(b, [b]); is([b], 0); }
      { const w = fixedWorld(18364), a = await person(w, 'ソラ', UPTO(has)), b = await person(w, 'ママ'), c = await person(w, 'パパ'), l = [a, b, c]; await joinParty(w, a, b); await joinParty(w, a, c); await near(a, l); await near(b, l); await place(c, 'sea', 22, 33, 'up', { bots: [a, b] }); const n = await ask(a, l); assert.ok(saw(a, line, n)); is(l, 1, 1, 0); const m = await ask(a, l); assert.ok(!saw(a, line, m)); await near(c, l); await ask(c, l); is(l, 1, 1, 1); for (const q of l) await ask(q, l); is(l, 1, 1, 1); }
      if (item === 'c18bf_obi') { const w = fixedWorld(18365), a = await person(w, 'ソラ', UPTO(has)), b = await person(w, 'ママ'), l = [a, b]; await joinParty(w, a, b); for (const q of l) await near(q, l); b.s.conn.web = true; b.s.conn.maps = 18; b.s.conn.c18b = 0; await ask(a, l); is(l, 1, 0); b.s.conn.c18b = 1; await ask(b, l); is(l, 1, 1); }
      for (const k of [0, 1, 2, 4, 8]) for (const who of [0, 1]) { const w = fixedWorld(18366), a = await person(w, 'ソラ', UPTO(has)), b = await person(w, 'ママ'), l = [a, b]; await joinParty(w, a, b); for (const q of l) await near(q, l); runScript(w, a.s, id); for (let i = 0; i < k; i++) await step(w, l); cut(l[who]); for (let i = 0; i < 40; i++) await step(w, [l[1 - who]]); l[who] = await back(l[who]); assert.ok(await quiet(w, l)); await again(w, ...l); for (const q of l) { await ask(q, l); await ask(q, l); } is(l, 1, 1); }
    }
    print({ obi: 1 });
  }
  if (mode === 'side') {
    let t = 0; const w = fixedWorld(18361); let i = 0;
    for (const f of [B.start, B.rope, B.kuga, B.call, K.flown, B.kite, B.eater, K.shelf, B.act2]) {
      const b = await person(w, `ソラ${i++}`, UPTO(f)); answers(b, [['預かる', 1], ['座る', 0], ['上る', 1], ['下りる', 1], ['入る', 1], ['ついて行く', 2]]); const has = w.hasFlagFn(b.s);
      for (const id of [...Object.values(W), ...Object.values(M), 'sea', HILL17D.map]) for (const q of [...MAPS[id].npcs, ...(MAPS[id].actions || [])]) {
        if (!/^c18[ab]_x_|^c18a_(orca_h|buddy_h|robo|bento|kasa|hata|haha)/.test(q.script || '') || !condOk(q.show, has)) continue; const map = MAPS[id], same = [...(map.npcs || []), ...(map.actions || [])].filter((e) => e.script === q.script); assert.ok(same.some((e) => [[0, 1], [0, -1], [1, 0], [-1, 0], [0, 2], [0, 0]].some(([p, r]) => !isBlocked(map, Math.floor(e.x) + p, Math.floor(e.y) + r, has))), `${id} ${q.script} ${q.x},${q.y} の となりに 立てない`);
        if (/peddler/.test(q.script)) continue; const n = await go(w, b, q.script); if (/^c18b/.test(q.script)) assert.ok(steps(b, n).length, `${f} ${q.script} 何も 言わない`); clean(b, `${f} ${q.script}`, n); cast(b, `${f} ${q.script}`, n); t++;
      }
      // 宝箱
      if (f === B.act2) for (const id of Object.values(W)) for (const q of MAPS[id].chests) assert.ok(C18B_CHESTS[q.id] && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([p, r]) => !isBlocked(MAPS[id], q.x + p, q.y + r, has)), `${id} ${q.id}`);
    }
    // 港の 旗の 子は、いつも 1人だけ
    for (const f of [null, ...NEXT.map(([k]) => k)]) for (const night of [false, true]) { const fl = new Set([...UPTO(f), ...(night ? ['@night'] : [])]), has = (k) => fl.has(k), l = MAPS.sea.npcs.filter((q) => /^c18[ab]_hata/.test(q.id) && condOk(q.show, has)); assert.ok(l.length <= 1, `${f} ${l.map((q) => q.id)}`); for (const [re, id] of [[/c18[ab]_haruka/, M.top], [/kuga/, W.kuga], [/kuga/, W.b1], [/haruka/, W.r3], [/haruka/, W.kuga], [/haruka|kuga/, W.shelf]]) { const n = MAPS[id].npcs.filter((q) => re.test(q.id) && condOk(q.show, has)); assert.ok(n.length <= (id === W.shelf ? 2 : 1), `${f} ${id} ${n.map((q) => q.id)}`); } }
    print({ side: t });
  }
  if (mode === 'night') {
    // 夜の 声: 歩いて いる 時に 1回だけ・足は 止まらない・昼は なし
    const w = fixedWorld(18370), b = await person(w, 'ソラ', UPTO(B.call)); await place(b, W.r1, 22, 35); if (isNightFor(w, b.s)) { w.setClock?.(b.s.char, 'day'); } let n = b.msgs.length; if (!isNightFor(w, b.s)) { await stepOn(b, 22, 34); assert.ok(!saw(b, 'スピカ。……ノクト。', n), '昼'); }
    for (let i = 0; i < 40000 && !isNightFor(w, b.s); i++) await step(w, [b]); assert.ok(isNightFor(w, b.s)); await place(b, W.r1, 22, 36); n = b.msgs.length; await stepOn(b, 22, 35); assert.ok(!b.s.busy); assert.ok(saw(b, 'スピカ。……ノクト。', n)); const v = steps(b, n).filter((q) => q[0] === 'voice18'); assert.ok(v.length >= 3 && v.every((q) => q[2]?.delay >= 1500), JSON.stringify(v)); n = b.msgs.length; await stepOn(b, 22, 34); assert.ok(!saw(b, 'スピカ。……ノクト。', n), 'つづけては 出ない'); print({ night: v.length });
  }
  if (mode === 'old') {
    // 第1幕だけの 画面の 人: 新しい 場面は 始まらない・前からの 人の 用事は 動く・止まらない
    const w = fixedWorld(18380), b = await person(w, 'ソラ', UPTO(K.shelf)); Object.assign(b.s.conn, { web: true, maps: 18, c18b: false }); assert.ok(screenOld(b.s, 'c18b_side')); assert.ok(!screenOld(b.s, 'c18a_top')); b.s.char.flags[K.pack] = true; b.s.char.flags[K.o1] = true; b.s.char.flags[K.o3] = true;
    for (const id of ['fq_galley_v1', 'c8rd_last_host', 'c17d_x_uki', 'wxq_rui', 'elder', 'c18a_x_door7', 'c18b_call_event', 'c18b_x_kuga', 'c18a_orca_h', 'c17d_ship']) await go(w, b, id); for (const f of [K.l1, K.l2, K.l3, K.r1, K.r3]) assert.ok(!b.s.char.flags[f], f); assert.ok(b.msgs.some((m) => m.t === 'toast' && /開き直/.test(m.text)));
    delete b.s.char.flags[B.start]; for (const f of C18B_LINE) delete b.s.char.flags[f]; await place(b, M.top, TP.stand.x, TP.line.y + 2); await talkTo(b, M.top, 'c18b_haruka_t', 0); await quiet(w, [b]); assert.ok(!b.s.char.flags[B.start]); assert.ok(!b.s.busy); print({ old: 1 });
  }
  if (mode === 'acts') {
    // 幕の 見分け（shared/screen-maps.js）: 第1幕の 時から 開いた ままの 画面は、章の 番号 18 だけを 答える → 第1幕まで
    const hello = (b, m) => { b.conn.web = true; b.send({ t: 'hello', pw: '', ...m }); }, told = (b, n) => b.msgs.slice(n).some((m) => m.t === 'toast' && /開き直/.test(m.text));
    const ids = [...new Set([...Object.keys(MAPS), ...Object.keys(SCRIPTS)])].filter((id) => /^c(1[89]|[2-9]\d)[b-z]_/.test(id)); assert.ok(ids.length > 100);
    { const b = new Bot(fixedWorld(18381), 'ソラ'); for (const [m, old] of [[{ maps: 18 }, true], [{ maps: 18, c18b: 0 }, true], [{ maps: 18, ...knownActs() }, false], [{ maps: 17, c18b: 1 }, false], [{ maps: 18 }, true]]) { hello(b, m); for (const id of ids) assert.equal(screenOld(b.s, id), old || !knownActs()[id.slice(0, 4)], `${id} ${JSON.stringify(m)}`); assert.equal(screenOld(b.s, 'c18a_top'), m.maps < 18); } assert.equal(knownActs().c18b, 1); assert.ok(ids.every((id) => SCREEN_ACTS.includes(id.slice(0, 4))), '幕の 表（screen-maps.js の ACT_OPEN）に 1行'); }
    const S = [[null, 'c18b_start_event', M.top, TP.stand.x, TP.line.y + 2, []], [B.kuga, 'c18b_call_event', 'sea', 23, 42, []], [B.call, 'c18b_kite_event', 'sea', 23, 42, []], [K.shelf, 'fq_galley_v1', 'sea', 23, 42, [K.pack]], [K.shelf, 'c17d_x_uki', 'sea', 23, 42, [K.pack]], [K.shelf, 'elder', 'sea', 23, 42, [K.o3]], [B.act2, 'c18a_x_door7', 'sea', 23, 42, []]];
    const acts = (c) => JSON.stringify(Object.keys(c.flags).filter((k) => /c18(b_|_act2)/.test(k)).sort()), dirty = (b, n) => steps(b, n).some((q) => /c18b/.test(JSON.stringify(q)));
    for (const [f, id, map, x, y, more] of S) {
      // 1人: 始まらない・印は つかない・知らせが 出る・動ける
      { const w = fixedWorld(18382), b = await person(w, 'ソラ', [...UPTO(f), ...more]); hello(b, { maps: 18 }); answers(b, YES); await place(b, map, x, y); const n = b.msgs.length, was = acts(b.s.char); runScript(w, b.s, id); assert.ok(await quiet(w, [b]), id); assert.equal(acts(b.s.char), was, id); assert.ok(!dirty(b, n), id); assert.ok(told(b, n), `${id} 知らせ`); assert.ok(!b.s.busy && b.s.map === map, id); }
      // 家族だけ 古い: リーダーには 始まる・古い 画面には 1段も 行かない・止まらない・元の 所
      { const w = fixedWorld(18383), a = await person(w, 'ソラ', [...UPTO(f), ...more]), c = await person(w, 'ママ'); await joinParty(w, a, c); hello(c, { maps: 18 }); hello(a, { maps: 18, ...knownActs() }); answers(a, YES); await place(c, map, x, y + 1, 'up', { bots: [a] }); await place(a, map, x, y, 'up', { bots: [c] }); const n = a.msgs.length, k = c.msgs.length; runScript(w, a.s, id); assert.ok(await quiet(w, [a, c]), id); assert.ok(steps(a, n).length, id); assert.equal(steps(c, k).length, 0, `${id} 家族`); assert.ok(!c.s.busy && !a.s.busy && c.s.map === map, id); }
      // リーダーだけ 古い: need の 場面は 始まらない・リーダーには 1段も 行かない
      { const w = fixedWorld(18384), a = await person(w, 'ソラ', [...UPTO(f), ...more]), c = await person(w, 'ママ'); await joinParty(w, a, c); hello(a, { maps: 18 }); hello(c, { maps: 18, ...knownActs() }); answers(c, YES); await place(c, map, x, y + 1, 'up', { bots: [a] }); await place(a, map, x, y, 'up', { bots: [c] }); const k = a.msgs.length, was = acts(a.s.char); runScript(w, c.s, id); assert.ok(await quiet(w, [a, c]), id); assert.ok(/^c18b_/.test(id) ? !steps(a, k).length : !dirty(a, k), `${id} リーダー`); assert.ok(!a.s.busy && !c.s.busy && a.s.map === map, id); if (CALLS18B[id]?.need) assert.equal(acts(a.s.char), was, `${id} need`); }
    }
    // 後で 見る: 古い 画面の 間は 聞かない（印は のこる）→ 開き直したら 聞く
    const w = fixedWorld(18385), b = await person(w, 'ソラ', UPTO(B.start)), fl = lateFlag('c18b_start_event'); b.s.char.flags[fl] = true; hello(b, { maps: 18 }); answers(b, [['見る', 0]]); await place(b, M.top, TP.stand.x, TP.line.y + 2); let n = b.msgs.length; await step(w, [b], 60); assert.equal(steps(b, n).length, 0); assert.ok(b.s.char.flags[fl]);
    hello(b, { maps: 18, ...knownActs() }); n = b.msgs.length; await until(w, [b], () => !b.s.char.flags[fl], 4000); assert.ok(steps(b, n).length > 5); await quiet(w, [b]); assert.ok(!b.s.busy);
    // 第2幕の 地図に いた 人が、古い 画面で 開いた: 入れずに 知らせる（データは そのまま）
    { const w2 = fixedWorld(18386, { offline: false }), q = await person(w2, 'ソラ', UPTO(B.kuga)); await place(q, W.kuga, 14, 17); const id = q.s.char.id; w2.disconnect(q.s, q.conn); await step(w2, [], 6000); const z = new Bot(w2, 'ソラ'); hello(z, { maps: 18 }); z.send({ t: 'play', id }); assert.ok(z.msgs.some((m) => m.t === 'kicked' && /開き直/.test(m.text))); assert.ok(!z.s.inWorld); hello(z, { maps: 18, ...knownActs() }); z.send({ t: 'play', id }); assert.ok(z.s.inWorld); assert.equal(z.s.map, W.kuga); }
    print({ acts: S.length });
  }
  if (mode === 'after') {
    const { warpWorld, enterMap, useWarp } = await import('../tools/warp-table.mjs'), ctx = await warpWorld(), { c } = ctx, p = await person(fixedWorld(18390), 'ソラ', UPTO(B.act2)); Object.assign(c.flags, p.s.char.flags);
    for (const id of Object.values(W)) { for (const how of ['ルーラ', '羽']) { enterMap(ctx, id); const r = useWarp(ctx, how); assert.ok(r.ok && r.to?.[3], `${id} ${how} ${r.text}`); } for (const rec of [true, false]) for (const how of ['リレミト', '糸']) { enterMap(ctx, id, rec); const r = useWarp(ctx, how); assert.ok(r.ok && r.to?.[3], `${id} ${how} ${r.text}`); } }
    // どの マスからも 出られる（リレミト → 浜の 船の 口の 前・ルーラ → 町）。出た 所から 船の 山 → 頂 → 裏の はしご → 第2幕の 地図へ、歩いて もどれる（帆・つり合いの 板は、動かした 後の 形も）
    { const has = ctx.world.hasFlagFn(ctx.s), cells = {}; c.jobs = { ...c.jobs, mage: { lv: 10, b: 999 } }; c.job = 'mage';
      const walk = (m0, x, y) => { const m = MAPS[m0], seen = new Set([y * m.w + x]), q = [[x, y]]; while (q.length) { const [X, Y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = X + dx, v = Y + dy, k = v * m.w + u; if (u >= 0 && v >= 0 && u < m.w && v < m.h && !seen.has(k) && !(isBlocked(m, u, v, has) && isBlocked(m, u, v, () => true))) { seen.add(k); q.push([u, v]); } } } return seen; };
      for (const id of Object.values(W)) { const m = MAPS[id]; let n = 0; enterMap(ctx, id); for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { if (isBlocked(m, x, y, has) || m.warpAt?.has(y * m.w + x)) continue; n++; for (const how of n % 9 ? ['リレミト'] : ['リレミト', '糸', 'ルーラ', '羽']) { delete c.dungeonFrom; ctx.s.busy = null; Object.assign(ctx.s, { map: id, x: x + 0.5, y: y + 0.5 }); const r = useWarp(ctx, how); assert.ok(r.ok && r.to?.[3] && r.to[0] === (how === 'リレミト' || how === '糸' ? M.drift : 'overworld'), `${id} ${x},${y} ${how} ${r.text} ${r.to}`); } } cells[id] = n; assert.ok(n > 100, `${id} ${n}`); }
      Object.assign(ctx.s, { map: W.b2, x: 30.5, y: 38.5 }); const r = useWarp(ctx, 'リレミト'), got = new Set(), q = [[r.to[0], Math.floor(r.to[1]), Math.floor(r.to[2])]]; while (q.length) { const [id, x, y] = q.shift(); if (got.has(id)) continue; got.add(id); const m = MAPS[id], ok = walk(id, x, y); for (const d of m.warps) if (/^c18/.test(d.to.map) && condOk(d.show, has) && ok.has(d.y * m.w + d.x)) q.push([d.to.map, Math.floor(d.to.x), Math.floor(d.to.y)]); }
      for (const id of Object.values(W)) assert.ok(got.has(id), `${id} へ 歩いて もどれない ${[...got]}`); console.error(JSON.stringify(cells)); }
    for (const [id, x, y] of [[W.r2, 9, 33], [W.kuga, 14, 17], [W.b2, 30, 38], [W.shelf, 11, 11]]) { const w2 = fixedWorld(18391, { offline: false }), q = await person(w2, 'ソラ', UPTO(B.act2)); await place(q, id, x, y); await step(w2, [q], 200); w2.disconnect(q.s, q.conn); await step(w2, [], 6000); assert.ok(!w2.sessions.size); const n = await back(q); await quiet(w2, [n]); assert.equal(n.s.map, id); }
    // 浜の ドア ⇔ 札の 家
    const w = fixedWorld(18392), b = await person(w, 'ソラ', UPTO(B.kuga)); answers(b, [['入る', 0]]); const d = DP.doors[6]; await place(b, M.drift, d.x, d.y + 1); await examine(b, d.x, d.y); await quiet(w, [b]); assert.equal(b.s.map, W.kuga); await stepOn(b, 3, 2); await quiet(w, [b]); assert.equal(b.s.map, M.drift); print({ after: 1 });
  }
}
if (process.argv[1].endsWith('c18b-story.mjs')) {
  await main(process.argv[2] || 'one');
  if (WALK.on && process.argv[2] !== 'late') walked18(['overworld → c18a_top', 'c18b_kuga → sea', 'sea → c18b_kuga'], [M.top, W.r1, W.r2, W.r3, null, W.kuga, W.b1, W.b2, W.b3, W.shelf]); process.exit(0); // 港とは ルーラで 行き来・クガの 家へは 場面で 入る
}
