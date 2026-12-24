// 第5部 第1章と 第2章・第3章 第1幕の 旗（maps/c15a〜d-flags.js・c16b・c16c・c16d〈あれば c16a も〉）を・c17a）を、この node の 中だけ true に して 読む（第159回。c16-open-hook.mjs と 同じ しくみ）
// つかいかた: node --import ./test/c17-open-hook.mjs …
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function load(url, ctx, next) {
  const r = await next(url, ctx);
  const m = /\\/maps\\/(c1(?:5[abcd]|6[abcd]|7a))-flags\\.js/.exec(url);
  if (!m) return r;
  const { readFile } = await import('node:fs/promises');
  const s = await readFile(new URL(url), 'utf8');
  if (!/export const PART5_C1(?:5[ABCD]|6[ABCD]|7A)_OPEN = (true|false);/.test(s)) throw new Error('旗の 形が かわった');
  return { ...r, format: 'module', source: s.replace(/export const (PART5_C1(?:5[ABCD]|6[ABCD]|7A)_OPEN) = false;/, 'export const $1 = true;'), shortCircuit: true };
}`));
