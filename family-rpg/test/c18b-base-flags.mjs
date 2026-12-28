// 第6部 第1章 第1幕を 終えた 人の しるし（第2幕の 小さな テストが 使う）
import { C15A } from '../public/js/shared/maps/c15a-flags.js';
import { C16A } from '../public/js/shared/maps/c16a-flags.js';
import { C16B } from '../public/js/shared/maps/c16b-flags.js';
import { C16C } from '../public/js/shared/maps/c16c-flags.js';
import { C16D } from '../public/js/shared/maps/c16d-flags.js';
import { C17A } from '../public/js/shared/maps/c17a-flags.js';
import { C17B } from '../public/js/shared/maps/c17b-flags.js';
import { C17C } from '../public/js/shared/maps/c17c-flags.js';
import { C17D } from '../public/js/shared/maps/c17d-flags.js';
import { C18A_LINE } from '../public/js/shared/maps/c18a-flags.js';
export const baseFlags = () => Object.fromEntries(['p_attack', 'c15_act1', 'c15_act2', 'c15_act3', 'c15_clear', ...[C15A, C16A, C16B, C16C, C16D, C17A, C17B, C17C, C17D].flatMap((o) => Object.values(o)).filter((f) => typeof f === 'string'), ...C18A_LINE].map((f) => [f, true]));
