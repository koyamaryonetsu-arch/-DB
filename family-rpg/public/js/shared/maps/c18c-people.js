// 第6部 第1章 第3幕: 人・調べる 物・場面の 線・宝箱を 地図に 足す（物語の 係。c18c.js の attachC18c から 1行で よぶ）※ ネタバレ注意
//   物の 絵と 通れない マスは 土地の 係（c18c-rows.js の *_ITEMS18C。id が 台本 c18c_x_<id> の 名前）。立つ 所は c18c-spots.js、絵の 名前は c18c-looks.js
//   ★ 大きい 場面は、かならず この 幕の id の 人・線から 始める（画面の 版が 古い 人は、前からの 人と 前からの 話だけ）
//   年寄りの 帆守り（帆の 上）・巻き上げ機は しかけの 係（c18c-play.js）
import { npc, after, trig, act, chests } from './c16-kit.js';
import { C18B as B, C18B_MAP as WB } from './c18b-flags.js';
import { HARUKA18 } from './c18a-names.js';
import { SETO18, TSUGI18 } from './c18b-names.js';
import { RP, KP18 } from './c18b-spots.js';
import { C18C as C, C18C_MAP as W } from './c18c-flags.js';
import { C18C_MARK as K, C18C_CHESTS, C18C_CHEST_IDS, SHIP18C as SH, FOLK18C as FK, PORT18C as PT, TOWA18, HATOME18, MADO18, NARABI18, HATSUSE18, NAMARI18, MOHEI18 } from './c18c-names.js';
import { TN, ED, OK, GS, HL, WN, SL, TT, PIERC as Q } from './c18c-spots.js';
import { TOWN_ITEMS18C, SAIL_ITEMS18C, EDGE_ITEMS18C, TOWA_ITEMS18C, GUEST_ITEMS18C, HALL_ITEMS18C, WIN_ITEMS18C, TOP_ITEMS18C, HOLD_CHESTS18C, SAIL_CHESTS18C } from './c18c-rows.js';
import { spr18c } from './c18c-looks.js';
import { attachPlay18c } from './c18c-play.js';

const all = (m) => ({ x: 0, y: 0, w: m.w, h: m.h }), hide = (n, ...f) => { if (n) n.show = { ...(n.show || {}), not: [...(n.show?.not || []), ...f] }; }; // 前からの 人を、印の 後に 出さない
const N = (m, id, name, p, look, script, show, o = {}) => m?.npcs.push(npc(`c18c_${id}`, name, [p.x, p.y], look, script, { show, ...o }));
const thing = (m, id, name, p, look, script, show, o = {}) => N(m, id, name, p, look, script, show, { solid: false, ...o });
// 調べる 物: 足もとの マス（よこ w）ぜんぶから。reel … 巻き上げ機（しかけの 係）
const items = (m, l) => { for (const q of l) if (q.id !== 'reel') for (let i = 0; i < q.w; i++) act(m, q.x - Math.floor((q.w - 1) / 2) + i, q.y, `c18c_x_${q.id}`, q.flag || q.not ? after(q.flag ? [q.flag] : [], q.not) : undefined); };
const SEAT = ['yohei', 'inada', 'kasago', 'taizou', 'bungo', 'mebaru', 'sawara', 'haze', 'kanna', 'kozue', 'yonaga']; // いすの 並び（story-c18c-guest.js の SEAT と 同じ）

