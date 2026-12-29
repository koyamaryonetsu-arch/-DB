// 分かれて 進めて よい 場面（fn.split）でも、物語の リーダー（owner。しるしの 立つ 人）が 1行も 見ない まま 進まない ように ※ 表は data/owner-sees.js・data/family-call-c16.js
//   1 同じ 地図で 手が ふさがって いる … 手が あくまで 始めない。あいたら（まだ 家族が そこに いれば）いっしょに 始まる
//   2 画面を 閉じて いる・切れて いる … 30秒 待って、その後は「先に見る／待つ」を 聞く
//   3 町や べつの 世界に いる … 「呼ぶ？」と 聞く（world/family-call.js の withCall）
//   4 見ないで 終わった 場面は、後で その 場所の 近くに 行くと、話だけ 見られる（しるし・品・戦いは なし。印は flags の late_<台本> だけ）
//   待って いる 間も、だれも 止めない（歩ける・ほかの ことが できる）
//   fn.needOwner = true（CALLS16 の need: true）… リーダーが その場に いないと 始まらない（章の 一番 大きな 見せ場。「先に見る」が 出ない）
import { SCRIPTS } from '../data/story.js';
import { LATER, LATER_AT } from '../data/owner-sees.js';
import { MAPS, condOk } from '../maps/index.js';
import { screenOld, tellScreenOld, tellTheirScreenOld } from '../screen-maps.js';
import { partyOf } from './party.js';
import { readingResult } from './battles.js';
import { waitsOf, pendOwner, ownerGone, ownerState, goneFor } from './owner-state.js';
import { ScriptRun, runScript, scriptCtx, SHOW_ONLY } from './scripts.js';

export const GONE_WAIT = 30000; // 画面を 閉じてから、「先に見る？」と 聞く まで
export const BUSY_WAIT = 180000; // 手が ふさがった まま 長い 時も 聞く（家族が ずっと 進めなく ならない ように）
export const ASK_AGAIN = 60000; // 「待つ」と 答えた 後
const NEAR = 16, FORGET = 60000;

// 今 どうするか: 'go' 始めて よい / 'wait' 待つ / 'ask'「先に見る？」と 聞く
const oldOwner = (world, s, id, fn, owner) => screenOld(owner, s.map) || screenOld(owner, fn.sceneOf?.(scriptCtx(s, owner, world)) || id); // 画面が 古くて、この 場面を 見られない
function verdict(world, s, id, fn, owner) {
  const old = oldOwner(world, s, id, fn, owner);
  if (!fn.needOwner && (old || (owner.map !== s.map && fn.sees.skip?.(scriptCtx(s, owner, world))?.(owner)))) return 'go';
  const st = ownerState(world, s, owner);
  if (st === 'ok') return 'go';
  if (st === 'far') return fn.needOwner && (!fn.calls || old) ? 'wait' : 'go'; // 「呼ぶ？」は withCall が 聞く
  if (st === 'gone' && owner.map !== s.map && !fn.calls && !fn.needOwner) return 'go'; // 小さな 場面は、ほかの 地図の 人を 待たない
  const now = world.now(), e = waitsOf(world).get(`${id}|${owner.charId}`);
  if (fn.needOwner || e?.no > now) return 'wait';
  return (st === 'gone' ? goneFor(world, owner) >= GONE_WAIT : e?.st === 'busy' && now - e.since >= BUSY_WAIT) ? 'ask' : 'wait';
}
// runScript から: 家族だけで 始めて よければ true
export function ownerGate(world, s, id, fn, owner) {
  if (!(fn.raw || fn)(scriptCtx(s, owner, world))?.length) return true; // 今は 何も 起きない
  if (fn.sees.free?.(scriptCtx(s, owner, world))) return true; // 物語は まだ 進まない（船へ 登る だけ など）
  if (fn.needOwner && oldOwner(world, s, id, fn, owner)) { // 待って いても 来られない: 開き直して ほしいのは だれか
    tellTheirScreenOld(world, s, owner);
    if (!owner.away && owner.inWorld) tellScreenOld(world, owner);
    return false;
  }
  const v = verdict(world, s, id, fn, owner);
  if (v === 'go') return true;
  if (v === 'wait') { pendOwner(world, s, id, owner, true); return false; }
  const e = pendOwner(world, s, id, owner), st = e.st, name = owner.char.name, scene = [];
  const begin = ['if', (q, run) => {
    if (st === 'gone' && ownerState(world, run.init, owner, run) === 'busy') { pendOwner(world, run.init, id, owner, true); return false; } // 聞いて いる 間に もどって、ほかの ことを して いる
    waitsOf(world).delete(`${id}|${owner.charId}`);
    run.asking = false; run.gatherNear();
    scene.splice(0, scene.length, ...(fn(q) || [])); return !!scene.length;
  }, scene];
  const text = st === 'gone' ? `${name}の${owner.away ? '通信が切れている' : '画面が閉じている'}。\nもどるまで、待つ？` : `${name}は、まだ手がはなせない。\nあくまで、待つ？`;
  const steps = [['choice', text, ['待つ', '先に見る'], [[['call', () => { e.no = world.now() + ASK_AGAIN; }]], [begin]]]];
  new ScriptRun(world, s, [s], Object.assign(steps, { asking: true }), { scriptId: id, scene: fn.sceneOf?.(scriptCtx(s, owner, world)) || null, owner, story: true, restart: true }).start();
  return false;
}

