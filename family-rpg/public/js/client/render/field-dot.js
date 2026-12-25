// 2.5D の フィールド（render/field3d.js の カメラ）が 画面に 入れる 広さ
export const PITCH = 55 * Math.PI / 180; // カメラの かたむき
// 画面の 上下の はんぶんに 入る マス: みじかい ほうの へんに 12〜14マス
export const viewHalf = (w, h) => Math.max((12 / 2) / (w / h), (14 * Math.sin(PITCH)) / 2);
