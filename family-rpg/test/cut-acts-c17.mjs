// 「すべての 段で 切る」（test/cut-lib.mjs）の 幕の 表: 第5部 第3章（c17a〜c）。幕が 閉じて いる 間は node --import ./test/c17c-open-hook.mjs test/cut-every.mjs c17a …
import { line, names } from './cut-acts-c15.mjs';
import { C16D_ACT } from './cut-acts-c16.mjs';
import { C17D, C17D_LINE, C17D_MAP } from '../public/js/shared/maps/c17d-flags.js';
import { MORN17D } from '../public/js/shared/maps/c17d-names.js';
import { objective17d } from '../public/js/shared/data/c17d-objective.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { C16D_LINE, C16D_MAP } from '../public/js/shared/maps/c16d-flags.js';
import { C16D_MARK } from '../public/js/shared/maps/c16d-names.js';
import { DOOR_POS16D as O } from '../public/js/shared/maps/c16d-rows.js';
import { C17A, C17A_LINE, C17A_MAP } from '../public/js/shared/maps/c17a-flags.js';
import { C17A_MARK } from '../public/js/shared/maps/c17a-names.js';
import { IRON_POS17A as P, ROOM_POS17A as R } from '../public/js/shared/maps/c17a-rows.js';
import { C17B, C17B_LINE, C17B_MAP } from '../public/js/shared/maps/c17b-flags.js';
import { C17B_MARK, GUESS17B } from '../public/js/shared/maps/c17b-names.js';
import { HALL_POS17B as H, YARD_POS17B as Y, cradle17 } from '../public/js/shared/maps/c17b-rows.js';
import { C17C, C17C_CALLS, C17C_MAP, C17C_LINE } from '../public/js/shared/maps/c17c-flags.js';
import { CALL17, TRIP17, SHORE17, left17 } from '../public/js/shared/maps/c17c-names.js';
import { BACK_POS17C as K } from '../public/js/shared/maps/c17c-rows.js';
import { objective17a } from '../public/js/shared/data/c17a-objective.js';
import { objective17b } from '../public/js/shared/data/c17b-objective.js';
import { objective17c } from '../public/js/shared/data/c17c-objective.js';
import { pathTo, stride } from './qb-helpers.js';

const CH2 = [...C16D_ACT.flags, ...C16D_LINE, ...Object.values(C16D_MARK)];
const { iron: IRON, room: ROOM } = C17A_MAP, { cradle: HALL, garden: YARD } = C17B_MAP, BACK = C17C_MAP.back;
const n = (t) => ({ n: t, by: 'ハナ', t: 1, ch: 0 });
const base = { upto: C16D_ACT.upto, max: 12000, setup: (w, c, i) => { names(w, c, i); w.data.names = { ...w.data.names, keeper: n('もこけ'), river: n('さらさら川'), hill1: n('朝日の丘'), valley: n('ゆげの谷'), valley1: n('ゆげの谷'), fire: n('ぽかぽか山'), ice: n('ひんやり山') }; } };
const open = (h, map, x, y) => { const m = MAPS[map], has = h.world.hasFlagFn(h.s); for (let r = 0; r < 9; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (!isBlocked(m, x + dx, y + dy, has)) return { x: x + dx, y: y + dy }; return { x, y }; };
const near = (h, map, p) => { const has = h.world.hasFlagFn(h.s), l = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([a, b]) => ({ x: p.x + a, y: p.y + b })); return l.find((q) => !isBlocked(MAPS[map], q.x, q.y, has)) || l[0]; };
const zone = async (h, map, z) => { const p = open(h, map, z.x + (z.w >> 1), z.y + (z.h >> 1)); await h.enter(map, near(h, map, p), p); };

