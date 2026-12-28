// 謎解きの扉「脱出ゲーム」の 謎の 作り方（計算だけ。画面も サーバーも 知らない）
//   TYPES[種類].make(r, 星) → { ans … 答え（画面へは 送らない）, ui … さわる 仕掛け（だれでも 見える）, say … 仕掛けの 前の 文,
//                              clues: [{ lines, view, words, d }] … 手掛かり（1まい＝1人が 気づく 分）, hints: [考え方, 一部, 答え] }
//   TYPES[種類].check(p, v) → 合って いるか ／ TYPES[種類].solve(ui, ds) → 手掛かりの d だけから 出した 答えの 全部（解ける 事の 確かめ。tools/sim-mystery.mjs）
//   ・手掛かりは 1まいも むだが ない（どれか 1まい なくすと、答えが 決まらない）
export const SYM = ['月', '太陽', '星', '花', 'しずく', '炎', '葉', '鳥'];
export const COL = ['赤', '青', '黄', '緑', '紫', '白'];
export const AZ = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
export const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const one = (r, l) => l[Math.floor(r() * l.length)];
export function mix(r, l) { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const range = (n, a = 0) => Array.from({ length: n }, (_, i) => a + i);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sorted = (l) => [...l].sort((a, b) => a - b);
const setSame = (a, b) => Array.isArray(a) && Array.isArray(b) && same(sorted(a), sorted(b));
export function perms(l) { if (l.length < 2) return [l]; return l.flatMap((x, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map((p) => [x, ...p])); }
const PERM = {}, permOf = (n) => (PERM[n] ||= perms(range(n)));
// 本当の 文の 中から、答えが 1つに 決まる いちばん 少ない 組を 作る。all … 全部の 候補・ok(文, 候補)
function pickFacts(r, all, ok, pool, min, max) {
  for (let t = 0; t < 60; t++) {
    let left = all; const use = [], kinds = {};
    for (const f of mix(r, pool)) {
      if ((kinds[f.o] || 0) >= 2) continue;
      const n = left.filter((c) => ok(f, c));
      if (n.length === left.length) continue;
      use.push(f); left = n; kinds[f.o] = (kinds[f.o] || 0) + 1;
      if (left.length === 1) break;
    }
    if (left.length !== 1) continue;
    for (let i = use.length - 1; i >= 0; i--) { const w = use.filter((_, j) => j !== i); if (all.filter((c) => w.every((f) => ok(f, c))).length === 1) use.splice(i, 1); }
    if (use.length >= min && use.length <= max) return use;
  }
  return null;
}
// 文を n まいの 手掛かりに 分ける
function deal(r, facts, n, make) { const l = mix(r, facts), out = Array.from({ length: Math.min(n, l.length) }, () => []); l.forEach((f, i) => out[i % out.length].push(f)); return out.map(make); }
const solveAll = (all, ok, ds) => { const fs = ds.flatMap((d) => d.f); return all.filter((c) => fs.every((f) => ok(f, c))); };
const again = (make) => (r, star, area) => { for (let i = 0; i < 4000; i++) { const p = make(r, star, area); if (p) return p; } throw new Error('謎が作れない'); };

export const TYPES = {};

// ───── 数字錠: 文から 数字を わり出す ─────
const DIG = {}, digAll = (n) => (DIG[n] ||= (() => { let l = [[]]; for (let i = 0; i < n; i++) l = l.flatMap((a) => range(9, 1).filter((x) => !a.includes(x)).map((x) => [...a, x])); return l; })());
const digOk = (f, c) => { const a = c[f.a], b = c[f.b]; switch (f.o) { case 'sum': return a + b === f.k; case 'dif': return a - b === f.k; case 'mul': return a === b * f.k; case 'all': return c.reduce((x, y) => x + y, 0) === f.k; case 'odd': return a % 2 === f.k; case 'big': return a === Math.max(...c); default: return a === Math.min(...c); } };
const digSay = (f) => ({ sum: `${AZ[f.a]}と${AZ[f.b]}を足すと、${f.k}になる`, dif: `${AZ[f.a]}は、${AZ[f.b]}より${f.k}大きい`, mul: `${AZ[f.a]}は、${AZ[f.b]}の${f.k}倍`, all: `全部の数字を足すと、${f.k}になる`, odd: `${AZ[f.a]}は、${f.k ? '奇数' : '偶数'}`, big: `一番大きい数字は、${AZ[f.a]}`, small: `一番小さい数字は、${AZ[f.a]}` })[f.o];
TYPES.digit = {
  name: '数字錠', dev: 'dev_digit',
  make: again((r, star) => {
    const n = star > 1 ? 4 : 3, ans = one(r, digAll(n)), pool = [];
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) { if (a < b) pool.push({ o: 'sum', a, b, k: ans[a] + ans[b] }); if (ans[a] > ans[b]) { pool.push({ o: 'dif', a, b, k: ans[a] - ans[b] }); if (ans[b] > 1 && ans[a] % ans[b] === 0) pool.push({ o: 'mul', a, b, k: ans[a] / ans[b] }); } }
    pool.push({ o: 'all', k: ans.reduce((x, y) => x + y, 0) }, { o: 'big', a: ans.indexOf(Math.max(...ans)) }, { o: 'small', a: ans.indexOf(Math.min(...ans)) }, ...range(n).map((a) => ({ o: 'odd', a, k: ans[a] % 2 })));
    const fs = pickFacts(r, digAll(n), digOk, pool, n === 3 ? 3 : 4, 5); if (!fs) return null;
    return {
      ans, ui: { k: 'digit', n }, say: ['数字錠だ。1から9までの数字を合わせる。', '同じ数字は、2度使わない。'],
      clues: deal(r, fs, star > 2 ? 4 : 3, (f) => ({ lines: ['数字錠の札だ。', ...f.map(digSay)], words: [...AZ.slice(0, n), ...range(10).map(String), '全部', '足すと', '大きい', '小さい', '一番', '倍', '奇数', '偶数'], d: { f } })),
      hints: ['文を全部集めて、足し算と大小から、入る数字をしぼろう。', `${AZ[0]}は、${ans[0]}。`, `答えは、${ans.join(' ')}。`],
    };
  }),
  check: (p, v) => same(p.ans, v), solve: (ui, ds) => solveAll(digAll(ui.n), digOk, ds),
};

// ───── 本の 並び ─────
const ordOk = (f, c) => { const at = (x) => c.indexOf(x), a = at(f.a), b = at(f.b); switch (f.o) { case 'left': return a < b; case 'next': return b === a + 1; case 'gap': return Math.abs(a - b) === f.k; case 'end': return a === 0 || a === c.length - 1; case 'mid': return a !== 0 && a !== c.length - 1; default: { const m = at(f.c); return (a < m && m < b) || (b < m && m < a); } } };
const ordSay = (f) => ({ left: `${COL[f.a]}い本は、${COL[f.b]}い本より左`, next: `${COL[f.a]}い本のすぐ右は、${COL[f.b]}い本`, gap: `${COL[f.a]}い本と${COL[f.b]}い本の間には、${f.k - 1}冊ある`, end: `${COL[f.a]}い本は、どちらかの端`, mid: `${COL[f.a]}い本は、端ではない`, btw: `${COL[f.c]}い本は、${COL[f.a]}い本と${COL[f.b]}い本の間のどこか` })[f.o].replace(/緑い/g, '緑の').replace(/紫い/g, '紫の').replace(/黄い/g, '黄色い');
TYPES.book = {
  name: '本の台', dev: 'dev_book',
  make: again((r, star) => {
    const n = star > 2 ? 6 : 5, ans = mix(r, range(n)), at = (x) => ans.indexOf(x), pool = [];
    for (let a = 0; a < n; a++) { pool.push(at(a) === 0 || at(a) === n - 1 ? { o: 'end', a } : { o: 'mid', a }); for (let b = 0; b < n; b++) if (a !== b) { if (at(a) < at(b)) pool.push({ o: 'left', a, b }); if (at(b) === at(a) + 1) pool.push({ o: 'next', a, b }); const g = Math.abs(at(a) - at(b)); if (a < b && g > 1) { pool.push({ o: 'gap', a, b, k: g }); for (let c = 0; c < n; c++) if (ordOk({ o: 'btw', a, b, c }, ans)) pool.push({ o: 'btw', a, b, c }); } } }
    const fs = pickFacts(r, permOf(n), ordOk, pool, 4, star > 2 ? 7 : 6); if (!fs) return null;
    return {
      ans, ui: { k: 'order', n }, say: ['本を並べる台だ。', '左から順番に、正しく並べよう。'],
      clues: deal(r, fs, star > 2 ? 4 : 3, (f) => ({ lines: ['本の並びの札だ。', ...f.map(ordSay)], words: [...COL.slice(0, n), '左', '右', 'すぐ右', '間', '冊', '端', '端ではない'], d: { f } })),
      hints: ['端にある本と、隣り合う本から決めると早い。', `一番左は、${COL[ans[0]]}。`, `答えは、左から${ans.map((x) => COL[x]).join('・')}。`],
    };
  }),
  check: (p, v) => same(p.ans, v), solve: (ui, ds) => solveAll(permOf(ui.n), ordOk, ds),
};

// ───── レバーの 組 ─────
const bitAll = (n) => range(2 ** n).map((v) => range(n).map((i) => (v >> i) & 1));
const levOk = (f, c) => { switch (f.o) { case 'cnt': return c.filter(Boolean).length === f.k; case 'eq': return c[f.a] === c[f.b]; case 'ne': return c[f.a] !== c[f.b]; case 'if': return !c[f.a] || c[f.b] === f.k; case 'nif': return !!c[f.a] || c[f.b] === f.k; case 'top': return c[f.a] === 1 && c.slice(f.a + 1).every((x) => !x); default: return c.every((x, i) => !x || !c[i + 1]); } };
const UD = ['下', '上'], levSay = (f) => ({ cnt: `上がっているレバーは、${f.k}本`, eq: `${f.a + 1}番と${f.b + 1}番は、同じ向き`, ne: `${f.a + 1}番と${f.b + 1}番は、反対の向き`, if: `${f.a + 1}番が上なら、${f.b + 1}番は${UD[f.k]}`, nif: `${f.a + 1}番が下なら、${f.b + 1}番は${UD[f.k]}`, top: `上がっているレバーのうち、一番右は${f.a + 1}番`, sep: '上がっているレバーは、隣り合っていない' })[f.o];
TYPES.lever = {
  name: 'レバー', dev: 'dev_lever',
  make: again((r, star) => {
    const n = star > 3 ? 7 : star > 1 ? 6 : 5, ans = range(n).map(() => int(r, 0, 1)), up = ans.filter(Boolean).length, pool = []; if (up < 2 || up > n - 2) return null;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) { if (a < b) pool.push({ o: ans[a] === ans[b] ? 'eq' : 'ne', a, b }); pool.push({ o: ans[a] ? 'if' : 'nif', a, b, k: ans[b] }); }
    pool.push({ o: 'cnt', k: up }, { o: 'cnt', k: up }, { o: 'top', a: ans.lastIndexOf(1) }); if (levOk({ o: 'sep' }, ans)) pool.push({ o: 'sep' }, { o: 'sep' });
    const fs = pickFacts(r, bitAll(n), levOk, pool, 4, n); if (!fs) return null;
    return {
      ans, ui: { k: 'lever', n }, say: [`${n}本のレバーが並んでいる。`, '正しい組にして、取っ手を引こう。'],
      clues: deal(r, fs, star > 2 ? 4 : 3, (f) => ({ lines: ['レバーの札だ。', ...f.map(levSay)], words: [...range(n, 1).map((x) => `${x}番`), '上', '下', '同じ', '反対', 'なら', '上がっている', '本', '一番右', '隣り合わない'], d: { f } })),
      hints: ['「上なら」「下なら」の文は、どちらかに決めて、おかしくならないか試してみよう。', `1番は${UD[ans[0]]}、2番は${UD[ans[1]]}。`, `答えは、1番から${ans.map((x) => UD[x]).join('・')}。`],
    };
  }),
  check: (p, v) => same(p.ans, v), solve: (ui, ds) => solveAll(bitAll(ui.n), levOk, ds),
};

