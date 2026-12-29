// 第6部 第1章 第4幕の 台本の 小さな 道具（物語の 係。story-c18d.js・-doors.js・-out.js・-nest.js・-trunk.js・-top.js・-side.js・-play.js）※ ネタバレ注意
//   第1〜3幕の 道具（S・N・mark・hush・act・mv・gone・pic・voice・obj・place …）は そのまま ここから 出る。C が 幕の 線・K が この 幕の 小さな 印・W が 地図、C3・K3・W3 が 第3幕の 物
export { S, N, SP, NO, CZ, OR, KP, SV, DK, GM, RB, A, KA, B, KB, mark, hush, sfx, act, mv, gone, call, obj, toTime, NIGHT, DAY, NOW, pic, voice, names18, sp, no, hk, next, HN, KG, SE, ME, IS, KO, HH, TG, c, fadeOut, fadeIn, free, ask, lookAll, folk, SH, FK, PT, TW, HT, MD, NR, HZ, NM, MH, MA, set, tw, far, ship, place, swap, hideN, T4, at, kan, shopT, C as C3, K as K3, W as W3, M as M3 } from './story-c18c-kit.js';
import { act, call, pic, hush, sfx, NOW, DAY, toTime } from './story-c18c-kit.js';
import { C18D, C18D_MAP, C18D_TRACKS } from '../maps/c18d-flags.js';
import { C18D_MARK } from '../maps/c18d-names.js';
import { spr18d } from '../maps/c18d-looks.js';
import { cloth18 } from './story-c18a-kit.js';
import { MAPS, canStand } from '../maps/index.js';
import { gone, mv, sp, no, hk, lookAll, folk } from './story-c18c-kit.js';