// ───── 後で 見る ─────
export const lateFlag = (id) => `late_${id}`;
// 場面が 終わった（world/scripts.js の finish）: リーダーが 1度も いっしょに 見て いなかったら、小さな 印を のこす
export function noteMissed(run) {
  const id = run.sceneId, o = run.owner;
  if (!LATER[id] || run.meta.again || run.ownerSaw || run.asking || o === run.init || !o.char?.flags[LATER[id]]) return;
  o.char.flags[lateFlag(id)] = true;
}
const SKIP = new Set(['chestOpen', 'showEgg', 'monReady', 'crest', 'c10Wide', 'roll', 'timeShift']);
// 話だけの 台本（しるし・品・戦い・遊びは ぬく）。その 場面の しるしは、まだ 立って いない ことに して 作る
//   fn.late … 台本が「call」だけの 場面の、後で 見る 形
export function laterSteps(world, s, id) {
  const fn = SCRIPTS[id]?.late || SCRIPTS[id]?.raw || SCRIPTS[id]; if (!fn) return [];
  const hide = new Set([LATER[id]]), real = scriptCtx(s, s, world), x = Object.create(real, { flag: { value: (f) => !hide.has(f) && real.flag(f) } });
  const ok = (c) => { try { return !!c(x, null); } catch { return false; } };
  let steps = [];
  const flagsIn = (l) => l.flatMap((st) => (st[0] === 'flag' ? [st[1]] : st[0] === 'if' ? [...flagsIn(st[2] || []), ...flagsIn(st[3] || [])] : st[0] === 'choice' || st[0] === 'choiceFree' ? st[3].flatMap((q) => flagsIn(q || [])) : []));
  for (let i = 0; i < 4; i++) { steps = fn(x) || []; const n = hide.size; for (const f of flagsIn(steps)) hide.add(f); if (hide.size === n) break; }
  const show = (l) => (l || []).flatMap((st) => {
    if (st[0] === 'if') return show(ok(st[1]) ? st[2] : st[3]);
    if (st[0] === 'choice' && JSON.stringify(st[3]).includes('["teleport"') && !JSON.stringify(st[3]).includes('["say"')) return []; // 「乗る／待つ」など、行くだけの えらぶ 所は 出さない
    if (st[0] === 'choice' || st[0] === 'choiceFree') return [[st[0], st[1], st[2], st[3].map(show), ...st.slice(4)]];
    return st[0] === 'teleport' || (SHOW_ONLY.has(st[0]) && !SKIP.has(st[0])) ? [st] : [];
  });
  return show(steps);
}
const saysIn = (l) => l.filter((st) => st[0] === 'say').length;
export function laterRun(world, s, id) {
  const steps = laterSteps(world, s, id), off = ['call', () => { delete s.char.flags[lateFlag(id)]; world.markDirty(); }];
  if (saysIn(steps) < 2 && steps.length < 40) { off[1](); return false; } // 文の ない 長い 場面（一番 奥の ゆりかご）は 見せる
  const back = [s.map, s.x, s.y, s.dir || 'down'], ids = [...new Set(steps.filter((st) => st[0] === 'actor').map((st) => st[1]))], npc = [...new Set(steps.filter((st) => st[0] === 'hideNpc').map((st) => st[1]))];
  const end = [['fade', 'out'], ...ids.map((k) => ['remove', k]), ...npc.map((k) => ['hideNpc', k, false]), ['showMon', null], ['look'], ['night'], ['guestHide', false], ['teleport', ...back], ['fade', 'in'], ['bgm', 'resume']];
  new ScriptRun(world, s, [s], [['choice', 'ここで、家族が先に見た場面がある。\n話だけ、見る？', ['見る', '後で', '見ない'], [[...steps, ...end, off], [['call', () => { (s.laterNo ||= {})[id] = s.map; }]], [off]]]], { owner: s, again: true }).start();
  return true;
}
let mapsOf = null;
const placeOf = (id) => {
  if (!mapsOf) { mapsOf = new Map(Object.entries(LATER_AT).map(([k, m]) => [k, new Set([m])])); for (const m of Object.values(MAPS)) for (const t of [...(m.triggers || []), ...(m.npcs || []), ...(m.actions || [])]) if (LATER[t.script]) (mapsOf.get(t.script) || mapsOf.set(t.script, new Set()).get(t.script)).add(m.id); }
  return mapsOf.get(id) || new Set();
};
const LIST = Object.keys(LATER);
function laterCheck(world, s) {
  const c = s.char, p = partyOf(world, s);
  if ((p && p.leader !== s.id) || c.soloPos) return; // 今は ほかの 人の 物語の 中
  for (const id of LIST) {
    if (!c.flags[lateFlag(id)] || screenOld(s, id)) continue; // 画面が 古い 間は、印だけ のこして おく
    if (s.laterNo?.[id]) { if (s.laterNo[id] === s.map) continue; delete s.laterNo[id]; }
    if (placeOf(id).has(s.map) && laterRun(world, s, id)) return;
  }
}

