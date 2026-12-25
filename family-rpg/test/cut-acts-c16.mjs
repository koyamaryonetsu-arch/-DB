// 「すべての 段で 切る」（test/cut-lib.mjs）の 幕の 表: 第5部 第2章（c16a〜d）。幕が 閉じて いる 間は node --import ./test/c16-open-hook.mjs test/cut-every.mjs c16a …
import { C15C_ACT, C15D_ACT, line, names } from './cut-acts-c15.mjs';
import { C15C_MAP } from '../public/js/shared/maps/c15c-flags.js';
import { C15D_LINE } from '../public/js/shared/maps/c15d-flags.js';
import { C15D_MARK } from '../public/js/shared/maps/c15d-names.js';
import { C16A, C16A_LINE, C16A_MAP } from '../public/js/shared/maps/c16a-flags.js';
import { C16A_MARK } from '../public/js/shared/maps/c16a-names.js';
import { VAL_POS16A as V } from '../public/js/shared/maps/c16a-rows.js';
import { objective16a } from '../public/js/shared/data/story-c16a.js';
import { C16B, C16B_LINE, C16B_MAP } from '../public/js/shared/maps/c16b-flags.js';
import { C16B_MARK } from '../public/js/shared/maps/c16b-names.js';
import { FOOT_POS16B as FB, RIVERS16B, HALL_POS16B } from '../public/js/shared/maps/c16b-rows.js';
import { C16C, C16C_LINE, C16C_MAP } from '../public/js/shared/maps/c16c-flags.js';
import { C16C_MARK, C16C_LAMPS } from '../public/js/shared/maps/c16c-names.js';
import { FOOT_POS16C as FC, LAMPS16C } from '../public/js/shared/maps/c16c-rows.js';
import { objective16b, objective16c } from '../public/js/shared/data/c16bc-objective.js';
import { C16D, C16D_LINE, C16D_MAP } from '../public/js/shared/maps/c16d-flags.js';
import { C16D_MARK } from '../public/js/shared/maps/c16d-names.js';
import { ROOT_POS16D as R, SWAMP16D as W, HEART_POS16D as H } from '../public/js/shared/maps/c16d-rows.js';
import { objective16d } from '../public/js/shared/data/c16d-objective.js';
import { inHand16, onTable16, SIDE16 } from '../public/js/shared/world/pass16.js';
import { pathTo, stride } from './qb-helpers.js';

const CH1 = [...C15D_ACT.flags, ...C15D_LINE, ...Object.values(C15D_MARK)], VIL = C15C_MAP.village, UP = C15C_ACT.upto;
const base = { upto: UP, setup: names, max: 9000 };
const useAt = async (h, b, map, at) => { const w = h.world; if (b.s.busy) await h.quiet(); w.placeSession(b.s, map, at.x + 0.5, at.y + 1.5, 'up', true); await h.steps(3); b.send({ t: 'interact', kind: 'tile', x: at.x, y: at.y }); await h.steps(2); await h.quiet(); };

