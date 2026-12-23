// 第139回 M1: 魔物の 技の 絵の 主役に、その 魔物の 細かい 絵（render/mon-fine*.js）の「立つ・ためる・うつ」の コマを 借りる 口
// ・細かい 絵が まだ ない 魔物・まだ かけて いない 時・おそい きかいでは、いままでの 小物（skfx-m1-props.js の 顔など）で 出す
//   技の 途中で 絵が 入れかわらない ように、どちらで 出すかは 1回の 技の はじめに 決める（c.body）
// ・battle.js が 戦いの はじめに warmBodies（味方の しゅぞく）で 先に たのむ
import { MONS, fineOf } from './mon-fine-cache.js';
import { MON_FINE, F } from './mon-fine.js';
import { P } from './skfx-k1-props.js';

const SCALE = 2; // かく 大きさ（1ドット ＝ 16画素まで）
const USERS = new Set();
export const bodyUser = (sp) => USERS.add(sp);
// この 技を いま 使って いる 魔物（進化すると 前の 姿の 技も その まま 使える）。わからない・絵の ない 魔物なら 技の 持ち主
export const starOf = (user, sp) => (user && USERS.has(user) ? user : sp);
// 細かい 絵が ない 時の 小物を しゅぞくごとに かえる: { しゅぞく: { 小物: かわり } }
export const SWAP = {};
const frame = (sp, f, first) => (fineOf(sp) ? MONS.small(sp, f, 99, { scale: SCALE, first }) : null);

export function warmBodies(list) {
  if (!MONS.on() || MONS.slow()) return;
  for (const sp of new Set(list)) if (USERS.has(sp)) for (const f of [0, F.wind, F.hit]) frame(sp, f, false);
}
// この 技で 体の 絵を 使えるか（はじめに 1回 決める）
export function hasBody(c) {
  if (c.foe) return false;
  if (c.body === undefined) c.body = !!(c.sp && MONS.on() && !MONS.slow() && frame(c.sp, 0, false));
  return c.body;
}
// いまの 時間の コマ: 立つ → ためる → うつ → 立つ
export const bodyFrame = (t, c) => (t < c.hit * 0.45 ? 0 : t < c.hit - 50 ? F.wind : t < c.hit + (c.pops - 1) * 200 + 260 ? F.hit : 0);

// 体の 絵（なければ 小物 name）。size … 小物の 時の 大きさ（体は 1.2ばい）。o は P と 同じ（a・r・sx・sy）＋ t（コマを かえる 時間）・f（コマ）
export function B(x, c, name, cx, cy, size, o = {}) {
  const a = o.a ?? 1;
  if (c.foe) return; // 敵が 使って いる: 本人が もう 画面に いる
  if (!(size > 0.4) || a < 0.01) return;
  if (!name && !hasBody(c)) return; // 細かい 絵が ある 時だけ 出す
  name = SWAP[c.sp]?.[name] || name;
  if (!hasBody(c)) { P(x, name, cx, cy, size, o); return; }
  const im = frame(c.sp, o.f ?? (o.t !== undefined ? bodyFrame(o.t, c) : 0), false) || frame(c.sp, 0, false);
  if (!im) { if (name) P(x, name, cx, cy, size, o); return; }
  const A = MON_FINE[fineOf(c.sp).art], [px, pt] = A.pad || [0, 0], [w, h] = A.size, q = size * 1.2 / Math.max(w, h);
  x.save();
  x.translate(cx, cy);
  if (o.r) x.rotate(o.r);
  if (o.sx !== undefined || o.sy !== undefined) x.scale(o.sx ?? 1, o.sy ?? 1);
  x.globalAlpha = Math.min(1, a);
  x.drawImage(im, -(w / 2 + 1 + px) * q, -(h / 2 + 1 + pt) * q, (w + 2 + px * 2) * q, (h + 2 + pt) * q);
  x.restore();
}
