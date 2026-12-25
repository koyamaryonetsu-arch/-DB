// 第5部 第2・3章の 大きな 見せ場: 始まる 前に、まだ 来ていない 家族を 呼べる（前は 1つ前の 地図に いる 間に 始まって、おくれた 人の 画面には 1行も 出なかった）※ ネタバレ注意
//   ・「まだ、来ていない家族がいる。○○へ、呼ぶ？」［呼んで、待つ／先に見る］。みんな 同じ 地図に いる 時・1人の 時は 何も 聞かない（前と 同じ）
//   ・待たない 人: ほかの 世界へ 飛んで いる（手伝いの 人が 町へ もどった 時に、リーダーを 止めない）・画面が 古くて この 章に 入れない・通信が 切れて いる・画面を 閉じて いる（寝て いる）・2つの 山で となりの 山を 進めて いる
//   ・聞いて いる 間は、まだ 場面は 始まって いない（steps.asking。world/scripts.js）。答えた あとに、しるしと、だれが いるかを 見直して 始める
//   ・呼ばれた 人は「行く／後で行く」を 自分で えらぶ。戦い・場面・空の 上など 手が はなせない 人には 知らせ だけ
import { partyOf } from './party.js';
import { MAPS } from '../maps/index.js';
import { screenOld } from '../screen-maps.js';

export const HOLD = 15000; // 広い 所で 始まる 場面: 呼んでから、つぎに 聞く まで
export const NO_ASK = 60000; // 遊びの 終わりに 始まる 場面: 「後で行く」と 答えた 家族を、つぎに 呼ぶか 聞く まで（その 間は「先に見る」と 同じ）
// s と いっしょの パーティーで、別の 地図に いる 家族（待てる 人だけ）
export const farFamily = (world, owner, s, skip = null, away = false) => { // away … ほかの 世界の 人も（知らせ だけ）
  const p = world && s ? partyOf(world, s) || partyOf(world, owner) : null; if (!p) return [];
  return [...new Set(p.members)].map((id) => world.sessions.get(id)).filter((m) => m && m !== s && m.inWorld && !m.away && !m.napping && !m.hidden && !screenOld(m, s.map) && m.map !== s.map && (away || MAPS[m.map]?.c15) && !skip?.(m));
};
const busyOf = (m) => m.busy || m.flying || m.battleId || !MAPS[m.map]?.c15;
export function inviteFamily(run, { place, to, skip, no = () => {} }) {
  const { world: w, init: s } = run, name = s.char.name, map = s.map;
  for (const m of farFamily(w, run.owner, s, skip, true)) {
    if (busyOf(m)) { w.send(m, { t: 'toast', text: `${name}が、${place}で待っている。\n手があいたら、行ってみよう` }); continue; }
    const go = ['call', async (r) => { const q = to || (s.map === map && w.sessions.has(s.id) ? [Math.floor(s.x), Math.floor(s.y), s.dir || 'up'] : null); if (q) await r.runSteps([['fade', 'out'], ['teleport', map, ...q], ['fade', 'in']]); }];
    new run.constructor(w, m, [m], [['choice', `${name}が、${place}で呼んでいる。`, ['行く', '後で行く'], [[go], [['call', () => no(m)]]]]], { owner: run.owner }).start();
  }
}
const ask = (place, yes, no) => ['choice', `まだ、来ていない家族がいる。${place}へ、呼ぶ？`, ['呼んで、待つ', '先に見る'], [yes, no]];
const say = (t) => ['say', null, t];

// 歩いて 始まる 場面（台本）を つつむ。o … { place 場所の 言葉（人の 所で かわる 時は 関数）, at 待つ 所 [x, y, 向き]（線を ふんで 始まる 場面。人の 所を 見て 決める 時は 関数）, to 呼ばれた 人の 着く 所, skip 待たない 人（x を もらう）, off まだ 始まらない 時（聞かない） }
//   at が ない 場面（広い 所で 始まる）は、その場で 待つ。HOLD の 間は 始まらない・みんな 来たら すぐ 始まる
const holds = new WeakMap(); // 世界 → 場面 id → 待って いる 時こくまで（セーブには のこさない）
export function withCall(id, old, o) {
  const f = (x) => {
    const steps = old(x), { world, s, owner } = x.here || {};
    if (!steps?.length || !world || o.off?.(x)) return steps;
    const skip = o.skip?.(x) || null, h = holds.get(world) || holds.set(world, new Map()).get(world), key = `${id}|${owner.charId}`;
    if (!farFamily(world, owner, s, skip).length) { h.delete(key); return steps; }
    const at = typeof o.at === 'function' ? o.at(s, x) : o.at, to = o.to || at || null, place = typeof o.place === 'function' ? o.place(s) : o.place;
    if (!at && h.get(key) > world.now()) return [];
    const call = ['call', (run) => { if (!at) h.set(key, world.now() + HOLD); inviteFamily(run, { place, to, skip }); }];
    // 始める 前の 見直し: 聞いて いる 間に 着いた 家族も いっしょに・もう しるしが 立って いたら 始めない
    const scene = [...steps], begin = ['if', (q, run) => { if (run) { run.asking = false; run.gatherNear(); } scene.splice(0, scene.length, ...(old(q) || [])); return !!scene.length; }, scene];
    const wait = [call, say(at ? '家族を呼んだ。\nそろったら、先へ進もう。' : '家族を呼んだ。\n来るまで、少し待とう。'), ...(at ? [['teleport', s.map, ...at]] : [])];
    // 「呼んで、待つ」と 答えた 時に、もう みんな 着いて いたら、すぐ 始める
    return Object.assign([ask(place, [['if', () => farFamily(world, owner, s, skip).length > 0, wait, [begin]]], [begin])], { asking: true });
  };
  return Object.assign(f, old);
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
