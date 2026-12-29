// 謎解きの扉の「途中からの続き」の 記録（自動。脱出ゲームと 名探偵、どの ★も・練習も）。開く・続きに する 所は mystery.js
//   ・書く 時 … 進んだ 時（EVERY に 1回まで）・やめた 時・みんな 切れた 時・サーバーが 終わる 時。勝ったら、中に いた 人の 名前を 外す（その 続きの ごほうびは 1人 1回。いなかった 人の 続きは のこる）
//   ・置き場所 … world.myStore（server/mystery-file.js。家族の セーブとは べつの ファイル）。無い 時は、世界が 動いて いる 間だけ おぼえる
//   ・犯人や 答えが 入って いる。画面へは rowsOf の 1行（いつ・どこまで・だれと）しか 送らない
//   1つ = { v 形の 番号, id, game, star, prac, at 書いた 時こく, ms 遊んだ 時間, who [[charId, 名前]], wh { charId: どこまで }, st 中み（enc） }
import { fdInside } from './family-dungeon.js';

export const FORM = 1; // 形を かえたら ふやす（前の 形の 物は「開けない」と 知らせて、最初から）
export const MAX_KEEP = 40;
const EVERY = 3000, SLOW = 30000; // 進んで いない 時は、遊んだ 時間だけ たまに
// 進んだ かを 見る 時に 数えない 物（時計・立って いる 所）
const CLOCKS = new Set(['stall', 't', 'late', 'left', 'why', 'clock', 'wait', 'walk', 'plate', 'bad']);

// ───── ふつうの 文字に 直せない 物（Map・Set・undefined・Infinity）も、そのまま もどる 形 ─────
export function enc(v) {
  if (v === undefined) return { $: 'u' };
  if (typeof v === 'number' && !Number.isFinite(v)) return { $: 'n', v: String(v) };
  if (v === null || ['string', 'number', 'boolean'].includes(typeof v)) return v;
  if (Array.isArray(v)) return Array.from(v, enc);
  if (v instanceof Map) return { $: 'm', v: [...v].map(enc) };
  if (v instanceof Set) return { $: 's', v: [...v].map(enc) };
  const p = Object.getPrototypeOf(v);
  if (typeof v !== 'object' || (p !== Object.prototype && p !== null)) throw new Error('記録できない物');
  const o = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]));
  return Object.hasOwn(v, '$') ? { $: 'o', v: o } : o;
}
export function dec(v) {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(dec);
  const all = (o) => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, dec(x)]));
  switch (v.$) {
    case undefined: return all(v);
    case 'u': return undefined;
    case 'n': return Number(v.v);
    case 'm': return new Map(v.v.map(dec));
    case 's': return new Set(v.v.map(dec));
    case 'o': return all(v.v);
    default: throw new Error('知らない形');
  }
}

// ───── 棚 ─────
const good = (r) => !!r && typeof r === 'object' && typeof r.id === 'string' && ['escape', 'case'].includes(r.game) && Number.isInteger(r.star) && Number.isFinite(r.at) && Array.isArray(r.who) && r.who.length > 0 && r.who.every((w) => Array.isArray(w) && typeof w[0] === 'string');
function shelf(world) {
  if (world.myRecs) return world.myRecs;
  const m = (world.myRecs = new Map());
  try { for (const r of JSON.parse(world.myStore?.load?.() || '{}').list || []) if (good(r)) m.set(r.id, { ...r, st: null, text: JSON.stringify(r) }); } catch { /* 読めない 時は、記録なし */ }
  return m;
}
function write(world) { try { world.myStore?.save?.(`{"list":[${[...shelf(world).values()].map((r) => r.text).join(',')}]}`); } catch { /* 遊びは 止めない */ } }
function put(world, r) {
  const m = shelf(world), { st, ...head } = r; m.delete(r.id); m.set(r.id, { ...head, text: JSON.stringify({ ...head, st }) });
  const max = world.myStore?.max || MAX_KEEP;
  if (m.size > max) { const live = new Set([...(world.fdRuns?.values() || [])].map((x) => x.rid)); for (const x of [...m.values()].filter((q) => !live.has(q.id)).sort((a, b) => a.at - b.at).slice(0, m.size - max)) m.delete(x.id); }
  write(world);
}
export const recOf = (world, id) => shelf(world).get(id) || null;
export const bodyOf = (r) => dec(JSON.parse(r.text).st);
export function dropRec(world, id) { if (id && shelf(world).delete(id)) write(world); }
// その 人だけ 名前を 外す（いっしょに 遊んだ 人の 続きは のこる）
export function outOf(world, id, charId) {
  const r = recOf(world, id); if (!r) return;
  const who = r.who.filter(([x]) => x !== charId); if (who.length === r.who.length) return; if (!who.length) { dropRec(world, id); return; }
  const wh = { ...r.wh }; delete wh[charId]; put(world, { ...r, text: undefined, who, wh, st: JSON.parse(r.text).st });
}

