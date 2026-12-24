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
import { MAPS } from '../public/js/shared/maps/index.js';
import { pathTo, stride, press } from './qb-helpers.js';

const at = (p) => ({ x: p.x + 0.5, y: p.y + 0.5 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const PART4 = [...C13_KINGDOMS.map((k) => k.start), ...C13_KINGDOMS.map((k) => k.clear), ...C13D_NEED, ...C13D_LINE, ...C14A_LINE, ...C14A_GIFTS, C15A_NEED];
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
      if (h.f(C15B.back) && !h.f(C15B_MARK.land)) { await h.talk(SEA, 'c15b_mother'); if (h.s.map === BACK) await h.touch(BACK, BP.bed); }
    } },
    { name: '風切り', done: B(C15B.mid), run: (h) => h.enter(ROCK, { x: RP.boss.x, y: RP.scene.y + 2 }, { x: RP.boss.x, y: RP.scene.y }) },
    { name: 'ドスン', done: B(C15B.boss), run: (h) => h.enter(NEST, { x: NP.boss.x, y: NP.scene.y + 2 }, { x: NP.boss.x, y: NP.scene.y }) },
    { name: '煙', done: B(C15B.act2), run: (h) => h.enter(NEST, { x: NP.smoke.x + 3, y: NP.smoke.y + 2 }, { x: NP.smoke.x + 3, y: NP.smoke.y }) },
  ],
};
export const ACTS15 = [C15B_ACT];
void at; void dist; void press; void MAPS; void C15A;
