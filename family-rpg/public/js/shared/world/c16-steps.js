// 第5部 第2章（第158回 まとめ役）: 足元が 変わって、通れない マスの 中に 立って いる 人を、いちばん 近い 岸へ よける（world.js の tick から）
//   湯だまりは ほり当てると 歩けない マスに なる。ほった 人・湯の 中で 切れて 入り直した 人・先に 進んだ 家族の パーティーに 入った（出た）人が、中から 出られなく なって いた
//   見るのは 第2章の 地図の「印が つくと 通れなく なる マス」だけ（川の 石の 道の ような「印が つくと 通れる マス」は、場面が その間だけ 開けて いるので さわらない）
import { MAPS, isBlocked } from '../maps/index.js';
import { nearestFree } from './hazards.js';
import { C16A_HOOKS } from '../data/story-c16a.js';

export function shore16(world, s) {
  const m = s.map?.startsWith('c16') && MAPS[s.map]; if (!m || !s.inWorld || s.flying) return false;
  const x = Math.floor(s.x), y = Math.floor(s.y), g = m.gates.find((q) => q.x === x && q.y === y); if (!g) return false;
  const has = world.hasFlagFn(s); if (!isBlocked(m, x, y, has) || isBlocked(m, x, y, (f) => f !== g.flag && has(f))) return false; // 印が つくと 通れなく なる マスだけ
  const to = nearestFree(m, s.x, s.y, has); if (!to) return false;
  world.placeSession(s, s.map, to.x + 0.5, to.y + 0.5, s.dir, true); return true;
}
C16A_HOOKS.shore = shore16; // ほり当てた 話の とちゅうで すぐ よける
export function tickC16(world) { for (const s of world.sessions.values()) if (!s.busy && !s.battleId) shore16(world, s); }
