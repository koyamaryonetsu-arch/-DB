// 第137回 F（o11）: 幻13・伝説9の 職業の いちばん 強い 技の え。render/axfx.js が useAxGroup('o11', AX_O11, AX_O11_FINE) で とうろく する
// ・時間（tier・charge.kind/ms・hit・len・party）と 技の つなぎは shared/data/ax-time-o11.js（ここには 書かない）
// ・形: 敵の うしろの 背景が 変わる（axfx-back.js）→ 主役の 絵（axfx-o11-art-〜.js）→ 大きな 当たり → 余韻・味方の らんへ 光
// ・どうぐと つぶの かきかたは axfx-o11-kit.js、え は axfx-o11-a.js 〜 e.js（e は とくに 弱かった 技 6つの 短い 版）
import { finish } from './axfx-o4-kit.js';
import { O11_FINE, warmUp, phantom } from './axfx-o11-kit.js';
import './axfx-o11-art-base.js';
import './axfx-o11-art-yokai.js';
import './axfx-o11-art-dragon.js';
import './axfx-o11-art-scene1.js';
import './axfx-o11-art-scene2.js';
import './axfx-o11-art-scene3.js';
import './axfx-o11-art-scene4.js';
import './axfx-o11-art-prop1.js';
import './axfx-o11-art-hero.js';
import { O11_A } from './axfx-o11-a.js';
import { O11_B } from './axfx-o11-b.js';
import { O11_C } from './axfx-o11-c.js';
import { O11_D } from './axfx-o11-d.js';
import { O11_E } from './axfx-o11-e.js';

// 幻の 13わざ: いちばん 大きな 当たりの 時（hit からの ms）。幻だけの 仕上げ（虹と 金の ふち・紋章の わ・金の 星。axfx-o11-kit.js の phantom）
const GEN = { ox_o11_hyakki: 0, ox_o11_kaigi: 0, ox_o11_nanatsudama: 1200, ox_o11_futae_ryu: 200, ox_o11_hachiryu: 440, ox_o11_tobira: 0, ox_o11_zenkan: 200, ox_o11_kizuna: 0, ox_o11_taiho: 0, ox_o11_shoutenha: 0, ox_o11_amefuri: 0, ox_o11_taikyoku: 80, ox_o11_pta: 400 };
const gen = (k, d) => (k in GEN ? { ...d, play(fx, c) { d.play(fx, c); phantom(c, c.hit + GEN[k]); } } : d);

export const AX_O11 = Object.fromEntries(Object.entries({ ...O11_A, ...O11_B, ...O11_C, ...O11_D, ...O11_E }).map(([k, d]) => [k, gen(k, d)]).map(([k, d]) => [k, { ...finish(d), warm: (fx, mk, ms) => warmUp(d.play, fx, mk, ms) }]));
export const AX_O11_FINE = O11_FINE;
