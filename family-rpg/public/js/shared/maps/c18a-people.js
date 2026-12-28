// 第6部 第1章 第1幕: 人・調べる 物・場面の 線を 地図に 足す（第173回 物語の 係。c18a.js の attachC18a から 1行で よぶ）※ ネタバレ注意
//   外の 土地（野営地・丘・鉄の 森・港・ハネノ）は、前の 人・用事を へらさない。場所は c18a-spots.js
import { npc, after, trig, act } from './c16-kit.js';
import { BEACH_POS15A as B } from './c15a-rows.js';
import { C17A_MAP } from './c17a-flags.js';
import { HILL17D, MORN17D } from './c17d-names.js';
import { C18A as A, C18A_MAP as W, C18A_BATTLE, C18A_NEED } from './c18a-flags.js';
import { C18A_MARK as K, HARUKA18 } from './c18a-names.js';
import { DP, WP, TP } from './c18a-spots.js';
import { C15A_ORCA } from './c15a-names.js';
import { MONSTERS } from '../data/monsters.js';

const N = (id, name, p, sprite, script, o = {}) => Object.assign(npc(id, name, [p.x, p.y], sprite, script, o), o.lift ? { lift: o.lift } : {}, o.noShadow ? { noShadow: true } : {});
const rect = ([x, y, w, h]) => ({ x, y, w, h });
export function attachPeople18(maps) {
  const add = (id, ...l) => maps[id]?.npcs.push(...l), thing = (id, nid, name, p, sprite, script, show, o = {}) => add(id, N(nid, name, p, sprite, script, { show, solid: false, ...o }));
  // ───── 外 ─────
  const camp = maps[MORN17D.map], hill = maps[HILL17D.map], sea = maps.sea, H = HILL17D.stand;
  if (camp) {
    const z = after(C18A_NEED, A.bird); trig(camp, 'c18a_start_event', MORN17D.zone, z);
    thing(camp.id, 'c18a_tools', 'オルカの工具箱', { x: B.people.orca.x - 2, y: B.people.orca.y }, 'c18x_tools', 'c18a_x_tools', after(A.start)); thing(camp.id, 'c18a_chart', '足した地図', { x: B.people.chizu.x + 1, y: B.people.chizu.y + 1 }, 'c18x_chart', 'c18a_x_chart', after(A.start));
  }
  if (hill) {
    trig(hill, 'c18a_hill_event', { x: H.x - 4, y: H.y - 1, w: 11, h: 8 }, after(A.start, K.cloth));
    add(hill.id, N('c18a_fuura_h', 'フウラ', { x: H.x + 4, y: H.y }, 'c18a_fuura_east', 'c18a_fuura_hill', { dir: 'right', big: true, show: after(K.cloth) }), N('c18a_orca_h', C15A_ORCA, { x: H.x - 3, y: H.y }, 'c12a_orca', 'c18a_orca_h', { dir: 'left', show: after(A.off) }), N('c18a_buddy_h', '相棒', { x: H.x + 6, y: H.y + 2 }, 'c15_buddy_6_sit', 'c18a_buddy_h', { dir: 'right', show: after(A.off), solid: false }));
    const d = hill.npcs.find((n) => n.id === 'c16a_doko'); if (d) thing(hill.id, 'c18a_drum', '朝の太鼓', { x: d.x + 1, y: d.y }, 'c18x_drum', 'c18a_x_drum', after(A.start));
  }
  // オルカは、見送りの あとは 丘に いる
  const orca = camp?.npcs.find((n) => n.id === 'c15a_orca'); if (orca) orca.show = { ...(orca.show || {}), not: [...(orca.show?.not || []), A.off] };
  // 鉄の 森: 頭の 上の 巣（人・話は 同じ）
  const iron = maps[C17A_MAP.iron], up = iron?.npcs.filter((n) => /^c17b_up\d+$/.test(n.id)) || [];
  up.slice(0, 6).forEach((n, i) => { iron.npcs.push({ ...n, id: `c18a_up${i}`, sprite: `c18on:nest:${n.sprite}`, script: i === 1 ? 'c18a_x_nest' : i === 2 ? 'c18a_x_garden' : 'c18a_robo', show: after(A.start) }); n.show = { ...(n.show || {}), not: [...(n.show?.not || []), A.start] }; });
  // 港: 桟橋で 待つ 人（通り道を ふさがない）
  if (sea) {
    trig(sea, 'c18a_port_event', { x: 9, y: 34, w: 30, h: 5 }, after(A.bird, K.pier)); trig(sea, 'c18a_port_event', { x: 27, y: 44, w: 10, h: 2 }, after(A.bird, K.pier));
    const on = after(A.bird), wait = [['bento', '包みを二つ持った人', 24, 45, 'woman'], ['kasa', 'かさを持った人', 26, 45, 'girl'], ['hata', '旗を持った子', 22, 45, 'boy']];
    for (const [k, name, x, y, art] of wait) add('sea', N(`c18a_${k}`, name, { x, y }, art, `c18a_${k}`, { solid: false, show: on }));
    thing('sea', 'c18a_post', 'カモメの止まり木', { x: 19, y: 45 }, 'c18x_post', 'c18a_x_post', on); thing('sea', 'c18a_board', '船着き場の板', { x: 27, y: 44 }, 'c18x_board', 'c18a_x_board', on); thing('sea', 'c18a_cups', '茶わん', { x: 25, y: 44 }, 'c18x_cups', 'c18a_x_cups', on); thing('sea', 'c18a_fish', '魚のかご', { x: 13, y: 45 }, 'c18x_fish', 'c18a_x_fish', on);
  }
  // ───── 吹きだまりの浜 ─────
  const d = maps[W.drift]; if (!d) return; const all = { x: 0, y: 0, w: d.w, h: d.h };
  trig(d, 'c18a_fall_event', all, after(K.flown, A.through)); trig(d, 'c18a_call_event', DP.call, after(A.through, K.voice));
  for (const k of ['hats', 'doors', 'letters', 'masts']) trig(d, `c18a_zone_${k}`, rect(DP.zones[k]), after(A.through));
  add(d.id, N('c18a_fuura_m', 'フウラ', DP.perch, 'c18a_fuura_mastout', 'c18a_x_fuura', { dir: 'right', big: true, lift: DP.perchTop / 16, noShadow: true, show: after(A.through) }));
  DP.lost.forEach((p, i) => thing(d.id, `c18a_hat${i + 1}`, 'ぼうし', p, `c18x_lost${i + 1}`, `c18a_x_hat${i + 1}`, after(A.through, K[`hat${i + 1}`])));
  thing(d.id, 'c18a_vane', '小さな風見', DP.vane, 'c18x_vane', 'c18a_x_vane', after([K.back1, K.back2, K.back3]));
  DP.doors.forEach((p, i) => { act(d, p.x, p.y, `c18a_x_door${i + 1}`); thing(d.id, `c18a_lit${i + 1}`, 'ドア', p, i === 6 ? 'c18x_lit7' : 'c18x_lit', `c18a_x_door${i + 1}`, i ? after(K[`d${i}`], K[`d${i + 1}`]) : after(A.through, K.d1), { noShadow: true }); });
  DP.hats.forEach((p, i) => act(d, p.x, p.y, `c18a_x_cap${i + 1}`)); DP.letters.forEach((p, i) => act(d, p.x, p.y, `c18a_x_letter${i + 1}`));
  act(d, DP.kites.x, DP.kites.y, 'c18a_x_kites'); act(d, DP.umbrella.x, DP.umbrella.y, 'c18a_x_umbrella'); act(d, DP.mast.x, DP.mast.y, 'c18a_x_mast'); act(d, DP.bottles.x, DP.bottles.y, 'c18a_x_bottle');
  // ───── 船の 山 ─────
  const [w1, w2, w3, w4] = [W.w1, W.w2, W.w3, W.w4].map((id) => maps[id]), F = WP;
  [w1, w2, w3, w4].forEach((m, i) => trig(m, `c18a_w${i + 1}_event`, F[i].first, after(A.through, [K.gust, K.dish, K.room, K.sails][i])));
  thing(W.w1, 'c18a_blue', '青い帆の船', F[0].blue, 'c18x_blue', 'c18a_x_blue', after(A.through), { solid: true }); thing(W.w1, 'c18a_cargo', '倒れた荷', F[0].cargo, 'c18x_crate', 'c18a_x_cargo', null);
  thing(W.w2, 'c18a_menu', '献立の札', F[1].menu, 'c18x_board', 'c18a_x_menu', null); thing(W.w2, 'c18a_dish', '重ねた皿', F[1].dishes, 'c18x_dishes', 'c18a_x_dishes', null);
  for (const [k, name, p, art, s] of [['log', '船長の日誌', F[2].log, 'c18x_log', 'log'], ['lamp', 'ランプ', F[2].lamp, 'c18x_lamp', 'lamp'], ['clock', '逆さの時計', F[2].clock, 'c18x_clock', 'clock'], ['bed', 'つり床', F[2].bed, 'c18x_bed', 'bed'], ['rest', '休み所', F[2].rest, 'c18x_rest', 'rest']]) thing(W.w3, `c18a_${k}`, name, p, art, `c18a_x_${s}`, null);
  trig(w3, 'c18a_ikari_event', F[2].line, after(A.through, A.wreck));
  add(W.w3, N('c18a_ikari_n', '錨鳴らし', { x: F[2].boss.x - 4, y: F[2].boss.y }, MONSTERS[C18A_BATTLE.ikari] ? `monf:${C18A_BATTLE.ikari}@124` : 'c18x_bellman', 'c18a_x_ikari', { big: true, show: after(A.wreck) }));
  thing(W.w4, 'c18a_sail', '古い帆', F[3].sail, 'c18x_sail', 'c18a_x_sail', null); thing(W.w4, 'c18a_hole', '風の抜けるあな', F[3].hole, 'c18x_hole', 'c18a_x_hole', null, { noShadow: true });
  let r = 0; [w1, w2, w3, w4].forEach((m, i) => { for (const p of F[i].rope) { r++; thing(m.id, `c18a_rope${r}`, '帆の綱', p, 'c18x_rope', `c18a_x_r${r}`, null); } });
  // ───── 頂上 ─────
  const t = maps[W.top], T = TP; trig(t, 'c18a_top_event', T.line, after(A.wreck, A.act1)); trig(t, 'c18a_top_event', { x: 0, y: 0, w: t.w, h: t.h }, after(A.eater, A.act1));
  add(W.top, N('c18a_haruka_n', HARUKA18, T.haruka, 'c18a_haruka_out', 'c18a_x_haruka', { show: after(A.act1) })); thing(W.top, 'c18a_gull', 'カモメ', T.gull, 'c18x_gull', 'c18a_x_gull', after(A.eater)); thing(W.top, 'c18a_small', '小さな鳥', T.small, 'c18x_small', 'c18a_x_small', after(A.eater)); thing(W.top, 'c18a_birds', '鳥たち', T.birds, 'c18x_birds', 'c18a_x_birds', after(A.eater)); act(t, T.bow.x, T.bow.y, 'c18a_x_bow', after(A.eater));
}