// ───── 色の 灯: 光った 順（見える 所が 人で ちがう）と、押し方の 決まり ─────
const lampRule = (d, s) => (d.o === 'rev' ? [...s].reverse() : d.o === 'swap' ? s.map((c) => (c === d.a ? d.b : c === d.b ? d.a : c)) : d.o === 'skip' ? s.filter((c) => c !== d.a) : s);
TYPES.lamp = {
  name: '色の灯', dev: 'dev_lamp',
  make: again((r, star) => {
    const n = [5, 5, 6, 7, 7][star - 1], k = 4, s = range(n).map(() => int(r, 0, k - 1));
    if (new Set(s).size < 3 || s.some((c, i) => i > 1 && c === s[i - 1] && c === s[i - 2])) return null;
    const [a, b] = mix(r, range(k)), o = one(r, star > 1 ? ['rev', 'swap', 'skip'] : ['rev', 'swap']), rule = { o, a, b }, ans = lampRule(rule, s);
    if (same(ans, s) || ans.length < 4) return null;
    const parts = star > 2 ? 3 : 2, slots = mix(r, range(n)), own = Array.from({ length: parts }, (_, i) => slots.filter((_, j) => j % parts === i)), words = [...range(n, 1).map((x) => `${x}つ目`), ...COL.slice(0, k), '見えない', '逆の順', '入れ替える', '飛ばす'];
    const text = { rev: '灯は、光った順の逆に押せ。', swap: `${COL[a]}と${COL[b]}は、入れ替えて押せ。`, skip: `${COL[a]}は、飛ばして押せ。` }[o];
    return {
      ans, ui: { k: 'seq', by: 'col', btns: range(k), n: ans.length }, say: ['色のボタンが並んでいる。', `正しい順に、${ans.length}回押そう。`],
      clues: [...own.map((l) => ({ lines: [`明かりが、${n}回光る。`, '（自分には見えない光もある）'], view: { k: 'lamp', s: s.map((c, i) => (l.includes(i) ? c : -1)) }, words, d: { n, at: Object.fromEntries(l.map((i) => [i, s[i]])) } })), { lines: ['札に、こう書いてある。', `「${text}」`], words, d: { rule } }],
      hints: ['見えた色を番号で伝え合い、全部の順番を作ろう。押し方の決まりを書いた札もある。', `最初に押すのは、${COL[ans[0]]}。`, `答えは、${ans.map((c) => COL[c]).join('・')}。`],
    };
  }),
  check: (p, v) => same(p.ans, v),
  solve: (ui, ds) => { const at = Object.assign({}, ...ds.map((d) => d.at || {})), rule = ds.find((d) => d.rule)?.rule, n = ds.find((d) => d.n)?.n; return rule && n && range(n).every((i) => i in at) ? [lampRule(rule, range(n).map((i) => at[i]))] : []; },
};

