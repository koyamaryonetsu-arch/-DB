// 第137回 K2: 幻・伝説の職業の ふつうの 技の えんしゅつ（しくみは skfx-k1.js。ここは 表と、K2 だけの 足しもの）
// ・battle.js は skDef(技の id, 運しだいの 技で 出た 物の 名前) で さがす（k2 → k1 の 順）
// ・足しもの: うしろの 大きな 小物（hb）・使った 人の いまの すがた（me）・もう1つの 動き（also）・幻だけの しあげ（足もとの 紋章・七色の わ・金の 星）
import { hero as heroProp, circle, ring, tw, seg, back, hash, lerp, sin, PI, TAU, P, COL } from './skfx-k1-kit.js';
import { fire, spr, line, fill, starD } from './axfx-o12-kit.js';
import { PARTY } from './skfx-k1-party.js';
import { FOE, slashAt } from './skfx-k1-foe.js';
import { k1Def } from './skfx-k1.js';
import { FOE2, PARTY2, meAt } from './skfx-k2-moves.js';
import { K2_LEGEND, K2_PHANTOM } from './skfx-k2-table.js';
import { ABILITIES } from '../../shared/data/abilities.js';
import { m1Def } from './skfx-m1.js'; // 第139回 M1: 進化した 仲間の 技（ev_〜）
import { m2Def } from './skfx-m2.js'; // 第139回 M1: 配合だけの 8しゅの 技（bd_〜）
import { m3Def } from './skfx-m3.js'; // 第139回 M1: 幻の主の 技（nu_〜。敵が 使っても 出る: foeDef）
import { m8Def } from './skfx-m8.js'; // 第5部 第1章 第1幕: 名もない大地の 魔物・大ガニ・ヤドロック
import { m9Def } from './skfx-m9.js'; // 第5部 第1章 第2幕: 草の海の 魔物・オオツバサ・ドスン
import { m10Def } from './skfx-m10.js'; // 第5部 第1章 第3幕: ドンドコ村の 魔物・からくりおり・船長
import { m12Def } from './skfx-m12.js'; // 第5部 第2章 第1幕: 湯けむりの谷の 魔物・ノボセ
import { m14Def } from './skfx-m14.js'; // 第4幕: 光る 森の 魔物・ヒエモエ
import { m15Def } from './skfx-m15.js'; // 第3章
import { m16Def } from './skfx-m16.js'; // 第6部
import { m17Def } from './skfx-m17.js'; // 第6部 第2幕
import { m18Def } from './skfx-m18.js'; // 第6部 第3幕
import { m19Def } from './skfx-m19.js'; // 第6部 第4幕
import { m20Def } from './skfx-m20.js'; // 第6部 第2章 第1幕
import { m21Def } from './skfx-m21.js'; // 第2幕
import { m13Def } from './skfx-m13.js'; // 第2幕・第3幕: 火の山・氷の山の 魔物・ドロドン・モフ大王
import { m11Def } from './skfx-m11.js'; // 第5部 第1章 第4幕: 骨の谷の 魔物・カゲバシリの長・大あごの王
import { m6Def } from './skfx-m6.js'; // 第4部 第3章 第3幕 B班: 四つの 国の 魔物・ほしがり 4たい
import { m7Def } from './skfx-m7.js'; // 第4部 第3章 第4幕 B班: 谷の 底の 魔物・大きなほしがり・わける
import { m5Def } from './skfx-m5.js'; // 第4部 第3章 第2幕 B班: 豆の木・屋敷の 魔物・大ガチョウ・ガリガン
import { m4Def } from './skfx-m4.js'; // 第4部 第3章 B班: 谷の 魔物・ガブロク・フエフキン（m14_〜。敵が 使っても 出る）

