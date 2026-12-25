// 魔物の こまかい 絵: 登録・コマの うごき・1まい かく（うら = hero-worker.js でも 画面の がわでも うごく）
//   絵 … mon-fine-pururin.js・-beast.js・-dragon.js・-human.js・-mech.js・-misc.js、おぼえる … mon-fine-cache.js
//   ここに ない 魔物・おそい きかい（res 4）・まだ かけて いない 間は これまでの 絵（monsters.js）
// 1ぴきの きまり: { size:[w,h]（今の 絵の わくと おなじ）, u, pad:[よこ, うえ]（わくの 外へ はみ出す 分）, kind（攻撃の かたち）, paint(cv, S), under(g, S), over(g, S), ms }
//   kind … 'dash'（前に 出る）・'bite'（かみつく）・'swing'（ふる）・'cast'（となえる）
import { MonCanvas, MonGlow, thicken, tintPixels, wave } from './mon-fine-kit.js';
import { PURURINS } from './mon-fine-pururin.js';
import { PURURIN_KNIGHT } from './mon-fine-pururin-knight.js';
import { BEASTS } from './mon-fine-beast.js';
import { DRAGONS } from './mon-fine-dragon.js';
import { HUMANS } from './mon-fine-human.js';
import { MECHS } from './mon-fine-mech.js';
import { MISC } from './mon-fine-misc.js';
import { SET2 } from './mon-fine-set2.js';
import { D1 } from './mon-fine-d1.js';
import { D2 } from './mon-fine-d2.js';
import { D3A } from './mon-fine-d3.js';
import { D3B } from './mon-fine-d3b.js';
import { D3C } from './mon-fine-d3c.js';
import { D1B } from './mon-fine-d1b.js';
import { D3D } from './mon-fine-d3d.js';
import { D3E } from './mon-fine-d3e.js';
import { D3F } from './mon-fine-d3f.js';
import { D3G } from './mon-fine-d3g.js';
import { D3H } from './mon-fine-d3h.js';
import { D3I } from './mon-fine-d3i.js';
import { D3J } from './mon-fine-d3j.js';
import { D3K } from './mon-fine-d3k.js';
import { EVO1 } from './mon-fine-evo.js';
import { EVO2 } from './mon-fine-evo2.js';
import { EVO3 } from './mon-fine-evo3.js';
import { D1BOSS } from './mon-fine-d1boss.js';
import { D1C } from './mon-fine-d1c.js';
import { BD1 } from './mon-fine-bd.js';
import { BD2 } from './mon-fine-bd2.js';
import { C14A } from './mon-fine-c14a.js';
import { C14A_BOSS } from './mon-fine-c14a-boss.js';
import { C14B } from './mon-fine-c14b.js';
import { C14B_BOSS } from './mon-fine-c14b-boss.js';
import { C14C } from './mon-fine-c14c.js';
import { C14C_BOSS } from './mon-fine-c14c-boss.js';
import { C14D } from './mon-fine-c14d.js';
import { C14D_BOSS } from './mon-fine-c14d-boss.js';
import { C15A } from './mon-fine-c15a.js';
import { C15A_BOSS } from './mon-fine-c15a-boss.js';
import { C15C } from './mon-fine-c15c.js';
import { C15C_BOSS } from './mon-fine-c15c-boss.js';
import { C15C_CREW } from './mon-fine-c15c-crew.js';
import { C15D_BOSS } from './mon-fine-c15d-boss.js';
import { C15D } from './mon-fine-c15d.js';
import { C16A } from './mon-fine-c16a.js';
import { C16A_BOSS } from './mon-fine-c16a-boss.js';
import { C16B } from './mon-fine-c16b.js';
import { C16C } from './mon-fine-c16c.js';
import { C16B_BOSS } from './mon-fine-c16b-boss.js';
import { C16C_BOSS } from './mon-fine-c16c-boss.js';
import { C16D } from './mon-fine-c16d.js';
import { C16D_BOSS } from './mon-fine-c16d-boss.js';
import { C17A } from './mon-fine-c17a.js';
import { C17B } from './mon-fine-c17b.js';
import { C17C, C17D } from './mon-fine-c17c.js';
import { C17A_BOSS } from './mon-fine-c17a-boss.js';
import { C17B_BOSS } from './mon-fine-c17b-boss.js';
import { C17C_BOSS } from './mon-fine-c17c-boss.js';
import { C17D_BOSS } from './mon-fine-c17d-boss.js';
import { NUSHI1 } from './mon-fine-nushi.js';
import { C15B } from './mon-fine-c15b.js';
import { C15B_BOSS } from './mon-fine-c15b-boss.js';
import { NUSHI_BEAST } from './mon-fine-nushi-beast.js';
import { NUSHI_KING } from './mon-fine-nushi-king.js';
import { NUSHI_SKY } from './mon-fine-nushi-sky.js';
import { NUSHI_DRAGON } from './mon-fine-nushi-dragon.js';
import { NUSHI_ROBO } from './mon-fine-nushi-robo.js';

