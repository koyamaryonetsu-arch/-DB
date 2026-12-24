// 仲間会話（メニューの「はなす」）: 今の 目標に あわせて、仲間が ヒントを 話す（ドラクエ7・11の ように）
// ・目標の 文（objective）ごとに、性格の ちがう 3つの 話し方で 書く
//     bold … ガルド・リン・ルカ（まっすぐ・勇ましい）
//     kind … ミーナ・ティナ・家族の キャラ（やさしい・よく気がつく）
//     kid  … ポポロ（元気な 子ども）
//   self … だれも いない ときの 主人公の ひとりごと
// ・新しい 目標を 作ったら、ここにも 1つ 足す（ない ときは 目標の 文を そのまま 話す）
import { MONSTERS } from './monsters.js';
import { C3_LEAD_OBJECTIVE } from './sky.js';
import { CH3_OBJECTIVE_TALK } from './story-ch3.js';
import { CH4_OBJECTIVE_TALK } from './story-ch4.js';
import { CH5_OBJECTIVE_TALK } from './story-ch5.js';
import { CH6_OBJECTIVE_TALK } from './story-ch6.js';
import { CH7_OBJECTIVE_TALK } from './story-c7.js';
import { CH8_OBJECTIVE_TALK } from './story-c8.js';
import { CH9_OBJECTIVE_TALK } from './story-c9.js';
import { CH10_OBJECTIVE_TALK } from './story-c10.js';
import { CH11_OBJECTIVE_TALK } from './story-c11.js';
import { CH12_OBJECTIVE_TALK } from './story-c12.js';
import { CH13_OBJECTIVE_TALK } from './story-c13.js';
import { CH14_OBJECTIVE_TALK } from './story-c14.js';
import { CH15_OBJECTIVE_TALK } from './story-c15.js';
import { CH16BC_OBJECTIVE_TALK } from './story-c16bc.js';
import { nextPartyHint } from './secret-hints.js';

// 仲間の key（NPC の id）→ 話し方
export const TALK_STYLE = {
  npc_gard: 'bold', npc_rin: 'bold', npc_luca: 'bold', luca: 'bold', guest_luca: 'bold',
  // 第3章: 竜のみこユキナ
  yukina: 'kind', guest_yukina: 'kind',
  npc_mina: 'kind', npc_tina: 'kind',
  npc_poporo: 'kid',
};

