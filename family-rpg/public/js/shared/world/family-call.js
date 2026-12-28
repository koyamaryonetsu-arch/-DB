// 第5部 第2・3章の 大きな 見せ場: 始まる 前に、まだ 来ていない 家族を 呼べる（前は 1つ前の 地図に いる 間に 始まって、おくれた 人の 画面には 1行も 出なかった）※ ネタバレ注意
//   ・「まだ、来ていない家族がいる。○○へ、呼ぶ？」［呼んで、待つ／先に見る］。みんな 同じ 地図に いる 時・1人の 時は 何も 聞かない（前と 同じ）
//   ・物語の リーダー（しるしの 立つ 人）だけは、町や べつの 大地に いても 呼べる（ルーラも 使えない 所に いる 時は 知らせ だけ。world/owner-sees.js）
//   ・待たない 人: ほかの 世界へ 飛んで いる（手伝いの 人が 町へ もどった 時に、リーダーを 止めない）・画面が 古くて この 章に 入れない・通信が 切れて いる・画面を 閉じて いる（寝て いる）・2つの 山で となりの 山を 進めて いる
//   ・聞いて いる 間は、まだ 場面は 始まって いない（steps.asking。world/scripts.js）。答えた あとに、しるしと、だれが いるかを 見直して 始める
//   ・呼ばれた 人は「行く／後で行く」を 自分で えらぶ。戦い・場面・空の 上など 手が はなせない 人には 知らせ だけ
import { askLetGo } from './ask-free.js';
import { partyOf } from './party.js';
import { MAPS } from '../maps/index.js';
import { screenOld } from '../screen-maps.js';
import { noRuraText } from '../data/warp-kinds.js';
import { ownerState, pendOwner } from './owner-state.js';

export const HOLD = 15000; // 広い 所で 始まる 場面: 呼んでから、つぎに 聞く まで
export const NO_ASK = 60000; // 遊びの 終わりに 始まる 場面: 「後で行く」と 答えた 家族を、つぎに 呼ぶか 聞く まで（その 間は「先に見る」と 同じ）
const inStory = (m) => { const at = MAPS[m.map]; return !!(at?.c15 || at?.c18); }; // 第5部の 大地・第6部の 嵐の 内側
// s と いっしょの パーティーで、別の 地図に いる 家族（待てる 人だけ）
export const farFamily = (world, owner, s, skip = null, away = false, id = null) => { // away … ほかの 世界の 人も（知らせ だけ）
  const p = world && s ? partyOf(world, s) || partyOf(world, owner) : null; if (!p) return [];
  return [...new Set(p.members)].map((id) => world.sessions.get(id)).filter((m) => m && m !== s && m.inWorld && !m.away && !m.napping && !m.hidden && !screenOld(m, s.map) && !screenOld(m, id) && m.map !== s.map && (away || m === owner || inStory(m)) && !skip?.(m));
};
const cantLeave = (m) => { const at = MAPS[m.map]; return !at || at.noEscape || at.past || noRuraText(at, m.char.flags); };
const busyOf = (w, m, owner, all) => m.flying || m.battleId || (!inStory(m) && ((m !== owner && !all) || cantLeave(m))) || !askLetGo(w, m);
export function inviteFamily(run, { place, to, skip, only = null, all = false, no = () => {}, id = null }) {
  const { world: w, init: s } = run, name = s.char.name, map = s.map;
  for (const m of farFamily(w, run.owner, s, skip, true, id)) {
    if (only && m !== only) continue;
    if (busyOf(w, m, run.owner, all)) { w.send(m, { t: 'toast', text: `${name}が、${place}で待っている。\n手があいたら、行ってみよう` }); continue; }
    const go = ['call', async (r) => { const q = to || (s.map === map && w.sessions.has(s.id) ? [Math.floor(s.x), Math.floor(s.y), s.dir || 'up'] : null); if (q) await r.runSteps([['fade', 'out'], ['teleport', map, ...q], ['fade', 'in']]); }];
    new run.constructor(w, m, [m], [['choice', `${name}が、${place}で呼んでいる。`, ['行く', '後で行く'], [[go], [['call', () => no(m)]]]]], { owner: run.owner }).start();
  }
}
const ask = (place, yes, no, need = false, later = []) => ['choice', `まだ、来ていない家族がいる。${place}へ、呼ぶ？`, ['呼んで、待つ', need ? '後にする' : '先に見る'], [yes, need ? later : no]];
const say = (t) => ['say', null, t];

