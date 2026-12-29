// 第6部 第1章 第4幕 4-4: 立つ 所を、家族が 1人ずつ 選んで、だまって 歩く（物語の 係）
//   standWhere(選ぶ物, 所の 表, { ms, dir }) … 台本の 1歩。所の 表[選んだ 番号] = [[x, y], …]（じゅん番に 立つ。null … そこから 動かない）
//   ・選ばない 人・切れた 人・後から 来た 人は「動かない」。だれが どこを 選んだかは、文にも セーブにも のこさない
import { together } from './together.js';

export function placesFor(all, got, slots) { // [[sid, x, y, 動いたか], …]
  const used = new Map();
  return all.map((m) => {
    const v = got.find((q) => q.id === m.id)?.v, l = v === undefined ? null : slots[v]; if (!l) return [m.id, m.x, m.y, false];
    const i = used.get(v) || 0; used.set(v, i + 1); return [m.id, ...l[i % l.length], true];
  });
}
export const standWhere = (opts, slots, { ms = 20000, dir = 'up', look } = {}) => ['call', async (run) => {
  const got = await together(run, { kind: 'stand', opts, auto: ms }); if (!got) return;
  const all = [...run.everyone], to = placesFor(all, got, slots), map = run.init.map, w = run.world;
  if (look) run.batch.push(['look', ...look]);
  run.batch.push(['walk18', to.filter((t) => t[3]).map(([id, x, y]) => [id, x, y, dir])]);
  all.forEach((m, i) => { if (m.map === map) w.placeSession(m, map, to[i][1], to[i][2], dir, false); });
  const me = to[all.indexOf(run.init)] || to[0]; run.batch.push(['teleport', map, me[1], me[2], dir, all.map((m, i) => [m.id, to[i][1], to[i][2], m.posSeq])]); if (look) run.batch.push(['look', ...look]);
}];
