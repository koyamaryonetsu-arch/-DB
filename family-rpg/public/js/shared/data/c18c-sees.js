// 第6部 第1章 第3幕: リーダーが 見ない まま 進まない ように する 表（物語の 係）※ ネタバレ注意。family-call-c16.js（CALLS16）と owner-sees.js から まぜる。幕が 閉じて いる 間は 空
//   need … リーダーが その場に いないと 始まらない（1・4・7・8・10〜12）・all … 町に いる 家族も 呼ぶ。形は c18b-sees.js と 同じ
import { PART6_C18C_OPEN } from '../maps/c18c-flags.js';

const open = (o) => (PART6_C18C_OPEN ? o : {});
export const CALLS18C = open({}); // 場面と いっしょに 足す
export const SEES18C = open({});
export const LATER18C = open({});