// ───── 時計の 針: 日記の できごとを たどる ─────
const DAYS = [
  ['夕食が始まった', '夕食は', 'ピアノの演奏は', '夕食のすぐ後に、ピアノの演奏が始まった', '演奏が終わった', '読書の時間は', '演奏のすぐ後に、読書の時間が始まった', '読書の時間が終わった', ['夕食', '演奏', '読書']],
  ['当番が交代した', '見回りは', '掃除は', '見回りのすぐ後に、掃除が始まった', '掃除が終わった', '点検は', '掃除のすぐ後に、点検が始まった', '点検が終わった', ['交代', '見回り', '掃除', '点検']],
];
const tm = (t) => `${Math.floor(t / 60) % 12 || 12}時${t % 60 ? `${t % 60}分` : ''}`;
TYPES.clock = {
  name: '大時計', dev: 'dev_clock',
  make: again((r, star) => {
    const w = one(r, DAYS), three = star > 2, t0 = int(r, 12, 9 * 12) * 5, d = [int(r, 4, 14) * 5, int(r, 3, 13) * 5, three ? int(r, 3, 11) * 5 : 0], off = star > 1 ? one(r, [-25, -20, -15, -10, 10, 15, 20, 25]) : 0;
    if (d[0] === d[1] || d[1] === d[2] || (star < 2 && t0 % 60 === 0)) return null;
    const t = t0 + d[0] + d[1] + d[2] - off, ans = [Math.floor(t / 60) % 12, t % 60], words = [...w[8], '時', '分', '始まり', '終わり', 'すぐ後', '館の時計', '本当の時刻', '進んでいる', '遅れている'];
    const cs = [
      { lines: [`「館の時計で${tm(t0)}に、${w[0]}」`], d: { t0 } },
      { lines: [`「${w[1]}、${d[0]}分かかった。${w[3]}」`], d: { p: 0, m: d[0] } },
      { lines: [`「${w[2]}、${d[1]}分続いた${three ? `。${w[6]}` : ''}」`], d: { p: 1, m: d[1] } },
      ...(three ? [{ lines: [`「${w[5]}、${d[2]}分だった」`], d: { p: 2, m: d[2] } }] : []),
      ...(off ? [{ lines: [`「館の時計は、本当の時刻より${Math.abs(off)}分${off > 0 ? '進んで' : '遅れて'}いる」`], d: { off } }] : []),
    ];
    return {
      ans, ui: { k: 'clock' }, pub: { three, off: !!off }, say: ['止まった大時計だ。盤に、文字がほってある。', `「${three ? w[7] : w[4]}、その${off ? '本当の' : ''}時刻に針を合わせよ」`],
      clues: cs.map((c) => ({ ...c, words })),
      hints: ['始まった時刻に、かかった時間を順に足していこう。' + (off ? '館の時計のずれを直すのは、最後。' : ''), `長い針は、${t % 60}分を指す。`, `答えは、${tm(t)}。`],
    };
  }),
  check: (p, v) => Array.isArray(v) && Number(v[0]) % 12 === p.ans[0] && Number(v[1]) === p.ans[1],
  solve: (ui, ds, pub) => { const t0 = ds.find((d) => d.t0 !== undefined)?.t0, ps = ds.filter((d) => d.p !== undefined), off = ds.find((d) => d.off)?.off; if (t0 === undefined || ps.length < (pub.three ? 3 : 2) || (pub.off && !off)) return []; const t = t0 + ps.reduce((a, p) => a + p.m, 0) - (off || 0); return [[Math.floor(t / 60) % 12, t % 60]]; },
};