// ───── 第1幕 ─────
const A = line(C17A_LINE), DOOR = C16D_MAP.door;
const setA = { ...base, setup: (w, c, i) => { base.setup(w, c, i); delete w.data.names.keeper; } };
export const C17A_ACT = {
  ...setA, id: 'c17a', flags: CH2, objective: objective17a, picks: [['とびらを', 2]],
  stages: [
    { name: 'とびら', done: A(C17A.start), run: (h) => h.enter(DOOR, { x: O.door.x, y: O.door.y + 4 }, { x: O.door.x, y: O.door.y + 2 }) },
    { name: '森が 鳴る', done: A(C17A.forest), run: (h) => h.enter(IRON, P.arrive, { x: 31, y: 77 }) },
    { name: 'ロボット', done: A(C17A.robot), run: (h) => h.enter(IRON, { x: 31, y: 67 }, { x: 31, y: 65 }) },
    { name: '卵番と 名前', done: A(C17A.round), run: (h) => h.enter(IRON, { x: 31, y: 53 }, { x: 31, y: 51 }) },
    { name: '毛布くばり', done: A(C17A.blanket), run: async (h) => {
      await h.place(IRON, P.plaza.x, P.plaza.y); await h.steps(3);
      await h.until(() => h.f(C17A.blanket), (k) => {
        const st = h.scene('c17a_blanket')?.st, b = h.bots[k % h.bots.length]; if (!st || k % 10 > 1 || b.s.busy) return;
        const r = st.r.find((q) => !q.on); if (!r) return;
        if (!st.have) return; if (st.have.get(b.s.id) === 0) st.have.set(b.s.id, 3); // 山へ とりに 行くのは はぶく
        const p = near(h, IRON, { x: Math.floor(r.x), y: Math.floor(r.y) }); h.world.placeSession(b.s, IRON, p.x + 0.5, p.y + 0.5, 'up', true); b.send({ t: 'interact', kind: 'tile', x: Math.floor(r.x), y: Math.floor(r.y) });
      }, 3000);
    } },
    { name: 'ピカピカン', done: A(C17A.pika), run: (h) => h.enter(IRON, { x: 50, y: 22 }, { x: 50, y: 20 }) },
    { name: '卵番の 部屋', done: (f) => f(C17A_MARK.told) || A(C17A.act1)(f), run: (h) => h.enter(ROOM, R.arrive, { x: 13, y: 16 }) },
    { name: '毛布を かける', done: A(C17A.act1), run: async (h) => { await h.place(ROOM, 11, 12); await h.steps(5); const b = h.bots.at(-1); if (!b.s.busy) b.send({ t: 'interact', kind: 'tile', x: 11, y: 10 }); await h.until(() => h.f(C17A.act1), null, 1500); } },
  ],
};

// ───── 第2幕 ─────
const B = line(C17B_LINE), CH3A = [...CH2, ...C17A_LINE, ...Object.values(C17A_MARK).filter((f) => typeof f === 'string')];
const goRun = async (h, to, scene, end, speed = 6) => {
  const path = new Map();
  await h.until(() => h.f(end), () => { for (const b of h.bots) { if (b.s.busy || !h.scene(scene)) continue; let q = path.get(b); if (!q || (q.l.length && Math.hypot(b.s.x - q.x, b.s.y - q.y) > 2.5)) q = { l: pathTo(h.world, b.s, to(h, b).x, to(h, b).y) || [] }; if (q.l.length) stride(h.world, b, q.l, speed); path.set(b, { l: q.l, x: b.s.x, y: b.s.y }); } }, 3000);
};
export const C17B_ACT = {
  ...base, id: 'c17b', flags: CH3A, objective: objective17b,
  stages: [
    { name: '朝の 部屋', done: B(C17B.start), run: (h) => h.enter(ROOM, { x: 13, y: 8 }, { x: R.back.x, y: R.back.y + 1 }) },
    { name: 'ゆりかごの 間', done: B(C17B.found), run: (h) => h.enter(HALL, H.arrive, { x: H.scene.x + 30, y: H.scene.y }) },
    { name: 'ご先祖当て', done: B(C17B.guess), run: async (h) => {
      await h.place(HALL, 32, 92); await h.steps(3);
      for (const q of GUESS17B) if (!h.f(q.mark)) { const p = cradle17(q.n), b = h.bots.at(-1), t = near(h, HALL, p); if (b.s.busy) await h.quiet(); h.want = q.show.indexOf(q.ans); h.world.placeSession(b.s, HALL, t.x + 0.5, t.y + 0.5, 'up', true); await h.steps(2); b.send({ t: 'interact', kind: 'tile', x: p.x, y: p.y }); await h.steps(2); await h.quiet(); h.want = 0; }
      await h.until(() => h.f(C17B.guess), null, 1500);
    } },
    { name: '1024番', done: B(C17B.last), run: (h) => h.enter(HALL, { x: H.stand1.x, y: 21 }, { x: H.stand1.x, y: H.lastScene.y }) },
    { name: '船の 庭', done: B(C17B.yard), run: (h) => h.enter(YARD, { x: 24, y: 41 }, { x: 24, y: Y.scene.y }) },
    { name: '庭の 月', done: B(C17B.wake), run: async (h) => { if (h.f(C17B.voice)) return h.enter(YARD, { x: 24, y: 41 }, { x: 24, y: Y.scene.y }); await h.touch(YARD, Y.moons[0]); } },
    { name: '走りぬける', done: (f) => f(C17B_MARK.out) || B(C17B.act2)(f), run: async (h) => { if (h.s.map !== HALL) await h.place(HALL, H.run[0].x, H.run[0].y + 5); await h.steps(3); await goRun(h, () => H.goal, 'c17b_run', C17B_MARK.out); } },
    { name: '白い 空', done: B(C17B.act2), run: async (h) => { if (h.s.map !== HALL && h.s.map !== IRON) await h.place(HALL, 32, 40); if (h.s.map === IRON) await h.enter(IRON, { x: 31, y: 44 }, { x: 31, y: 42 }); await h.until(() => h.f(C17B.act2), null, 1500); } },
  ],
};

