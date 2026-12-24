// 第5部 第1章 第4幕（第154回）: フィールドの 大あごの王の 部品のわく（絵は c15d-king-art.js。つなぐのは c15d-king.js）
//   c15-dino-parts.js の DINO_PARTS に「king: KING_PARTS」で まざる（うらの はたらき手が kind 'king' で かく）
//   わく: w・h（ドット）、x・y … 原点。体と くびは 1まい（つなぎ目が 出ない）。torso … ふだん、low … 頭を 下げた 時
import { at } from './mon-fine-kit.js';
import { kit } from './c15-buddy-art.js';
import { kFins, kBody, kNeck, kHead, kThigh, kShin, kFoot, kArm, kTail } from './c15d-king-art.js';

const kOf = (cv, s = 1) => kit(cv, at(0, 0, 0, s)), P = (w, h, x, y, paint) => ({ w, h, x, y, paint });
export const KING_NECK = { torso: [-84, -36], low: [-90, 12] }; // 頭の つけ根（こしから。戦いの 絵と おなじ）
export const KING_TAIL = 106; // しっぽの 長さ
const torso = (k) => (cv) => { const K = kOf(cv), [x, y] = KING_NECK[k]; kFins(K, 0); kBody(K); kNeck(K.sub(-48, -10), [x + 48, y + 10]); };
const head = (o) => (cv) => kHead(kOf(cv, 1.04), { sad: true, look: [-0.18, 0.08], ...o });
export const KING_PARTS = {
  torso: P(182, 122, 118, 80, torso('torso')), low: P(188, 146, 124, 80, torso('low')),
  head: P(122, 88, 88, 52, head({ open: 0.06 })), head_shut: P(122, 88, 88, 52, head({ open: 0.02, shut: 1 })), head_roar: P(122, 122, 88, 52, head({ open: 0.98, mad: true, sad: false })),
  tail: P(140, 54, 24, 27, (cv) => kTail(kOf(cv), [0, 0.27, 0.54, 0.79, 1].map((u) => [u * KING_TAIL, 0]))),
  thigh: P(66, 90, 34, 30, (cv) => kThigh(kOf(cv))), shin: P(38, 66, 19, 17, (cv) => kShin(kOf(cv))), foot: P(66, 34, 44, 13, (cv) => kFoot(kOf(cv))), arm: P(48, 38, 31, 17, (cv) => kArm(kOf(cv))),
};
