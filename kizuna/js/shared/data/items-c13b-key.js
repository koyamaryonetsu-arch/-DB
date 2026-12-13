// 第4部 第2章 第2幕「明かりの国」の だいじな 物（第125回 A班。台本で わたす。data/story-c13b.js）
// ※ ネタバレ注意（docs/plan-part4.md の 12）。第2章の 大事な 装備は 第4幕に 1つ（10-0）
// ・約束のしるし（明かり）… 場面 6 で 女王から
// ・朝日のかけら … 先回りクエスト（東の 崖の 上）。持って いると ボス戦で 1回 使える（しかけは B班。id は maps/c13b-flags.js の C13B_DAWN_ITEM）
import { C13B_PROMISE_ITEM } from '../maps/c13b-names.js?v=d93f4cd22876';
import { C13B_DAWN_ITEM } from '../maps/c13b-flags.js?v=d93f4cd22876';

export const ITEMS_C13B_KEY = {
  [C13B_PROMISE_ITEM]: {
    name: '約束のしるし（明かり）', type: 'key',
    desc: '明かりの国の女王に、もらったしるし。小さな星の光が、石の中で、またたいている。\n光と夜を分け合う、約束のしるし。',
  },
  [C13B_DAWN_ITEM]: {
    name: '朝日のかけら', type: 'key',
    desc: '東の崖の上で見つけた、暖かい光のかけら。夜明けの光が、ぎゅっと、つまっている。\n夜の伯爵のまくをはらう。（伯爵が、こうもりのむれになった時に、戦いで1回使える）',
  },
};
// 読みがな（あいうえお順の ならびかえ）
export const C13B_KEY_KANA = { [C13B_PROMISE_ITEM]: 'やくそくのしるしあかり', [C13B_DAWN_ITEM]: 'あさひのかけら' };