// ───── 鏡と 光: どの 窓へ・どの 宝石を 通るか ─────
//   向き 0 … ／・1 … ＼。光は 左の はしの src の 行から 右へ 入る
const DXY = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // 右 下 左 上
export function beam(ui, v) {
  let x = -1, y = ui.src, d = 0; const path = [], at = new Map(ui.mir.map(([a, b], i) => [a + b * ui.w, i]));
  for (let i = 0; i < 120; i++) {
    x += DXY[d][0]; y += DXY[d][1];
    if (x < 0 || y < 0 || x >= ui.w || y >= ui.h) return { path, out: [d, d % 2 ? x : y] };
    path.push([x, y]); const m = at.get(x + y * ui.w); if (m !== undefined) d = v[m] ? [1, 0, 3, 2][d] : [3, 2, 1, 0][d];
  }
  return { path, out: null };
}
// 光の 道を 全部（鏡に 当たった 時だけ 2つに 分ける）→ [{ path, out, v … 鏡の 向き（当たらない 鏡は 0） }]
export function beams(ui) {
  const at = new Map(ui.mir.map(([a, b], i) => [a + b * ui.w, i])), done = [];
  const go = (x, y, d, path, set) => {
    for (let i = 0; i < 200; i++) {
      x += DXY[d][0]; y += DXY[d][1];
      if (x < 0 || y < 0 || x >= ui.w || y >= ui.h) { done.push({ path, out: [d, d % 2 ? x : y], v: ui.mir.map((_, j) => set[j] || 0) }); return; }
      path = [...path, [x, y]]; const m = at.get(x + y * ui.w); if (m === undefined) continue;
      if (set[m] === undefined) { go(x, y, [3, 2, 1, 0][d], path, { ...set, [m]: 0 }); set = { ...set, [m]: 1 }; }
      d = set[m] ? [1, 0, 3, 2][d] : [3, 2, 1, 0][d];
    }
  };
  go(-1, ui.src, 0, [], {});
  return done;
}
const mirOk = (ui, ds, v) => { const b = beam(ui, v), on = (g) => b.path.some(([x, y]) => x === g[0] && y === g[1]), t = ds.find((d) => d.out), yes = ds.flatMap((d) => d.yes || []), no = ds.flatMap((d) => d.no || []); return !!b.out && (!t || same(b.out, t.out)) && yes.every((i) => on(ui.gems[i])) && no.every((i) => !on(ui.gems[i])); };
TYPES.mirror = {
  name: '光の台', dev: 'dev_mirror',
  make: again((r, star) => {
    const w = star > 2 ? 6 : 5, h = w, k = star > 2 ? 10 : 8, cells = mix(r, range(w * h)), xy = (c) => [c % w, Math.floor(c / w)], mir = cells.slice(0, k).map(xy), src = int(r, 0, h - 1), ui = { k: 'mirror', w, h, src, mir, gems: [], outs: [] }, runs = beams(ui);
    // 同じ 窓へ 行く 道が 2本 いじょう ある 窓を、答えに する（窓だけでは 決まらない）
    const by = new Map(); runs.forEach((b, i) => { if (!b.out || (b.out[0] === 2 && b.out[1] === src)) return; const o = b.out.join(); if (!by.has(o)) by.set(o, new Map()); by.get(o).set(JSON.stringify(b.path), i); });
    const good = mix(r, [...by.values()].filter((m) => m.size > (star > 2 ? 2 : 1))); if (!good.length || by.size < 4) return null;
    const ways = [...good[0].values()], v0 = one(r, ways), b0 = runs[v0], alt = ways.filter((i) => i !== v0).map((i) => runs[i]), on = (b, [x, y]) => b.path.some((q) => q[0] === x && q[1] === y), free = cells.slice(k).map(xy), left = (l) => alt.filter((b) => l.every(([c, y]) => on(b, c) === y)).length;
    const cand = mix(r, free.map((c) => [c, on(b0, c)])).filter((q) => left([q]) < alt.length), sets = star > 2 ? cand.flatMap((a, i) => cand.slice(i + 1).map((b) => [a, b])).filter((q) => q.some(([, y]) => y)) : cand.filter((q) => q[1]).map((q) => [q]), use = sets.find((q) => !left(q) && q.every((_, i) => q.length < 2 || left(q.filter((__, j) => j !== i)))); if (!use) return null;
    const near = free.filter((c) => !use.some((q) => q[0] === c)), gems = mix(r, [...use.map((q) => q[0]), ...near.slice(0, 2)]).map((c, j) => [...c, j]), idx = (c) => gems.findIndex((g) => g[0] === c[0] && g[1] === c[1]), S = mix(r, range(8));
    ui.gems = gems; ui.outs = mix(r, [...by.keys()].map((o) => o.split(',').map(Number)).filter((o) => !same(o, b0.out))).slice(0, 5).concat([b0.out]).map((o, j) => [...o, S[j]]).sort((a, b) => a[2] - b[2]);
    ui.v0 = range(k).map(() => int(r, 0, 1)); if (same(beam(ui, ui.v0).out, b0.out)) return null;
    const me = ui.outs.find((o) => same(o.slice(0, 2), b0.out)), words = ['光', ...ui.outs.map((o) => `${SYM[o[2]]}の窓`), ...gems.map((g) => `${COL[g[2]]}の宝石`), '通る', '通らない'], yes = use.filter((q) => q[1]).map((q) => COL[idx(q[0])]);
    return {
      ans: b0.v, ui, say: ['鏡をさわると、向きが変わる。', '光を、正しい窓へ届けよう。'],
      clues: [{ lines: [`「光は、${SYM[me[2]]}の窓へ」`], d: { out: b0.out } }, ...use.map(([c, y]) => ({ lines: [`「光は、${COL[idx(c)]}の宝石を${y ? '通る' : '通らない'}」`], d: { [y ? 'yes' : 'no']: [idx(c)] } }))].map((c) => ({ ...c, words })),
      hints: ['窓の方から、光の道を逆にたどってみよう。', `光が向かうのは、${SYM[me[2]]}の窓。${yes.join('と')}の宝石を通る。`, `答えは、鏡の向きを、上の段の左から順に「${mir.map((m, i) => [m, i]).sort((a, b) => a[0][1] - b[0][1] || a[0][0] - b[0][0]).map(([, i]) => (b0.v[i] ? '＼' : '／')).join('')}」。`],
    };
  }),
  check: (p, v) => Array.isArray(v) && v.length === p.ui.mir.length && mirOk(p.ui, p.clues.map((c) => c.d), v), // 光の 道が 合って いれば よい（光が 当たらない 鏡の 向きは どちらでも）
  solve: (ui, ds) => (ds.some((d) => d.out) ? beams(ui).filter((b) => mirOk(ui, ds, b.v)).map((b) => b.v) : []),
};

// ───── 天秤: 重さを わり出して、ちょうどに する ─────
const WT = {}, wtAll = (n) => (WT[n] ||= (() => { let l = [[]]; for (let i = 0; i < n; i++) l = l.flatMap((a) => range(9, 1).filter((x) => !a.includes(x)).map((x) => [...a, x])); return l; })());
const wtOk = (f, c) => f.l.reduce((a, i) => a + c[i], 0) === f.r.reduce((a, i) => a + c[i], 0) + f.k;
const subsets = (n) => range(2 ** n).map((v) => range(n).filter((i) => (v >> i) & 1));
TYPES.scale = {
  name: '天秤', dev: 'dev_scale',
  make: again((r, star) => {
    const n = star > 2 ? 5 : 4, w = one(r, wtAll(n)), pool = [], L = range(n);
    for (const a of L) { if (star < 3) pool.push({ o: 'n1', l: [a], r: [], k: w[a] }); for (const b of L) if (a !== b) { if (a < b) pool.push({ o: 'n2', l: [a, b], r: [], k: w[a] + w[b] }); if (w[a] > w[b]) pool.push({ o: 'd', l: [a], r: [b], k: w[a] - w[b] }); for (const c of L) if (a < b && c !== a && c !== b) { if (w[a] + w[b] === w[c]) pool.push({ o: 'e', l: [a, b], r: [c], k: 0 }); for (const d of L) if (c < d && d !== a && d !== b && a < c && w[a] + w[b] === w[c] + w[d]) pool.push({ o: 'e', l: [a, b], r: [c, d], k: 0 }); } } }
    const fs = pickFacts(r, wtAll(n), wtOk, pool, n - 1, n); if (!fs || !fs.some((f) => f.o === 'e')) return null;
    const sum = (s) => s.reduce((a, i) => a + w[i], 0), all = subsets(n), goal = mix(r, all.filter((s) => s.length > 1 && s.length < n)).find((s) => all.filter((q) => sum(q) === sum(s)).length === 1); if (!goal) return null;
    const S = mix(r, range(8)).slice(0, n), nm = (i) => `${SYM[S[i]]}の石`, ui = { k: 'scale', items: S, goal: sum(goal) }, p = {
      ans: goal, ui, say: ['大きな天秤だ。', `石を選んで、合わせてちょうど${sum(goal)}の重さにしよう。`],
      clues: deal(r, fs, star > 2 ? 4 : 3, (f) => ({ lines: ['つり合っている絵がかいてある。'], view: { k: 'scale', l: f.map((q) => ({ l: q.l.map((i) => S[i]), r: q.r.map((i) => S[i]), k: q.k })) }, words: [...S.map((s) => SYM[s]), ...range(10).map(String), '同じ重さ', '左', '右'], d: { f } })),
      hints: ['まず、1つ1つの石の重さを出そう。数字の付いた絵から始めると早い。', `${nm(goal[0])}は、のせる。`, `答えは、${goal.map(nm).join('と')}。`],
    };
    return p.clues.some((_, i) => TYPES.scale.solve(ui, p.clues.filter((__, j) => j !== i).map((c) => c.d)).length === 1) ? null : p; // どの 絵も いる
  }),
  check: (p, v) => setSame(p.ans, v),
  solve: (ui, ds) => { const n = ui.items.length, l = solveAll(wtAll(n), wtOk, ds), out = new Map(); for (const w of l) for (const s of subsets(n)) if (s.reduce((a, i) => a + w[i], 0) === ui.goal) out.set(s.join(), s); return [...out.values()]; },
};

