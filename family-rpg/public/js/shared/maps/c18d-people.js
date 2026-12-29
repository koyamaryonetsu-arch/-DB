// 第6部 第1章 第4幕: 人・調べる 物・場面の 線・宝箱を 地図に 足す（物語の 係。c18d.js の attachC18d から 1行で よぶ）※ ネタバレ注意
//   物の マスは c18d-rows.js の *_ITEMS18D（id が 台本 c18d_x_<id> の 名前）。立つ 所は c18d-spots.js、絵の 名前は c18d-looks.js
//   ★ 大きい 場面は、かならず この 幕の id の 人・線から 始める（画面の 版が 古い 人は、前からの 人と 前からの 話だけ）
import { npc, after, trig, act, chests } from './c16-kit.js';
import { T } from '../tiles.js';
import { HARUKA18 } from './c18a-names.js';
import { SETO18, KUGA18, TSUGI18 } from './c18b-names.js';
import { TOWA18, FOLK18C as FK } from './c18c-names.js';
import { C18C, C18C_MAP as WC } from './c18c-flags.js';
import { C18D as C, C18D_MAP as W, C18D_TRACKS } from './c18d-flags.js';
import { C18D_MARK as K, C18D_CHESTS, C18D_CHEST_IDS } from './c18d-names.js';
import { TN, ED, FN, TK, UR, DOORS18D, HI_HOUSE18 } from './c18d-spots.js';
import { NEST_ITEMS18D, TRUNK_ITEMS18D, TOP_ITEMS18D, NEST_CHESTS18D, TRUNK_CHESTS18D } from './c18d-rows.js';
import { spr18d } from './c18d-looks.js';

const all = (m) => ({ x: 0, y: 0, w: m.w, h: m.h }), hide = (n, ...f) => { if (n) n.show = { ...(n.show || {}), not: [...(n.show?.not || []), ...f] }; }; // 前からの 人を、印の 後（間）に 出さない
const N = (m, id, name, p, look, script, show, o = {}) => m?.npcs.push(npc(`c18d_${id}`, name, [p.x, p.y], look, script, { show, ...o }));
const thing = (m, id, name, p, look, script, show, o = {}) => N(m, id, name, p, look, script, show, { solid: false, ...o });
const items = (m, l) => { for (const q of l) for (let i = 0; i < q.w; i++) act(m, q.x - Math.floor((q.w - 1) / 2) + i, q.y, `c18d_x_${q.id}`, q.flag || q.not ? after(q.flag ? [q.flag] : [], q.not) : undefined); };

