// 第4部 第3章 第3幕の 切りかえ（第147回 F班が 曲を かくす ために 先に 置いた 小さな 形）
// ★ A役が 同じ 名前の ファイルを 作る。取りこむ 時は A役の ファイルを そのまま 使う（PART4_C14C_OPEN と hideC14C の 2つが あれば よい）
import { hideC14a } from './c14a-flags.js';

export const PART4_C14C_OPEN = false;
export const hideC14c = (table, add, open = PART4_C14C_OPEN) => hideC14a(table, add, open);