// ───── 第1幕 ─────
const A = line(C16A_LINE), AM = C16A_MARK, { road: ROAD, valley: VAL, cave_2: CV2 } = C16A_MAP;
export const C16A_ACT = {
  ...base, id: 'c16a', flags: CH1, objective: objective16a,
  stages: [
    { name: '村の 朝', done: A(C16A.start), run: (h) => h.enter(VIL, { x: 28, y: 43 }, { x: 28, y: 41 }) },
    { name: '左の 風', done: (f) => f(AM.hot) || A(C16A.valley)(f), run: (h) => h.enter(ROAD, { x: 21, y: 62 }, { x: 21, y: 60 }) },
    { name: '右の 風', done: (f) => f(AM.cold) || A(C16A.valley)(f), run: (h) => h.enter(ROAD, { x: 19, y: 46 }, { x: 19, y: 44 }) },
    { name: '谷と 名前', done: A(C16A.name), run: (h) => h.enter(VAL, { x: 36, y: 53 }, { x: 36, y: 51 }) },
    { name: '湯を さがす', done: (f) => f(AM.dig) || A(C16A.bath)(f), run: async (h) => {
      await h.place(VAL, 36, 35); await h.steps(3);
      for (const k of ['cold', 'hot', 'warm']) { if (h.f(AM.dig)) return; const d = V.digs.find((q) => q.k === k), b = k === 'hot' ? h.bots.at(-1) : h.bot, x = Math.floor(d.x), y = Math.floor(d.y) + (k === 'warm' ? 1 : 0); if (b.s.busy) await h.quiet(); h.world.placeSession(b.s, VAL, x + 0.5, y + 0.5, 'up', true); await h.steps(2); b.send({ t: 'interact', kind: 'tile', x, y: y - 1 }); await h.steps(2); await h.quiet(); }
    } },
    { name: '湯かげん', done: A(C16A.bath), run: async (h) => {
      await h.place(VAL, 36, 36); await h.steps(3);
      const st = () => h.scene('c16a_yu')?.st, a = h.bot, b = h.bots.at(-1);
      await h.until(() => h.f(C16A.bath), async () => {
        const q = st(); if (!q || q.fin || (q.r >= 3 && q.b >= 3)) return;
        const red = q.r < 3, p = red ? a : b, w = red ? V.weirR : V.weirB; if (p.s.busy) return;
        h.world.placeSession(p.s, VAL, w.x + (red ? 3.5 : -0.5), w.y + 1.5, red ? 'left' : 'right', true); await h.steps(2);
        p.send({ t: 'interact', kind: 'tile', x: w.x + 1, y: w.y });
      }, 900);
    } },
    { name: 'ドコの 話', done: A(C16A.drum), run: (h) => h.talk(VAL, 'c16a_doko') },
    { name: 'ノボセ', done: A(C16A.cave), run: (h) => h.enter(CV2, { x: 17, y: 18 }, { x: 17, y: 16 }) },
    { name: '星の 落ちた 穴', done: A(C16A.act1), run: (h) => h.enter(VAL, { x: 36, y: 22 }, { x: 36, y: 20 }) },
  ],
};

// ───── 受け渡し（第2幕・第3幕）: 作った 物を 送る → 相棒を 待つ → もう1人が 受けとる ─────
const holder = (h, k) => h.bots.find((b) => inHand16(h.world, b.s)?.k === k);
const pass = (side, map, at, used, giver) => ({
  name: '渡し台', done: (f, h) => f(used) || !!holder(h, SIDE16[side].gets),
  run: async (h) => {
    const give = SIDE16[side].gives, w = h.world; let b = holder(h, give);
    if (!b) { await h.talk(map, giver).catch(() => {}); b = holder(h, give); } // 作る 人から もう一度
    await h.place(map, at.x, at.y + 2);
    if (b && inHand16(w, b.s)?.at === 'send') await useAt(h, b, map, at);
    await h.until(() => onTable16(w, side).length > 0, null, 1500);
    await useAt(h, h.bots.at(-1), map, at);
  },
});

