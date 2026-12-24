// 第142回 M: これから 受けられる クエスト（地図の 黄色の「！」・町の 人の 頭の 上の「！」）
//
// ・読む だけ（クエストの データは かえない）。新しい クエストが 表に 足されたら、そのまま「！」が 出る
//     人から 受ける 物 … data/subquest-hints.js の 一らん（たのまれごと・職業クエスト。お話で 始まる 物 auto・もう 受けられない 物 retired は 出さない）
//     入ると 始まる 物 … data/quests-v2.js の QV_MEET（まだ 会って いない 間は、条件が 今 そろって いる 時だけ。会った あと・待って いる 人は その 人の 所）
//     手配書         … QV_WANTED（まだ 一度も 受けて いない 物。手配書の 板に）
// ・出すのは 今すぐ 受けられる 物だけ: 物語の すすみ・夜だけの 人（その 人が 今 立って いるか … 地図の show）・受けた 物・おわった 物を 守る
// ・env … { has(f) 今の 世界の フラグ（'@night' も）, meet … meetCondOk に わたす もの（data/quests-v2.js）, inside(place) その 町の 中に いるか }
import { MAPS, PLACES, SEA_PLACES, condOk } from '../maps/index.js';
import { PAST_PLACES } from './past-places.js';
import { availableSubQuests } from './subquest-hints.js';
import { QV_MEET, QV_WANTED, qvFlag, qvStep, QV_TAKEN, meetCondOk, wantedOpen, tierCleared } from './quests-v2.js';
import { npcSpots, innerExits, mergeMarks } from './quest-targets.js';

// 手配書の 板（だいほんが qv_board で 始まる 人・物）
export const isPosterBoard = (n) => typeof n.script === 'string' && n.script.startsWith('qv_board');
let boards = null;
function posterBoards() {
  if (!boards) {
    boards = [];
    for (const m of Object.values(MAPS)) for (const n of m.npcs || []) if (isPosterBoard(n)) boards.push({ map: m.id, x: Math.floor(n.x), y: Math.floor(n.y), n });
  }
  return boards;
}

// 1つずつの「受けられる 所」: { id, label, map, x, y, npc? }
export function questOffers(c, env) {
  if (!c?.flags) return [];
  const f = (k) => !!c.flags[k];
  const has = env?.has || f;
  const out = [];
  const stand = (id) => npcSpots(id).find((p) => condOk(p.n.show, has)) || null;
  for (const q of availableSubQuests(c)) {
    // 物を 拾うと 始まる 物（びんの手紙）は、人に 話しても 受けられない ので 出さない（板の クエストの start は「板で 受けた」も 見る 関数）
    if (typeof q.start === 'function' && !q.board) continue;
    const p = stand(q.npc);
    if (p) out.push({ id: q.id, label: q.who, map: p.map, x: p.x, y: p.y, npc: q.npc });
  }
  for (const q of QV_MEET) {
    if (f(qvFlag.done(q.id)) || f(qvFlag.on(q.id))) continue;
    const p = stand(q.npc);
    if (p) { out.push({ id: q.id, label: q.who, map: p.map, x: p.x, y: p.y, npc: q.npc }); continue; }
    // まだ 会って いない: 町（洞窟）に 入ると 向こうから 来る。もう 中に いる 時は 出さない（入り直した 時に 来る）
    if (f(qvFlag.met(q.id)) || qvStep(c, q.id) >= QV_TAKEN || !env?.meet || !meetCondOk(q, env.meet) || env.inside?.(q)) continue;
    const at = npcSpots(q.npc)[0] || (MAPS[q.map] && q.spot ? { map: q.map, x: q.spot[0], y: q.spot[1] } : null);
    if (at) out.push({ id: q.id, label: q.town || MAPS[at.map]?.name || '', map: at.map, x: at.x, y: at.y });
  }
  const posters = QV_WANTED.filter((w) => wantedOpen(c.flags, w) && !f(qvFlag.on(w.id)) && !f(qvFlag.done(w.id)) && !tierCleared(c, w));
  if (posters.length) {
    for (const p of posterBoards()) if (condOk(p.n.show, has)) out.push({ id: `poster:${p.n.id}`, label: '手配書', map: p.map, x: p.x, y: p.y, npc: p.n.id, n: posters.length });
  }
  return out;
}

// その 出会いの 町（洞窟）の 中に いるか。フィールドの 中の 町は 町の わく・ほかは その 地図に いる 時
export function insideMeet(q, mapId, x, y) {
  if (q.map !== mapId) return false;
  const p = PLACES[q.place], o = SEA_PLACES[q.place] || PAST_PLACES[q.place];
  const r = mapId === 'overworld' && p ? [p.x, p.y, p.w, p.h] : o?.map === mapId ? o.rect : null;
  if (!r) return true;
  return x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3];
}

// この 地図に 出す「！」（同じ 地図の 物は その 場所・この 地図から 入る 町や 洞窟の 中の 物は その 入り口に まとめて 数）
//   pin … クエストの 画面で えらんだ 人（id）。遠い 時も しるしが 出る のは questMarks の がわ
export function offerMarks(offers, mapId, has = () => true, pin = null) {
  const out = [];
  let inner = null;
  for (const o of offers) {
    const base = { kind: 'ask', label: o.label, ...(o.n > 1 ? { n: o.n } : {}), ...(pin && o.id === pin ? { pin: true } : {}) };
    if (o.map === mapId) { out.push({ ...base, x: o.x, y: o.y, via: false, ...(o.npc ? { npc: o.npc } : {}) }); continue; }
    inner = inner || innerExits(mapId, (f) => (typeof f === 'string' && f[0] === '@') || has(f));
    const e = inner.get(o.map);
    if (e) out.push({ ...base, x: e.x, y: e.y, via: true, label: MAPS[o.map].name || o.label });
  }
  return mergeMarks(out);
}