// ───── 鐘の 音の 順 ─────
export const TONES = [262, 330, 392, 494, 587];
TYPES.bell = {
  name: '鐘', dev: 'dev_bell',
  make: again((r, star) => {
    const k = star > 2 ? 5 : 4, n = [5, 6, 6, 7, 8][star - 1], S = mix(r, range(8)).slice(0, k), pitch = mix(r, range(k)), notes = range(n).map(() => int(r, 0, k - 1)); if (new Set(notes).size < 3) return null;
    const cut = Math.ceil(n / 2), ans = notes.map((p) => pitch.indexOf(p)), words = [...range(n, 1).map((x) => `${x}つ目`), ...range(k, 1).map((x) => `下から${x}番目`), ...S.map((s) => SYM[s]), '高い', '低い', '大きい順'], score = (a, b) => ({ k: 'score', n: k, from: a, l: notes.slice(a, b) }), rank = range(k).map((p) => S[pitch.indexOf(p)]);
    return {
      ans, ui: { k: 'seq', by: 'sym', btns: S, tone: pitch, n }, say: ['模様の付いた鐘が並んでいる。', `正しい順に、${n}回鳴らそう。`],
      clues: [{ lines: ['楽譜の前半だ。', '（音も聞ける）'], view: score(0, cut), d: { a: 0, l: notes.slice(0, cut) } }, { lines: ['楽譜の後半だ。', '（音も聞ける）'], view: score(cut, n), d: { a: cut, l: notes.slice(cut) } }, { lines: ['鐘の大きさを比べた絵だ。', '大きい鐘ほど、低い音が出る。'], view: { k: 'bells', l: rank }, d: { rank } }].map((c) => ({ ...c, words })),
      hints: ['楽譜は、前半と後半に分かれている。下の線の音ほど、大きい鐘。', `最初は、${SYM[S[ans[0]]]}の鐘。`, `答えは、${ans.map((i) => SYM[S[i]]).join('・')}。`],
    };
  }),
  check: (p, v) => same(p.ans, v),
  solve: (ui, ds) => { const rank = ds.find((d) => d.rank)?.rank, a = ds.filter((d) => d.l).sort((x, y) => x.a - y.a), l = a.flatMap((d) => d.l); return rank && l.length === ui.n ? [l.map((p) => ui.btns.indexOf(rank[p]))] : []; },
};

// ───── 記号の 暗号: 形が 行・点の 数が 段 ─────
export const ROWS = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'らりるれろ'];
export const CODE_WORDS = ['さくら', 'ひかり', 'とけい', 'はしら', 'かたな', 'くさり', 'こおり', 'いのり', 'まくら', 'めいろ', 'ふくろう', 'たいまつ', 'あしあと', 'かみなり', 'すいせい', 'こうもり', 'ほしのうた', 'つきのふね', 'くものうえ', 'かねのおと', 'ふるいはし', 'しろいはと', 'こもりうた'];
const kanaAt = (c) => { const y = ROWS.findIndex((x) => x.includes(c)); return [y, ROWS[y].indexOf(c)]; };
TYPES.slab = {
  name: '文字の石板', dev: 'dev_slab',
  make: again((r, star) => {
    const len = [3, 4, 4, 5, 5][star - 1], w = one(r, CODE_WORDS.filter((x) => x.length === len)), row = mix(r, range(8)), col = mix(r, range(5)), code = [...w].map((c) => { const [y, x] = kanaAt(c); return [row[y], col[x] + 1]; });
    const used = [...new Set([...w].map((c) => kanaAt(c)[0]))], rest = mix(r, range(8).filter((y) => !used.includes(y))), u = mix(r, used); if (u.length < 2) return null;
    const half = [[], []]; [...u, ...rest].forEach((y, i) => half[i % 2].push(y));
    const head = (y) => ROWS[y][0], words = [...SYM, ...range(8).map((y) => `${head(y)}行`), ...range(5, 1).map((x) => `点${x}つ`), ...[...'あいうえお'].map((c) => `${c}段`)];
    return {
      ans: w, ui: { k: 'kana', n: len, code }, say: ['記号がほられた石板だ。', `${len}文字の言葉を入れよう。`],
      clues: [...half.map((l) => ({ lines: ['記号は、かなの「行」を表す。'], view: { k: 'pairs', by: 'sym', l: mix(r, l).map((y) => [row[y], `${head(y)}行`]) }, d: { row: Object.fromEntries(l.map((y) => [row[y], y])) } })), { lines: ['点の数は、かなの「段」を表す。'], view: { k: 'pairs', by: 'dot', l: range(5, 1).map((n) => [n, `${'あいうえお'[col.indexOf(n - 1)]}段`]) }, d: { col } }].map((c) => ({ ...c, words })),
      hints: ['記号で「行」、点の数で「段」が分かる。2つが交わる文字を読もう。', `最初の文字は「${w[0]}」。`, `答えは「${w}」。`],
    };
  }),
  check: (p, v) => p.ans === v,
  solve: (ui, ds) => { const row = Object.assign({}, ...ds.map((d) => d.row || {})), col = ds.find((d) => d.col)?.col; return col && ui.code.every(([s]) => s in row) ? [ui.code.map(([s, n]) => ROWS[row[s]][col.indexOf(n - 1)]).join('')] : []; },
};

