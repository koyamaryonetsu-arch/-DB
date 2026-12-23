





import { PART4_C13A_OPEN, C13A_ACT0, C13A, C13A_KINGDOM, C13A_ACT_TITLE, C13_CHAPTER_TITLE } from './c13a-flags.js?v=fa5bfdad8296';

import { PART4_C13B_OPEN, C13B, C13B_KINGDOM, C13B_ACT_TITLE } from './c13b-flags.js?v=fa5bfdad8296';

import { PART4_C13C_OPEN, C13C, C13C_KINGDOM, C13C_ACT_TITLE } from './c13c-flags.js?v=fa5bfdad8296';


export const C13_CHAPTER = 13; // 中の 番号（しおりの 表示は「第4部 第2章」）
export const C13_TITLE_TEXT = C13_CHAPTER_TITLE;

export const C13_ACT0 = C13A_ACT0;




export const C13_KINGDOMS = [
{ n: 1, key: 'c13a', name: C13A_KINGDOM, title: C13A_ACT_TITLE, open: PART4_C13A_OPEN, start: C13A.start, clear: C13A.act1 },

{ n: 2, key: 'c13b', name: C13B_KINGDOM, title: C13B_ACT_TITLE, open: PART4_C13B_OPEN, start: C13B.start, clear: C13B.act2 },

{ n: 3, key: 'c13c', name: C13C_KINGDOM, title: C13C_ACT_TITLE, open: PART4_C13C_OPEN, start: C13C.start, clear: C13C.act3 },
];

export const C13_KINGDOM_COUNT = 3;
export const C13_STARTS = C13_KINGDOMS.map((k) => k.start);


export const C13_TRACKS = { title: 'c13_title' };


export const C13_GUEST_MAX = 143;
