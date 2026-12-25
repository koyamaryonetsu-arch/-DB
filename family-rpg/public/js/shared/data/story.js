// ものがたりの だいほん
//
// だいほんは「ステップ」の ならび。サーバーが じゅんばんに すすめる。
//   ['say', はなす人, 'ことば']        {name} は はなしかけた人の なまえ
//   ['choice', 'しつもん', ['はい','いいえ'], [はいの ステップ, いいえの ステップ]]
//   ['if', (x) => じょうけん, [そうなら], [ちがうなら]]
//   ['flag', 'フラグ']  ['item', 'どうぐ', こすう]  ['takeItem', 'どうぐ', こすう]  ['gold', ゴールド]
//   ['objective', 'つぎの もくひょう']  ['battle', 'たたかいID']  ['guest', 'ルカ' or null]
//   ['shop', 'みせID']  ['inn', ねだん]  ['church']  ['jobChange']  ['tavern']  ['board']  ['starTrade']
//   ['fade', 'out'|'in']  ['flash']  ['shake']  ['night', true|false]  ['bgm', 'きょく'|null]  ['sfx', 'おと']  ['wait', ミリびょう]
//   ['actor', ID, {sprite, x, y, dir}]  ['move', ID, [[x,y],...]]  ['face', ID, 'up']  ['remove', ID]
//   ['teleport', 'map', x, y, 'dir']  ['spawn', 'map', x, y]  ['chapter', 'だい1しょう', 'サブタイトル']
//
// x（じょうほう）: x.name x.flag('f') x.has('item') x.count('item') x.kills('monster') x.quest('key')
import { POS } from '../maps/index.js';
import { PLACES } from '../maps/overworld.js';
import { abilityLabel } from '../ability-label.js';
import { learnedAbilities, comboUnlocked, hiraAllowed, hiraRelated, partyJobSet } from '../stats.js';
import { HIRAMEKI, hiraRatio } from './hirameki.js';
import { CH2_STEPS, CH2_STORY_SCRIPTS, CH2_SCRIPTS } from './story-ch2.js';
import { CH3_STEPS, CH3_STORY_SCRIPTS, CH3_SCRIPTS, elderCh3, byeLeft, dragonRest } from './story-ch3.js';
import { CH4_STEPS, CH4_STORY_SCRIPTS, CH4_SCRIPTS, elderCh4 } from './story-ch4.js';
import { saraLeft, saraRest } from './story-ch4-temple.js';
import { CH5_STEPS, CH5_STORY_SCRIPTS, CH5_SCRIPTS, CH5_TOWN_LINES, elderCh5 } from './story-ch5.js';
// 第2部 第6章「時の砂時計」Step 1・2（story-ch6.js）
import { CH6_STEPS, applyCh6 } from './story-ch6.js';
// 第2部 第7章 第1幕「緑の王国」Step 1・2（story-c7.js）
import { CH7_STEPS, applyCh7 } from './story-c7.js';
// 第2部 第8章 第1幕「月の王宮のうらぎり」Step 1・2（story-c8.js）
import { CH8_STEPS, applyCh8 } from './story-c8.js';
// 第3部 第1章「おちてきた星の子」（story-c9.js。第90回 Z班の 下じき。今は 何も つながない）
import { CH9_STEPS, applyCh9 } from './story-c9.js';
import { wrapC9cdGrave } from './sidequests-c9cd.js';
// 第94回 A班: 第3部 第2章「七つの星の音」（story-c10.js）
import { CH10_STEPS, applyCh10 } from './story-c10.js';
// 第100回 A班: 第3部 第3章「星の海」（story-c11.js）
import { CH11_STEPS, applyCh11 } from './story-c11.js';
// 第120回 Z班: 第4部 第1章「海の向こうへ」（story-c12.js。下じき。maps/c12a-flags.js の PART4_C12A_OPEN が false の 間は 何も かわらない）
import { CH12_STEPS, applyCh12 } from './story-c12.js';
// 第124回 A班: 第4部 第2章「四つの王国」（story-c13.js。maps/c13a-flags.js の PART4_C13A_OPEN が false の 間は 何も かわらない）
import { CH13_STEPS, applyCh13 } from './story-c13.js';
// 第140回 A班: 第4部 第3章「わけあう日」（story-c14.js。maps/c14a-flags.js の PART4_C14A_OPEN が false の 間は 何も かわらない）
import { CH14_STEPS, applyCh14 } from './story-c14.js';
// 第150回: 第5部 第1章（story-c15.js。maps/c15a-flags.js の PART5_C15A_OPEN が false の 間は 何も かわらない）
import { applyCh15 } from './story-c15.js';
import { applyCh16bc } from './story-c16bc.js';
import { wrapA9 } from './quests-v2-scripts.js';
import { TM_SCRIPTS, TM_STORY_SCRIPTS } from './story-tm.js';
import { SD_SCRIPTS } from './story-secret.js';
import { CASINO_SCRIPTS } from './story-casino.js';
import { innSteps } from './inn.js';
import { NIGHT_SCRIPTS } from './night.js';
import { skyScripts } from './sky.js';
import { FACILITY_SCRIPTS } from './facilities.js';
import { wagonEventSteps } from './wagon.js';
import { JOB_GREET } from './job-talk.js';
import { LAB_SCRIPTS, LAB_STORY_SCRIPTS } from './story-lab.js';
import { QUEST_SCRIPTS, QUEST_STORY_SCRIPTS, wrapSideQuests } from './sidequests.js';
import { wrapWeatherTalk } from './weather-talk.js';
// 第37回 A: サファラ闘技場（しょりは world/arena.js）
import { ARENA_SCRIPTS, ARENA_STORY_SCRIPTS } from './story-arena.js';
// 第67回 A班: モンスター闘技場の 人（story-monarena-a.js）
import { FD_SCRIPTS } from './story-fd.js';
import { MONARENA_A_SCRIPTS } from './story-monarena-a.js';
import { TRIAL_SCRIPTS } from './story-trials.js';
// 第88回 G4班: 作品の ガチャガチャ・竜神の ほこら
import { GACHA_R88_SCRIPTS } from '../world/gacha-r88.js';
// 第88回 G3班: まぼろしの回廊の とびら（story-rivals-r88.js）
import { RIVAL_SCRIPTS } from './story-rivals-r88.js';
import { applyTownHints } from './secret-hints.js';