// ───── 重ねる 地図 ─────
const turn = (c, w) => w * w - 1 - c; // 半回転
TYPES.map = {
  name: '地図の台', dev: 'dev_map',
  make: again((r, star) => {
    const w = star > 2 ? 6 : 5, N = star > 3 ? 2 : 1, sheets = star > 1 ? 3 : 2, all = mix(r, range(w * w)), ans = sorted(all.slice(0, N)), rest = all.slice(N), S = Array.from({ length: sheets }, () => new Set(ans));
    // どの 組にも、ほかの 紙に ない 印を まぜる。3まいの 時は、2まいだけでは 決まらない
    if (sheets === 3) { let k = 0; for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) for (let i = 0; i < 2; i++) { const c = rest[k++]; S[a].add(c); S[b].add(c); } for (let i = 0; i < 3; i++) for (let j = 0; j < (star > 2 ? 3 : 1); j++) S[i].add(rest[k++]); } else { S.forEach((s, i) => rest.slice(i * 6, i * 6 + 6).forEach((c) => s.add(c))); }
    const flip = int(r, 0, sheets - 1), up = star > 1 || r() < 0.5, words = [...AZ.slice(0, w).map(String), ...range(w, 1).map(String), '印', '上が北', '上が南', '逆さま'], nm = (c) => `${AZ[c % w]}${Math.floor(c / w) + 1}`;
    return {
      ans, ui: { k: 'cells', w, h: w, n: N, az: 1 }, say: ['ます目の付いた、地図の台だ。', `${sheets}枚の地図を重ねると、印がそろう所が${N}つある。`],
      clues: S.map((s, i) => { const t = up && i === flip; return { lines: [t ? 'すけた紙の地図だ。すみに「上が南」とある。' : 'すけた紙の地図だ。すみに「上が北」とある。'], view: { k: 'grid', w, h: w, az: 1, on: sorted([...s].map((c) => (t ? turn(c, w) : c))) }, words, d: { on: sorted([...s]) } }; }),
      hints: [`地図は${sheets}枚。${up ? '「上が南」の地図は、上下と左右が両方逆になる。' : ''}ますの名前で伝え合おう。`, `${nm(ans[0]).slice(0, 1)}の列にある。`, `答えは、${ans.map(nm).join('と')}。`],
      pub: { sheets },
    };
  }),
  check: (p, v) => setSame(p.ans, v),
  solve: (ui, ds, pub) => { const l = range(ui.w * ui.h).filter((c) => ds.every((d) => d.on.includes(c))); return l.length === ui.n && ds.length === pub.sheets ? [l] : l.map((c) => [c]).concat([[]]); },
};

// ───── 星座: 向きの ちがう 図から、空の 星を 選ぶ ─────
const rot = ([x, y], k) => { for (let i = 0; i < k; i++) [x, y] = [-y, x]; return [x, y]; };
const norm = (l) => { const mx = Math.min(...l.map((p) => p[0])), my = Math.min(...l.map((p) => p[1])); return l.map(([x, y]) => [x - mx, y - my]); };
function starFits(ui, shape) {
  const on = new Set(ui.stars.map(([x, y]) => `${x},${y}`)), out = new Map();
  for (let k = 0; k < 4; k++) { const q = norm(shape.map((p) => rot(p, k))); for (let dx = 0; dx < ui.w; dx++) for (let dy = 0; dy < ui.w; dy++) if (q.every(([x, y]) => on.has(`${x + dx},${y + dy}`))) { const v = sorted(q.map(([x, y]) => ui.stars.findIndex((s) => s[0] === x + dx && s[1] === y + dy))); out.set(v.join(), v); } }
  return [...out.values()];
}
TYPES.star = {
  name: '星の台', dev: 'dev_star',
  make: again((r, star) => {
    const w = star > 2 ? 8 : 7, n = star > 2 ? 6 : 5, cells = mix(r, range(25)).slice(0, n).map((c) => [c % 5, Math.floor(c / 5)]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); // 図（5×5の わく）
    if (new Set(cells.map((c) => c[0])).size < 3 || new Set(cells.map((c) => c[1])).size < 3) return null;
    const k = int(r, 1, 3), q = norm(cells.map((p) => rot(p, k))), mw = Math.max(...q.map((p) => p[0])), mh = Math.max(...q.map((p) => p[1])), ox = int(r, 0, w - 1 - mw), oy = int(r, 0, w - 1 - mh), real = q.map(([x, y]) => [x + ox, y + oy]);
    const used = new Set(real.map((p) => p.join())), more = mix(r, range(w * w).map((c) => [c % w, Math.floor(c / w)]).filter((p) => !used.has(p.join()))).slice(0, star > 2 ? 11 : 8), stars = mix(r, [...real, ...more]), ui = { k: 'stars', w, n, stars }, ans = sorted(real.map((p) => stars.findIndex((s) => s[0] === p[0] && s[1] === p[1])));
    if (starFits(ui, cells).length !== 1) return null;
    const m = Math.ceil(n / 2), order = mix(r, range(n)), A = sorted([...order.slice(0, m), order[m]]), B = sorted(order.slice(m)); // 1つだけ 両方に ある（白く 光る 星）
    if (starFits(ui, A.map((i) => cells[i])).length < 2 || starFits(ui, B.map((i) => cells[i])).length < 2) return null;
    const words = ['大きい星', '星', '左', '右', '上', '下', ...range(5, 1).map((x) => `${x}ます`), '前半', '後半', '回っている'];
    return {
      ans, ui, say: ['丸い星空の台だ。', `星座の星を、${n}つ選ぼう。`],
      clues: [A, B].map((l, i) => ({ lines: [`古い星座の図の${i ? '後半' : '前半'}。`, `星座の星は、全部で${n}つ。図の向きは、空と違うかもしれない。`], view: { k: 'const', l: l.map((j) => [...cells[j], j === order[m] ? 1 : 0]) }, words, d: { l: l.map((j) => cells[j]) } })),
      hints: ['2枚の図は、大きい星で重なる。重ねた形を回して、空にある形を探そう。', `図を右に${k * 90}度回すと、空と同じ向きになる。`, `答え：光っている${n}つの星を選ぼう。`],
    };
  }),
  check: (p, v) => setSame(p.ans, v),
  solve: (ui, ds) => { const u = [...new Map(ds.flatMap((d) => d.l).map((p) => [p.join(), p])).values()]; return starFits(ui, u).map((v) => (v.length === ui.n ? v : [...v, -1])); },
};