export const OBJECTIVE_TALK = {
  'ホシミばあちゃんの家（村の南東）へ行こう': {
    self: 'まずはホシミばあちゃんに会いに行こう。家は村の南東だ。',
    bold: 'ばあちゃんが呼んでたぞ。村の南東の家だ。早く行こうぜ！',
    kind: 'ホシミおばあさんが待っているみたい。村の南東のお家よ。',
    kid: 'ばあちゃんの家って、村の南東だよね？ぼく、先に行っちゃおうかな！',
  },
  '星見の丘（村の東門の先）で星の花をつもう': {
    self: '星の花は、村の東門を出た先の星見の丘にさいているらしい。',
    bold: '星見の丘は東門を出てすぐだ。魔物が出ても、おれが前に出るからな！',
    kind: '東門を出た先の丘に、星の花がさいているそうです。夜になる前に帰りたいですね。',
    kid: '星の花ってキラキラ光るんだって！東門の外の丘だよ！',
  },
  '村にもどってホシミばあちゃんに星の花を渡そう': {
    self: '星の花をつんだ。村にもどって、ばあちゃんに渡そう。',
    bold: '花は手に入れた。あとはばあちゃんに渡すだけだな。',
    kind: '星の花、きれいですね。ホシミおばあさんのところへ持って帰りましょう。',
    kid: '花、落とさないでね！ばあちゃん、喜ぶかなあ。',
  },
  '北のルミナの町へ行き、町長に会おう': {
    self: '北のルミナの町へ行って、町長に話を聞こう。村の北門から道なりに北だ。',
    bold: '村を守るためにも、町長に会って話をつけよう。北門から道なりだ。',
    kind: 'ルミナの町は北です。道からはずれなければ、迷わずに着けますよ。',
    kid: '町ってお店がいっぱいあるんでしょ？北に向かってしゅっぱーつ！',
  },
  '町長の家（町の北西の建物）を訪ねよう': {
    self: '町長の家は町の北西にある大きな建物だ。',
    bold: '町長の家は北西の大きな建物だ。買い物はその後でもいいだろ。',
    kind: '町長さんのお家は、町の北西の大きな建物ですよ。',
    kid: '北西ってどっちだっけ？地図のピンクのしるしを見ればいいんだ！',
  },
  '大工のガンテツ（町の南東の家）に会おう': {
    self: 'こわれた橋を直せるのは、町の南東に住む大工のガンテツだけらしい。',
    bold: '橋が落ちてちゃ先へ進めない。南東の大工ガンテツにたのもう。',
    kind: '橋を直してもらえるか、南東のガンテツさんに聞いてみましょう。',
    kid: '大工さんって、かなづちでトントンする人でしょ？南東の家だよ！',
  },
  'ささやきの森（町の東）の奥で精霊の木を手に入れよう': {
    self: '精霊の木は、町の東のささやきの森のおくだ。森の主は炎に弱いと聞いた。',
    bold: '森の主とやり合うなら、炎の技を用意しておけ。木の魔物は炎に弱いはずだ。',
    kind: '森のおくは深いので、薬草を多めに持っていきましょう。森の主には炎がよく効くそうです。',
    kid: '森の主って木のおばけ？じゃあメラで燃やしちゃえばいいんだ！',
  },
  'ルミナの町の大工ガンテツに精霊の木を届けよう': {
    self: '精霊の木を手に入れた。町のガンテツに届けよう。',
    bold: 'いい木が手に入ったな。ガンテツのところへ持って行こう。',
    kind: 'これで橋が直りますね。ガンテツさんの家は町の南東です。',
    kid: 'この木、なんだかあったかいね。早くガンテツさんに見せよう！',
  },
  '橋を渡って、東の「なげきの洞窟」へ向かおう': {
    self: '直った橋を渡って東へ。なげきの洞窟はその先だ。',
    bold: '橋が直った。東のなげきの洞窟へ行くぞ。中は長い、準備をおこたるな。',
    kind: '洞窟に入る前に、宿屋で休んで道具をそろえておきましょう。',
    kid: '洞窟ってまっくらなんでしょ？ちょっとこわいけど、みんながいるからへいき！',
  },
  '洞窟の奥へ進もう（地下2階にカギがあるらしい）': {
    self: '奥のとびらのカギは、地下2階のどこかにあるらしい。宝箱をよく調べよう。',
    bold: 'カギは地下2階だ。行き止まりの宝箱も見落とすなよ。',
    kind: '地下2階の、はしのほうの宝箱があやしいですね。地図を見ながら進みましょう。',
    kid: 'カギ、カギ……宝箱の中かなあ？全部開けてみようよ！',
  },
  'カギで、奥のとびらを開けよう': {
    self: 'カギを見つけた。地下2階の奥のとびらを開けよう。',
    bold: 'カギはそろった。あのとびらの先に何かいる……気を引き締めろ。',
    kind: 'とびらの前に、いやしの泉があったはずです。回復してから開けましょう。',
    kid: 'カギ、ぼくが開けてもいい？……やっぱりまかせる！',
  },
  '奥の部屋へ進もう（泉で回復してから行こう）': {
    self: '奥にいるのは岩の魔物ゴルドーンらしい。炎は効きにくいが、爆発に弱いという。',
    bold: 'ゴルドーンはかたい。炎はあまり効かないが、爆発の呪文ならくだけるはずだ。',
    kind: '泉で回復してから進みましょう。ゴルドーンには爆発の呪文がよく効くそうです。',
    kid: '岩の魔物にはイオがいいんだって！ドカーンってやっちゃおう！',
  },
  '守り星の石をホシフル村のホシミばあちゃんに届けよう（奥の宝箱も忘れずに）': {
    self: '守り星の石を取り戻した。奥の宝箱も開けてから、村のばあちゃんに届けよう。',
    bold: 'やったな！奥の宝箱を開けたら、村へ帰ろう。',
    kind: '奥の宝箱を開けてから、村へもどりましょう。帰り道の羽があれば早いですよ。',
    kid: 'やったー！宝箱、まだあるよ！開けてから帰ろう！',
  },
  '第1章クリア！ホシミばあちゃんに話しかけると、第2章が始まるよ': {
    self: 'ホシミばあちゃんに話しかければ、次の旅が始まりそうだ。',
    bold: 'ばあちゃんがまだ何か話したそうだったぞ。',
    kind: 'ホシミおばあさんに、もう一度話を聞きに行きましょう。',
    kid: '次はどこに行くのかな？ばあちゃんに聞いてみよう！',
  },
  '村の南のさんばしで、船長さんに会おう': {
    self: '村の南のさんばしに、船長さんが来ているらしい。',
    bold: '海の向こうか……いいじゃないか。村の南のさんばしへ行こう。',
    kind: '村の南のさんばしで、船長さんが待っています。',
    kid: '船！船に乗れるの！？南のさんばしへ急ごう！',
  },
  'さんばしの先の、しおかぜ号に話しかけて出航しよう。\nカモメ港は南西の「風の島」': {
    self: 'しおかぜ号に話しかければ出航できる。カモメ港は南西の風の島だ。',
    bold: '準備ができたら船に乗るぞ。港は南西の風の島だそうだ。',
    kind: '海に出る前に、道具を買い足しておくと安心ですね。港は南西だそうです。',
    kid: 'ぼく、船酔いしないかなあ……。南西の島まで、がまんがまん！',
  },
  '港長の家（町の真ん中の下）で、話を聞こう': {
    self: '港長の家は、カモメ港の真ん中の下辺りだ。',
    bold: 'この港で何が起きているのか、港長に聞いてみよう。',
    kind: '港長さんのお家は、町の真ん中の少し下です。',
    kid: '港って魚のにおいがするね！港長さんの家は真ん中の下だよ！',
  },
  '南の小島の「海鳴りの洞窟」で、光の玉を取り戻そう': {
    self: '光の玉は南の小島の海鳴りの洞窟にある。主の大王イカは雷に弱く、氷は効きにくいらしい。',
    bold: '大王イカか……相手にとって不足はない。雷の技を用意しておけ。氷はあまり効かないぞ。',
    kind: 'イカの足には気をつけて。雷の呪文がよく効くと、船乗りさんが話していました。',
    kid: 'イカってデインでビリビリにできるんだって！ぼくも覚えたいなあ。',
  },
  '東の「灯台島」へ行って、灯台守に光の玉を渡そう': {
    self: '光の玉を、東の灯台島の灯台守に渡そう。',
    bold: '光の玉は取り戻した。東の灯台島へ向かうぞ。',
    kind: '灯台に光がもどれば、嵐の海に道ができるそうです。東の島へ行きましょう。',
    kid: '光の玉、ピカピカしてる！東の灯台に持っていこう！',
  },
  '光の道（嵐の島の北側）から嵐の島へ渡り、塔を登ろう': {
    self: '灯台の光の道は、嵐の島の北側にできている。そこから島へ渡り、塔を登ろう。',
    bold: '光の道ができた。嵐の塔はすぐそこだ。気をぬくなよ。',
    kind: '塔の中は長そうです。回復の道具を多めに持っていきましょう。',
    kid: '光の道の上を船で行けるんだって！すっごーい！',
  },
  '嵐の塔のてっぺんへ登り、嵐の将軍を倒そう': {
    self: '嵐の将軍ストルムは塔のてっぺんだ。光の技に弱いが、風の技はほとんど効かないらしい。',
    bold: '将軍には風の技は効かない。光の技で行くぞ。雷もあまり効かないから気をつけろ。',
    kind: '将軍の大技の前には、防御で身を守りましょう。光の技がよく効くそうです。',
    kid: '風の将軍に風の技はだめなんだって。じゃあ、光でピカーッてやっつけよう！',
  },
  '風の守り星を、カモメ港の北の「風の祭壇」にもどそう': {
    self: '風の守り星を、カモメ港の北にある風の祭壇にもどそう。',
    bold: '守り星を取り戻した。港の北の祭壇へ返しに行こう。',
    kind: 'カモメ港の北の祭壇に、守り星をもどしてあげましょう。',
    kid: '守り星、やっと帰れるね。港の北の祭壇だよ！',
  },
  '風の守り星（カモメ港の風の祭壇）に、もう一度話しかけよう': {
    self: '風の守り星が、まだ何か伝えたそうだった。カモメ港の北の風の祭壇へ行こう。',
    bold: '祭壇の守り星、まだ光ってたぞ。もう一度話を聞きに行こう。',
    kind: '守り星が何か伝えたがっているみたいです。風の祭壇へもどりましょう。',
    kid: '守り星、なんかキラキラしてたよ！もう一回会いに行こうよ！',
  },
  '風の笛で大鳥フウラを呼んで、空の旅に出よう（続きはアップデートで！）': {
    self: '風の笛をふけば、大鳥フウラが来てくれる。空から行ける場所を探してみよう。',
    bold: '空を飛べるなら、行けなかった場所にも行けるな。笛をふいてみろよ。',
    kind: '空の上からなら、新しい島や宝箱が見つかるかもしれませんね。',
    kid: 'フウラに乗って空を飛ぼうよ！雲の上まで行けるかなあ？',
  },
  '第2章クリア！自由に冒険しよう（続きはアップデートで！）': {
    self: '今は自由に旅ができる。職業を極めたり、強い装備を集めたりしておこう。',
    bold: '次の戦いに備えて、職業を極めておこうぜ。',
    kind: 'まだ開けていない宝箱や、会っていない魔物がいるかもしれませんね。',
    kid: 'まだ行ってないところ、いっぱいあるよ！全部見に行こう！',
  },
};

