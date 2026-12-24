// 第5部 第1章 第2幕「草の海」の タイル（16×16 ドット）の 物語の 係の 分（第151回。1501〜1520）。render/tiles-c9a.js が まぜる
// ・首長の 背中の 肌・背中の ふち・ぬかるみ・たおれた 草 ／ C15B_STUBS … 絵の 係の タイル（1441〜1500）が ない 間の かりの 絵（絵が できたら そちらが 上に かさなる）
// ※ 首長の 背中（map.drift）では、肌・草は タイルでは なく 体の 1まい絵で かく（client/c15b-view.js の bodyCanvas・HIDDEN15）
import { T } from '../../shared/tiles.js';

const hash2 = (x, y, s = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
function hide(p, v) {
  p.rect(0, 0, 16, 16, '#4c98a2');
  for (let y = 0; y < 16; y += 4) for (let x = (y / 4) % 2 * 3; x < 16; x += 6) { p.hline(x, x + 3, y + 2, '#3c808e'); p.set(x + 1, y + 1, '#74bcbe'); p.set(x + 2, y + 1, '#74bcbe'); }
  if (v % 3 === 0) { p.ellipse(8, 8, 3.4, 2.4, '#2e6c7c'); p.ellipse(7.6, 7.6, 1.6, 1.1, '#5aacac'); }
}
function edge(p, v) { p.rect(0, 0, 16, 16, '#33707e'); for (let i = 0; i < 14; i++) p.set(Math.floor(hash2(i, v, 3) * 16), Math.floor(hash2(i, v, 7) * 16), i % 2 ? '#285c6a' : '#468c98'); }
function mud(p, v) {
  p.rect(0, 0, 16, 16, '#8a6a48');
  for (let i = 0; i < 26; i++) { const x = Math.floor(hash2(i, v, 1) * 16), y = Math.floor(hash2(i, v, 2) * 16); p.set(x, y, i % 3 ? '#765838' : '#a4845c'); }
  p.ellipse(5 + (v % 3) * 2, 9, 3.4, 1.6, '#6a4e32'); p.hline(4 + (v % 3) * 2, 6 + (v % 3) * 2, 8, '#c4a880');
}
function flat(p, v) { // たおれた 草（同じ 向きに ねて いる）
  p.rect(0, 0, 16, 16, '#a8b45a');
  for (let i = 0; i < 22; i++) { const x = Math.floor(hash2(i, v, 5) * 16), y = Math.floor(hash2(i, v, 6) * 16), l = 4 + Math.floor(hash2(i, v, 8) * 5), c = ['#c4cc78', '#8c9a46', '#d8d894', '#748a3c'][i % 4]; for (let k = 0; k < l; k++) p.set((x + k) % 16, (y + (k > l - 3 ? 1 : 0)) % 16, c); }
}
export const C15BX_PAINTERS = { [T.C15BX_HIDE]: hide, [T.C15BX_HIDE_EDGE]: edge, [T.C15BX_MUD]: mud, [T.C15BX_FLAT]: flat };
// ───── 絵の 係の タイルの かり ─────
const rtop = (p, v) => { p.rect(0, 0, 16, 16, '#dcc49a'); for (let i = 0; i < 16; i++) p.set(Math.floor(hash2(i, v, 11) * 16), Math.floor(hash2(i, v, 12) * 16), i % 2 ? '#c4a87c' : '#ecdab4'); if (v % 4 === 0) p.hline(3, 11, 8, '#b89a70'); };
export const C15B_STUBS = {
  [T.C15B_BELOW]: (p) => p.rect(0, 0, 16, 16, '#5f9f4c'), [T.C15B_RTOP]: rtop,
  [T.C15B_SPIRE]: (p, v) => { rtop(p, v); p.ellipse(8, 9, 6, 5.4, '#8a6a4a'); p.ellipse(7.4, 8, 5, 4.2, '#a88460'); p.ellipse(7, 5.6, 3.6, 1.8, '#7cb452'); },
  [T.C15B_PERCH]: (p, v) => { p.rect(0, 0, 16, 16, '#8ec85c'); p.rect(7, 9, 2, 6, '#7a5a34'); p.ellipse(8, 6, 6, 4.8, '#3a8a44'); p.ellipse(7, 5, 4.2, 3, '#66b04e'); p.set(11 - (v % 3), 4, '#f0c040'); },
};
