// 第6部「行ってらっしゃい」第1章「帰らずの嵐」第1幕「鳥のいない朝」の 台本（第173回 物語の 係）※ ネタバレ注意（docs/plan-part6.md・docs/part6/serifu-c18a.txt）
//   いまは 下じき（場面は まだ ない）。story-c16bc.js の applyCh16bc から まぜる
import { PART6_TITLE, C18_CHAPTER_TITLE, C18A_ACT_TITLE } from '../maps/c18a-flags.js';

export const C18A_TITLE = { chapter: `第1章　${C18_CHAPTER_TITLE}`, act: `第1幕　${C18A_ACT_TITLE}` };
export const c18aTitleSteps = () => [['chapter', '第6部', PART6_TITLE], ['chapter', C18A_TITLE.chapter, C18A_TITLE.act]];
export const c18aScripts = () => ({}); // (open) => ({ 台本の id: (x) => 段 })
export const CH18A_STORY_SCRIPTS = [];
export const CH18A_OBJECTIVE_TARGETS = {}, CH18A_OBJECTIVE_TALK = {};
export function applyCh18a(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  Object.assign(SCRIPTS, c18aScripts(open));
  for (const id of CH18A_STORY_SCRIPTS) { STORY_SCRIPTS.add(id); SCRIPTS[id].split = true; } // split … 家族が 分かれて 同時に 進めて よい
}
