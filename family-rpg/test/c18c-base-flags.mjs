// 第6部 第1章 第2幕を 終えた 人の しるし（第3幕の 小さな テストが 使う）
import { C18B_LINE } from '../public/js/shared/maps/c18b-flags.js';
import { baseFlags as base } from './c18b-base-flags.mjs';
export const baseFlags = () => ({ ...base(), ...Object.fromEntries(C18B_LINE.map((f) => [f, true])) });
