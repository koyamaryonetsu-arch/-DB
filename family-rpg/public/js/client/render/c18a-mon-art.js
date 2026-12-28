// 第6部 第1章 第1幕の 魔物 6ぴき・錨鳴らし・船呑み（第173回）: これまでの 絵（res 4）の 代わり。こまかい 絵を ちぢめて つかう（作り方は c17-art.js と おなじ）※ ネタバレ注意
import { addFineArt } from './c15-fine-fallback.js';
import { C18A } from './mon-fine-c18a.js';
import { C18A_BOSS } from './mon-fine-c18a-boss.js';

const PAL = ['#ffffff', '#080a11', '#b99543', '#425a79', '#89c4c1', '#eeda96', '#863a33', '#8a8486', '#32472d', '#caded8', '#dd9c7e', '#667f4e', '#4b9290', '#beb9a8', '#b35a49', '#fef4c8', '#5c4b4c', '#8c6c2e', '#b97a6e', '#76ad9b', '#1f1c38', '#5a3120', '#94ae74', '#726270', '#333c5a', '#927e58', '#9a9fb2', '#cfaf5b', '#e5cfbc', '#d8fff4', '#b49992', '#8b5851', '#dac37c', '#382118', '#6b542a', '#67788f', '#507d71', '#2a625d', '#a4d8d2', '#452e3e', '#e7b79b', '#b49d6a', '#46613c', '#bdc2c9', '#7c9662', '#778ca5', '#6d9883', '#f0ede5', '#4d635c', '#97ae96', '#a47f35', '#1f3121', '#706245', '#c9af8c', '#1e3e44', '#b07a51'];
export const addC18aArt = (ART) => addFineArt(ART, [...Object.keys(C18A), ...Object.keys(C18A_BOSS)], PAL);
