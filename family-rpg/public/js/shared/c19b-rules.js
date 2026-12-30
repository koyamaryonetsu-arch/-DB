// 第6部 第2章 第2幕の しかけの 計算（サーバーと 画面で 同じ 物を 使う。物語の 係）※ ネタバレ注意。形は maps/c19b-rows.js の PLAY19B・サーバーは world/c19b-play.js
//   残り足（音の 島）: 時間で 変わる 物（戸・うすい 床・橋）だけ。ほうって おけば、必ず はじめの 形に もどる
//   ふいご（夕けむりの 島）: 囲いの けむり 0 無し・1 うすい・2 濃い。吹くと from の けむりが 全部 to へ（合わせて 2 まで）。けむりは ふえも へりも しない
export const ASHI19 = { rec: 8000, stand: 12000, hard: 12000, out: 4000, hold: 3000, step: 3500, last: 1500, lead: 2500, calm: 1200 }; // ミリびょう: 覚える・最後に 立つ・床が 固い・割れて いる・中の 板を 離れて から・つぎの 石まで・最後の 石を 離れて から・ついて 来る 人を 待つ

const key = (x, y) => `${x},${y}`;
export const cellsOf19 = (r) => { const o = []; for (let y = r.y; y < r.y + (r.h || 1); y++) for (let x = r.x; x < r.x + (r.w || 1); x++) o.push([x, y]); return o; };
const thinSets = new WeakMap();
export const thinAt = (book, x, y) => { const t = book.ashi?.thin; if (!t) return false; let s = thinSets.get(t); if (!s) thinSets.set(t, (s = new Set(t.cells.map((c) => key(...c))))); return s.has(key(x, y)); };
// 橋が 何列 出て いるか（ふんだ 石の 数 n から）
export const spanRows = (span, n) => Math.floor((span.cells.length * n) / span.stones.length);
// 石を ふんだ: つぎの 石なら 1つ 進む・今の 石は そのまま・ちがう 石は はじめから
export const stepStone = (span, n, i) => (i === n ? n + 1 : i === n - 1 ? n : i === 0 ? 1 : 0);