export function attachPeople18d(maps) {
  const town = maps[WC.town], edge = maps[WC.edge], okami = maps[WC.intowa], [n1, n2, n3, t1, t2, top] = [W.n1, W.n2, W.n3, W.t1, W.t2, W.top].map((id) => maps[id]); if (!town || !edge) return;
  const hk = (m, id, p, show, dir = 'down', art = '') => N(m, id, HARUKA18, p, `c18a_haruka${art}`, 'c18d_t_haruka', show, { dir, solid: false }), old = (m, id) => m?.npcs.find((n) => n.id === `c18c_${id}`);
  // ───── 灯の番の 人の 家（3段目）・物語の 夜 ─────
  const H = HI_HOUSE18; for (let x = H.x - 2; x < H.x - 2 + H.w; x++) for (const y of [H.y - 1, H.y]) town.tiles[y * town.w + x] = T.C18C_FILL;
  town.scenery = [...town.scenery, { k: H.k, x: H.x + 0.5, y: H.y + 0.84 }]; if (town.lines18) town.lines18 = [...town.lines18, ...[-1, 1].map((d) => [H.x + 0.5 + d * 25 / 16, H.y + 0.84])];
  for (const m of [town, edge]) { m.night18 = after('@yo18d'); const was = m.bgmAt; m.bgmAt = (x, y, n, has, ...r) => (has?.('@yo18d') ? C18D_TRACKS.doors : has?.('@asa18d') ? '' : was ? was(x, y, n, has, ...r) : m.bgm); } // '' … 朝の 広場まで、曲は 無い
  // ───── 0・1 二日 → かご ─────
  hide(old(town, 'seto_a'), C18C.act3); hide(old(town, 'haruka_a'), C18C.act3); N(town, 'seto_b', SETO18, TN.setoB, spr18d('seto'), 'c18d_start_event', after(C18C.act3, C.start)); hk(town, 'haruka_b', TN.harukaB, after(C18C.act3, C.start), 'down', '_sit');
  for (const m of [town, edge, okami]) if (m) { trig(m, 'c18d_start_event', all(m), after(K.sew, C.start)); trig(m, 'c18d_start_event', all(m), after(K.bowl, K.sew)); }
  // ───── 2・3 三軒の 戸 ─────
  for (const k of ['tokei_n', 'nuno_n']) hide(old(town, k), '@yo18d'); hide(old(town, 'hi_n'), '@hi18d');
  for (const [k, d] of Object.entries(DOORS18D)) {
    const lit = K[`l${k}`], done = K[`h${k}`]; thing(town, `tomo_${k}`, '戸口の灯', d.lamp, 'c18x_tomo0', `c18d_d${k}_event`, after(C.start, lit)); thing(town, `tomo_${k}1`, '戸口の灯', d.lamp, 'c18x_tomo1', 'c18d_x_tomo', after(lit, C.act4));
    N(town, `towa_${k}`, TOWA18, d.towa, spr18d('towa', '_kago'), `c18d_d${k}_event`, after(lit, done), { dir: 'left', solid: false }); trig(town, `c18d_d${k}_event`, d.area, after(lit, done));
  }
  for (const m of [town, edge]) { trig(m, 'c18d_walk_event', all(m), after([K.ha, K.hb, K.hc], C.doors)); trig(m, 'c18d_deru_event', all(m), after(K.shut, C.told)); }
  // ───── 4・5 朝の 広場 → 町の 外れ ─────
  trig(town, 'c18d_hiroba_event', TN.stage, after(C.doors, K.shut)); hk(town, 'haruka_d', TN.harukaD, after('@asa18d'), 'up'); hk(town, 'haruka_t', TN.harukaT, after(C.told));
  N(town, 'seto_t', SETO18, TN.seto, spr18d('seto'), 'c18d_t_seto', after(C.told));
  thing(edge, 'fuura_e', 'フウラ', ED.fuura, 'c18a_fuura', 'c18d_t_fuura_e', after(C.told, C.nest), { dir: 'right' }); ED.ato.forEach(([x, y], i) => thing(edge, `ato_${i}`, '大きな足跡', { x, y }, 'c18x_toriato', 'c18d_x_toriato', after(K.shut), { deco: true, dir: i > 3 ? 'right' : 'up' }));
  thing(edge, 'isu', 'いす', ED.isu, 'c18x_isu', 'c18d_x_isu', after(C.told)); thing(edge, 'uwagi', '上着', { x: ED.isu.x, y: ED.isu.y + 0.1 }, 'c18x_uwagi', 'c18d_x_isu', after(C.told), { lift: 0.55, noShadow: true });
  // ───── 6〜9 森・幹（前を 歩く フウラは world/c18d-play.js）─────
  [n1, n2, n3, t1, t2].forEach((m, i) => thing(m, `fuura_${i + 1}`, 'フウラ', FN[0].start, 'c18a_fuura', 'c18d_t_fuura', after('@fuu18d'), { fuura18: true, noShadow: false }));
  [n1, n2, n3].forEach((m) => { for (const b of m.branch18) { for (const p of b.call) act(m, p.x, p.y, `c18d_yobu_${b.id}`); for (let i = 0; i < b.w; i++) act(m, b.x + i, b.y + b.h - 1, `c18d_eda_${b.c}`, { not: [`@fw${b.id}`] }); } });
  const towa = (m, id, p, show, dir = 'down', art = '') => N(m, id, TOWA18, p, spr18d('towa', art), 'c18d_t_towa', show, { dir, solid: false });
  towa(n1, 'towa_n1', FN[0].towa, after(K.mori, C.act4), 'right'); towa(n2, 'towa_n2', FN[1].towa, after(K.mori, C.act4), 'left'); towa(n3, 'towa_n3', FN[2].towa, after(C.kari, C.act4), 'up'); towa(t1, 'towa_t1', TK[0].towa, after(C.nest, C.act4), 'left'); towa(t2, 'towa_t2', TK[1].towa, after(C.nest, C.act4), 'left', '_sit');
  hk(n1, 'haruka_n1', FN[0].haruka, after(K.mori, C.act4), 'left'); hk(n3, 'haruka_n3', { x: FN[2].towa.x - 3, y: FN[2].towa.y + 1 }, after(C.kari, C.act4), 'up'); hk(t1, 'haruka_t1', { x: TK[0].towa.x + 2, y: TK[0].towa.y + 1 }, after(C.nest, C.act4), 'left'); hk(t2, 'haruka_t2', { x: TK[1].towa.x + 3, y: TK[1].towa.y + 1 }, after(C.nest, C.act4), 'left');
  N(t2, 'tsugi_n', TSUGI18, TK[1].tsugi, spr18d('tsugi'), 'c18d_tsugi', after(C.nest));
  // ───── 調べる 物・宝箱 ─────
  [n1, n2, n3].forEach((m, i) => items(m, NEST_ITEMS18D[i])); [t1, t2].forEach((m, i) => items(m, TRUNK_ITEMS18D[i])); items(top, TOP_ITEMS18D);
  let n = 0; for (const [m, l] of [...[n1, n2, n3].map((m, i) => [m, NEST_CHESTS18D[i]]), ...[t1, t2].map((m, i) => [m, TRUNK_CHESTS18D[i]])]) { chests(m, l, C18D_CHEST_IDS.slice(n, n + l.length), C18D_CHESTS); n += l.length; }
}
