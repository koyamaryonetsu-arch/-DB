// 第5部 第1章 第1幕の 旗（maps/c15a-flags.js の PART5_C15A_OPEN）を、この node の 中だけ true に して 読む（第150回）
// つかいかた: node --import ./test/c15a-open-hook.mjs …
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function load(url, ctx, next) {
  const r = await next(url, ctx);
  if (!url.includes('/maps/c15a-flags.js')) return r;
  const { readFile } = await import('node:fs/promises');
  const s = await readFile(new URL(url), 'utf8');
  if (!/export const PART5_C15A_OPEN = (true|false);/.test(s)) throw new Error('旗の 形が かわった');
  return { ...r, format: 'module', source: s.replace(/export const PART5_C15A_OPEN = false;/, 'export const PART5_C15A_OPEN = true;'), shortCircuit: true };
}`));
