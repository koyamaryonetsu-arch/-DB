// 第5部 第1章 第3幕「ドンドコ村」（第153回 物語の 係）: 船の 入江で、見はりの 灯りを よけて おりを 5つ 開ける（しくみは qv-scenes.js）※ ネタバレ注意
//   ・灯りは 決まった 道を まわる（足もとの 輪が 当たる 所）。たるの かげ（南がわ）に いれば 見つからない。立てふだは なし・むずかしい 決まりも なし
//   ・おりは そばで A を 5回（がちゃがちゃ）。2人 いれば 2ばい 速い。開けた 分は のこる（しるし）・助けた 子は 後ろを ついて くる → 入口まで つれて 行く
//   ・見つかっても、入口に もどる だけ。子どもたちは 先に 走って 帰って いる（助けた 数は へらない）。見つかる たびに 灯りが ゆっくり・小さく。3回めからは 相棒が ほえて、灯りを ひきつけて くれる
import { addScenes, arrowTo } from './qv-scenes.js';
import { C15C, C15C_MAP } from '../maps/c15c-flags.js';
import { C15C_MARK } from '../maps/c15c-names.js';
import { COVE_POS15C as P } from '../maps/c15c-rows.js';
import { C15C_HOOKS } from '../data/story-c15c.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mk = (i) => C15C_MARK[`cage${i + 1}`];
const flagOf = (g, f) => !!g.os.char.flags?.[f];
const CAGE = P.cages.map((c) => ({ x: c.x + 1, y: c.y + 1.4 }));
export const SHADE = P.hides.map(([x, y]) => ({ x: x + 1, y: y + 1.45 })); // たるの かげ（南がわ）
const HOME = { x: P.arrive.x + 0.5, y: P.arrive.y + 0.5 };
export const TURNS = 5; // がちゃがちゃの 数
export const KIDS = ['c15a_runner', 'c15b_lizard', 'c15a_dome', 'c15b_flower', 'c15b_ostrich']; // おりの 中の 子（小さい 恐竜）
const inShade = (s) => SHADE.some((q) => Math.abs(s.x - q.x) < 1.25 && Math.abs(s.y - q.y) < 0.8);
// 道の 上の いま: 長さ d の 所
function along(path, d) {
  const L = path.map((p, i) => { const q = path[(i + 1) % path.length]; return { p, q, n: Math.hypot(q[0] - p[0], q[1] - p[1]) }; }), all = L.reduce((a, l) => a + l.n, 0); let r = ((d % all) + all) % all;
  for (const l of L) { if (r <= l.n) { const t = r / l.n; return { x: l.p[0] + (l.q[0] - l.p[0]) * t + 0.5, y: l.p[1] + (l.q[1] - l.p[1]) * t + 0.5, dx: l.q[0] - l.p[0], dy: l.q[1] - l.p[1] }; } r -= l.n; }
  return { x: path[0][0], y: path[0][1], dx: 1, dy: 0 };
}
// 見つかるほど、灯りは おそく・小さく。5回を こえたら 2倍ずつ（速さは 4割・大きさは 6割まで）
const eased = (st) => Math.min(5, st.found) + Math.max(0, st.found - 5) * 2;
export const slow = (st) => Math.max(0.4, 1 - eased(st) * 0.1), size = (st) => Math.max(0.6, 1 - eased(st) * 0.06);
const SNEAK = {
  map: C15C_MAP.cove,
  want: (c) => !!c.flags?.[C15C.jungle] && !c.flags?.[C15C.sneak],
  perHud: true,
  init(g) { g.live = true; g.st = { d: P.lamps.map((_, i) => i * 7), l: [], turn: CAGE.map(() => 0), found: 0, seen: new Map(), tail: new Map(), way: new Map(), gone: [], safe: 0, home: 0, howl: 0 }; for (let i = 0; i < 5; i++) if (flagOf(g, mk(i))) g.st.home++; lamps(g, 0); },
  tick(g, dt, k) {
    const st = g.st; st.howl = Math.max(0, st.howl - dt); st.safe = Math.max(0, st.safe - dt);
    lamps(g, st.howl ? 0 : dt);
    for (const s of k.parts) {
      const w = st.way.get(s.id) || [{ x: s.x, y: s.y }]; if (dist(w[w.length - 1], s) > 0.22) { w.push({ x: s.x, y: s.y }); if (w.length > 60) w.shift(); } st.way.set(s.id, w);
      // 灯りに 当たる
      const hit = !st.howl && !inShade(s) && dist(s, HOME) > 4 && st.l.find((l) => Math.hypot(s.x - l.x, (s.y - l.y) / 0.72) < l.r * 0.92);
      let a = st.seen.get(s.id) || 0;
      if (hit) { if (!a) { k.sfx('c15_kyu'); k.pop(s.x, s.y - 1.5, '！', 500); } a += dt; } else a = Math.max(0, a - dt * 1.5);
      if (a > 380) { a = 0; st.found++; caught(g, k, s); }
      st.seen.set(s.id, a);
      // つれて きた 子は 入口で にげて いく
      const t = st.tail.get(s.id); if (t?.length && dist(s, HOME) < 3.2) { run(g, k, s, t); st.tail.delete(s.id); k.say(`恐竜の子を、逃がした！（${st.home}/5）`, 2600); }
    }
    for (const [id, t] of st.tail) if (!k.here(id)) { run(g, k, st.way.get(id)?.at(-1) || HOME, t); st.tail.delete(id); k.say(`恐竜の子が、自分で逃げていった！（${st.home}/5）`, 2600); } // つれた 人が いなく なった: その 場から、自分で にげる
    for (const q of st.gone) { q.t += dt; q.x -= dt / 130; q.y += Math.sin(q.t / 90) * 0.02; } st.gone = st.gone.filter((q) => q.x > -1);
    if (st.home >= 5 && !st.fin && !st.gone.length) { st.fin = true; k.all(C15C_HOOKS.sneakEnd()); }
  },
  use(g, s, p, k) {
    const st = g.st, i = CAGE.findIndex((c, j) => !flagOf(g, mk(j)) && Math.abs(c.x - s.x) < 2.1 && Math.abs(c.y - 0.5 - s.y) < 2);
    if (i < 0) return false;
    st.turn[i]++; k.sfx('c15_knock'); k.pop(CAGE[i].x, CAGE[i].y - 1.7, ['がちゃ', 'がちゃがちゃ', 'ぎぎっ', 'もう少し！', 'かちっ'][Math.min(4, st.turn[i] - 1)], 420);
    if (st.turn[i] < TURNS) return true;
    g.os.char.flags[mk(i)] = true; k.sync(); // あと もどらない
    k.sfx('chest'); k.pop(CAGE[i].x, CAGE[i].y - 1.7, 'がしゃん！', 900);
    const t = st.tail.get(s.id) || []; t.push(i); st.tail.set(s.id, t); k.pop(s.x, s.y - 1.6, 'ぴいっ！', 1000);
    k.say('恐竜の子が、ついてくる。\n入口まで、連れて帰ろう', 3000);
    return true;
  },
  objs(g) {
    const st = g.st, out = SHADE.map((q, i) => ({ id: `sh${i}`, s: 'c15cx_shade', x: q.x, y: q.y + 0.4 }));
    st.l.forEach((l, i) => out.push({ id: `lp${i}`, s: st.howl ? 'c15cx_lamp_off' : 'c15cx_lamp', x: l.x, y: l.y + l.r * 0.72, k: l.r / 2.3 }));
    for (const [sid, t] of st.tail) { const w = st.way.get(sid) || []; t.forEach((i, j) => { const q = w[Math.max(0, w.length - 5 - j * 5)], z = w[Math.max(0, w.length - 4 - j * 5)] || q; if (q) out.push({ id: `kd${i}`, s: `mon:${KIDS[i]}`, x: q.x, y: q.y, z: Math.abs(Math.sin(g.t / 140 + j)) * 0.12, d: z.x < q.x ? 'left' : 'right', k: 0.6 }); }); }
    for (const q of st.gone) out.push({ id: `kd${q.i}`, s: `mon:${KIDS[q.i]}`, x: q.x, y: q.y, z: Math.abs(Math.sin(q.t / 90)) * 0.4, d: 'left', k: 0.6 });
    return out;
  },
  light: () => 0.82,
  // 当たる 所の 明かり ＋ 台から のびる 細い 光
  glow: (g) => (g.st.howl ? [] : g.st.l.flatMap((l, i) => { const [bx, by] = P.lamps[i].base, X = bx + 0.5, Y = by - 2.2, m = Math.min(16, Math.ceil(Math.hypot(l.x - X, l.y - Y) / 0.75)); return [[l.x, l.y, l.r * 1.2], ...Array.from({ length: m }, (_, j) => { const t = j / m * 0.85; return [X + (l.x - X) * t, Y + (l.y - Y) * t, 0.45 + t * 0.9]; })]; })),
  tag(g, s) { const c = CAGE.map((q, i) => ({ q, i, d: dist(q, s) })).filter((o) => o.d < 3 && !g.st.turn[o.i] && !flagOf(g, mk(o.i))).sort((a, b) => a.d - b.d)[0]; return c ? [c.q.x, c.q.y - 2, 'おりを、開ける'] : null; },
  hud(g, k, s) {
    if (!s) return {};
    const st = g.st, n = `${st.home}/5`, t = st.tail.get(s.id)?.length;
    if (st.howl) return { t: '今のうち！', n, g: st.howl / 6000, c: '#ffd23a', s: '{buddy}がほえた。灯りが、向こうを見ている' };
    const a = st.seen.get(s.id) || 0; if (a) return { t: '！', n, g: a / 380, c: '#ff5a3a', s: '灯りから、出よう！' };
    if (inShade(s)) return { t: 'たるの、かげ', n, s: 'ここなら、見つからない' };
    if (t) return { t: `恐竜の子、${t}匹と`, n, s: `${arrowTo(s, HOME)}　入口まで、もどろう` };
    const c = CAGE.filter((_, i) => !flagOf(g, mk(i))).sort((x, y) => dist(x, s) - dist(y, s))[0];
    return { t: 'そーっと、助けよう', n, s: c ? `${arrowTo(s, c)}　おりを探そう` : `${arrowTo(s, HOME)}　入口へ` };
  },
};
function lamps(g, dt) { const st = g.st; st.l = P.lamps.map((l, i) => { st.d[i] += (l.v * slow(st) * dt) / 1000; const q = along(l.path, st.d[i]), n = Math.hypot(q.dx, q.dy) || 1; return { x: q.x, y: q.y, vx: q.dx / n, vy: q.dy / n, r: l.r * size(st) }; }); }
function run(g, k, s, t) { t.forEach((i, j) => { g.st.home++; g.st.gone.push({ i, x: s.x - j * 0.9, y: s.y, t: 0 }); }); k.sfx('sparkle'); k.sfx('c15_kyu'); }
function caught(g, k, s) {
  const st = g.st, t = st.tail.get(s.id);
  k.sfx('c15_horn'); k.sfx('shake:200'); k.pop(s.x, s.y - 1.6, '見つかった！', 900);
  k.put(s, HOME.x, HOME.y, 'right'); st.way.delete(s.id); st.seen.set(s.id, 0);
  if (t?.length) { run(g, k, HOME, t); st.tail.delete(s.id); }
  if (st.found >= 3 && st.found % 2 === 1) { st.howl = 6000; k.sfx('c15_kyau'); }
  k.say(t?.length ? '見つかった！　…でも、恐竜の子は、\nちゃんと、逃げられた' : st.found >= 3 ? '灯りが、少し、のんびりになった' : '見つかった！　入口まで、逃げてきた。\n…たるのかげなら、見つからない', 3400);
}
addScenes({ c15c_sneak: SNEAK });