const end = (c) => c.hit + (c.pops - 1) * 200;
const fin = (t, c, d = 240) => 1 - seg(t, c.len - d, c.len - 10);
// also に 書く 小さな 足しもの
const LITE = {
  raindrops: { f(x, t, c) { const a = Math.min(1, t / 160) * fin(t, c); for (let i = 0; i < 46; i++) { const v = (t / 330 + hash(i)) % 1, px = hash(i * 7.3) * 290 - v * 22, py = v * 150 - 6; x.globalAlpha = a * 0.7; x.strokeStyle = i % 3 ? '#8ad8ff' : '#ffffff'; x.lineWidth = 1; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 2.4, py + 11); x.stroke(); } x.globalAlpha = 1; } },
  speechlite: { u(x, t, c) { const a = fin(t, c); ['#ffffff', '#ffd0e4', '#fff2b0', '#d0ecff', '#d8ffd0', '#ffffff'].forEach((k, i) => P(x, 'comment', 30 + i * 39, 24 + (i % 2) * 15 + sin(t / 120 + i) * 2, 25 * back(seg(t, 40 + i * 40, 200 + i * 40)), { a, c: k })); } },
  firecut: { f(x, t, c) { c.T.forEach((p) => { slashAt(x, p.x, p.y, 150, 0.7, t - c.hit - 40, COL.fire, { fat: 1.6 }); const s = t - c.hit - 60, q = seg(s, 0, 60) * (1 - seg(s, 240, 460)); fire(x, p.x, p.y + 24, 54, 54 * q, t, q, { seed: 4 }); }); } },
  firehit: { f(x, t, c) { c.T.forEach((p) => { const s = t - c.hit, q = seg(s, -20, 60) * (1 - seg(s, 260, 520)); fire(x, p.x, p.y + 26, 66, 70 * q, t, q, { seed: 2 }); }); } },
  alch: { u(x, t, c) { const e = seg(t, 0, 260); circle(x, 128, 48, 50 * e, c.col[1], fin(t, c), t / 700, 'alch', 0.96); circle(x, 128, 122, 118 * e, c.col[1], fin(t, c) * 0.8, -t / 900, 'alch', 0.27); } },
};
const RB = ['#ff5a6a', '#ffb03a', '#ffe85a', '#6ae88a', '#4ab8ff', '#a07aff'];
// 地面の 金の 紋章（まん中は あける。敵の 足もとが 白く 光らない）
function crest(x, r, a, ro) {
  if (!(a > 0.01) || !(r > 1)) return;
  const s = spr('k2crest', 104, 104, (g) => {
    for (const [col, w, k] of [['#ff9a2a', 2.6, 0.45], ['#ffe9a0', 0.9, 1]]) {
      for (const q of [50, 46.5, 33]) line(g, `E0 0 ${q} ${q}`, col, w, k);
      for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * TAU); line(g, i % 2 ? 'M0 -34Q-9 -40 0 -46Q9 -40 0 -34' : 'M-6 -46L0 -35L6 -46', col, w * 0.8, k); g.restore(); }
    }
    for (let i = 0; i < 12; i++) fill(g, starD(Math.cos(i / 12 * TAU) * 29, Math.sin(i / 12 * TAU) * 29, i % 2 ? 1.6 : 2.6, 4, 0.36), '#fff6d0');
  }, 3.2);
  x.save(); x.translate(128, 124); x.scale(1, 0.22); x.rotate(ro); x.globalAlpha = a; x.globalCompositeOperation = 'lighter'; x.drawImage(s, -r, -r, r * 2, r * 2); x.restore();
}
// 幻だけの しあげ
const DECO = {
  u(x, t, c) { const a = seg(t, 60, 300) * fin(t, c); crest(x, 128 * back(seg(t, 40, 320)), a * 0.62, t / 1700); },
  f(x, t, c) {
    const h = end(c), s = t - h, foe = c.foe, cx = foe ? c.C.x : 128, cy = foe ? c.C.y : 116;
    if (s > 0 && s < 480) RB.forEach((k, i) => ring(x, cx, cy, 16 + s / 4.2 + i * 3.2, k, (1 - s / 480) * 0.68, foe ? {} : { sy: 0.3 }));
    const a = fin(t, c); for (let i = 0; i < 18; i++) { const v = (t - 120 - hash(i * 3) * 500) / 760; if (v <= 0 || v >= 1) continue; tw(x, hash(i * 7.7) * 256, lerp(-6, 128, v), 4 + hash(i) * 4.5, i % 4 ? '#ffe06a' : RB[i % 6], sin(v * PI) * a, t / 260 + i); }
  },
};

