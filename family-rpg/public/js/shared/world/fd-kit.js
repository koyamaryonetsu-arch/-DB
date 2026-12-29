// 家族ダンジョンの「職業と装備」: 出発の 前に 1人ずつ 選ぶ 準備と、冒険の 間だけ 重ねる 所（どの 扉でも 同じ 1つの 仕組み）
//   選べる 物・確かめ・覚え方は shared/fd-kit.js、重ね方は shared/worn.js（KIT）と world/level-cap.js の setKit
//   ・扉で ★を 選ぶ → 準備（ここ）→ 全員が「準備よし」か 時間 → world.fdGo へ（kits つき）→ family-dungeon.js の startFdRun / joinFdRun
//   ・中の 画面で 選ぶ ダンジョン（FD_LIST の pick: 'in' … レース）は、前の 組合せで すぐ 入って、乗り物の 画面から 同じ 窓を 開く（race.js の 'k'）
//   ・この 窓を 知らない 画面（前の 版）の 人は、いつも「準備よし・今のまま」
//   ・保存 しない: world.fdPreps・run.picks（選んだ 物）・run.kits（重ねる 物）。覚えるのは c.quests.fdKit の 短い 文字だけ
//   画面 → サーバー { t: 'fdKit', k: 'set'|'ok', pick } ／ { k: 'un' } まだ 選ぶ ／ { k: 'q' } やめる ／ { k: 'in' } 送り直して
//   サーバー → 画面 { t: 'fdKit', k: 'open'|'st', id, game, star, prac, join, me, host, left, who: [[番号, 名前, よし]], pick（open だけ）} ／ { k: 'close' }
import { KIT } from '../worn.js';
import { kitClean, kitOf, readPick, notePick, NO_PICK } from '../fd-kit.js';
import { FD_LOBBY, isFdRunMap, fdOf } from '../data/family-dungeon.js';
import { setKit } from './level-cap.js';

export const PREP_MS = 90000, LAST_MS = 30000; // ぜんぶの 時間 ／ ほかの 全員が よしに なってから（1人だけの 時は、待つ 人が いないので 時間 なし）
export const kitKnows = (s) => !!s?.conn?.fdKit;
// 前に 選んだ 組合せ（窓を 知らない 画面の 人は 今のまま）
export const lastPick = (s) => (kitKnows(s) ? readPick(s.char) : NO_PICK);

