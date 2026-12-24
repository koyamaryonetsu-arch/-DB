// 第144回: 本当の 入手順（家族の ねがい「2個目に 手に 入れた 物も、入手順に 反映してほしい」）
//
// c.got = [品の id, …] … さいごに 手に 入れた じゅん（うしろほど 新しい。1つの 品は 1回だけ）
//   ・新しく なるのは 本当に 手に 入れた 時だけ（拾う・買う・もらう・作る・きたえて 別の 物に なる・当たる。stats.js の addItem）
//   ・外す・入れかえる・さいきょう装備・預かり所の 出し入れ・使って へる では かわらない（stats.js の returnItem）。装備して いる 間も おぼえて いる
//   ・ふくろの ならび（c.items）とは 別に 持つので、装備して ふくろから なくなっても 忘れない
//   ・前の セーブ（ない 時）は 今の ならびから 作る: 装備して いる 物 → 預けて いる 物 → ふくろの じゅん（gotDefault）
//   ・きたえた 物（'sword+1'）は べつの 品。見た目装備は もとの 品ごとに いちばん 新しい 物で 見る（gotRank の base）
//   ・自分の キャラだけ（仲間の 装備も 持ち主の got で おぼえる）
import { SLOTS } from './data/items.js';

const wornIds = (ch) => SLOTS.map((s) => ch?.equip?.[s]).filter((id) => typeof id === 'string' && id);
const listIds = (list) => (Array.isArray(list) ? list : []).filter((e) => e && typeof e.id === 'string' && e.n > 0).map((e) => e.id);
const people = (c) => [c, ...[...(Array.isArray(c.companions) ? c.companions : []), ...(Array.isArray(c.storage) ? c.storage : [])].map((e) => e?.char)];
// かさなった 物は うしろを のこす
const lastOnly = (ids) => {
  const seen = new Set();
  const out = [];
  for (let i = ids.length - 1; i >= 0; i--) if (!seen.has(ids[i])) { seen.add(ids[i]); out.push(ids[i]); }
  return out.reverse();
};

// 記録の ない 時の じゅん（持って いる 物 ぜんぶ）
export function gotDefault(c) {
  return lastOnly([...people(c).flatMap(wornIds), ...listIds(c.bank?.items), ...listIds(c.items)]);
}

// 手に 入れた（stats.js の addItem から）。id の ない 入れ物（さいきょう装備の 見こみの ふくろ など）には 作らない
export function noteGot(c, id) {
  if (!Array.isArray(c.got)) {
    if (!c.id) return;
    c.got = gotDefault(c);
  }
  if (c.got[c.got.length - 1] === id) return;
  const i = c.got.indexOf(id);
  if (i >= 0) c.got.splice(i, 1);
  c.got.push(id);
}

// 形だけ かわった（形を かえる 武器）: 前の 物の じゅんを そのまま
export function renameGot(c, from, to, keepFrom = false) {
  if (!Array.isArray(c?.got) || from === to) return;
  const i = c.got.indexOf(from);
  if (i < 0) return;
  c.got.splice(keepFrom ? i + 1 : i, keepFrom ? 0 : 1, to);
  c.got = lastOnly(c.got);
}

// セーブの 手直し（world/save.js の repairChar）: もう ない 物を すて、記録に ない 物は いちばん 古い 物に する
export function repairGot(c) {
  const have = gotDefault(c);
  const old = Array.isArray(c.got) ? c.got.filter((x) => typeof x === 'string') : [];
  const set = new Set(have), known = new Set(old);
  c.got = [...have.filter((id) => !known.has(id)), ...lastOnly(old.filter((id) => set.has(id)))];
}

// id → 新しさ（大きいほど 新しい。記録に ない 物は -1）。base … 品の id を まとめる（見た目装備: もとの 品）
export function gotRank(c, base = (id) => id) {
  const m = new Map();
  (Array.isArray(c?.got) ? c.got : gotDefault(c || {})).forEach((id, i) => m.set(base(id), i));
  return (id) => m.get(id) ?? -1;
}

// ids を 入手順に（はじめは 新しい 物が 上。old なら 古い 物が 上）
export function byGot(c, ids, old = false) {
  const rank = gotRank(c);
  const pos = new Map(ids.map((id, i) => [id, i]));
  const list = [...ids].sort((a, b) => rank(a) - rank(b) || pos.get(a) - pos.get(b));
  return old ? list : list.reverse();
}

// データ合わせ（world/merge.js）: あとで 遊んだ ほうの じゅんを もとに、それぞれで ふえた 物を うしろへ
//   grew(side) … わかれて から ふえた 品か（id => bool）
export function mergeGot(first, later, grewFirst, grewLater) {
  const A = Array.isArray(first) ? first : [], B = Array.isArray(later) ? later : [];
  return lastOnly([...A, ...B, ...A.filter(grewFirst), ...B.filter(grewLater)]);
}

// ───── 引っこしの コード（world/transfer.js）: gotDefault の 何番めか に する。同じ ならびなら 書かない ─────
//   数 n（0 から）… その 品 / -k … つづきの k こ / 文字 … ならびに ない 品
export function slimGot(c) {
  const g = c?.got;
  if (!Array.isArray(g)) return g;
  const base = gotDefault(c);
  if (JSON.stringify(base) === JSON.stringify(g)) return undefined;
  const at = new Map(base.map((id, i) => [id, i]));
  const out = [];
  let prev = null;
  for (const id of g) {
    const i = at.get(id);
    if (i === undefined) { out.push(id); prev = null; continue; }
    if (prev !== null && i === prev + 1) {
      if (out[out.length - 1] < 0) out[out.length - 1]--;
      else out.push(-1);
    } else out.push(i);
    prev = i;
  }
  return out;
}
export function unslimGot(c) {
  if (!Array.isArray(c?.got)) return undefined;
  const base = gotDefault(c);
  const out = [];
  let at = null;
  for (const x of c.got) {
    if (typeof x === 'string') { out.push(x); at = null; } else if (Number.isInteger(x) && x >= 0 && x < base.length) out.push(base[(at = x)]);
    else if (Number.isInteger(x) && x < 0 && at !== null) for (let k = 0; k < -x && at + 1 < base.length; k++) out.push(base[++at]);
  }
  return out;
}

// 手に 入れた 時（at）の ある 物（宝の地図・卵）を 入手順に。はじめは 新しい 物が 上。同じ 時は あとから 入った ほうが 新しい
export function byAt(list, old = false) {
  const l = (Array.isArray(list) ? list : []).map((e, i) => [Number(e?.at) || 0, i, e]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
  return old ? l : l.reverse();
}