// ───── 書く ─────
const ended = (world, run) => !!run.hall || !run.st || run.st.ph === 'won' || !!run.st.outro || !world.fdRuns?.has(run.id);
let seq = 0;
// body … st から のこす 物 ／ where … (id) → どこまで
export function keepNow(world, run, { body, where }, slow = true) {
  if (ended(world, run)) return false;
  try {
    const now = world.now(), st = enc(body(run.st)), sig = JSON.stringify([st, [...run.ids]], (k, v) => (CLOCKS.has(k) ? undefined : v));
    if (!slow && sig === run.keepSig) return true;
    run.rid ||= `m${now.toString(36)}-${(seq += 1).toString(36)}`; run.keepSig = sig; run.keepT = now;
    const who = new Map(recOf(world, run.rid)?.who || []); for (const s of fdInside(world, run)) who.set(s.charId, s.char.name);
    if (!who.size) return false;
    put(world, { v: FORM, id: run.rid, game: run.game, star: run.star, prac: run.prac ? 1 : 0, at: now, ms: Math.max(0, now - run.t0), who: [...who], wh: Object.fromEntries([...who.keys()].map((id) => [id, where(id)])), st });
    return true;
  } catch (e) { if (!run.keepBad) world.log?.('mystery save', e); run.keepBad = 1; return false; }
}
// 毎こま。だれも いない（切れて いる）間は、遊んだ 時間に 入れない
export function keepTick(world, run, inn, how) {
  const now = world.now(), on = inn.some((s) => !s.away), was = run.keepOn;
  if (!on && run.keepAt !== undefined) run.t0 += Math.max(0, now - run.keepAt);
  run.keepAt = now; run.keepOn = on;
  if (ended(world, run)) { forget(world, run); return; }
  if (was && !on) keepNow(world, run, how); // みんな いなく なった
  else if (on && !(Math.abs(now - (run.keepLook ?? -EVERY)) < EVERY)) { run.keepLook = now; keepNow(world, run, how, Math.abs(now - (run.keepT || 0)) >= SLOW); }
}
// 勝った: 中に いる 人（切れて いる 人も）の 名前を 外す。先に rid を はなす（この 冒険は もう 書かない）。後から 宝箱の 部屋へ 入った 人も 外す ように、wonId は おぼえて おく
export function forget(world, run) {
  if (run.rid) { run.wonId = run.rid; run.rid = null; }
  if (run.wonId) for (const s of fdInside(world, run)) outOf(world, run.wonId, s.charId);
}

// ───── 扉の 前で 見せる 1行 ─────
const two = (n) => String(n).padStart(2, '0');
function when(at) { const d = new Date(at + 9 * 3600000); return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日 ${d.getUTCHours()}:${two(d.getUTCMinutes())}`; }
export const liveRun = (world, id) => [...(world.fdRuns?.values() || [])].find((r) => r.rid === id && !ended(world, r) && fdInside(world, r).length) || null;
// star 0 … どの ★も
export function rowsOf(world, charId, game, star, prac) {
  return [...shelf(world).values()].filter((r) => r.game === game && (!star || r.star === star) && !!r.prac === !!prac && r.who.some(([id]) => id === charId)).sort((a, b) => b.at - a.at).map((r) => {
    const live = liveRun(world, r.id), mates = r.who.filter(([id]) => id !== charId).map(([, n]) => n);
    return { id: r.id, star: r.star, line: live ? `${r.wh?.[charId] || ''}　今、${fdInside(world, live).map((s) => s.char.name).join('・')}が中にいる` : `${when(r.at)}　${mates.length ? `${mates.join('・')}と` : '1人で'}　${r.wh?.[charId] || ''}` };
  });
}
