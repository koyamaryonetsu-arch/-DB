// 第3部 第1章 第2幕「鉱山の底の先」の 戦いの 背景（c9a-bg.js の drawC9aBg から よぶ。BW×BH の まま かく。hor … 地面の たかさ）
// ・c9b_under（deco 'c9b_under'）… 大地の下: まっ暗な 大きな 空に、今まで もぐった ダンジョンの「底」が 天じょうから ぶら下がる。
//   遠くに 小さな 明かり・すいしょうの 柱・光る こけ（たてあな・大地の下・暗い 所の 大ミミズ）
// ・c9b_feast（deco 'c9b_feast'）… 大王の やしきの ごちそうの 間: 赤い たれまく・明かりの つぼ・長い テーブル（手下・大王の 戦い）
// 第3部 第1章 第3幕（地下の川・さかさのピラミッド・音の間。c9c-bg.js）もここから
import { C9C_BG, C9C_DECOS, drawC9cBg, drawC9cFloorBg } from './c9c-bg.js';
// 第3部 第1章 第4幕（ふたごの道・星のはかば。c9d-bg.js）
import { C9D_BG, C9D_DECOS, drawC9dBg, drawC9dFloorBg } from './c9d-bg.js';
// 第3部 第2章 第1幕（古い道・熱の間・根の国・大木の前。c10a-bg.js）
import { C10A_BG, C10A_DECOS, drawC10aBg, drawC10aFloorBg } from './c10a-bg.js';
// 第3部 第2章 第2幕（水鏡の うら・かれた間・氷の下の道・月の間。c10b-bg.js）
import { C10B_BG, C10B_DECOS, drawC10bBg, drawC10bFloorBg } from './c10b-bg.js';
// 第3部 第2章 第3幕（空の 小島・うかぶ いせき・ベルトの 工場・少年の 間。c10c-bg.js）
import { C10C_BG, C10C_DECOS, drawC10cBg, drawC10cFloorBg } from './c10c-bg.js';
// 第3部 第2章 第4幕（星の 階段・いただき。c10d-bg.js）
import { C10D_BG, C10D_DECOS, drawC10dBg, drawC10dFloorBg } from './c10d-bg.js';
// 第3部 第3章 第1幕（星の船の 上・星座の 島・星座の門の 前。c11a-bg.js）
import { C11A_BG, C11A_DECOS, drawC11aBg, drawC11aFloorBg } from './c11a-bg.js';
// 第3部 第3章 第2幕（うらの 町の 道・名前の 塔の おもて／うら・塔の 上の テラス。c11b-bg.js）
import { C11B_BG, C11B_DECOS, drawC11bBg, drawC11bFloorBg } from './c11b-bg.js';
// 第3部 第3章 第3幕（はかりの 回ろう・名前の 塔の 前・大とびらの 前。c11c-bg.js）
import { C11C_BG, C11C_DECOS, drawC11cBg, drawC11cFloorBg } from './c11c-bg.js';
// 第3部 第3章 第4幕（かがやきの 塔・音の 間・玉座の 間。c11d-bg.js）
import { C11D_BG, C11D_DECOS, drawC11dBg, drawC11dFloorBg } from './c11d-bg.js';
// 第4部 第1章 第1幕（森の おく・砂に うもれた 船の 中・月の わたの 島・カモメ港。c12a-bg.js）
import { C12A_BG, C12A_DECOS, drawC12aBg, drawC12aFloorBg } from './c12a-bg.js';
// 第4部 第1章 第2幕（海の 上・まき貝の 中・魔女の 広間。c12b-bg.js）
import { C12B_BG, C12B_DECOS, drawC12bBg, drawC12bFloorBg } from './c12b-bg.js';
// 第4部 第1章 第3幕（かれ川の 谷・ダムの 中・制御室。c12c-bg.js）
import { C12C_BG, C12C_DECOS, drawC12cBg, drawC12cFloorBg } from './c12c-bg.js';
// 第4部 第1章 第4幕（みなもとの 山の 洞窟・みなもと湖。c12d-bg.js）
import { C12D_BG, C12D_DECOS, drawC12dBg, drawC12dFloorBg } from './c12d-bg.js';
// 第4部 第2章 第1幕（ハーベスタへの 道・大食料庫・森の 洞窟。c13a-bg.js）
import { C13A_BG, C13A_DECOS, drawC13aBg, drawC13aFloorBg } from './c13a-bg.js';
// 第4部 第2章 第2幕（暗い 道・古い 城・塔の 上。c13b-bg.js）
import { C13B_BG, C13B_DECOS, drawC13bBg, drawC13bFloorBg } from './c13b-bg.js';
// 第4部 第2章 第3幕（高原・塔の 中・塔の 上。c13c-bg.js）
import { C13C_BG, C13C_DECOS, drawC13cBg, drawC13cFloorBg } from './c13c-bg.js';
// 第4部 第2章 第4幕（湖・塔の 中・塔の 上の 円い 部屋。c13d-bg.js）
import { C13D_BG, C13D_DECOS, drawC13dBg, drawC13dFloorBg } from './c13d-bg.js';
// 第4部 第3章 第1幕（谷の 道・大倉・屋根うら。c14a-bg.js）
import { C14A_BG, C14A_DECOS, drawC14aBg, drawC14aFloorBg } from './c14a-bg.js';
// 第146回 第2幕（豆の木・雲の上の 屋敷・奥の 広間。c14b-bg.js）
import { C14B_BG, C14B_DECOS, drawC14bBg, drawC14bFloorBg } from './c14b-bg.js';
// 第147回 第3幕（かれた 水門・蔵・消えた 通り・止まった 谷。c14c-bg.js）
import { C14C_BG, C14C_DECOS, drawC14cBg, drawC14cFloorBg } from './c14c-bg.js';
// 第148回 第4幕（谷の いちばん下・いちばん おく・わけあう日の 夜明け。c14d-bg.js）
import { C14D_BG, C14D_DECOS, drawC14dBg, drawC14dFloorBg } from './c14d-bg.js';
import { C15A_BG, C15A_DECOS, drawC15aBg, drawC15aFloorBg } from './c15a-bg.js'; // 第150回 第5部 第1幕
import { C15D_BG, C15D_DECOS, drawC15dBg, drawC15dFloorBg } from './c15d-bg.js'; // 第154回 第5部 第4幕
import { C16A_BG, C16A_DECOS, drawC16aBg, drawC16aFloorBg } from './c16a-bg.js'; // 第156回 第5部 第2章 第1幕
import { C16BC_BG, C16BC_DECOS, drawC16bcBg, drawC16bcFloorBg } from './c16bc-bg.js'; // 第157回 第2章 第2幕・第3幕
import { C16D_BG, C16D_DECOS, drawC16dBg, drawC16dFloorBg } from './c16d-bg.js'; // 第158回 第4幕
import { C17_BG, C17_DECOS, drawC17Bg, drawC17FloorBg } from './c17-bg.js'; // 第159回 第3章
import { C18_BG, C18_DECOS, drawC18Bg, drawC18FloorBg } from './c18-bg.js'; // 第173回 第6部
import { C15B_BG, C15B_DECOS, drawC15bBg, drawC15bFloorBg } from './c15b-bg.js'; // 第151回 第5部 第2幕
import { C15C_BG, C15C_DECOS, drawC15cBg, drawC15cFloorBg } from './c15c-bg.js'; // 第153回 第5部 第3幕

