// 第5部 第2章（第157回 物語の 係）: 2つの 山の「受け渡し」（渡し台）※ ネタバレ注意（docs/plan-part5-ch2.md の 0・2）
//   火の 山では「消えない火種」、氷の 山では「とけない氷」が 手に 入る。渡し台に 置くと、相手の 山の 渡し台に 出る（家族の だれの 物でも 使える）
//   ・物は 家族の 世界に 1つずつの 記録（world.data.pass16）。かわるのは「今 どこに あるか」だけ ＝ 消えない・2つに ならない
//       { n … つぎの 番号, l: [{ i 番号, k 'ice'|'ember', at 'send'|'table'|'have', who 持って いる 人の id, by 置いた 人の 名前（相棒なら ''）, t 時こく }] }
//       send … 作った 人が 持って いる → table … 相手の 山の 台の 上 → have … 受けとった 人が 持って いる → 使う（記録が 消えて、同じ 時に 進みの 印が つく）
//   ・持って いる 人の セーブには 何も 書かない（通信が 切れても、引っこし・スマホとの 合わせを しても、ふえない・へらない）
//   ・相手が いない・送って こない 時は、少し まつと 相棒が 運んで くる（ここでは 作る だけ。待つ 時間は 場面 qv-scenes-c16.js が はかる）
export const KIND16 = { ice: { name: 'とけない氷', to: 'fire' }, ember: { name: '消えない火種', to: 'ice' } };
export const SIDE16 = { fire: { gets: 'ice', gives: 'ember', name: '火の山', maps: 'c16b_' }, ice: { gets: 'ember', gives: 'ice', name: '氷の山', maps: 'c16c_' } };
export const MAX16 = 8; // 1つの しゅるいで、とちゅうの 物の 上限（作る人が ことわる。置くのは ことわらない）
const AT = new Set(['send', 'table', 'have']);

const EMPTY = { n: 1, l: [] };
// 読んだ セーブを 正しい 形に（こわれた 記録は すてる・同じ 番号は 1つ・持ち主の いない 物は 台の 上へ・1人が 持つのは 1つ）
export function cleanPass16(raw, chars = null) {
  const out = { n: 1, l: [] }, seen = new Set(), hand = new Set();
  for (const e of Array.isArray(raw?.l) ? raw.l : []) {
    if (!e || !Object.hasOwn(KIND16, e.k) || !AT.has(e.at) || !Number.isInteger(e.i) || e.i < 1 || seen.has(e.i)) continue;
    seen.add(e.i);
    const it = { i: e.i, k: e.k, at: e.at, by: typeof e.by === 'string' ? e.by.slice(0, 20) : '', t: Number.isFinite(e.t) ? e.t : 0 };
    if (it.at !== 'table') {
      if (typeof e.who === 'string' && (!chars || Object.hasOwn(chars, e.who)) && !hand.has(e.who)) { it.who = e.who; hand.add(e.who); } else it.at = 'table';
    }
    out.l.push(it);
  }
  out.n = Math.max(Number.isInteger(raw?.n) ? raw.n : 1, 1, ...out.l.map((e) => e.i + 1));
  return out;
}
const box = (world) => {
  if (world.pass16of !== world.data.pass16 || !world.data.pass16) {
    if (!world.data.pass16) return EMPTY; // まだ だれも 使って いない 世界には 何も 書かない
    world.pass16of = world.data.pass16 = cleanPass16(world.data.pass16, world.data.characters);
  }
  return world.data.pass16;
};
const own = (world) => { if (!world.data.pass16) world.pass16of = world.data.pass16 = { n: 1, l: [] }; return box(world); };
const kept = (world) => { world.markDirty(); world.saveNow?.({ urgent: true }); };

export const inHand16 = (world, s) => box(world).l.find((e) => e.at !== 'table' && e.who === s.charId) || null;
export const onTable16 = (world, side) => box(world).l.filter((e) => e.at === 'table' && e.k === SIDE16[side].gets);
export const count16 = (world, k) => box(world).l.filter((e) => e.k === k && e.at !== 'have').length;
// 作る 人（火を ともす 竜・氷の かまど）から もらう。もう 作った 物を 持って いる・台が いっぱいなら だめ（受けとった 物が 手に 残って いたら、台に もどして から）
export function make16(world, s, k) {
  if (inHand16(world, s)?.at === 'send') return { ok: false, why: 'hand' };
  if (count16(world, k) >= MAX16) return { ok: false, why: 'full' };
  back16(world, s);
  const b = own(world), it = { i: b.n++, k, at: 'send', who: s.charId, by: s.char.name, t: world.now() };
  b.l.push(it); kept(world);
  return { ok: true, it };
}
// 渡し台に 置く → 相手の 山の 台に 出る
export function send16(world, s) {
  const it = inHand16(world, s);
  if (it?.at !== 'send') return null;
  it.at = 'table'; it.by = s.char.name; it.t = world.now(); delete it.who; kept(world);
  return it;
}
// 台から とる（いちばん 早く とどいた 物。同時に 手を のばしても 1人だけ）
export function take16(world, s, side) {
  if (inHand16(world, s)) return null;
  const it = onTable16(world, side)[0];
  if (!it) return null;
  it.at = 'have'; it.who = s.charId; kept(world);
  return it;
}
// 台に もどす（受けとった 物を、ほかの 人に）
export function back16(world, s) {
  const it = inHand16(world, s);
  if (it?.at !== 'have') return null;
  it.at = 'table'; delete it.who; kept(world);
  return it;
}
// 使う（作った 人が 自分で 山を こえて 持って いっても よい）。done … 進みの 印を つける（記録が 消えるのと 同じ 時に ＝ セーブの 中で ずれない）
export function use16(world, s, k, done) {
  const b = box(world), it = inHand16(world, s);
  if (it?.k !== k) return false;
  b.l.splice(b.l.indexOf(it), 1); done?.(); kept(world);
  return true;
}
// 相棒が 運んで くる: この 山で 今 使える 物（台の 上・この 山に いる 人の 手の 中）が ない 時だけ 1つ
// この 山に いる 人が、受けとって 手に 持って いる 物（[持って いる 人, …]）
export const held16 = (world, side) => box(world).l.filter((e) => e.k === SIDE16[side].gets && e.at === 'have').map((e) => [...world.sessions.values()].find((s) => s.charId === e.who && s.inWorld && !s.away && s.map?.startsWith(SIDE16[side].maps))).filter(Boolean);
//   idle … 受けとった まま ずっと 動かない 人（id の Set）。その 人の 物は、ない のと 同じに 数える
export function lack16(world, side, idle = null) {
  const k = SIDE16[side].gets, live = new Set([...world.sessions.values()].filter((s) => s.inWorld && !s.away && s.map?.startsWith(SIDE16[side].maps)).map((s) => s.charId));
  return !box(world).l.some((e) => e.k === k && (e.at === 'table' || (live.has(e.who) && !(e.at === 'have' && idle?.has(e.who)))));
}
export function buddyBring16(world, side, idle = null) {
  if (!lack16(world, side, idle)) return null;
  const b = own(world), it = { i: b.n++, k: SIDE16[side].gets, at: 'table', by: '', t: world.now() };
  b.l.push(it); kept(world);
  return it;
}
