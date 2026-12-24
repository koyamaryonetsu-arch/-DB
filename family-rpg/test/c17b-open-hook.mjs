// 第5部 第1章・第2章と 第3章 第2幕までの 旗を、この node の 中だけ true に して 読む（第159回。c17-open-hook.mjs と 同じ しくみ。あちらは 第1幕までの まま）
// つかいかた: node --import ./test/c17b-open-hook.mjs …
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function load(url, ctx, next) {
  const r = await next(url, ctx);
  const m = /\\/maps\\/(c1(?:5[abcd]|6[abcd]|7[ab]))-flags\\.js/.exec(url);
  if (!m) return r;
  const { readFile } = await import('node:fs/promises');
  const s = await readFile(new URL(url), 'utf8');
  if (!/export const PART5_C1(?:5[ABCD]|6[ABCD]|7[AB])_OPEN = (true|false);/.test(s)) throw new Error('旗の 形が かわった');
  return { ...r, format: 'module', source: s.replace(/export const (PART5_C1(?:5[ABCD]|6[ABCD]|7[AB])_OPEN) = false;/, 'export const $1 = true;'), shortCircuit: true };
}`));
