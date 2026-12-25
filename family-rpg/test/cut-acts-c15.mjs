// 「すべての 段で 切る」（test/cut-lib.mjs）の 幕の 表: 第5部 第1章（c15a〜d）
//   done … セーブの 旗だけで「もう すんだ」が 分かる。run … どこから 来ても、その 段を 自分で 進める 手
import { C13_KINGDOMS } from '../public/js/shared/maps/c13-flags.js';
import { C13D_LINE, C13D_NEED, C13D_ACT0 } from '../public/js/shared/maps/c13d-flags.js';
import { C14A_LINE, C14A_GIFTS } from '../public/js/shared/maps/c14a-flags.js';
import { C15A, C15A_LINE, C15A_NEED } from '../public/js/shared/maps/c15a-flags.js';
import { C15A_MARK } from '../public/js/shared/maps/c15a-names.js';
import { C15B, C15B_LINE, C15B_MAP } from '../public/js/shared/maps/c15b-flags.js';
import { C15B_MARK } from '../public/js/shared/maps/c15b-names.js';
import { SEA_POS15B as P, BACK_POS15B as BP, ROCK_POS15B as RP, NEST_POS15B as NP } from '../public/js/shared/maps/c15b-rows.js';
import { HERD_BEAT } from '../public/js/shared/maps/c15b.js';
import { objective15b } from '../public/js/shared/data/story-c15b.js';
import { SEA_POS15A, BEACH_POS15A as BE, GRASS_POS15A as GR, CAVE_POS15A as CV } from '../public/js/shared/maps/c15a-rows.js';
import { C15A_MAP, C15A_CAVE_MAPS } from '../public/js/shared/maps/c15a-flags.js';
import { C15A_WORKS } from '../public/js/shared/maps/c15a-names.js';
import { objective15a } from '../public/js/shared/data/story-c15a.js';
import { C15C, C15C_LINE, C15C_MAP } from '../public/js/shared/maps/c15c-flags.js';
import { C15C_MARK } from '../public/js/shared/maps/c15c-names.js';
import { VIL_POS15C as V, JUN_POS15C as JU, FALL_POS15C as FA, COVE_POS15C as CO } from '../public/js/shared/maps/c15c-rows.js';
import { objective15c } from '../public/js/shared/data/story-c15c.js';
import { EATERS } from '../public/js/shared/world/qv-scenes-c15c.js';
import { SIGS, sigFlag } from '../public/js/shared/drum-talk.js';
import { C15D, C15D_LINE, C15D_MAP } from '../public/js/shared/maps/c15d-flags.js';
import { C15D_MARK } from '../public/js/shared/maps/c15d-names.js';
import { BONE_POS15D as BO, RUN_POS15D as RU } from '../public/js/shared/maps/c15d-rows.js';
import { SHADE15D, inShade15d } from '../public/js/shared/c15d-shade.js';
import { objective15d } from '../public/js/shared/data/story-c15d.js';
import { SKY_FLAG } from '../public/js/shared/data/sky.js';
import { MAPS, canStand } from '../public/js/shared/maps/index.js';
import { pathTo, stride, press } from './qb-helpers.js';