// ───── 第2幕 火の 山 ─────
const B = line(C16B_LINE), CH2A = [...CH1, ...C16A_LINE, ...['hot', 'cold', 'dig', 'red', 'blue', 'won'].map((k) => AM[k])];
const passB = pass('fire', C16B_MAP.foot, FB.table, C16B.ice, 'c16b_lamper_w');
const cross = async (h) => {
  const w = h.world, M = C16B_MAP.river;
  if (h.s.map !== M || h.s.y > RIVERS16B[0].near.y + 3) await h.place(M, 21, 65);
  for (const [i, r] of RIVERS16B.entries()) for (let k = 0; k < 9; k++) {
    const left = h.bots.filter((q) => q.s.y >= r.y0 || q.s.map !== M); if (!left.length) break;
    for (const [n, q] of left.entries()) { if (q.s.busy) await h.quiet(); w.placeSession(q.s, M, Math.floor(r.near.x) + n * 0.6, Math.floor(r.near.y) + 0.5, 'up', true); } await h.steps(3);
    const b = left[0]; w.placeSession(b.s, M, r.a.x - 0.5, r.a.y + 0.5, 'right', true); b.send({ t: 'interact', kind: 'tile', x: r.a.x, y: r.a.y }); await h.steps(2); await h.quiet();
    const g = () => h.scene('c16b_river'); if (!g()) { await h.steps(5); continue; }
    const way = left.map(() => [r.near, ...r.cells.filter((_, j) => j % 2 === 0).map(([x, y]) => ({ x: x + 0.5, y: y + 0.5 })), r.far].map((q) => ({ ...q })));
    for (let t = 0; t < 900; t++) {
      const G = g(); if (!G) break;
      for (const [n, q] of left.entries()) { const nx = way[n][0]; if (q.s.busy || !nx || q.s.y < r.y0) continue; if (Math.hypot(nx.x - q.s.x, nx.y - q.s.y) > 3) { way[n] = []; continue; } if (Math.floor(nx.y) <= r.y1 && Math.floor(nx.y) >= r.y0 && !G.d.open(G).some(([x, y]) => x === Math.floor(nx.x) && y === Math.floor(nx.y))) continue; stride(w, q, way[n], 4.6); }
      await h.steps(); if (h.bots.some((q) => q.s.busy)) await h.quiet();
      if ((!G.st.r[i] || left.every((q) => q.s.y < r.y0)) && !G.st.ride.length) break;
    }
  }
};
export const C16B_ACT = {
  ...base, id: 'c16b', flags: CH2A, objective: objective16b,
  stages: [
    { name: '火の 山へ', done: B(C16B.start), run: (h) => h.enter(C16B_MAP.foot, { x: 27, y: 55 }, { x: 27, y: 53 }) },
    { name: '火を ともす 竜', done: B(C16B.lamp), run: (h) => h.enter(C16B_MAP.foot, { x: 27, y: 42 }, { x: 27, y: 40 }) },
    { name: '川を 見る', done: (f) => f(C16B_MARK.river) || B(C16B.ice)(f), run: (h) => h.enter(C16B_MAP.river, { x: 21, y: 65 }, { x: 21, y: 63 }) },
    passB,
    { name: '氷を 置く', done: B(C16B.ice), run: async (h) => { if (!holder(h, 'ice')) await passB.run(h); const r = RIVERS16B[0], b = holder(h, 'ice') || h.bot; await h.place(C16B_MAP.river, 23, 60); h.world.placeSession(b.s, C16B_MAP.river, r.a.x - 0.5, r.a.y + 0.5, 'right', true); await h.steps(3); b.send({ t: 'interact', kind: 'tile', x: r.a.x, y: r.a.y }); await h.steps(2); await h.quiet(); } },
    { name: '川を わたる', wet: true, done: B(C16B.cross), run: async (h) => { await cross(h); await h.enter(C16B_MAP.river, { x: 21, y: 9 }, { x: 21, y: 7 }); } },
    { name: 'ドロドン', done: B(C16B.act2), run: (h) => h.enter(C16B_MAP.hall, { x: 21, y: 35 }, { x: 21, y: 32 }) },
  ],
};

// ───── 第3幕 氷の 山 ─────
const C = line(C16C_LINE), FOOT = C16C_MAP.foot;
const passC = pass('ice', FOOT, FC.table, C16C.door, 'c16c_wool0'); // 持って いる 人が もどらない 時は、もう一度 受けとる
export const C16C_ACT = {
  ...base, id: 'c16c', flags: CH2A, objective: objective16c,
  stages: [
    { name: '氷の 山へ', done: C(C16C.start), run: (h) => h.enter(FOOT, { x: 4, y: 14 }, { x: 6, y: 14 }) },
    { name: '毛の 竜', done: C(C16C.wool), run: (h) => h.enter(FOOT, { x: 22, y: 14 }, { x: 24, y: 14 }) },
    passC,
    { name: '氷の 戸', done: C(C16C.door), run: async (h) => { if (!holder(h, 'ember')) await passC.run(h); await h.place(FOOT, FC.lamp0.x + 1, FC.lamp0.y + 2); await useAt(h, holder(h, 'ember') || h.bot, FOOT, FC.lamp0); } },
    ...LAMPS16C.map((q, n) => ({ name: `灯り ${n + 1}`, done: n < 4 ? (f) => f(C16C_LAMPS[n]) || C(C16C.slope)(f) : C(C16C.slope), run: async (h) => {
      const from = n ? LAMPS16C[n - 1] : FC.lamp0, w = h.world, b = h.bots.at(-1); await h.place(FOOT, from.x, from.y + 1, 'down'); await h.steps(3);
      if (h.f(C16C_LAMPS[n])) { await h.place(FOOT, q.x, q.y + 1); await h.steps(5); return; }
      const path = pathTo(w, b.s, q.x, q.y + 1) || [];
      for (let k = 0; k < 900 && path.length && !h.f(C16C_LAMPS[n]); k++) { if (b.s.busy) await h.quiet(); stride(w, b, path, 4.6); await h.steps(); }
      await h.steps(5);
    } })),
    { name: 'さけ目', done: C(C16C.cave), run: (h) => h.enter(C16C_MAP.cave, { x: 21, y: 34 }, { x: 24, y: 34 }) },
    { name: 'モフ大王', done: C(C16C.act3), run: (h) => h.enter(C16C_MAP.hall, { x: 22, y: 36 }, { x: 22, y: 33 }) },
  ],
};

