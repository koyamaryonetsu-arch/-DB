// 第6部 第1章 第3幕: 戦いと 物語の 口 BATTLE18C（物語の 係。文と 間だけ。動かすのは 戦いの 係の shared/battle-c18c.js・client/battle-c18.js）※ ネタバレ注意（docs/part6/serifu-c18c.txt の 10-2・10-3）
//   needle … ほころびの 体力が 半分に なった 時の、戦いの 中の 短い 場面（ぜんぶで 12秒まで。戦いは 止まる）
//     steps の 1つ: { cut: 大写しの id（render/c18c-cut-art.js の CUTS18C。c_oreta 折れた針・c_hari 三本の針）, ms } ／ { sfx, ms } ／ { say: [名前, 文], ms }。トワの 顔は うつさない・針の 説明は しない
//     button … 家族 みんなの 画面に 出る ボタン。一番 早く 押した 人が 渡す。wait まで だれも 押さなければ who（ノクト）。途中で 切れた 人が 押した 事には しない
//     need … ここから 口が ふさがるのに 足りる ぬい目の 数
import { TOWA18 } from '../maps/c18c-names.js';

export const BATTLE18C = {
  seams: 8,
  needle: {
    at: 0.5,
    open: [{ cut: 'c_oreta', ms: 0 }, { sfx: 'c18c_break', ms: 3000 }, { say: [TOWA18, '……替えが、'], ms: 1200 }],
    cut: 'c_hari', button: '針を、渡す', wait: 8000, who: 'ノクト',
    close: [{ sfx: 'c18a_cloth', ms: 1500 }], // 指が はまる 間
    need: 6,
  },
};