const V = (x, y) => [PLACES.village.x + x + 0.5, PLACES.village.y + y + 0.5];
const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);

// ストーリーの すすみかた（あとの フラグを たてると、まえの フラグも たつ）
export const STORY_STEPS = [
  'p_opening', 'p_start', 'p_flower', 'p_attack', 'c1_town', 'c1_mayor', 'c1_wood_quest', 'c1_treant', 'bridge_fixed',
  'c1_cave', 'c1_door', 'c1_boss', 'c1_clear',
  ...CH2_STEPS,
  ...CH3_STEPS,
  ...CH4_STEPS,
  ...CH5_STEPS,
  ...CH6_STEPS,
  ...CH7_STEPS,
  ...CH8_STEPS,
  ...CH9_STEPS,
  ...CH10_STEPS,
  ...CH11_STEPS,
  ...CH12_STEPS,
  ...CH13_STEPS,
  ...CH14_STEPS,
];

// パーティー全員で みる ストーリーイベント
export const STORY_SCRIPTS = new Set(['elder', 'star_flower', 'treant', 'carpenter', 'boss_event', 'mayor', 'opening', 'town_arrive', 'cave_enter', 'locked_door', ...CH2_STORY_SCRIPTS, ...TM_STORY_SCRIPTS, ...CH3_STORY_SCRIPTS, ...CH4_STORY_SCRIPTS, ...CH5_STORY_SCRIPTS]);

