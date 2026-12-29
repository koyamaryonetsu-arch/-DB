// 第6部 第2章 第2幕: 人・調べる 物・場面の 線・宝箱・しかけの 絵を 地図に 足す（物語の 係。c19b.js の attachC19b から 1行で よぶ）※ ネタバレ注意
//   立つ 所は c19b-rows.js の C19B_POS、絵の 名前は c19b-looks.js、台本は data/story-c19b*.js
import { npc, after, trig, act, chests } from './c16-kit.js';
import { HARUKA18 } from './c18a-names.js';
import { SETO18 } from './c18b-names.js';
import { FOLK18C, MOHEI18, TOWA18 } from './c18c-names.js';
import { C18C_MAP as WC } from './c18c-flags.js';
import { C19A, C19A_MAP as WA } from './c19a-flags.js';
import { HAKOBE19, OKUMI19, TOYO19 } from './c19a-names.js';
import { C19A_POS } from './c19a-rows.js';
import { spr18d } from './c18d-looks.js';
import { spr19 } from './c19a-looks.js';
import { C19B as C, C19B_MAP as W } from './c19b-flags.js';
import { C19B_MARK as K, SAE19, TOUJI19, ISHI19, YADO19, SHIO19, KAGO19, HADASHI19, C19B_CHESTS, C19B_CHEST_IDS } from './c19b-names.js';
import { C19B_CHEST_SPOTS, C19B_POS as P, PLAY19B } from './c19b-rows.js';
import { P19B, spr19b } from './c19b-looks.js';

const q = (x, y) => ({ x, y }), all = (m) => ({ x: 0, y: 0, w: m.w, h: m.h }), hide = (n, ...f) => { if (n) n.show = { ...(n.show || {}), not: [...(n.show?.not || []), ...f] }; };
// 帆の 下の町: 洗濯場・町の 入口の 灯（セト）・年寄りの 帆守りの 家の 窓の 前
export const WASH19 = q(13, 24), GATE19 = { seto: q(28, 46), hi: q(29, 46), abura: q(30, 46), ita: q(31, 46) }, MADOB19 = q(17, 22);
const CAFE = { towa: null, haruka: null }; // 食堂の 前の 卓（第1幕の CAFE19 と 同じ 所。attach の 時に 読む）
const N = (m, id, name, p, look, script, show, o = {}) => m?.npcs.push(Object.assign(npc(`c19b_${id}`, name, [p.x, p.y], look, script, { show, ...o }), o.deco ? { deco: true } : {}, o.lift ? { lift: o.lift } : {}, o.noShadow ? { noShadow: true } : {}));
const thing = (m, id, name, p, look, script, show, o = {}) => N(m, id, name, p, look, script, show, { solid: false, ...o });
const items = (m, id, l, show) => { if (m) for (const [x, y, w = 1] of l) for (let i = 0; i < w; i++) act(m, x + i, y, `c19b_x_${id}`, show); };

