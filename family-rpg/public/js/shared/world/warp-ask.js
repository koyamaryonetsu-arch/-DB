// 「一緒に行く？」: リーダーが ルーラ・帰り道の羽・リレミト・導きの糸を 使った 時、家族が ついていくか 自分で えらぶ（窓は client/warp-ask.js）
//   ・リーダーは 待たずに すぐ 飛ぶ（travel.js の warpParty）。ルーラと 羽は パーティーの 家族 みんなに、リレミトと 糸は 同じ 洞窟に いる 人だけに 聞く
//   ・「ついていく」… リーダーの 今 いる 所の そばへ。リーダーが 戦い・場面の 途中・行けない 所に いる 間は 待って、あいたら 行く。空を 飛んで いたら いっしょに 乗る
//   ・「残る」（答えない 時も）… その場に 残り、「ついていく」の 動きを 切る
//   ・聞かずに 今までどおり（「ついていく」の 人だけ いっしょに 動く。world.js の warpFollowers）:
//       窓を 知らない 前の 版の 画面・千年前・みんなで 動く 決まりの 所（map.noEscape・noRura）・いっしょに 空を 飛んで いる 人・残ると 自分で 出られない 所
//     秘密のダンジョンと 家族ダンジョンの 中は、warpParty を 通らない（world/secret.js・family-dungeon.js の 決まりの まま）
//   ・聞いて いる ことは 世界の 中だけ（セーブしない）。リーダーが 切れた・ぬけた・かわった 時は 窓を 消す（tickWarpAsks）
import { MAPS, isBlocked, condOk } from '../maps/index.js';
import { ABILITIES } from '../data/abilities.js';
import { isFdMap } from '../data/family-dungeon.js';
import { warpKind, escapeMapOk, noRuraText, noExitText } from '../data/warp-kinds.js';
import { fieldUsableAbilities } from '../fieldskills.js';
import { itemCount } from '../stats.js';
import { screenOld } from '../screen-maps.js';
import { partyOf } from './party.js';
import { askLetGo, handsFree } from './ask-free.js';
import { dungeonExit, sameDungeon } from './escape.js';
import { answerRide } from './travel.js';

const NEAR = 12; // この 中なら もう いっしょ（warpFollowers と 同じ）
const ASK_MS = 10 * 60000; // 窓を 出せるまで 待つ 時間（戦い・場面が 終わるまで。出してからの 20秒は 画面が 数える）
const GO_MS = 3 * 60000; // 「ついていく」の あと、リーダーの 手が あくまで 待つ 時間
const TICK_MS = 400;

const near = (m, at) => m.map === at.map && Math.hypot(m.x - at.x, m.y - at.y) <= NEAR;
// みんなで 動く 決まりの 所・今は 出入り できない 所（flags … 物語の もちぬしの しるし）
const shut = (id, flags) => { const m = MAPS[id]; return !m || !!m.noEscape || !!m.past || !!m.sd?.floor || isFdMap(id) || !!noRuraText(m, flags) || !!noExitText(m, flags); };

