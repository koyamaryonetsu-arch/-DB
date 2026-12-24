// 第137回 K1: 超級・伝説の職業の「ふつうの 技」の えんしゅつ（絵だけ。戦いの 計算・待ち時間は かえない）
// ・client/battle.js が 味方の 技の id で k1Def を さがし、あれば playK1 で 出す（前の 共通の 光・小さい 絵の かわり。音は 前の まま）
// ・技の 表は skfx-k1-table.js、動きかたは skfx-k1-party.js（味方に）・skfx-k1-foe.js（敵に）、小物は skfx-k1-props.js、道具は skfx-k1-kit.js
// ・1つの 技 ＝ 場面 2まい（敵の うしろ・手前）。時間から 絵が 決まるので 早送りでも 崩れない
import { bindKit } from './axkit.js';
import { scene, guarded } from './axfx-o12-kit.js';
import { K1_LEGEND, K1_SUPER } from './skfx-k1-table.js';
import { PARTY } from './skfx-k1-party.js';
import { FOE } from './skfx-k1-foe.js';
import { COL } from './skfx-k1-kit.js';

// 時間の きまり（ms・速さ「普通」）: [当たる・とどく, 長さ]
export const K1_TIME = { super: [420, 1080], legend: [520, 1340] };
export const K1_POP = 200; // 何回も 当たる 数の 間（battle-hitpop.js の HIT_POP_GAP と おなじ）
const HEAVY = new Set(['drop', 'golem', 'blast', 'spikes', 'drive', 'psy', 'punch', 'swing', 'thunder']);

const DEF = new Map();
for (const [lg, T] of [[true, K1_LEGEND], [false, K1_SUPER]]) for (const [id, [move, col, row]] of Object.entries(T)) DEF.set(id, { id, move, col, row, lg: lg || !!row.lg, legend: lg });
export const k1Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const k1Ids = () => [...DEF.keys()];

// 時間の 計算。o: { pops … 1体に 当たる 回数, dur … サーバーの 待ち時間（ms・本当の 時間）, tempo }
// へんじ: { hit, len（絵の 中の 時間）, k（待ち時間が みじかい 技は 絵を 少し 早く）, hitAt（エフェクトの 時計で 当たる 時間） }
export function k1Time(def, o = {}) {
  const pops = Math.max(1, Math.min(12, o.pops || 1));
  const [h0, l0] = K1_TIME[def.lg ? 'legend' : 'super'];
  const hit = def.row.h || h0, base = def.row.len || l0;
  const len = Math.max(base, hit + (pops - 1) * K1_POP + 340);
  const room = o.dur > 0 ? o.dur * (o.tempo || 1) + 320 : 1e9;
  const k = pops > 1 ? 1 : Math.max(1, Math.min(1.45, base / room));
  return { hit, len, pops, k, hitAt: Math.round(hit / k) };
}

// 出す。o: { foes … 敵の いち, allies … 味方の いち, from … 使った 人の いち, pops, dmg（ダメージが ある か）, dur, tempo, W, H, big（大きな ボス） }
export function playK1(fx, def, o = {}) {
  const M = def.M || PARTY[def.move] || FOE[def.move]; // def.M … K2（skfx-k2.js）が つくった 動き
  if (!M) return null;
  const T = k1Time(def, o), W = 256, H = 144;
  const F = o.from || { x: 46, y: H - 22 }, foes = (o.foes || []).filter((p) => Number.isFinite(p?.x + p?.y)), al = (o.allies || []).filter((p) => Number.isFinite(p?.x + p?.y));
  const mid = foes.length ? { x: foes.reduce((s, p) => s + p.x, 0) / foes.length, y: foes.reduce((s, p) => s + p.y, 0) / foes.length } : { x: W / 2, y: 78 };
  const c = {
    row: def.row, lg: def.lg, col: COL[def.col], T: foes.length ? foes : [mid], A: al.length ? al : [F], F, C: mid, all: foes.length > 1,
    hit: T.hit, len: T.len, pops: T.pops, dmg: o.dmg !== false, me: o.me || null, user: o.user || null, foe: !!o.foe, sz: (foes.length > 1 ? 0.85 : 1) * (def.lg ? 1.12 : 0.96) * (o.crit ? 1.1 : 1),
    // 主役の 小物の いち（大きな ボスが いる ときは 左上に よける）
    hx: o.big ? 48 : W / 2, hy: o.big ? 56 : 50,
  };
  const life = Math.round(T.len / T.k) + 20;
  guarded(fx, { hit: T.hitAt }, () => {
    if (M.u) scene(fx, life, (x, t) => M.u(x, Math.min(t * T.k, c.len), c), { under: true });
    scene(fx, life, (x, t) => M.f(x, Math.min(t * T.k, c.len), c), { tag: def.move });
  });
  if (c.dmg && foes.length) {
    const kit = bindKit(fx), amp = HEAVY.has(def.move) ? (def.lg ? 2.2 : 1.6) : def.lg ? 1.3 : 0.9;
    kit.shake(def.lg ? 260 : 200, amp, T.hitAt + (T.pops - 1) * K1_POP);
  }
  return T;
}
