// maps/npc.js の npc() に 渡した 設定を 全部 おぼえて おく（test/c18-npc-opts.mjs だけが 使う）。globalThis.NPC_OPTS … [{ id, opts（書いた 設定）, made（できた 人）, from（書いた ファイル） }]
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
const HEAD = 'opts = {}) {\n  return {', END = ' };\n}';
registerHooks({ load(url, ctx, next) {
  const r = next(url, ctx); if (!url.endsWith('/shared/maps/npc.js')) return r;
  const s = readFileSync(new URL(url), 'utf8'); if (!s.includes(HEAD) || !s.includes(END)) throw new Error('npc.js の 形が かわった（test/npc-opts-hook.mjs も 直す）');
  return { ...r, format: 'module', source: s.replace(HEAD, 'opts = {}) {\n  const made = {').replace(END, ` };
  (globalThis.NPC_OPTS ||= []).push({ id, opts: { ...opts }, made, from: new Error().stack.split('\\n').map((l) => /\\/maps\\/([\\w-]+\\.js)/.exec(l)?.[1]).find((f) => f && f !== 'npc.js') || '' });
  return made;\n}`) };
} });
