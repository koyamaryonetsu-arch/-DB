// 第6部 第1章 第4幕の 大写し（画面 いっぱいの 絵）の 一覧 ※ ネタバレ注意。名前と 長さの 表は docs/part6-c18d-art.md
import { su, mori } from './c18d-cut-nest.js';
const CUTS = { d_su: su, d_mori: mori };
export const CUTS18D = Object.keys(CUTS);
export const paintCut18d = (id, W, H, o) => CUTS[id]?.(W, H, o) || null;