// ───── 重ねる・はずす ─────
const fighting = (world, ch) => { for (const c of world.battles?.values() || []) for (const w of Object.values(c.actorMap || {})) if (w?.char === ch) return true; return false; };
function put(world, s, kit) {
  if (!setKit(s.char, kit)) return false;
  const on = (world.kitted ||= new Set());
  if (kit) on.add(s.char); else on.delete(s.char);
  return true;
}
// その 人の 組合せを この 冒険に 決めて、重ねる（pick が なければ 今のまま）
export function wearPick(world, run, s, pick) {
  const p = kitClean(s.char, pick);
  (run.picks ||= new Map()).set(s.charId, p);
  (run.kits ||= new Map()).set(s.charId, kitOf(s.char, p));
  return put(world, s, run.kits.get(s.charId));
}
// もどって 来た 人（切れて 入り直した）: 前と 同じ 物を
export const wearAgain = (world, run, s) => put(world, s, run.kits?.get(s.charId) || null);
// 冒険の 部屋を 出た・ゲームを やめた: すぐ はずす。戦いの 人の まま なら、終わってから（tidyKits）
export function takeOff(world, s, tell = true) {
  if (!s.char?.[KIT] || fighting(world, s.char)) return;
  put(world, s, null); tellParty(world, s);
  if (tell && s.inWorld) world.sendSelf(s);
}
// 家族の 画面の パーティー情報（職業・HP）も 本物へ: はずした 後の つぎの こまに、1つの パーティーへ 1回だけ（同じ こまに 何人 出ても 1回。地図や HPが 決まって から）
const tellParty = (world, s) => { if (s?.partyId) (world.kitParty ||= new Set()).add(s.partyId); };
function flushParty(world) {
  const l = world.kitParty; if (!l?.size) return;
  world.kitParty = null;
  for (const id of l) world.sendParty(world.parties.get(id));
}
// 重ねた まま 残って いる 人が いないか、いつも 見る（どの 道で 出ても、部屋の 外に 残らない ように）
export function tidyKits(world) {
  for (const ch of world.kitted?.size ? [...world.kitted] : []) {
    const s = [...world.sessions.values()].find((m) => m.char === ch && m.inWorld);
    if ((s && isFdRunMap(s.map)) || fighting(world, ch)) continue;
    setKit(ch, null); world.kitted.delete(ch);
    if (s) { tellParty(world, s); world.sendSelf(s); }
    world.markDirty();
  }
  flushParty(world);
}
// 冒険の 間は、本物の 装備を かえる メニューを 止める（画面に 出て いるのは 選んだ 装備なので、まちがえない ように）
const SELF = (who) => !who || who === 'self';
export function kitMenuNo(s, msg) {
  const k = s.char?.[KIT];
  if (!k) return '';
  const a = msg.action, no = a === 'swapEquip' ? SELF(msg.who) || SELF(msg.from) : a === 'bestEquip' ? SELF(msg.who) || msg.who === 'all' : (a === 'equip' || a === 'unequip' || a === 'shapeShift' || (a === 'favorite' && k.favorites) || (a === 'lookEquip' && (msg.slot === 'all' ? k.bare?.length : k.bare?.includes(msg.slot)))) && SELF(msg.who);
  return no ? `今は、出発の前に選んだ${a === 'favorite' ? '職業' : '装備'}で冒険中。\n（広間へ出ると変えられる）` : '';
}