export function attachPeople19b(maps) {
  const [o1, o2, o3, k1, k2, k3] = [W.o1, W.o2, W.o3, W.k1, W.k2, W.k3].map((id) => maps[id]), [O1, O2, O3, K1, K2, K3] = [W.o1, W.o2, W.o3, W.k1, W.k2, W.k3].map((id) => P[id]), sea = maps[WA.sea], dock = maps[WA.dock], town = maps[WC.town], edge = maps[WC.edge];
  // ───── しかけの 絵: ふいご・石の 粒（何番目か）─────  絵だけ（しらべると world/c19b-play.js が 受ける）
  for (const [id, b] of Object.entries(PLAY19B)) {
    const deco = (k, name, [x, y], look) => thing(maps[id], k, name, q(x, y), look, '', undefined, { deco: true, noShadow: true });
    for (const f of b.fuigo || []) deco(f.id, 'ふいご', f.at, P19B.fui(f.dir));
    for (const s of b.ashi?.spans || []) s.stones.forEach((c, i) => deco(`ten_${s.id}${i}`, '石', c, P19B.ten(i + 1)));
  }
  // ───── 0・9 帆の 下の町 ─────
  const oldOf = (m, id) => m?.npcs.find((n) => n.id === id), towa = oldOf(town, 'c19a_towa_c'), hkc = oldOf(town, 'c19a_haruka_c');
  if (town && towa && hkc) {
    CAFE.towa = q(Math.floor(towa.x), Math.floor(towa.y)); CAFE.haruka = q(Math.floor(hkc.x), Math.floor(hkc.y));
    hide(towa, C19A.act1); hide(hkc, K.asa); const T = (id, art, script, show) => N(town, id, TOWA18, CAFE.towa, spr18d('towa', art), script, show, { dir: 'left', solid: false });
    T('towa_0', '_sit', 'c19b_start0_event', after(C19A.act1, K.asa)); T('towa_c', '_sit', 'c19a_t_towa', after(K.asa, C.act2)); T('towa_a', '_sit', 'c19a_t_towa', after(C.act2)); N(town, 'haruka_c', HARUKA18, CAFE.haruka, 'c18a_haruka', 'c19b_t_haruka', after(C.act2), { dir: 'right', solid: false });
    for (const id of ['c18d_seto_t', 'c18c_seto_up']) hide(oldOf(town, id), K.asa); N(town, 'seto_g', SETO18, GATE19.seto, spr18d('seto'), 'c19b_t_seto', after(K.asa, C.act2), { dir: 'right' }); N(town, 'seto_h', SETO18, GATE19.seto, spr18d('seto', '_kakou'), 'c19b_t_seto', after(C.act2), { dir: 'right' });
    thing(town, 'hi', '灯', GATE19.hi, P19B.akari, 'c19b_x_hi', after(K.asa)); thing(town, 'abura', '油の缶', GATE19.abura, P19B.abura, 'c19b_x_abura', after(K.asa)); thing(town, 'ita', '板', GATE19.ita, P19B.ita, 'c19b_x_ita', after(C.act2));
    items(town, 'arau', [[10, 26, 4]], after(K.asa, C.act2)); items(town, 'mihon', [[14, 26]], after(K.asa, C.act2)); items(town, 'tsuna', [[10, 26, 5]], after(C.act2)); items(town, 'aoi', [[50, 35], [50, 36], [50, 37], [50, 38]], after(C.act2)); items(town, 'madoie', [[16, 21, 2]], after(C.act2));
  }
  if (maps.overworld) thing(maps.overworld, 'dote_t', '綱', q(19, 112), P19B.shiwa, 'c19b_x_dote', after(C.act2), { noShadow: true });
  // ───── 1 船着き場・根の 海 ─────  ハルカは この 後 ずっと いっしょ（それぞれの 地図に いる）
  const hk = (m, id, p, show, dir = 'down', script = 'c19b_t_haruka') => N(m, id, HARUKA18, p, 'c18a_haruka', script, show, { dir, solid: false });
  if (dock) { const D = C19A_POS[WA.dock]; hk(dock, 'haruka_d', D.haruka, after(K.asa, C.start), 'down', 'c19b_start_event'); trig(dock, 'c19b_start_event', { x: 7, y: 12, w: 12, h: 1 }, after(K.asa, C.start)); items(dock, 'fune', [[12, 14, 2]], after(K.asa, C.start)); }
  if (sea) trig(sea, 'c19b_moya_event', { x: 0, y: 18, w: sea.w, h: 4 }, after(C.start, K.moya)); for (const m of [sea, dock, town, edge]) if (m) { trig(m, 'c19b_iki_event', all(m), after([C.oto, C.kemuri], C.act2)); m.triggers.sort((a, b) => /^c19b_\w+_event$/.test(b.script) - /^c19b_\w+_event$/.test(a.script)); } // 場面は、前からの 線（夜の 声など）より 先に
  // ───── 2〜4 音の 島 ─────
  const row = (m, y) => ({ x: 6, y, w: m.w - 12, h: 1 }), wide = (r, m) => ({ ...r, x: 6, w: m.w - 12 });
  trig(o1, 'c19b_oto_event', all(o1), after(C.start, K.o1)); trig(o1, 'c19b_te_event', row(o1, 36), after(K.o1, K.o2)); trig(o1, 'c19b_ashi_event', row(o1, 31), after(K.o2, K.o3)); trig(o1, 'c19b_ashi_event', { x: 15, y: 32, w: 5, h: 4 }, after(K.o2, K.o3)); trig(o2, 'c19b_ishi_event', { x: 33, y: 38, w: 9, h: 8 }, after(K.o1, K.o4)); trig(o2, 'c19b_ishi_event', O2.yuka, after(K.o1, K.o4)); trig(o2, 'c19b_yuka_event', O2.yuka, after(K.o4, K.yuka));
  trig(o3, 'c19b_nari_event', wide(O3.bossTrig, o3), after(K.o4, C.oto)); trig(o3, 'c19b_nari_event', all(o3), after(C.otoBoss, C.oto)); for (const m of [o1, o2]) trig(m, 'c19b_nari_event', all(m), after(K.shizuka, C.oto));
  hk(o1, 'haruka_o1', q(O1.arrive.x + 3, O1.arrive.y - 2), after(K.o1, C.act2), 'left'); hk(o2, 'haruka_o2', q(O2.koshi.x - 2, O2.koshi.y + 1), after(K.o1, C.act2), 'up'); hk(o3, 'haruka_o3', q(O3.arrive.x + 3, O3.arrive.y - 1), after(K.o4, C.act2), 'up');
  const H1 = q(27, 34), H2 = q(18, 37), man = (m, id, name, p, look, art, script, dir) => { N(m, id, name, p, spr19b(look, art), script, after(K.o1, C.oto), { dir }); N(m, `${id}_a`, name, p, spr19b(look, art), script, after(C.oto), { dir }); };
  man(o1, 'shio', SHIO19, O1.hori, 'shio', '_kuwa', 'c19b_t_shio', 'down'); man(o1, 'kago', KAGO19, O1.kago, 'kago', '', 'c19b_t_kago', 'right'); man(o1, 'ha', SHIO19, H1, 'hori_a', '', 'c19b_t_hori', 'down'); man(o1, 'hb', SHIO19, H2, 'hori_b', '', 'c19b_t_hori', 'right'); man(o2, 'hada', HADASHI19, O2.hadashi, 'hadashi', '', 'c19b_t_hadashi', 'down'); man(o2, 'hc', SHIO19, O2.hori, 'hori_c', '', 'c19b_t_hori', 'left');
  N(o2, 'sae', ISHI19, O2.sae, spr19b('sae', '_sit'), 'c19b_t_sae', after(K.o1, K.shizuka), { dir: 'right' }); N(o2, 'sae_a', SAE19, O2.sae, spr19b('sae', '_sit'), 'c19b_t_sae', after(C.oto), { dir: 'right' });
  for (const id of [WA.t1, WA.a1]) for (const n of maps[id]?.npcs || []) if (/^c19a_okumi/.test(n.id)) hide(n, K.o1); // オクミは こちらの 島へ（品は 前の 店の 分も ならぶ）
  N(o1, 'okumi', OKUMI19, O1.okumi, spr19('okumi', '_nuno'), 'c19b_t_okumi', after(K.o1, C.oto), { dir: 'left' }); N(o1, 'okumi_a', OKUMI19, O1.okumi, spr19('okumi'), 'c19b_t_okumi', after(C.oto), { dir: 'left' }); act(o1, O1.hashira.x, O1.hashira.y, 'c19b_hashira_o', after(C.start)); act(o2, O2.koshi.x, O2.koshi.y, 'c19b_ishi_event', after(K.o1, K.o4));
  // 調べる 物。布の かかった 結晶・ふつうの 結晶は、置き物（絵の 係の c19b-decor.js）の 立って いる かべの マスに
  const foot = (s) => [Math.floor(s.x), Math.round(s.y - 1.26)], spots = (m, re, n) => { const l = [], see = new Set(); for (const s of m.scenery || []) if (re.test(s.k) && s.not) { const p = foot(s), k = p.join(); if (p[0] > 0 && p[1] > 0 && p[0] < m.w - 1 && p[1] < m.h - 1 && !see.has(k) && l.length < n) { see.add(k); l.push(p); } } return l; };
  for (const m of [o1, o2, o3]) { items(m, 'nuno', spots(m, /^qonuno\d$/, 20), after(K.o1, K.shizuka)); items(m, 'kessho', spots(m, /^qokes\d$/, 24), after(K.o1, K.shizuka)); items(m, 'hara', spots(m, /^qokes\d$/, 24), after(C.oto)); for (const k of PLAY19B[m.id].ashi.marks) act(m, ...k.at, 'c19b_x_shirushi', after(K.o1)); }
  items(o1, 'dogu', [[O1.hori.x + 1, O1.hori.y], [O1.hori.x + 2, O1.hori.y]], after(K.o1)); items(o1, 'togane', [[21, 27], [24, 27]], after(K.o1)); items(o2, 'chawan', [[8, 38, 7]], after(K.o1)); items(o2, 'dogu', [[O2.hori.x + 1, O2.hori.y], [O2.hori.x + 2, O2.hori.y]], after(K.o1)); items(o2, 'saeishi', [[O2.ishi.x, O2.ishi.y]], after(K.o1)); items(o1, 'tsunanuno', [[12, 29, 3]], after(C.oto)); items(o2, 'tsubo', [[9, 39]], after(C.oto)); items(o3, 'ana_o', [[O3.ana.x, O3.ana.y], [O3.ana.x, O3.ana.y + 1]], after(C.oto));
  // ───── 5〜7 夕けむりの 島 ─────
  trig(k1, 'c19b_kem_event', all(k1), after(C.start, K.k1)); trig(k1, 'c19b_fuigo_event', row(k1, 29), after(K.k1, K.k2)); trig(k2, 'c19b_yado_event', { x: 36, y: 20, w: 2, h: 1 }, after(K.k1, K.k4)); trig(k2, 'c19b_yado_event', { x: 31, y: 42, w: 14, h: 6 }, after(K.k1, K.k4)); trig(k3, 'c19b_kusu_event', K3.bossTrig, after(K.k4, C.kemuri)); trig(k3, 'c19b_kusu_event', all(k3), after(C.kemuriBoss, C.kemuri)); for (const m of [k1, k2]) trig(m, 'c19b_kusu_event', all(m), after(K.hare, C.kemuri));
  hk(k1, 'haruka_k1', q(K1.arrive.x + 3, K1.arrive.y - 2), after(K.k1, C.act2), 'up'); hk(k2, 'haruka_k2', q(K2.out.x + 4, K2.out.y + 3), after(K.k4, C.act2), 'left'); hk(k3, 'haruka_k3', q(K3.arrive.x + 3, K3.arrive.y - 1), after(K.k4, C.act2), 'up');
  N(k2, 'touji', YADO19, K2.touji, spr19b('touji'), 'c19b_t_touji', after(K.k4, C.kemuri), { dir: 'down' }); N(k2, 'touji_a', `${YADO19}${TOUJI19}`, K2.touji, spr19b('touji'), 'c19b_t_touji', after(C.kemuri), { dir: 'down' }); act(k2, K2.hashira.x, K2.hashira.y, 'c19b_hashira_k', after(C.start)); act(k2, K2.hashira.x, K2.hashira.y - 1, 'c19b_hashira_k', after(C.start)); act(k2, 30, 42, 'c19b_hashira_k', after(C.start));
  for (const m of [k1, k2, k3]) { const l = spots(m, /^qhent\d$/, 30); items(m, 'ent', l.filter((_, i) => i % 2 === 0), after(C.kemuri)); items(m, 'nemoto', l.filter((_, i) => i % 2), after(C.kemuri)); } items(k1, 'kabe', [[16, 27, 2], [20, 27, 3], [11, 19, 4]], after(K.k1, K.hare)); items(k2, 'kabe', [[20, 33, 2], [20, 37, 2]], after(K.k1, K.hare)); items(k1, 'yuuhi', [[8, 43, 8], [30, 43, 8]], after(K.k1, K.hare));
  items(k2, 'kutsu', [[K2.kutsu.x, 20]], after(K.k1)); items(k2, 'maki', [[41, 20]], after(K.k1)); items(k2, 'koyomi', [[36, 41]], after(K.k1)); items(k2, 'itsumo', [[K2.taku.x, K2.taku.y, K2.taku.w], [K2.taku.x, K2.taku.y + 1, K2.taku.w]], after(K.k3, C.kemuri)); items(k2, 'isu', K2.isu.map((p) => [p.x, p.y]), after(C.kemuri)); items(k2, 'nabe', [[41, 41], [41, 42], [40, 41]], after(C.kemuri)); items(k3, 'ana_k', [[K3.ana.x, K3.ana.y], [K3.ana.x, K3.ana.y + 1]], after(C.kemuri));
  // ───── より道2・3 ─────  四晩の 客は、夜だけ 日替わりで 宿に（その 間、元の 所には いない）・まだ 金色の 結晶
  const [cafe, tane2, ame1] = [maps[WC.inhall], maps[WA.t2], maps[WA.a1]], yoru = (k, name, x, y, look, dir) => N(k2, `yoru_${k}`, name, q(x, y), look, `c19b_t_yoru_${k}`, after(`@yoru19:${k}`), { dir });
  yoru('mohei', MOHEI18, 39, 44, spr18d('mohei'), 'up'); yoru('arai', FOLK18C.arai, 42, 45, spr18d('arai'), 'left'); yoru('hakobe', HAKOBE19, 32, 44, spr19('hakobe'), 'right'); yoru('toyo', TOYO19, 43, 43, spr19('toyo', '_onbu'), 'left');
  hide(oldOf(cafe, 'c18c_mohei_n'), '@yoru19:mohei'); hide(oldOf(town, 'c18c_arai_n'), '@yoru19:arai'); hide(oldOf(tane2, 'c19a_hakobe_a'), '@yoru19:hakobe'); for (const id of ['c19a_toyo_a', 'c19a_tsuyu_a']) hide(oldOf(ame1, id), '@yoru19:toyo');
  thing(o3, 'naru', '金色の結晶', O3.naru, P19B.naru, 'c19b_x_naru', after(C.oto)); act(o3, O3.naru.x, O3.naru.y, 'c19b_x_naru', after(K.shizuka, C.oto));
  // ───── 夜の 声・宝箱 ─────  夕けむりの 島は、晴れるまで 夜が 無い
  for (const [m, f] of [[o1, K.o1], [o2, K.o1], [o3, K.o1], [k1, C.kemuri], [k2, C.kemuri], [k3, C.kemuri]]) trig(m, 'c19b_x_night', all(m), after([f, '@night']));
  let n = 0; for (const [id, l] of Object.entries(C19B_CHEST_SPOTS)) { chests(maps[id], l, C19B_CHEST_IDS.slice(n, n + l.length), C19B_CHESTS); n += l.length; }
}
