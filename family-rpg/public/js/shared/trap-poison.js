// わなの 毒（しばらくの 毒）: 20歩の あいだ、4歩ごとに 最大HPの 2%。自然に 消える（shared/world/traps.js）
// 戦いの 毒（char.status.poison）とは べつの 物。キャラの 中には 書かない（セーブに 入らない）
const left = new WeakMap(); // キャラ → のこりの 歩数

export const POISON_STEPS = 20, POISON_EVERY = 4, POISON_RATE = 0.02;
export const trapPoisonLeft = (c) => (c && left.get(c)) || 0;
export function setTrapPoison(c, n = POISON_STEPS) { if (c?.hp > 0) left.set(c, n); }
export function clearTrapPoison(c) { return !!c && left.delete(c); }
// 1歩ぶん へらす。HPが へる 歩なら true
export function stepTrapPoison(c) {
  const n = trapPoisonLeft(c) - 1;
  if (n < 0) return false;
  if (n > 0) left.set(c, n); else left.delete(c);
  return n % POISON_EVERY === 0;
}