export const MON_FINE = {
  ...PURURINS, ...PURURIN_KNIGHT, ...BEASTS, ...DRAGONS, ...HUMANS, ...MECHS, ...MISC, ...SET2,
  ...D1, // 第139回 けもの・鳥・虫・竜
  ...D2, // 第139回 人の形・よろい・ゴーレム
  ...D3A, ...D3B, ...D3C, // 第139回 せいれい・ゆうれい・植物・海
  ...D1B, // 第139回 けもの・鳥・虫・竜（2回目）
  ...D3D, ...D3E, ...D3F, ...D3G, ...D3H, // 第139回 せいれい・植物・海の 2回目
  ...D3I, ...D3J, ...D3K, // 第139回 はじめから 会う 魔物（3回目）
  ...C14A, ...C14A_BOSS, // 第140回 第4部 第3章 第1幕
  ...C14B, ...C14B_BOSS, // 第146回 第4部 第3章 第2幕
  ...C14C, ...C14C_BOSS, // 第147回 第4部 第3章 第3幕
  ...C14D, ...C14D_BOSS, // 第148回 第4部 第3章 第4幕
  ...C15A, ...C15A_BOSS, // 第150回 第5部 第1章 第1幕
  ...C15C_CREW, // 第153回 第5部 第1章 第3幕（船団）
  ...C15D, ...C15D_BOSS, // 第154回 第5部 第1章 第4幕
  ...C16A, ...C16A_BOSS, // 第156回 第5部 第2章 第1幕
  ...C16B, ...C16B_BOSS, ...C16C, ...C16C_BOSS, // 第157回 第5部 第2章 第2幕・第3幕
  ...C16D, ...C16D_BOSS, // 第158回 第5部 第2章 第4幕
  ...C17A, ...C17B, ...C17C, ...C17D, // 第159回 第5部 第3章の ふつうの 魔物
  ...C17A_BOSS, ...C17B_BOSS, ...C17C_BOSS, ...C17D_BOSS, // 第159回 第5部 第3章の ボス
  ...C15B, ...C15B_BOSS, // 第151回 第5部 第1章 第2幕
  ...C15C, ...C15C_BOSS, // 第153回 第5部 第1章 第3幕
  ...NUSHI1, ...NUSHI_BEAST, ...NUSHI_KING, ...NUSHI_SKY, ...NUSHI_DRAGON, ...NUSHI_ROBO, // 第139回 幻の主
  ...BD1, ...BD2, // 第139回 配合だけの 8ひき
  ...EVO1, ...EVO2, ...EVO3, // 第139回 進化した 仲間
  ...D1BOSS, // 第139回 第1部・第2部の ボス
  ...D1C, // 第139回 のこりの 魔物
};
export const hasMonFine = (art) => Object.hasOwn(MON_FINE, art);

export const IDLE = 6; // 立つ 1まわり
export const F = { blink: 6, wind: 7, hit: 8, back: 9, hurt: 10, down: 11 };
export const FRAMES = 12;

