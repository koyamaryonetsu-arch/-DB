// 第6部 第2章 第1幕: 人・調べる 物・場面の 線・宝箱・しかけの 絵を 地図に 足す（物語の 係。c19a.js の attachC19a から 1行で よぶ）※ ネタバレ注意
//   立つ 所は c19a-rows.js の C19A_POS、絵の 名前は c19a-looks.js、台本は data/story-c19a*.js
import { npc, after, trig, act, chests } from './c16-kit.js';
import { HARUKA18 } from './c18a-names.js';
import { KUGA18, TSUGI18 } from './c18b-names.js';
import { TOWA18 } from './c18c-names.js';
import { C18B_MAP as WB } from './c18b-flags.js';
import { C18C_MAP as WC } from './c18c-flags.js';
import { C18D, C18D_MAP } from './c18d-flags.js';
import { C18D_MARK } from './c18d-names.js';
import { TN } from './c18d-spots.js';
import { C19A as C, C19A_MAP as W } from './c19a-flags.js';
import { C19A_MARK as K, HAKOBE19, TOYO19, TSUYU19, OKUMI19, KUSA19, OBAA19, NEMU19, C19A_CHESTS, C19A_CHEST_IDS } from './c19a-names.js';
import { C19A_POS as P, C19A_CHEST_SPOTS, PLAY19 } from './c19a-rows.js';
import { spr18d } from './c18d-looks.js';
import { spr19, P19 } from './c19a-looks.js';

const all = (m) => ({ x: 0, y: 0, w: m.w, h: m.h }), hide = (n, ...f) => { if (n) n.show = { ...(n.show || {}), not: [...(n.show?.not || []), ...f] }; };
const N = (m, id, name, p, look, script, show, o = {}) => m?.npcs.push(Object.assign(npc(`c19a_${id}`, name, [p.x, p.y], look, script, { show, ...o }), o.deco ? { deco: true } : {}, o.lift ? { lift: o.lift } : {}, o.noShadow ? { noShadow: true } : {}));
const thing = (m, id, name, p, look, script, show, o = {}) => N(m, id, name, p, look, script, show, { solid: false, ...o });
const q = (x, y) => ({ x, y }), items = (m, id, l, show) => { for (const [x, y, w = 1] of l) for (let i = 0; i < w; i++) act(m, x + i, y, `c19a_x_${id}`, show); };
// 町の 食堂の 前（題の 後の トワ・ハルカ）
export const CAFE19 = { towa: q(TN.mohei.x + 1, TN.mohei.y + 1), haruka: q(TN.mohei.x - 1, TN.mohei.y + 2) };

