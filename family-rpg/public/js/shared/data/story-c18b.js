// 第6部「行ってらっしゃい」第1章「帰らずの嵐」第2幕「びんの山」の 台本（物語の 係）※ ネタバレ注意（docs/part6/plan-c18b.md・docs/part6/serifu-c18b.txt）
//   いまは 下じき（場面は まだ ない）。story-c16bc.js の applyCh16bc から、第1幕の あとに まぜる
import { C18_CHAPTER_TITLE } from '../maps/c18a-flags.js';
import { C18B_ACT_TITLE } from '../maps/c18b-flags.js';

export const C18B_TITLE = { chapter: `第1章　${C18_CHAPTER_TITLE}`, act: `第2幕　${C18B_ACT_TITLE}` };
export const c18bTitleSteps = () => [['chapter', C18B_TITLE.chapter, C18B_TITLE.act]];
export const c18bScripts = () => ({}); // (open) => ({ 台本の id: (x) => 段 })
export const CH18B_STORY_SCRIPTS = [];
export const CH18B_OBJECTIVE_TARGETS = {}, CH18B_OBJECTIVE_TALK = {};
export function applyCh18b(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  Object.assign(SCRIPTS, c18bScripts(open));
  for (const id of CH18B_STORY_SCRIPTS) { STORY_SCRIPTS.add(id); SCRIPTS[id].split = true; } // split … 家族が 分かれて 同時に 進めて よい
}