export const C = C18D, K = C18D_MARK, W = C18D_MAP, M = C18D_TRACKS;
// 人（役者）: man('tokei', x, y, むき, 形, …)。絵は maps/c18d-looks.js
export const man = (id, x, y, dir = 'down', art = '', o) => act(id, spr18d(id, art), x, y, dir, o);
export const ku = (art, x, y, dir = 'down', o) => man('kuga', x, y, dir, art, o);
export const fu = (art, x, y, dir = 'right', o) => act('fu', `c18a_fuura${art}`, x, y, dir, o), siro = (art, x, y, dir = 'left', o) => act('sr', `c18d_shiro${art}`, x, y, dir, o);
export const prop = (id, k, x, y, o = {}) => act(id, `c18x_${k}`, x, y, 'down', { shadow: false, ...o });
export const shot = (k, ms, o) => [pic(`cut_d_${k}`, o), hush(ms)]; // 大写し（docs/part6-c18d-art.md）
export const rustle = sfx('c15b_rustle'), tap = sfx('c15c_tap'), cloth = sfx('c18a_cloth'), rin = sfx('c18a_rin'), creak = sfx('c18a_creak');
export const steps = (n, ms = 420) => Array.from({ length: n }, () => [tap, hush(ms)]).flat();
export const light = (t) => [toTime(t), call((run) => [run.owner === run.init ? NOW : DAY])]; // 手伝いの 人が はじめた 時は、近い 明るさで（人の 時計は かえない）
export const nuno = (t) => call((run) => [['say', 'スピカ', t.replace('{n:nuno}', cloth18((k) => !!run.owner.char.flags?.[k]))]]); // 切れ端の 名前（ハギレ・四角・ノクト二号）
void mv;
export const only = (f, steps0) => call((run) => (run.owner.char.flags?.[f] ? [] : typeof steps0 === 'function' ? steps0() : steps0));
// 静かな 場面: せりふの 間に、操作の ボタンと 目標を 出さない（css の body.hush17。第3幕と 同じ。見えない 役者なので、置く 所は 地図の すみ）
//   quietly(段) … ほかの 人を かくして 場所を 作る 場面（guestHide → teleport）なら、その 間ぜんぶ。選ぶ・押す 所（choice・together・asks）の 間だけ ボタンを 出す。終わりの 幕が 上がる 前に はずす（c18dScripts が、この 幕の 台本 ぜんぶに かける）
export const QUIET = 'hush17'; const hushOn = act(QUIET, 'c17bx_none', 0.5, 0.5, 'down', { shadow: false }), hushOff = ['remove', QUIET];
const isAsk = (s) => ['choice', 'choiceFree', 'together'].includes(s[0]) || !!s.asks, more = (l) => l.some((s) => ['say', 'actor', 'teleport', 'move'].includes(s[0]));
export function quietly(l) {
  if (!Array.isArray(l)) return l; const branch = (s, f) => (['choice', 'choiceFree'].includes(s[0]) && Array.isArray(s[3]) ? Object.assign([...s], { 3: s[3].map((b) => (Array.isArray(b) ? f(b) : b)) }) : s);
  const g = l.findIndex((s) => s[0] === 'guestHide' && s[1]), t = g < 0 ? -1 : l.findIndex((s, i) => i > g && s[0] === 'teleport'); if (t < 0) return l.map((s) => branch(s, quietly));
  const ins = l.flatMap((s, i) => (i > t && s[0] === 'fade' && s[1] === 'in' ? [i] : [])), end = ins.length > 1 && !more(l.slice(ins.at(-1))) ? ins.at(-1) : -1, out = []; let on = false;
  l.forEach((s, i) => {
    if (i === end && on) { out.push(hushOff); on = false; }
    if (on && isAsk(s)) { const go = more(l.slice(i + 1)); out.push(hushOff, branch(s, (b) => (go && b.length ? [hushOn, ...quietly(b)] : quietly(b)))); if (go) out.push(hushOn); else on = false; return; }
    out.push(branch(s, quietly)); if (s[0] === 'teleport' && i >= t) { out.push(hushOn); on = true; }
  });
  if (on) out.push(hushOff); return out;
}
// 小さい 場面: 始めた 人の 所で、話す 人が となりへ 出て 来て、終わったら もどる（場所は かえない）。crew(['no', 'hk'], 段)。立つ 所が ない 人は 出さない
const COME = { sp, no, hk: (x, y, d) => hk('', x, y, d) }, SEATS = [[-1.6, 0], [1.6, 0], [-1.7, 1.1], [1.7, 1.1], [-1.7, -1], [1.7, -1], [0, 1.5], [0.2, -1.4], [-2.8, 0.4], [2.8, 0.4]];
const beside = (run, n) => {
  const s = run.init, m = MAPS[s.map], has = run.world.hasFlagFn(s), near = run.everyone.filter((q) => q !== s && q.map === s.map), out = [];
  for (const [a, b] of SEATS) { const x = s.x + a, y = s.y + b; if (out.length < n && canStand(m, x, y, has) && canStand(m, (x + s.x) / 2, (y + s.y) / 2, has) && [...near, ...out.map(([p, q]) => ({ x: p, y: q }))].every((q) => Math.hypot(q.x - x, q.y - y) > 1)) out.push([x, y]); }
  return out;
};
const HKS = ['n1', 'n3', 't1', 't2', 'u'].map((k) => `c18d_haruka_${k}`); // 地図に 立って いる ハルカ（出て 来る 間は かくす）
export const crew = (who, steps0, { dir = 'up', look = true, before = [] } = {}) => {
  let at = [], hid = [];
  return [call((run) => {
    at = beside(run, who.length); const s = run.init, l = who.slice(0, at.length); if (!l.length) return before;
    if (l.includes('hk')) hid = HKS.filter((id) => MAPS[s.map].npcById?.[id]); return [['guestHide', true], hushOn, ...hid.map((id) => ['hideNpc', id]), ...before, ...l.flatMap((k, i) => [COME[k](s.x, s.y - 0.05, dir), ['move', k, [at[i]], { speed: 2.8, nowait: true }]]), hush(700), ...l.map((k) => ['face', k, dir]), ...(look ? [lookAll(s.x, s.y - 0.6, folk([s.x, s.y], ...at), 'talk')] : [])];
  }), ...steps0, call(() => (at.length ? [hushOff, ...gone(...who.slice(0, at.length)), ...hid.map((id) => ['hideNpc', id, false]), ['guestHide', false], ['look']] : [['look']]))];
};
export const play18 = (f) => ['call', (run) => { const p = run.world.play18d; if (p) f(p, run.world, run.init, run); }]; // しかけ（world/c18d-play.js）
export const saveNow = ['call', (run) => { run.world.markDirty?.(); run.world.saveNow?.({ urgent: true }); }]; // しおり
export const rest = () => ['choice', '', ['休む', 'そのまま'], [[['fade', 'out'], ['bgm', 'inn'], hush(1700), ['heal'], saveNow, ['bgm', 'resume'], ['fade', 'in'], ['say', null, 'HPとMPが、すっかり回復した。']], []]];
