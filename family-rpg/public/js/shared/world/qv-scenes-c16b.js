// 第5部 第2章 第2幕「火の山」（第157回 物語の 係）: その場で 遊ぶ 物（しくみは qv-scenes.js）※ ネタバレ注意
//   c16b_table … ふもとの 渡し台（pass-table16.js）
//   c16b_river … よう岩の 川 3本。岸の 石に とけない 氷を 置くと、石の 道が のびる。はしから 赤く なって しずむ 前に、走って わたる
//     ・落ちても、よう岩ガメが 背中で 岸に もどして くれる（HPは へらない）。落ちる たびに 道は 長もちに なり、3回めからは カメが 向こう岸へ 運ぶ（小さい 子でも 必ず わたれる）
//     ・氷は とけない。何度でも やり直せる・向こう岸の 石からも 道を 出せる（もどれる・あとから 来た 家族も わたれる）
import { addScenes, arrowTo } from './qv-scenes.js';
import { passTable } from './pass-table16.js';
import { inHand16, use16 } from './pass16.js';
import { C16B, C16B_MAP } from '../maps/c16b-flags.js';
import { C16B_MARK } from '../maps/c16b-names.js';
import { FOOT_POS16B as F, RIVERS16B as RV } from '../maps/c16b-rows.js';
import { C16B_HOOKS, objStep16b } from '../data/story-c16b.js';

const has = (g, f) => !!g.os.char.flags?.[f];
export const ROAD16 = { grow: 70, hold: 3600, sink: 270, warn: 900, more: 1500, slow: 50, max: 6 }; // 1マスが のびる 間・しずみ始める まで・1マスが しずむ 間・赤く なる 前ぶれ（ミリ秒）。落ちる・まに合わない たびに 長もち（more・slow）に なる 段 lv は max まで
const RIDE = 1100;
// 川 i の 道が 出てから t ミリ秒の、n 番めの マス: 0 ない・1 できたて・2 ひび・3 くずれかけ
export const life16 = (n, lv = 0) => ROAD16.hold + lv * ROAD16.more + n * (ROAD16.sink + lv * ROAD16.slow);
export const cellAt16 = (n, t, lv = 0) => { if (t < n * ROAD16.grow) return 0; const left = life16(n, lv) - t; return left <= 0 ? 0 : left < ROAD16.warn ? 3 : left < ROAD16.warn * 2.4 ? 2 : 1; };
const orderOf = (r) => { const m = new Map(); r.cells.forEach(([x, y]) => m.set(`${x},${y}`, m.size)); return m; };
// 2マス はばは いっしょに しずむ（番号は 2マスで 1つ）
const RIV = RV.map((r) => ({ ...r, i: orderOf(r), n: r.cells.length, key: r.cells.map(([x, y]) => `${x},${y}`) }));
const idx = (r, j, back) => (back ? Math.floor((r.n - 1 - j) / 2) : Math.floor(j / 2));
const riverOf = (s) => RIV.findIndex((r) => s.y >= r.y0 && s.y < r.y1 + 1);

