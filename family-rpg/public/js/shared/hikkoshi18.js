// 第6部 第1章 第3幕 より道2「引っ越し屋」の 盤（しかけの 係。画面と サーバーで おなじ きまり）※ ネタバレ注意（docs/part6/serifu-c18c.txt の 寄り道2）
//   ・3段 × 5れつ。家は、となりの 空いて いる 所へ 1マスずつ 動く（上下左右）。押さない・重ならない。だから 手づまりは ない（いつでも 逆に もどせる）
//   ・字: . 空き / # 帆柱（動かない）/ M 窓の家（動かさない 約束）/ x よその 家 / t 時計を直す人 / n 布屋 / a 洗濯の人 / h 灯の番の人 / b 鍋を貸した人 / k 滑車番
//   ・できたか は、サーバーが さいごの 並びで たしかめる（家が ふえて いない・へって いない・柱と 窓の家が 動いて いない・注文の とおり）
export const HW = 5, HH = 3;
export const HOUSE18 = { x: 'よその家', t: '時計を直す人の家', n: '布屋の家', a: '洗濯の人の家', h: '灯の番の人の家', b: '鍋を貸した人の家', k: '滑車番の家', M: '窓の家' };
export const FIXED18 = '#M';
const isHome = (c) => c !== '.' && c !== '#';
export const at18 = (s, x, y) => (x >= 0 && y >= 0 && x < HW && y < HH ? s[y * HW + x] : '#');
const find = (s, c) => { const i = s.indexOf(c); return [i % HW, Math.floor(i / HW)]; };
// 問い: s … はじめの 並び（上の 段から）、want … 注文、mark … しるしの ある マス、best … いちばん 少ない 手（test/c18c-play.test.js が 計算して たしかめる）
export const HIKKOSHI18 = [
  { s: '.M#t..x...x....', want: '時計を直す人の家を、窓の家の隣に', ok: (s) => { const [x, y] = find(s, 't'); return at18(s, x - 1, y) === 'M' || at18(s, x + 1, y) === 'M'; }, best: 6 },
  { s: 'axxx.#...xnxx..', want: '布屋と洗濯の人の家を、同じ段に。間は、一つ空ける', ok: (s) => { const [x, y] = find(s, 'n'), [a, b] = find(s, 'a'); return y === b && Math.abs(x - a) === 2 && at18(s, (x + a) / 2, y) === '.'; }, best: 9 },
  { s: 'x#..xh#xxM..xxx', want: '灯の番の人の家を、一番上の段へ', ok: (s) => find(s, 'h')[1] === 0, best: 13 },
  { s: '....x.#M#x.b.#.', want: '鍋を貸した人の家を、だれかの隣に', ok: (s) => { const [x, y] = find(s, 'b'); return isHome(at18(s, x - 1, y)) || isHome(at18(s, x + 1, y)); }, best: 6 },
  { s: '.Mt..a#hnk..b#x', want: '滑車番の家を、印の所へ', mark: 5, ok: (s) => s[5] === 'k', best: 16 },
];
export function move18(s, i, dx, dy) { // もどり値 … 新しい 並び（動けない 時は null）
  const c = s[i], x = i % HW + dx, y = Math.floor(i / HW) + dy; if (!isHome(c) || FIXED18.includes(c) || Math.abs(dx) + Math.abs(dy) !== 1 || at18(s, x, y) !== '.') return null;
  const l = [...s]; l[y * HW + x] = c; l[i] = '.'; return l.join('');
}
export function solved18(n, end) { // サーバーが たしかめる
  const Q = HIKKOSHI18[n]; if (!Q || typeof end !== 'string' || end.length !== HW * HH) return false;
  if ([...end].sort().join('') !== [...Q.s].sort().join('')) return false;
  for (let i = 0; i < Q.s.length; i++) if (FIXED18.includes(Q.s[i]) !== FIXED18.includes(end[i]) || (FIXED18.includes(Q.s[i]) && Q.s[i] !== end[i])) return false;
  return Q.ok(end);
}
// いちばん 少ない 手 d と、その 並び end（テストと 問い作りだけ）
export function solve18(s0, ok, cap = 400000) {
  if (ok(s0)) return { d: 0, end: s0 }; const seen = new Set([s0]); let front = [s0], d = 0;
  while (front.length && seen.size < cap) { d++; const next = []; for (const s of front) for (let i = 0; i < s.length; i++) if (s[i] !== '.' && !FIXED18.includes(s[i])) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = move18(s, i, dx, dy); if (!t || seen.has(t)) continue; if (ok(t)) return { d, end: t }; seen.add(t); next.push(t); } front = next; }
  return null;
}
