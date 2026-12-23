// 第139回 D1 4回目: 細かい 絵が なかった のこりの 魔物（絵は mon-fine-d1c-*.js）
import { D1CN } from './mon-fine-d1c-night.js';
import { D1CG } from './mon-fine-d1c-guard.js';
import { D1CB } from './mon-fine-d1c-big.js';
import { D1CS } from './mon-fine-d1c-sea.js';
import { D1CF } from './mon-fine-d1c-flower.js';

export const D1C = { ...D1CN, ...D1CG, ...D1CB, ...D1CS, ...D1CF };
