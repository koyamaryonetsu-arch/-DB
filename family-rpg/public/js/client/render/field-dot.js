// せかいの 1ドット（1マス = 16）が 画面で 何 css px か: 2.5D の フィールド（render/field3d.js の カメラ）と、
// 装備の 画面に 立つ 人（ui/gear-stage.js）が おなじ 大きさに なる ように、ここ 1か所で きめる
export const PITCH = 55 * Math.PI / 180; // カメラの かたむき
// 画面の 上下の はんぶんに 入る マス: みじかい ほうの へんに 12〜14マス
export const viewHalf = (w, h) => Math.max((12 / 2) / (w / h), (14 * Math.sin(PITCH)) / 2);
export const fieldDot = (w, h) => h / (2 * viewHalf(w, h)) / 16;

// 画面の 1ドットに 使う 本当の 画素の 数（整数）: フィールドに いちばん 近い 数。絵の こまかさ（max）より 大きく しない・room（入る 数）まで
export const stageDot = (w, h, dpr = 1, { max = 8, room = Infinity } = {}) => Math.max(1, Math.min(max, Math.floor(room), Math.round(fieldDot(w, h) * (dpr || 1))));
