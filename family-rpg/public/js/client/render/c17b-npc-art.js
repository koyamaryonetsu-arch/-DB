// 第5部 第3章 第2幕（第159回 絵の 係）: 役者として 出る 物の こまかい 絵。c17bx-npc-art.js（仮の 形）より 先に 見る。名前は おなじ c17bx_…
//   bed・bed_on … 一番 奥の、1024番の ゆりかご。からは 入って いない。小さな 古い 毛布が たたんで ある（on … 札の 灯りと、あごの あとの へこみ）
//   try_… … その ゆりかごに 入ろうと する 相棒。ゆりかごの「おく」と「手前」の 間に、相棒の 絵を はさむ
import { renderNpc, kit } from './c15-buddy-art.js';
import { cradleArt, oldBlanket, oldCorner } from './c17b-scene-parts.js';

const memo = new Map(), once = (k, fn) => { if (!memo.has(k)) memo.set(k, fn()); return memo.get(k); };
const bed = (layer, on, dent) => once(`${layer}|${on}|${dent}`, () => renderNpc([32, 22], 2, (cv, F) => cradleArt(kit(cv, F).sub(0, -3.4, 0, 2), layer, { on, in: oldBlanket(dent), over: oldCorner })));
// 絵 s を、こまかさを そろえて p に かさねる。(x, y) … まん中の 下
export function lay(p, s, x, y) { const z = p.res / s.res, w = Math.round(s.w * z), h = Math.round(s.h * z), X = Math.round(x * p.res - w / 2), Y = Math.round(y * p.res - h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = s.px[Math.floor(j / z) * s.w + Math.floor(i / z)]; if (c) p.set(X + i, Y + j, c); } }
// もとの 仮の 絵と おなじ 大きさの 紙・おなじ 足もと。buddy(p) が 相棒を おす
export function tryLayers(p, k, x, y, buddy) { const chin = k === 'chin'; lay(p, bed('back', 0, chin), x, y); if (!chin) buddy(); lay(p, bed('front', 0, 0), x, y); if (chin) buddy(); }

const ART = { bed: () => bed('', 0, 0), bed_on: () => bed('', 1, 1) };
export function paintC17bFine(k) { return ART[k] ? { done: ART[k]() } : null; }
