// 第6部 第1章 第1〜4幕と 第2章 第1・2幕の 旗を、この node の 中だけ true に して 読む（c18a-open-hook.mjs と 同じ しくみ。第2章だけ 開く 事は ない）
// つかいかた: node --import ./test/c19b-open-hook.mjs …（C19B_SHUT=1 … 第2幕だけ 閉じた 形）
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function load(url, ctx, next) {
  const r = await next(url, ctx), m = /\\/maps\\/c(18[abcd]|19[ab])-flags\\.js/.exec(url);
  if (!m) return r;
  const { readFile } = await import('node:fs/promises');
  const name = 'PART6_C' + m[1].toUpperCase() + '_OPEN', s = await readFile(new URL(url), 'utf8'), re = new RegExp('export const ' + name + ' = (true|false);');
  if (!re.test(s)) throw new Error('旗の 形が かわった');
  return { ...r, format: 'module', source: s.replace(re, 'export const ' + name + ' = ' + (m[1] === '19b' ? FIFTH : true) + ';'), shortCircuit: true };
}`.replace('FIFTH', String(process.env.C19B_SHUT !== '1'))));
