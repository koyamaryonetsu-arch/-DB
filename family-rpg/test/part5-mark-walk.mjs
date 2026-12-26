// 赤い しるしだけを 追って 歩く（第5部 第1〜3章の 全部の 段 × 全部の 出入り口）: 同じ 2つの 地図を 行ったり 来たり しないか
//   しるしが 出入り口なら そこを 通り、着いた 所から また しるしを 追う。とちゅうで 場面の 線（いま 出る わく）を ふめば よい（物語が 進む）
//   見つかった 物は { stage, obj, loop: [地図…] }。part5-mark-walk.test.js から
import { MAPS, condOk } from '../public/js/shared/maps/index.js';
import { questMarks } from '../public/js/shared/data/quest-targets.js';
import { objectiveSeen } from '../public/js/shared/data/c16bc-objective.js';
import { objectiveFromFlags } from '../public/js/shared/data/progress.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';
import { CH15A_PROGRESS } from '../public/js/shared/data/story-c15a.js';
import { CH15B_PROGRESS } from '../public/js/shared/data/story-c15b.js';
import { CH15C_PROGRESS } from '../public/js/shared/data/story-c15c.js';
import { CH15D_PROGRESS } from '../public/js/shared/data/story-c15d.js';
import { C15A_WORK, C15A_WOODS } from '../public/js/shared/maps/c15a-names.js';
import { C15A } from '../public/js/shared/maps/c15a-flags.js';
import { pathTo } from './c9a-play.js';

const F = {}, N = {};
for (const k of ['c16a', 'c16b', 'c16c', 'c16d', 'c17a', 'c17b', 'c17c', 'c17d']) { F[k] = await import(`../public/js/shared/maps/${k}-flags.js`); N[k] = await import(`../public/js/shared/maps/${k}-names.js`); }
const line = (k) => F[k][`${k.toUpperCase()}_LINE`], mark = (k) => N[k][`${k.toUpperCase()}_MARK`] || {};
const put = (l, more) => l.flatMap((f) => [f, ...(more[f] || [])]);
const { C16B: B } = F.c16b, Bm = mark('c16b'), { C16C: C } = F.c16c, Cm = mark('c16c'), { C16D: D } = F.c16d, Dm = mark('c16d');
const fire = [B.start, B.lamp, Bm.sent, Bm.got, Bm.river, B.ice, B.cross, Bm.root, Bm.calm, B.boss, B.act2], ice = [C.start, C.wool, Cm.sent, Cm.got, Cm.l1, Cm.l2, Cm.l3, Cm.l4, Cm.l5, C.door, C.slope, C.cave, Cm.root, Cm.calm, C.boss, C.act3];
const after = [...put(line('c16d'), { [D.meet]: [Dm.swamp], [D.dark]: [Dm.b1, Dm.b2] }), ...put(line('c17a'), { [F.c17a.C17A.pika]: [mark('c17a').told] }), ...line('c17b'), ...line('c17c'), ...line('c17d')];

// 段: [名前, しるし, 目標（ない 時は しるしから）]
export function stages() {
  const out = [], done = [...STORY_STEPS];
  for (const [f, obj] of [...CH15A_PROGRESS, ...CH15B_PROGRESS, ...CH15C_PROGRESS, ...CH15D_PROGRESS]) {
    if (typeof f !== 'string') { if (!done.includes(C15A.land)) done.push(C15A.land, ...C15A_WOODS, C15A_WORK.water, C15A_WORK.tent); continue; }
    done.push(f); out.push([f, [...done], obj]);
  }
  for (const [name, order] of [['火から', [...line('c16a'), ...fire, ...ice, ...after]], ['氷から', [...line('c16a'), ...ice, ...fire, ...after]]]) {
    const l = [...done]; for (const f of order) { l.push(f); out.push([`${name} ${f}`, [...l], null]); }
  }
  const seen = new Set(); return out.filter(([, l, o]) => { const k = `${o}|${l.slice().sort()}`; return !seen.has(k) && seen.add(k); }); // 火から・氷からの あとは 同じ
}

export function findLoops(maps = MAPS, marksOf = questMarks) {
  const all = Object.keys(maps).filter((id) => /^c1[567]/.test(id)), bad = [], paths = new Map(); let hops = 0;
  for (const [stage, list, given] of stages()) {
    const flags = Object.fromEntries(list.map((f) => [f, true])), has = (f) => !!flags[f], c = { flags, quests: {} }, obj = given || objectiveFromFlags(c);
    const ids = all.filter((id) => +id.slice(1, 3) <= (has(F.c17a.C17A.start) ? 17 : has('c16a_start') ? 16 : 15)); // まだの 章の 地図には いない
    // 着いた 所 → つぎに 着く 所（場面の 線を ふむ・行き先が この 地図・しるしが ない 時は null）
    const next = (id, x, y) => {
      const m = maps[id], o = objectiveSeen(obj, id, has); c.objective = o;
      const l = marksOf(c, id, o, [], { x, y }).filter((q) => q.kind === 'main').sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)), q = l[0]; if (!q) return null;
      const w = m.warps.find((k) => k.x === Math.floor(q.x) && k.y === Math.floor(q.y) && k.to && condOk(k.show, has)); if (!w) return null;
      return { m, w, to: w.alt && has(w.alt.flag) ? w.alt.to : w.to };
    };
    const scene = (m, x, y, w) => { // 歩く 道の 上に、いま 出る 場面の 線が あるか
      const zones = m.triggers.filter((t) => t.show?.not?.length && condOk(t.show, has)); if (!zones.length) return false;
      const key = `${m.id},${x},${y},${w.x},${w.y},${m.gates.map((g) => +has(g.flag)).join('')}`; if (!paths.has(key)) paths.set(key, pathTo(m, Math.floor(x), Math.floor(y), w.x, w.y, has) || []);
      return paths.get(key).some(([a, b]) => zones.some((t) => a >= t.x && b >= t.y && a < t.x + (t.w || 1) && b < t.y + (t.h || 1)));
    };
    const ok = new Set(), told = new Set();
    for (const id of ids) for (const d of maps[id].warps) {
      if (!d.to || !maps[d.to.map] || !ids.includes(d.to.map) || !condOk(d.show, has)) continue;
      const seen = []; let p = { map: d.to.map, x: d.to.x, y: d.to.y };
      while (p) {
        const k = `${p.map},${p.x},${p.y}`; if (ok.has(k)) break;
        const at = seen.indexOf(k); if (at >= 0) { const loop = seen.slice(at).map((s) => s.split(',').slice(0, 3).join(' ')), t = loop.slice().sort().join(); if (!told.has(t)) { told.add(t); bad.push({ stage, obj, loop }); } break; }
        seen.push(k); hops++;
        const n = maps[p.map] && next(p.map, p.x, p.y);
        p = n && !scene(n.m, p.x, p.y, n.w) ? { map: n.to.map, x: n.to.x, y: n.to.y } : null;
        if (!p) seen.forEach((s) => ok.add(s));
      }
    }
  }
  return { bad, hops };
}