export const SCRIPTS = {
  // ───────────── じょしょう ─────────────
  opening: (x) => [
    ['bgm', null],
    ['fade', 'out'],
    ...N(
      '昔々、この世界はおそろしい魔王に飲み込まれそうになった。',
      'その時、「きずなの紋章」を持つ勇者たちが現れ、\n力を合わせて魔王を封印したという…',
      'それから1000年の時が流れた――',
    ),
    ['chapter', '序章', 'ホシフル村の祭り'],
    ['fade', 'in'],
    ['bgm', 'village'],
    ['actor', 'luca', { sprite: 'luca', x: V(6, 7)[0], y: V(6, 7)[1], dir: 'up' }],
    ['move', 'luca', [V(6, 5)]],
    ...S('ルカ', '{name}！いつまでねてるんだよ！', '今日は年に一度の星祭りだろ？\nホシミばあちゃんが呼んでるぜ！', 'ばあちゃんの家は村の南東だよ。\nおれ、先に行ってるからな！'),
    ['move', 'luca', [V(6, 7), V(6, 9)]],
    ['remove', 'luca'],
    ['flag', 'p_opening'],
    ['objective', 'ホシミばあちゃんの家（村の南東）へ行こう'],
  ],

  luca_village: (x) => [
    ...S('ルカ', 'ばあちゃんが呼んでるぜ！村の南東の家だよ！'),
  ],

  elder: (x) => {
    if (!x.flag('p_start')) {
      return [
        ...S('ホシミばあちゃん', 'おお、{name}や。よく来たね。', '今日は星祭り。星空に祈りをささげる大事な日じゃ。',
          '実は祭りに使う「星の花」をまだつんでおらんのじゃ。',
          '村の東の「星見の丘」にさいておる。\nすまんがつんできてくれんかの？'),
        ['choice', '星の花をつんでくる？', ['はい', 'いいえ'], [
          [
            ...S('ホシミばあちゃん', 'ありがとうよ。外には魔物が出るから、ルカを連れていきなさい。'),
            ['actor', 'luca', { sprite: 'luca', x: V(23, 19)[0], y: V(23, 19)[1], dir: 'up' }],
            ...S('ルカ', 'へへっ、任せとけって！{name}、一緒に行こうぜ！'),
            ['remove', 'luca'],
            // ここまでの せりふを 見せてから パーティーの らんに ルカを 出す
            ['sync'],
            ['guest', 'luca'],
            ['sfx', 'join'],
            ...N('ルカが仲間に加わった！'),
            ...S('ホシミばあちゃん',
              '戦い方は分かるかい？\nフィールドの魔物にふれると戦いになる。',
              '自分の「行動ゲージ」がたまったら、コマンドを選ぶんじゃ。\n素早い者ほど早くゲージがたまるぞ。',
              'つかれたら自分の家のベッドで休むとええ。\nほれ、薬草も持っていきなさい。'),
            ['item', 'herb', 2],
            ['flag', 'p_start'],
            ['objective', '星見の丘（村の東門の先）で星の花をつもう'],
          ],
          [...S('ホシミばあちゃん', '…そうかい。困ったのう。\n気が変わったらまた話しかけておくれ。')],
        ]],
      ];
    }
    if (!x.flag('p_flower')) {
      return S('ホシミばあちゃん', '星の花は村の東門を出た先の星見の丘にさいておるよ。\n気を付けてな。');
    }
    if (!x.flag('p_attack')) return festival(x);
    if (x.flag('c1_boss') && !x.flag('c1_clear')) return ending(x);
    if (x.flag('c1_clear')) {
      if (!x.flag('c2_start')) return SCRIPTS.ch2_intro(x);
      if (!x.flag('c2_clear')) return S('ホシミばあちゃん', '風の島へは、村の南のさんばしから船で行けるよ。', '{name}、気を付けて行っておいで。');
      // 第3章（風の笛を もらった あと。story-ch3.js）
      if (x.flag('sky_flute')) return elderCh3(x);
      return S('ホシミばあちゃん', '風の守り星がもどって、海もおだやかになったようじゃね。',
        '星の竜の話は、わしも子どものころに聞いたことがある。\n北の山の上に、竜がねむっておるとな…');
    }
    return S('ホシミばあちゃん', 'まずは北のルミナの町へ行きなさい。\n町長どのが力になってくれるはずじゃ。', 'つかれたら自分の家のベッドで休むとええよ。');
  },

  star_flower: (x) => {
    if (!x.flag('p_start') || x.flag('p_flower')) return N('小さなほこらがある。星の模様が刻まれている。');
    return [
      ...N('ほこらの前に、星のように光る花がさいている。'),
      ['sfx', 'sparkle'],
      ['item', 'star_flower', 1],
      ['flash'],
      ...N('……紋章をつぐ者よ……', '…？今、だれかの声が聞こえたような…'),
      ...S('ルカ', '{name}？どうしたんだよ、ぼーっとして。', '早く村へもどってばあちゃんに渡そうぜ！'),
      ['flag', 'p_flower'],
      ['objective', '村にもどってホシミばあちゃんに星の花を渡そう'],
    ];
  },

  village_guard: (x) => {
    if (!x.flag('p_attack')) return S('見張り', 'ここから先は危ないぞ。\n祭りの日は村でおとなしくしておれ。', '星見の丘なら東門から出られるぞ。');
    return S('見張り', 'ルミナの町はこの道を真っ直ぐ北じゃ。\n気を付けてな！');
  },

  // ───────────── 1しょう ─────────────
  town_arrive: (x) => [
    ['sfx', 'join'],
    ...N('ルミナの町に着いた！'),
    ['flag', 'c1_town'],
    ['objective', '町長の家（町の北西の建物）を訪ねよう'],
  ],

  mayor: (x) => {
    if (!x.flag('p_attack')) return S('町長ゴードン', 'わしがルミナの町長ゴードンじゃ。\nホシフル村の者かね？ゆっくりしていきなされ。');
    if (!x.flag('c1_mayor')) {
      return [
        ...S('町長ゴードン', 'わしがルミナの町長ゴードンじゃ。\n…何、ホシフル村がおそわれたじゃと！？',
          '「四ツ影」…！昔話に出てくる魔王の手下の名前じゃ…',
          '昔、世界を闇でおおおうとした魔王ソリトゥスには、\n4人の影の手下がいた。それが「四ツ影」じゃ。',
          'その手の紋章…お前さんが伝説の…。\nよし、わしにできることなら何でもしよう。',
          '東へ渡る橋は嵐で落ちてしまっての。\n大工のガンテツに直させたいのじゃが、材料が足りんらしい。',
          '町の南東にあるガンテツの家を訪ねてみなされ。',
          'それと、町の神殿では転職ができる。\n酒場では旅の仲間を探せるぞ。'),
        ['flag', 'c1_mayor'],
        ['objective', '大工のガンテツ（町の南東の家）に会おう'],
      ];
    }
    if (x.flag('c1_clear')) return S('町長ゴードン', 'やってくれたのう！まさに伝説の勇者じゃ！', '町のみんなも{name}の話で持ち切りじゃよ。');
    if (x.flag('bridge_fixed')) return S('町長ゴードン', '橋が直ったそうじゃな！\nザルバのことはたのんだぞ。');
    return S('町長ゴードン', 'ガンテツは町の南東の家じゃ。');
  },

  carpenter: (x) => {
    if (x.flag('bridge_fixed')) return S('大工ガンテツ', '橋は完璧じゃ！わしの仕事にまちがいはない！');
    if (x.has('spirit_wood')) {
      return [
        ...S('大工ガンテツ', 'おお！それはまさしくせいれいの木！よくぞ持ってきた！', 'よし、任せておけ！橋はわしがすぐに直してやる！'),
        ['takeItem', 'spirit_wood', 1],
        ['fade', 'out'],
        ['sfx', 'hammer'],
        ...N('トンテンカンテン…トンテンカンテン…'),
        ['wait', 400],
        ['fade', 'in'],
        ...S('大工ガンテツ', '…できたぞ！東の橋はもうわたれる！', '東の平原は魔物も強い。\n十分に支度をしてから行くんじゃぞ。'),
        ['flag', 'bridge_fixed'],
        ['objective', '橋を渡って、東の「なげきの洞窟」へ向かおう'],
      ];
    }
    if (!x.flag('c1_mayor')) return S('大工ガンテツ', 'おう、わしは大工のガンテツ。\n今は忙しいんじゃ。またな。');
    return [
      ...S('大工ガンテツ', '町長から聞いたぞ。橋を直してほしいんじゃろ？',
        'じゃが、あの橋を直すには「精霊の木」という\n特別な材木がいるんじゃ。',
        '精霊の木は町の東の「ささやきの森」の奥に生えておる。',
        '…ところが最近、森の主が暴れだして、だれも近づけんのじゃ。',
        'もし、精霊の木を手に入れたら持ってきてくれ！'),
      ['flag', 'c1_wood_quest'],
      ['objective', 'ささやきの森（町の東）の奥で精霊の木を手に入れよう'],
    ];
  },

  treant: (x) => [
    ...N('大きな木がうなり声を上げている…！\n強い魔物の気配がする。'),
    ['choice', '近づいてみる？', ['近づく', '準備をしてから'], [
      [
        ['sfx', 'rumble'],
        ...S('ダークトレント', 'グオオオ……ダレダ……森ヲアラス者ハ……'),
        ...N('闇の力に操られているようだ！'),
        ['battle', 'treant'],
        ...N('ダークトレントの体から、黒いもやがぬけていった…'),
        ...S('トレント', '…ワタシハ…何ヲ…', '…ソウカ…闇ノ力ニ…アヤツラレテイタノカ…', '…助ケテクレテアリガトウ…\nコレヲ…持ッテイキナサイ…'),
        ['item', 'spirit_wood', 1],
        ...S('トレント', '…ソノ紋章…ナツカシイ…\nキズナノ力ヲ…大切ニ……'),
        ...bondAwaken('トレント', 'mori'),
        ['flag', 'c1_treant'],
        ['objective', 'ルミナの町の大工ガンテツに精霊の木を届けよう'],
      ],
      N('（レベル5くらいになってから、いどもう。\n一人の時はルミナの町の酒場で仲間を連れてくると心強いぞ）'),
    ]],
  ],

  bond_dream: (x) => [
    ['fade', 'out'],
    ...N('……夢を見ている……', 'ささやきの森の大きな木が夢の中でささやいた。'),
    ['fade', 'in'],
    ...bondAwaken('トレントの声', 'dream'),
  ],

  treant_calm: (x) => S('トレント', '森ヲ助ケテクレテアリガトウ…', 'ツカレタラ…コノ森ノ風ヲ感ジナサイ…'),

  bridge_worker: (x) => {
    if (x.flag('bridge_fixed')) return S('橋の番人', 'ガンテツさんの仕事はさすがだね！\nこれで東へ渡れるよ。');
    return S('橋の番人', 'この間の嵐で橋が落ちちまって困ってるんだ。', 'ルミナの町の大工ガンテツさんなら直せるんだけどなあ。');
  },

  cave_enter: (x) => [
    ...N('冷たい風がふいている…\nここがなげきの洞窟か。'),
    ['flag', 'c1_cave'],
    ['objective', '洞窟の奥へ進もう（地下2階にカギがあるらしい）'],
  ],

  locked_door: (x) => {
    if (x.flag('c1_door')) return [];
    if (x.has('cave_key')) {
      return [
        ['sfx', 'door'],
        ...N('{name}は洞窟のカギでとびらを開けた！'),
        ['takeItem', 'cave_key', 1],
        ['flag', 'c1_door'],
        ['objective', '奥の部屋へ進もう（泉で回復してから行こう）'],
      ];
    }
    return N('がんじょうなとびらだ。カギがかかっている。', '（どこかにカギがあるかもしれない）');
  },

  spring: (x) => [
    ...N('透き通った泉がわいている。'),
    ['choice', '泉の水を飲む？', ['飲む', 'やめる'], [
      [['heal'], ['sfx', 'heal'], ...N('体の底から力がわいてくる！\nみんなのHPとMPが回復した！')],
      [],
    ]],
  ],

  boss_rock: (x) => N('大きな岩がある。\nかすかに息をしているような…'),

  boss_event: (x) => [
    ['bgm', null],
    ...N('奥の祭壇に、黒い光がうずまいている…'),
    ['actor', 'zarba', { sprite: 'zarba', x: 24, y: 3.6, dir: 'down' }],
    ...S('ザルバ', '来たか…紋章の子よ。だが、もうおそい！', '守り星の石の力で…今、まじゅうが目覚める！'),
    ['shake'], ['flash'], ['sfx', 'rumble'],
    ...S('ゴルドーン', 'グオオオオオオ！！'),
    ...S('ザルバ', '岩のまじゅうゴルドーンよ！\n紋章の子をひねりつぶせ！ククク…'),
    ['flash'],
    ['remove', 'zarba'],
    ['battle', 'goldoon'],
    ['hideNpc', 'boss_rock'],
    ...N('ゴルドーンの体が崩れ落ちていく…', 'がれきの中から守り星の石が転がり出た！'),
    ['item', 'guardian_stone', 1],
    ['actor', 'zarba', { sprite: 'zarba', x: 24, y: 3.6, dir: 'down' }],
    ...S('ザルバ', 'ば、ばかな…ゴルドーンが…！', '…フン、今日のところは引いてやろう。\nだが覚えておけ。',
      '四ツ影の方々は、私など比べ物にならぬほどおそろしいぞ…！'),
    ['flash'],
    ['remove', 'zarba'],
    ...N('守り星の石から優しい声が聞こえる…'),
    ...S('星の声', '紋章の子らよ…よくぞ…', 'この世界にはまだ4つの守り星がある…\n四ツ影がねらうのはその力…', '仲間とのきずなを信じて…進みなさい……'),
    ['flag', 'c1_boss'],
    ['bgm', 'cave'],
    ['objective', '守り星の石をホシフル村のホシミばあちゃんに届けよう（奥の宝箱も忘れずに）'],
  ],

  // ───────────── 村の 人たち ─────────────
  luca_rest: (x) => S('ルカ', 'いてて…ちょっと無理しすぎちゃった。', '{name}、ザルバのやつをぶっ飛ばしてきてくれよな！'),
  luca_after: (x) => S('ルカ', '次の旅にはおれもついていくぜ！', 'ルミナの町の酒場で呼んでくれよな！'),
  dog: (x) => N('ワンワン！', '（ポチはうれしそうにしっぽをふっている）'),
  v_farmer: (x) => S('おじさん', '畑をあらすぷるりんには困ったもんだ。', 'まあ、弱いから子どもでも倒せるがね。'),
  v_girl: (x) => S('女の子', '素早さが高い人ほど、戦いで早く動けるのよ。', '武闘家さんはとっても素早いんだって！'),
  v_boy: (x) => S('男の子', 'ねえねえ、知ってる？魔物にさわると戦いになるんだよ。', '聖水を使うと弱い魔物が寄ってこなくなるんだって！'),
  v_oldman: (x) => S('おじいさん', 'わしが若いころ、きずなの紋章の勇者の歌をよく聞いたもんじゃ…',
    '「一人ではともせぬ光も、みんなでともせば夜を照らす」…', '仲間と力を合わせる「合体技」というものがあるそうじゃよ。'),
  v_woman: (x) => S('おくさん', '困ったら自分の家のベッドで休むといいわ。\nHPもMPも全部回復するわよ。'),
  star_stone: (x) => {
    if (!x.flag('p_attack')) return N('守り星の石が優しくかがやいている。');
    if (!x.flag('c1_clear')) return N('祭壇には何もない…', '守り星の石を取り戻さなければ。');
    // 第3章: 風の笛を もらうと 北の 空を 指して 光る
    if (x.flag('sky_flute') && !x.flag('c3_start')) return N('守り星の石が、北の空を指すように光っている…！', '（ホシミばあちゃんに、話を聞いてみよう）');
    if (x.flag('c3_clear')) return N('守り星の石が、遠くの守り星たちと\nひびき合うように、かがやいている。');
    return N('守り星の石が再びかがやいている。\n温かい光だ。');
  },

  // ───────────── 町の 人たち ─────────────
  t_guard: (x) => S('門番', 'ここはルミナの町。\n最近、魔物が増えているから気を付けてな。'),
  t_traveler: (x) => S('詩人', '君、家族と一緒に旅をしているのかい？',
    'メニューの「仲間」から、遊んでいる家族をパーティーにさそえるよ。',
    '家族がいない時は、酒場で家族のキャラを「サポート仲間」として連れていけるんだ。'),
  t_kid: (x) => S('子ども', '知ってる？同じ技を何回も使っていると、\n新しい技を「ひらめく」ことがあるんだって！', '神殿のひらめきの賢者さまが詳しいよ！'),
  t_lady: (x) => S('おばさん', 'ルミナの町へようこそ。', '真ん中のふんすいの近くに「掲示板」があるのよ。\n家族にメッセージを残せるわ。'),
  t_oldman: (x) => S('物知りじいさん', '昔、勇者たちは5つの守り星を守るために旅をしたそうじゃ…',
    '戦いで仲間が続けて攻撃すると「れんけい」が起こる。\n炎と風を続けると…ふふ、試してみなされ。'),
  t_drinker: (x) => S('よっぱらい', 'ういっく…東の洞窟には\n岩の魔物がねむってるってうわさだぜ…ひっく'),
  east_hunter: (x) => S('かりゅうど', 'この辺の大ガラスは素早いぞ。', 'よろいガニはかたいから、呪文で戦うといい。\n炎がよく効くぞ。'),
  lake_traveler: (x) => S('旅人', '湖の真ん中の島に何か光るものが見えるんだ…', '北側の岸に飛び石があるって聞いたけど…'),

  // ───────────── おみせ・しせつ ─────────────
  // お店は カウンターの まどで 店の人が 話す（ui/shop.js）
  salon: () => [['salon']], // 美容室（ui/salon.js）
  shop_village: () => [['shop', 'village']],
  shop_weapon: () => [['shop', 'weapon']],
  shop_armor: () => [['shop', 'armor']],
  shop_item: () => [['shop', 'item']],
  inn: (x) => innSteps('宿屋のおかみ', 12, x),
  home_bed: (x) => [
    ['choice', 'ベッドで休む？', ['はい', 'いいえ'], [
      [['inn', 0]],
      [],
    ]],
  ],
  church: () => [['church']],
  job_change: (x) => [
    // 第27回: 家族の ねがいで みじかく（くわしい ことは 転職の まどの せつめいに ある。client/ui/services.js）
    ...S('神官セレナ', JOB_GREET),
    ['jobChange'],
  ],
  tavern: (x) => [
    // 第1章の あと: 馬車を もらう（data/wagon.js）
    ...(x.c?.flags?.c1_clear && !x.c.wagon ? wagonEventSteps() : []),
    ...S('酒場のマスター', 'いらっしゃい！ここは仲間の酒場だ。', '家族のキャラクターや、旅の仲間を「サポート仲間」として\n連れていけるよ。',
      ...(x.flag('monster_bond') ? ['モンスターの仲間が育ったら「配合」もできるぞ。\n親の技を受け継いだ子が生まれるんだ。'] : [])),
    ['tavern'],
  ],
  board: (x) => [['board']],
  star_granny: (x) => [
    ...S('星集めのおばあさん', 'おや、いらっしゃい。私は星のかけらを集めているんだよ。',
      '世界のあちこちの「きらきら」やつぼの中にある星のかけらを\n持ってきてくれたら、すてきなものと取り替えてあげよう。'),
    ['starTrade'],
  ],
  sage: (x) => sageHints(x),

  // ───────────── クエスト ─────────────
  mike_girl: (x) => {
    if (x.flag('q_mike_done')) return S('リリ', 'ミケったら、またお散歩に行きたがってるの。');
    if (x.flag('q_mike_found')) {
      return [
        ...S('リリ', 'ミケが帰ってきたの！{name}が見つけてくれたのね！', 'ありがとう！これ、お礼にあげる！'),
        ['item', 'bandana', 1], ['gold', 50], ['flag', 'q_mike_done'],
      ];
    }
    if (x.flag('q_mike_start')) return S('リリ', 'ミケ…大丈夫かなあ…\n星見の丘の方に行ったと思うの…');
    return [
      ...S('リリ', 'ねえ…うちのねこのミケを見なかった？\n昨日から帰ってこないの…', '星見の丘の方へ歩いていくのを見た人がいるんだって…'),
      ['choice', 'ミケを探してあげる？', ['はい', 'いいえ'], [
        [...S('リリ', 'ほんと！？ありがとう！\nミケは白と茶色のねこだよ！'), ['flag', 'q_mike_start']],
        [...S('リリ', 'そっか…ミケ…')],
      ]],
    ];
  },
  mike_cat: (x) => [
    ...N('ニャーン'),
    ...N('ミケは{name}の足にすり寄ってきた。', 'ミケはうれしそうに鳴いて、町の方へかけていった！'),
    ['flag', 'q_mike_found'],
  ],
  cook: (x) => {
    if (x.flag('q_jelly_done')) return S('コック', 'ゼリーは大成功！また来てくれよな！');
    if (x.flag('q_jelly_start')) {
      const n = x.count('jelly');
      if (n >= 3) {
        return [
          ...S('コック', 'おっ、ぷるりんゼリーを持ってきてくれたのかい！'),
          ['choice', 'ぷるりんゼリーを3個渡す？', ['わたす', 'やめる'], [
            [['takeItem', 'jelly', 3], ...S('コック', 'ありがとう！これはお礼だ！'), ['item', 'seed_str', 1], ['gold', 100], ['flag', 'q_jelly_done']],
            [...S('コック', 'そうかい…気が変わったらたのむよ。')],
          ]],
        ];
      }
      return S('コック', `ぷるりんゼリーはぷるりんがたまに落とすよ。\nあと${3 - n}個たのむ！`);
    }
    return [
      ...S('コック', 'おれはこの酒場のコック。\n特製ゼリーを作りたいんだが、材料が足りなくてね。',
        '「ぷるりんゼリー」を3個持ってきてくれたらお礼をするよ！'),
      ['flag', 'q_jelly_start'],
    ];
  },
  wolf_hunt: (x) => {
    if (x.flag('q_wolf_done')) return S('牧場のおじさん', '羊たちも安心して草を食べているよ。ありがとう！');
    if (x.flag('q_wolf_start')) {
      const n = x.kills('wolf') - (x.quest('wolfBase') || 0);
      if (n >= 5) {
        return [
          ...S('牧場のおじさん', 'おお！はぐれウルフを5ひき退治してくれたのか！', 'ありがとう！これはお礼だ！'),
          ['gold', 200], ['item', 'star_charm', 1], ['flag', 'q_wolf_done'],
        ];
      }
      return S('牧場のおじさん', `今${Math.max(0, n)}ひき退治したね。あと${5 - Math.max(0, n)}ひきたのむ！`);
    }
    return [
      ...S('牧場のおじさん', '最近、はぐれウルフが牧場の羊をねらってるんだ…',
        'ウルフはささやきの森の辺りに出るよ。'),
      ['choice', 'はぐれウルフを5ひき退治する？', ['はい', 'いいえ'], [
        [['questBase', 'wolfBase', 'wolf'], ['flag', 'q_wolf_start'], ...S('牧場のおじさん', '助かるよ！よろしくたのむ！')],
        [],
      ]],
    ];
  },
};