const at = (p) => ({ x: p.x + 0.5, y: p.y + 0.5 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const PART4 = [SKY_FLAG, 'c3_start', ...C13_KINGDOMS.map((k) => k.start), ...C13_KINGDOMS.map((k) => k.clear), ...C13D_NEED, ...C13D_LINE, ...C14A_LINE, ...C14A_GIFTS, C15A_NEED];
const MARK_A = ['chart', 'shadow', 'down', 'first', 'edge', 'door', 'lid'].map((k) => C15A_MARK[k]);
export const ACT1 = [...PART4, ...C15A_LINE, ...MARK_A, 'c15a_hl'];
export const names = (world) => { world.data.names ||= { beach: { n: 'ハナの浜', by: 'ハナ', t: 1, ch: 0 }, camp: { n: 'ただいま村', by: 'ハナ', t: 2, ch: 0 }, hill: { n: '風の丘', by: 'ハナ', t: 3, ch: 0 }, cave: { n: 'ぐるぐる洞窟', by: 'ハナ', t: 3, ch: 0 } }; world.data.buddy ||= { n: 'ノッシ', by: 'ハナ', t: 1, ch: 0 }; };
// 線の 旗か、それより 後の 旗が 立って いれば すんだ
export const line = (L) => (...ks) => (f) => ks.some(f) || L.slice(Math.min(...ks.map((k) => (L.indexOf(k) < 0 ? 99 : L.indexOf(k)))) + 1).some(f);
export const go = async (h, b, p, speed = 5.6) => { const q = pathTo(h.world, b.s, Math.floor(p.x), Math.floor(p.y)); if (!q) return false; for (let i = 0; i < 1500 && q.length; i++) { if (b.s.busy) { await h.quiet(); return false; } if (stride(h.world, b, q, speed)) break; await h.steps(); } return true; };
export const hit = async (h, b = h.bot) => { b.send({ t: 'interact', kind: 'tile', x: b.s.x, y: b.s.y }); await h.steps(); };

// ───── 第2幕 ─────
const { sea: SEA, back: BACK, rock: ROCK, nest: NEST } = C15B_MAP;
const B = line(C15B_LINE);
export const C15B_ACT = {
  id: 'c15b', upto: C13D_ACT0, flags: [...ACT1], setup: names, objective: objective15b, max: 9000,
  stages: [
    { name: '太鼓', done: B(C15B.start), run: async (h) => { await h.place(SEA, P.arrive.x, P.arrive.y); for (let x = P.arrive.x, y = P.arrive.y; (x !== P.drum.x + 1 || y !== P.drum.y) && !h.f(C15B.start);) { if (y !== P.drum.y) y += Math.sign(P.drum.y - y); else x += Math.sign(P.drum.x + 1 - x); await h.stepOn(x, y); } } },
    { name: '岩の 名前', done: B(C15B.view), run: (h) => h.enter(SEA, { x: P.looks[0].x, y: P.looks[0].y + 5 }, { x: P.looks[0].x, y: P.looks[0].y + 2 }) },
    { name: '子どもの 首長', done: (f) => f(C15B_MARK.near) || f(C15B_MARK.calm) || B(C15B.herd)(f), run: (h) => h.enter(SEA, { x: P.baby.x, y: P.baby.y + 14 }, { x: P.baby.x, y: P.baby.y + 12 }) },
    { name: '群れの 遊び', done: B(C15B.herd), run: async (h) => {
      await h.place(SEA, P.baby.x, P.baby.y + 10);
      await h.until(() => h.f(C15B.herd), async () => {
        const st = h.scene('c15b_herd')?.st, w = h.world;
        for (const [i, b] of h.bots.entries()) {
          if (b.s.busy) continue;
          if (st?.ph === 'near') { if (w.now() % HERD_BEAT >= 800 || st.look) { if (b.s.moving) b.send({ t: 'move', x: b.s.x, y: b.s.y, dir: b.s.dir, moving: false, seq: b.s.posSeq }); continue; } const p = pathTo(w, b.s, P.baby.x + i, P.baby.y + 2); if (p?.length) stride(w, b, p, 4); } else if (st?.ph === 'pull') { const p = dist(b.s, at(P.baby)) > 2.6 && pathTo(w, b.s, P.baby.x + i, P.baby.y + 2); if (p?.length) { stride(w, b, p, 5); continue; } const q = Math.floor(w.now() / HERD_BEAT); if (w.now() % HERD_BEAT > HERD_BEAT - 300 && b.beat !== q) { b.beat = q; b.s.dir = 'up'; b.send({ t: 'interact', kind: 'tile', x: b.s.x, y: b.s.y }); } }
        }
      }, 5000);
    } },
    { name: '首を 登る', done: (f) => f(C15B_MARK.climb) || B(C15B.back)(f), run: (h) => h.talk(SEA, 'c15b_mother') },
    { name: '背中の 1日 → 渡り鳥の 岩', done: (f) => (f(C15B.back) && f(C15B_MARK.land)) || B(C15B.mid)(f), run: async (h) => {
      const day = () => h.scene('c15b_day')?.st, eve = () => day()?.ph === 'eve', b = h.bots.at(-1);
      if (!h.f(C15B.back)) {
        await h.place(BACK, BP.nest.x, BP.nest.y + 2);
        await h.until(day, null, 60);
        if (eve() && !day().did.has('chick')) { // 虫を ひなに（2人の 時は もう1人が 持つ）
          for (let i = 0; i < 12 && day() && !day().hold.has(b.s.id); i++) { const q = day().bugs.find((e) => e.on); if (!q) break; await go(h, b, q); await hit(h, b); }
          await go(h, b, { x: BP.nest.x, y: BP.nest.y + 1 }); await hit(h, b); await h.steps(3);
        }
        if (eve() && !day().did.has('chizu')) { await h.talk(BACK, 'c15b_chizu_b'); await h.steps(5); }
        if (eve()) { await h.place(BACK, BP.pond.x, BP.pond.y - 3); for (let i = 0; i < 400 && eve() && !day().did.has('fish'); i++) { const l = day().line.get(h.s.id); if (!l || l.bite) await hit(h); else await h.steps(); } }
        await h.until(() => !eve(), null, 200);
        await h.place(BACK, BP.bed.x, BP.bed.y + 1); await h.steps(4);
        for (let i = 0; i < 40 && day()?.ph !== 'eve' && !h.f(C15B.back); i++) { await hit(h); await h.quiet(); await h.steps(4); }
      }
      if (h.f(C15B.back) && !h.f(C15B_MARK.land) && h.s.map === ROCK) await h.stepOn(Math.floor(h.s.x), Math.floor(h.s.y) - 1); // 岩に 着いた 場面の つづき
      if (h.f(C15B.back) && !h.f(C15B_MARK.land)) { await h.talk(SEA, 'c15b_mother'); if (h.s.map === BACK) await h.touch(BACK, BP.bed); }
    } },
    { name: '風切り', done: B(C15B.mid), run: (h) => h.enter(ROCK, { x: RP.boss.x, y: RP.scene.y + 2 }, { x: RP.boss.x, y: RP.scene.y }) },
    { name: 'ドスン', done: B(C15B.boss), run: (h) => h.enter(NEST, { x: NP.boss.x, y: NP.scene.y + 2 }, { x: NP.boss.x, y: NP.scene.y }) },
    { name: '煙', done: B(C15B.act2), run: (h) => h.enter(NEST, { x: NP.smoke.x + 3, y: NP.smoke.y + 2 }, { x: NP.smoke.x + 3, y: NP.smoke.y }) },
  ],
};

// ───── 第1幕 ─────
const A = line(C15A_LINE), M = C15A_MARK, { sea: FAR, beach: BEACH, grass: GRASS } = C15A_MAP;
export const C15A_ACT = {
  id: 'c15a', upto: C13D_ACT0, flags: PART4, objective: objective15a, picks: [['一つ目は', 0], ['二つ目は', 1], ['三つ目は', 0]],
  stages: [
    { name: 'まつりの 村', done: A(C15A.start), run: (h) => h.enter('c14a_town', { x: 14, y: 4 }, { x: 14, y: 5 }) },
    { name: '船と 海図の はし', done: (f) => f(M.chart) || A(C15A.land)(f), run: async (h) => { await h.talk('sea', 'c12a_ship_sea'); await h.enter(FAR, { x: 15, y: 20 }, { x: 16, y: 20 }); } },
    { name: '島ほどの かげ', done: (f) => f(M.shadow) || A(C15A.land)(f), run: (h) => h.enter(FAR, { x: SEA_POS15A.shadow.x - 1, y: 20 }, { x: SEA_POS15A.shadow.x, y: 20 }) },
    { name: '上陸と 名前', done: A(C15A.land), run: async (h) => { if (h.s.map !== BEACH) await h.enter(FAR, { x: 52, y: 20 }, { x: 53, y: 20 }); await h.enter(BEACH, { x: 20, y: 33 }, { x: 21, y: 33 }); } },
    { name: '火の 用意', done: (f) => C15A_WORKS.every(f) || A(C15A.camp)(f), run: async (h) => { if (!h.f(C15A_WORKS[4])) await h.touch(BEACH, { x: BE.tent.x, y: BE.tent.y + 1 }); for (const i of [1, 2, 3]) if (!h.f(C15A_WORKS[i - 1])) await h.talk(BEACH, `c15a_wood${i}`); if (!h.f(C15A_WORKS[3])) await h.talk(BEACH, 'c15a_water'); } },
    { name: '火と 野営地の 名前', done: A(C15A.camp), run: (h) => h.touch(BEACH, BE.fire) },
    { name: '卵が かえる', done: A(C15A.hatch), run: (h) => h.touch(BEACH, BE.fire) },
    { name: '草の 海へ', done: (f) => f(M.first) || A(C15A.grass)(f), run: (h) => h.enter(GRASS, { x: 39, y: 55 }, { x: 39, y: 54 }) },
    { name: '首長の 群れ', done: (f) => f(M.edge) || A(C15A.grass)(f), run: (h) => h.enter(GRASS, { x: 39, y: 37 }, { x: 39, y: 36 }) },
    { name: 'くぐり抜ける', done: A(C15A.grass), run: (h) => h.enter(GRASS, { x: 39, y: 26 }, { x: 39, y: 25 }) },
    { name: '丘の 名前', done: (f) => f('c15a_hl'), run: (h) => h.enter(GRASS, { x: 40, y: 14 }, { x: 40, y: 12 }) },
    { name: '巻き貝の 名前', done: (f) => f(M.door) || A(C15A.mid)(f), run: async (h) => { await h.place(BEACH, 42, 67); for (let x = 41; x >= 36 && !h.f(M.door); x--) await h.stepOn(x, 67); } },
    { name: 'たき火の あと・小さな 太鼓', done: (f) => f(M.ash) && f(M.tap), run: async (h) => { await h.touch(C15A_CAVE_MAPS[1], CV[1].ash); await h.touch(C15A_CAVE_MAPS[1], CV[1].drum); } },
    { name: '大ガニ', done: A(C15A.mid), run: async (h) => { await h.place(C15A_CAVE_MAPS[1], CV[1].before.x, CV[1].before.y); const p = pathTo(h.world, h.s, CV[1].boss.x - 2, CV[1].boss.y + 1) || []; for (const q of p) if (!h.f(C15A.mid)) await h.stepOn(Math.floor(q.x), Math.floor(q.y)); } },
    { name: '貝の ふた', done: (f) => f(M.lid) || A(C15A.boss)(f), run: (h) => h.touch(C15A_CAVE_MAPS[2], CV[2].drum) },
    { name: 'ヤドロック', done: A(C15A.act1), run: async (h) => { await h.place(C15A_CAVE_MAPS[2], 17, 17); for (let y = 16; y >= 13 && !h.f(C15A.act1); y--) await h.stepOn(17, y); } },
  ],
};

// ───── 第3幕 ─────
const C = line(C15C_LINE), VIL = C15C_MAP.village, CM = C15C_MARK;
const card = async (h, n) => { // 合図 n: 絵の 札で
  for (let k = 0; k < 40 && !h.f(sigFlag(n)); k++) {
    const g = h.scene('c15c_words'); if (!g) { await h.steps(5); continue; }
    const q = g.st.s[n], o = q.cards.find((e) => e.k === n) || q.cards[0];
    if (q.ready) { const T = n === 3 ? V.hide.at(-1) : V.sig[n], a = Math.atan2(T.y + 0.5 - o.y, T.x + 0.5 - o.x); h.world.placeSession(h.s, VIL, o.x + Math.cos(a) * 0.7, o.y + Math.sin(a) * 0.7, 'up', true); await hit(h); } // 先生の 方から（遠い 札は 真上だと とどかない）
    await h.steps(12); await h.quiet();
  }
};
const sig = (n, run) => ({ name: `合図 ${n}`, done: (f) => f(sigFlag(n)) || C(C15C.words)(f), run: async (h) => { await run(h); await card(h, n); } });
export const C15C_ACT = {
  id: 'c15c', upto: C13D_ACT0, flags: [...ACT1, ...C15B_LINE, ...Object.values(C15B_MARK)], setup: names, objective: objective15c, max: 9000,
  stages: [
    { name: '村に 着く', done: C(C15C.start), run: (h) => h.enter(VIL, { x: 24, y: 53 }, { x: 24, y: 52 }) },
    sig(1, (h) => h.place(VIL, V.sig[1].x + 1, V.sig[1].y + 1)),
    sig(2, async (h) => { // 木の 実: もう1人が いれば もう1人が 拾う
      const b = h.bots.at(-1), T = { x: 36, y: 41 };
      await h.place(VIL, 35, 40); await h.steps(3);
      const q = () => h.scene('c15c_words')?.st.s[2];
      for (let k = 0; k < 12 && q() && !q().ready; k++) {
        if (!h.scene('c15c_words').st.hold.has(b.s.id)) { const f = q().fruit.filter(Boolean)[0]; if (!f) break; await go(h, b, f); await hit(h, b); }
        await go(h, b, T); await hit(h, b);
      }
    }),
    sig(3, async (h) => { for (const p of V.hide) { await h.place(VIL, p.x, p.y + 1); await h.steps(60); } }),
    sig(4, async (h) => { await h.place(VIL, 24, 17, 'right'); await h.steps(40); await h.place(VIL, 31, 17, 'right'); await h.steps(5); }),
    { name: '合図 5・みんなを 呼ぶ', done: (f) => (f(sigFlag(5)) && f(C15C.words) && f(CM.call)) || C(C15C.feast)(f), run: async (h) => { await h.place(VIL, V.sig[5].x + 1, V.sig[5].y + 1); await card(h, 5); await h.steps(5); if (!h.f(CM.call)) await h.touch(VIL, V.drum).catch(() => {}); } },
    { name: '食べっこ', done: C(C15C.feast), run: async (h) => {
      await h.place(VIL, V.drum.x + 1, V.drum.y + 3); await h.steps(4);
      for (let r = 0; r < 4 && !h.f(C15C.feast); r++) for (const [i, e] of EATERS.entries()) {
        const st = () => h.scene('c15c_feast')?.st; if (!st() || st().eat[i].ate || h.f(C15C.feast)) continue;
        const b = h.bots[i % h.bots.length]; h.world.placeSession(b.s, VIL, e.x + 0.5, e.y + 1.7, 'up', true);
        if (!st().hold.get(b.s.id)) { h.world.placeSession(b.s, VIL, V.drum.x + 1.5, V.drum.y + 2.9, 'up', true); await hit(h, b); h.world.placeSession(b.s, VIL, e.x + 0.5, e.y + 1.7, 'up', true); }
        await hit(h, b); await h.steps(36);
      }
      await h.until(() => h.f(C15C.feast), null, 200);
    } },
    { name: '密林', done: (f) => f(CM.wild) || C(C15C.jungle)(f), run: async (h) => { await h.place(C15C_MAP.jungle, 3, 50); await h.stepOn(4, 50); await h.stepOn(5, 50); } },
    ...[0, 1, 2].map((i) => ({ name: `手がかり ${i + 1}`, done: (f) => f(CM[`clue${i + 1}`]), run: async (h) => { const p = JU.clues[i], m = MAPS[C15C_MAP.jungle], l = []; for (let y = p.y - 1; y < p.y + 3; y++) for (let x = p.x - 2; x < p.x + 3; x++) if (canStand(m, x + 0.5, y + 0.5, h.f)) l.push([x, y]); await h.place(C15C_MAP.jungle, ...l[0]); await h.stepOn(...l[1]); } })),
    { name: '滝の 名前', done: (f) => f(CM.fall) || C(C15C.jungle)(f), run: (h) => h.enter(C15C_MAP.fall, { x: 21, y: 46 }, { x: 21, y: 44 }) },
    { name: '入江を のぞく', done: C(C15C.jungle), run: (h) => h.enter(C15C_MAP.fall, { x: 73, y: 10 }, { x: 74, y: 10 }) },
    { name: 'おりを 5つ', done: C(C15C.sneak), run: async (h) => {
      const W = C15C_MAP.cove, st = () => h.scene('c15c_sneak')?.st;
      await h.place(W, CO.arrive.x, CO.arrive.y); await h.steps(3);
      for (let k = 0; k < 60 && !h.f(C15C.sneak); k++) {
        const j = CO.cages.findIndex((_, i) => !h.f(CM[`cage${i + 1}`])), b = h.bots[k % h.bots.length], home = () => h.world.placeSession(b.s, W, CO.arrive.x + 0.5, CO.arrive.y + 0.5, 'right', true);
        if (!st()) { await h.steps(5); continue; }
        if (j >= 0) { h.world.placeSession(b.s, W, CO.cages[j].x + 0.5, CO.cages[j].y + 2.5, 'up', true); for (let i = 0; i < 6; i++) await hit(h, b); }
        home(); await h.steps(4);
        if (j < 0) await h.steps(40);
        await h.quiet();
      }
    } },
    { name: 'からくりおり', done: C(C15C.mid), run: (h) => h.enter(C15C_MAP.cove, { x: 38, y: 27 }, { x: 40, y: 27 }) },
    { name: '船長', done: C(C15C.boss), run: (h) => h.enter(C15C_MAP.cove, { x: 45, y: 31 }, { x: 45, y: 32 }) },
    { name: '太鼓の 夜', done: C(C15C.act3), run: (h) => h.enter(VIL, { x: 25, y: 47 }, { x: 25, y: 46 }) },
  ],
};

// ───── 第4幕 ─────
const D = line(C15D_LINE), DM = C15D_MARK, { bone: BONE, deep: DEEP, run: RUN } = C15D_MAP;
export const C15D_ACT = {
  id: 'c15d', upto: C13D_ACT0, flags: [...C15C_ACT.flags, ...C15C_LINE, ...SIGS.map((q) => sigFlag(q.n)), ...['wild', 'clue1', 'clue2', 'clue3', 'fall', 'call', 'cage1', 'cage2', 'cage3', 'cage4', 'cage5'].map((k) => CM[k])], setup: names, objective: objective15d, max: 12000,
  stages: [
    { name: '村の 朝', done: D(C15D.start), run: (h) => h.enter(VIL, { x: 25, y: 42 }, { x: 27, y: 41 }) },
    { name: '骨の 門', done: (f) => f(DM.gate), run: (h) => h.enter(BONE, { x: 20, y: 61 }, { x: 20, y: 59 }) },
    { name: '足音', done: (f) => f(DM.road) || D(C15D.hide)(f), run: (h) => h.enter(BONE, { x: 20, y: 32 }, { x: 20, y: 30 }) },
    { name: '足音の 道', done: D(C15D.hide), run: async (h) => {
      await h.place(BONE, BO.roadIn.x, BO.roadIn.y); await h.steps(3);
      const path = [];
      await h.until(() => h.f(C15D.hide), () => {
        const st = h.scene('c15d_hide')?.st; if (!st) return;
        for (const [i, b] of h.bots.entries()) {
          const s = b.s; if (s.busy) continue; let to = BO.goal;
          if (st.ph !== 'rest') { if (inShade15d(s)) { path[i] = null; continue; } const q = SHADE15D.slice().sort((p, r) => Math.abs(p.x - s.x) - Math.abs(r.x - s.x))[0]; to = { x: Math.floor(q.x), y: Math.floor(q.y) }; }
          const key = `${to.x},${to.y}`; if (path[i]?.key !== key || dist(path[i].at, s) > 2) path[i] = { key, p: pathTo(h.world, s, to.x, to.y) || [] };
          path[i].at = { x: s.x, y: s.y }; stride(h.world, b, path[i].p, 5.6);
        }
      }, 8000);
    } },
    { name: '巣', done: D(C15D.nest), run: (h) => h.enter(DEEP, { x: 23, y: 36 }, { x: 23, y: 34 }) },
    { name: '船団と 卵', done: D(C15D.egg), run: (h) => h.enter(BONE, { x: 88, y: 31 }, { x: 88, y: 34 }) },
    { name: 'カゲバシリ', done: (f) => f(DM.pack) || D(C15D.king)(f), run: (h) => h.enter(BONE, { x: 110, y: 13 }, { x: 110, y: 10 }) },
    { name: '王', done: D(C15D.king), run: (h) => h.enter(DEEP, { x: 23, y: 36 }, { x: 23, y: 34 }) },
    { name: '朝', done: (f) => f(DM.up) || D(C15D.ride)(f), run: (h) => h.enter(DEEP, { x: 23, y: 35 }, { x: 23, y: 37 }) },
    { name: '背中で 走る → 章の 終わり', done: D(C15D.clear), run: async (h) => {
      if (h.s.map !== RUN) await h.place(RUN, RU.arrive.x, RU.arrive.y);
      if (h.f(DM.goal)) { await h.stepOn(Math.floor(h.s.x) + 1, Math.floor(h.s.y)); return; }
      const path = [];
      await h.until(() => h.f(C15D.clear), () => { for (const [i, b] of h.bots.entries()) { const s = b.s; if (s.busy || s.map !== RUN || !h.scene('c15d_ride')) continue; if (!path[i] || dist(path[i][0] || s, s) > 3) path[i] = pathTo(h.world, s, RU.goal + 1, RU.hill.y) || []; stride(h.world, b, path[i], 7.45); } }, 6000);
    } },
  ],
};
export const ACTS15 = [C15A_ACT, C15B_ACT, C15C_ACT, C15D_ACT];
void at; void press; void MAPS; void GR; void FA;
