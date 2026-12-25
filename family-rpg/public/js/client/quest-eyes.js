// 第142回 M: 今の 地図に 出す しるしを 1か所で きめる（小さい 地図・大きい 地図・人の 頭の 上・「はなす」の 方角が 同じ 物を 見る）
//   きまりは shared/data/quest-targets.js（メイン・受けて いる 物）と quest-offers.js（これから 受けられる 物）
//   家族を 手伝って いる 時は、リーダーの 世界（目標・受けて いる 職業クエスト・町の 人）で。クエストの 画面と 同じ
import { questMarks, subQuests, exitToward } from '../shared/data/quest-targets.js';
import { questOffers, offerMarks, insideMeet } from '../shared/data/quest-offers.js';
import { visibleMarks, difficultyOf } from '../shared/data/difficulty.js';
import { askPin } from '../shared/data/subquest-hints.js';
import { jqSubQuests } from '../shared/data/job-quests.js';
import { racesOf } from '../shared/data/quests-v2.js';
import { objectiveSeen, oneWay16 } from '../shared/data/c16bc-objective.js'; // 第158回: 2つの 山に 分かれて いる 時
import { hasKeyItem, itemCount } from '../shared/stats.js';

// 今の 目標の 文（上の 帯・地図の しるし・クエストの 画面・「相談」が 同じ 物を 見る）
export const objectiveOf = (game) => {
  const lead = game.visitingLeader?.();
  return objectiveSeen(lead ? game.party?.objective : game.me?.objective, game.field?.mapId, (f) => !!(lead ? game.worldFlagSet?.has(f) : game.me?.flags?.[f]));
};

// 出会いクエストの 条件（shared/world/quests-v2.js の meetEnv と 同じ 形。画面に ある ものだけで）
function meetEnv(game, c, has) {
  const p = game.party;
  const chars = [game.me];
  let famN = 0;
  for (const m of p?.members || []) { famN++; if (m.sid !== game.sid) chars.push(m); }
  for (const s of p?.supports || []) { chars.push(s); if (s.family) famN++; }
  const lead = game.visitingLeader?.();
  return {
    flag: (f) => !!c.flags?.[f], night: has('@night'), chars, famN: Math.max(1, famN), level: (lead || game.me).level || 1, races: racesOf(chars),
    has: (id) => !lead && (hasKeyItem(game.me, id) || itemCount(game.me, id) > 0),
  };
}

// 同じ 地図の 間は おぼえて おく（1秒ごとに 見直す。物語が 進んだ・夜に なった・しるしを つけた 時は すぐ）
const KEEP_MS = 1000;
let memo = null;
const NONE = { marks: [], heads: new Map() };
export function marksFor(game) {
  const f = game.field;
  if (!game.me || !f?.map) return NONE;
  const now = performance.now();
  // 人の 頭の 上の しるしが コマごとに 何十回も よぶ ので、すぐ あとは 何も しらべない
  if (memo && memo.me === game.me && memo.map === f.mapId && now - memo.seen < 200) return memo;
  const lead = game.visitingLeader?.();
  const key = [f.mapId, objectiveOf(game), askPin(), !!lead, f.hasFlag('@night')].join('|');
  if (memo && memo.key === key && memo.me === game.me && memo.flags === game.worldFlagSet && now - memo.at < KEEP_MS) { memo.seen = now; return memo; }
  const c = lead && game.worldFlagSet ? { ...game.me, flags: Object.fromEntries([...game.worldFlagSet].map((k) => [k, true])) } : game.me;
  const has = (k) => f.hasFlag(k);
  const subs = lead ? jqSubQuests({}, (k) => !!c.flags[k]) : subQuests(c);
  const lo = lead && f.others?.get?.(lead.sid);
  const base = oneWay16(questMarks(c, f.mapId, objectiveOf(game), subs, f.me), objectiveOf(game), f.mapId, lead ? { map: lo ? f.mapId : lead.map, x: lo?.x ?? 0 } : { map: f.mapId, x: f.me.x });
  const env = { has, meet: meetEnv(game, c, has), inside: (q) => insideMeet(q, f.mapId, f.me.x, f.me.y) };
  const pin = askPin();
  const offers = difficultyOf(game.me).subMarks || pin ? offerMarks(questOffers(c, env), f.mapId, has, pin) : [];
  // えらんだ 人が 遠い（別の 地方）時は、questMarks の「そこへの 出口」を 使う
  const far = offers.some((m) => m.pin) ? [] : base.filter((m) => m.kind === 'ask').map((m) => ({ ...m, pin: true }));
  const marks = visibleMarks(game.me, [...base.filter((m) => m.kind !== 'ask'), ...offers, ...far]);
  const heads = new Map();
  const rank = { main: 0, subReady: 1, sub: 2, ask: 3 };
  for (const m of marks) if (m.npc && !(rank[heads.get(m.npc)] <= rank[m.kind])) heads.set(m.npc, m.kind);
  memo = { key, me: game.me, flags: game.worldFlagSet, map: f.mapId, at: now, seen: now, marks, heads };
  return memo;
}

// 家族: 同じ 地図の 人（mate … いっしょに 冒険して いる）と、いっしょに 冒険して いて 別の 地図に いる 人（そこへの 出入り口）
//   { name, x, y, mate, via } … x が ない 時は、この 地図からは 歩いて 行けない（where … いる 所の 名前は 画面で）
export function familyMarks(game) {
  const f = game.field;
  const out = [];
  const pid = game.party?.id;
  for (const o of f.others.values()) out.push({ name: o.name, x: o.x, y: o.y, mate: o.partyId === pid, via: false });
  for (const m of game.party?.members || []) {
    if (m.sid === game.sid || !m.map || f.others.has(m.sid)) continue;
    if (m.map === f.mapId) continue; // 着いた すぐ（次の 知らせで 出る）
    const e = exitOf(game, m.map);
    out.push({ name: m.name, map: m.map, mate: true, via: true, ...(e ? { x: e.x + 0.5, y: e.y + 0.5 } : {}) });
  }
  return out;
}
// 道さがしは 地図が かわった 時だけ
const exits = new Map();
let exitsFrom = null;
function exitOf(game, to) {
  const from = game.field.mapId;
  if (exitsFrom !== from) { exits.clear(); exitsFrom = from; }
  if (!exits.has(to)) {
    const w = game.visitingLeader?.() && game.worldFlagSet;
    exits.set(to, exitToward(w ? { flags: Object.fromEntries([...w].map((k) => [k, true])) } : game.me, from, to));
  }
  return exits.get(to);
}