// ───────────── 紋章の ちから「まもののこころ」 ─────────────
// たおした まものが ときどき なかまに なりたがるように なる
function bondAwaken(speaker, where) {
  const lines = where === 'dream'
    ? ['…聞コエルカ…紋章ノ子ヨ…', '闇カラ解キ放タレタ魔物タチハ…\nソノ紋章ノ光ニ引カレル…', '戦イノ後デ…魔物ガ起キ上ガッタラ…\n手ヲ差シノベテヤリナサイ…']
    : ['…マダ言ウコトガアル…', '闇カラ解キ放タレタ魔物タチハ…\nソノ紋章ノ光ニ引カレル…', '戦イノ後デ…魔物ガ起キ上ガッタラ…\n手ヲ差シノベテヤリナサイ…'];
  return [
    ...S(speaker, ...lines),
    ['crest'],
    ['sfx', 'sparkle'],
    ['flash'],
    ...N('{name}の手の甲の紋章が優しく光った！', '紋章の力「魔物の心」に目覚めた！',
      '倒した魔物が時々起き上がって\n仲間になりたがるようになった！',
      '（仲間になった魔物はパーティーがいっぱいの時は\nルミナの町の酒場で待っているよ。酒場でいつでも入れ替えられる）'),
    ['flag', 'monster_bond'],
  ];
}