const BW = 256, BH = 144;

export const C9B_BG = {
  c9b_under: { sky: ['#04040c', '#080816', '#0e0e22', '#16162e'], far: '#10101e', near: '#0c0c18', ground: ['#24222e', '#1c1a26'], deco: 'c9b_under' },
  c9b_feast: { sky: ['#1a0e10', '#2a1416', '#3a1c1c', '#4a2622'], far: '#3a1e18', near: '#2a1612', ground: ['#5a3a26', '#4a2e1e'], deco: 'c9b_feast' },
  ...C9C_BG,
  ...C9D_BG,
  ...C10A_BG,
  ...C10B_BG,
  ...C10C_BG,
  ...C10D_BG,
  ...C11A_BG,
  ...C11B_BG,
  ...C11C_BG,
  ...C11D_BG,
  ...C12A_BG,
  ...C12B_BG,
  ...C12C_BG,
  ...C12D_BG,
  ...C13A_BG,
  ...C13B_BG,
  ...C13C_BG,
  ...C13D_BG,
  ...C14A_BG,
  ...C14B_BG,
  ...C14C_BG,
  ...C14D_BG,
  ...C15A_BG,
  ...C15D_BG,
  ...C16A_BG,
  ...C16BC_BG,
  ...C16D_BG,
  ...C17_BG,
  ...C18_BG,
  ...C15B_BG,
  ...C15C_BG,
};
export const C9B_DECOS = new Set(Object.keys(C9B_BG));

