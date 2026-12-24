// 第5部 第3章 第4幕「ゼロバン」の 戦いに 来る 友だち（二段めから 1回ずつ。文は docs/part5-ch3/serifu-c17cd.txt の「戦いの間」）※ ネタバレ注意
//   flag … 第3幕で 名前を よんだ 所の 印（C17C_CALLS）。印が ある 友だちから、この 順に 来る。足りない 時も、かならず FRIEND_MIN は 来る
//   kind … battle-c17d.js の friendDo が する 事／ sp … がめんに 出す 絵（魔物の id）
import { C17C_CALLS as F } from '../maps/c17c-flags.js';

export const FRIEND_MIN = 3;
export const FRIENDS17 = [
  { id: 'neck', name: '首長', flag: F.beach, kind: 'guard', sp: '', line: '長い首が、伸びてきた！全員を、背中の後ろに守った！' },
  { id: 'king', name: '大あごの王', flag: F.hill1, kind: 'stop', sp: 'c15d_king', line: '王が、ほえた！ゼロバンが、一回、動けない！' },
  { id: 'dorodon', name: 'ドロドン', flag: F.mt, kind: 'hit3', sp: 'c16b_dorodon', line: '走ってきた！…走って、通り過ぎた！三回、ぶつけて！' },
  { id: 'mofu', name: 'モフ大王', flag: F.mt, kind: 'heal', sp: 'c16c_mofu', line: 'みんなを、ぎゅう！体力が、もどった！' },
  { id: 'nobose', name: 'ノボセ', flag: F.valley1, kind: 'peel', sp: 'c16a_nobose', line: '「のぼー…」いい湯気だ！番号札が、全部はがれた！' },
  { id: 'doko', name: 'ドコ', flag: F.valley1, kind: 'big', sp: '', line: 'ドン、ドコ、ドン！全員の、次の技が大きくなる！' },
  { id: 'captain', name: 'ツリバリ船長', flag: F.cave, kind: 'barrel', sp: 'c15c_captain', line: '「たるを、転がせーっ！」ウキ「船長ー、宇宙に流されてますー」' },
  { id: 'hiemoe', name: 'ヒエモエ', flag: F.mt, kind: 'warm', sp: 'c16d_hiemoe', line: '寝たまま、転がってきた！熱い！冷たい！…すう。' },
];
// 来る 友だちの id（has … その 印が あるか）
export function friends17Of(has = () => false) {
  const on = FRIENDS17.filter((f) => has(f.flag)), rest = FRIENDS17.filter((f) => !on.includes(f));
  return [...on, ...rest.slice(0, Math.max(0, FRIEND_MIN - on.length))].map((f) => f.id);
}