// ───────────── まつりの よる ─────────────
function festival(x) {
  const [px, py] = V(16, 13);
  return [
    ...S('ホシミばあちゃん', 'おお！立派な星の花じゃ！\n早速祭りを始めようかの。'),
    ['takeItem', 'star_flower', 1],
    ['fade', 'out'],
    ['guestHide', true],
    ['night', true],
    ['teleport', 'overworld', px, py, 'up'],
    ['bgm', 'festival'],
    ['actor', 'elder_c', { sprite: 'elder', x: V(14, 12)[0], y: V(14, 12)[1], dir: 'right' }],
    ['actor', 'luca_c', { sprite: 'luca', x: V(18, 12)[0], y: V(18, 12)[1], dir: 'left' }],
    ['actor', 'vil1', { sprite: 'farmer', x: V(12, 13)[0], y: V(12, 13)[1], dir: 'right' }],
    ['actor', 'vil2', { sprite: 'woman', x: V(20, 13)[0], y: V(20, 13)[1], dir: 'left' }],
    ['actor', 'vil3', { sprite: 'girl', x: V(13, 10)[0], y: V(13, 10)[1], dir: 'right' }],
    ['actor', 'vil4', { sprite: 'boy', x: V(19, 10)[0], y: V(19, 10)[1], dir: 'left' }],
    ['fade', 'in'],
    ...N('…そして、夜が来た。', '村の広場にみんなが集まり、星祭りが始まった。'),
    ...S('ホシミばあちゃん', '星空よ…今年も村を守りたまえ…', '{name}、星の花を守り星の石にささげておくれ。'),
    ['sfx', 'sparkle'],
    ['flash'],
    ...N('{name}が星の花をささげると…\n守り星の石がまばゆくかがやいた！', '{name}の手の甲に不思議な模様が浮かび上がった！'),
    ...S('ホシミばあちゃん', 'こ、これは…！「きずなの紋章」…！\nまさか伝説の…'),
    ['bgm', null],
    ['shake'], ['flash'], ['sfx', 'thunder'],
    ['actor', 'zarba', { sprite: 'zarba', x: V(16, 9)[0], y: V(16, 9)[1], dir: 'down' }],
    ['bgm', 'danger'],
    ...S('ザルバ', 'ククク…見つけたぞ。紋章の子よ。', 'わが名はザルバ。魔王ソリトゥスさまに仕える「四ツ影」のしもべ…',
      'この守り星の石はいただいていく。\nそして…紋章の子にはここで消えてもらおう！'),
    ['actor', 'shadow1', { sprite: 'shadow', x: V(14, 9)[0], y: V(14, 9)[1], dir: 'down' }],
    ['actor', 'shadow2', { sprite: 'shadow', x: V(18, 9)[0], y: V(18, 9)[1], dir: 'down' }],
    ...S('ザルバ', 'ゆけ、影の兵たちよ！'),
    ['battle', 'shadow_attack'],
    ['remove', 'shadow1'], ['remove', 'shadow2'],
    ...S('ザルバ', 'ほう…なかなかやるな。だが目的は果たした。',
      'この石の力で、東の「なげきの洞窟」にねむるまじゅうを目覚めさせてくれるわ！\nククク…ハーッハッハ！'),
    ['flash'],
    ['remove', 'zarba'],
    ['bgm', null],
    ...N('ザルバは守り星の石をうばって消えてしまった…'),
    ...S('ルカ', 'くそっ…{name}、だいじょうぶか…？', 'う…いてて…ちょっと無理しすぎたかな…'),
    ...S('ホシミばあちゃん', 'ルカ！…だれかルカをわしの家へ！'),
    ['sync'],
    ['guest', null],
    ['guestHide', false],
    ['fade', 'out'],
    ['remove', 'elder_c'], ['remove', 'luca_c'], ['remove', 'vil1'], ['remove', 'vil2'], ['remove', 'vil3'], ['remove', 'vil4'],
    ['night', false],
    ['teleport', 'overworld', ...V(24, 19), 'up'],
    ['heal'],
    ['bgm', 'village'],
    ['fade', 'in'],
    ...N('――翌朝。'),
    ...S('ホシミばあちゃん', '…夕べは大変じゃったね。\nルカはしばらく休めばだいじょうぶじゃ。',
      '{name}、お前の手の紋章…\nそれは伝説の「きずなの紋章」じゃ。',
      '1000年前、魔王を封印した勇者たちも\n同じ紋章を持っていたという。',
      '紋章を持つ者は、仲間と心を通わせるほど強くなる…\nそう伝えられておる。',
      '守り星の石がなければ、村の守りは弱まる一方じゃ。',
      'ザルバは東の「なげきの洞窟」へ向かったらしい。\nじゃが東へ渡る橋はこないだの嵐で落ちてしもうた。',
      'まずは北の「ルミナの町」へ行きなさい。\n町長どのなら力になってくれるはずじゃ。',
      '町には仲間を探せる酒場もあるし、神殿では転職もできる。\nきっと役に立つよ。',
      'これはわしからのせんべつじゃ。'),
    ['gold', 100],
    ['item', 'herb', 3],
    ...S('ホシミばあちゃん', '…{name}、無事にもどってくるんじゃよ。'),
    ['chapter', '第1章', '始まりの星'],
    ['flag', 'p_attack'],
    ['spawn', 'overworld', POS.villageChurch[0] + 0.5, POS.villageChurch[1] + 0.5],
    ['objective', '北のルミナの町へ行き、町長に会おう'],
  ];
}

