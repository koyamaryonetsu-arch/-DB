// 第6部 第1章 第2幕: 人・調べる 物・場面の 線・宝箱を 地図に 足す（物語の 係。c18b.js の attachC18b から 1行で よぶ）※ ネタバレ注意
//   物の 絵と 通れない マスは 土地の 係（c18b-rows.js の *_ITEMS18B。id が 台本 c18b_x_<id> の 名前）。場面の 線・役者の 立つ 所は c18b-spots.js
//   ★ 大きい 場面は、かならず この 幕の id の 人・線から 始める（画面の 版が 古い 人は、前からの 人と 前からの 話だけ）
import { npc, after, trig, act, chests, gate } from './c16-kit.js';
import { T } from '../tiles.js';
import { HILL17D } from './c17d-names.js';
import { WXQ } from '../data/weather-quest.js';
import { C18A as A, C18A_MAP } from './c18a-flags.js';
import { HARUKA18 } from './c18a-names.js';
import { DP, TP } from './c18a-spots.js';
import { C18B as B, C18B_MAP as W } from './c18b-flags.js';
import { C18B_MARK as K, C18B_CHESTS, C18B_CHEST_IDS, KUGA18, SETO18, MEBARU18, ISAKI18, HATA18, HAHA18, TSUGI18 } from './c18b-names.js';
import { RP, KP18 as P, BP18, SP18 as H, PIER18 as Q } from './c18b-spots.js';
import { ROPE_ITEMS18B, KUGA_ITEMS18B, KUGA_WALL18B, SACK_MARKS18B, BOTTLE_ITEMS18B, SHELF_ITEMS18B, SHELF_WALL18B, ROPE_CHESTS18B, BOTTLE_CHESTS18B } from './c18b-rows.js';
import { attachPlay18b } from './c18b-play.js';

const N = (id, name, p, sprite, script, show, o = {}) => npc(id, name, [p.x, p.y], sprite, script, { show, ...o });
const all = (m) => ({ x: 0, y: 0, w: m.w, h: m.h });
const hide = (n, ...f) => { if (n) n.show = { ...(n.show || {}), not: [...(n.show?.not || []), ...f] }; }; // 前からの 人を、印の 後に 出さない
// 調べる 物: 足もとの マス（よこ w）ぜんぶから
const NO_TEXT = new Set(['back']); // back … 裏の 戸（kite まで ふたの たなの 後ろ・その後は 出入口）
const items = (m, l, own = {}) => { for (const q of l) { if (NO_TEXT.has(q.id) || own[q.id] === null) continue; const show = own[q.id]?.show || (q.flag || q.not || q.night ? after([...(q.flag ? [q.flag] : []), ...(q.night ? ['@night'] : [])], q.not) : undefined); for (let i = 0; i < q.w; i++) act(m, q.x - Math.floor((q.w - 1) / 2) + i, q.y, own[q.id]?.script?.(q) || `c18b_x_${q.id}`, show); } };

