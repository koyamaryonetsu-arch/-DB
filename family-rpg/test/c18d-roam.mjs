// test/c18d-roam.test.js の 中身（旗を 開けた 形）
import assert from 'node:assert/strict';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { C18D_MAP as W, C18D_TABLE } from '../public/js/shared/maps/c18d-flags.js';
import { TRUNK_POS18D as R, NEST_POS18D as N } from '../public/js/shared/maps/c18d-rows.js';
import { ENCOUNTER_TABLES } from '../public/js/shared/data/encounters.js';
import { mapState, spawnSymbols, moveSymbols } from '../public/js/shared/world/monsters.js';
import { fixedWorld } from './c9a-play.js';
const world = fixedWorld(7), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), none = () => false, out = {};
const zone = (m, x, y) => m.zoneAt(Math.floor(x), Math.floor(y)), safe = (z) => String(z).startsWith('safe');
for (const id of [W.n1, W.n2, W.n3, W.t1, W.t2]) {
  const m = MAPS[id], table = id.includes('nest') ? C18D_TABLE.nest : C18D_TABLE.trunk; assert.ok(ENCOUNTER_TABLES[table]); assert.deepEqual(Object.keys(m.spawnCounts), [table], id);
  let tiles = 0; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (!isBlocked(m, x, y, none) && !safe(zone(m, x, y))) tiles++;
  const per = tiles / m.spawnCounts[table]; assert.ok(per > 60 && per < 125, `${id} ${per}`); // c16・c17 の せまい 地図は 44〜107
  // 人・出入り口の そばは 安全
  for (const p of [...m.npcs, ...m.warps]) for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) assert.ok(safe(zone(m, p.x + x, p.y + y)), `${id} ${p.id || 'warp'}`);
  // 本当に 出て、歩いても 安全な 所へは 入らない
  const ms = mapState(world, id), at = m.warps[0]; for (let i = 0; i < 400; i++) { spawnSymbols(world, ms, 800, [{ x: at.x, y: at.y, night: false }]); moveSymbols(world, ms, 100, []); }
  assert.equal(ms.symbols.size, m.spawnCounts[table], id); for (const s of ms.symbols.values()) assert.equal(zone(m, s.x, s.y), table); out[id] = [ms.symbols.size, Math.round(per)];
}
for (const [id, p, r] of [[W.n3, N[2].boss, 8], [W.n3, N[2].nest, 8], [W.t2, R[1].boss, 8], [W.t2, R[1].tsugi, 6], [W.t1, R[0].towa, 3]]) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (far({ x, y }, { x: 0, y: 0 }) <= r) assert.ok(safe(zone(MAPS[id], p.x + x, p.y + y)), `${id} ${p.x + x},${p.y + y}`);
const top = MAPS[W.top]; assert.ok(!Object.keys(top.spawnCounts || {}).length); for (let y = 0; y < top.h; y++) for (let x = 0; x < top.w; x++) assert.ok(safe(zone(top, x, y)));
console.log(JSON.stringify({ ok: true, roam: out })); process.exit(0);