// ───────────── エンディング ─────────────
export const CH1_CLEAR_OBJECTIVE = '第1章クリア！ホシミばあちゃんに話しかけると、第2章が始まるよ';
function ending(x) {
  return [
    ...S('ホシミばあちゃん', 'おお…{name}！無事だったかい！\nそれに…守り星の石まで！'),
    ['takeItem', 'guardian_stone', 1],
    ['fade', 'out'],
    ['teleport', 'overworld', ...V(16, 13), 'up'],
    ['actor', 'elder_c', { sprite: 'elder', x: V(14, 12)[0], y: V(14, 12)[1], dir: 'right' }],
    ['fade', 'in'],
    ['sfx', 'sparkle'],
    ['flash'],
    ...N('守り星の石が村の祭壇で再びかがやき始めた！'),
    ['actor', 'luca_c', { sprite: 'luca', x: V(16, 16)[0], y: V(16, 16)[1], dir: 'up' }],
    ['move', 'luca_c', [V(17, 14)]],
    ...S('ルカ', '{name}！やったな！\nおれももうすっかり元気だぜ！'),
    ...S('ホシミばあちゃん', '石が教えてくれた…\n世界にはまだ4つの守り星があるそうじゃ。',
      '四ツ影はきっとそれをねらってくる。\n4人の影が一人ずつ、守り星を一つずつ…と言い伝えにあるのじゃ。',
      '…{name}、お前の旅はまだ始まったばかりじゃ。'),
    ...S('ルカ', '次はおれも一緒に行くぜ！\n…って、ばあちゃん、いいだろ？'),
    ...S('ホシミばあちゃん', '…仕方のない子じゃ。\n{name}、ルカをたのんだよ。'),
    ['recruit', 'npc_luca'],
    ['item', 'star_shard', 3],
    ['remove', 'elder_c'], ['remove', 'luca_c'],
    ['flag', 'c1_clear'],
    ['chapter', '第1章「始まりの星」', 'クリア！'],
    ...N('――次の冒険は第2章「海を渡る風」――'),
    ['objective', CH1_CLEAR_OBJECTIVE],
  ];
}

