// 第6部 第1章 第1〜3幕の 旗を、この node の 中だけ true に して 読む（c18a-open-hook.mjs と 同じ しくみ。第3幕だけ 開く 事は ない）
//   第4幕は、開いた 後も ここでは 閉じる（第3幕の 終わりで 止まる 形を しらべる）
// つかいかた: node --import ./test/c18c-open-hook.mjs …（C18C_SHUT=1 … 第3幕だけ 閉じた 形。c18c-hidden.test.js）
//   第2章（c19a）は、開いた 後も ここでは 閉じる
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function load(url, ctx, next) {
  const r = await next(url, ctx), m = /\\/maps\\/c(18[abcd]|19a)-flags\\.js/.exec(url);
  if (!m) return r;
  const { readFile } = await import('node:fs/promises');
  const name = 'PART6_C' + m[1].toUpperCase() + '_OPEN', s = await readFile(new URL(url), 'utf8'), re = new RegExp('export const ' + name + ' = (true|false);');
  if (!re.test(s)) throw new Error('旗の 形が かわった');
  return { ...r, format: 'module', source: s.replace(re, 'export const ' + name + ' = ' + (m[1] === '19a' || m[1] === '18d' ? false : m[1] === '18c' ? THIRD : true) + ';'), shortCircuit: true };
}`.replace('THIRD', String(process.env.C18C_SHUT !== '1'))));
