// 第5部 第1章・第2章と 第3章 第3幕までの 旗を、この node の 中だけ true に して 読む（第159回。c17-open-hook.mjs と 同じ しくみ。c17b-open-hook は 第2幕まで）
// これより 先の 幕は、旗が 開いた 後も 閉じた 形で 読む（この 幕までの 形を ためすため）
// つかいかた: node --import ./test/c17c-open-hook.mjs …
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function load(url, ctx, next) {
  const r = await next(url, ctx);
  const m = /\\/maps\\/(c1(?:5[abcd]|6[abcd]|7[abcd]))-flags\\.js/.exec(url);
  if (/\\/maps\\/c1(?:8[a-d]|9a)-flags\\.js/.test(url)) { // 第6部は いつも 閉じた 形
    const t = await (await import('node:fs/promises')).readFile(new URL(url), 'utf8'), re = /export const (PART6_C1(?:8[A-D]|9A)_OPEN) = (true|false);/;
    if (!re.test(t)) throw new Error('旗の 形が かわった');
    return { ...r, format: 'module', source: t.replace(re, 'export const $1 = false;'), shortCircuit: true };
  }
  if (!m) return r;
  const { readFile } = await import('node:fs/promises');
  const s = await readFile(new URL(url), 'utf8');
  if (!/export const PART5_C1(?:5[ABCD]|6[ABCD]|7[ABCD])_OPEN = (true|false);/.test(s)) throw new Error('旗の 形が かわった');
  return { ...r, format: 'module', source: s.replace(/export const (PART5_C1(?:5[ABCD]|6[ABCD]|7[ABC])_OPEN) = false;/, 'export const $1 = true;').replace(/export const (PART5_C17[D]_OPEN) = true;/, 'export const $1 = false;'), shortCircuit: true };
}`));
