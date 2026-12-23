// 第137回 F（o11）: 幻13・伝説9の 職業の いちばん 強い 技の え。render/axfx.js が useAxGroup('o11', AX_O11, AX_O11_FINE) で とうろく する
// ・時間（tier・charge.kind/ms・hit・len・party）と 技の つなぎは shared/data/ax-time-o11.js（ここには 書かない）
// ・形: 敵の うしろの 背景が 変わる（axfx-back.js）→ 主役の 絵（axfx-o11-art-〜.js）→ 大きな 当たり → 余韻・味方の らんへ 光
// ・どうぐと つぶの かきかたは axfx-o11-kit.js、え は axfx-o11-a.js 〜
import { finish } from './axfx-o4-kit.js';
import { O11_FINE, warmUp } from './axfx-o11-kit.js';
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

export const AX_O11 = Object.fromEntries(Object.entries({ ...O11_A, ...O11_B, ...O11_C, ...O11_D }).map(([k, d]) => [k, { ...finish(d), warm: (fx, mk, ms) => warmUp(d.play, fx, mk, ms) }]));
export const AX_O11_FINE = O11_FINE;