// ───── まちがいさがし（1人は 片方しか 見えない）─────
TYPES.frame = {
  name: '2枚の絵', dev: 'dev_frame',
  make: again((r, star) => {
    const w = 4, h = star > 1 ? 4 : 3, n = star > 2 ? 4 : 3, S = mix(r, range(8)).slice(0, star > 2 ? 6 : 5), a = range(w * h).map(() => [one(r, S), int(r, 0, 3)]), ans = sorted(mix(r, range(w * h)).slice(0, n));
    const b = a.map((q, i) => { if (!ans.includes(i)) return q; return r() < 0.5 ? [one(r, S.filter((s) => s !== q[0])), q[1]] : [q[0], one(r, [0, 1, 2, 3].filter((c) => c !== q[1]))]; });
    const words = [...AZ.slice(0, w), ...range(h, 1).map(String), ...COL.slice(0, 4), ...S.map((s) => SYM[s]), '左の絵', '右の絵'];
    return {
      ans, ui: { k: 'cells', w, h, n, az: 1 }, say: ['何もない額ぶちだ。ます目が付いている。', `「2枚の絵の、違う所を${n}つ示せ」`],
      clues: [a, b].map((g, i) => ({ lines: [`模様の絵だ。すみに「${i ? '右' : '左'}」とある。`], view: { k: 'grid', w, h, az: 1, cell: g }, words, d: { g } })),
      hints: ['1列ずつ、左から順に、模様と色を伝え合おう。', `${AZ[ans[0] % w]}${Math.floor(ans[0] / w) + 1}は、違う。`, `答えは、${ans.map((c) => `${AZ[c % w]}${Math.floor(c / w) + 1}`).join('・')}。`],
    };
  }),
  check: (p, v) => setSame(p.ans, v),
  solve: (ui, ds) => (ds.length < 2 ? [] : [range(ui.w * ui.h).filter((i) => !same(ds[0].g[i], ds[1].g[i]))]),
};

// ───── ひらがなの 錠: なぞなぞの 頭の 文字 ─────
export const RIDDLES = {
  あ: [['歩いた人の後ろに、点々と残る', 'あしあと']],
  い: [['しっぽをふって、家の番をする', 'いぬ']],
  う: [['長い耳。月でもちをつくという', 'うさぎ']],
  え: [['使うほど短くなる、文字を書く道具', 'えんぴつ']],
  か: [['前に立つと、もう1人の自分がいる', 'かがみ'], ['開けるにも閉めるにも使う、小さな金物', 'かぎ']],
  き: [['長い首で、高い木の葉を食べる', 'きりん']],
  く: [['8本の足で、糸のわなを張る', 'くも'], ['2つで1組。足を入れて出かける', 'くつ']],
  こ: [['冬の池に張り、春に消える', 'こおり'], ['回っている間だけ、立っていられる', 'こま']],
  さ: [['春に咲いて、すぐに散る', 'さくら']],
  し: [['海の水から取れる、白くてしょっぱい物', 'しお'], ['白と黒のしま模様で、馬に似た動物', 'しまうま']],
  す: [['さらさらで、にぎると指の間からこぼれる', 'すな'], ['緑に黒のしま。割ると赤い、夏の実', 'すいか']],
  た: [['8本の足で、すみをはく', 'たこ'], ['鳥が生まれる前にいる、丸い部屋', 'たまご']],
  つ: [['夜の空で、毎日形が変わる', 'つき'], ['4本の足で立ち、上で本を開く', 'つくえ']],
  て: [['封をして送る、紙に書いた言葉', 'てがみ']],
  と: [['長い針と短い針が、追いかけっこ', 'とけい']],
  な: [['海の上で、立ち上がってはくずれる', 'なみ'], ['ふたをして火にかけ、汁を作る', 'なべ']],
  は: [['2枚の刃が仲よく動いて、紙を切る', 'はさみ'], ['川の上を、歩いてわたる', 'はし']],
  ひ: [['日に向かって咲く、大きな黄色い花', 'ひまわり']],
  ほ: [['夜の空に無数にあり、昼は見えない', 'ほし'], ['読むほど、残りのページが減る', 'ほん']],
  ま: [['寝る時、頭の下にある', 'まくら'], ['壁に開いた、景色の見える四角', 'まど']],
  み: [['形がなくて、入れた器の形になる', 'みず']],
  め: [['かけると、遠くの字が見える', 'めがね']],
  ゆ: [['冬の空から、音もなく積もる', 'ゆき'], ['ねむっている時だけ、見られる', 'ゆめ']],
  り: [['木になる、赤くて丸い実。皮をむくと白い', 'りんご']],
  ろ: [['自分が短くなりながら、部屋を照らす', 'ろうそく']],
};
export const KANA_WORDS = ['くすり', 'まつり', 'いかり', 'とけい', 'かいろ', 'めいろ', 'つみき', 'たいこ', 'しくみ', 'つきみ', 'ほくと', 'かたち', 'みなと', 'ひなた', 'こいし', 'いりえ', 'みさき', 'ひとみ', 'こさめ', 'いろり', 'すいか', 'まいこ',
  'さかみち', 'はなみち', 'すなはま', 'いとまき', 'いしうす', 'うきしま', 'はつゆき', 'ゆきみち', 'くさはな', 'たいまつ', 'あきさめ', 'さいころ', 'ひこうき'].filter((w) => [...w].every((c) => RIDDLES[c]) && new Set(w).size === w.length);
TYPES.kana = {
  name: 'ひらがなの錠', dev: 'dev_kana',
  make: again((r, star) => {
    const len = star > 2 ? 4 : 3, L = KANA_WORDS.filter((w) => w.length === len);
    const w = one(r, L), cs = [...w].map((c, i) => { const [q, a] = one(r, RIDDLES[c]); return { i, q, a, c }; }), words = [...range(len, 1).map((x) => `${x}番`), '頭の文字', '分からない', '@かな'];
    return {
      ans: w, ui: { k: 'kana', n: len }, say: ['ひらがなの錠だ。', `「${len}つの答えの、頭の文字を順に並べよ」`],
      clues: cs.map(({ i, q, a, c }) => ({ lines: [`なぞなぞの札だ。「${i + 1}番」とある。`, `「${q}。これは何？（${a.length}文字）」`], words, d: { i, c } })),
      hints: ['なぞなぞの答えの、最初の1文字だけを使う。札の番号が、並ぶ順番。', `${cs[0].i + 1}番の答えは「${cs[0].a}」。`, `答えは「${w}」。`],
    };
  }),
  check: (p, v) => p.ans === v,
  solve: (ui, ds) => { const s = range(ui.n).map((i) => ds.find((d) => d.i === i)?.c); return s.every(Boolean) ? [s.join('')] : []; },
};