const free = (s) => s.inWorld && !s.busy && !s.battleId && !s.flying && !s.away && !s.hidden && !s.napping && !readingResult(s);
// world.js の tick から
export function tickOwnerSees(world) {
  const now = world.now(); if (world.ownerSeesAt > now) return; world.ownerSeesAt = now + 400;
  for (const [key, e] of [...waitsOf(world)]) {
    const s = world.sessions.get(e.sid), o = world.sessions.get(e.oid), fn = SCRIPTS[e.id];
    if (!s || !o || !fn?.sees || s === o || !s.partyId || partyOf(world, s)?.leader !== o.id || now - e.at > FORGET) { world.ownerWaits.delete(key); continue; }
    if (s.map !== e.map || Math.hypot(s.x - e.x, s.y - e.y) > NEAR) continue;
    e.at = now;
    if (!free(s) || [...world.runs.values()].some((r) => r.owner === o && r.meta.scriptId === e.id)) continue;
    const st = ownerState(world, s, o); if (st !== e.st) { e.st = st; e.since = now; }
    if (st === 'ok' ? readingResult(o) || o.flying : verdict(world, s, e.id, fn, o) !== 'ask') continue;
    if (st === 'ok') world.ownerWaits.delete(key);
    const m = MAPS[s.map], has = world.hasFlagFn(s); // まだ 同じ 線・人から 始められる
    if ([...(m.triggers || []), ...(m.npcs || []), ...(m.actions || [])].some((t) => t.script === e.id && condOk(t.show, has))) runScript(world, s, e.id);
  }
  for (const s of world.sessions.values()) if (s.char && free(s)) laterCheck(world, s);
}
