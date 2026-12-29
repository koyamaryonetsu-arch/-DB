// 第6部 第2章 第2幕: 鳴りやまず・くすぶりの 戦いの「画面の 小物」（書きかたは skfx-m20-props.js と おなじ。名前は m21〜）※ ネタバレ注意
// ・音の 印: m21utsu 四角（打つ）／ m21toku ひし形（呪文）／ m21iya 丸（いやし）／ m21mamo たて（守り）… 中の 模様も ちがう。色を 消しても 形で 分かる
// ・火の 印: m21ten 三つの 点（くすぶって いる）／ m21aka 炎の 形（赤い）／ m21shiro 丸と 短い 線（白い。熱い）
// ・m21kemu 人を 包む けむり・m21uchiwa あおぐ 板・m21kes 結晶の かけら・m21hai 灰
import { mixHex, hash, shape as shape0, fill, line } from './axfx-o12-kit.js';
import { PROPS, BOX } from './skfx-k1-props.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.4), lo: mixHex(c, '#101828', 0.4), in: 0.16, ...o });
const INK = '#1c1a1c', O = { lw: 1.2, e: 2.2, line: INK }, T = { lw: 0.8, e: 0.8, line: INK };
// やわらかい けむりの 玉
export const puff = (g, x, y, r, c, a, sy = 0.86) => { const l = g.createRadialGradient(x - r * 0.2, y - r * 0.26, r * 0.1, x, y, r); l.addColorStop(0, c); l.addColorStop(0.55, c); l.addColorStop(1, 'rgba(200,196,206,0)'); g.save(); g.globalAlpha *= a; g.translate(0, y * (1 - sy)); g.scale(1, sy); g.fillStyle = l; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); };
const rod = (g, d, w, c, k = INK) => { line(g, d, k, w + 2); line(g, d, c, w); };

