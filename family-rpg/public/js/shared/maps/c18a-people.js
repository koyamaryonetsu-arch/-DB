// 第6部 第1章 第1幕: 人・調べる 物・場面の 線を 地図に 足す（第173回 物語の 係。c18a.js の attachC18a から 1行で よぶ）※ ネタバレ注意
//   外の 土地（野営地・丘・鉄の 森・港・ハネノ）は、前の 人・用事を へらさない。場所は c18a-spots.js
import { T } from '../tiles.js';
import { npc, after, trig, act, chests } from './c16-kit.js';
import { DRIFT_CHESTS18A, WRECK_CHESTS18A } from './c18a-rows.js';
import { BEACH_POS15A as B } from './c15a-rows.js';
import { C17A_MAP } from './c17a-flags.js';
import { HILL17D, MORN17D } from './c17d-names.js';
import { C17D } from './c17d-flags.js';
import { C18A as A, C18A_MAP as W, C18A_BATTLE, C18A_NEED } from './c18a-flags.js';
import { C18A_MARK as K, C18A_CHESTS, C18A_CHEST_IDS, HARUKA18 } from './c18a-names.js';
import { DP, WP, TP } from './c18a-spots.js';
import { C15A_ORCA } from './c15a-names.js';
import { MONSTERS } from '../data/monsters.js';

