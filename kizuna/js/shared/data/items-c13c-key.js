// 第4部 第2章 第3幕「風の国」の だいじな 物（第126回 A班。台本で わたす。data/story-c13c.js）
// ※ ネタバレ注意（docs/plan-part4.md の 13）。第2章の 大事な 装備は 第4幕に 1つ（10-0）
// ・約束のしるし（風）… 場面 6 で 王から
// ・金のくつ … 先回りクエスト（山の 上の ほこら）。持って いると ボス戦で 1回 たつまきを 消せる
//   （しかけは B班。id は maps/c13c-flags.js の C13C_BOOTS_ITEM。より道 2.0 の 先回りの わく … data/quests-v2.js の QV_PREP の c2）
import { C13C_PROMISE_ITEM } from '../maps/c13c-names.js?v=c9e8253a83bc';
import { C13C_BOOTS_ITEM } from '../maps/c13c-flags.js?v=c9e8253a83bc';

export const ITEMS_C13C_KEY = {
  [C13C_PROMISE_ITEM]: {
    name: '約束のしるし（風）', type: 'key',
    desc: '風の国の王に、もらったしるし。石の中で、小さな風車が、くるくる回っている。\n風を分け合う、約束のしるし。',
  },
  [C13C_BOOTS_ITEM]: {
    name: '金のくつ', type: 'key',
    desc: '山の上の、古いほこらで見つけた、金色のくつ。はくと、足が、地面にぴたりとつく。\nどんな風にも、飛ばされない。（西の魔女の、たつまきを、戦いで1回消せる）',
  },
};
// 読みがな（あいうえお順の ならびかえ）
export const C13C_KEY_KANA = { [C13C_PROMISE_ITEM]: 'やくそくのしるしかぜ', [C13C_BOOTS_ITEM]: 'きんのくつ' };