// ───── ふいご ─────
export const start19b = (book) => Object.fromEntries((book.rooms || []).map((r) => [r.id, r.first]));
export const why19b = (lv, f) => (!lv[f.from] ? 'none' : lv[f.from] + lv[f.to] > 2 ? 'full' : ''); // 吹けない わけ
export const blow19b = (lv, f) => (why19b(lv, f) ? null : { ...lv, [f.from]: 0, [f.to]: lv[f.from] + lv[f.to] });
export const inRoom19 = (r, x, y) => { const b = r.box; return (x >= b.x && y >= b.y && x < b.x + b.w && y < b.y + b.h) || [...r.low, ...r.high].some((p) => p[0] === x && p[1] === y); }; // 囲いの 中（口も）
const sig = (lv) => Object.values(lv).join('');
function openCells(book, lv) { const o = new Set(); for (const r of book.rooms || []) { const v = lv[r.id]; if (v === 1) continue; for (const c of [...cellsOf19(r.box), ...(v ? r.high : r.low)]) o.add(key(...c)); } return o; }
// (x, y) から 歩いて 行ける マス。段から おりる 所・宿の 戸も（橋・戸・うすい 床は 数えない ＝ ほうって おいた 形）
export function reach19b(book, lv, x, y, jump = true) {
  const open = openCells(book, lv), H = book.rows.length, W = book.rows[0].length, free = (a, b) => a >= 0 && b >= 0 && a < W && b < H && !thinAt(book, a, b) && (!book.solid.includes(book.rows[b][a]) || open.has(key(a, b))), to = new Map();
  if (jump) { for (const d of book.drops || []) for (const c of cellsOf19(d)) to.set(key(...c), d.to); for (const [a, b] of book.links || []) to.set(key(...a), b); }
  if (!free(x, y)) return new Set(); const seen = new Set([key(x, y)]), q = [[x, y]];
  while (q.length) { const [a, b] = q.pop(); for (const [c, d] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1], to.get(key(a, b))].filter(Boolean)) if (free(c, d) && !seen.has(key(c, d))) { seen.add(key(c, d)); q.push([c, d]); } }
  return seen;
}
// (x, y) に いる 1人が、自分の 手だけで なりうる 事を 全部: [{ lv, at, R, how }]
export function walk19b(book, lv, x, y) {
  const mk = (l, at, how) => ({ lv: l, at, how, R: reach19b(book, l, ...at) }), id = (c) => `${sig(c.lv)}:${[...c.R].sort()[0]}:${c.R.size}`, a = mk(lv, [x, y], []), seen = new Map([[id(a), a]]), q = [a];
  while (q.length) { const c = q.shift(); for (const f of book.fuigo || []) { const n = c.R.has(key(...f.stand)) && blow19b(c.lv, f); if (!n) continue; const m = mk(n, f.stand, [...c.how, f.id]), k = id(m); if (!seen.has(k)) { seen.set(k, m); q.push(m); } } }
  return [...seen.values()];
}
const memo = new WeakMap(), once = (book, k, f) => { let m = memo.get(book); if (!m) memo.set(book, (m = new Map())); if (!m.has(k)) m.set(k, f()); return m.get(k); };
// はじめの 形から なりうる 置き方を 全部（だれが どこに いて 吹いても。家族が 分かれて いる 時も 入る）
export const levels19b = (book) => once(book, 'levels', () => { const a = start19b(book), seen = new Map([[sig(a), a]]), q = [a]; while (q.length) { const l = q.shift(); for (const f of book.fuigo || []) { const n = blow19b(l, f); if (n && !seen.has(sig(n))) { seen.set(sig(n), n); q.push(n); } } } return [...seen.values()]; });
// その 置き方で、1人で 入口へ 帰れる マス
export const safe19b = (book, lv, x, y) => once(book, `safe:${sig(lv)}`, () => {
  const ok = new Set(), seen = new Set(), S = key(...book.start);
  book.rows.forEach((r, b) => { for (let a = 0; a < r.length; a++) { if (seen.has(key(a, b))) continue; const R = reach19b(book, lv, a, b, false); if (!R.size) continue; for (const c of R) seen.add(c); if (walk19b(book, lv, a, b).some((c) => c.R.has(S))) for (const c of R) ok.add(c); } }); return ok;
}).has(key(x, y));
// ようすが 消えた 後に (x, y) に いる 人の ための 置き方（はじめの 形で だめなら、そこから 帰れる 物）
export const stateFor19b = (book, x, y) => levels19b(book).find((l) => safe19b(book, l, x, y)) || start19b(book);

// ───── しるし（地図の gates・置き物が 見る。サーバーと 画面で 同じ 答え）─────  v … 画面へ 送る ようす
//   音の 島 v { d 開いて いる 戸, p ふまれて いる 板, m 覚えて いる 印の 石, t { 'x,y': 1 固い・2 割れた }, n { 橋: ふんだ 石の 数 }, g { 橋: 出て いる 列 } }／夕けむりの 島 v { k { 囲い: 0・1・2 } }
//   '@x19b:d:<戸>'・'g:<橋>:<列>'・'k:<囲い>:0|1|2'
export function flag19b(book, v, f) {
  const [h, k, id, a] = f.split(':'); if (h !== '@x19b') return undefined; if (!book) return false;
  if (k === 'k') return (v?.k?.[id] ?? (book.rooms || []).find((r) => r.id === id)?.first) === +a; if (!v) return false;
  return k === 'd' ? !!v.d?.includes(id) : k === 'g' ? (v.g?.[id] || 0) > +a : false;
}

// ───── より道2 の 後: 夜だけ 宿に いる 人 '@yoru19:<人>'（その 間、元の 所の 絵は かくす）─────  日替わりで 1人か 2人。頼まれ事の 途中の 人は 行かない
const GUEST19 = { mohei: ['c19b_y_1'], arai: ['c19b_y_2'], hakobe: ['c19b_y_3', 'c19a_f_0', 'c19a_f_end'], toyo: ['c19b_y_4', 'c19a_g_0', 'c19a_g_end'] }, TURN19 = [['mohei', 'hakobe'], ['arai'], ['toyo']];
export function guest19(f, has, now) { const k = f.slice(8), [y, a, b] = GUEST19[k] || []; return !!y && has(y) && has('@night') && TURN19[Math.floor(now / 86400000) % 3].includes(k) && !(a && has(a) && !has(b)); }