// 歩いて 外へ 出られるか（今 立って いる 所から、出入り口を たどる）
export function canWalkOut(world, m) {
  const has = world.hasFlagFn(m), inside = warpKind(MAPS[m.map]) === 'dungeon' ? ['dungeon'] : ['dungeon', warpKind(MAPS[m.map])];
  const seen = new Map(), q = [[m.map, Math.floor(m.x), Math.floor(m.y)]];
  while (q.length) {
    const [id, x, y] = q.pop(), map = MAPS[id];
    let s = seen.get(id);
    if (!s) seen.set(id, (s = new Uint8Array(map.w * map.h)));
    if (x < 0 || y < 0 || x >= map.w || y >= map.h || s[y * map.w + x]) continue;
    s[y * map.w + x] = 1;
    const w = (map.warps || []).find((v) => v.x === x && v.y === y && condOk(v.show, has));
    if (w?.to && MAPS[w.to.map]) {
      if (!inside.includes(warpKind(MAPS[w.to.map]))) return true;
      q.push([w.to.map, Math.floor(w.to.x), Math.floor(w.to.y)]);
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (x + dx >= 0 && y + dy >= 0 && x + dx < map.w && y + dy < map.h && (!isBlocked(map, x + dx, y + dy, has) || (map.warps || []).some((v) => v.x === x + dx && v.y === y + dy))) q.push([id, x + dx, y + dy]);
  }
  return false;
}
// 残っても、自分で 外へ 出られるか（糸・羽・リレミト・歩く）
export function canLeaveAlone(world, m) {
  const map = MAPS[m.map], c = m.char;
  if (!escapeMapOk(map)) return true;
  if (itemCount(c, 'return_wing') > 0) return true;
  if (dungeonExit(world, m)) {
    if (itemCount(c, 'guide_thread') > 0) return true;
    if (fieldUsableAbilities(c, { mapKind: 'dungeon', noSpells: !!map.noSpells }).some((x) => x.ok && ABILITIES[x.id].effect?.type === 'exit')) return true;
  }
  return canWalkOut(world, m);
}

// 飛ぶ 前に: だれに 聞くか（セッションの Set）。ask … { exit: リレミト・糸か, name: 行き先か 出た 洞窟の 名前 }
export function whoToAsk(world, s, to, ask) {
  const out = new Set(), p = partyOf(world, s);
  if (!ask || !p || p.leader !== s.id || p.members.length < 2 || shut(s.map, s.char.flags) || shut(to.map, s.char.flags)) return out;
  for (const sid of p.members) {
    const m = world.sessions.get(sid);
    if (!m || m === s || !m.inWorld || !m.char || (!m.away && !m.conn?.warpAsk)) continue;
    if (shut(m.map, s.char.flags) || screenOld(m, to.map) || near(m, to)) continue;
    if (ask.exit && !sameDungeon(s.map, m.map)) continue;
    const goes = m.follow && handsFree(world, m) && !m.away && near(m, s); // 今までなら いっしょに 動く 人
    if (goes && ((m.flying && s.flying) || !canLeaveAlone(world, m))) continue;
    out.add(m);
  }
  return out;
}
// 飛んだ あとに: 窓を 出す
export function sendWarpAsks(world, s, people, ask) {
  const all = (world.warpAsks ||= new Map());
  for (const m of people) {
    const old = all.get(m.id);
    if (old?.go && old.leader === s.id) continue; // もう「ついていく」と 答えて、待って いる 人
    const a = { id: `${s.id}:${(world.warpAskSeq = (world.warpAskSeq || 0) + 1)}`, leader: s.id, party: m.partyId, until: world.now() + ASK_MS, go: false,
      text: ask.exit ? `${s.char.name}が${ask.name}${ask.out === false ? 'へもどった' : 'の外へ出た'}。\n一緒に出る？` : `${s.char.name}が${ask.name}へ飛んだ。\n一緒に行く？` };
    all.set(m.id, a);
    show(world, m, a);
  }
}
const show = (world, m, a) => { if (m.conn?.warpAsk) world.send(m, { t: 'warpAsk', id: a.id, text: a.text }); };
const drop = (world, m, a) => { world.warpAsks.delete(m.id); if (!a.go) world.send(m, { t: 'warpAskEnd', id: a.id }); };

// つなぎ直した 人へ もう 一度（world.js の つなぎ直し）
export function warpAskAgain(world, m) {
  const a = world.warpAsks?.get(m.id);
  if (!a || a.go) return;
  if (m.conn?.warpAsk) show(world, m, a); else world.warpAsks.delete(m.id);
}

// 答え { t: 'warpAns', id, yes }
export function answerWarp(world, m, msg) {
  const a = world.warpAsks?.get(m.id);
  if (!a || a.go || a.id !== msg.id) return false;
  const L = leaderOf(world, m, a);
  if (!msg.yes) {
    world.warpAsks.delete(m.id);
    m.follow = false;
    if (L) world.send(L, { t: 'toast', text: `${m.char.name}は残った。` });
    return true;
  }
  if (!L) { world.warpAsks.delete(m.id); world.send(m, { t: 'toast', text: whyStay(world, m, a) }); return false; }
  a.go = true;
  a.until = world.now() + GO_MS;
  if (!tryGo(world, m, a, L)) world.send(m, { t: 'toast', text: `${L.char.name}の手があいたら、そばへ行く。` });
  return true;
}
// もう ついていけない わけ（leaderOf が null の 時）。1人に なった 人は、この あと 自分の 冒険の 場所へ もどる（world.js の returnHome）ので「その場に残った」とは 言わない
function whyStay(world, m, a) {
  const p = partyOf(world, m), same = p?.id === a.party;
  const why = !same ? 'パーティーからはなれた' : !p.members.includes(a.leader) ? 'リーダーがぬけた' : p.leader !== a.leader ? 'リーダーが代わった' : 'リーダーがいなくなった';
  return `${why}ので、${same && p.members.length > 1 ? 'その場に残った' : 'ついていくのを取りやめた'}。`;
}
// まだ その人が リーダーで、つながって いるか
function leaderOf(world, m, a) {
  const p = partyOf(world, m), L = world.sessions.get(a.leader);
  return p && p.id === a.party && p.leader === a.leader && L?.inWorld && !L.away && L.char ? L : null;
}
function tryGo(world, m, a, L) {
  if (m.away || L.busy || shut(m.map, L.char.flags) || shut(L.map, L.char.flags) || !askLetGo(world, m)) return false;
  if (L.flying) {
    if (m.flying) return false;
    // 空の 上: いっしょに 乗る（travel.js の answerRide）
    (world.flyAsks ||= new Map()).set(m.id, { id: a.id, leader: L.id, until: world.now() + 1000 });
    world.warpAsks.delete(m.id);
    return answerRide(world, m, { id: a.id, yes: true });
  }
  world.warpAsks.delete(m.id);
  m.follow = true;
  if (!near(m, L)) {
    const at = world.besideSpot(L, partyOf(world, m).members.indexOf(m.id), L, m);
    world.placeSession(m, L.map, at.x, at.y, L.dir, true);
    if (m.map !== L.map) return true; // 画面が 古い（placeSession が 知らせる）
    world.broadcastPlayers();
  }
  world.send(L, { t: 'toast', text: `${m.char.name}が追いついた。` });
  return true;
}

// 見回り（world.tick）: もう 合わない 窓を 消す・待って いる 人を 運ぶ
export function tickWarpAsks(world) {
  if (!world.warpAsks?.size || world.now() < (world.warpAskAt || 0)) return;
  world.warpAskAt = world.now() + TICK_MS;
  for (const [sid, a] of [...world.warpAsks]) {
    const m = world.sessions.get(sid);
    if (!m?.inWorld) { world.warpAsks.delete(sid); continue; }
    const L = leaderOf(world, m, a);
    // 「ついていく」と 答えて 待つ 間に、リーダーが 代わった・いなくなった: だまって 消さずに 知らせる
    if (!L && a.go) world.send(m, { t: 'toast', text: whyStay(world, m, a) });
    // リーダーが いない・もう そばに いる・空の「一緒に乗る？」に かわった
    if (!L || near(m, L) || (!a.go && world.flyAsks?.get(sid)?.leader === a.leader && L.flying)) { drop(world, m, a); continue; }
    if (a.go && tryGo(world, m, a, L)) continue;
    if (world.now() > a.until) {
      if (a.go) world.send(m, { t: 'toast', text: `${L.char.name}の所へ行けなかったので、その場に残った。` });
      drop(world, m, a);
    }
  }
}