// ───── 第3幕（呼ぶ 所は、どこから でも よい。のこり 2つで チズに まかせるか えらぶ） ─────
const CH3B = [...CH3A, ...C17B_LINE, ...Object.values(C17B_MARK).filter((f) => typeof f === 'string'), ...GUESS17B.map((q) => q.mark)];
const REST = [C17C.rest, C17C.ship, C17C.song, C17C.claw, C17C.float, C17C.act3], C = line(REST);
export const C17C_ACT = {
  ...base, id: 'c17c', flags: [...new Set(CH3B)], objective: objective17c,
  picks: [['どこへ行こう', (l) => l[2].length - 1], ['海岸へ、行こう', 1], ['乗れ」の形', 0], ['船長を', 1], ['残りは', 0]],
  stages: [
    { name: '野営地', done: (f) => f(C17C.start), run: (h) => zone(h, CALL17.camp.map, CALL17.camp.zone) },
    ...TRIP17.map((k) => ({ name: `呼ぶ ${k}`, done: (f) => f(C17C_CALLS[k]) || C(C17C.rest)(f), run: async (h) => { if (left17(h.f).length <= 2) { await h.steps(3); const p = open(h, h.s.map, Math.floor(h.s.x), Math.floor(h.s.y)), q = near(h, h.s.map, p); await h.stepOn(q.x, q.y); } if (!h.f(C17C_CALLS[k])) await zone(h, CALL17[k].map, CALL17[k].zone); } })),
    { name: 'のこり', done: C(C17C.rest), run: async (h) => { const q = near(h, h.s.map, { x: Math.floor(h.s.x), y: Math.floor(h.s.y) }); await h.stepOn(q.x, q.y); } },
    { name: '海岸', done: C(C17C.float), run: (h) => zone(h, SHORE17.map, SHORE17.zone) },
    { name: '友達の 背中', done: C(C17C.act3), run: async (h) => { if (h.s.map !== BACK) await h.talk(SHORE17.map, 'c17c_neck', 0); await h.steps(5); await goRun(h, (_, b) => { const q = K.hops.find((e) => b.s.y >= e.y); return q ? open(h, BACK, 15, q.y + 1) : { x: K.stand.x, y: K.top.y + K.top.h - 1 }; }, 'c17c_road', C17C.act3); } },
  ],
};
// のこり 2つも 自分たちで よぶ
export const C17C_OWN = { ...C17C_ACT, id: 'c17c_own', picks: C17C_ACT.picks.map(([t, v]) => (t === '残りは' ? [t, 1] : [t, v])) };
// ───── 第4幕（甲板から 野営地の 朝まで、1つの 入口で つづく。切れた 所に よって 甲板か 野営地へ） ─────
const D4 = line(C17D_LINE);
const on17d = async (h) => {
  if (h.f(C17D.land) && h.s.map !== C17D_MAP.deck) return h.enter(MORN17D.map, { x: 41, y: MORN17D.zone.y + MORN17D.zone.h }, { x: 41, y: MORN17D.zone.y + MORN17D.zone.h - 1 });
  if (h.s.map !== C17D_MAP.deck) { await h.talk(SHORE17.map, 'c17d_neck', 0); await h.quiet(); if (D4(C17D.morning)(h.f)) return null; }
  await h.enter(C17D_MAP.deck, { x: 14, y: 26 }, { x: 14, y: 25 }); return h.until(() => h.f(C17D.morning), null, 2500);
};
export const C17D_ACT = {
  ...base, id: 'c17d', flags: [...new Set([...CH3B, ...C17C_LINE])], objective: objective17d, picks: [['乗れ」の形', 0], ['下りる？', 1]],
  stages: [{ name: '首長の 頭から', done: D4(C17D.start), run: on17d }, { name: '名前の 夜', done: D4(C17D.morning), run: on17d }],
};
export const ACTS17 = [C17A_ACT, C17B_ACT, C17C_ACT, C17C_OWN, ...(MAPS[C17D_MAP.deck] ? [C17D_ACT] : [])]; // 第4幕は test/c17d-open-hook.mjs で 開けた 時だけ
