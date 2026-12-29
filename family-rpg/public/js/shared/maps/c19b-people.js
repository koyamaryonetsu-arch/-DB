// 第6部 第2章 第2幕: 人・調べる 物・場面の 線・宝箱・しかけの 絵を 地図に 足す（物語の 係。c19b.js の attachC19b から 1行で よぶ）※ ネタバレ注意
//   立つ 所は c19b-rows.js の C19B_POS、絵の 名前は c19b-looks.js、台本は data/story-c19b*.js（★ 今は 下じき。人と 場面は この 次）
import { npc, chests } from './c16-kit.js';
import { C19B_CHESTS, C19B_CHEST_IDS } from './c19b-names.js';
import { C19B_CHEST_SPOTS, PLAY19B } from './c19b-rows.js';
import { P19B } from './c19b-looks.js';

const thing = (m, id, name, [x, y], look, o = {}) => m?.npcs.push(Object.assign(npc(`c19b_${id}`, name, [x, y], look, '', { solid: false, ...o }), { deco: true, noShadow: true }));
export function attachPeople19b(maps) {
  // ───── しかけの 絵: ふいご・石の 粒（何番目か）─────  絵だけ（しらべると world/c19b-play.js が 受ける）
  for (const [id, b] of Object.entries(PLAY19B)) {
    for (const f of b.fuigo || []) thing(maps[id], f.id, 'ふいご', f.at, P19B.fui(f.dir));
    for (const s of b.ashi?.spans || []) s.stones.forEach((c, i) => thing(maps[id], `ten_${s.id}${i}`, '石', c, P19B.ten(i + 1)));
  }
  // ───── 宝箱 ─────
  let n = 0; for (const [id, l] of Object.entries(C19B_CHEST_SPOTS)) { chests(maps[id], l, C19B_CHEST_IDS.slice(n, n + l.length), C19B_CHESTS); n += l.length; }
}
