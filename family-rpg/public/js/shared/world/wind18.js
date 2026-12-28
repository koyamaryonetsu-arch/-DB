// 第6部 第1章: 船の 山の 突風（形と 時計は shared/c18a-wind.js・maps/c18a-rows.js の WIND18A。布と 白い 筋は client/render/c18-air.js）
//   当たると HP が へり、一つ 下の 足場（lane.back）まで 飛ばされる。動けなく する だけの わなでは ない。1秒 前から 布が 動くので、見て いれば よけられる
//   当てない 人・守る 間は 時間の わなと 同じ（world/traps.js の stepTrap から よぶ）。「ついていく」の 家族は、リーダーと いっしょに 飛ばされる
import { windAt, inLane } from '../c18a-wind.js';
import { TRAP_BACK, trapDamage } from '../data/traps.js';
import { hurtWalkers } from './party-hurt.js';

export const GUST_RATE = 0.08, GUST_EDGE = 200; // 吹き始めと 終わりの GUST_EDGE は 当たらない（画面と サーバーの 時計の ずれの ぶん）
export const GUST_TEXT = '突風だ！\n一つ下の足場まで、飛ばされた！';
export function gustAt(map, x, y, now, has) {
  return (map.wind18 || []).find((l) => inLane(l, x, y) && windAt(l, now - GUST_EDGE, has) === 2 && windAt(l, now + GUST_EDGE, has) === 2) || null;
}
export function stepGust(world, s, map) {
  const now = world.now(), l = gustAt(map, s.x, s.y, now, world.hasFlagFn(s)); if (!l) return false;
  const dmg = hurtWalkers(world, s, (max) => trapDamage(max, GUST_RATE)), { x, y } = s, at = { map: s.map, x: l.back.x + 0.5, y: l.back.y + 0.5, dir: s.dir };
  world.send(s, { t: 'hurt', kind: 'trap', trap: 'gust', text: GUST_TEXT, dmg });
  world.placeSession(s, at.map, at.x, at.y, at.dir, true); world.warpFollowers(s, map.id, x, y, at);
  s.trapMap = s.map; s.trapSafe = now + TRAP_BACK; return true;
}
