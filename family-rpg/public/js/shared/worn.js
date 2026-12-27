// 家族ダンジョンの「職業と装備」: 出発の 前に 選んだ 職業と 装備を、その 冒険の 間だけ 重ねる（選び方・確かめ は shared/fd-kit.js、つける・はずす のは world/level-cap.js）
//   ・本物の char.job・char.equip・char.jobs は 書きかえない。強さ・姿・看板技・戦いの 人は、ここの worn(char) で 見る
//   ・しるしは Symbol の 名前（KIT）: JSON に 出ない（セーブ・引っこしコード・バックアップに ぜったい 残らない。level-cap.js の CAP と 同じ 考え）
//   ・char[KIT] = { job, equip, favorites? }（ない 物は 本物の まま）
// 何も import しない（どこからでも 使える ように）
export const KIT = Symbol('fdKit');
// 今の 姿の キャラ: 重ねた 物が あれば 写し（しるしは 付かない）、なければ その まま
export const worn = (ch) => (ch?.[KIT] ? { ...ch, ...ch[KIT], [KIT]: null } : ch);
// 重ねて いない 写し（本当の 強さの 計算）
export const unworn = (ch) => (ch?.[KIT] ? { ...ch, [KIT]: null } : ch);
