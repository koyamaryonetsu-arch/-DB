// 第6部「行ってらっしゃい」第1章「帰らずの嵐」第3幕（帆の下の町） の 名前の 約束。※ ネタバレ注意（docs/plan-part6.md）
//   土地の 係が 先に おいた 小さな 下じき（地図の 名前・印・タイルの わく だけ）。物語の 係が 足して 仕上げる
//   ★ 開く 時は、第1・2幕の 旗も かならず true
import { C18B } from './c18b-flags.js';

export const PART6_C18C_OPEN = false;
export const C18C_NEED = C18B.act2; // 第2幕の 題の あと

// ───── 物語の すすみぐあい（セーブは この 印が ふえるだけ）─────
export const C18C = { start: 'c18c_start', guest: 'c18c_guest', home: 'c18c_home', window: 'c18c_window', moth: 'c18c_moth', tear: 'c18c_tear', act3: 'c18_act3' };
export const C18C_LINE = Object.values(C18C);
export const C18C_ACT_TITLE = '帆の下の町';

// ───── 地図 ─────
export const C18C_MAP = { town: 'c18c_town', edge: 'c18c_edge', s1: 'c18c_sail_1', s2: 'c18c_sail_2', s3: 'c18c_sail_3', top: 'c18c_top' };
export const C18C_MAP_IDS = Object.values(C18C_MAP);
export const C18C_TILES = { land: [2201, 2270], story: [2271, 2300] }; // タイルの 番号（土地の 係 C18C_・物語の 係 C18CX_）。わくは test/ch9-base.test.js
