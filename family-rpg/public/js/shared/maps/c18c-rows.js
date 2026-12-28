// 第6部 第1章 第3幕の 地図の 形。★ いまは 物語の 係の かりの 物（四角い 部屋だけ）。土地の 係の c18c-rows.js で まるごと 置きかえる ※ ネタバレ注意
//   ここに ある 名前は、c18c.js・c18c-spots.js・c18c-people.js が 使うので、形を かえても のこす: *_ROWS18C・*_POS18C・*_ITEMS18C・*_CHESTS18C・TOWN_GATE18C・TOWN_BACK18C
//   #: かべ  f: 床（文字の 表は c18c.js の LEG）
//   ITEMS … 調べる 物 { id, x, y, w }（id が 台本 c18c_x_<id>。印で 出る／なくなる 物は flag・not。絵の k は 土地の 係）
const room = (w, h) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (x && y && x < w - 1 && y < h - 1 ? 'f' : '#')).join(''));
const q = (x, y) => ({ x, y }), it = (id, x, y, w = 1, o = {}) => ({ id, x, y, w, ...o });

// ───── 町（54×50。数は 土地の 係の 下書きと 同じ）─────  hold … 綱倉の 床の 戸（1段目）
export const TOWN_ROWS18C = room(54, 50);
export const TOWN_POS18C = {
  arrive: q(26, 45), south: q(26, 48), back: q(26, 46), square: q(26, 41), towa: q(26, 9), guest: q(12, 38), hall: q(41, 38), window: q(45, 22), ladder: q(37, 5), ladderOut: q(37, 6), hold: q(47, 41),
};
export const TOWN_ITEMS18C = [
  it('stall', 20, 41), it('beans', 34, 41), it('oil', 10, 31), it('board', 46, 43), it('rope', 48, 43), // 1段目
  it('round', 23, 22), it('wash', 12, 26, 3), it('stick', 15, 26), it('sign', 39, 37), it('post', 28, 26), it('clock', 31, 17), it('win', 43, 22), it('narabi', 8, 22), // 2段目
  it('ladder', 36, 5), it('bell', 40, 9), // 3段目
];
// ───── しおり場 ─────  chairs … いすの 列（11。左から）
export const EDGE_ROWS18C = room(44, 30);
export const EDGE_POS18C = { arrive: q(22, 25), south: q(22, 28), north: q(22, 1), back: q(22, 3), stand: q(22, 5), chairs: { x: 12, y: 14, n: 11, dx: 2 }, seto: q(22, 9), rest: q(33, 8) };
export const EDGE_ITEMS18C = [it('stone', 7, 12, 3), it('broom', 19, 4), it('sand', 25, 4)];
// ───── 家の 中 ─────
export const TOWA_ROWS18C = room(18, 14), TOWA_POS18C = { arrive: q(9, 11), south: q(9, 12), towa: q(9, 5), table: q(5, 7), seto: q(13, 9) };
export const TOWA_ITEMS18C = [it('bowls', 4, 6, 2), it('sail', 9, 3, 3), it('pins', 12, 4), it('spool', 14, 4), it('stove', 3, 3)];
export const GUEST_ROWS18C = room(40, 18), GUEST_POS18C = { arrive: q(20, 15), south: q(20, 16), ring: q(20, 9), kanna: q(8, 6), yonaga: q(34, 12), sawara: q(29, 6), wall: q(16, 13) };
export const GUEST_ITEMS18C = [it('nails', 16, 2, 9), it('kanna', 7, 4, 2), it('pods', 14, 9)];
export const HALL_ROWS18C = room(24, 16), HALL_POS18C = { arrive: q(12, 13), south: q(12, 14), pan: q(12, 4) };
export const HALL_ITEMS18C = [it('pan', 12, 3, 3)];
export const WIN_ROWS18C = room(14, 12), WIN_POS18C = { arrive: q(7, 9), south: q(7, 10), desk: q(7, 5), window: q(10, 2) };
export const WIN_ITEMS18C = [it('desk', 7, 4, 2)];
// ───── 綱倉の 床下（魔物が 出る）─────
export const HOLD_ROWS18C = room(32, 26), HOLD_POS18C = { arrive: q(16, 21), south: q(16, 23) };
export const HOLD_CHESTS18C = [[5, 4], [26, 6]];
// ───── 帆の 上 1〜3階（48×44）・一番 高い 所 ─────  names … 名前の 見える 帆の 線・tsugi … 2階の ツギ・boss* … 3階の 灯食い
const sail = (o = {}) => ({ arrive: q(23, 40), south: q(23, 42), north: q(30, 2), back: q(30, 4), ...o }), line = (y) => ({ x: 1, y, w: 46, h: 1 });
export const SAIL_ROWS18C = [1, 2, 3].map(() => room(48, 44));
export const SAIL_POS18C = [
  sail({ names: [line(33), line(24), line(12)] }), sail({ names: [line(33)], tsugi: q(27, 20), shop: q(25, 21) }), sail({ boss: q(26, 14), bossStart: q(26, 19), bossTrig: line(21) }),
];
export const SAIL_ITEMS18C = [
  [it('name', 20, 36), it('below', 12, 30), it('sbroom', 26, 38)], [it('today', 28, 20), it('patch', 12, 12), it('reel', 34, 26)], [it('thin', 14, 30), it('powder', 26, 12, 1, { flag: 'c18c_moth' })],
];
export const SAIL_CHESTS18C = [[[6, 30], [40, 20], [8, 8]], [[6, 28], [42, 18], [10, 6]], [[6, 30], [42, 24], [8, 8]]];
export const TOP_ROWS18C = room(40, 32), TOP_POS18C = { arrive: q(20, 28), south: q(20, 30), tear: { x: 20, y: 10, w: 9 }, haruka: q(20, 11), towa: q(18, 12), start: q(20, 16), line: { x: 1, y: 19, w: 38, h: 1 } };
export const TOP_ITEMS18C = [it('seam', 20, 9, 3, { flag: 'c18c_tear' }), it('needle', 17, 10, 1, { flag: 'c18c_tear' })];
// 第2幕の 地図との つなぎ目（かりの 所。土地の 係が 決め直して よい）: 船団 3階の 奥、町側の 道
export const TOWN_GATE18C = q(8, 1), TOWN_BACK18C = q(9, 2);
