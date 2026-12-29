// 第6部 第1章 第4幕の 大写し（画面 いっぱいの 絵）の 一覧 ※ ネタバレ注意。名前と 長さの 表は docs/part6-c18d-art.md
import { su, mori } from './c18d-cut-nest.js';
import { robo } from './c18d-cut-robo.js';
import { uro, futari, modosu, mittsu } from './c18d-cut-uro.js';
const CUTS = { d_su: su, d_mori: mori, d_uro: uro, d_futari: futari, d_modosu: modosu, d_mittsu: mittsu, d_robo: robo };
export const CUTS18D = Object.keys(CUTS);
export const paintCut18d = (id, W, H, o) => CUTS[id]?.(W, H, o) || null;
