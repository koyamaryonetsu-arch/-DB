// 第6部 第1章 第4幕の 大写し（画面 いっぱいの 絵）の 一覧 ※ ネタバレ注意。名前と 長さの 表は docs/part6-c18d-art.md
import { su, mori } from './c18d-cut-nest.js';
import { kago, bin, tegata, machi, juunana } from './c18d-cut-machi.js';
import { ashi, nade, kabe, ho, hitohari, e, hansin } from './c18d-cut-te.js';
import { todoku } from './c18d-cut-todoku.js';
import { robo } from './c18d-cut-robo.js';
import { uro, futari, modosu, mittsu } from './c18d-cut-uro.js';
const CUTS = { d_su: su, d_mori: mori, d_uro: uro, d_futari: futari, d_modosu: modosu, d_mittsu: mittsu, d_robo: robo, d_kago: kago, d_bin: bin, d_tegata: tegata, d_machi: machi, d_juunana: juunana, d_ashi: ashi, d_nade: nade, d_kabe: kabe, d_ho: ho, d_hitohari: hitohari, d_e: e, d_hansin: hansin, d_todoku: todoku };
export const CUTS18D = Object.keys(CUTS);
export const paintCut18d = (id, W, H, o, env) => CUTS[id]?.(W, H, o, env) || null; // env.folk … 家族（[{ look, job, eq }]）
