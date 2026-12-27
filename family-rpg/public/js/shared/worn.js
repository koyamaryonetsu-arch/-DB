// 家族ダンジョンの「職業と装備」: 出発の 前に 選んだ 職業と 装備を、その 冒険の 間だけ 重ねる（選び方・確かめ は shared/fd-kit.js、つける・はずす のは world/level-cap.js）
//   ・本物の char.job・char.equip・char.jobs は 書きかえない。強さ・姿・看板技・戦いの 人は、ここの worn(char) で 見る
//   ・しるしは Symbol の 名前（KIT）: JSON に 出ない（セーブ・引っこしコード・バックアップに ぜったい 残らない。level-cap.js の CAP と 同じ 考え）
//   ・char[KIT] = { job, equip, favorites?, bare }（ない 物は 本物の まま）。bare … ふだんと ちがう 品を 選んだ 場所: そこだけ 見た目装備を 外して 見せる（選んだ 品が 姿に 出る ように。本物の lookEquip は そのまま）
// 何も import しない（どこからでも 使える ように）
export const KIT = Symbol('fdKit');
// 今の 姿の キャラ: 重ねた 物が あれば 写し（しるしは 付かない）、なければ その まま
export function worn(ch) {
  if (!ch?.[KIT]) return ch;
  const { bare, ...kit } = ch[KIT];
  return bareLook({ ...ch, ...kit, [KIT]: null }, bare);
}
// 見た目装備を、その 場所だけ 外す（c は 写し。本物の lookEquip には さわらない）
export function bareLook(c, slots) {
  if (c.lookEquip && typeof c.lookEquip === 'object' && slots?.length) c.lookEquip = Object.fromEntries(Object.entries(c.lookEquip).filter(([s]) => !slots.includes(s)));
  return c;
}
// 重ねて いない 写し（本当の 強さの 計算）
export const unworn = (ch) => (ch?.[KIT] ? { ...ch, [KIT]: null } : ch);