// ───── 第4幕（wet … 遊びの 間だけ 通れる 水の 中。歩いて もどれるかは 見ない） ─────
const D = line(C16D_LINE), DM = C16D_MARK, { root: ROOT, forest: FOREST, heart: HEART, door: DOOR } = C16D_MAP;
export const C16D_ACT = {
  ...base, id: 'c16d', flags: [...CH2A, ...C16B_LINE, ...['sent', 'got', 'river', 'calm', 'root'].map((k) => C16B_MARK[k]), ...C16C_LINE, ...['sent', 'got', 'calm', 'root'].map((k) => C16C_MARK[k]), ...C16C_LAMPS], objective: objective16d,
  stages: [
    { name: '根の 道', done: D(C16D.start), run: async (h) => { if (h.s.map !== ROOT) await h.enter(C16B_MAP.hall, { x: HALL_POS16B.root.x, y: HALL_POS16B.root.y + 1 }, HALL_POS16B.root); await h.enter(ROOT, { x: R.redScene.x + 5, y: 4 }, { x: R.redScene.x + 5, y: R.redScene.y }); } },
    { name: '合わせ目', done: D(C16D.meet), run: (h) => h.enter(ROOT, { x: 18, y: 35 }, { x: 18, y: 37 }) },
    { name: '光る 森', done: D(C16D.forest), run: (h) => h.enter(FOREST, { x: 28, y: 6 }, { x: 28, y: 9 }) },
    { name: '沢に 着く', done: (f) => f(DM.swamp) || D(C16D.dark)(f), run: (h) => h.enter(FOREST, { x: 20, y: 30 }, { x: 21, y: 32 }) },
    { name: '暗い 沢', wet: true, done: D(C16D.dark), run: async (h) => {
      const b = h.bots.at(-1), w = h.world, way = [W.near, ...W.cells.map(([x, y]) => ({ x: x + 0.5, y: y + 0.5 })), W.far, { x: 23.5, y: 48.5 }];
      if (h.s.map !== FOREST || h.s.y < 48) await h.place(FOREST, 20, 34); await h.steps(3);
      let path = null;
      await h.until(() => h.f(C16D.dark), () => {
        const s = b.s; if (s.busy || !h.scene('c16d_dark')) return;
        if (!path || (path[0] && Math.hypot(path[0].x - s.x, path[0].y - s.y) > 2.5)) { const i = way.map((q, n) => [Math.hypot(q.x - s.x, q.y - s.y), n]).sort((p, q) => p[0] - q[0])[0][1]; path = way.slice(s.y > W.y1 + 1 ? way.length - 1 : i).map((q) => ({ ...q })); }
        if (path.length) stride(w, b, path, 3);
      }, 1500);
    } },
    { name: '山の 心ぞう', done: D(C16D.heart), run: (h) => h.enter(HEART, { x: 6, y: 28 }, { x: 9, y: 29 }) },
    { name: '太鼓 → 2つの 山の 名前', done: D(C16D.name), run: async (h) => {
      if (h.f(C16D.beat)) { if (h.s.map === VAL) await h.enter(VAL, { x: 36, y: 33 }, { x: 36, y: 30 }); else await h.enter(HEART, { x: 22, y: 34 }, { x: 22, y: 31 }); return; }
      for (const [i, b] of h.bots.entries()) { if (b.s.busy) await h.quiet(); h.world.placeSession(b.s, HEART, H.drums[i].x + 0.5, H.drums[i].y + 1.5, 'up', true); } await h.steps(3);
      await h.until(() => h.f(C16D.beat), (k) => { if (k % 3 === 0 && h.scene('c16d_beat')) for (const [i, b] of h.bots.entries()) if (!b.s.busy) b.send({ t: 'interact', kind: 'tile', x: H.drums[i].x, y: H.drums[i].y }); }, 3000);
    } },
    { name: '光の 下', done: D(C16D.act4), run: async (h) => { if (h.s.map !== DOOR) { await h.enter(HEART, { x: 21, y: 7 }, { x: 22, y: 5 }); await h.stepOn(22, 0); } await h.enter(DOOR, { x: 14, y: 26 }, { x: 15, y: 24 }); } },
  ],
};
export const ACTS16 = [C16A_ACT, C16B_ACT, C16C_ACT, C16D_ACT];
