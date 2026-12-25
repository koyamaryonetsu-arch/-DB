// 地面の ダメージ（ようがん・落石・わな）: 本人と、リーダーなら いっしょに 歩く 仲間（酒場の 仲間・ゲスト・馬車）の HPを へらす。1は のこる
import { computeStats } from '../stats.js';
import { partyOf } from './party.js';
import { wagonChars } from './wagon.js';

// s と いっしょに 歩く キャラ（さいしょが 本人）。家族は それぞれ 自分で ふむので 入れない
export function walkersOf(world, s) {
  const p = partyOf(world, s);
  const out = [s.char];
  if (p && p.leader === s.id) out.push(...p.supports.map((x) => x.char), ...p.guests.map((g) => g.char), ...wagonChars(world, p));
  return out.filter(Boolean);
}
// damage(maxHp) … へる 数。本人の へった 数を かえす
export function hurtChar(c, damage) {
  if (!c || c.hp <= 1) return 0;
  const d = Math.min(c.hp - 1, damage(computeStats(c).maxHp));
  c.hp -= d;
  return d;
}
export function tellHurt(world, s) {
  world.sendSelf(s);
  const p = partyOf(world, s);
  if (p) world.sendParty(p);
  world.markDirty();
}
// 何人かの HP・MPが かわった あと: 本人たちと、その パーティーの みんなの 画面へ（家族の HPの らんが 古い まま に ならない）
export function tellAll(world, list) {
  const ps = new Set();
  for (const s of list) { world.sendSelf(s); const p = partyOf(world, s); if (p?.members.length > 1) ps.add(p); }
  for (const p of ps) world.sendParty(p);
  world.markDirty();
}
export function hurtWalkers(world, s, damage) {
  const [dmg] = walkersOf(world, s).map((c) => hurtChar(c, damage));
  tellHurt(world, s);
  return dmg;
}