const N = (id, name, p, sprite, script, o = {}) => Object.assign(npc(id, name, [p.x, p.y], sprite, script, o), o.lift ? { lift: o.lift } : {}, o.noShadow ? { noShadow: true } : {});
const rect = ([x, y, w, h]) => ({ x, y, w, h });
// 丘の 手前: 丘に 船が すわった 後は 木・しげみ・岩・高い 花が ない（夜に 来た 鳥・相談・別れの 場面で、人と フウラが かくれない ように）。水・がけ・道は かえない。旗は 丘の 絵と 同じ（第1幕が まだの 家族の 画面でも 木が 出ない）
function openHill18(m, H) {
  const has = new Set(m.gates.map((g) => g.y * m.w + g.x)), low = [T.C16A_BUSH, T.C16A_ROCK, T.C16A_BLOOM];
  for (let y = H.y - 1; y <= H.y + 9; y++) for (let x = H.x - 7; x <= H.x + 8; x++) { const i = y * m.w + x, t = m.tiles[i]; if (!has.has(i) && (t === T.C16A_TREE || (y <= H.y + 6 && x >= H.x - 6 && low.includes(t)))) m.gates.push({ x, y, open: T.C16A_GRASS, closed: t, flag: C17D.land }); }
  m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g]));
}
export function attachPeople18(maps) {
  const add = (id, ...l) => maps[id]?.npcs.push(...l), thing = (id, nid, name, p, sprite, script, show, o = {}) => add(id, N(nid, name, p, sprite, script, { show, solid: false, ...o }));
  // ───── 外 ─────
  const camp = maps[MORN17D.map], hill = maps[HILL17D.map], sea = maps.sea, H = HILL17D.stand;
  if (hill) openHill18(hill, H);
  if (camp) {
    const z = after(C18A_NEED, A.bird); trig(camp, 'c18a_start_event', MORN17D.zone, z);
    thing(camp.id, 'c18a_tools', 'オルカの工具箱', { x: B.people.orca.x + 1, y: B.people.orca.y }, 'c18x_tools', 'c18a_x_tools', after(A.start)); thing(camp.id, 'c18a_chart', '足した地図', { x: B.people.chizu.x + 1, y: B.people.chizu.y + 1 }, 'c18x_chart', 'c18a_x_chart', after(A.start));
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
    const on = after(A.bird), wait = [['bento', '包みを二つ持った人', 24, 45, 'woman'], ['kasa', 'かさを持った人', 26, 45, 'girl']];
    for (const [k, name, x, y, art] of wait) add('sea', N(`c18a_${k}`, name, { x, y }, art, `c18a_${k}`, { solid: false, show: on }));
    // 旗の 番: 昼は 子ども・夜は 母（'@night' ＝ パーティーの 時計）。青い 帆の 船を 見た 後、まだ 話して いない 間は、夜も 子どもが となりに いる（話が 止まらない ように）。第2幕は この id で かくす
    const flagAt = { x: 22, y: 45 }, watch = (id, name, p, art, show, script = id) => add('sea', N(id, name, p, art, script, { solid: false, show }));
    watch('c18a_hata', '旗を持った子', flagAt, 'c18b_ko', { all: [A.bird], not: ['@night'] }); watch('c18a_haha', '旗を持った子の母', flagAt, 'c18b_haha_hata', { all: [A.bird, '@night'] });
    watch('c18a_hata_n', '旗を持った子', { x: 21, y: 45 }, 'c18b_ko_nashi', { all: [A.bird, K.blue, '@night'], not: [K.told] }, 'c18a_hata');
    thing('sea', 'c18a_post', 'カモメの止まり木', { x: 19, y: 45 }, 'c18x_post', 'c18a_x_post', on); thing('sea', 'c18a_board', '船着き場の板', { x: 27, y: 44 }, 'c18x_board', 'c18a_x_board', on); thing('sea', 'c18a_cups', '茶わん', { x: 25, y: 44 }, 'c18x_cups', 'c18a_x_cups', on); thing('sea', 'c18a_fish', '魚のかご', { x: 13, y: 45 }, 'c18x_fish', 'c18a_x_fish', on);
  }
  // ───── 吹きだまりの浜 ─────（ドアの すき間の 明かり・持ち主の いる ぼうし・風見の 絵は 土地の 係の 部品 wdlit・whq・wvane）
  const d = maps[W.drift]; if (!d) return; const all = { x: 0, y: 0, w: d.w, h: d.h }, wide = (m, p, r, s, show) => { for (let i = -r; i <= r; i++) act(m, p.x + i, p.y, s, show); }, art = (p, k, show = {}) => d.scenery.push({ k, x: p.x + 0.5, y: p.y + 0.86, ...show });
  trig(d, 'c18a_fall_event', all, after(K.flown, A.through)); trig(d, 'c18a_home_event', all, { not: [K.flown, A.through] }); trig(d, 'c18a_call_event', DP.call, after(A.through, K.voice));
  { const q = rect(DP.zones.doors); d.bgmAt = (x, y) => (x >= q.x && y >= q.y && x < q.x + q.w && y < q.y + q.h ? '' : null); } // ドアだけの 原は、曲を 止める（浜は わざと 風も ない。足音だけ）
  for (const k of ['hats', 'doors', 'letters', 'masts']) trig(d, `c18a_zone_${k}`, rect(DP.zones[k]), after(A.through));
  add(d.id, N('c18a_fuura_m', 'フウラ', DP.perch, 'c18a_fuura_mastout', 'c18a_x_fuura', { dir: 'right', big: true, lift: DP.perchTop / 16, noShadow: true, show: after(A.through) }));
  DP.lost.forEach((p, i) => { act(d, p.x, p.y, `c18a_x_hat${i + 1}`, after(A.through, K[`hat${i + 1}`])); art(p, `whq${i + 1}`, { not: K[`hat${i + 1}`] }); });
  act(d, DP.vane.x, DP.vane.y, 'c18a_x_vane', after([K.back1, K.back2, K.back3])); art(DP.vane, 'wvane', { flag: K.back3 });
  DP.doors.forEach((p, i) => { act(d, p.x, p.y, `c18a_x_door${i + 1}`); art(p, i === 6 ? 'wdlit7' : 'wdlit', { ...(i ? { flag: K[`d${i}`] } : {}), ...(i < 6 ? { not: K[`d${i + 1}`] } : {}) }); });
  DP.hats.forEach((p, i) => act(d, p.x, p.y, `c18a_x_cap${i + 1}`)); DP.letters.forEach((p, i) => act(d, p.x, p.y, `c18a_x_letter${i + 1}`));
  act(d, DP.kites.x, DP.kites.y, 'c18a_x_kites'); wide(d, DP.umbrella, 2, 'c18a_x_umbrella'); act(d, DP.mast.x, DP.mast.y, 'c18a_x_mast'); wide(d, DP.bottles, 1, 'c18a_x_bottle');
  // ───── 船の 山 ─────（物の 絵は 地図の マス）
  const [w1, w2, w3, w4] = [W.w1, W.w2, W.w3, W.w4].map((id) => maps[id]), F = WP;
  [w1, w2, w3, w4].forEach((m, i) => { trig(m, `c18a_w${i + 1}_event`, F[i].first, after(A.through, [K.gust, K.dish, K.room, K.sails][i])); for (const r of F[i].rope) act(m, r.x, r.y, `c18a_x_r${r.flag.slice(-1)}`); F[i].hole.forEach((p) => act(m, p.x, p.y, `c18a_x_hole${i + 1}`)); });
  wide(w1, F[0].blue, 2, 'c18a_x_blue'); act(w1, F[0].cargo.x, F[0].cargo.y, 'c18a_x_cargo'); act(w2, F[1].menu.x, F[1].menu.y, 'c18a_x_menu'); act(w2, F[1].dishes.x, F[1].dishes.y, 'c18a_x_dishes');
  for (const k of ['log', 'lamp', 'clock']) act(w3, F[2][k].x, F[2][k].y, `c18a_x_${k}`); wide(w3, F[2].bed, 1, 'c18a_x_bed'); act(w4, F[3].sail.x, F[3].sail.y, 'c18a_x_sail');
  trig(w3, 'c18a_ikari_event', F[2].line, after(A.through, A.wreck));
  add(W.w3, N('c18a_ikari_n', '錨鳴らし', F[2].bossAfter, MONSTERS[C18A_BATTLE.ikari] ? `monf:${C18A_BATTLE.ikari}@124` : 'c18x_bellman', 'c18a_x_ikari', { big: true, show: after(A.wreck) }));
  let n = 0; [[d, DRIFT_CHESTS18A], ...[w1, w2, w3, w4].map((m, i) => [m, WRECK_CHESTS18A[i]])].forEach(([m, l]) => { chests(m, l, C18A_CHEST_IDS.slice(n, n + l.length), C18A_CHESTS); n += l.length; });
  // ───── 頂上 ─────
  const t = maps[W.top], T = TP; trig(t, 'c18a_top_event', T.line, after(A.wreck, A.act1)); trig(t, 'c18a_top_event', { x: 0, y: 0, w: t.w, h: t.h }, after(A.eater, A.act1));
  add(W.top, N('c18a_haruka_n', HARUKA18, T.haruka, 'c18a_haruka_out', 'c18a_x_haruka', { show: after(A.act1) }), N('c18a_fuura_t', 'フウラ', T.fuura, 'c18a_fuura_out', 'c18a_x_fuura', { dir: 'right', big: true, show: after(A.eater) }));
  thing(W.top, 'c18a_gull', 'カモメ', T.gull, 'c18x_gull', 'c18a_x_gull', after(A.eater)); thing(W.top, 'c18a_small', '小さな鳥', T.small, 'c18x_small', 'c18a_x_small', after(A.eater));
  T.masts.forEach((p) => act(t, p.x, p.y, 'c18a_x_birds', after(A.eater))); wide(t, T.bow, 2, 'c18a_x_bow', after(A.eater));
}
