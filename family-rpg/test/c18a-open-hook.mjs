// 第6部 第1章 第1幕の 旗を、この node の 中だけ true に して 読む（第173回。c17d-open-hook.mjs と 同じ しくみ）
// つかいかた: node --import ./test/c18a-open-hook.mjs …
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function load(url, ctx, next) {
  const r = await next(url, ctx);
  if (!/\\/maps\\/c18a-flags\\.js/.test(url)) return r;
  const { readFile } = await import('node:fs/promises');
  const s = await readFile(new URL(url), 'utf8'), re = /export const PART6_C18A_OPEN = (true|false);/;
  if (!re.test(s)) throw new Error('旗の 形が かわった');
  return { ...r, format: 'module', source: s.replace(re, 'export const PART6_C18A_OPEN = true;'), shortCircuit: true };
}`));