const rnd = (i, s = 1) => {
  const v = Math.sin(i * 127.1 * s + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const disc = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };
const tri = (x, a, b, c, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.lineTo(...c); x.closePath(); x.fill(); };

// 天じょうから ぶら下がる ダンジョンの 底（さかさの ピラミッド・鉱山の 岩・神殿の 柱）
function hanging(x, hor) {
  // さかさの ピラミッド（遠く。うすい 色）
  x.globalAlpha = 0.55;
  tri(x, [34, 0], [96, 0], [65, 46], '#3a3420');
  tri(x, [65, 0], [96, 0], [65, 46], '#2a2616');
  x.fillStyle = '#4a4228';
  for (let i = 1; i < 5; i++) x.fillRect(34 + i * 6, i * 9, 62 - i * 12, 1);
  // 鉱山の 底（ごつごつ した 岩と 光る 鉱石）
  x.fillStyle = '#2a2a36';
  x.beginPath();
  x.moveTo(140, 0);
  for (let i = 0; i <= 10; i++) x.lineTo(140 + i * 5, 14 + Math.round(rnd(i, 2.3) * 16) + (i > 3 && i < 7 ? 10 : 0));
  x.lineTo(190, 0);
  x.closePath();
  x.fill();
  for (let i = 0; i < 5; i++) {
    x.fillStyle = i % 2 ? '#bfe8ff' : '#ffd66b';
    x.fillRect(146 + i * 9, 10 + Math.round(rnd(i, 5.1) * 14), 2, 2);
  }
  // 水の神殿の 柱（さかさ）
  x.fillStyle = '#2a3a4a';
  for (const cx of [214, 226, 238]) x.fillRect(cx, 0, 6, 26 + (cx === 226 ? 6 : 0));
  x.fillRect(208, 26, 38, 4);
  x.globalAlpha = 1;
  // 遠くの 小さな 明かり（地下の 村）
  for (const [cx, cy] of [[112, hor - 26], [120, hor - 24], [116, hor - 30]]) {
    x.globalAlpha = 0.35;
    disc(x, cx, cy, 2, '#ffd66b');
    x.globalAlpha = 0.9;
    x.fillStyle = '#ffe9a0';
    x.fillRect(cx, cy, 1, 1);
  }
  x.globalAlpha = 1;
}
function drawUnder(x, hor) {
  // 遠くの まっ暗な 空の 光の つぶ（ただよう 胞子）
  for (let i = 0; i < 40; i++) {
    x.globalAlpha = 0.2 + rnd(i, 4.1) * 0.5;
    x.fillStyle = i % 3 ? '#8affc8' : '#bfe8ff';
    x.fillRect(Math.round(rnd(i, 1.3) * BW), Math.round(rnd(i, 2.9) * (hor - 10)), 1, 1);
  }
  x.globalAlpha = 1;
  hanging(x, hor);
  // すいしょうの 柱（左右）
  for (const [cx, h, c] of [[18, 46, '#5ac8e8'], [236, 38, '#7ad8f0'], [200, 22, '#5ab8d8']]) {
    x.globalAlpha = 0.2;
    disc(x, cx, hor - h / 2, h * 0.6, c);
    x.globalAlpha = 1;
    tri(x, [cx - 6, hor], [cx, hor - h], [cx + 6, hor], c);
    tri(x, [cx, hor], [cx, hor - h], [cx + 6, hor], '#c8f4ff');
  }
  // 地面の 岩
  x.fillStyle = '#16141e';
  for (let i = 0; i < BW; i += 4) x.fillRect(i, hor - 3 - Math.round(Math.abs(Math.sin(i * 0.07)) * 6), 4, 6);
  // 光る こけ
  for (let i = 0; i < 20; i++) {
    x.globalAlpha = 0.5 + rnd(i, 2.2) * 0.4;
    x.fillStyle = i % 3 ? '#8aff9a' : '#c8ffb0';
    x.fillRect(Math.round(rnd(i, 6.1) * BW), hor - 2 - Math.round(rnd(i, 8.3) * 6), 2, 1);
  }
  x.globalAlpha = 1;
}

// ごちそうの 間: 赤い たれまく・明かりの つぼ・王さまの はた
function drawFeast(x, hor) {
  // かべの 石
  x.fillStyle = 'rgba(0,0,0,0.18)';
  for (let y = 8; y < hor; y += 10) x.fillRect(0, y, BW, 1);
  for (let y = 8, r = 0; y < hor; y += 10, r++) for (let k = (r * 13) % 24; k < BW; k += 24) x.fillRect(k, y - 9, 1, 9);
  // 赤い たれまく
  for (const cx of [0, 64, 128, 192, 256]) {
    x.fillStyle = '#9a1a24';
    x.beginPath();
    x.moveTo(cx - 22, 0);
    x.quadraticCurveTo(cx - 10, 26, cx - 22, 40);
    x.lineTo(cx - 14, 40);
    x.quadraticCurveTo(cx, 18, cx + 14, 40);
    x.lineTo(cx + 22, 40);
    x.quadraticCurveTo(cx + 10, 26, cx + 22, 0);
    x.closePath();
    x.fill();
    x.fillStyle = '#ffd040';
    x.fillRect(cx - 22, 0, 44, 2);
  }
  // 王さまの はた（もぐらの 顔と かんむり。もとの 作品の しるしでは ない）
  for (const cx of [96, 160]) {
    x.fillStyle = '#d8303a';
    x.fillRect(cx - 9, 44, 18, 26);
    tri(x, [cx - 9, 70], [cx, 64], [cx + 9, 70], '#3a1c1c');
    disc(x, cx, 55, 5, '#8a6448');
    disc(x, cx, 57, 2, '#ff8a9a');
    x.fillStyle = '#ffd040';
    x.fillRect(cx - 4, 47, 8, 2);
    x.fillRect(cx - 4, 45, 1, 2);
    x.fillRect(cx, 44, 1, 3);
    x.fillRect(cx + 3, 45, 1, 2);
  }
  // 明かりの つぼ（光る こけ が 入って いる）
  for (const cx of [30, 128, 226]) {
    x.globalAlpha = 0.28;
    disc(x, cx, hor - 30, 14, '#ffd66b');
    x.globalAlpha = 1;
    x.fillStyle = '#6a4a2a';
    x.fillRect(cx - 4, hor - 24, 8, 24);
    x.fillStyle = '#c8a050';
    x.fillRect(cx - 6, hor - 28, 12, 4);
    disc(x, cx, hor - 32, 4, '#c8ff8a');
    x.fillStyle = '#ffffff';
    x.fillRect(cx - 1, hor - 34, 1, 1);
  }
  // 長い テーブル（おくに）
  x.fillStyle = '#7a4a2a';
  x.fillRect(48, hor - 14, 160, 6);
  x.fillStyle = '#f0e0c8';
  x.fillRect(48, hor - 16, 160, 3);
  x.fillStyle = '#5a3418';
  for (const cx of [54, 128, 200]) x.fillRect(cx, hor - 8, 3, 8);
}

export function drawC9bBg(x, d, hor) {
  if (C9C_DECOS.has(d.deco)) return drawC9cBg(x, d, hor);
  if (C9D_DECOS.has(d.deco)) return drawC9dBg(x, d, hor);
  if (C10A_DECOS.has(d.deco)) return drawC10aBg(x, d, hor);
  if (C10B_DECOS.has(d.deco)) return drawC10bBg(x, d, hor);
  if (C10C_DECOS.has(d.deco)) return drawC10cBg(x, d, hor);
  if (C10D_DECOS.has(d.deco)) return drawC10dBg(x, d, hor);
  if (C11A_DECOS.has(d.deco)) return drawC11aBg(x, d, hor);
  if (C11B_DECOS.has(d.deco)) return drawC11bBg(x, d, hor);
  if (C11C_DECOS.has(d.deco)) return drawC11cBg(x, d, hor);
  if (C11D_DECOS.has(d.deco)) return drawC11dBg(x, d, hor);
  if (C12A_DECOS.has(d.deco)) return drawC12aBg(x, d, hor);
  if (C12B_DECOS.has(d.deco)) return drawC12bBg(x, d, hor);
  if (C12C_DECOS.has(d.deco)) return drawC12cBg(x, d, hor);
  if (C12D_DECOS.has(d.deco)) return drawC12dBg(x, d, hor);
  if (C13A_DECOS.has(d.deco)) return drawC13aBg(x, d, hor);
  if (C13B_DECOS.has(d.deco)) return drawC13bBg(x, d, hor);
  if (C13C_DECOS.has(d.deco)) return drawC13cBg(x, d, hor);
  if (C13D_DECOS.has(d.deco)) return drawC13dBg(x, d, hor);
  if (C14A_DECOS.has(d.deco)) return drawC14aBg(x, d, hor);
  if (C14B_DECOS.has(d.deco)) return drawC14bBg(x, d, hor);
  if (C14C_DECOS.has(d.deco)) return drawC14cBg(x, d, hor);
  if (C14D_DECOS.has(d.deco)) return drawC14dBg(x, d, hor);
  if (C15A_DECOS.has(d.deco)) return drawC15aBg(x, d, hor);
  if (C16A_DECOS.has(d.deco)) return drawC16aBg(x, d, hor);
  if (C15D_DECOS.has(d.deco)) return drawC15dBg(x, d, hor);
  if (C16BC_DECOS.has(d.deco)) return drawC16bcBg(x, d, hor);
  if (C16D_DECOS.has(d.deco)) return drawC16dBg(x, d, hor);
  if (C17_DECOS.has(d.deco)) return drawC17Bg(x, d, hor);
  if (C18_DECOS.has(d.deco)) return drawC18Bg(x, d, hor);
  if (C15B_DECOS.has(d.deco)) return drawC15bBg(x, d, hor);
  if (C15C_DECOS.has(d.deco)) return drawC15cBg(x, d, hor);
  if (d.deco === 'c9b_feast') drawFeast(x, hor);
  else drawUnder(x, hor);
}

// ゆか: 大地の下 … 黒い すなと 光る こけ ／ ごちそうの 間 … 赤い じゅうたんと 木の ゆか
export function drawC9bFloorBg(x, d, hor) {
  if (C9C_DECOS.has(d.deco)) return drawC9cFloorBg(x, d, hor);
  if (C9D_DECOS.has(d.deco)) return drawC9dFloorBg(x, d, hor);
  if (C10A_DECOS.has(d.deco)) return drawC10aFloorBg(x, d, hor);
  if (C10B_DECOS.has(d.deco)) return drawC10bFloorBg(x, d, hor);
  if (C10C_DECOS.has(d.deco)) return drawC10cFloorBg(x, d, hor);
  if (C10D_DECOS.has(d.deco)) return drawC10dFloorBg(x, d, hor);
  if (C11A_DECOS.has(d.deco)) return drawC11aFloorBg(x, d, hor);
  if (C11B_DECOS.has(d.deco)) return drawC11bFloorBg(x, d, hor);
  if (C11C_DECOS.has(d.deco)) return drawC11cFloorBg(x, d, hor);
  if (C11D_DECOS.has(d.deco)) return drawC11dFloorBg(x, d, hor);
  if (C12A_DECOS.has(d.deco)) return drawC12aFloorBg(x, d, hor);
  if (C12B_DECOS.has(d.deco)) return drawC12bFloorBg(x, d, hor);
  if (C12C_DECOS.has(d.deco)) return drawC12cFloorBg(x, d, hor);
  if (C12D_DECOS.has(d.deco)) return drawC12dFloorBg(x, d, hor);
  if (C13A_DECOS.has(d.deco)) return drawC13aFloorBg(x, d, hor);
  if (C13B_DECOS.has(d.deco)) return drawC13bFloorBg(x, d, hor);
  if (C13C_DECOS.has(d.deco)) return drawC13cFloorBg(x, d, hor);
  if (C13D_DECOS.has(d.deco)) return drawC13dFloorBg(x, d, hor);
  if (C14A_DECOS.has(d.deco)) return drawC14aFloorBg(x, d, hor);
  if (C14B_DECOS.has(d.deco)) return drawC14bFloorBg(x, d, hor);
  if (C14C_DECOS.has(d.deco)) return drawC14cFloorBg(x, d, hor);
  if (C14D_DECOS.has(d.deco)) return drawC14dFloorBg(x, d, hor);
  if (C15A_DECOS.has(d.deco)) return drawC15aFloorBg(x, d, hor);
  if (C16A_DECOS.has(d.deco)) return drawC16aFloorBg(x, d, hor);
  if (C15D_DECOS.has(d.deco)) return drawC15dFloorBg(x, d, hor);
  if (C16BC_DECOS.has(d.deco)) return drawC16bcFloorBg(x, d, hor);
  if (C16D_DECOS.has(d.deco)) return drawC16dFloorBg(x, d, hor);
  if (C17_DECOS.has(d.deco)) return drawC17FloorBg(x, d, hor);
  if (C18_DECOS.has(d.deco)) return drawC18FloorBg(x, d, hor);
  if (C15B_DECOS.has(d.deco)) return drawC15bFloorBg(x, d, hor);
  if (C15C_DECOS.has(d.deco)) return drawC15cFloorBg(x, d, hor);
  if (d.deco === 'c9b_feast') {
    x.fillStyle = 'rgba(0,0,0,0.2)';
    for (let y = hor + 6; y < BH; y += 8) x.fillRect(0, y, BW, 1);
    x.fillStyle = '#9a1a24';
    x.beginPath();
    x.moveTo(96, hor + 2);
    x.lineTo(160, hor + 2);
    x.lineTo(200, BH);
    x.lineTo(56, BH);
    x.closePath();
    x.fill();
    x.fillStyle = '#ffd040';
    x.fillRect(96, hor + 2, 64, 1);
    return;
  }
  x.fillStyle = 'rgba(0,0,0,0.22)';
  for (let i = 0; i < 40; i++) x.fillRect(Math.round(rnd(i, 3.7) * BW), hor + 3 + Math.round(rnd(i, 6.5) * (BH - hor - 6)), 3, 1);
  for (let i = 0; i < 14; i++) {
    x.globalAlpha = 0.5 + rnd(i, 4.4) * 0.4;
    x.fillStyle = i % 2 ? '#8aff9a' : '#bfe8ff';
    x.fillRect(Math.round(rnd(i, 9.1) * BW), hor + 4 + Math.round(rnd(i, 5.7) * (BH - hor - 8)), 2, 1);
  }
  x.globalAlpha = 1;
}