// ───── 出発の 前の 準備 ─────
const prepOf = (world, s) => world.fdPreps?.find((p) => p.list.some((r) => r.s === s));
export const inPrep = (world, s) => !!prepOf(world, s);
const there = (world, s) => world.sessions.get(s.id) === s && s.inWorld && s.map === FD_LOBBY && s.busy !== 'battle' && !s.flying;
const idle = (r) => r.ok || !!r.s.away; // 待たなくて よい 人（よし・回線が 切れて いる）
const send = (world, r, m) => { if (kitKnows(r.s)) world.send(r.s, { t: 'fdKit', ...m }); };
function show(world, p, r, k = 'st') {
  send(world, r, { k, id: p.id, game: p.go.id, star: p.go.star, ...(p.go.prac ? { prac: 1 } : {}), ...(p.go.run ? { join: 1 } : {}), me: p.list.indexOf(r), host: 0, left: p.list.length > 1 ? Math.max(0, Math.round(p.left)) : 0, who: p.list.map((q) => [q.s.id, q.s.char.name, idle(q) ? 1 : 0]), ...(k === 'open' ? { pick: r.pick } : {}) });
}
const showAll = (world, p) => { for (const r of p.list) show(world, p, r); };
const shut = (world, p, text = '') => { world.fdPreps = world.fdPreps.filter((q) => q !== p); for (const r of p.list) { send(world, r, { k: 'close' }); if (text) world.send(r.s, { t: 'toast', text }); } };
const few = (p) => !p.go.prac && !p.go.run && !p.go.save && p.list.length < 2; // 挑戦は 2人から（謎解きの扉の 続き save は、1人でも）
// 準備を 始める（go … world.fdGo の 1つ）。返す: 準備に 入ったか（中の 画面で 選ぶ 扉・窓を 知る 人が いない 時・もう 決まって いる 時は false）
export function startPrep(world, go, list) {
  if (go.kits || go.run?.hall || fdOf(go.run?.game || go.id)?.pick === 'in' || !list.some(kitKnows)) return false;
  const free = list.filter((s) => !inPrep(world, s));
  if (!free.length || free[0] !== list[0]) return true; // 先の 準備が もう 始まって いる: あとの 人の 分は なかった ことに
  const run = go.run || null, p = { id: (world.fdPrepNo = (world.fdPrepNo || 0) + 1), left: PREP_MS, go: { id: run?.game || go.id, star: run?.star || go.star, prac: !!(go.prac || run?.prac), run, ...(go.save ? { save: go.save } : {}), ...(go.fresh ? { fresh: go.fresh } : {}) }, list: free.map((s) => ({ s, conn: s.conn, pick: lastPick(s), ok: !kitKnows(s) })) };
  if (few(p)) return false;
  (world.fdPreps ||= []).push(p);
  for (const r of p.list) show(world, p, r, 'open');
  return true;
}
export function onFdKit(world, s, m) {
  const p = prepOf(world, s), r = p?.list.find((q) => q.s === s);
  if (!r) { if (m.id !== undefined || m.k === 'in') world.send(s, { t: 'fdKit', k: 'close' }); return; } // もう 終わった 準備の 窓
  if (m.k === 'in') return show(world, p, r, 'open');
  if ((m.k === 'set' || m.k === 'ok') && m.pick !== undefined && !r.ok) r.pick = kitClean(s.char, m.pick);
  if (m.k === 'ok') r.ok = true;
  else if (m.k === 'un') r.ok = false;
  else if (m.k === 'q') return quit(world, p, r);
  else return;
  showAll(world, p);
}
function quit(world, p, r) {
  const first = p.list[0] === r, name = r.s.char.name;
  p.list = p.list.filter((q) => q !== r);
  send(world, r, { k: 'close' });
  if (first || few(p)) shut(world, p, p.list.length ? `${name}がやめたので、\n出発は取りやめ` : '');
  else { for (const q of p.list) world.send(q.s, { t: 'toast', text: `${name}は、行くのをやめた` }); showAll(world, p); }
}
export function tickPreps(world, dt) {
  for (const p of [...(world.fdPreps || [])]) {
    const gone = p.list.filter((r) => !there(world, r.s));
    if (gone.length) {
      p.list = p.list.filter((r) => !gone.includes(r));
      for (const r of gone) send(world, r, { k: 'close' });
      if (p.list.length && !few(p)) showAll(world, p);
    }
    if (!p.list.length || few(p) || (p.go.run && !world.fdRuns?.has(p.go.run.id))) { shut(world, p, p.list.length ? (few(p) ? 'いっしょに行く人がいなくなったので、\n出発は取りやめ' : 'その冒険は、もう終わったみたい') : ''); continue; }
    for (const r of p.list) if (r.s.conn !== r.conn && !r.s.away) { r.conn = r.s.conn; if (!kitKnows(r.s)) r.ok = true; show(world, p, r, 'open'); } // 切れて もどった・画面を 読みこみ直した
    const many = p.list.length > 1, wait = p.list.filter((r) => !idle(r)), was = p.left;
    if (many) p.left = Math.max(0, p.left - dt);
    if (many && wait.length && wait.length < p.list.length && !p.last) { p.last = true; if (p.left > LAST_MS) p.left = LAST_MS; }
    if (wait.length === p.list.length) p.last = false;
    const up = p.list.filter((r) => !r.s.away).length, enough = up >= (p.go.prac || p.go.run || p.go.save ? 1 : 2); // 切れて いる 人だけの 間は、もどるのを 待つ
    if (enough && (!wait.length || (many && p.left <= 0))) { depart(world, p); continue; }
    if (many && p.left <= 0) { shut(world, p, 'いっしょに行く人がいなくなったので、\n出発は取りやめ'); continue; }
    if (p.n !== wait.length || Math.ceil(was / 5000) !== Math.ceil(p.left / 5000)) { p.n = wait.length; showAll(world, p); } // のこり時間を ときどき 合わせる
  }
}
function depart(world, p) {
  shut(world, p);
  const kits = new Map();
  for (const r of p.list) { if (kitKnows(r.s) && notePick(r.s.char, r.pick)) world.markDirty(); kits.set(r.s.charId, r.pick); }
  (world.fdGo ||= []).push({ ...p.go, run: p.go.run || undefined, list: p.list.map((r) => r.s), wait: 0, kits });
}
