// 第4部 第3章 第2幕「五つめの国」の 切りかえ（第146回 F班が 曲を かくす ために 先に 置いた 小さな 形。
// ★ A班が 同じ 名前の ファイルを 作る。取りこむ 時は A班の ファイルを そのまま 使う（PART4_C14B_OPEN と hideC14b の 2つが あれば よい）
import { hideC14a } from './c14a-flags.js';

export const PART4_C14B_OPEN = false;
export const hideC14b = (table, add, open = PART4_C14B_OPEN) => hideC14a(table, add, open);