// 第3章（story-ch3.js）
OBJECTIVE_TALK[C3_LEAD_OBJECTIVE] = {
  self: '守り星の石が光っているらしい。ホシフル村のホシミばあちゃんに会いに行こう。',
  bold: '村の守り星が光ってるって？ばあちゃんに話を聞きに行こうぜ。',
  kind: 'ホシミおばあさんが、待っているかもしれません。ホシフル村へもどりましょう。',
  kid: '守り星の石、キラキラしてるのかなあ！ばあちゃんに会いに行こう！',
};
Object.assign(OBJECTIVE_TALK, CH3_OBJECTIVE_TALK);
Object.assign(OBJECTIVE_TALK, CH4_OBJECTIVE_TALK);
Object.assign(OBJECTIVE_TALK, CH5_OBJECTIVE_TALK);
// 第6章（story-ch6.js）
Object.assign(OBJECTIVE_TALK, CH6_OBJECTIVE_TALK);
// 第7章（story-c7.js）
Object.assign(OBJECTIVE_TALK, CH7_OBJECTIVE_TALK);
// 第8章（story-c8.js）
Object.assign(OBJECTIVE_TALK, CH8_OBJECTIVE_TALK);
// 第3部 第1章（story-c9.js。今は から）
Object.assign(OBJECTIVE_TALK, CH9_OBJECTIVE_TALK);
// 第3部 第2章（story-c10.js）
Object.assign(OBJECTIVE_TALK, CH10_OBJECTIVE_TALK);
// 第3部 第3章（story-c11.js）
Object.assign(OBJECTIVE_TALK, CH11_OBJECTIVE_TALK);
// 第4部 第1章（story-c12.js。幕が 開いて いる 時だけ。第120回 Z班）
Object.assign(OBJECTIVE_TALK, CH12_OBJECTIVE_TALK);
// 第4部 第2章（story-c13.js。国の 幕が 開いて いる 時だけ。第124回 A班）
Object.assign(OBJECTIVE_TALK, CH13_OBJECTIVE_TALK);
// 第4部 第3章（story-c14.js。幕が 開いて いる 時だけ。第140回 A班）
Object.assign(OBJECTIVE_TALK, CH14_OBJECTIVE_TALK);
// 第5部 第1章（story-c15.js。幕が 開いて いる 時だけ。第150回）
Object.assign(OBJECTIVE_TALK, CH15_OBJECTIVE_TALK);
Object.assign(OBJECTIVE_TALK, CH16BC_OBJECTIVE_TALK);

