// 第5部 第3章の 4つの ボスの しかけで 同じに つかう 小さな 道具（battle-c17.js・battle-c17a〜d.js から よむ）
import { MONSTERS } from './data/monsters.js';
import { ABILITIES } from './data/abilities.js';
import { peopleOf10 } from './battle-c10a.js';
import { pickPeople } from './battle-c9a.js';

export const post = (ev) => (ev.postLines = ev.postLines || []);
export const partsOf = (e) => (e?.type === 'multi' ? (e.parts || []).flatMap(partsOf) : [e || {}]);
export const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
export const byN = (l, n) => (l || [])[Math.max(1, Math.min(5, n)) - 1];
export const fighters = (b) => (b.allies || []).filter((a) => a.kind !== 'guest').length;
export const freeAllies = (b) => b.aliveAllies().filter((a) => !a.status?.rift);
export const people17 = (b) => freeAllies(b).filter((a) => a.kind !== 'guest'); // しかけに かかわる 人（ゲストは のぞく）
export const stateOf = (b) => b?.c17 || null;
export const bodyOf17 = (b) => (b?.c17 ? b.get(b.c17.body) : null);
export const live17 = (b) => !!b?.c17 && !b.c17.won && !!bodyOf17(b)?.alive;

// しかけの 数（人数で 合わせた もの）。HP・攻撃力は どの ボスも 同じ きまり
export function conf17(species, b = null) {
  const c = MONSTERS[species]?.c17 || {}, pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  return { ...c, n: b ? fighters(b) : 4, hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons) };
}
export const confNow = (b) => conf17(bodyOf17(b)?.species, b);

export const selfFx = (c, ev, side = 'enemy', ts = [c]) => { ev.lines.length = 0; ev.fx = { type: 'ability', anim: 'charge', actor: c.id, targets: ts.map((t) => t.id), side }; };
// ボスの 番を おくらせる・休みに する（n回）
export function push17(b, g, back = 0) {
  Object.assign(g, { atb: Math.min(g.atb, -back), ready: false, queued: false, telegraph: null });
  b.queue = b.queue.filter((q) => q.id !== g.id);
}
export function rest17(b, g, n) {
  Object.assign(b.c17, { rest: n, acts: 0 });
  push17(b, g);
}
// 1つ 前の 技の あとに 番が すぐ 来ない ように（味方の ゲージを へらす。えらんで いる とちゅうの 人は そのまま、つぎの 番が おくれる）
export function slip17(a, back) {
  if (a.ready || a.queued) { hide(a, '_slip17', back); return; }
  a.atb = Math.max(-back, a.atb - back);
}

// ───── つぎの 技が 大きく なる（1回だけ。ダメージか 回復に 効く。ほかの 技では へらない）─────
export const setBig = (b, id) => { b.c17.big[id] = 1; };
export const isBig = (b, id) => !!b?.c17?.big?.[id];

const CARE_NOW = new Set(['heal', 'revive', 'reviveAll']);
// 回復・生き返らせる 行動か
export const healing = (cmd) => cmd?.type === 'item' || (cmd?.type === 'ability' && CARE_NOW.has((partsOf(ABILITIES[cmd.id]?.effect)[0] || {}).type));
export const careCmd = (b, cmd) => healing(cmd) && b.allies.some((x) => (!x.alive && !x.fled) || (x.alive && !x.status?.rift && x.hp / x.maxHp <= 0.5));