// 歩いて 始まる 場面（台本）を つつむ。o … { place 場所の 言葉（人の 所で かわる 時は 関数）, at 待つ 所 [x, y, 向き]（線を ふんで 始まる 場面。人の 所を 見て 決める 時は 関数）, to 呼ばれた 人の 着く 所, skip 待たない 人（x を もらう）, off まだ 始まらない 時（聞かない）,
//   ownerOnly 呼ぶのは リーダーだけ, hold 待つ 時間（人に 話して 始まる 時は 0）, need リーダーが その場に いないと 始まらない（章の 一番 大きな 見せ場）,
//   all 町や べつの 大地に いる 家族も 呼ぶ（章の 最後の 場面）, free リーダーを 待たずに 家族だけで 動いて よい 時（x を もらう。船へ 登る だけ など） }
//   at が ない 場面（広い 所で 始まる）は、その場で 待つ。HOLD の 間は 始まらない・みんな 来たら すぐ 始まる
const holds = new WeakMap(); // 世界 → 場面 id → 待って いる 時こくまで（セーブには のこさない）
export function withCall(id, old, o) {
  const keep = o.hold ?? HOLD, key = (owner) => `${id}|${owner.charId}`;
  const f = (x) => {
    const steps = old(x), { world, s, owner } = x.here || {};
    if (!steps?.length || !world || o.off?.(x) || o.free?.(x)) return steps;
    const out = o.skip?.(x), need = !!f.needOwner, skip = out && ((m) => !(need && m === owner) && out(m)), h = holds.get(world) || holds.set(world, new Map()).get(world);
    const far = () => farFamily(world, owner, s, skip, !!o.all, f.sceneOf?.(x) || id).filter((m) => !o.ownerOnly || m === owner);
    if (!far().length) { h.delete(key(owner)); return steps; }
    const at = typeof o.at === 'function' ? o.at(s, x) : o.at, to = o.to || at || null, place = typeof o.place === 'function' ? o.place(s) : o.place;
    if (!at && h.get(key(owner)) > world.now()) return [];
    const call = ['call', (run) => { if (!at) h.set(key(owner), world.now() + keep); inviteFamily(run, { place, to, skip, only: o.ownerOnly ? owner : null, all: !!o.all, id: f.sceneOf?.(x) || id }); }];
    // リーダーが まだ 見られない（手が ふさがって いる・画面を 閉じた・まだ 遠い）。first …「先に見る」と 答えた
    const lacks = (run, first) => { const st = run && owner !== run.init && f.split && !(owner.map !== run.init.map && skip?.(owner)) ? ownerState(world, run.init, owner, run) : 'ok'; return st !== 'ok' && (need || !first || st === 'busy') && st; };
    // 始める 前の 見直し: 聞いて いる 間に 着いた 家族も いっしょに・もう しるしが 立って いたら 始めない
    const begin = (first) => { const scene = [...steps]; return ['if', (q, run) => {
      if (lacks(run, first)) { pendOwner(world, run.init, id, owner, true); return false; }
      if (run) { run.asking = false; run.gatherNear(); }
      scene.splice(0, scene.length, ...(old(q) || [])); return !!scene.length;
    }, scene]; };
    const wait = [call, say(at ? '家族を呼んだ。\nそろったら、先へ進もう。' : '家族を呼んだ。\n来るまで、少し待とう。'), ...(at ? [['teleport', s.map, ...at]] : [])];
    // 「呼んで、待つ」と 答えた 時に、もう みんな 着いて いたら、すぐ 始める
    return Object.assign([ask(place, [['if', () => far().length > 0, wait, [begin(false)]]], [begin(true)], need && owner !== s && far().includes(owner), at || !keep ? [] : [['call', () => { h.set(key(owner), world.now() + NO_ASK); }]])], { asking: true });
  };
  Object.assign(f, old, { raw: old, sees: o, calls: true, held: (world, owner) => holds.get(world)?.get(key(owner)) > world.now() });
  if (o.need) f.needOwner = true;
  return f;
}
// 遊びの 終わりに 始まる 場面（world/qv-scenes の tick から）。もどり値 true … まだ 始めない
export function qvCall(g, k, place) {
  const w = k.world, s = k.parts[0], st = g.st; if (!s || st.callSkip) return false;
  const no = (st.callNo ||= new Map()), left = (m) => no.get(m.charId) > w.now(); // 「後で行く」と 答えた ばかりの 人
  if (!farFamily(w, g.os, s, left).length) return false;
  if (st.callUntil > w.now()) return true;
  if (g.queue || k.parts.length !== g.people.length) return true; // 聞いて いる とちゅう
  k.all([ask(place, [['call', (run) => { st.callUntil = w.now() + HOLD; inviteFamily(run, { place, to: null, skip: left, no: (m) => { no.set(m.charId, w.now() + NO_ASK); w.send(s, { t: 'toast', text: `${m.char.name}は、後で来るって。\n先に進もう` }); } }); }], say('家族を呼んだ。\n来るまで、少し待とう。')], [['call', () => { st.callSkip = true; }]])], s);
  return true;
}
