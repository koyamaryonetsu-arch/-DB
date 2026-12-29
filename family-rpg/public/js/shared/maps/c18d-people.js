// 第6部 第1章 第4幕: 人・調べる 物・場面の 線・宝箱を 地図に 足す（物語の 係。c18d.js の attachC18d から 1行で よぶ）※ ネタバレ注意
//   物の マスは c18d-rows.js の *_ITEMS18D（id が 台本 c18d_x_<id> の 名前）。立つ 所は c18d-spots.js、絵の 名前は c18d-looks.js
//   ★ 大きい 場面は、かならず この 幕の id の 人・線から 始める（画面の 版が 古い 人は、前からの 人と 前からの 話だけ）
import { npc, after, trig, act, chests } from './c16-kit.js';
import { T } from '../tiles.js';
import { HARUKA18 } from './c18a-names.js';
import { SETO18, KUGA18, TSUGI18 } from './c18b-names.js';
import { HILL17D } from './c17d-names.js';
import { TOWA18, FOLK18C as FK } from './c18c-names.js';
import { C18B_MAP as WB } from './c18b-flags.js';
import { C18C, C18C_MAP as WC } from './c18c-flags.js';
import { C18D as C, C18D_MAP as W, C18D_TRACKS } from './c18d-flags.js';
import { ZENJI18, TOMATTA18, DOTE18, C18D_MARK as K, C18D_CHESTS, C18D_CHEST_IDS } from './c18d-names.js';
import { TN, ED, FN, TK, UR, DOORS18D, HI_HOUSE18 } from './c18d-spots.js';
import { RAFT18D, NEST_ITEMS18D, TRUNK_ITEMS18D, TOP_ITEMS18D, NEST_CHESTS18D, TRUNK_CHESTS18D } from './c18d-rows.js';
import { LOST18D, HOME18D, DECOY18D } from './c18d-nests.js';
import { spr18d } from './c18d-looks.js';
import { C18A_MAP } from './c18a-flags.js';

