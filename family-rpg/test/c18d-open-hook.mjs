// 第6部 第1章 第1〜4幕の 旗を、この node の 中だけ true に して 読む（c18a-open-hook.mjs と 同じ しくみ。第4幕だけ 開く 事は ない）
// つかいかた: node --import ./test/c18d-open-hook.mjs …（C18D_SHUT=1 … 第4幕だけ 閉じた 形。c18d-hidden.test.js）
//   第2章（c19a）は、開いた 後も ここでは 閉じる
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function load(url, ctx, next) {
  const r = await next(url, ctx), m = /\\/maps\\/c(18[abcd]|19a)-flags\\.js/.exec(url);
  if (!m) return r;
  const { readFile } = await import('node:fs/promises');
  const name = 'PART6_C' + m[1].toUpperCase() + '_OPEN', s = await readFile(new URL(url), 'utf8'), re = new RegExp('export const ' + name + ' = (true|false);');
  if (!re.test(s)) throw new Error('旗の 形が かわった');
  return { ...r, format: 'module', source: s.replace(re, 'export const ' + name + ' = ' + (m[1] === '19a' ? false : m[1] === '18d' ? FOURTH : true) + ';'), shortCircuit: true };
}`.replace('FOURTH', String(process.env.C18D_SHUT !== '1'))));
