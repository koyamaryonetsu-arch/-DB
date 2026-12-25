// 第5部 第3章 第4幕（第159回 土地の 絵の 係）: 星の 甲板の 形と 場所（31×44。北 … 船の 先 / 南 … のぼって きた 所）※ ネタバレ注意
//   ' ' 空（通れない）/ d 甲板 / r 手すり（通れない。ふちは ぜんぶ 手すり ＝ 落ちる 所は ない）/ b 大きな ゆりかごの 下（通れない）
//   船の 形（half17d）は 絵（client/render/c17d-deck.js）も つかう。マスは かならず 絵の 甲板の 上
export const DECK_C17D = { x: 15.5, y0: 14, y1: 36.4 }; // 船の まん中の よこ・船の 先・うしろの はし
// y の 所の 甲板の はば（まん中から はしまで。船の 外は 0）
export function half17d(y) {
  const { y0, y1 } = DECK_C17D; if (y <= y0 || y >= y1) return 0;
  const w = 4.9 + 0.9 * Math.min(1, Math.max(0, (y - 19) / 8)), a = Math.min(1, (y - y0) / 6), b = Math.min(1, (y1 - y) / 3.4);
  return w * Math.sqrt(1 - (1 - a) ** 2) * (1 - (1 - b) ** 3.2) ** 0.5;
}
// 場面の 合図（見えない 役者。いる 間だけ、秒の ぶんで 進む）と、場面の 後の 形を きめる 進みの 印
export const DECK_CUE17D = { land: ['land17', 8, 'c17d_land'], moss: ['moss17', 5, 'c17d_moss'], lamp: ['lamp17', 4, 'c17d_home'] };
export const DECK_POS17D = {
  arrive: { x: 15, y: 33 }, bed: { x: 15, y: 22 }, // のぼって きた 所・ゆりかごの 足もと
  zero: { x: 15, y: 18 }, stand: { x: 15, y: 25 }, moss: { x: 20, y: 25 }, star: { x: 11, y: 27 }, // ゼロバン・家族が 立つ 所・こけの 船ばた・見張り星
  scene: { x: 9, y: 28, w: 13, h: 1 },
};
const on = (x, y) => { const h = half17d(y + 0.5); return h > 0.4 && Math.abs(x + 0.5 - DECK_C17D.x) <= h - 0.2; };
export const DECK_ROWS17D = Array.from({ length: 44 }, (_, y) => Array.from({ length: 31 }, (_, x) => {
  const B = DECK_POS17D.bed; if (!on(x, y)) return ' '; if (y >= B.y - 1 && y <= B.y && Math.abs(x - B.x) <= 2) return 'b';
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => on(x + a, y + b)) ? 'd' : 'r';
}).join(''));