const all = (m) => ({ x: 0, y: 0, w: m.w, h: m.h }), hide = (n, ...f) => { if (n) n.show = { ...(n.show || {}), not: [...(n.show?.not || []), ...f] }; }; // 前からの 人を、印の 後（間）に 出さない
// npc() は 決まった 名前の 設定だけを 写すので、ほかの 物は ここで 足す（deco … 話せない 飾り・lift … 高さ・noShadow … 影なし・fuura18 … 前を 歩く フウラ。見はり: test/c18-npc-opts.test.js）
const N = (m, id, name, p, look, script, show, o = {}) => m?.npcs.push(Object.assign(npc(`c18d_${id}`, name, [p.x, p.y], look, script, { show, ...o }), o.deco ? { deco: true } : {}, o.lift ? { lift: o.lift } : {}, o.noShadow ? { noShadow: true } : {}, o.fuura18 ? { fuura18: true } : {}));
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
  hide(old(town, 'seto_a'), C18C.act3); hide(old(town, 'haruka_a'), C18C.act3); N(town, 'seto_b', SETO18, TN.setoB, spr18d('seto'), 'c18d_start_event', after(C18C.act3, C.start)); N(town, 'haruka_b', HARUKA18, TN.harukaB, 'c18a_haruka_sit', 'c18c_t_haruka', after(C18C.act3, C.start), { solid: false }); // 一言は 第3幕の おわりの まま
  for (const m of [town, edge, okami]) if (m) { trig(m, 'c18d_start_event', all(m), after(K.sew, C.start)); trig(m, 'c18d_start_event', all(m), after(K.bowl, K.sew)); }
  // ───── 2・3 三軒の 戸 ─────
  for (const k of ['tokei_n', 'nuno_n']) hide(old(town, k), '@yo18d'); hide(old(town, 'hi_n'), '@hi18d');
  for (const [k, d] of Object.entries(DOORS18D)) {
    const lit = K[`l${k}`], done = K[`h${k}`]; thing(town, `tomo_${k}`, '戸口の灯', d.lamp, 'c18x_tomo0', `c18d_d${k}_event`, after(C.start, lit)); thing(town, `tomo_${k}1`, '戸口の灯', d.lamp, 'c18x_tomo1', 'c18d_x_tomo', after(lit, C.act4));
    N(town, `towa_${k}`, TOWA18, d.towa, spr18d('towa', '_kago'), `c18d_d${k}_event`, after(lit, done), { dir: 'left', solid: false }); trig(town, `c18d_d${k}_event`, d.area, after(lit, done));
  }
  for (const m of [town, edge]) { trig(m, 'c18d_walk_event', all(m), after([K.ha, K.hb, K.hc], C.doors)); trig(m, 'c18d_deru_event', all(m), after(K.shut, C.told)); }
  // ───── 4・5 朝の 広場 → 町の 外れ ─────
  trig(town, 'c18d_hiroba_event', TN.stage, after(C.doors, K.shut)); hk(town, 'haruka_d', TN.harukaD, after('@asa18d'), 'up'); hk(town, 'haruka_t', TN.harukaT, after(C.told, C.act4));
  N(town, 'seto_t', SETO18, TN.seto, spr18d('seto'), 'c18d_t_seto', after(C.told));
  thing(edge, 'fuura_e', 'フウラ', ED.fuura, 'c18a_fuura', 'c18d_t_fuura_e', after(C.told, C.nest), { dir: 'right' }); ED.ato.forEach(([x, y], i) => thing(edge, `ato_${i}`, '大きな足跡', { x, y }, 'c18x_toriato', 'c18d_x_toriato', after(K.shut), { noShadow: true, dir: i > 3 ? 'right' : 'up' }));
  thing(edge, 'isu', 'いす', ED.isu, 'c18x_isu', 'c18d_x_isu', after(C.told)); thing(edge, 'uwagi', '上着', { x: ED.isu.x, y: ED.isu.y + 0.1 }, 'c18x_uwagi', 'c18d_x_isu', after(C.told), { lift: 0.55, noShadow: true });
  // ───── 6〜9 森・幹（前を 歩く フウラは world/c18d-play.js）─────
  [n1, n2, n3, t1, t2].forEach((m, i) => thing(m, `fuura_${i + 1}`, 'フウラ', FN[0].start, 'c18a_fuura', 'c18d_t_fuura', after('@fuu18d'), { fuura18: true, noShadow: false }));
  [n1, n2, n3].forEach((m) => { for (const b of m.branch18) { for (const p of b.call) act(m, p.x, p.y, `c18d_yobu_${b.id}`); for (let i = 0; i < b.w; i++) act(m, b.x + i, b.y + b.h - 1, `c18d_eda_${b.c}`, { not: [`@fw${b.id}`] }); } });
  trig(n1, 'c18d_mori_event', all(n1), after(C.told, K.mori)); trig(n1, 'c18d_perch_event', FN[0].perch, after(K.mori, K.perch)); trig(n1, 'c18d_two_event', FN[0].two, after(K.mori, K.two)); trig(n1, 'c18d_eda_event', FN[0].eda, after(K.mori, K.eda));
  trig(n2, 'c18d_seat_event', FN[1].seatTrig, after(K.mori, K.seat)); trig(n2, 'c18d_raft_event', RAFT18D.step, after(K.mori, K.raft)); trig(n3, 'c18d_kari_event', FN[2].bossTrig, after(K.mori, C.kari)); trig(n3, 'c18d_su_event', FN[2].trig, after(C.kari, C.nest)); trig(n3, 'c18d_kari_event', all(n3), after(K.won1, C.kari)); // 勝った すぐ 後で 切れた 人: 入り直して 歩き出せば、どこからでも 続きの 場面
  trig(t1, 'c18d_miki_event', all(t1), after(C.nest, K.eight)); trig(t1, 'c18d_leaf_event', TK[0].leaf, after(K.eight, K.ha1)); trig(t1, 'c18d_words_event', TK[0].words, after(K.eight, K.words)); trig(t2, 'c18d_twig_event', TK[1].twigTrig, after(C.nest, K.twig)); trig(t2, 'c18d_iki_event', TK[1].bossTrig, after(C.nest, C.iki)); trig(t2, 'c18d_iki_event', all(t2), after(K.won2, C.iki));
  thing(n3, 'kuro_n', '小さな黒いやつ', { x: 28, y: 25 }, 'c18x_kuroi', 'c18d_x_kuro', after(C.kari), { lift: 0.25, noShadow: true, deco: true });
  // ───── 10〜13 うろ・題の 後 ─────
  trig(top, 'c18d_uro_event', all(top), after(C.iki, K.uro)); N(top, 'towa_s', TOWA18, UR.towaStop, spr18d('towa'), 'c18d_hari_event', after(K.uro, K.shima), { dir: 'left' }); N(top, 'haruka_s', HARUKA18, UR.towaStop, 'c18a_haruka', 'c18d_robo_event', after(K.shima, C.act4), { dir: 'left' });
  thing(top, 'shiro', '白い大鳥', UR.shiro, 'c18d_shiro', 'c18d_x_shiro', after(K.uro), { dir: 'right', noShadow: true }); thing(top, 'fuura_t', 'フウラ', UR.fuura, 'c18a_fuura_sotosu', 'c18d_x_fuura_t', after(K.uro), { dir: 'right', noShadow: true });
  thing(top, 'towa_u', TOWA18, UR.towa, spr18d('towa', '_nemuru'), 'c18d_x_towa_u', after(C.act4)); thing(top, 'nigiri', '包んだ握り飯', { x: UR.towa.x + 1, y: UR.towa.y }, 'c18x_tsutsumi', 'c18d_x_nigiri', after(C.act4)); hk(top, 'haruka_u', UR.haruka, after(C.act4), 'up');
  N(top, 'kuga_u', KUGA18, UR.kuga, spr18d('kuga'), 'c18d_t_kuga_u', after(C.act4, K.oruka), { dir: 'left' }); N(top, 'tsugi_u', TSUGI18, UR.tsugi, spr18d('tsugi'), 'c18d_t_tsugi_u', after(K.oo), { dir: 'up' }); N(top, 'homori_u', FK.homori, UR.homori, spr18d('homori'), 'c18d_t_homori_u', after(K.yoru), { dir: 'right' }); hide(maps[WC.s1]?.npcs.find((q) => q.id === 'c18c_homori'), '@homo18d'); /* 家族の だれかが うろに いる 間だけ、帆の 上の 見張りの 所から いなく なる */
  const hill = maps[HILL17D.map], orca = hill?.npcs.find((n) => n.id === 'c18a_orca_h'); if (orca) { N(hill, 'orca_o', orca.name, { x: Math.floor(orca.x), y: Math.floor(orca.y) }, orca.sprite, 'c18d_oruka_event', after(C.act4, K.oruka), { dir: 'down' }); hide(orca, '@oru18d'); }
  const towa = (m, id, p, show, dir = 'down', art = '') => N(m, id, TOWA18, p, spr18d('towa', art), 'c18d_t_towa', show, { dir, solid: false });
  towa(n1, 'towa_n1', FN[0].towa, after(K.mori, C.act4), 'right'); towa(n2, 'towa_n2', FN[1].towa, after(K.mori, C.act4), 'left'); towa(n3, 'towa_n3', FN[2].towa, after(C.kari, C.act4), 'up'); towa(t1, 'towa_t1', TK[0].towa, after(C.nest, C.act4), 'left'); towa(t2, 'towa_t2', TK[1].towa, after(C.nest, C.act4), 'left', '_sit');
  hk(n1, 'haruka_n1', FN[0].haruka, after(K.mori, C.act4), 'left'); hk(n3, 'haruka_n3', { x: FN[2].towa.x - 3, y: FN[2].towa.y + 1 }, after(C.kari, C.act4), 'up'); hk(t1, 'haruka_t1', { x: TK[0].towa.x + 2, y: TK[0].towa.y + 1 }, after(C.nest, C.act4), 'left'); hk(t2, 'haruka_t2', { x: TK[1].towa.x + 3, y: TK[1].towa.y + 1 }, after(C.nest, C.act4), 'left');
  for (const q of maps[WB.kuga]?.npcs || []) if (/^c18b_kuga/.test(q.id)) hide(q, '@oru18d'); // クガは、オルカに 話すまで うろに いる（その 後は 札の 家）
  { const s2 = maps[WC.s2], q = old(s2, 'tsugi_n'); hide(q, C.nest); if (q) thing(s2, 'tsugihako_s', '切れ端の箱', q, 'c18x_kibako', 'c18d_t_tsugihako', after(C.nest)); } // ツギは 幹へ。帆の 上には 箱だけ
  N(t2, 'tsugi_n', TSUGI18, TK[1].tsugi, spr18d('tsugi'), 'c18d_tsugi', after(C.nest, C.act4));
  // ───── 調べる 物・宝箱 ─────
  [n1, n2, n3].forEach((m, i) => items(m, NEST_ITEMS18D[i])); [t1, t2].forEach((m, i) => items(m, TRUNK_ITEMS18D[i])); items(top, TOP_ITEMS18D);
  // 町（id・マス・印）。戸を 閉めた 2軒は、吹きぬけに つるされた 家（手すりから）
  const at = (m, id, p, show, w = 1) => { for (let i = 0; i < w; i++) act(m, p[0] + i, p[1], `c18d_x_${id}`, show); }, D = after(C.doors);
  at(okami, 'kakitsuke', [3, 3], after([C18C.act3, K.meshi], C.start)); at(town, 'yane', [23, 8], after(C18C.act3, C.start), 2); at(town, 'yane', [28, 8], after(C18C.act3, C.start)); at(town, 'madobe', [24, 21], D); at(town, 'tana', [18, 21], D); at(town, 'hiroba', [25, 40], after(C.told), 3); for (const p of [[33, 25], [10, 9]]) at(town, 'toji', p, after(C.doors, C.told), 2); at(town, 'tokeiya', [41, 21], after(K.tcall));
  thing(town, 'kago', 'かご', TN.kago, 'c18x_kago0', 'c18d_x_kago', D); thing(town, 'hachi', '空の植木鉢', { x: 13, y: 21 }, 'c18x_binsaka', 'c18d_x_hachi', D); thing(edge, 'kabanato', '四角い跡', { x: ED.chair(5).x + 1, y: ED.chair(5).y + 1 }, 'c18x_ato2', 'c18d_x_kabanato', after(K.tcall));
  for (const [x, y] of [[22, 43], [24, 45], [23, 42]]) act(t2, x, y, 'c18d_x_yasumi'); thing(t2, 'tsugihako', '切れ端の箱', TK[1].tsugi, 'c18x_kibako', 'c18d_t_tsugihako', after(C.act4));
  { const m = maps[WB.shelf]; if (m) { const full = m.scenery.filter((s) => /^gshelf\d$/.test(s.k)); m.scenery = [...m.scenery.map((s) => (full.includes(s) ? { ...s, not: C.start } : s)), ...full.map((s) => ({ ...s, k: 'gshelfa', flag: C.start }))]; } } // クガの びんの たな: 配った 後は 空
  // ───── より道 ─────
  const deep = [n1, n2, n3]; for (const l of LOST18D) act(deep[l.map], l.x, l.y, `c18d_lost_${l.n}`, { all: [`@lo${l.n}`] }); for (const h of [...HOME18D, ...DECOY18D]) for (let i = 0; i < h.w; i++) act(deep[h.map], h.x - Math.floor((h.w - 1) / 2) + i, h.y, `c18d_home_${h.n}`, after(C.kari));
  for (const m of deep) trig(m, 'c18d_snext', all(m), after(K.sall, K.snext));
  hide(old(town, 'tokei_n'), C.act4); N(edge, 'zenji', FK.tokei, { x: 27, y: 5 }, spr18d('zenji'), 'c18d_t_zenji', after(C.act4, K.tcall), { dir: 'left' }); thing(edge, 'kaban', 'かばん', { x: 28, y: 5 }, 'c18x_kaban', 'c18d_t_zenji', after(C.act4, K.tcall));
  trig(edge, 'c18d_tabi_event', { x: ED.chairs.x, y: ED.row, w: ED.chairs.dx * (ED.chairs.n - 1) + 1, h: 1 }, after(K.tport, K.tcall));
  const sea = maps.sea, over = maps.overworld; if (sea) { N(sea, 'tomatta', TOMATTA18, { x: 23, y: 44 }, spr18d('tomatta'), 'c18d_t_tomatta', after(C.act4, K.tport), { dir: 'right', solid: false }); N(sea, 'tomatta_f', TOMATTA18, { x: 23, y: 44 }, spr18d('tomatta', '_fukaku'), 'c18d_t_tomatta', after(K.tport, K.tcall), { dir: 'right', solid: false }); N(sea, 'tomatta_h', TOMATTA18, { x: 23, y: 44 }, spr18d('tomatta'), 'c18d_t_tomatta', after(K.tcall), { dir: 'right', solid: false }); // 笑った まま、ぼうしを 深く → 動いた 時計を 見る
    N(sea, 'zenji_h', ZENJI18, { x: 24, y: 44 }, spr18d('zenji'), 'c18d_t_zenji_h', after(K.tcall), { dir: 'left', solid: false }); }
  if (over) { N(over, 'dote', DOTE18, { x: 22, y: 112 }, spr18d('dote', '_sentaku'), 'c18d_t_dote', after(K.tc0, K.tte), { dir: 'right' }); N(over, 'dote_n', DOTE18, { x: 22, y: 112 }, spr18d('dote'), 'c18d_t_dote', after(K.tte), { dir: 'right' }); for (const [i, x] of [21, 23, 24].entries()) thing(over, `ohana_${i}`, '土手の花', { x, y: 112 }, 'c18x_ohana', 'c18d_t_dote', after(K.tc0), { deco: true }); }
  // より道2の 後: 町の 三軒の 戸口と 土手の 灯が、夜ふけに 同じ 時に 消える（台本 975行。だれも 言わない）
  for (const [m, id, p] of [...Object.entries(DOORS18D).map(([k, d]) => [town, k, d.lamp]), ...(over ? [[over, 'dote', { x: 20, y: 112 }]] : [])]) { thing(m, `toki_${id}1`, '戸口の灯', p, 'c18x_tomo1', 'c18d_x_tomo', after([K.tc, '@tomosu']), { deco: true }); thing(m, `toki_${id}`, '戸口の灯', p, 'c18x_tomo0', 'c18d_x_tomo', after(K.tc, '@tomosu'), { deco: true }); }
  for (let i = 0; i < 3; i++) act(t1, 7 + i, 42, 'c18d_ooiki', after(C.nest)); N(t1, 'tsugi_t1', TSUGI18, { x: 11, y: 43 }, spr18d('tsugi'), 'c18d_ooiki', after(C.act4, K.oo), { dir: 'left', solid: false });
  // ───── 夜 ─────  初めての 夜（うろの 外）→ うすい 声（森・幹。うろは 題の 後）
  const lands = [C18A_MAP.drift, C18A_MAP.w1, C18A_MAP.w2, C18A_MAP.w3, C18A_MAP.w4].map((k) => maps[k]).filter(Boolean); for (const m of [...lands, n1, n2, n3, t1, t2]) m.triggers.unshift({ id: 'c18d_yoru_event', x: 0, y: 0, w: m.w, h: m.h, script: 'c18d_yoru_event', show: after([C.act4, '@night'], [K.yoru, '@yama18']) });
  for (const m of [n1, n2, n3, t1, t2]) trig(m, 'c18d_x_night', all(m), after([C.told, '@night'])); trig(top, 'c18d_x_night', all(top), after([C.act4, '@night']));
  let n = 0; for (const [m, l] of [...[n1, n2, n3].map((m, i) => [m, NEST_CHESTS18D[i]]), ...[t1, t2].map((m, i) => [m, TRUNK_CHESTS18D[i]])]) { chests(m, l, C18D_CHEST_IDS.slice(n, n + l.length), C18D_CHESTS); n += l.length; }
}
