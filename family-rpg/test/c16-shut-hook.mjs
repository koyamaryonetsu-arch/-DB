// 第5部 第2章・第3章の 旗を、この node の 中だけ false（閉じた 形）に して 読む（しくみは c16-open-hook.mjs と 同じ）
// 閉じた 形でも 正しい かを 見る 時に 使う: node --import ./test/c16-shut-hook.mjs …
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function load(url, ctx, next) {
  const r = await next(url, ctx);
  const m = /\\/maps\\/(c1(?:6[abcd]|7[abcd]))-flags\\.js/.exec(url);
  if (/\\/maps\\/c1(?:8[a-d]|9a)-flags\\.js/.test(url)) { // 第6部は いつも 閉じた 形
    const t = await (await import('node:fs/promises')).readFile(new URL(url), 'utf8'), re = /export const (PART6_C1(?:8[A-D]|9A)_OPEN) = (true|false);/;
    if (!re.test(t)) throw new Error('旗の 形が かわった');
    return { ...r, format: 'module', source: t.replace(re, 'export const $1 = false;'), shortCircuit: true };
  }
  if (!m) return r;
  const { readFile } = await import('node:fs/promises');
  const s = await readFile(new URL(url), 'utf8');
  if (!/export const PART5_C1(?:5[ABCD]|6[ABCD]|7[ABCD])_OPEN = (true|false);/.test(s)) throw new Error('旗の 形が かわった');
  return { ...r, format: 'module', source: s.replace(/export const (PART5_C1(?:5[ABCD]|6[ABCD]|7[ABCD])_OPEN) = true;/, 'export const $1 = false;'), shortCircuit: true };
}`));