const wrap = (def, ph) => {
  const M0 = FOE2[def.move] || PARTY2[def.move] || FOE[def.move] || PARTY[def.move], L = def.row.also, A = L && (LITE[L[0]] || FOE2[L[0]] || FOE[L[0]] || PARTY2[L[0]] || PARTY[L[0]]);
  if (!M0 || (L && !A)) throw new Error(`k2 move ${def.id}`);
  const isFoe = !!(FOE2[def.move] || FOE[def.move]) && !def.row.stance;
  const sub = (c) => ({ ...c, row: { ...L[1], r: 1 }, pops: 1, len: c.len, T: c.T, dmg: false });
  return {
    u(x, t, c) {
      c.foe = isFoe; if (M0.u) M0.u(x, t, c); if (ph) DECO.u(x, t, c);
      if (def.row.hb) heroProp(x, t, c, def.row.hb, { c: def.row.hc, s: def.row.hs || 62, y: def.row.hy || 42, x: def.row.hx });
      if (def.row.me) for (let i = 0; i < def.row.me; i++) { const k = def.row.me === 1 ? 0 : i - 1; meAt(x, c, (def.row.me === 1 && c.hx < 100 ? 50 : 128) + k * 62, 66 + Math.abs(k) * 6 - back(seg(t, 40 + i * 60, 240 + i * 60)) * 6, 74 - Math.abs(k) * 10, { a: seg(t, 40 + i * 60, 180 + i * 60) * fin(t, c) }); }
      if (A?.u) A.u(x, t, sub(c));
    },
    f(x, t, c) { c.foe = isFoe; if (A?.f) A.f(x, t, sub(c)); M0.f(x, t, c); if (ph) DECO.f(x, t, c); },
  };
};

const DEF = new Map(), SUB = new Map();
for (const [ph, T] of [[false, K2_LEGEND], [true, K2_PHANTOM]]) for (const [id, [move, col, row]] of Object.entries(T)) { const def = { id, move, col, row: { len: ph ? 1400 : 1340, ...row }, lg: true, legend: true, phantom: ph }; def.M = wrap(def, ph); DEF.set(id, def); }
for (const id of ['hyk_y_kappa', 'hyk_y_inu', 'hyk_y_ishi']) SUB.set(`hyk_yobu|${ABILITIES[id]?.name}`, id);
export const k2Def = (id, sub) => (typeof id === 'string' && DEF.get((sub && SUB.get(`${id}|${sub}`)) || id)) || null;
export const k2Ids = () => [...DEF.keys()];
export const skDef = (id, sub) => k2Def(id, sub) || k1Def(id) || m1Def(id) || m2Def(id) || m3Def(id) || m4Def(id) || m5Def(id) || m6Def(id) || m7Def(id) || m8Def(id) || m9Def(id) || m10Def(id) || m11Def(id) || m12Def(id) || m13Def(id) || m14Def(id) || m15Def(id) || m16Def(id) || m17Def(id) || m18Def(id) || m19Def(id) || m20Def(id) || m21Def(id);
// 敵が 使った 時に 出す 絵（幻の主・第4部 第3章から。nushi … 幻の主が 使った）
export const foeDef = (id, nushi = true) => (nushi && m3Def(id)) || m4Def(id) || m5Def(id) || m6Def(id) || m7Def(id) || m8Def(id) || m9Def(id) || m10Def(id) || m11Def(id) || m12Def(id) || m13Def(id) || m14Def(id) || m15Def(id) || m16Def(id) || m17Def(id) || m18Def(id) || m19Def(id) || m20Def(id) || m21Def(id);