// 目標の 文の 章（第3〜5章の 表に あれば その章。ほかは 第2章まで あつかい）
export function objectiveChapter(objective) {
  const o = objective || '';
  // 第6章の 目標は、かくし要素の ヒントでは 第5章（第1部の さいご）と おなじ あつかい
  if (CH5_OBJECTIVE_TALK[o] || CH6_OBJECTIVE_TALK[o] || CH7_OBJECTIVE_TALK[o]) return 5;
  if (CH8_OBJECTIVE_TALK[o]) return 5;
  // 第3部も 第5章 あつかい（かくし要素の ヒントは ぜんぶ 出して よい だん）
  if (CH9_OBJECTIVE_TALK[o] || CH10_OBJECTIVE_TALK[o]) return 5;
  // 第4部も 第5章 あつかい（第120回 Z班）
  if (CH12_OBJECTIVE_TALK[o] || CH13_OBJECTIVE_TALK[o] || CH14_OBJECTIVE_TALK[o] || CH15_OBJECTIVE_TALK[o] || CH16BC_OBJECTIVE_TALK[o]) return 5;
  if (CH4_OBJECTIVE_TALK[o]) return 4;
  if (CH3_OBJECTIVE_TALK[o] || o === C3_LEAD_OBJECTIVE) return 3;
  return 2;
}

// 話す 内容（目標が 表に ない ときは 目標の 文を そのまま）
export function talkFor(objective, style) {
  const t = OBJECTIVE_TALK[objective || ''];
  if (t) return t[style] || t.kind;
  const plain = String(objective || '').replace(/\n/g, '');
  if (!plain) return style === 'kid' ? 'どこへ行こうかなあ。ぼく、どこでもいいよ！' : '次にどこへ行くか、町の人に話を聞いてみるのもいいかもしれない。';
  return style === 'bold' ? `次は「${plain}」だったな。` : style === 'kid' ? `次は「${plain}」だよ！` : `次は「${plain}」ですね。`;
}

// 仲間 1人の 一言。モンスターは しぐさで 話す
export function memberTalk(m, objective) {
  if (m.species) {
    const name = MONSTERS[m.species]?.name || '';
    return { name: m.name, text: `${m.name}は、行き先のほうをじっと見つめている。`, mon: true, kind: name };
  }
  const style = TALK_STYLE[m.key] || TALK_STYLE[m.id] || 'kind';
  // 第35回: ときどき（じゅんばんに）かくし要素の ヒント（data/secret-hints.js）
  const hint = nextPartyHint(objectiveChapter(objective));
  if (hint) return { name: m.name, text: hint, hint: true };
  return { name: m.name, text: talkFor(objective, style) };
}
