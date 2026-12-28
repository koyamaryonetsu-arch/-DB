// 物語の リーダー（しるしの 立つ 人）が、今 その 場面を 見られるか・待って いる 場面の おぼえ（使う 所は world/owner-sees.js・world/family-call.js。ほかの 台本の ファイルは 読まない）
import { handsFree } from './ask-free.js';
const QUIET = 12000; // 何も とどかない（画面は 10びょうごとに 知らせを 送る）

const quiet = (o) => (o.away ? 0 : o.conn?.quietMs?.() || 0);
export const ownerGone = (world, o) => !!(o.away || o.hidden || o.napping || quiet(o) > QUIET);
export const goneFor = (world, o) => { const now = world.now(); return o.away ? now - (o.awayAt || 0) : o.hidden || o.napping ? now - (o.hiddenAt ?? -1e9) : quiet(o); };
// リーダーは 今、s の 所の 場面を 見られるか: 'ok' / 'busy' 同じ 地図で 手が ふさがって いる / 'gone' 画面を 閉じて いる / 'far' ほかの 地図
export function ownerState(world, s, o, run = null) {
  if (ownerGone(world, o)) return 'gone';
  if (o.map !== s.map) return 'far';
  return (!handsFree(world, o) && o.runId !== run?.id) || o.battleId || !o.inWorld ? 'busy' : 'ok';
}

// ───── 待って いる 場面（セーブには のこさない）─────
export const waitsOf = (world) => (world.ownerWaits ||= new Map());
const hint = (world, s, text) => { const now = world.now(); if (s.storyHintAt > now - 8000) return; s.storyHintAt = now; world.send(s, { t: 'toast', text }); };
const waitText = (st, name) => (st === 'gone' ? `${name}がもどるまで、少し待とう` : st === 'busy' ? `${name}の手があくまで、少し待とう` : `${name}が来たら、一緒に見よう`);
export function pendOwner(world, s, id, owner, tell = false) {
  const w = waitsOf(world), key = `${id}|${owner.charId}`, now = world.now(), e = w.get(key) || { id, since: now, no: 0 }, st = ownerState(world, s, owner);
  if (e.st !== st) { e.st = st; e.since = now; }
  Object.assign(e, { sid: s.id, oid: owner.id, map: s.map, x: s.x, y: s.y, at: now });
  w.set(key, e);
  if (tell) hint(world, s, waitText(st, owner.char.name));
  if (st === 'busy' && !e.told) { e.told = true; world.send(owner, { t: 'toast', text: `${s.char.name}が、話の前で待っているよ` }); }
  return e;
}