// ───── 宝石の 台: たても 横も 同じ 模様が 重ならない（4×4）─────
let LAT = null;
const latAll = () => (LAT ||= (() => { const P = permOf(4), out = []; for (const a of P) for (const b of P) { if (a.some((x, i) => x === b[i])) continue; for (const c of P) { if (c.some((x, i) => x === a[i] || x === b[i])) continue; const d = range(4).map((i) => 6 - a[i] - b[i] - c[i]); out.push([...a, ...b, ...c, ...d]); } } return out; })());
const latOk = (f, c) => c[f.i] === f.v;
TYPES.gem = {
  name: '宝石の台', dev: 'dev_gem',
  make: again((r, star) => {
    const ans = one(r, latAll()), use = []; let left = latAll();
    for (const i of mix(r, range(16))) { const n = left.filter((c) => c[i] === ans[i]); if (n.length === left.length) continue; use.push({ i, v: ans[i] }); left = n; if (left.length === 1) break; }
    for (let j = use.length - 1; j >= 0; j--) { const w = use.filter((_, x) => x !== j); if (latAll().filter((c) => w.every((f) => latOk(f, c))).length === 1) use.splice(j, 1); }
    if (use.length < 4 || use.length > (star > 2 ? 5 : 6)) return null;
    const C = mix(r, range(6)).slice(0, 4), words = [...AZ.slice(0, 4), ...range(4, 1).map(String), ...C.map((c) => COL[c])];
    return {
      ans, ui: { k: 'latin', cols: C }, say: ['16のくぼみがある台だ。4色の宝石をはめる。', 'どの列にも、どの段にも、4色が1つずつ入る。'],
      clues: deal(r, use, star > 2 ? 3 : 2, (f) => ({ lines: ['宝石が残っている、古い絵だ。'], view: { k: 'grid', w: 4, h: 4, az: 1, gem: range(16).map((i) => { const q = f.find((x) => x.i === i); return q ? C[q.v] : -1; }) }, words, d: { f } })),
      hints: ['手掛かりの宝石を全部入れてから、1つしか入らないくぼみを探そう。', `1段目は、${ans.slice(0, 4).map((v) => COL[C[v]]).join('・')}。`, `答えは、上の段から${range(4).map((y) => ans.slice(y * 4, y * 4 + 4).map((v) => COL[C[v]]).join('')).join('／')}。`],
    };
  }),
  check: (p, v) => same(p.ans, v), solve: (ui, ds) => solveAll(latAll(), latOk, ds),
};

// ───── 見えない 床の 道（床の 上を 歩く。judge は world/mystery-escape.js）─────
//   path … ますの 番号（下の 段から 上の 段へ）
export function makePath(r, w, h) {
  let x = int(r, 0, w - 1), y = h - 1; const out = [x + y * w], seen = new Set(out);
  while (y > 0) {
    const side = [-1, 1].filter((d) => x + d >= 0 && x + d < w && !seen.has(x + d + y * w) && (y === h - 1 || !seen.has(x + d + (y + 1) * w)));
    if (side.length && r() < 0.62) x += one(r, side); else y--;
    out.push(x + y * w); seen.add(x + y * w);
  }
  return out;
}
TYPES.path = {
  name: '見えない床', dev: 'dev_lever', floor: 'path',
  make: again((r, star, area) => {
    const { w, h } = area, ans = makePath(r, w, h); if (ans.length < h + 2 || ans.length > h + w + 2 || range(w).some((x) => range(h).every((y) => ans.includes(x + y * w)))) return null; // まっすぐ 歩くだけで わたれる 列は 作らない
    const cut = Math.ceil(ans.length / 2), nm = (c) => `${AZ[c % w]}${Math.floor(c / w) + 1}`, words = [...AZ.slice(0, w), ...range(h, 1).map(String), '前', '右', '左', '前半', '後半', '止まって', '進んで'];
    return {
      ans, ui: { k: 'walk', w, h }, say: ['奥のレバーを引けば、扉が開く。', '床板には、踏むとぬける物がまざっている。'],
      clues: [ans.slice(0, cut), ans.slice(cut - 1)].map((l, i) => ({ lines: [`床の図だ。安全な道の${i ? '後半' : '前半'}がかいてある。`, '（図の下が、手前）'], view: { k: 'grid', w, h, az: 1, on: l, line: l }, words, d: { i, l } })),
      hints: ['床の図を見た人が、歩く人へ、ますの名前で伝えよう。', `手前から3つは、${ans.slice(0, 3).map(nm).join('→')}。`, `道は、${ans.map(nm).join('→')}。`],
    };
  }),
  check: () => false,
  solve: (ui, ds) => { const [a, b] = [...ds].sort((x, y) => x.i - y.i).map((d) => d.l); return a && b && a[a.length - 1] === b[0] ? [[...a, ...b.slice(1)]] : []; },
};

// ───── 同時に ふむ 床 ─────
TYPES.plate = {
  name: '踏む板', dev: 'dev_slab', floor: 'plate',
  make: again((r, star, area) => {
    const n = area.n, need = star > 3 ? 3 : 2, S = mix(r, range(8)).slice(0, n), ans = sorted(mix(r, range(n)).slice(0, need)), rest = range(n).filter((i) => !ans.includes(i));
    // 「○ではない」を 組み合わせて、答えを 決める。1まいずつ 半分だけ 分かる
    const [x, y, ...more] = mix(r, ans), z = mix(r, rest), nm = (i) => SYM[S[i]], mk = (lines, f) => ({ lines, words: [...S.map((s) => SYM[s]), '踏む', '踏まない', 'どちらか1つ', '一緒に', 'せーの'], d: { f } }), ask = [x, z[0]], bsk = [y, z[1 % z.length]];
    const cs = [mk([`「${mix(r, ask).map(nm).join('か')}の、どちらか1つを踏め」`], [{ o: 'or', l: ask }]), mk([`「${mix(r, bsk).map(nm).join('か')}の、どちらか1つを踏め」`, `「${nm(z[0])}は、踏むな」`], [{ o: 'or', l: bsk }, { o: 'no', l: [z[0]] }]), mk([`「${nm(bsk[1])}は、踏むな」`, ...(more.length ? [`「${nm(more[0])}も踏め」`] : [])], [{ o: 'no', l: [bsk[1]] }, ...(more.length ? [{ o: 'yes', l: [more[0]] }] : [])])];
    if (bsk[1] === z[0] || cs.length < 3) return null;
    return {
      ans, ui: { k: 'plates', n, syms: S, need }, pub: { need }, say: ['床に、模様の付いた板がある。', `正しい${need}枚を、同時に踏もう。`, '（板は、離れてもしばらくしずんだまま）'],
      clues: cs,
      hints: ['「踏むな」の模様を消して、残りから決めよう。', `${nm(ans[0])}は、踏む。`, `答えは、${ans.map(nm).join('と')}。`],
    };
  }),
  check: () => false,
  solve: (ui, ds, pub) => { const fs = ds.flatMap((d) => d.f); return subsets(ui.n).filter((s) => s.length === pub.need && fs.every((f) => (f.o === 'or' ? f.l.filter((i) => s.includes(i)).length === 1 : f.o === 'no' ? !f.l.some((i) => s.includes(i)) : f.l.every((i) => s.includes(i))))); },
};

export const WINDOW_TYPES = Object.keys(TYPES).filter((k) => !TYPES[k].floor);
export const makePuzzle = (type, r, star, area) => TYPES[type].make(r, star, area);
