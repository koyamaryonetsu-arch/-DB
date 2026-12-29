// 第6部 第1章 第3幕「帆の下の町」の しかけ（サーバー。しかけの 係）※ ネタバレ注意（docs/part6/plan-c18c.md の 3章・serifu-c18c.txt の 9-4）
//   ・帆を 張る・ゆるめる（きまりは shared/c18c-rules.js）: 面の ようすは 冒険の 持ち主（リーダー）ごとに 1つ。セーブしない（サーバーを 入れ直すと はじめの 形）
//     だれが いつ 回しても すぐ かわる。どちらの 形でも 歩ける・高い 所からは いつでも 下りられる ＝ 閉じこめない・だれかを 待たない
//   ・破れ目: わなの 決まり（world/traps.js の stepTrap から）。HP が へって（1は のこる）下の 階へ
//   ・夜の 屋根番は world/c18c-watch.js
//   しるし（地図の 絵・とびらが 見る。セーブしない）: '@tn<番号>' … 帆の 面が はじめと 反対・'@yane18' … 夜の 屋根番の 間
import { MAPS } from '../maps/index.js';
import { TRAP_BACK, TRAP_REST, trapDamage } from '../data/traps.js';
import { C18C_MAP } from '../maps/c18c-flags.js';
import { TEAR18C, inRect18, tearAt, tightAt } from '../c18c-rules.js';
import { hurtWalkers } from './party-hurt.js';
import { withLead } from './follow-on.js';
import { unstickAll } from './hazards.js';
import { quitYane, startYane, tickYane18, touchYane, watchingYane, yaneSnap, yaneSyms } from './c18c-watch.js';

// ───────────── 帆の 面 ─────────────
const NONE = new Set(), store = (world) => (world.sails18 ||= new Map()), ownerOf = (world, s) => world.hostOf?.(s) || s;
const turned = (world, s) => store(world).get(ownerOf(world, s)?.char?.id) || NONE;
const panelOf = (id) => { for (const m of SAILS) { const p = MAPS[m]?.panels18?.find((q) => q.id === id); if (p) return p; } return null; };
const SAILS = [C18C_MAP.s1, C18C_MAP.s2, C18C_MAP.s3];
export function tightNow(world, s, id) { const p = panelOf(id); return p ? tightAt(p, turned(world, s).has(id)) : null; } // 張って いるか（無い 面は null）
export function setSail18(world, s, id, tight) { // もう その 形なら 何も しない
  const owner = ownerOf(world, s), key = owner?.char?.id, p = panelOf(id); if (!key || !p || tightNow(world, s, id) === !!tight) return false;
  const st = new Set(turned(world, s)); if (st.has(id)) st.delete(id); else st.add(id);
  store(world).set(key, st); unstickAll(world, owner); return true;
}
// world.js の hasFlagFn（わからない しるしは undefined）
export function play18cFlag(world, s, f, has) {
  if (f === '@yane18') return !!watchingYane(world, s);
  const m = /^@tn(\d+)$/.exec(f); return m ? turned(world, s).has(Number(m[1])) : undefined;
}
// 画面へ（snap の sc18c）
export function play18cSnap(world, s) { const m = MAPS[s.map]; return m?.panels18 ? { tn: [...turned(world, s)], ...yaneSnap(world, s) } : null; }

// ───────────── 帆の 上を 歩く（わな・はずむ・下りる）─────────────
export const TEAR_TEXT = '帆の破れ目だ！\n風と一緒に、下へ落ちた。';
export const TEAR18C_MAPS = new Set(SAILS); // traps.js が 先に 見る（守る 間・話の 間は、そちらで はぶいて ある）
const HIT_AT = 160; // 風が 落ち始めてから 当たる まで（画面の 絵と そろえる）
export function throwTo(world, s, k, to) { // k … hop はずむ・drop 下りる・hole 底の 口から・leaf 葉の 船・lift 体が うく（第4幕 c18d-play.js）
  if (withLead(world, s)) return false; // 「ついていく」の 人は、リーダーと 同じ 段に いる 間は 1人で 跳ばない
  const now = world.now(), { x, y } = s, from = s.map, at = { map: to.map || from, x: to.x + 0.5, y: to.y + 0.5, dir: s.dir };
  world.send(s, { t: 'sail18', k, x, y, x1: at.x, y1: at.y, same: at.map === from }); world.placeSession(s, at.map, at.x, at.y, at.dir, true); world.warpFollowers(s, from, x, y, at);
  s.trapMap = s.map; s.trapSafe = now + (at.map === from ? 500 : TRAP_BACK); s.trapSpot = null; return true;
}
export function stepTear18c(world, s, map, tail = false) { // tail … 「ついていく」の 人（破れ目には 当てない）
  const now = world.now(), x = Math.floor(s.x), y = Math.floor(s.y), d = map.drops18?.find((q) => inRect18(q, x, y)); if (d) return throwTo(world, s, 'drop', d.to);
  const p = map.panels18?.find((q) => inRect18(q, x, y));
  if (p) {
    const tight = tightAt(p, turned(world, s).has(p.id)), h = tight ? p.hop?.find((q) => inRect18(q, x, y)) : null; if (h) return throwTo(world, s, 'hop', h.to);
    if (!tight && p.hole && inRect18(p.hole, x, y)) return throwTo(world, s, 'hole', p.hole.to);
  }
  if (tail) return false; const t = map.tears18?.find((q) => inRect18(q, x, y)); if (!t || !(tearAt(t, now) === 2 && tearAt(t, now - HIT_AT) === 2) || !t.back) return false;
  const from = { x: s.x, y: s.y }, at = { map: t.back.map || s.map, x: t.back.x + 0.5, y: t.back.y + 0.5, dir: 'down' };
  world.send(s, { t: 'hurt', kind: 'trap', trap: 'tear18', text: TEAR_TEXT, dmg: hurtWalkers(world, s, (max) => trapDamage(max, TEAR18C.rate)) });
  world.placeSession(s, at.map, at.x, at.y, at.dir, true); world.warpFollowers(s, map.id, from.x, from.y, at);
  s.trapMap = s.map; s.trapSafe = now + Math.max(TRAP_BACK, TRAP_REST); s.invuln = Math.max(s.invuln || 0, 2000); return true;
}

export function tick18c(world, dt) { tickYane18(world, dt); } // いつも
export function mapTick18c(world, ms, players, dt) {} // 人の いる 地図ごと（いまは 使わない）
export const syms18c = (world, s, syms) => yaneSyms(world, s, syms); // その 人に 見せる 魔物
export const touch18c = (world, s, sym) => touchYane(world, s, sym); // ふれても ふつうの 戦いに しない 時 true
// 台本（data/story-c18c-play.js）から つかう 物（world.play18c）
export const PLAY18C = { tight: tightNow, setSail: setSail18, yaneOn: (world, s) => !!watchingYane(world, s), startYane, quitYane };
