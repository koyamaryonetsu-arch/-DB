// 第5部 第1章 第2幕「草の海」（第151回 物語の 係）: かき分けた 草の 道（world.js の tick から）
//   ・背より 高い 草の マスを ふむと たおれて、道に なって のこる。家族 みんなの 道が 1つの 地図に（世界の セーブ data.grass = { マップ: 文字 }）
//   ・同じ マップの 人には、来た 時に ぜんぶ・そのあとは ふえた 分だけ 送る（{ t: 'trail' }）
import { MAPS } from '../maps/index.js';
import { stepCells, emptyTrail, setBit, packTrail, unpackTrail } from '../c15b-trail.js';

const bitsOf = (world, m) => {
  const all = (world.trail15 ||= new Map());
  if (!all.has(m.id)) all.set(m.id, world.data.grass?.[m.id] ? unpackTrail(world.data.grass[m.id], emptyTrail(m).length) : emptyTrail(m));
  return all.get(m.id);
};
export function tickC15b(world) {
  let here = null;
  for (const s of world.sessions.values()) {
    const m = s.inWorld && MAPS[s.map];
    if (!m?.trail) { if (s.trail15) s.trail15 = null; continue; }
    const b = bitsOf(world, m);
    if (s.trail15 !== m.id) { s.trail15 = m.id; world.send(s, { t: 'trail', map: m.id, b: packTrail(b) }); }
    (here ||= []).push(s);
    if (s.flying) continue;
    const x = Math.floor(s.x), y = Math.floor(s.y - 0.1), i = y * m.w + x;
    if (s.trailAt === i) continue;
    s.trailAt = i;
    for (const k of stepCells(m, x, y)) if (setBit(b, k)) ((world.trailNew ||= {})[m.id] ||= []).push(k);
  }
  const add = world.trailNew;
  if (!add) return;
  world.trailNew = null;
  for (const [id, list] of Object.entries(add)) {
    (world.data.grass ||= {})[id] = packTrail(bitsOf(world, MAPS[id]));
    for (const s of here || []) if (s.map === id) world.send(s, { t: 'trail', map: id, add: list });
  }
  world.markDirty();
}
