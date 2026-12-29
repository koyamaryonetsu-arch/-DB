// 本物の 台本の 写し。c15a-play.js は 読みこむと 第5部の 台本を 入れ直し、後の 幕の「前からの 人」の 包みが はずれる → いちばん 先に 読んで、後で もどす（putBack）
import { SCRIPTS } from '../public/js/shared/data/story.js';
const REAL = { ...SCRIPTS }; export const putBackScripts = () => Object.assign(SCRIPTS, REAL);
