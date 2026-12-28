// 第6部「行ってらっしゃい」第1章「帰らずの嵐」第3幕「帆の下の町」の 台本（物語の 係）※ ネタバレ注意（docs/part6/plan-c18c.md・docs/part6/serifu-c18c.txt）
//   いまは 下じき（場面は まだ ない）。story-c16bc.js の applyCh16bc から、第2幕の あとに まぜる
import { C18_CHAPTER_TITLE } from '../maps/c18a-flags.js';
import { C18C_ACT_TITLE } from '../maps/c18c-flags.js';
import { playScripts18c, PLAY18C_STORY } from './story-c18c-play.js';

export const C18C_TITLE = { chapter: `第1章　${C18_CHAPTER_TITLE}`, act: `第3幕　${C18C_ACT_TITLE}` };
export const c18cTitleSteps = () => [['chapter', C18C_TITLE.chapter, C18C_TITLE.act]];
export const c18cScripts = (open) => ({ ...playScripts18c(open) }); // { 台本の id: (x) => 段 }
export const CH18C_STORY_SCRIPTS = [...PLAY18C_STORY];
export const CH18C_OBJECTIVE_TARGETS = {}, CH18C_OBJECTIVE_TALK = {};
export function applyCh18c(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  Object.assign(SCRIPTS, c18cScripts(open));
  for (const id of CH18C_STORY_SCRIPTS) { STORY_SCRIPTS.add(id); SCRIPTS[id].split = true; } // split … 家族が 分かれて 同時に 進めて よい
}
