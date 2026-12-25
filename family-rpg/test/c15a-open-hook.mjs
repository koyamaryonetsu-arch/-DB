// 第5部 第1章 第1幕の 旗（maps/c15a-flags.js の PART5_C15A_OPEN と、第2幕の c15b-flags.js の PART5_C15B_OPEN）を、この node の 中だけ true に して 読む（第150回・第151回）
// つかいかた: node --import ./test/c15a-open-hook.mjs …
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function load(url, ctx, next) {
  const r = await next(url, ctx);
  const m = /\\/maps\\/(c15[abcd]|c16a)-flags\\.js/.exec(url);
  if (!m) return r;
  const { readFile } = await import('node:fs/promises');
  const s = await readFile(new URL(url), 'utf8');
  if (!/export const PART5_C1(?:5[ABCD]|6A)_OPEN = (true|false);/.test(s)) throw new Error('旗の 形が かわった');
  return { ...r, format: 'module', source: s.replace(/export const (PART5_C1(?:5[ABCD]|6A)_OPEN) = false;/, 'export const $1 = true;'), shortCircuit: true };
}`));