export function attachPeople18b(maps) {
  const [r1, r2, r3, kuga, b1, b2, b3, shelf] = [W.r1, W.r2, W.r3, W.kuga, W.b1, W.b2, W.b3, W.shelf].map((k) => maps[k]); if (!r1 || !shelf) return;
  // ───── 船の 山の 頂 ─────
  const top = maps[C18A_MAP.top], drift = maps[C18A_MAP.drift], hill = maps[HILL17D.map], sea = maps.sea, town = maps.overworld;
  hide(top.npcs.find((n) => n.id === 'c18a_haruka_n'), A.act1); // 第1幕の 人 → この 幕の 人（話は 同じ 物も 聞ける）
  top.npcs.push(N('c18b_haruka_t', HARUKA18, TP.haruka, 'c18a_haruka_out', 'c18b_start_event', after(A.act1, B.start)));
  // ───── 浜 ─────: 案内の 後、かさと びんが なくなる（絵は 地図の マス。砂に かわる）
  for (const [p, r] of [[DP.umbrella, 2], [DP.bottles, 1]]) for (let i = -r; i <= r; i++) gate(drift, { x: p.x + i, y: p.y }, drift.tiles[p.y * drift.w + p.x + i], T.C18A_SAND, B.start);
  drift.gateAt = new Map(drift.gates.map((g) => [g.y * drift.w + g.x, g])); drift.flip18 = true;
  // ───── 宙づりの 船団 ─────
  const hk = (m, id, p, show, dir = 'left') => m.npcs.push(N(id, HARUKA18, p, 'c18a_haruka', 'c18b_x_haruka', show, { dir, solid: false }));
  hk(r1, 'c18b_haruka_r1', RP[0].haruka, after(B.start, [B.kuga])); hk(r2, 'c18b_haruka_r2', RP[1].haruka, after(B.start, [B.kuga])); hk(r3, 'c18b_haruka_r3', RP[2].haruka0, after(B.start, [B.rope])); hk(r3, 'c18b_haruka_r3b', RP[2].haruka, after(B.rope, [B.kuga]));
  trig(r1, 'c18b_r1_event', RP[0].first, after(B.start, K.ship)); trig(r2, 'c18b_r2_event', RP[1].first, after(B.start, K.wash)); trig(r3, 'c18b_tsuna_event', RP[2].line, after(B.start, B.rope));
  trig(r3, 'c18b_house_event', RP[2].door, after(B.rope, B.kuga)); trig(kuga, 'c18b_house_event', all(kuga), after(B.rope, B.kuga));
  ROPE_ITEMS18B.forEach((l, i) => items([r1, r2, r3][i], l));
  // 場面 11 の 後: 町側の 道で 待つ 灯・裏の はしご
  const S = RP[2].seto, night = after(B.act2); r3.npcs.push(N('c18b_seto_n', SETO18, S, 'c18b_seto_hi', 'c18b_x_seto', night, { dir: 'right' }));
  [[-2, 0, 'a'], [-3, -1, 'b'], [-4, 0, 'a'], [-5, -1, 'b']].forEach(([a, b, k], i) => r3.npcs.push(N(`c18b_sail${i + 1}`, '帆守り', { x: S.x + a, y: S.y + b }, `c18b_homori_${k}_hi`, null, night, { dir: 'right', solid: false })));
  const F = RP[2].ladder; r3.scenery.push({ k: 'gladder', x: F.x + 0.5, y: F.y + 0.84, flag: K.shelf }); act(r3, F.x, F.y, 'c18b_x_ladderfoot', night);
  trig(r3, 'c18b_home_event', { x: 15, y: 3, w: 6, h: 2 }, after(K.shelf, B.act2)); trig(kuga, 'c18b_home_event', { x: 13, y: 3, w: 3, h: 3 }, after(K.shelf, B.act2)); // 普通の 道で もどった 時も
  // ───── 札の 家 ─────
  items(kuga, KUGA_ITEMS18B.filter((q) => !(q.id === 'bed' && q.not)), { lids: { script: (q) => (q.flag ? 'c18b_x_lids2' : 'c18b_x_lids') } }); items(kuga, KUGA_WALL18B.filter((q) => q.id !== 'window')); for (let i = -1; i < 2; i++) act(kuga, SACK_MARKS18B.x + i, SACK_MARKS18B.y, 'c18b_x_marks', after(B.kite));
  const until = (k, f) => { for (const s of kuga.scenery) if (s.k === k) s.not = f; }; until('pyumb', K.o1); until('pwball', K.o2); until('pstar', K.o3); // 預かった 物は なくなって、札だけ のこる
  for (const s of kuga.scenery) if (s.k === 'klids' && s.not) s.not = K.window; // 戸を 開ける 場面（6-2）で、たなが 動く 間は 役者
  const ku = (id, m, p, show, art = '', dir = 'down') => m.npcs.push(N(id, KUGA18, p, `c18b_kuga${art}`, 'c18b_x_kuga', show, { dir }));
  ku('c18b_kuga_n', kuga, P.kuga, after(B.kuga, [K.book])); ku('c18b_kuga_n2', kuga, P.kuga, after(B.act2)); ku('c18b_kuga_s', shelf, H.kuga, after(K.book, [B.act2]), '_sit');
  kuga.npcs.push(N('c18b_isaki_n', ISAKI18, { x: P.bed.x + 0.5, y: P.bed.y + 0.42 }, 'c18b_chichi_ne', 'c18b_x_father', after(B.kuga, B.call), { solid: false }), N('c18b_mebaru_n', MEBARU18, P.mate, 'c18b_nakama', 'c18b_x_mebaru', after(B.kuga), { dir: 'left' }), N('c18b_peddler', TSUGI18, P.peddler, 'c18b_gyosho', 'c18b_x_peddler', after(B.rope), { dir: 'left' }));
  for (const x of [P.bed.x, P.bed.x + 1]) act(kuga, x, P.bed.y, 'c18b_x_father', after(B.kuga, B.call));
  hk(kuga, 'c18b_haruka_k', P.haruka, after(B.kuga, [B.kite]), 'right'); hk(kuga, 'c18b_haruka_k2', P.haruka, after(B.act2), 'right');
  trig(kuga, 'c18b_window_event', all(kuga), after(K.flown, B.kite));
  // ───── びんの 山・上の たな ─────
  [b1, b2, b3].forEach((m, i) => { hk(m, `c18b_haruka_b${i + 1}`, BP18[i].haruka, after(K.norun, [K.book]), 'up'); items(m, BOTTLE_ITEMS18B[i]); });
  trig(b1, 'c18b_moon_event', all(b1), after(B.kite, K.norun)); trig(b3, 'c18b_top_event', BP18[2].line, after(B.kite, B.eater)); trig(shelf, 'c18b_shelf_event', all(shelf), after(B.eater, K.shelf));
  hk(shelf, 'c18b_haruka_s', H.haruka, after(K.book, [B.act2]), 'up');
  items(shelf, SHELF_ITEMS18B.filter((q) => q.id !== 'ladder')); items(shelf, SHELF_WALL18B); const L = SHELF_ITEMS18B.find((q) => q.id === 'ladder');
  act(shelf, L.x, L.y, 'c18b_home_event', after(K.shelf, B.act2)); act(shelf, L.x, L.y, 'c18b_x_ladder', { not: [K.shelf] }); act(shelf, L.x, L.y, 'c18b_x_ladder', after(B.act2));
  for (const s of H.shelves) for (let i = -3; i <= 3; i++) act(shelf, s.x + i, s.y, 'c18b_x_letter'); // かべの たな 3つ（手紙）
  // ───── 宝箱 ─────
  let n = 0; [...ROPE_CHESTS18B.map((l, i) => [[r1, r2, r3][i], l]), ...BOTTLE_CHESTS18B.map((l, i) => [[b1, b2, b3][i], l])].forEach(([m, l]) => { chests(m, l, C18B_CHEST_IDS.slice(n, n + l.length), C18B_CHESTS); n += l.length; });
  // ───── カモメ港の 桟橋 ─────
  if (sea) {
    for (const id of ['c18a_hata', 'c18a_haha', 'c18a_hata_n']) hide(sea.npcs.find((q) => q.id === id), B.kuga); // 旗の 子は、札の 家の 後は この 幕の 人（昼も 夜も いる）
    const wait = { solid: false };
    sea.npcs.push(N('c18b_hata_n', HATA18, Q.hata, 'c18b_ko', 'c18b_call_event', after(B.kuga, B.call), wait), N('c18b_hata_2', HATA18, Q.hata2, 'c18b_ko', 'c18b_x_hata', after(B.call), wait), N('c18b_haha_n', HAHA18, Q.haha, 'c18b_haha', 'c18b_x_haha', after(B.call), wait), N('c18b_isaki_p', ISAKI18, Q.isaki, 'c18b_chichi_sit', 'c18b_kite_event', after(B.call, K.flown), wait), N('c18b_isaki_2', ISAKI18, Q.isaki, 'c18b_chichi_sit', 'c18b_x_isaki', after(K.flown), wait),
      N('c18b_apron', 'くいの前かけ', { x: 29, y: 45 }, 'c18x_maekake', 'c18b_x_apron', after(B.kuga, B.call), wait));
  }
  // ───── 丘・ルミナの 町 ─────
  if (hill) hill.npcs.push(N('c18b_shavings', '草の上の木切れ', { x: HILL17D.stand.x + 2, y: HILL17D.stand.y + 2 }, 'c18x_kezuri', 'c18b_x_shavings', after(B.call), { solid: false }));
  const rui = town?.npcs.find((q) => q.id === 'wxq_rui'); if (rui) town.npcs.push({ ...rui, id: 'c18b_rui', show: after(B.kuga, WXQ.on) }); // 絵かきの ルイ: 雨の かさの 用事を 受けて いない 人にも いる
  attachPlay18b(maps); // しかけの 線・かご・布・山番（しかけの 係）
  // ───── 夜の 声 ─────（内側の 土地。家の 中・頂の 部屋は なし。歩いて いる 時に、画面にだけ 浮かぶ。1歩に 始まる 線は 1つ なので、いつも さいごに 足す）
  for (const m of [drift, ...[C18A_MAP.w1, C18A_MAP.w2, C18A_MAP.w3, C18A_MAP.w4].map((k) => maps[k]), top, r1, r2, r3, b1, b2, b3]) trig(m, 'c18b_x_night', all(m), after([B.start, '@night'], ['@yama18']));
}