// コマの 番号 → うごき（どの 値も 0 が ふつうの 立ちすがた）
//   breath -1〜1（＋ … ふくらむ）、sway・flap・flame … おくれて ゆれる 物、ear・ear2、shut … 目を とじる
//   pose … wind（ためる）・hit（うつ）・hurt・down（どれも 0〜1）、open … 口、swing -1（ふりかぶる）〜1（ふりぬく）、raise … 手や つえを かかげる
export function monState(f, kind = 'dash') {
  const idle = f < IDLE, t = idle ? f / IDLE : f === F.blink ? 3 / IDLE : 0;
  const S = {
    f, t, idle, kind, breath: wave(t), sway: wave(t, -0.12), sway2: wave(t, -0.3), flap: wave(t, 0.08), ear: Math.max(0, wave(t, 0.4)), ear2: Math.max(0, wave(t, 0.62)),
    shut: f === F.blink ? 1 : 0, wind: 0, hit: 0, hurt: 0, down: 0, open: 0, swing: 0, raise: 0, lean: 0,
  };
  if (f === F.wind) Object.assign(S, { wind: 1, breath: 0.6, open: kind === 'bite' ? 0.35 : 0, swing: -1, raise: kind === 'cast' ? 0.6 : 0, lean: 1, flap: -0.9, sway: -0.8 });
  if (f === F.hit) Object.assign(S, { hit: 1, breath: -0.5, open: 1, swing: 1, raise: kind === 'cast' ? 1 : 0, lean: -1, flap: 1, sway: 1 });
  if (f === F.back) Object.assign(S, { hit: 0.4, breath: 0.3, open: 0.3, swing: 0.45, raise: 0.3, lean: -0.4, flap: 0.4, sway: 0.5 });
  if (f === F.hurt) Object.assign(S, { hurt: 1, breath: -0.7, open: 0.4, lean: 0.9, sway: -1, flap: -0.5 });
  if (f === F.down) Object.assign(S, { down: 1, shut: 1, breath: -1, lean: 0.6, sway: -0.6, flap: -1 });
  return S;
}

// 絵の わく（ドット）: 今の 絵は まわりに 1ドットの よはく
export function monBox(art) {
  const A = MON_FINE[art], [px, pt] = A.pad || [0, 0], [w, h] = A.size, u = A.u || 2;
  const W = Math.round((w + 2 + px * 2) * u / 2) * 2, H = Math.round((h + 2 + pt) * u);
  return { W, H, foot: u, w: W * 4, h: H * 4, res: (W * 4) / (w + 2 + px * 2) };
}

// 1まい。{ art, f, tint } → { w, h, res, rgba }
export function paintMon({ art, f = 0, tint = null, W, H, res }) {
  const A = MON_FINE[art], S = monState(f, A.kind), B = monBox(art);
  const cv = new MonCanvas(B.W, B.H, B.foot);
  A.paint(cv, S);
  let img = thicken(cv.finish({ cast: 0.7 }));
  for (const k of ['under', 'over']) {
    if (!A[k]) continue;
    const g = new MonGlow(B.W, B.H, B.foot);
    A[k](g, S);
    img = g.onto(img, k === 'over');
  }
  if (tint) tintPixels(img.rgba, tint);
  if (W && H && W < B.w) return { ...shrink(img.rgba, B.w, B.h, W, H), res };
  return { w: B.w, h: B.h, res: res || B.res, rgba: img.rgba };
}
// 面積の 平均で ちぢめる（すけた 所は 色を まぜない）。よこ → たての 2回
export function shrink(s, w, h, W, H) {
  const pass = (src, n, m, N, sn, sm, dn, dm) => { // n → N（1れつの ならび sn、れつの 間 sm）
    const out = new Float32Array(N * m * 4), q = n / N;
    for (let i = 0; i < N; i++) {
      const a = i * q, b = a + q, i0 = Math.floor(a), i1 = Math.min(n, Math.ceil(b - 1e-6));
      for (let k = i0; k < i1; k++) {
        const wt = (Math.min(k + 1, b) - Math.max(k, a)) / q;
        for (let j = 0, x = k * sn, y = i * dn; j < m; j++, x += sm, y += dm) { const al = src[x + 3]; if (!al) continue; out[y] += src[x] * wt; out[y + 1] += src[x + 1] * wt; out[y + 2] += src[x + 2] * wt; out[y + 3] += al * wt; }
      }
    }
    return out;
  };
  const p = new Float32Array(s.length);
  for (let i = 0; i < s.length; i += 4) { const a = s[i + 3]; if (!a) continue; const k = a / 255; p[i] = s[i] * k; p[i + 1] = s[i + 1] * k; p[i + 2] = s[i + 2] * k; p[i + 3] = a; }
  const x = pass(p, w, h, W, 4, w * 4, 4, W * 4), y = pass(x, h, W, H, W * 4, 4, W * 4, 4), rgba = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < rgba.length; i += 4) { const a = y[i + 3]; if (a < 1) continue; const k = 255 / a; rgba[i] = y[i] * k; rgba[i + 1] = y[i + 1] * k; rgba[i + 2] = y[i + 2] * k; rgba[i + 3] = a; }
  return { w: W, h: H, rgba };
}