const RIVER = {
  map: C16B_MAP.river, perHud: true,
  want: (c) => !!c.flags?.[C16B_MARK.river] && !c.flags?.[C16B.act2],
  init(g) { g.st = { r: RIV.map(() => null), fell: new Map(), miss: 0, ride: [], back: [], ice: null, set: false }; },
  liveFor: (g, s) => riverOf(s) >= 0 || RIV.some((r) => Math.abs(s.y - r.y0) < 5 || Math.abs(s.y - r.y1) < 5) || g.st.ride.some((q) => q.s === s),
  open(g) {
    const st = g.st, out = [];
    st.r.forEach((q, i) => { if (q) RIV[i].cells.forEach((c, j) => { if (cellAt16(idx(RIV[i], j, q.back), q.t, q.lv)) out.push(c); }); });
    for (const q of st.ride) out.push([q.cx, q.cy]);
    return out;
  },
  tick(g, dt, k) {
    const st = g.st;
    st.r.forEach((q, i) => {
      if (!q) return; q.t += dt; const r = RIV[i]; if (!q.w && q.t > life16(0, q.lv) - ROAD16.warn) { q.w = 1; k.sfx('fire'); }
      if (q.t > life16(Math.ceil(r.n / 2), q.lv)) { st.r[i] = null; const near = (y) => k.parts.some((s) => Math.abs(s.y - y) < 5); if (near(q.back ? r.y0 : r.y1)) st.miss++; } // まだ わたって いない 人が いる
    });
    // 道の ない 所に いる 人（しずんだ）→ カメの 背中へ
    for (const s of k.parts) {
      const i = riverOf(s); if (i < 0 || st.ride.some((q) => q.s === s)) continue;
      const r = RIV[i], q = st.r[i], cx = Math.floor(s.x), cy = Math.floor(s.y), j = r.key.indexOf(`${cx},${cy}`);
      if (q && j >= 0 && cellAt16(idx(r, j, q.back), q.t, q.lv)) continue;
      const n = (st.fell.get(s.id) || 0) + 1; st.fell.set(s.id, n);
      const start = q ? q.back : j > r.n / 2, on = n >= 3 && !(has(g, C16B.cross)); // 3回めからは 行きたかった 方へ
      const to = (start ? !on : on) ? r.far : r.near;
      st.ride.push({ s, cx, cy, x: s.x, y: s.y, t: 0, to, on }); k.sfx('c15_splash'); k.pop(s.x, s.y - 1.7, 'ぷかっ', 900);
    }
    for (const q of [...st.ride]) {
      q.t += dt; if (q.t < RIDE) continue;
      st.ride.splice(st.ride.indexOf(q), 1);
      if (g.people.includes(q.s) && riverOf(q.s) >= 0) { k.put(q.s, q.to.x, q.to.y, q.to.y < q.y ? 'up' : 'down'); }
      st.back.push({ x: q.to.x + 1.6, y: q.to.y + (q.to.y > q.y ? -1.4 : 1.4), t: 0 });
      k.say(q.on ? 'カメが、向こう岸まで乗せてくれた！' : ['カメが、背中に乗せてくれた。\n岸の石を、もう一度さわろう', 'カメが「次は、走れ」と\n言っている気がする'][Math.min(1, (st.fell.get(q.s.id) || 1) - 1)], 3400);
    }
    for (const b of st.back) b.t += dt; st.back = st.back.filter((b) => b.t < 2600);
  },
  use(g, s, p, k) {
    const st = g.st;
    for (const [i, r] of RIV.entries()) for (const back of [false, true]) {
      const q = back ? r.b : r.a, at = { x: q.x + 0.5, y: q.y + 0.5 };
      if (Math.hypot(at.x - p.x, at.y - p.y) > 1 && Math.hypot(at.x - s.x, at.y - s.y) > 1.35) continue;
      if (!has(g, C16B.ice)) {
        if (st.set) return true;
        const who = [s, ...k.parts].find((m) => inHand16(k.world, m)?.k === 'ice');
        if (!who) { k.sfx('click'); k.say('氷の形の、くぼみがある。\n入口の渡し台に、氷は届いているかな', 3400); return true; }
        // 氷の 記録が 消えるのと 同じ 時に 印を つける（セーブの 中で ずれない）
        use16(k.world, who, 'ice', () => { g.os.char.flags[C16B.ice] = true; }); st.set = true; st.ice = { i, back };
        k.all([...C16B_HOOKS.iceSet(), ['call', () => { st.set = false; run16(g, k, i, back); }]], s); return true;
      }
      if (st.r[i]) { k.say('まだ、道がある。走ろう！', 1600); return true; }
      st.ice = { i, back }; run16(g, k, i, back); return true;
    }
    return false;
  },
  objs(g, k) {
    const st = g.st, out = [];
    st.r.forEach((q, i) => { if (q) RIV[i].cells.forEach(([x, y], j) => { const c = cellAt16(idx(RIV[i], j, q.back), q.t, q.lv); if (c) out.push({ id: `r${i}_${j}`, s: `c16x_stone${c}`, x: x + 0.5, y: y + 0.5 }); }); });
    if (st.ice) { const q = RIV[st.ice.i][st.ice.back ? 'b' : 'a']; out.push({ id: 'ice', s: 'c16x_ice', x: q.x + 0.5, y: q.y + 0.75, z: 0.35 }); }
    for (const [n, q] of st.ride.entries()) out.push({ id: `tt${n}`, s: 'c16b_turtle', x: q.x, y: q.y + 0.35 });
    st.back.forEach((b, n) => out.push({ id: `tb${n}`, s: 'c16b_turtle', x: b.x, y: b.y }));
    if (!has(g, C16B.ice)) for (const s of k.parts) if (inHand16(k.world, s)?.k === 'ice') out.push({ id: `h${s.id}`, s: 'c16x_ice', x: s.x, y: s.y, z: 1.7, on: s.id });
    return out;
  },
  tag(g, s) { for (const [i, r] of RIV.entries()) for (const q of [r.a, r.b]) if (Math.hypot(q.x + 0.5 - s.x, q.y + 0.5 - s.y) < 2.6) return g.st.r[i] ? null : [q.x + 0.5, q.y - 0.9, has(g, C16B.ice) ? 'さわると、道が出る' : 'くぼみのある石']; return null; },
  hud(g, k, s) {
    if (!s) return {};
    const st = g.st, i = riverOf(s);
    if (st.ride.some((q) => q.s === s)) return { t: 'カメの背中', s: 'あったかい…　というより、熱い' };
    if (!has(g, C16B.ice)) return inHand16(k.world, s)?.k === 'ice' ? { t: 'とけない氷', s: '岸の、くぼみのある石に置こう' } : {};
    if (i >= 0 && st.r[i]) { const q = st.r[i], r = RIV[i], j = r.key.indexOf(`${Math.floor(s.x)},${Math.floor(s.y)}`), n = idx(r, Math.max(0, j), q.back), left = life16(n, q.lv) - q.t, to = q.back ? r.near : r.far; return { t: '石の道', g: Math.max(0, Math.min(1, left / 4000)), c: left < 1500 ? '#ff5a3a' : '#ffb04a', s: `${arrowTo(s, to)}　走れ！` }; }
    if (has(g, C16B.cross)) return {};
    const nx = RIV.find((r) => s.y > r.y1); if (!nx) return {};
    return Math.abs(s.y - nx.y1) < 9 ? { t: '溶岩の川', s: `${arrowTo(s, { x: nx.a.x + 0.5, y: nx.a.y + 0.5 })}　岸の石をさわると、道が出る` } : {};
  },
};
function run16(g, k, i, back) {
  g.st.r[i] = { t: 0, back, lv: Math.min(ROAD16.max, Math.max(0, ...g.st.fell.values()) + g.st.miss + (has(g, C16B.cross) ? 2 : 0)) };
  k.sfx('dig'); k.sfx('shake:200'); k.say('石の道が、伸びていく！', 1800);
}
addScenes({
  c16b_table: passTable('fire', { map: C16B_MAP.foot, at: F.table, from: { x: 40, y: 56 }, side: 1.3, start: C16B.start, make: C16B.lamp, used: C16B.ice, sent: C16B_MARK.sent, got: C16B_MARK.got, obj: objStep16b }),
  c16b_river: RIVER,
});
