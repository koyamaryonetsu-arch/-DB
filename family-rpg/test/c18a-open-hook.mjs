// 第6部 第1章 第1幕の 旗を、この node の 中だけ true に して 読む（第173回。c17d-open-hook.mjs と 同じ しくみ）
// つかいかた: node --import ./test/c18a-open-hook.mjs …
//   第2章（c19a）は、開いた 後も ここでは 閉じる（第1章の 間の 幕は、今の 旗の まま）
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function load(url, ctx, next) {
  const r = await next(url, ctx);
  const m = /\\/maps\\/c(18a|19a)-flags\\.js/.exec(url); if (!m) return r;
  const { readFile } = await import('node:fs/promises');
  const name = 'PART6_C' + m[1].toUpperCase() + '_OPEN', s = await readFile(new URL(url), 'utf8'), re = new RegExp('export const ' + name + ' = (true|false);');
  if (!re.test(s)) throw new Error('旗の 形が かわった');
  return { ...r, format: 'module', source: s.replace(re, 'export const ' + name + ' = ' + (m[1] === '18a') + ';'), shortCircuit: true };
}`));