// 板の 絵の 矢じるしは、画面で 見えて いる 向き（L・R は しかけの 名前）
const way = (r, j, d) => { const p = Object.values(r.arms).find((a) => a.joint === j.id && a.side === d)?.path[0]; if (!p) return d; const x = p[0] - j.at[0], y = p[1] - j.at[1]; return Math.abs(x) > Math.abs(y) ? (x < 0 ? 'L' : 'R') : y < 0 ? 'U' : 'D'; };
export function attachPeople19a(maps) {
  const [dock, sea, t1, t2, t3, a1, a2, a3] = [W.dock, W.sea, W.t1, W.t2, W.t3, W.a1, W.a2, W.a3].map((id) => maps[id]), town = maps[WC.town], edge = maps[WC.edge], top = maps[C18D_MAP.top], DP = P[W.dock], [T1, T2, T3, A1, A2, A3] = [W.t1, W.t2, W.t3, W.a1, W.a2, W.a3].map((k) => P[k]);
  // ───── しかけの 絵: 袋・育った 草・分かれ道の 板 ─────  袋と 草は 絵だけ（台本は 無し。しらべると world/c19a-play.js の touchSeed が 受ける）
  for (const [id, b] of Object.entries(PLAY19)) {
    const m = maps[id], deco = (k, p, look, show, { script = '', ...o } = {}) => thing(m, k, 'しかけ', p, look, script, show, { deco: true, noShadow: true, ...o });
    for (const s of b.seeds || []) deco(`bag_${s.id}`, q(...s.home), P19.bag(s.kind), after(`@h19:${s.id}`));
    for (const s of b.soils || []) for (const k of ['h', 'l', 'f']) for (const e of ['a', 'b']) { const both = k === 'f' && s.fit === 'f'; if (both ? e === 'a' : true) deco(`g_${s.id}${k}${e}`, q(...s[e]), P19.grow(k), after(`@g19:${s.id}:${k}${both ? '' : `:${e}`}`)); if (both && e === 'b') deco(`g_${s.id}${k}b`, q(...s.b), P19.grow(k), after(`@g19:${s.id}:${k}`)); }
    for (const r of b.runs || []) for (const j of r.joints) for (const d of ['L', 'R']) deco(`ita_${j.id}${d}`, q(j.box.x, j.box.y), P19.board(way(r, j, d)), after(`@b19:${j.id}:${d}`), { script: 'c19a_x_itab' });
  }
  // ───── 0 うろ → 町の 下 ─────  ハルカは この 後 ずっと いっしょ（それぞれの 地図に いる）
  const hk = (m, id, p, show, dir = 'down', script = 'c19a_t_haruka') => N(m, id, HARUKA18, p, 'c18a_haruka', script, show, { dir, solid: false });
  if (top) { const o = top.npcs.find((n) => n.id === 'c18d_haruka_u'); hide(o, C18D.act4); if (o) N(top, 'haruka_u', HARUKA18, q(Math.floor(o.x), Math.floor(o.y)), o.sprite, 'c19a_start0_event', after(C18D.act4, K.neta), { dir: 'up', solid: false }); }
  hk(dock, 'haruka_d', DP.haruka, after(K.neta, C.start), 'down', 'c19a_start_event'); hk(t1, 'haruka_t1', q(T1.hakobe.x + 1, T1.hakobe.y + 3), after(K.t1, C.act1), 'left'); hk(t2, 'haruka_t2', q(T2.hakobe.x + 3, T2.hakobe.y - 1), after(K.t5, C.act1), 'left'); hk(t3, 'haruka_t3', q(T3.boss.x + 2, 19), after(K.t5, C.act1), 'up'); hk(a1, 'haruka_a1', q(A1.tsuyu.x + 3, A1.tsuyu.y + 1), after(K.a1, C.act1), 'left'); hk(a2, 'haruka_a2', q(A2.arrive.x + 3, A2.arrive.y - 1), after(K.a4, C.act1), 'up'); hk(a3, 'haruka_a3', q(36, 24), after(K.a4, C.act1), 'up');
  N(dock, 'kuga', KUGA18, DP.kuga, spr18d('kuga', '_sit'), 'c19a_t_kuga', after(K.neta), { dir: 'right' }); for (const n of maps[WB.kuga]?.npcs || []) if (/^c18b_kuga/.test(n.id)) hide(n, '@kug19'); if (top) hide(top.npcs.find((n) => n.id === 'c18d_kuga_u'), K.neta); // 家族の だれかが 船着き場に いる 間だけ、札の 家から いなく なる（前からの 用事は 札の 家で）
  thing(dock, 'fune', '舟', q(DP.boat.x, DP.boat.y + 1), P19.boat('up'), 'c19a_x_fune', after(K.neta), { deco: true, noShadow: true }); items(dock, 'fune', [[12, 14, 2]], after(K.neta, C.start)); thing(dock, 'naga', '長ぐつ', { x: DP.kuga.x + 1, y: DP.kuga.y }, P19.naga, 'c19a_x_naga', after(C.start, C.act1)); thing(dock, 'nagah', '長ぐつ', { x: DP.kuga.x + 1, y: DP.kuga.y }, P19.nagahana, 'c19a_x_naga', after(C.act1));
  trig(dock, 'c19a_start_event', { x: 7, y: 12, w: 12, h: 1 }, after(K.neta, C.start)); items(dock, 'kui', [[8, 12]]); items(dock, 'ita', [[11, 13], [14, 13]]); items(dock, 'kabe', [[6, 10], [19, 10]]);
  // ───── 2・6 根の 海 ─────
  trig(sea, 'c19a_umi_event', all(sea), after(C.start, K.umi)); items(sea, 'kane', [[46, 39, 3], [46, 40, 3], [46, 41, 3]], after(K.umi)); items(sea, 'ne', [[36, 48, 5], [55, 46, 6], [52, 34, 2], [44, 27, 3], [36, 47, 5], [55, 45, 6]], after(K.umi)); items(sea, 'sen', [[46, 63, 4], [46, 62, 4]], after(K.umi, K.nami));
  for (const m of [sea, dock, town, edge]) if (m) trig(m, 'c19a_kaeri_event', all(m), after([C.tane, C.ame], C.act1));
  // ───── 3 種の 島 ─────
  trig(t1, 'c19a_hama_event', all(t1), after(C.start, K.t1)); trig(t1, 'c19a_tsuchi_event', T1.tsuchi, after(K.t1, K.t2)); trig(t1, 'c19a_fuusen_event', T1.fuusen, after(K.t2, K.t3)); const wide = (r) => ({ ...r, x: 10, w: 30 });
  trig(t2, 'c19a_kadan_event', wide(T2.hana), after(K.t1, K.t4)); trig(t2, 'c19a_kadan_event', wide(T2.kyou), after(K.t1, K.t4)); trig(t2, 'c19a_kyou_event', wide(T2.kyou), after(K.t4, K.t5)); trig(t3, 'c19a_neko_event', T3.bossTrig, after(K.t5, C.tane)); trig(t3, 'c19a_neko_event', all(t3), after(C.taneBoss, C.tane)); for (const m of [t1, t2]) trig(m, 'c19a_neko_event', all(m), after(K.tmai, C.tane));
  N(t2, 'kusa', KUSA19, T2.hakobe, spr19('hakobe', '_kusa'), 'c19a_t_hakobe', after(K.t1, K.t4), { dir: 'left' }); N(t2, 'hakobe', HAKOBE19, T2.hakobe, spr19('hakobe', '_kusa'), 'c19a_t_hakobe', after(K.t4, C.tane), { dir: 'left' }); N(t2, 'hakobe_a', HAKOBE19, T2.hakobe, spr19('hakobe', '_haku'), 'c19a_t_hakobe', after(C.tane), { dir: 'left' });
  N(t1, 'okumi', OKUMI19, T1.okumi, spr19('okumi', '_tarai'), 'c19a_t_okumi', after(K.t1, ['@okum19', C.act1]), { dir: 'left' }); N(t1, 'okumi_n', OKUMI19, T1.okumi, spr19('okumi', '_tarainure'), 'c19a_t_okumi', after([K.t1, C.act1], '@okum19'), { dir: 'left' }); N(a1, 'okumi_a', OKUMI19, q(27, 41), spr19('okumi', '_tarai'), 'c19a_t_okumi', after('@okum19', C.act1), { dir: 'left' }); N(a1, 'okumi_an', OKUMI19, q(27, 41), spr19('okumi', '_tarainure'), 'c19a_t_okumi', after(['@okum19', C.act1]), { dir: 'left' }); // より道2の 間は 雨の 島に
  thing(t1, 'mi', '実の山', q(12, 37), P19.tane, 'c19a_x_mi', undefined); thing(t1, 'mi2', '実の山', q(33, 37), P19.tane, 'c19a_x_mi', undefined); thing(t1, 'ishi', '石', T1.ishi, 'c18x_c19ishi', 'c19a_x_ishi', undefined); thing(t1, 'hashira', '折れた帆柱', T1.hashira, P19.hashira, 'c19a_hashira_t', undefined);
  thing(t1, 'fudab', '札', q(PLAY19[W.t1].seeds[0].home[0] + 1, PLAY19[W.t1].seeds[0].home[1]), P19.chigau, 'c19a_x_fukuro', undefined); items(t1, 'koke', [[10, 13, 3], [24, 13, 3]]);
  const beds = [14, 18, 22, 26, 30, 34, 38, 42], X = [15, 26, 32]; beds.forEach((y, i) => X.forEach((x, k) => { const id = i === 0 ? 'fudaf' : i === 4 && k === 1 ? 'fudat' : i === 7 ? 'fudan' : (i + k) % 2 ? 'fudaf' : 'fudan'; items(t2, id, [[x, y, k ? 4 : 6], [x, y + 1, k ? 4 : 6]], after(C.start, K.tmai)); items(t2, 'kadan', [[x, y, k ? 4 : 6], [x, y + 1, k ? 4 : 6]], after(K.tmai)); thing(t2, `fd${i}${k}`, '札', { x: x + 1 + (i % 2), y: y + 1.15 }, P19.fuda, `c19a_x_${id}`, undefined, { deco: true, noShadow: true }); }));
  items(t2, 'ie', [[33, 7, 5]]); items(t2, 'ido', [[T2.ido.x, T2.ido.y - 1]]); thing(t2, 'idooke', '井戸のおけ', T2.ido, P19.oke, 'c19a_x_ido', undefined); thing(t2, 'kusay', '抜いた草', q(18, 28), 'c18x_c19kusa', 'c19a_x_kusay', undefined);
  thing(t2, 'ippon', '草', T2.ippon, P19.ha, 'c19a_x_ippon', { not: [K.tmai] }, { noShadow: true }); thing(t2, 'hana', '白い小さな花', T2.ippon, P19.hana, 'c19a_x_hana', after(C.tane), { noShadow: true }); thing(t2, 'suteta', 'おけ', q(T2.hakobe.x + 2, T2.hakobe.y), P19.oke, 'c19a_x_suteta', after(C.tane));
  thing(t3, 'ana', '根の穴', T3.ana, P19.ana, 'c19a_x_ana_t', after(C.tane), { noShadow: true }); thing(t3, 'kabu', 'かぶ', q(T3.ana.x + 2, T3.ana.y + 1), P19.kabu, 'c19a_x_kabu', after(C.tane)); thing(t2, 'yosefuda', '寄せてある札', q(24, 34), P19.fuda, 'c19a_x_yosefuda', after(C.tane, K.fend));
  // ───── 4 雨の 島 ─────
  trig(a1, 'c19a_ame_event', all(a1), after(C.start, K.a1)); trig(a1, 'c19a_ha_event', { x: 5, y: 6, w: 2, h: 4 }, after(K.a1, K.a2)); act(a1, 22, 8, 'c19a_ha_event', after(K.a1, K.a2)); trig(a2, 'c19a_hara_event', A2.koshi, after(K.a1, K.a3)); trig(a2, 'c19a_hi_event', all(a2), after(K.a3, K.a4)); trig(a3, 'c19a_naga_event', A3.bossTrig, after(K.a4, C.ame)); trig(a3, 'c19a_naga_event', all(a3), after(C.ameBoss, C.ame)); for (const m of [a1, a2]) trig(m, 'c19a_naga_event', all(m), after(K.amai, C.ame));
  N(a1, 'obaa', OBAA19, A1.toyo, spr19('toyo'), 'c19a_t_toyo', after(K.a1, K.a3), { dir: 'right' }); N(a1, 'nemu', NEMU19, A1.tsuyu, spr19('tsuyu'), 'c19a_t_tsuyu', after(K.a1, K.a3), { dir: 'left' }); N(a2, 'toyo', TOYO19, A2.toyo, spr19('toyo', '_fukin'), 'c19a_t_toyo', after(K.a3, C.ame), { dir: 'right' }); N(a2, 'tsuyu', TSUYU19, q(A2.nemuru.x - 1, A2.nemuru.y + 1), spr19('tsuyu', '_sit'), 'c19a_t_tsuyu', after(K.a3, C.ame), { dir: 'left' }); N(a1, 'toyo_a', TOYO19, A1.toyo, spr19('toyo', '_yunomi'), 'c19a_t_toyo', after(C.ame), { dir: 'right' }); N(a1, 'tsuyu_a', TSUYU19, q(A1.utsuwa[0].x - 2, A1.utsuwa[0].y), spr19('tsuyu', '_nozoku'), 'c19a_t_tsuyu', after(C.ame), { dir: 'right' });
  A1.utsuwa.forEach((p, i) => thing(a1, `utsuwa_${i}`, '器', p, P19.utsuwa[i], 'c19a_x_utsuwa', after(C.ame, K.gend))); thing(a1, 'hashira', '石の柱', A1.hashira, P19.hashiraA, 'c19a_hashira_a', undefined);
  items(a1, 'mizu', [[14, 30, 2], [29, 30, 2]]); items(a1, 'itab', [[22, 16, 2], [22, 17, 2]]); items(a2, 'itab', [[22, 14, 2], [30, 14, 2]]); items(a3, 'itab', [[18, 25, 2], [32, 13, 2]]);
  items(a2, 'nahuda', [[8, 35, 4], [15, 35, 4]]); items(a2, 'haraita', [[33, 35, 3]]); items(a2, 'tsugi', [[A2.tsugi.x, A2.tsugi.y]]); thing(a2, 'yu', '湯わかし', q(17, 39), P19.yuwakashi, 'c19a_x_yu', undefined); thing(a2, 'nedoko_0', '寝台', A2.nedoko[0], P19.nedoko, 'c19a_x_nedoko', undefined); thing(a2, 'nedoko_1', '寝台', A2.nedoko[1], P19.nedoko2, 'c19a_x_nedoko2', undefined); thing(a2, 'tana', '棚', q(33, 37), P19.tana, 'c19a_x_tana', undefined); thing(a2, 'kuda', '管', q(37, 37), P19.kuda, 'c19a_x_kuda', undefined);
  thing(a2, 'fuse', 'ふせた茶わん', q(21, 42), 'c18x_c19fuse', 'c19a_x_fuse', after(C.ame)); items(a2, 'shizuku', [[24, 35, 5]], after(C.ame)); thing(a3, 'ana', '根の穴', A3.ana, P19.anaA, 'c19a_x_ana_a', after(C.ame), { noShadow: true });
  // ───── 6 の 後 ─────
  if (top) { hide(top.npcs.find((n) => n.id === 'c18d_towa_u'), C.act1); hide(top.npcs.find((n) => n.id === 'c18d_nigiri'), K.neta); const u = top.npcs.find((n) => n.id === 'c18d_towa_u'); if (u) thing(top, 'uwagi', '上着', q(Math.floor(u.x) - 1, Math.floor(u.y)), 'c18x_uwagi', 'c19a_x_uwagi', after(K.neta, C.act1)); items(top, 'suso', [[30, 27, 3]], after(C18D.act4)); }
  if (town) { N(town, 'towa_c', TOWA18, CAFE19.towa, spr18d('towa', '_sit'), 'c19a_t_towa', after(C.act1), { dir: 'left', solid: false }); hk(town, 'haruka_c', CAFE19.haruka, after(C.act1), 'right'); }
  // 町の ツギ（幹の 用事〈いびき〉が すんだ 後は 町に。それまでは 幹で 同じ 一言）・外に 着いた 種と 雨
  if (top) hide(top.npcs.find((n) => n.id === 'c18d_tsugi_u'), C.start); if (town) N(town, 'tsugi_c', TSUGI18, q(TN.seto.x + 2, TN.seto.y + 1), spr18d('tsugi'), 'c19a_t_tsugi', after([C.start, C18D_MARK.oo]), { dir: 'left' });
  if (maps.south) thing(maps.south, 'hatake_h', '石で囲んだ土', q(20, 37), 'c18x_c19ten', 'c19a_x_hatake_h', after(C.act1), { noShadow: true }); if (maps.c12c_village) thing(maps.c12c_village, 'hatake_k', '芽', q(16, 15), 'c18x_c19me', 'c19a_x_hatake_k', after(C.act1), { noShadow: true });
  // ───── 夜の 声・宝箱 ─────
  for (const [m, f] of [[sea, C.start], [t1, C.tane], [t2, C.tane], [t3, C.tane], [a1, C.ame], [a2, C.ame], [a3, C.ame]]) trig(m, 'c19a_x_night', all(m), after([f, '@night']));
  let n = 0; for (const [id, l] of Object.entries(C19A_CHEST_SPOTS)) { chests(maps[id], l, C19A_CHEST_IDS.slice(n, n + l.length), C19A_CHESTS); n += l.length; }
}