export function attachPeople18c(maps) {
  const [town, edge, s1, s2, s3, top, towa, guest, hall, win, hold] = ['town', 'edge', 's1', 's2', 's3', 'top', 'intowa', 'inguest', 'inhall', 'inwin', 'hold'].map((k) => maps[W[k]]); if (!town || !edge) return;
  const r3 = maps[WB.r3], kuga = maps[WB.kuga], sea = maps.sea, world = maps.overworld;
  const hk = (m, id, p, show, dir = 'down', art = '', script = 'c18c_t_haruka') => N(m, id, HARUKA18, p, `c18a_haruka${art}`, script, show, { dir, solid: false });
  const seto = (m, id, p, show, dir = 'down', art = '', script = 'c18c_t_seto') => N(m, id, SETO18, p, spr18c('seto', art), script, show, { dir });
  // ───── 0・1 町側の 道 → 町（案内は セト）─────
  hide(r3.npcs.find((n) => n.id === 'c18b_seto_n'), B.act2); for (let i = 1; i < 5; i++) hide(r3.npcs.find((n) => n.id === `c18b_sail${i}`), K.came); // 第2幕の 人 → この 幕の 人
  for (const m of [r3, kuga]) for (const n of m?.npcs || []) if (/^c18b_haruka/.test(n.id)) hide(n, K.came); // ハルカは いっしょに 町へ
  seto(r3, 'seto_g', RP[2].seto, after(B.act2, C.start), 'right', '_hi', 'c18c_start_event');
  for (const m of [town, edge]) trig(m, 'c18c_start_event', all(m), after(K.came, C.start)); // おかみの 前で 切れた 時
  seto(town, 'seto_n', TN.seto, after(C.start, C.guest)); seto(town, 'seto_n2', TN.seto, after(K.went, K.kane)); seto(town, 'seto_up', TN.setoUp, after(K.kane, C.act3), 'down', '_hi'); seto(town, 'seto_a', TN.seto, after(C.act3)); seto(edge, 'seto_e', ED.seto, after(C.guest, K.went), 'down', '_hi');
  N(towa, 'towa_n', TOWA18, OK.towa, spr18c('towa', '_nuu'), 'c18c_t_towa', after(C.start, K.kane));
  // ───── ハルカ ─────
  hk(guest, 'haruka_g', GS.wall, after(C.start, C.guest), 'right'); hk(edge, 'haruka_e', { x: ED.watch.x + 5, y: ED.watch.y }, after(C.guest, C.home)); hk(guest, 'haruka_g2', GS.wall, after(C.home, K.foot), 'right');
  hk(town, 'haruka_w', TN.window, after(K.foot, K.letter), 'up', '', 'c18c_window_event'); hk(top, 'haruka_p', TT.haruka, after(C.moth, C.act3), 'up', '_crouch', 'c18c_tear_event'); hk(town, 'haruka_a', TN.harukaA, after(C.act3));
  // ───── 2・3 客間・3人の 用 ─────
  const g = (k, p, show, dir, id = `${k}_g`, m = guest, script = `c18c_t_${k}_g`) => N(m, id, SH[k], p, spr18c(k), script, show, { dir, solid: false }), G = after(C.start, C.guest);
  for (const k of ['yohei', 'inada', 'kasago', 'bungo', 'haze']) g(k, GS[k], G, GS[k].x < GS.ring.x ? 'right' : 'left');
  for (const [k, p, own, done, at] of [['taizou', GS.taizou, 'pot', K.pot, { x: TN.pulley.x + 1, y: TN.pulley.y }], ['sawara', GS.sawaraN, 'knot', K.knot, TN.sawara], ['kozue', GS.kozue, 'say', K.say, TN.hall]]) {
    if (k === 'sawara') { g(k, p, after(C.start, K.blue), 'down', 'sawara_g', guest, 'c18c_blue_event'); g(k, p, after(K.blue, K.talk), 'down', 'sawara_g2'); } else g(k, p, after(C.start, K.talk), 'right');
    g(k, at, after(K.talk, done), k === 'kozue' ? 'up' : 'right', `${k}_t`, town, `c18c_${own}_event`); g(k, p, after(done, C.guest), 'down', `${k}_g3`);
  }
  for (const [k, p, m] of [['kanna', GS.kannaN, 'shelf'], ['yonaga', GS.yonagaN, 'floor']]) { g(k, p, after(C.start, K[m]), 'left', `${k}_g`, guest, `c18c_${m}_event`); g(k, p, after(K[m], C.guest), 'left', `${k}_g2`); }
  trig(guest, 'c18c_room_event', all(guest), after(C.start, K.room)); trig(guest, 'c18c_talk_event', all(guest), after([K.blue, K.shelf, K.floor], K.talk)); trig(guest, 'c18c_foot_event', all(guest), after(C.home, K.foot));
  for (const m of [town, edge]) trig(m, 'c18c_edge_event', all(m), after([K.pot, K.knot, K.say], C.guest));
  // ───── 4 しおり場の 夜（いすは、あとも だれも 片づけない）─────
  hide(kuga?.npcs.find((n) => n.id === 'c18b_mebaru_n'), C.guest);
  SEAT.forEach((k, i) => { const p = ED.chair(i); thing(edge, `isu_${i}`, 'いす', p, 'c18x_isu', 'c18c_x_isu', after(C.guest)); g(k, p, after(C.guest, K.went), 'down', `${k}_e`, edge, 'c18c_reply_event'); });
  const row = { x: ED.chairs.x, y: ED.row, w: ED.chairs.dx * (ED.chairs.n - 1) + 1, h: 1 }; trig(edge, 'c18c_reply_event', row, after(C.guest, K.went)); trig(edge, 'c18c_answer_event', row, after([K.y1, K.y2, K.y3], K.yend));
  thing(edge, 'fuda', 'たたんだ名札', { x: ED.chair(10).x + 1, y: ED.chair(10).y }, 'c18x_orinuno', 'c18c_x_fuda', after(K.went)); for (let i = 0; i < SEAT.length; i++) { const p = ED.chair(i); thing(edge, `ato_${i}`, 'くつの跡', { x: p.x, y: p.y + 2 }, i === 2 || i === 10 ? 'c18x_ato2' : 'c18x_ato', 'c18c_x_ato', after(K.went)); }
  // ───── 5 カモメ港 ─────
  if (sea) {
    trig(sea, 'c18c_pier_event', { x: Q.stand.x - 2, y: Q.stand.y - 1, w: 9, h: 3 }, after(K.went, C.home));
    for (const [k, dir] of [['yohei', 'down'], ['yonaga', 'left'], ['bungo', 'up'], ['kozue', 'up'], ['taizou', 'down'], ['kanna', 'left'], ['inada', 'right'], ['kasago', 'right'], ['mebaru', 'up'], ['haze', 'up'], ['sawara', 'up']]) g(k, Q[k], after(C.home), dir, `${k}_h`, sea, `c18c_t_${k}_h`);
    N(sea, 'ude_h', PT.ude, Q.ude, spr18c('ude'), 'c18c_t_ude_h', after(C.home), { solid: false, dir: 'right' }); thing(sea, 'flag_h', 'くいの旗', Q.hata, 'c18x_hatatate', 'c18c_x_hata', after(C.home)); thing(sea, 'ita_h', 'たなの板', Q.ita, 'c18x_ita', 'c18c_x_ita', after(C.home));
  }
  // ───── 帆の下の町の 人 ─────
  const f = (k, name, p, dir = 'down', show = after(C.start), m = town, id = `${k}_n`) => N(m, id, name, p, spr18c(k), `c18c_t_${k}`, show, { dir, solid: false });
  f('hatome', HATOME18, TN.hatome, 'left'); f('kassha', FK.kassha, TN.kassha); f('ichi', FK.ichi, TN.ichi, 'left'); f('nabe', FK.nabe, TN.nabe); f('haha', FK.haha, TN.haha, 'right'); f('ko', FK.ko, TN.ko, 'up'); f('ko2', FK.ko2, TN.ko2, 'right'); f('namari', NAMARI18, TN.namari, 'left');
  f('arai', FK.arai, TN.arai, 'down'); f('nuno', FK.nuno, TN.nuno, 'left'); f('tokei', FK.tokei, TN.tokei, 'right'); f('hatsuse', HATSUSE18, TN.hatsuse, 'down', after(C.start, K.yend)); f('narabi', NARABI18, TN.narabi); f('hi', FK.hi, TN.hi); f('homori', FK.homori, TN.homori, 'down', after(C.start, C.tear)); f('mohei', MOHEI18, HL.mohei, 'down', after(C.start), hall);
  f('mado', MADO18, TN.mado, 'down', after(C.start, K.foot)); f('mado', MADO18, WN.desk, 'down', after(C.window, C.tear), win, 'mado_h'); f('mado', MADO18, WN.desk, 'down', after(C.act3), win, 'mado_h2');
  thing(town, 'shoe', 'くつ', TN.shoe, 'c18x_kutsu', 'c18c_x_shoe', after(C.window, C.act3));
  // ───── 6〜8 ─────
  trig(town, 'c18c_window_event', { x: TN.window.x - 2, y: TN.window.y, w: 5, h: 2 }, after(K.foot, K.letter)); trig(town, 'c18c_window_event', all(town), after(K.letter, C.window)); trig(town, 'c18c_up_event', all(town), after(K.kane, K.up));
  // ───── 9〜12 帆の 上 ─────
  trig(s1, 'c18c_hill_event', all(s1), after(K.up, K.hill)); SL[0].names.forEach((r, i) => trig(s1, `c18c_n${i + 1}`, r, after(K.hill, K[`n${i + 1}`]))); trig(s2, 'c18c_n4', SL[1].names[0], after(K.hill, K.n4));
  N(s2, 'tsugi_n', TSUGI18, SL[1].tsugi, spr18c('tsugi'), 'c18c_tsugi', after(C.window)); trig(s3, 'c18c_moth_event', SL[2].bossTrig, after(K.up, C.moth));
  trig(top, 'c18c_tear_event', TT.trig, after(C.moth, C.tear)); trig(top, 'c18c_tear_event', all(top), after(C.tear, C.act3)); N(top, 'towa_p', TOWA18, TT.towa, spr18c('towa', '_ho'), 'c18c_tear_event', after(K.hand, C.act3), { dir: 'right', solid: false });
  // ───── 札の 家: ツギが 帆の 上に いる 間は、箱だけ ─────
  hide(kuga?.npcs.find((n) => n.id === 'c18b_peddler'), C.window); thing(kuga, 'hako', '切れ端の箱', KP18.peddler, 'c18x_kibako', 'c18c_t_hako', after(C.window));
  // ───── より道1の 後 ─────
  const night = after([K.yend, '@night']); N(edge, 'mohei_e', MOHEI18, ED.chair(4), spr18c('mohei', '_sit'), 'c18c_t_mohei_e', night, { solid: false }); N(edge, 'namari_e', NAMARI18, ED.chair(6), spr18c('namari', '_sit'), 'c18c_t_namari_e', night, { solid: false });
  const post = world?.npcs.find((n) => n.id === 'c8rd_last_host'); if (post) { thing(world, 'hatsuse_h', HATSUSE18, { x: post.x + 1, y: post.y }, spr18c('hatsuse'), 'c18c_t_hatsuse_h', after(K.yend), { dir: 'left' }); [2, 3].forEach((d) => thing(world, `hisu_${d}`, 'いす', { x: post.x + d, y: post.y }, 'c18x_isu', 'c18c_x_hisu', after(K.yend))); }
  // ───── 調べる 物・宝箱 ─────
  for (const [m, l] of [[town, TOWN_ITEMS18C], [edge, EDGE_ITEMS18C], [towa, TOWA_ITEMS18C], [guest, GUEST_ITEMS18C], [hall, HALL_ITEMS18C], [win, WIN_ITEMS18C], [top, TOP_ITEMS18C], ...[s1, s2, s3].map((q, i) => [q, SAIL_ITEMS18C[i]])]) items(m, l);
  let n = 0; for (const [m, l] of [[hold, HOLD_CHESTS18C], ...[s1, s2, s3].map((q, i) => [q, SAIL_CHESTS18C[i]])]) { chests(m, l, C18C_CHEST_IDS.slice(n, n + l.length), C18C_CHESTS); n += l.length; }
  attachPlay18c(maps); // しかけ（しかけの 係。宝箱の あと）
}
