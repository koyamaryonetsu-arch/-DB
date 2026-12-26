// 本物の 相棒の 台本を とって おく（c15a-play.js が 第1幕を もう 一度 つなぐと、あとの 幕が つつんだ 分が 消えるため。c15a-play.js より 先に 読む）
import { SCRIPTS } from '../public/js/shared/data/story.js';
const real = SCRIPTS.c15a_buddy;
export const realBuddy = () => { SCRIPTS.c15a_buddy = real; };
