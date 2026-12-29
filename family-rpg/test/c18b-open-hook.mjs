// 第6部 第1章 第1幕と 第2幕の 旗を、この node の 中だけ true に して 読む（c18a-open-hook.mjs と 同じ しくみ。第2幕だけ 開く 事は ない）
//   第3・4幕は、開いた 後も ここでは 閉じる（第2幕の 物だけ 数える・第2幕の 終わりで 止まる 形を しらべる）
// つかいかた: node --import ./test/c18b-open-hook.mjs …（C18B_SHUT=1 … 第2幕だけ 閉じた 形。c18b-hidden.test.js）
//   第2章（c19a）は、開いた 後も ここでは 閉じる
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function load(url, ctx, next) {
  const r = await next(url, ctx), m = /\\/maps\\/c(18[abcd]|19a)-flags\\.js/.exec(url);
  if (!m) return r;
  const { readFile } = await import('node:fs/promises');
  const name = 'PART6_C' + m[1].toUpperCase() + '_OPEN', s = await readFile(new URL(url), 'utf8'), re = new RegExp('export const ' + name + ' = (true|false);');
  if (!re.test(s)) throw new Error('旗の 形が かわった');
  return { ...r, format: 'module', source: s.replace(re, 'export const ' + name + ' = ' + (m[1] === '19a' || m[1] === '18c' || m[1] === '18d' ? false : m[1] === '18b' ? SECOND : true) + ';'), shortCircuit: true };
}`.replace('SECOND', String(process.env.C18B_SHUT !== '1'))));
