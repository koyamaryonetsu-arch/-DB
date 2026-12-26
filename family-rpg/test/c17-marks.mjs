// 第5部 第2・3章の「次の 行き先」の 赤い しるし（旗を 開けた 形。c17-marks.test.js から）: どの 段・どの 地図でも 1つだけ・すんだ 場面の 所に 残らない・歩いて 行ける 所に ある
import { MAPS, condOk, isBlocked } from '../public/js/shared/maps/index.js';
import { questMarks } from '../public/js/shared/data/quest-targets.js';
import { objectiveSeen, objective16b, objective16c } from '../public/js/shared/data/c16bc-objective.js';
import { objectiveFromFlags } from '../public/js/shared/data/progress.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';
const F = {}, N = {};
for (const k of ['c15a', 'c15b', 'c15c', 'c15d', 'c16a', 'c16b', 'c16c', 'c16d', 'c17a', 'c17b', 'c17c', 'c17d']) { F[k] = await import(`../public/js/shared/maps/${k}-flags.js`); N[k] = await import(`../public/js/shared/maps/${k}-names.js`); }
const line = (k) => F[k][`${k.toUpperCase()}_LINE`], mark = (k) => N[k][`${k.toUpperCase()}_MARK`] || {};
const B = F.c16b.C16B, Bm = mark('c16b'), C = F.c16c.C16C, Cm = mark('c16c'), D = F.c16d.C16D, Dm = mark('c16d'), Cc = F.c17c.C17C;
const fire = [B.start, B.lamp, Bm.sent, Bm.got, Bm.river, B.ice, B.cross, Bm.root, Bm.calm, B.boss, B.act2], ice = [C.start, C.wool, Cm.sent, Cm.got, Cm.l1, Cm.l2, Cm.l3, Cm.l4, Cm.l5, C.door, C.slope, C.cave, Cm.root, Cm.calm, C.boss, C.act3];
const put = (l, more) => l.flatMap((f) => [f, ...(more[f] || [])]);
const before = [...STORY_STEPS, ...['c15a', 'c15b', 'c15c', 'c15d'].flatMap((k) => [...line(k), ...Object.values(mark(k)).filter((f) => f !== N.c15d.C15D_MISSED)])];
const after = [...put(line('c16d'), { [D.meet]: [Dm.swamp], [D.dark]: [Dm.b1, Dm.b2] }), ...put(line('c17a'), { [F.c17a.C17A.pika]: [mark('c17a').told] }), ...line('c17b')];
const c17 = line('c17c'), calls = c17.filter((f) => /_call_/.test(f) && f !== c17[0]), rest = c17.filter((f) => !/_call_/.test(f));
const orders = { 火から: [...line('c16a'), ...fire, ...ice, ...after, ...c17, ...line('c17d')], 氷から: [...line('c16a'), ...ice, ...fire, ...after, c17[0], ...calls.slice().reverse(), ...rest, ...line('c17d')] };
const maps = Object.values(MAPS).filter((m) => /^c1[567]/.test(m.id));
const many = [], stale = [], far = [], none = new Map(); let n = 0; const objs = new Set();
for (const [name, order] of Object.entries(orders)) {
  const done = [...before];
  for (const f of [null, ...order]) {
    if (f) done.push(f);
    const flags = Object.fromEntries(done.map((k) => [k, true])), has = (k) => !!flags[k], c = { flags, quests: {} }, obj = objectiveFromFlags(c); objs.add(obj);
    for (const m of maps) {
      const o = objectiveSeen(obj, m.id, has); c.objective = o;
      for (const side of m.id === F.c15c.C15C_MAP.fall ? [{ x: 21.5, y: 40.5 }, { x: 57.5, y: 44.5 }] : [{ x: 1, y: 1 }]) {
        const l = questMarks(c, m.id, o, [], side).filter((q) => q.kind === 'main'); n += l.length; const at = `${name} ${f} ${m.id}「${o}」`;
        if (l.length > 1) many.push([m.id, o, l.length, `${at} ${l.map((q) => `(${q.x},${q.y})`).join('')}`]);
        for (const q of l) {
          if (q.via || m.warps.some((w) => w.x === q.x && w.y === q.y)) continue;
          const z = m.triggers.filter((t) => t.show && q.x >= t.x && q.y >= t.y && q.x < t.x + t.w && q.y < t.y + t.h), old = z.filter((t) => (t.show.not || []).some(has));
          if (old.length && !z.some((t) => condOk(t.show, has)) && !m.npcs.some((p) => condOk(p.show, has) && Math.hypot(p.x - q.x, p.y - q.y) < 3)) stale.push(`${at} (${q.x},${q.y}) ${old.map((t) => t.script)}`);
          // 行っても 何も 起きない 所か: しるしの 所に 出口・いま 出る わく、となりに 人・しらべる 物
          const on = (t) => q.x >= t.x && q.y >= t.y && q.x < t.x + (t.w || 1) && q.y < t.y + (t.h || 1), by = (o) => Math.max(Math.abs(Math.floor(o.x) - Math.floor(q.x)), Math.abs(Math.floor(o.y) - Math.floor(q.y))) <= 1;
          if (!z.some((t) => condOk(t.show, has)) && ![...m.npcs, ...m.actions].some((o) => condOk(o.show, has) && by(o)) && !m.warps.some(on)) none.set(`${m.id} ${q.x},${q.y}`, `${o} ／ ${f}`);
          let open = false; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (q.x + a >= 0 && q.y + b >= 0 && q.x + a < m.w && q.y + b < m.h && !isBlocked(m, Math.floor(q.x) + a, Math.floor(q.y) + b, has)) open = true;
          if (!open) far.push(`${at} (${q.x},${q.y})`);
        }
      }
    }
  }
}
console.log(JSON.stringify({ n, objs: [...objs], many, stale: [...new Set(stale)], far: [...new Set(far)], none: Object.fromEntries(none) }));