// ひらめきの けんじゃ: まだ おぼえていない 掛け合わせ技の ヒント
const COMBO_HINTS = {
  mahouken: '「大地斬」と「メラ」…剣と呪文を一つにすれば、魔法剣となろう。',
  senka: '「せいけんづき」と「ホイミ」…拳にいやしの光をこめると、おそろしい技になるという。',
  kaen_senpu: '「ギラ」と「バギ」…炎を風に乗せれば、うずまく炎となろう。',
  nioudachi: '「かばう」と「スカラ」…かたい体でみんなを守る技がある。',
  iyashi_mai: '「ハッスルダンス」と「ホイミ」…いやしのおどりになるそうじゃ。',
  hayatezuki: '「ピオリム」と「せいけんづき」…風のようなつきが打てるじゃろう。',
  madoromi: '「ラリホー」と「ハッスルダンス」…ねむりの歌が生まれる。',
  medoro: '「メラ」と「ヒャド」…同じ強さでぶつければ、全てを消し去る。\nただし魔法使いのレベルが4必要じゃ。',
  star_strash: '「大地斬」「海波斬」「空裂斬」…三つの型を極めし者だけが放てる剣がある。',
};

function sageHints(x) {
  const c = x.c;
  const learned = new Set(learnedAbilities(c));
  const use = c.skillUse || {};
  const hints = [];
  // あと少しで ひらめける 技（今の 職業で ひらめける もの）を さきに
  const near = Object.entries(HIRAMEKI)
    .filter(([id]) => !learned.has(id) && hiraAllowed(c, id))
    .map(([id, h]) => ({ id, r: hiraRatio(use, h.from) }))
    .filter((e) => e.r >= 0.5)
    .sort((a, b) => b.r - a.r);
  for (const e of near.slice(0, 1)) {
    const names = Object.keys(HIRAMEKI[e.id].from).map((k) => (k === '@atk' ? '普通の攻撃' : `「${abilityLabel(k, c)}」`)).join('と');
    hints.push(e.r >= 1 ? `おぬしの${names}…もう十分に使い込んでおる。\n次に使った時、何かひらめくかもしれんぞ。` : `おぬしの${names}…なかなか使い込んでおるな。\nもっと使えば、新しい技をひらめくじゃろう。`);
  }
  // 掛け合わせ技の ヒントは、今の パーティーの 職業に 関係する ものだけ（stats.js の hiraRelated）
  const jobSet = partyJobSet(x.partyChars ? x.partyChars() : [c]);
  for (const [id, text] of Object.entries(COMBO_HINTS)) {
    if (learned.has(id) || !hiraRelated(id, jobSet)) continue;
    hints.push(text);
  }
  const lines = [
    ...S('ひらめきの賢者', 'ほっほっほ。わしはひらめきの賢者。',
      '同じ技を何回も使い込むと、戦いの中で\n新しい技を「ひらめく」ことがある。',
      'ちがう職業の技を両方使い込めば「掛け合わせ技」もひらめく。\nじゃが、元になった職業を合わせ持つ上級職にならねば、ひらめかん。',
      '例えば大地斬とメラの魔法剣なら、戦士と魔法使いを合わせた魔法戦士じゃ。'),
  ];
  const have = [...learned].filter((id) => HIRAMEKI[id]);
  if (have.length) lines.push(...S('ひらめきの賢者', `おぬしはすでに${have.map((id) => abilityLabel(id, c)).slice(0, 4).join('・')}をひらめいておるな。見事じゃ。`));
  if (hints.length) {
    const pick = hints.slice(0, 2);
    lines.push(...S('ひらめきの賢者', ...pick));
  } else if (Object.keys(COMBO_HINTS).some((id) => !learned.has(id))) {
    // ほかの 職業の 技なら まだ ある
    lines.push(...S('ひらめきの賢者', '今の仲間の職業で教えられることは、もうないのう。\nほかの職業の仲間と旅をすれば、また話してやろう。'));
  } else {
    lines.push(...S('ひらめきの賢者', 'もうわしが教えることはない。おぬしこそ本当の賢者じゃ。'));
  }
  lines.push(...S('ひらめきの賢者', 'メニューの「呪文・特技」の「ひらめき」で、使った回数も見られるぞ。\n仲間と力を合わせる「合体技」の一覧もあるぞい。'));
  return lines;
}

