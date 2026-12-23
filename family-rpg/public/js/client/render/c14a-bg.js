// 第4部 第3章 第1幕「霧の向こう」の 戦いの 背景（c9b-bg.js の drawC9bFloorBg から よぶ。BW×BH の まま かく。hor … 地面の たかさ）
// ・c14a_road  … 谷の 道: かすむ 山・小さな 家・お皿の もようの 石の 道・足もとの 霧（おさらくん・きりわらべ）
// ・c14a_store … 空っぽの 大倉: 太い はり・高い 窓の 光・積んだ 木箱と 樽（大倉の 魔物・ガブロク）
// ・c14a_attic … 大倉の 屋根うら: 三角の 屋根・丸い 窓の 月・落ちた 楽譜（フエフキン）
// 絵は 技の 景色（skfx-m4-props.js の m4tani・m4kura・m4yane。地面は y98）と おなじ 物を つかう ＝ 技が 出ても 場所が かわらない
import { BG } from './skfx-k1-kit.js';
import './skfx-m4-props.js';

const BW = 256, BH = 144, GROUND = 98;
export const C14A_BG = {
  c14a_road: { sky: ['#6a9ad0', '#94bce2', '#b8d8f0', '#fff4e4'], far: '#8ab0b8', near: '#a0c0c4', ground: ['#a8d08a', '#4a7a5a'], deco: 'c14a_road' },
  c14a_store: { sky: ['#3a2418', '#5a3a24', '#7a5030', '#a87444'], far: '#5a3a24', near: '#4a2c16', ground: ['#c89860', '#5a3418'], deco: 'c14a_store' },
  c14a_attic: { sky: ['#1c1434', '#33224a', '#4a2f5a', '#7a4a5a'], far: '#33224a', near: '#2c1a26', ground: ['#a87858', '#3a2030'], deco: 'c14a_attic' },
};
export const C14A_DECOS = new Set(Object.keys(C14A_BG));
export const C14A_SCENE = { c14a_road: 'm4tani', c14a_store: 'm4kura', c14a_attic: 'm4yane' };

export function drawC14aBg() { /* 空も 地面も 1まいの 絵なので、drawC14aFloorBg で いっぺんに かく */ }
export function drawC14aFloorBg(x, d, hor) {
  x.save();
  x.beginPath();
  x.rect(0, 0, BW, BH);
  x.clip();
  x.translate(0, hor - GROUND);
  BG[C14A_SCENE[d.deco]](x);
  x.restore();
}