export const PROPS_M21 = {
  // 音の 印（中の 白い 模様も べつ: たて線の こぶし・十字の 光・ハートでは なく 十字・横の 帯）
  m21utsu: (g) => { shape(g, 'M-22 -22L22 -22L22 22L-22 22Z', '#e07a3c', { ...O, hi: '#ffd09c', lo: '#8c3c14' }); line(g, 'M-11 11L11 -11M-11 -2L-2 -11M2 11L11 2', '#fff4e0', 4.4); },
  m21toku: (g) => { shape(g, 'M0 -30L25 0L0 30L-25 0Z', '#8c78d8', { ...O, hi: '#dcd0ff', lo: '#443488' }); fill(g, 'M0 -15L4 -4L13 0L4 4L0 15L-4 4L-13 0L-4 -4Z', '#fbf6ff'); },
  m21iya: (g) => { shape(g, 'E0 0 24 24', '#58b070', { ...O, hi: '#c8f4c8', lo: '#24603c' }); fill(g, 'M-4.6 -14L4.6 -14L4.6 -4.6L14 -4.6L14 4.6L4.6 4.6L4.6 14L-4.6 14L-4.6 4.6L-14 4.6L-14 -4.6L-4.6 -4.6Z', '#f4fff0'); },
  m21mamo: (g) => { shape(g, 'M0 -27L23 -20Q25 8 0 29Q-25 8 -23 -20Z', '#5c90b8', { ...O, hi: '#cce8f8', lo: '#28486c' }); line(g, 'M-15 -7L15 -7M-12 5L12 5', '#f0faff', 4.4); },
  // 火の 印
  m21ten: (g) => { for (const x of [-19, 0, 19]) { shape(g, `E${x} 0 7.4 7.4`, '#a8644c', { ...O, hi: '#ffb890', lo: '#502820' }); fill(g, `E${x - 1.6} -2 2.6 2.2`, '#ffe4c4', 0.9); } },
  m21aka: (g) => { shape(g, 'M2 -32Q20 -12 21 7Q21 28 0 29Q-22 28 -21 6Q-20 -4 -10 -14Q-9 -4 -4 -2Q-6 -18 2 -32Z', '#e04828', { ...O, hi: '#ffb060', lo: '#841c14' }); shape(g, 'M2 -8Q12 4 11 14Q10 24 0 24Q-11 23 -10 12Q-8 4 -4 2Q-1 6 0 4Q-1 -2 2 -8Z', '#ffc450', { ...T, hi: '#fff4c4' }); },
  m21shiro: (g) => { for (let i = 0; i < 8; i++) { const b = i * Math.PI / 4, c = Math.cos(b), s = Math.sin(b); rod(g, `M${c * 22} ${s * 22}L${c * 30} ${s * 30}`, 3, '#f4e4c0'); } shape(g, 'E0 0 17 17', '#fff4dc', { ...O, hi: '#ffffff', lo: '#d8a868' }); fill(g, 'E0 0 8 8', '#ffffff'); },
  // けむり（下が 開いて いる。人の 顔が 見える ように、まん中は うすい）
  m21kemu: (g) => {
    puff(g, 0, 0, 34, '#b8b4be', 0.3);
    const l = [[-27, 15], [-31, 4], [-30, -8], [-24, -18], [-14, -25], [-2, -28], [10, -26], [21, -20], [29, -10], [31, 2], [28, 14], [20, 23], [8, 27], [-5, 27], [-17, 24]];
    l.forEach(([x, y], i) => puff(g, x, y + 2, 14 + hash(i) * 3, '#8c889a', 0.5));
    l.forEach(([x, y], i) => puff(g, x - 1, y - 1, 12 + hash(i * 3) * 3, '#e8e4ec', 0.8));
    for (const [x, y, r] of [[-20, -8, 8], [16, -14, 9], [21, 10, 8], [-12, 18, 8]]) puff(g, x, y, r, '#ffffff', 0.6);
    for (const d of ['M-32 8Q-20 4 -24 -8Q-28 -14 -32 -9', 'M12 -30Q20 -18 30 -20Q33 -14 27 -11', 'M4 30Q12 20 22 24']) line(g, d, '#8c889a', 1.8, 0.65);
  },
  // 足もとの うすい けむり（人が 包まれて いる 印。後ろの ボスの 火を かくさない 低さ）
  m21moya: (g) => {
    for (const [x, y, r] of [[-26, 8, 13], [-9, 11, 15], [10, 10, 15], [27, 8, 13]]) puff(g, x, y, r, '#a8a4b2', 0.55, 0.6);
    for (const [x, y, r] of [[-30, 5, 10], [-16, 7, 12], [1, 8, 13], [18, 6, 12], [31, 5, 9]]) puff(g, x, y, r, '#f0ecf4', 0.75, 0.6);
    for (const d of ['M-38 8Q-30 -4 -20 2Q-14 7 -19 10', 'M20 9Q26 -3 37 3']) line(g, d, '#7c788a', 1.8, 0.7);
  },
  // ボスの わきに かかる けむりの かたまり
  m21kumo: (g) => {
    const l = [[-24, 8, 16], [-14, -10, 18], [6, -18, 18], [24, -4, 16], [18, 12, 17], [-4, 14, 18], [0, -2, 20]];
    l.forEach(([x, y, r]) => puff(g, x, y + 2, r + 2, '#8c889a', 0.5));
    l.forEach(([x, y, r]) => puff(g, x - 1, y - 1, r, '#e8e4ec', 0.8));
    for (const d of ['M-34 10Q-24 14 -20 5Q-18 -2 -25 -2', 'M4 -24Q16 -22 16 -12Q14 -5 8 -8', 'M10 20Q22 18 26 8']) line(g, d, '#8c889a', 1.8, 0.65);
  },
  m21uchiwa: (g) => { rod(g, 'M0 8L0 33', 5, '#a87c4c'); shape(g, 'M0 14Q-28 12 -28 -10Q-26 -32 0 -32Q26 -32 28 -10Q28 12 0 14Z', '#d8b47c', { ...O, hi: '#fbe8bc', lo: '#8c6438' }); for (const x of [-20, -11, 0, 11, 20]) line(g, `M0 13Q${x * 0.9} 0 ${x} -24`, '#8c6438', 1.2, 0.7); line(g, 'M-24 -2Q0 8 24 -2', '#a83c2c', 3.4, 0.9); },
  m21kes: (g) => { shape(g, 'M-3 -32L10 -18L13 14L2 31L-11 18L-12 -14Z', '#e4d8e4', { ...O, hi: '#ffffff', lo: '#9c84a4' }); line(g, 'M-3 -31L0 6L2 30M0 6L12 12M0 6L-11 16', '#b49cbc', 1.4, 0.9); fill(g, 'M-8 -14L-3 -26L-1 2L-8 12Z', '#ffffff', 0.7); },
  m21hai: (g) => { for (let i = 0; i < 9; i++) { const x = hash(i * 3) * 44 - 22, y = hash(i * 7) * 44 - 22, r = 3 + hash(i) * 4; fill(g, `E${x} ${y} ${r + 1} ${r * 0.7 + 1}`, '#4c4448', 0.9); fill(g, `E${x - 0.6} ${y - 0.8} ${r} ${r * 0.62}`, i % 3 ? '#a49ca0' : '#d8d0d0'); } },
};
Object.assign(PROPS, PROPS_M21);
for (const k of Object.keys(PROPS_M21)) BOX[k] = k === 'm21kemu' || k === 'm21moya' || k === 'm21kumo' ? 88 : 72; // ±25 より 大きく 描いて ある