Object.assign(SCRIPTS, CH2_SCRIPTS, TM_SCRIPTS);
// 第3章「星の竜がねむる山」（story-ch3.js）
Object.assign(SCRIPTS, CH3_SCRIPTS);
// 第4章「砂の海にしずむ星」（story-ch4.js）。第3章クリアの あとの 長老ハクゲンから はじまる
Object.assign(SCRIPTS, CH4_SCRIPTS);
const elderCh3Village = SCRIPTS.c3_elder;
SCRIPTS.c3_elder = (x) => (byeLeft(x) ? dragonRest(x) : x.flag('c3_clear') ? elderCh4(x) : elderCh3Village(x));
// 夜の 人（night.js）と、風のさいだんの 笛の イベント（sky.js）
Object.assign(SCRIPTS, NIGHT_SCRIPTS);
Object.assign(SCRIPTS, skyScripts(SCRIPTS));
// 預かり所・ふしぎなかじ屋（facilities.js）
Object.assign(SCRIPTS, FACILITY_SCRIPTS);
// カジノ・メダル王・小さなメダル（story-casino.js）
Object.assign(SCRIPTS, CASINO_SCRIPTS);
// ひみつのダンジョン（story-secret.js。しょりは world/secret.js）
Object.assign(SCRIPTS, SD_SCRIPTS);
// 第4章クリアの あとの より道: 古代の大迷宮（story-lab.js）と たのまれごと（sidequests.js）
Object.assign(SCRIPTS, LAB_SCRIPTS, QUEST_SCRIPTS);
wrapSideQuests(SCRIPTS);
wrapWeatherTalk(SCRIPTS); // 第143回: 雨の日の ひとこと など（data/weather-talk.js）
for (const id of [...LAB_STORY_SCRIPTS, ...QUEST_STORY_SCRIPTS]) STORY_SCRIPTS.add(id);
// 第37回 A: サファラ闘技場（第4章クリアの あと。受付は パーティー みんなで）
Object.assign(SCRIPTS, ARENA_SCRIPTS);
for (const id of ARENA_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
// 第38回 B: 職業の試練（星の神殿の 試練の番人。ひとりずつ。しょりは world/job-trials.js）
Object.assign(SCRIPTS, TRIAL_SCRIPTS);
Object.assign(SCRIPTS, RIVAL_SCRIPTS);
// 第5章「空にうかぶ大地」（story-ch5.js）。第4章クリアの あとの ホシミばあちゃんから はじまる
Object.assign(SCRIPTS, CH5_SCRIPTS);
const elderBase = SCRIPTS.elder;
SCRIPTS.elder = (x) => (saraLeft(x) ? saraRest(x) : x.flag('c4_clear') ? elderCh5(x) : elderBase(x));
// 星祭りの あいだの 村の 人・守り星の石（ことばが あれば、もとの だいほんの かわりに）
for (const [id, fn] of Object.entries(CH5_TOWN_LINES)) {
  const base = SCRIPTS[id];
  if (!base) continue;
  SCRIPTS[id] = Object.assign((x) => fn(x) || base(x), base);
}

// 第2部 第6章（story-ch6.js）: 第1部クリアの あとの ばあちゃん・町の 人の ことば・パーティー全員で 見る イベント
applyCh6(SCRIPTS, STORY_SCRIPTS);
// 第2部 第7章（story-c7.js）: 今の トキネ・千年前の コガネ地方・みどりの水の神殿・時をこえる手紙
applyCh7(SCRIPTS, STORY_SCRIPTS);
// 第2部 第8章 第1幕（story-c8.js）: 今の トキネ・千年前の 緑の王国・月の王宮の地下迷宮・時をこえる手紙
applyCh8(SCRIPTS, STORY_SCRIPTS);
// 第3部 第1章（story-c9.js）: 今は から（A班が 第1幕の だいほんを つなぐ）
applyCh9(SCRIPTS, STORY_SCRIPTS);
// 第94回 D班: より道「ムウとムウムウの、あそび道具」の さいごの 場面（はかばに すわる 2人の だいほんを つつむ。sidequests-c9cd.js）
wrapC9cdGrave(SCRIPTS);
// 第3部 第2章（story-c10.js）: 第1幕「赤と緑」（PART3_C10A_OPEN が false の 間は 始まらない）
applyCh10(SCRIPTS, STORY_SCRIPTS);
// 第3部 第3章（story-c11.js）: 第1幕「星の船と、星座の島」（PART3_C11A_OPEN が false の 間は 始まらない）
applyCh11(SCRIPTS, STORY_SCRIPTS);
// 第4部 第1章（story-c12.js）: 今は から（A班が 第1幕の だいほんを つなぐ）
applyCh12(SCRIPTS, STORY_SCRIPTS);
// 第4部 第2章（story-c13.js）: 第1幕「食べ物の国」（PART4_C13A_OPEN が false の 間は 始まらない）
applyCh13(SCRIPTS, STORY_SCRIPTS);
// 第4部 第3章（story-c14.js）: 第1幕「霧の向こう」（PART4_C14A_OPEN が false の 間は 始まらない）
applyCh14(SCRIPTS, STORY_SCRIPTS);
// 第5部 第1章（story-c15.js）: 第1幕「大きな足跡」（PART5_C15A_OPEN が false の 間は 始まらない）
applyCh15(SCRIPTS, STORY_SCRIPTS);
applyCh16bc(SCRIPTS, STORY_SCRIPTS);
// 第146回 A班: 出会いクエスト「忘れ物は、五十年前」が、50年前の 人と 水の 都の 王の 台本を つつむ（受けて いる 間だけ）
wrapA9(SCRIPTS);

// 第35回: かくし要素の ヒント（町の 人の さいごに 1行。secret-hints.js）
applyTownHints(SCRIPTS);

export { comboUnlocked };

// 第67回 A班: モンスター闘技場（ルミナの町の 東門の 外。受付・観客。ひとりずつ）
Object.assign(SCRIPTS, MONARENA_A_SCRIPTS);
Object.assign(SCRIPTS, FD_SCRIPTS); // 家族ダンジョン

// 第88回 G4班: 作品の ガチャガチャ・竜神の ほこら（world/gacha-r88.js。ひとりずつ）
Object.assign(SCRIPTS, GACHA_R88_SCRIPTS);
