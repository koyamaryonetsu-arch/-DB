// 第139回 D1の 2回目: けもの・鳥・虫・カニ・竜 33ひき（1回目は mon-fine-d1*.js。どうぐは mon-fine-d1-kit.js）
//   -beast.js … けもの、-bird.js … 鳥と コウモリ、-bug.js … 虫と カニ、-misc.js … カメ・カエル・竜・ミミズ など
import { D1B_BEAST } from './mon-fine-d1b-beast.js';
import { D1B_BIRD } from './mon-fine-d1b-bird.js';
import { D1B_BUG } from './mon-fine-d1b-bug.js';
import { D1B_MISC } from './mon-fine-d1b-misc.js';

export const D1B = { ...D1B_BEAST, ...D1B_BIRD, ...D1B_BUG, ...D1B_MISC };
