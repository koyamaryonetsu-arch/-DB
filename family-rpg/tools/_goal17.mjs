// 本番の 版の 目標の 文を 持った 人が、開けた 版に 入った 時: 目標・しおり・赤い しるし・立って いる 所
import fs from 'node:fs';
const OLD = '/tmp/claude-0/s/328469679447/scratchpad/open17/old/family-rpg/public/js/shared/', NEW = new URL('../public/js/shared/', import.meta.url).href;
const { STORY_STEPS } = await import(NEW + 'data/story.js');
const oldP = await import('file://' + OLD + 'data/progress.js'), oldS = await import('file://' + OLD + 'world/shiori.js'), S = await import(NEW + 'world/shiori.js');
const { questMarks } = await import(NEW + 'data/quest-targets.js'), { objectiveSeen } = await import(NEW + 'data/c16bc-objective.js');
const { GameWorld } = await import(NEW + 'world/world.js'), { newCharacter, expForLevel } = await import(NEW + 'stats.js'), { MAPS, canStand } = await import(NEW + 'maps/index.js');
const F = {}, N = {}; for (const k of ['c15a', 'c15b', 'c15c', 'c15d', 'c16a', 'c16b', 'c16c', 'c16d', 'c17a']) { F[k] = await import(NEW + `maps/${k}-flags.js`); N[k] = await import(NEW + `maps/${k}-names.js`); }
const line = (k) => F[k][`${k.toUpperCase()}_LINE`];
const order = [...STORY_STEPS, ...['c15a', 'c15b', 'c15c', 'c15d', 'c16a', 'c16b', 'c16c', 'c16d'].flatMap(line)].filter((f, i, l) => l.indexOf(f) === i);
const people = {}, was = {};
const add = (id, on, map) => {
  const flags = Object.fromEntries(on.map((f) => [f, true])), c = newCharacter({ id, name: id, look: { body: 0, hair: 1, hairColor: 2, skin: 0, color: 3 }, job: 'warrior' });
  c.flags = flags; c.level = 150; c.exp = expForLevel(150); c.objective = oldP.objectiveFromFlags(c); c.guests = [];
  const M = MAPS[map]; let p = null; for (let y = M.h - 3; y > 1 && !p; y--) for (let x = 2; x < M.w - 2 && !p; x++) if (canStand(M, x + 0.5, y + 0.5, (f) => !!flags[f]) && canStand(M, x + 1.5, y + 0.5, (f) => !!flags[f])) p = { map, x: x + 0.5, y: y + 0.5, dir: 'down' };
  c.pos = p; people[id] = c; was[id] = { obj: c.objective, place: oldS.storyPlace(c), next: JSON.stringify(oldS.storyNext(c)) };
};
order.forEach((f, i) => add(`${i}:${f}`, order.slice(0, i + 1), 'overworld'));
const end = order; for (const m of ['c16d_4', 'c16d_1', 'c16a_valley', 'c15a_beach', 'village']) if (MAPS[m]) add(`おわり@${m}`, end, m);
const w = new GameWorld({ storage: { load: () => ({ version: 1, characters: people, board: [], createdAt: 1 }), save: () => {} }, offline: false, rateLimit: false, awayMs: 0, log: () => {} });
const strip = (t) => (t || '').replace(/（続きは.*/, '');
let same = 0, changed = [];
for (const id of Object.keys(people)) {
  const conn = { send() {} }, s = w.connect(conn); w.handle(s, { t: 'hello', pw: '' }, conn); w.handle(s, { t: 'play', id }, conn);
  if (!s.inWorld) { console.log('入れない', id); continue; }
  const c = s.char, b = was[id], pl = S.storyPlace(c), nx = JSON.stringify(S.storyNext(c));
  const a = c.objective, marks = questMarks(c, s.map, objectiveSeen(a, s.map, (f) => !!c.flags[f]), [], s).filter((q) => q.kind === 'main').length;
  if (a === b.obj && JSON.stringify(pl) === JSON.stringify(b.place) && nx === b.next) same++; else changed.push(`${id}\n   目標: ${b.obj} → ${a}\n   しおり: ${b.place.label}「${b.place.title}」 → ${pl.label}「${pl.title}」 次 ${nx.slice(0, 160)}\n   今の 地図 ${s.map} の しるし ${marks}`);
  if (!a) console.log('目標なし', id); if (/アップデート/.test(a)) console.log('まだ「アップデートで」', id, a);
  w.leaveWorld(s); w.sessions.delete(s.id);
}
console.log(`${Object.keys(people).length}人 同じ ${same} かわった ${changed.length}`); for (const t of changed) console.log(t);
console.log(Object.keys(MAPS).filter((k) => /^c16d/.test(k)).join()); process.exit(0);
