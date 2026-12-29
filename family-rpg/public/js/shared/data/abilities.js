// 呪文・特技・掛け合わせ技のデータ
//
// kind:
//   'spell'  … 呪文（マホトーンで ふうじられる）
//   'skill'  … 特技（けん・こぶし・おどり など）
//   'combo'  … 掛け合わせ技（ちがう技を おぼえていると ひらめく）
//   'monster'… モンスター専用
// target:
//   'enemy' 1体 / 'group' おなじ種類の てき全部 / 'enemies' てき全部
//   'ally' みかた1人 / 'allies' みかた全員 / 'self' 自分 / 'deadAlly' しんだ みかた
// effect.type:
//   phys(物理) magic(呪文ダメージ) heal revive buff debuff status cure
//   charge(ためる) cover(かばう) drainHp mahouken(魔法剣)（第31回: きずなゲージ bondUp・きずな技 bond は なくなった）
//   callHelp(なかまをよぶ) telegraph(ためこみ→大技) flee(にげだす) nothing
// element: fire ice wind blast bolt light dark
//
// 名前の一部は「ダイの大冒険」「ロトの紋章」へのオマージュです。
// 上級職・超級職の 技は abilities-adv.js（さいごに まぜる）

import { hideC14a } from '../maps/c14a-flags.js'; // 第141回: まだ 開いて いない 幕の 物を 一覧に 出さない
import { hideC14b } from '../maps/c14b-flags.js'; // 第146回: まだ 開いて いない 幕（第2幕）の 物を 一覧に 出さない
import { hideC14c } from '../maps/c14c-flags.js'; // 第147回: 第3幕
import { hideC14d } from '../maps/c14d-flags.js'; // 第148回: 第4幕
import { hideC15a } from '../maps/c15a-flags.js'; // 第150回: まだ 開いて いない 第5部 第1幕の 物を 一覧に 出さない
import { hideC15b } from '../maps/c15b-flags.js'; // 第151回: 第5部 第2幕
import { hideC15c } from '../maps/c15c-flags.js'; // 第153回: 第5部 第3幕
import { hideC15d } from '../maps/c15d-flags.js'; // 第154回: 第5部 第4幕
import { hideC16a } from '../maps/c16a-flags.js'; // 第156回: 第5部 第2章 第1幕
import { hideC16b } from '../maps/c16b-flags.js'; // 第157回: 第2章 第2幕
import { hideC16c } from '../maps/c16c-flags.js'; // 第3幕
import { hideC16d } from '../maps/c16d-flags.js'; // 第158回: 第2章 第4幕
import { hideC17a } from '../maps/c17a-flags.js'; // 第159回: 第3章
import { hideC17b } from '../maps/c17b-flags.js'; // 第3章 第2幕
import { hideC17c } from '../maps/c17c-flags.js'; // 第3章 第3幕
import { hideC17d } from '../maps/c17d-flags.js'; // 第3章 第4幕
import { hideC18a } from '../maps/c18a-flags.js'; // 第6部
import { hideC18b } from '../maps/c18b-flags.js'; // 第6部
import { hideC18c } from '../maps/c18c-flags.js'; // 第6部
import { hideC18d } from '../maps/c18d-flags.js'; // 第6部
import { hideC19a } from '../maps/c19a-flags.js'; // 第6部 第2章
import { PART6_C19B_OPEN } from '../maps/c19b-flags.js';
import { ADV_ABILITIES } from './abilities-adv.js';
import { CH2_ABILITIES } from './abilities-ch2.js';
import { JOB_ABILITIES } from './abilities-jobs.js';
import { HIRA_ABILITIES } from './hirameki.js';
import { TRAVEL_ABILITIES } from './sky.js';
import { RARE_ABILITIES } from './monsters-rare.js';
import { R23_ABILITIES } from './monsters-r23.js';
import { JOB2_ABILITIES } from './abilities-jobs2.js';
import { CH3_ABILITIES } from './abilities-ch3.js';
import { CH4_ABILITIES } from './abilities-ch4.js';
import { TEMPLE_ABILITIES } from './abilities-temple.js';
import { LAB_ABILITIES } from './abilities-lab.js';
// 第37回 A: サファラ闘技場の 王者の 技
import { ARENA_ABILITIES } from './abilities-arena.js';
import { TOWER_ABILITIES } from './abilities-tower.js';
import { KUMOI_ABILITIES } from './abilities-kumoi.js';
import { HOSHIYOMI_ABILITIES } from './abilities-hoshiyomi.js';
import { EARTH_ABILITIES } from './abilities-earth.js';
import { FINAL_ABILITIES } from './abilities-final.js';
import { PHANTOM_ABILITIES } from './abilities-phantom.js';
import { PAST_ABILITIES } from './abilities-past.js';
import { ROAD_ABILITIES } from './abilities-road.js';
import { TOKEI_ABILITIES } from './abilities-tokei.js';
import { TOKEI6_ABILITIES, addZenBy } from './abilities-tokei6.js';
import { C7_ABILITIES } from './abilities-c7.js';
import { C7S_ABILITIES } from './abilities-c7s.js';
import { C7I_ABILITIES } from './abilities-c7i.js';
import { C8A_ABILITIES } from './abilities-c8a.js';
import { C8B_ABILITIES } from './abilities-c8b.js';
import { C8C_ABILITIES } from './abilities-c8c.js';
import { C8R_ABILITIES } from './abilities-c8r.js';
import { C9A_ABILITIES } from './abilities-c9a.js';
import { C9B_ABILITIES } from './abilities-c9b.js';
import { C9C_ABILITIES } from './abilities-c9c.js';
import { C9D_ABILITIES } from './abilities-c9d.js';
import { C10A_ABILITIES } from './abilities-c10a.js';
// 第95回 B班: 第3部 第2章 第2幕（abilities-c10b.js）
import { C10B_ABILITIES } from './abilities-c10b.js';
// 第97回 B班: 第3部 第2章 第3幕（abilities-c10c.js）
import { C10C_ABILITIES } from './abilities-c10c.js';
// 第99回 B班: 第3部 第2章 第4幕（abilities-c10d.js）
import { C10D_ABILITIES } from './abilities-c10d.js';
// 第101回 B班: 第3部 第3章 第1幕（abilities-c11a.js）
import { C11A_ABILITIES } from './abilities-c11a.js';
// 第102回 B班: 第3部 第3章 第2幕（abilities-c11b.js）
import { C11B_ABILITIES } from './abilities-c11b.js';
// 第103回 B班: 第3部 第3章 第3幕（abilities-c11c.js）
import { C11C_ABILITIES } from './abilities-c11c.js';
// 第104回 B班: 第3部 第3章 第4幕（abilities-c11d.js）
import { C11D_ABILITIES } from './abilities-c11d.js';
// 第4部 第1章 第1幕（B班。abilities-c12a.js）
import { C12A_ABILITIES } from './abilities-c12a.js';
// 第4部 第1章 第2幕（B班。abilities-c12b.js）
import { C12B_ABILITIES } from './abilities-c12b.js';
// 第4部 第1章 第3幕（B班。abilities-c12c.js）
import { C12C_ABILITIES } from './abilities-c12c.js';
// 第4部 第1章 第4幕（B班。abilities-c12d.js）
import { C12D_ABILITIES } from './abilities-c12d.js';
// 第4部 第2章 第1幕（B班。abilities-c13a.js）
import { C13A_ABILITIES } from './abilities-c13a.js';
// 第4部 第2章 第2幕（B班。abilities-c13b.js）
import { C13B_ABILITIES } from './abilities-c13b.js';
// 第4部 第2章 第3幕（B班。abilities-c13c.js）
import { C13C_ABILITIES } from './abilities-c13c.js';
// 第4部 第2章 第4幕（B班。abilities-c13d.js）
import { C13D_ABILITIES } from './abilities-c13d.js';
// 第4部 第3章 第1幕（B班。abilities-c14a.js）
import { C14A_ABILITIES } from './abilities-c14a.js';
import { C14B_ABILITIES } from './abilities-c14b.js'; // 第2幕
import { C14C_ABILITIES } from './abilities-c14c.js'; // 第3幕
import { C14D_ABILITIES } from './abilities-c14d.js'; // 第4幕
import { C15A_ABILITIES } from './abilities-c15a.js'; // 第5部 第1章 第1幕
import { ABILITIES_FD, hideFd } from './family-dungeon.js';
import { C15B_ABILITIES } from './abilities-c15b.js'; // 第2幕
import { C15C_ABILITIES } from './abilities-c15c.js'; // 第3幕
import { C15D_ABILITIES } from './abilities-c15d.js'; // 第4幕
import { C16A_ABILITIES } from './abilities-c16a.js'; // 第2章 第1幕
import { C16B_ABILITIES, C16C_ABILITIES } from './abilities-c16bc.js'; // 第2章 第2幕・第3幕
import { C16D_ABILITIES } from './abilities-c16d.js'; // 第2章 第4幕
import { C17A_ABILITIES } from './abilities-c17a.js'; // 第3章
import { C17B_ABILITIES } from './abilities-c17b.js'; // 第3章
import { C17C_ABILITIES } from './abilities-c17c.js'; // 第3章
import { C17D_ABILITIES } from './abilities-c17d.js'; // 第3章
import { C18A_ABILITIES } from './abilities-c18a.js'; // 第6部
import { C18B_ABILITIES } from './abilities-c18b.js'; // 第6部
import { C18C_ABILITIES } from './abilities-c18c.js'; // 第6部
import { C18D_ABILITIES } from './abilities-c18d.js'; // 第6部
import { C19A_ABILITIES } from './abilities-c19a.js'; // 第6部 第2章
import { C19B_ABILITIES } from './abilities-c19b.js';
// 手配の 魔物の 上の 段（上級〜幻）が 足す 技（abilities-qv.js。H 係）
import { QV_TIER_ABILITIES } from './abilities-qv.js';
// 職業クエスト 2.0（J2）の ボスの 技（abilities-jq.js）
import { JQ_ABILITIES } from './abilities-jq.js';
import { JOB3_ABILITIES } from './abilities-jobs3.js';
import { JOB4_ABILITIES } from './abilities-jobs4.js';
// 2026年10月（第22回）の 新しい 職業の 技（おかん・社ちく・天才しせつ管理者・はかい神 など）
import { JOB5_ABILITIES } from './abilities-jobs5.js';
// 2026年10月（第26回）の 新しい 職業の 技（楽天カードマン・きさつ隊・スパイ・探てい・ネコ型ロボット・カッパ・木の葉の忍び など）
import { JOB6_ABILITIES } from './abilities-jobs6.js';
import { FIELD27_ABILITIES } from './abilities-field27.js';
// 2026年10月（第27回）の 新しい 職業の 技（暴れんぼう将軍）
import { JOB7_ABILITIES } from './abilities-jobs7.js';
// 2026年10月（第29回）の 新しい 職業の 技（るろうに剣士 → 人斬りばっ刀さい → ひ村ばっ刀さい → 飛天御剣流けい承者）
import { JOB8_ABILITIES } from './abilities-jobs8.js';
// 2026年10月（第33回）の 新しい 職業の 技（手品師・かいとう・魔法学校・3年B組の担任・れん金術師・美少女戦士 など 11）
import { JOB9_ABILITIES } from './abilities-jobs9.js';
// 2026年10月（第40回）の 2つの 伝説の 職業の 技（竜魔人・ネオ・クイーン・セレニティ）
import { JOB10_ABILITIES } from './abilities-jobs10.js';
// 2026年10月（第41回 B）の 雪の女王・第5のせいれいの 技
import { R41B_ABILITIES } from './abilities-r41b.js';
// 2026年10月（第41回 A）の 2つの 伝説の 職業の 技（京急の社長・野球界の殿堂入り）
import { R41A_ABILITIES } from './abilities-r41a.js';
// 2026年10月（第43回 B）の 魔物の 系統の 奥義（Lv30・45・60）
import { OUGI_ABILITIES } from './abilities-ougi.js';
// 2026年10月（第43回）の 配管工 → ひげおやじ → マリオ（ももの姫 → おてんば姫 → ピーチ）の 技
import { R43J_ABILITIES } from './abilities-r43j.js';
// 第44回（ポケモン P1）の ポケモンの 魔物の 技（abilities-pokemon.js）
import { POKEMON_ABILITIES } from './abilities-pokemon.js';
// 第45回（ドラクエふう D1）の ドラクエふうの 魔物の 技（abilities-dqm.js）
import { DQM_ABILITIES } from './abilities-dqm.js';
// 第139回 M1: 進化した 仲間の 自分だけの 技 30（monsters-evo.js）
import { EVO_ABILITIES } from './monsters-evo.js';
// 第139回 M1: 配合だけで 会える 8しゅの 自分だけの 技 24（monsters-breed8.js）
import { BREED8_ABILITIES } from './monsters-breed8.js';
import { NUSHI_ABILITIES } from './monsters-nushi.js';
// 第51回 W: 気象予報士 → お天気キャスター → 天候をあやつる者の 技（abilities-weather.js）
import { WEATHER_ABILITIES } from './abilities-weather.js';
// 第51回 C3 の 幻の職業（宇宙一のおかん・はかいと創造の神・夢のスタジアム鉄道・天候の神）の 技（abilities-phantom-c.js）
import { PHANTOM_ABILITIES_C } from './abilities-phantom-c.js';
// 第51回 C1 の 幻の職業（海賊王・伝説の超勇者・日の火影・天才しせつ管理者AI）の 技（abilities-phantom-a.js）
import { PHANTOM_ABILITIES_A } from './abilities-phantom-a.js';
// 第51回 C2: 幻の職業（名探てい王・銀河の女王・大魔導王・天下むそうの剣聖）の 技
import { PHANTOM_ABILITIES_B } from './abilities-phantom-b.js';
// 第66回 B班: 伝説の職業（ニューカワイイ・SMAP・大御所・五つ星シェフ）の 技（abilities-r66b.js）
import { R66B_ABILITIES } from './abilities-r66b.js';
// 第66回 A: 4つの 伝説の 職業（守りの神・光と闇の剣神・ポケモンマスター・千年の大魔法使い）の 技（abilities-r66a.js）
import { R66A_ABILITIES } from './abilities-r66a.js';
// 第66回 C班: 伝説の職業（総理大臣・会長・働き方改革の星・あの方）の 技（abilities-r66c.js）
import { R66C_ABILITIES } from './abilities-r66c.js';
// 第66回 D班: 伝説の職業（月下のき術師・のぶドラ・かっぱの大王・真理のとびらをひらく者・ロゼッタ）の 技
import { R66D_ABILITIES } from './abilities-r66d.js';
// 第66回 E1班: 公安ゼロ・トリプルフェイス・ハイパーレスキュー・火消しの神・登録者1000万人・世界一の配信者の 技（abilities-r66e1.js）
import { R66E1_ABILITIES } from './abilities-r66e1.js';
// 第66回 E2: eスポーツ世界王者・ゲームの神・楽天ゴールド／ブラックカードマン・サイキッカー・さいきくすおの 技（abilities-r66e2.js）
import { R66E2_ABILITIES } from './abilities-r66e2.js';
// 第82回 A: 犬夜叉の 系統の 技（abilities-r82a.js）
import { R82A_ABILITIES } from './abilities-r82a.js';
// 第82回 B班: YAIBA の 系統の 技（abilities-r82b.js）
import { R82B_ABILITIES } from './abilities-r82b.js';
// 第83回 B班: ぬ〜べ〜の 系統の 技（abilities-r83b.js）
import { R83B_ABILITIES } from './abilities-r83b.js';
// 第83回 A班: 封神演義の 系統の 技（abilities-r83a.js）
import { R83A_ABILITIES } from './abilities-r83a.js';
// 第84回 B班: らんま1/2 の 系統の 技（abilities-r84b.js）
import { R84B_ABILITIES } from './abilities-r84b.js';
// 第84回 A班: 幽☆遊☆白書の 系統の 技（abilities-r84a.js）
import { R84A_ABILITIES } from './abilities-r84a.js';
// 第85回 B班: 烈火の炎の 系統の 技（abilities-r85b.js）
import { R85B_ABILITIES } from './abilities-r85b.js';
// 第85回 A班: スレイヤーズの 系統の 技（abilities-r85a.js）
import { R85A_ABILITIES } from './abilities-r85a.js';
// 第86回 B班: 天下一の格闘王・混とんの大軍師の 技（abilities-r86b.js）
import { R86B_ABILITIES } from './abilities-r86b.js';
// 第86回 A班: 幻の職業 人とようかいのかけ橋・竜神の剣士の 技（abilities-r86a.js）
import { R86A_ABILITIES } from './abilities-r86a.js';
// 第98回: きずなの職業の 技（1つ 1ファイル。一覧は kizuna.js）
import { KIZUNA_ABILITIES } from './kizuna.js';

export const ABILITIES = {
  // ───────────── 戦士 ─────────────
  daichi: {
    name: '大地斬', kana: 'だいちざん', kind: 'skill', job: 'warrior', mp: 2, target: 'enemy', weapon: 'blade',
    effect: { type: 'phys', mult: 1.5, acc: 0.95 },
    desc: '力をこめた重い一撃。固い敵にも強い。',
    cast: '{a}の大地斬！', anim: 'slash_heavy', sword: true,
  },
  kabau: {
    name: 'かばう', kana: 'かばう', kind: 'skill', job: 'warrior', mp: 0, target: 'ally',
    effect: { type: 'cover', dur: 20 },
    desc: 'しばらくの間、仲間1人への攻撃を代わりに受ける。',
    cast: '{a}は{t}の前に立ちはだかった！', anim: 'guard',
  },
  chikaratame: {
    name: '力ため', kana: 'ちからため', kind: 'skill', job: 'warrior', mp: 0, target: 'self',
    effect: { type: 'charge', mult: 2.0 },
    desc: '力をためて、次の一撃の力を2倍にする（何回も当たる技や全体の技は、最初の1回だけ。呪文には効かない）。',
    cast: '{a}は力をためている！', anim: 'charge',
  },
  kaiha: {
    name: '海波斬', kana: 'かいはざん', kind: 'skill', job: 'warrior', mp: 2, target: 'enemy', weapon: 'blade',
    effect: { type: 'phys', mult: 1.15, atbAfter: 45, vsElement: { fire: 1.5 }, vsRace: { slime: 1.4 } },
    desc: '目にも止まらぬ早業。打った後すぐに次の順番が来る。炎やぷるぷるした敵に強い。',
    cast: '{a}の海波斬！', anim: 'slash_fast', sword: true,
  },
  kabutowari: {
    name: 'かぶと割り', kana: 'かぶとわり', kind: 'skill', job: 'warrior', mp: 3, target: 'enemy', weapon: 'blade',
    effect: { type: 'phys', mult: 1.1, debuff: { stat: 'def', mult: 0.8, dur: 30, chance: 0.8 } },
    desc: '敵の守備力を下げる一撃。',
    cast: '{a}のかぶと割り！', anim: 'slash_heavy', sword: true,
  },
  kuuretsu: {
    name: '空裂斬', kana: 'くうれつざん', kind: 'skill', job: 'warrior', mp: 4, target: 'enemy', weapon: 'blade',
    effect: { type: 'phys', mult: 1.2, ignoreDef: 0.6, vsRace: { spirit: 2.0, undead: 1.8 } },
    desc: '心の目で敵のかくを切る。幽霊や魔族にとても強い。',
    cast: '{a}の空裂斬！', anim: 'slash_light', sword: true,
  },
  majingiri: {
    name: '魔神斬り', kana: 'まじんぎり', kind: 'skill', job: 'warrior', mp: 0, target: 'enemy', weapon: 'blade',
    effect: { type: 'phys', mult: 1.0, acc: 0.5, forceCrit: true },
    desc: '当たれば必ず会心の一撃。でもよく外れる。',
    cast: '{a}の魔神斬り！', anim: 'slash_heavy', sword: true,
  },
  tsurugimai: {
    name: 'つるぎのまい', kana: 'つるぎのまい', kind: 'skill', job: 'warrior', mp: 5, target: 'enemies', weapon: 'blade',
    effect: { type: 'phys', mult: 0.55, hits: 4, random: true },
    desc: 'まうように4回切りつける。相手はランダム。',
    cast: '{a}のつるぎのまい！', anim: 'slash_multi', sword: true,
  },
  tamashii: {
    name: '魂の一撃', kana: 'たましいのいちげき', kind: 'skill', job: 'warrior', mp: 6, target: 'enemy',
    effect: { type: 'phys', mult: 2.4 },
    desc: '戦士の魂をこめた必殺の一撃。',
    cast: '{a}は魂をこめて切りかかった！', anim: 'slash_heavy',
  },

  // ───────────── 武闘家 ─────────────
  seiken: {
    name: 'せいけんづき', kana: 'せいけんづき', kind: 'skill', job: 'monk', mp: 2, target: 'enemy', weapon: 'fist',
    effect: { type: 'phys', mult: 1.6, acc: 0.88, critBonus: 0.05 },
    desc: '気合いをこめたつき。当たれば大きなダメージ。',
    cast: '{a}のせいけんづき！', anim: 'punch', fist: true,
  },
  mikawashi: {
    name: 'みかわしきゃく', kana: 'みかわしきゃく', kind: 'skill', job: 'monk', mp: 3, target: 'self',
    effect: { type: 'buff', stat: 'eva', add: 0.25, dur: 30 },
    desc: 'しばらく敵の攻撃をかわしやすくなる。',
    cast: '{a}は身軽なステップをふみ始めた！', anim: 'buff',
  },
  bakuretsu: {
    name: '爆裂拳', kana: 'ばくれつけん', kind: 'skill', job: 'monk', mp: 4, target: 'enemies', weapon: 'fist',
    effect: { type: 'phys', mult: 0.6, hits: 4, random: true },
    desc: '目にも止まらぬ4連続パンチ。相手はランダム。',
    cast: '{a}の爆裂拳！', anim: 'punch_multi', fist: true,
  },
  kamaitachi: {
    name: 'かまいたち', kana: 'かまいたち', kind: 'skill', job: 'monk', mp: 3, target: 'enemy',
    effect: { type: 'phys', mult: 1.25, element: 'wind', ignoreDef: 0.3 },
    desc: '真空のやいばを飛ばす。風の属性。',
    cast: '{a}は真空のやいばを放った！', anim: 'wind1',
  },
  kiaitame: {
    name: '気合いため', kana: 'きあいため', kind: 'skill', job: 'monk', mp: 0, target: 'self',
    effect: { type: 'charge', mult: 2.5 },
    desc: '気合いをためて、次の一撃の力を2.5倍にする（何回も当たる技や全体の技は、最初の1回だけ。呪文には効かない）。',
    cast: '{a}は気合いをためている！', anim: 'charge',
  },
  mouko: {
    name: '猛虎破砕拳', kana: 'もうこはさいけん', kind: 'skill', job: 'monk', mp: 6, target: 'enemy', weapon: 'fist',
    effect: { type: 'phys', mult: 2.2, debuff: { stat: 'def', mult: 0.75, dur: 25, chance: 0.5 } },
    desc: '猛虎のごとき力で敵を砕く必殺拳。',
    cast: '{a}の猛虎破砕拳！', anim: 'punch', fist: true,
  },
  mawashigeri: {
    name: 'まわしげり', kana: 'まわしげり', kind: 'skill', job: 'monk', mp: 4, target: 'enemies',
    effect: { type: 'phys', mult: 0.8 },
    desc: '敵全体をけり飛ばす。',
    cast: '{a}のまわしげり！', anim: 'kick',
  },
  issen: {
    name: 'いっせんづき', kana: 'いっせんづき', kind: 'skill', job: 'monk', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.0, acc: 0.55, forceCrit: true },
    desc: '当たれば必ず会心。',
    cast: '{a}のいっせんづき！', anim: 'punch',
  },
  hyakuretsu: {
    name: '百裂拳', kana: 'ひゃくれつけん', kind: 'skill', job: 'monk', mp: 8, target: 'enemy', weapon: 'fist',
    effect: { type: 'phys', mult: 0.5, hits: 6 },
    desc: '1体に6連続のこぶしをたたきこむ。',
    cast: '{a}の百裂拳！', anim: 'punch_multi', fist: true,
  },

  // ───────────── 僧侶 ─────────────
  hoimi: {
    name: 'ホイミ', kana: 'ほいみ', kind: 'spell', job: 'priest', mp: 2, target: 'ally', field: true,
    effect: { type: 'heal', base: [26, 34], thr: 12 },
    desc: '仲間1人のHPを30ほど回復する。',
    cast: '{a}はホイミを唱えた！', anim: 'heal1',
  },
  sukara: {
    name: 'スカラ', kana: 'すから', kind: 'spell', job: 'priest', mp: 2, target: 'ally',
    effect: { type: 'buff', stat: 'def', mult: 1.3, dur: 30 },
    desc: '仲間1人の守備力を上げる。',
    cast: '{a}はスカラを唱えた！', anim: 'buff',
  },
  kiarii: {
    name: 'キアリー', kana: 'きありー', kind: 'spell', job: 'priest', mp: 2, target: 'ally', field: true,
    effect: { type: 'cure', statuses: ['poison'] },
    desc: '毒を治す。',
    cast: '{a}はキアリーを唱えた！', anim: 'heal1',
  },
  bagi: {
    name: 'バギ', kana: 'ばぎ', kind: 'spell', job: 'priest', mp: 3, target: 'group',
    effect: { type: 'magic', element: 'wind', base: [10, 16], thr: 14 },
    desc: 'かまいたちで同じ種類の敵を切り裂く。',
    cast: '{a}はバギを唱えた！', anim: 'wind1',
  },
  mahoton: {
    name: 'マホトーン', kana: 'まほとーん', kind: 'spell', job: 'priest', mp: 3, target: 'group',
    effect: { type: 'status', status: 'silence', chance: 0.5, turns: [3, 5] },
    desc: '敵の呪文をふうじこめる。',
    cast: '{a}はマホトーンを唱えた！', anim: 'debuff',
  },
  behoimi: {
    name: 'ベホイミ', kana: 'べほいみ', kind: 'spell', job: 'priest', mp: 5, target: 'ally', field: true,
    effect: { type: 'heal', base: [70, 90], thr: 30 },
    desc: '仲間1人のHPを80ほど回復する。',
    cast: '{a}はベホイミを唱えた！', anim: 'heal2',
  },
  zao: {
    name: 'ザオ', kana: 'ざお', kind: 'spell', job: 'priest', mp: 10, target: 'deadAlly', field: true,
    effect: { type: 'revive', hpRatio: 0.25 },
    desc: '死んでしまった仲間を生き返らせる。',
    cast: '{a}はザオを唱えた！', anim: 'revive',
  },
  sukuruto: {
    name: 'スクルト', kana: 'すくると', kind: 'spell', job: 'priest', mp: 6, target: 'allies',
    effect: { type: 'buff', stat: 'def', mult: 1.15, dur: 30 },
    desc: '仲間全員の守備力を少し上げる。',
    cast: '{a}はスクルトを唱えた！', anim: 'buff',
  },
  kiariku: {
    name: 'キアリク', kana: 'きありく', kind: 'spell', job: 'priest', mp: 2, target: 'ally', field: true,
    effect: { type: 'cure', statuses: ['paralyze', 'sleep', 'confuse'] },
    desc: 'マヒ・ねむり・混乱を治す。',
    cast: '{a}はキアリクを唱えた！', anim: 'heal1',
  },
  bagima: {
    name: 'バギマ', kana: 'ばぎま', kind: 'spell', job: 'priest', mp: 5, target: 'group',
    effect: { type: 'magic', element: 'wind', base: [28, 38], thr: 40 },
    desc: '強いかまいたちで同じ種類の敵を切り裂く。',
    cast: '{a}はバギマを唱えた！', anim: 'wind2',
  },
  behomara: {
    name: 'ベホマラー', kana: 'べほまらー', kind: 'spell', job: 'priest', mp: 16, target: 'allies', field: true,
    effect: { type: 'heal', base: [60, 80], thr: 60 },
    desc: '仲間全員のHPを70ほど回復する。',
    cast: '{a}はベホマラーを唱えた！', anim: 'heal2',
  },

  // ───────────── 魔法使い ─────────────
  mera: {
    name: 'メラ', kana: 'めら', kind: 'spell', job: 'mage', mp: 2, target: 'enemy',
    effect: { type: 'magic', element: 'fire', base: [12, 16], thr: 12 },
    desc: '小さな火の玉をぶつける。',
    cast: '{a}はメラを唱えた！', anim: 'fire1', attackSpell: true,
  },
  hyado: {
    name: 'ヒャド', kana: 'ひゃど', kind: 'spell', job: 'mage', mp: 3, target: 'enemy',
    effect: { type: 'magic', element: 'ice', base: [18, 24], thr: 16 },
    desc: 'するどい氷のかけらで攻撃する。',
    cast: '{a}はヒャドを唱えた！', anim: 'ice1', attackSpell: true,
  },
  gira: {
    name: 'ギラ', kana: 'ぎら', kind: 'spell', job: 'mage', mp: 4, target: 'group',
    effect: { type: 'magic', element: 'fire', base: [12, 18], thr: 18 },
    desc: '閃熱で同じ種類の敵を焼き払う。',
    cast: '{a}はギラを唱えた！', anim: 'fire_wave', attackSpell: true,
  },
  rukani: {
    name: 'ルカニ', kana: 'るかに', kind: 'spell', job: 'mage', mp: 3, target: 'enemy',
    effect: { type: 'debuff', stat: 'def', mult: 0.75, dur: 30, chance: 0.8 },
    desc: '敵1体の守備力を下げる。',
    cast: '{a}はルカニを唱えた！', anim: 'debuff',
  },
  rariho: {
    name: 'ラリホー', kana: 'らりほー', kind: 'spell', job: 'mage', mp: 3, target: 'group',
    effect: { type: 'status', status: 'sleep', chance: 0.5, turns: [1, 3] },
    desc: '同じ種類の敵をねむらせる。',
    cast: '{a}はラリホーを唱えた！', anim: 'sleep',
  },
  io: {
    name: 'イオ', kana: 'いお', kind: 'spell', job: 'mage', mp: 5, target: 'enemies',
    effect: { type: 'magic', element: 'blast', base: [16, 22], thr: 24 },
    desc: '爆発で敵全体にダメージ。',
    cast: '{a}はイオを唱えた！', anim: 'blast1', attackSpell: true,
  },
  merami: {
    name: 'メラミ', kana: 'めらみ', kind: 'spell', job: 'mage', mp: 5, target: 'enemy',
    effect: { type: 'magic', element: 'fire', base: [48, 62], thr: 34 },
    desc: '大きな火の玉をぶつける。',
    cast: '{a}はメラミを唱えた！', anim: 'fire2', attackSpell: true,
  },
  hyadaruko: {
    name: 'ヒャダルコ', kana: 'ひゃだるこ', kind: 'spell', job: 'mage', mp: 6, target: 'group',
    effect: { type: 'magic', element: 'ice', base: [32, 42], thr: 40 },
    desc: '氷の嵐で同じ種類の敵を攻撃。',
    cast: '{a}はヒャダルコを唱えた！', anim: 'ice2', attackSpell: true,
  },
  begirama: {
    name: 'ベギラマ', kana: 'べぎらま', kind: 'spell', job: 'mage', mp: 7, target: 'group',
    effect: { type: 'magic', element: 'fire', base: [38, 50], thr: 46 },
    desc: '激しい閃熱で同じ種類の敵を焼く。',
    cast: '{a}はベギラマを唱えた！', anim: 'fire_wave', attackSpell: true,
  },
  iora: {
    name: 'イオラ', kana: 'いおら', kind: 'spell', job: 'mage', mp: 9, target: 'enemies',
    effect: { type: 'magic', element: 'blast', base: [46, 58], thr: 52 },
    desc: '大爆発で敵全体にダメージ。',
    cast: '{a}はイオラを唱えた！', anim: 'blast2', attackSpell: true,
  },
  merazoma: {
    name: 'メラゾーマ', kana: 'めらぞーま', kind: 'spell', job: 'mage', mp: 12, target: 'enemy',
    effect: { type: 'magic', element: 'fire', base: [140, 170], thr: 80 },
    desc: '巨大な火の玉をぶつける。',
    cast: '{a}はメラゾーマを唱えた！', anim: 'fire3', attackSpell: true,
  },

  // ───────────── 旅芸人 ─────────────
  hustle: {
    name: 'ハッスルダンス', kana: 'はっするだんす', kind: 'skill', job: 'performer', mp: 3, target: 'allies', field: true,
    effect: { type: 'heal', base: [12, 18], thr: 12 },
    desc: 'ゆかいなおどりで仲間全員のHPを少し回復する。',
    cast: '{a}はハッスルダンスをおどった！', anim: 'dance',
  },
  piorimu: {
    name: 'ピオリム', kana: 'ぴおりむ', kind: 'spell', job: 'performer', mp: 4, target: 'allies',
    effect: { type: 'buff', stat: 'agi', mult: 1.15, dur: 30 },
    desc: '仲間全員の素早さを少し上げる。行動の順番が早く来る。',
    cast: '{a}はピオリムを唱えた！', anim: 'buff',
  },
  manusa: {
    name: 'マヌーサ', kana: 'まぬーさ', kind: 'spell', job: 'performer', mp: 4, target: 'group',
    effect: { type: 'status', status: 'blind', chance: 0.55, turns: [3, 5] },
    desc: 'まぼろしで包み、敵の攻撃を外れやすくする。',
    cast: '{a}はマヌーサを唱えた！', anim: 'debuff',
  },
  medapani: {
    name: 'メダパニダンス', kana: 'めだぱにだんす', kind: 'skill', job: 'performer', mp: 4, target: 'group',
    effect: { type: 'status', status: 'confuse', chance: 0.5, turns: [1, 3] },
    desc: '不思議なおどりで敵を混乱させる。',
    cast: '{a}はメダパニダンスをおどった！', anim: 'dance',
  },
  baikiruto: {
    name: 'バイキルト', kana: 'ばいきると', kind: 'spell', job: 'performer', mp: 5, target: 'ally',
    effect: { type: 'buff', stat: 'atk', mult: 1.3, dur: 30 },
    desc: '仲間1人の攻撃力を上げる。',
    cast: '{a}はバイキルトを唱えた！', anim: 'buff',
  },
  juggling: {
    name: 'ナイフジャグリング', kana: 'ないふじゃぐりんぐ', kind: 'skill', job: 'performer', mp: 5, target: 'enemies', weapon: 'blade',
    effect: { type: 'phys', mult: 0.6, hits: 4, random: true },
    desc: 'ナイフを投げて敵に4回攻撃。相手はランダム。',
    cast: '{a}のナイフジャグリング！', anim: 'slash_multi',
  },
  ouen: {
    name: '応援の歌', kana: 'おうえんのうた', kind: 'skill', job: 'performer', mp: 4, target: 'allies',
    effect: { type: 'buff', stat: 'atk', mult: 1.15, dur: 30 },
    desc: '元気な歌で、仲間全員の攻撃力を少し上げる。',
    cast: '{a}は応援の歌を歌った！', anim: 'dance',
  },
  tatakai_uta: {
    name: '戦いの歌', kana: 'たたかいのうた', kind: 'skill', job: 'performer', mp: 8, target: 'allies',
    effect: { type: 'buff', stat: 'atk', mult: 1.15, dur: 30 },
    desc: '仲間全員の攻撃力を少し上げる。',
    cast: '{a}は戦いの歌を歌った！', anim: 'dance',
  },
  zameha_dance: {
    name: '目覚めのおどり', kana: 'めざめのおどり', kind: 'skill', job: 'performer', mp: 3, target: 'allies',
    effect: { type: 'cure', statuses: ['sleep', 'confuse', 'paralyze'] },
    desc: '仲間全員のねむり・混乱・マヒを治す。',
    cast: '{a}は目覚めのおどりをおどった！', anim: 'dance',
  },

  // ───────────── 掛け合わせ技（ちがう職業の技を あわせる） ─────────────
  // requires: おぼえている ひつようが ある 技。reqJobLv: 職業レベルの じょうけん
  // つかえるのは、もとに なった しょくぎょうを ぜんぶ あわせもつ 上級職いじょう だけ（stats.js の comboAllowed）
  mahouken: {
    name: '魔法剣', kana: 'まほうけん', kind: 'combo', requires: ['daichi', 'mera'], mp: 0, target: 'enemy', weapon: 'blade',
    effect: { type: 'mahouken' },
    desc: '覚えた攻撃呪文を剣に宿らせ、剣の技で切りつける。「メラ＋大地斬」のように自由に組み合わせられる。',
    cast: '', anim: 'slash_heavy',
  },
  senka: {
    name: '閃華裂光拳', kana: 'せんかれっこうけん', kind: 'combo', requires: ['seiken', 'hoimi'], mp: 5, target: 'enemy', weapon: 'fist',
    effect: { type: 'phys', mult: 2.2, ignoreDef: 0.5, vsRace: { material: 0.3, undead: 1.5 } },
    desc: 'ホイミの力をこぶしにこめ、生き物の体を打ち砕く。岩や機械には効かない。',
    cast: '{a}の閃華裂光拳！', anim: 'holy_punch',
  },
  kaen_senpu: {
    name: '火炎旋風', kana: 'かえんせんぷう', kind: 'combo', requires: ['gira', 'bagi'], mp: 7, target: 'enemies', spellLike: true,
    effect: { type: 'magic', element: 'fire', base: [24, 32], thr: 24 },
    desc: 'ギラの炎をバギの風で巻き上げる。敵全体を焼き払う。',
    cast: '{a}はギラとバギを掛け合わせた！火炎旋風！', anim: 'fire_tornado',
  },
  nioudachi: {
    name: '仁王立ち', kana: 'におうだち', kind: 'combo', requires: ['kabau', 'sukara'], mp: 4, target: 'self',
    effect: { type: 'cover', dur: 15, all: true, defMult: 1.5 },
    desc: 'スカラで体を固め、仲間全員への攻撃を引き受ける。',
    cast: '{a}は仁王立ちでみんなを守る！', anim: 'guard',
  },
  iyashi_mai: {
    name: 'いやしのまい', kana: 'いやしのまい', kind: 'combo', requires: ['hustle', 'hoimi'], mp: 6, target: 'allies', field: true,
    effect: { type: 'heal', base: [30, 42], thr: 20 },
    desc: 'ホイミの光をまといながらおどり、仲間全員を回復する。',
    cast: '{a}のいやしのまい！', anim: 'heal_dance',
  },
  hayatezuki: {
    name: 'はやてづき', kana: 'はやてづき', kind: 'combo', requires: ['piorimu', 'seiken'], mp: 3, target: 'enemy',
    effect: { type: 'phys', mult: 1.3, atbAfter: 60 },
    desc: '風のようにつきを放つ。打った後すぐに次の順番が来る。',
    cast: '{a}のはやてづき！', anim: 'punch',
  },
  madoromi: {
    name: 'まどろみの歌', kana: 'まどろみのうた', kind: 'combo', requires: ['rariho', 'hustle'], mp: 5, target: 'enemies',
    effect: { type: 'status', status: 'sleep', chance: 0.5, turns: [1, 3] },
    desc: 'ラリホーの魔力を歌に乗せ、敵全体をねむらせる。',
    cast: '{a}はまどろみの歌を歌った！', anim: 'sleep',
  },
  medoro: {
    name: 'メドロ', kana: 'めどろ', kind: 'combo', requires: ['mera', 'hyado'], reqJobLv: { mage: 4 }, mp: 10, target: 'enemy', spellLike: true,
    effect: { type: 'magic', element: 'void', base: [44, 56], thr: 30 },
    desc: '対消滅呪文。メラとヒャドを全く同じ強さでぶつけ、たいせいを無視して消し去る。いつか「メドローア」へ…',
    cast: '{a}は左手にメラ、右手にヒャドを…！メドロ！', anim: 'void',
  },
  star_strash: {
    name: 'スターストラッシュ', kana: 'すたーすとらっしゅ', kind: 'combo', requires: ['daichi', 'kaiha', 'kuuretsu'], mp: 10, target: 'enemy', weapon: 'blade',
    effect: { type: 'phys', mult: 3.0, ignoreDef: 0.5, element: 'light' },
    desc: '大地・海・空、3つの型を極めた者だけが放てる必殺剣。',
    cast: '{a}は逆手に剣を構えた…！スターストラッシュ！', anim: 'strash',
  },

  // 第31回: きずな技の ミナデイン（minadein）は なくなった（合体技の dt_minadein に。data/dual.js）

  // ───────────── モンスター専用 ─────────────
  m_tackle: {
    name: '体当たり', kind: 'monster', mp: 1, target: 'enemy',
    effect: { type: 'phys', mult: 1.4, acc: 0.85 }, cast: '{a}の体当たり！', anim: 'tackle',
    desc: '体ごとぶつかる。威力は高いが少し外れやすい。',
  },
  m_bite: {
    name: 'かみつく', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.35 }, cast: '{a}はするどいキバでかみついた！', anim: 'bite',
    desc: 'するどいキバでかみつく。',
  },
  m_warcry: {
    name: 'おたけび', kind: 'monster', mp: 4, target: 'allies',
    effect: { type: 'buff', stat: 'atk', mult: 1.15, dur: 25 }, cast: '{a}は力強いおたけびを上げた！', anim: 'warcry',
    desc: '味方みんなの攻撃力を少し上げる。',
  },
  m_king_press: {
    name: 'キングプレス', kind: 'monster', mp: 5, target: 'enemies',
    effect: { type: 'phys', mult: 1.0 }, cast: '{a}は飛び上がってのしかかった！', anim: 'quake',
    desc: '大きな体でのしかかり、敵全体にダメージ。',
  },
  m_blaze: {
    name: '激しい炎', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'magic', element: 'fire', base: [40, 55], thr: 30, breath: true }, cast: '{a}は激しい炎をはいた！', anim: 'breath',
    desc: '激しい炎で敵全体を焼く。',
  },
  m_dragon_claw: {
    name: 'ドラゴンクロー', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'phys', mult: 1.8 }, cast: '{a}のするどいツメがひらめいた！', anim: 'slash_multi',
    desc: 'するどいツメで引き裂く。',
  },
  m_pounce: {
    name: '飛びかかり', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'phys', mult: 2.0, acc: 0.9 }, cast: '{a}は素早く飛びかかった！', anim: 'bite',
    desc: '素早く飛びかかってかみつく。',
  },
  m_darkslash: {
    name: '闇の剣', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'phys', mult: 1.6, element: 'dark' }, cast: '{a}の闇の剣！', anim: 'dark_slash',
    desc: '闇の力をこめた剣で切る。',
  },
  m_horn: {
    name: 'つのでつく', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.5 }, cast: '{a}はするどいツノでつきさしてきた！', anim: 'hit',
    desc: 'するどいツノでつきさす。普通の攻撃より強い。',
  },
  m_sleep_powder: {
    name: 'ねむりの粉', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'status', status: 'sleep', chance: 0.4, turns: [1, 2] }, cast: '{a}はねむりの粉をまき散らした！', anim: 'sleep',
    desc: '敵1体をねむらせる粉をまく。',
  },
  m_sweet_breath: {
    name: 'あまい息', kind: 'monster', mp: 5, target: 'enemies',
    effect: { type: 'status', status: 'sleep', chance: 0.3, turns: [1, 2] }, cast: '{a}はあまい息をはいた！', anim: 'breath',
    desc: 'あまい息で敵みんなをねむらせることがある。',
  },
  m_rock_throw: {
    name: '石投げ', kind: 'monster', mp: 1, target: 'enemy',
    effect: { type: 'phys', mult: 1.25 }, cast: '{a}は石を投げつけてきた！', anim: 'hit',
    desc: '石を投げつける。',
  },
  m_drain: {
    name: 'ちゅうちゅう', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'drainHp', mult: 0.9 }, cast: '{a}は{t}にかみついて血を吸った！', anim: 'hit',
    desc: '敵にかみついて、与えたダメージの分HPを回復する。',
  },
  m_poison_lick: {
    name: '毒の舌で', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 0.9, status: { status: 'poison', chance: 0.4 } }, cast: '{a}は毒の舌でなめ回してきた！', anim: 'hit',
    desc: '毒の舌でなめる。毒にすることがある。',
  },
  m_poison_spray: {
    name: '毒のしぶき', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'status', status: 'poison', chance: 0.3 }, cast: '{a}は毒のしぶきをまき散らした！', anim: 'breath',
    desc: '毒のしぶきで敵みんなを毒にすることがある。',
  },
  m_howl: {
    name: '遠ぼえ', kind: 'monster', target: 'self',
    effect: { type: 'callHelp', species: 'wolf' }, cast: '{a}は遠ぼえを上げた！', anim: 'none',
  },
  m_peck: {
    name: 'つつく', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.3 }, cast: '{a}はするどいくちばしでつついてきた！', anim: 'hit',
    desc: 'するどいくちばしでつつく。',
  },
  m_gust: {
    name: '風を起こす', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'magic', element: 'wind', base: [6, 10], thr: 99 }, cast: '{a}は翼で激しい風を起こした！', anim: 'wind1',
    desc: '激しい風で敵みんなにダメージ。',
  },
  m_pinch: {
    name: 'はさむ', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.4 }, cast: '{a}は大きなハサミではさみこんできた！', anim: 'hit',
    desc: '大きなハサミではさむ。',
  },
  m_harden: {
    name: '固くなる', kind: 'monster', mp: 3, target: 'self',
    effect: { type: 'buff', stat: 'def', mult: 1.5, dur: 30 }, cast: '{a}の体が固くなった！', anim: 'buff',
    desc: '体を固くして守備力を上げる。',
  },
  m_swing: {
    name: '剣を振り回す', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'phys', mult: 1.3, acc: 0.85 }, cast: '{a}は剣をめちゃくちゃに振り回した！', anim: 'hit',
    desc: '剣を振り回す。威力は高いが外れやすい。',
  },
  m_boulder: {
    name: '岩投げ', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'phys', mult: 1.3 }, cast: '{a}は大きな岩を投げつけてきた！', anim: 'hit',
    desc: '大きな岩を投げつける。',
  },
  m_branch_whip: {
    name: '枝のむち', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'phys', mult: 0.7 }, cast: '{a}は枝をむちのように振り回した！', anim: 'hit_all',
    desc: '枝をむちのように振り回し、敵全体を打つ。',
  },
  m_pollen: {
    name: 'ねむりの花粉', kind: 'monster', mp: 5, target: 'enemies',
    effect: { type: 'status', status: 'sleep', chance: 0.3, turns: [1, 2] }, cast: '{a}はねむりの花粉をふりまいた！', anim: 'sleep',
    desc: 'ねむりの花粉で敵全体をねむらせることがある。',
  },
  m_root_heal: {
    name: '根を張る', kind: 'monster', mp: 4, target: 'self',
    effect: { type: 'heal', base: [55, 70], thr: 999, fixed: true }, cast: '{a}は地面に根を張った！大地の力を吸い上げる！', anim: 'heal1',
    desc: '地面に根を張り、自分のHPを回復する。',
  },
  m_big_branch: {
    name: '大枝たたき', kind: 'monster', target: 'enemy',
    effect: { type: 'phys', mult: 1.6 }, cast: '{a}は太い枝をふり下ろした！', anim: 'hit',
  },
  m_rock_crush: {
    name: '岩砕き', kind: 'monster', target: 'enemy',
    effect: { type: 'phys', mult: 1.5 }, cast: '{a}は岩のようなこぶしをたたきつけた！', anim: 'hit',
  },
  m_stomp: {
    name: '地ならし', kind: 'monster', mp: 6, target: 'enemies',
    effect: { type: 'phys', mult: 0.65 }, cast: '{a}は地面を踏み鳴らした！大地がゆれる！', anim: 'quake',
    desc: '地面を踏み鳴らして敵みんなにダメージ。',
  },
  m_inhale: {
    name: '息を吸い込む', kind: 'monster', target: 'self',
    effect: { type: 'telegraph', next: 'm_avalanche' }, cast: '{a}は大きく息を吸い込んだ！', anim: 'charge',
  },
  m_avalanche: {
    name: '岩なだれ', kind: 'monster', mp: 12, target: 'enemies',
    effect: { type: 'phys', mult: 1.25, ignoreDef: 0.3 }, cast: '{a}の岩なだれ！巨大な岩が降り注ぐ！', anim: 'quake',
    desc: '岩なだれで敵みんなに大きなダメージ。',
  },
  m_summon_rocks: {
    name: '岩を呼ぶ', kind: 'monster', target: 'self',
    effect: { type: 'callHelp', species: 'rock_shard', count: 2 }, cast: '{a}の体から岩のかけらがはがれ落ちた！', anim: 'none',
  },
  m_flee: {
    name: '逃げ出す', kind: 'monster', target: 'self',
    effect: { type: 'flee' }, cast: '{a}は逃げ出した！', anim: 'none',
  },
  m_dark_bolt: {
    name: '闇の雷', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'magic', element: 'dark', base: [14, 20], thr: 99 }, cast: '{a}は闇の雷を放った！', anim: 'dark1',
    desc: '闇の雷で敵1体を打つ。',
  },
  m_fire_breath: {
    name: '火の息', kind: 'monster', mp: 6, target: 'enemies',
    effect: { type: 'magic', element: 'fire', base: [8, 12], thr: 99, breath: true }, cast: '{a}は火の息をはいた！', anim: 'breath',
    desc: '火の息で敵みんなを焼く。',
  },
  m_glare: {
    name: 'にらみつける', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'status', status: 'paralyze', chance: 0.25, turns: [1, 2] }, cast: '{a}は{t}をするどくにらみつけた！', anim: 'debuff',
    desc: 'するどくにらんでマヒさせることがある。',
  },
  m_nothing: {
    name: '様子を見る', kind: 'monster', target: 'self',
    effect: { type: 'nothing' }, cast: '{a}は様子をうかがっている。', anim: 'none',
  },
  m_dance: {
    name: '不思議なおどり', kind: 'monster', target: 'enemy',
    effect: { type: 'drainMp', amount: [3, 6] }, cast: '{a}は不思議なおどりをおどった！', anim: 'dance',
  },
};
Object.assign(ABILITIES, ADV_ABILITIES, CH2_ABILITIES, JOB_ABILITIES, HIRA_ABILITIES);
// 移動の 呪文ルーラ（sky.js。フィールドで だけ 使う）
Object.assign(ABILITIES, TRAVEL_ABILITIES);
// めずらしい 魔物の 技（monsters-rare.js）
Object.assign(ABILITIES, RARE_ABILITIES);
// あたらしい 仲間モンスターの 技（monsters-r23.js）
Object.assign(ABILITIES, R23_ABILITIES);
// 学校・公務員・町の みかた・アイドルの 職業の 技（abilities-jobs2.js）
Object.assign(ABILITIES, JOB2_ABILITIES);
// 第3章の モンスターの 技
Object.assign(ABILITIES, CH3_ABILITIES);
// 第4章（abilities-ch4.js）
Object.assign(ABILITIES, CH4_ABILITIES);
// 第4章 Step 7「砂の底の神殿とモルガナ」（abilities-temple.js）
Object.assign(ABILITIES, TEMPLE_ABILITIES);
// 古代の大迷宮の 古竜オルドラ（abilities-lab.js）
Object.assign(ABILITIES, LAB_ABILITIES);
Object.assign(ABILITIES, ARENA_ABILITIES);
// 第5章 Step 2「星の塔」の 魔物と アルゴスの 技（abilities-tower.js）
Object.assign(ABILITIES, TOWER_ABILITIES);
// 第5章 Step 3・4 の 魔物と ガイアイーターの 技（abilities-kumoi.js）
Object.assign(ABILITIES, KUMOI_ABILITIES);
// 第5章 Step 5 の 魔物と ノクトの影の 技（abilities-hoshiyomi.js）
Object.assign(ABILITIES, HOSHIYOMI_ABILITIES);
// 第5章 Step 6・7 の 魔物と ノクト（1回目）の 技（abilities-earth.js）
Object.assign(ABILITIES, EARTH_ABILITIES);
// 第5章 Step 9 の ノクト（本気）・魔王ソリトゥスと 仲間の ノクトの 技（abilities-final.js）
Object.assign(ABILITIES, FINAL_ABILITIES);
// 第5章 Step 8 の 影の城の 魔物と 3人の まぼろしの 技（abilities-phantom.js）
Object.assign(ABILITIES, PHANTOM_ABILITIES);
// 第2部 第6章 Step 1・2 の 魔物・サンドクロック・ギアドン・ゲストの ミナモの 技（abilities-past.js）
Object.assign(ABILITIES, PAST_ABILITIES);
// 第2部 第6章 Step 3・4 の 魔物・星くいのよる鳥・ペンデュラの 技（abilities-road.js）
Object.assign(ABILITIES, ROAD_ABILITIES);
// 第2部 第6章 Step 5 の 時計塔の 魔物・カリヨン・ゲストの リオンの 技（abilities-tokei.js）
Object.assign(ABILITIES, TOKEI_ABILITIES);
// 第2部 第6章 Step 6 の 魔物・ゼンマイ・リオンの けいこの 技（abilities-tokei6.js）。ゼンマイが 家来の 技を 使う ときの 名前（by.zenmai）
Object.assign(ABILITIES, TOKEI6_ABILITIES);
addZenBy(ABILITIES);
// 第2部 第7章 第1幕 の 魔物・ウツボきょうだい・オクタリア・ゲストの カリムの 技（abilities-c7.js）
Object.assign(ABILITIES, C7_ABILITIES);
// 第2部 第7章 第2幕 の 魔物・ジョリーホック号・ホック船長・ゲストの カイの 技（abilities-c7s.js）
Object.assign(ABILITIES, C7S_ABILITIES);
// 第2部 第7章 第3幕 の 魔物・いばらの魔女マレフィナ（黒い 竜）・カイの影の 技（abilities-c7i.js）
Object.assign(ABILITIES, C7I_ABILITIES);
// 第2部 第8章 第1幕 の 魔物・オウムのイアゴン・大臣ジャハール（大きな コブラ・ランプの 魔人）の 技（abilities-c8a.js）
Object.assign(ABILITIES, C8A_ABILITIES);
// 第2部 第8章 第2幕 の 魔物・ペイニックと パニクル・よみの王ハデロス（おこった すがた）の 技（abilities-c8b.js）
Object.assign(ABILITIES, C8B_ABILITIES);
// 第2部 第8章 第3幕 の 魔物・マジカメック・初代大魔王クッパード（ギガ）の 技（abilities-c8c.js）
Object.assign(ABILITIES, C8C_ABILITIES);
// 第2部 第8章 第4幕 の 魔物・時の門番フリーゾン・心の ためし・ソリトゥスの 技（abilities-c8r.js）
Object.assign(ABILITIES, C8R_ABILITIES);
// 第3部 第1章 第1幕 の 魔物・スイトール1号・ホシモリ・明かりをわける（abilities-c9a.js）
Object.assign(ABILITIES, C9A_ABILITIES);
// 第3部 第1章 第2幕 の 魔物・デデドン大王・スピカの てらす（abilities-c9b.js）
Object.assign(ABILITIES, C9B_ABILITIES);
// 第3部 第1章 第3幕 の 魔物・ナゾカケ・ヒックリカエール2号・こたえる・ひっくり返す（abilities-c9c.js）
Object.assign(ABILITIES, C9C_ABILITIES);
// 第3部 第1章 第4幕 の 魔物・あそびたい魔人 ムウ・スピカの 星のうた（abilities-c9d.js）
Object.assign(ABILITIES, C9D_ABILITIES);
// 第3部 第2章 第1幕 の 魔物・ドクター・タマゴン・カビだんしゃく モルド（abilities-c10a.js）
Object.assign(ABILITIES, C10A_ABILITIES);
// 第3部 第2章 第2幕 の 魔物・サー・ゲッコー・かいとう シロフクロウ・水の音を鳴らす（abilities-c10b.js）
Object.assign(ABILITIES, C10B_ABILITIES);
// 第3部 第2章 第3幕 の 魔物・たいさムスカリ・アルゴル・うつる（abilities-c10c.js）
Object.assign(ABILITIES, C10C_ABILITIES);
// 第3部 第2章 第4幕 の 門の 番人・ミラーレ・音を鳴らす（abilities-c10d.js）
Object.assign(ABILITIES, C10D_ABILITIES);
// 第3部 第3章 第1幕 の 魔物・星座のけもの・いかり船長・時計を投げる（abilities-c11a.js）
Object.assign(ABILITIES, C11A_ABILITIES);
// 第3部 第3章 第2幕 の 魔物・ランプの番人・オボロ・天人・よびかける（abilities-c11b.js）
Object.assign(ABILITIES, C11B_ABILITIES);
// 第3部 第3章 第3幕 の 魔物・バラバラン3号・近衛の隊長エース・へいたい・アルゴルにたのむ（abilities-c11c.js）
Object.assign(ABILITIES, C11C_ABILITIES);
// 第3部 第3章 第4幕 の 魔物・鏡と月の使い・かがやきの女王ポラリス・手をつなぐ・八つの音（abilities-c11d.js）
Object.assign(ABILITIES, C11D_ABILITIES);
// 第4部 第1章 第1幕 の 魔物・ポケット団・大ダコ（abilities-c12a.js）
Object.assign(ABILITIES, C12A_ABILITIES);
// 第4部 第1章 第2幕 の 魔物・ヌルリと ニュルリ・海の魔女ウズーラ（abilities-c12b.js）
Object.assign(ABILITIES, C12B_ABILITIES);
// 第4部 第1章 第3幕 の 魔物・バブルボーイ・ワイダムマシン（abilities-c12c.js）
Object.assign(ABILITIES, C12C_ABILITIES);
// 第4部 第1章 第4幕 の 魔物・ポケットロボ・ガブリュウ（abilities-c12d.js）
Object.assign(ABILITIES, C12D_ABILITIES);
// 第4部 第2章 第1幕 の 魔物・つまみぐい 3きょうだい・グリンチョ（abilities-c13a.js）
Object.assign(ABILITIES, C13A_ABILITIES);
// 第4部 第2章 第2幕 の 魔物・フランケボルト・ドラキュロン（abilities-c13b.js）
Object.assign(ABILITIES, C13B_ABILITIES);
// 第4部 第2章 第3幕 の 魔物・空とぶ猿の兵たち・ウエスティア（abilities-c13c.js）
Object.assign(ABILITIES, C13C_ABILITIES);
// 第4部 第2章 第4幕 の 魔物・ポケット団の 道具・ほしがりの影（abilities-c13d.js）
Object.assign(ABILITIES, C13D_ABILITIES);
// 第4部 第3章 第1幕 の 魔物・ガブロク・フエフキン（abilities-c14a.js）
Object.assign(ABILITIES, C14A_ABILITIES);
Object.assign(ABILITIES, C14B_ABILITIES); // 第2幕（abilities-c14b.js）
Object.assign(ABILITIES, C14C_ABILITIES); // 第3幕（abilities-c14c.js）
Object.assign(ABILITIES, C14D_ABILITIES); // 第4幕（abilities-c14d.js）
Object.assign(ABILITIES, C15A_ABILITIES); // 第5部 第1章 第1幕（abilities-c15a.js）
Object.assign(ABILITIES, ABILITIES_FD); // 家族ダンジョン
Object.assign(ABILITIES, C15B_ABILITIES); // 第2幕（abilities-c15b.js）
Object.assign(ABILITIES, C15C_ABILITIES); // 第3幕（abilities-c15c.js）
Object.assign(ABILITIES, C15D_ABILITIES); // 第4幕（abilities-c15d.js）
Object.assign(ABILITIES, C16A_ABILITIES); // 第2章 第1幕（abilities-c16a.js）
Object.assign(ABILITIES, C16B_ABILITIES, C16C_ABILITIES); // 第2章 第2幕・第3幕
Object.assign(ABILITIES, C16D_ABILITIES); // 第2章 第4幕
Object.assign(ABILITIES, C17A_ABILITIES); // 第3章
Object.assign(ABILITIES, C17B_ABILITIES); // 第3章
Object.assign(ABILITIES, C17C_ABILITIES); // 第3章
Object.assign(ABILITIES, C17D_ABILITIES); // 第3章
Object.assign(ABILITIES, C18A_ABILITIES); // 第6部
Object.assign(ABILITIES, C18B_ABILITIES); // 第6部
Object.assign(ABILITIES, C18C_ABILITIES); // 第6部
Object.assign(ABILITIES, C18D_ABILITIES); // 第6部
Object.assign(ABILITIES, C19A_ABILITIES, C19B_ABILITIES); // 第6部 第2章
// 手配の 魔物の 上の 段の 技（abilities-qv.js）
Object.assign(ABILITIES, QV_TIER_ABILITIES);
// 職業クエスト 2.0（J2）の ボスの 技（abilities-jq.js）
Object.assign(ABILITIES, JQ_ABILITIES);
// 料理人・アルバイト・お笑い芸人の 系統、大賢者、ロトの勇者と、攻撃技を 足した 職業（abilities-jobs3.js）
Object.assign(ABILITIES, JOB3_ABILITIES);
// ニート・サイヤ人・設備屋・ゴム人間・ユーチューバー・ゲーマーの 系統と 魔王（abilities-jobs4.js）
Object.assign(ABILITIES, JOB4_ABILITIES);
// おかん・社ちくの 系統と 天才しせつ管理者・はかい神（abilities-jobs5.js）
Object.assign(ABILITIES, JOB5_ABILITIES);
// 第26回の 20この 職業（abilities-jobs6.js）
Object.assign(ABILITIES, JOB6_ABILITIES);
// フィールドの 呪文 リレミト・トヘロス・マモノヨセ（abilities-field27.js）
Object.assign(ABILITIES, FIELD27_ABILITIES);
// 第27回の 暴れんぼう将軍（abilities-jobs7.js）
Object.assign(ABILITIES, JOB7_ABILITIES);
// 第29回の るろうに剣士の 道（abilities-jobs8.js）
Object.assign(ABILITIES, JOB8_ABILITIES);
// 第33回の 11の 職業（abilities-jobs9.js）
Object.assign(ABILITIES, JOB9_ABILITIES);
// 第40回の 2つの 伝説の 職業（abilities-jobs10.js）
Object.assign(ABILITIES, JOB10_ABILITIES);
// 第41回 B の 雪の女王・第5のせいれい（abilities-r41b.js）
Object.assign(ABILITIES, R41B_ABILITIES);
// 第41回 A の 2つの 伝説の 職業（abilities-r41a.js）
Object.assign(ABILITIES, R41A_ABILITIES);
// 第43回 B の 魔物の 系統の 奥義（abilities-ougi.js）
Object.assign(ABILITIES, OUGI_ABILITIES);
// 第43回の 配管工の 系統（abilities-r43j.js）
Object.assign(ABILITIES, R43J_ABILITIES);
// 第44回（ポケモン P1）の ポケモンの 魔物の 技（abilities-pokemon.js）
Object.assign(ABILITIES, POKEMON_ABILITIES);
// 第45回（ドラクエふう D1）の ドラクエふうの 魔物の 技（abilities-dqm.js）
Object.assign(ABILITIES, DQM_ABILITIES);
// 第139回 M1: 進化した 仲間の 自分だけの 技（monsters-evo.js）
Object.assign(ABILITIES, EVO_ABILITIES);
// 第139回 M1: 配合だけで 会える 8しゅの 自分だけの 技（monsters-breed8.js）
Object.assign(ABILITIES, BREED8_ABILITIES);
Object.assign(ABILITIES, NUSHI_ABILITIES);
// 第51回 W の 天気の 職業（abilities-weather.js）
Object.assign(ABILITIES, WEATHER_ABILITIES);
// 第51回 C3 の 幻の職業の 技（abilities-phantom-c.js）
Object.assign(ABILITIES, PHANTOM_ABILITIES_C);
// 第51回 C1 の 幻の職業の 技（abilities-phantom-a.js）
Object.assign(ABILITIES, PHANTOM_ABILITIES_A);
Object.assign(ABILITIES, PHANTOM_ABILITIES_B);
// 第66回 B班の 伝説の 職業（abilities-r66b.js）
Object.assign(ABILITIES, R66B_ABILITIES);
// 第66回 A の 伝説の 職業の 技（abilities-r66a.js）
Object.assign(ABILITIES, R66A_ABILITIES);
// 第66回 C班の 伝説の職業の 技（abilities-r66c.js）
Object.assign(ABILITIES, R66C_ABILITIES);
// 第66回 D班の 伝説の職業の 技（abilities-r66d.js）
Object.assign(ABILITIES, R66D_ABILITIES);
// 第66回 E1班（abilities-r66e1.js）
Object.assign(ABILITIES, R66E1_ABILITIES);
// 第66回 E2 の 6つの 職業（abilities-r66e2.js）
Object.assign(ABILITIES, R66E2_ABILITIES);
// 第82回 A: 犬夜叉の 系統（abilities-r82a.js）
Object.assign(ABILITIES, R82A_ABILITIES);
// 第82回 B班: YAIBA の 系統（abilities-r82b.js）
Object.assign(ABILITIES, R82B_ABILITIES);
// 第83回 B班: ぬ〜べ〜の 系統（abilities-r83b.js）
Object.assign(ABILITIES, R83B_ABILITIES);
// 第83回 A班: 封神演義の 系統（abilities-r83a.js）
Object.assign(ABILITIES, R83A_ABILITIES);
// 第84回 B班: らんま1/2 の 系統（abilities-r84b.js）
Object.assign(ABILITIES, R84B_ABILITIES);
// 第84回 A班: 幽☆遊☆白書の 系統（abilities-r84a.js）
Object.assign(ABILITIES, R84A_ABILITIES);
// 第85回 B班: 烈火の炎の 系統（abilities-r85b.js）
Object.assign(ABILITIES, R85B_ABILITIES);
// 第85回 A班: スレイヤーズの 系統（abilities-r85a.js）
Object.assign(ABILITIES, R85A_ABILITIES);
// 第86回 B班: 天下一の格闘王・混とんの大軍師（abilities-r86b.js）
Object.assign(ABILITIES, R86B_ABILITIES);
// 第86回 A班: 幻の職業 2つ（abilities-r86a.js）
Object.assign(ABILITIES, R86A_ABILITIES);
// 第98回: きずなの職業（kizuna.js の 一覧の ぜんぶ）
Object.assign(ABILITIES, KIZUNA_ABILITIES);
// 第88回: 装備を「使う」と 出る かくし技（abilities-r88.js。hidden）
import { R88_ABILITIES } from './abilities-r88.js';
Object.assign(ABILITIES, R88_ABILITIES);
// 第88回 G3班: まぼろしの回廊の ライバルの 大技と 前ぶれ（data/rivals-r88.js）
import { rivalAbilities } from './rivals-r88.js';
Object.assign(ABILITIES, rivalAbilities());
// 第110回 T班: 第3部の ボスの 技の 数を かさねる（新しい 物さし。boss-r110.js）
import { applyBossR110Abilities } from './boss-r110.js';
applyBossR110Abilities(ABILITIES);
// 第114回 A2班: 超級職の マスター技 52こ の 型・場面・数・説明を かさねる（master-r114.js）
import { applyMasterR114 } from './master-r114.js';
applyMasterR114(ABILITIES);
// 第119回 R8: ドラゴンボールの 攻撃の 技の 説明に「ためた気があると強くなる」（data/ki-r119.js。上で 書き直した 技は setOne で 入れて ある）
import { applyKiNotes } from './ki-r119.js';
applyKiNotes(ABILITIES);

// 攻撃呪文かどうか（魔法剣で使える）
export function isAttackSpell(id) {
  const a = ABILITIES[id];
  return !!(a && a.attackSpell);
}

// 剣技かどうか（魔法剣で使える）
export function isSwordSkill(id) {
  const a = ABILITIES[id];
  return !!(a && a.sword);
}

export const ELEMENT_NAMES = {
  fire: '炎', ice: '氷', water: '水', wind: '風', blast: '爆発', bolt: '雷', light: '光', dark: '闇', void: '消滅',
};
// 敵の 得手不得手を しらべる 属性（図鑑に のる じゅん）。水は 第47回（data/water.js）
export const ELEMENT_ORDER = ['fire', 'ice', 'water', 'wind', 'blast', 'bolt', 'light', 'dark'];

// 技の 種類（色分け）: dmg=ダメージ heal=回復 sup=補助
const DMG_TYPES = new Set(['phys', 'magic', 'drainHp', 'drainMp', 'mahouken', 'telegraph', 'multi', 'goldThrow', 'gamble', 'fixed', 'allMp', 'gather', 'genki', 'destroy', 'deduce']);
const HEAL_TYPES = new Set(['heal', 'revive', 'cure', 'mpHeal', 'regen']);
export const ROLE_NAMES = { dmg: 'ダメージ', heal: '回復', sup: '補助' };
export function abilityRole(a) {
  const t = a?.effect?.type;
  if (a?.role) return a.role;
  if (DMG_TYPES.has(t)) return 'dmg';
  if (HEAL_TYPES.has(t)) return 'heal';
  return 'sup';
}

// せつめいの 見出し（例:「炎属性のダメージ呪文」「回復の呪文」「補助の特技」）
export function abilityTypeText(a) {
  if (!a) return '';
  const kind = a.kind === 'spell' || a.spellLike ? '呪文' : a.kind === 'combo' ? '掛け合わせ技' : '特技';
  const el = a.effect?.element;
  return `${ELEMENT_NAMES[el] ? `${ELEMENT_NAMES[el]}属性の` : ''}${ROLE_NAMES[abilityRole(a)]}の${kind}`;
}

// れんけい（ちがう人が つづけて こうげき）で おこる 合体ボーナス
// 先の属性 → 後の属性 の組み合わせ（順番は どちらでも よい）
export const TEAM_COMBOS = [
  { a: 'fire', b: 'ice', name: '対消滅', kana: 'ついしょうめつ', mult: 0.8, element: 'void', desc: '炎と氷がぶつかり、全てを消し去る光が生まれた！' },
  { a: 'fire', b: 'wind', name: '火炎旋風', kana: 'かえんせんぷう', mult: 0.5, element: 'fire', all: true, desc: '炎が風に乗ってうずを巻いた！' },
  { a: 'ice', b: 'wind', name: 'ブリザード', kana: 'ぶりざーど', mult: 0.5, element: 'ice', all: true, desc: '氷が風に乗り、吹雪がふきあれた！' },
  { a: 'fire', b: 'blast', name: '大爆炎', kana: 'だいばくえん', mult: 0.6, element: 'blast', all: true, desc: '炎が爆発し、大きな爆炎が上がった！' },
  { a: 'phys', b: 'wind', name: '真空斬り', kana: 'しんくうぎり', mult: 0.5, element: 'wind', desc: '風がやいばを追いかけ、真空の傷を刻んだ！' },
];
hideC14a(ABILITIES, C14A_ABILITIES);
hideC14b(ABILITIES, C14B_ABILITIES);
hideC14c(ABILITIES, C14C_ABILITIES);
hideC14d(ABILITIES, C14D_ABILITIES);
hideC15a(ABILITIES, C15A_ABILITIES);
hideC15b(ABILITIES, C15B_ABILITIES);
hideFd(ABILITIES, ABILITIES_FD);
hideC15c(ABILITIES, C15C_ABILITIES);
hideC15d(ABILITIES, C15D_ABILITIES);
hideC16a(ABILITIES, C16A_ABILITIES);
hideC16b(ABILITIES, C16B_ABILITIES);
hideC16c(ABILITIES, C16C_ABILITIES);
hideC16d(ABILITIES, C16D_ABILITIES);
hideC17a(ABILITIES, C17A_ABILITIES);
hideC17b(ABILITIES, C17B_ABILITIES);
hideC17c(ABILITIES, C17C_ABILITIES);
hideC17d(ABILITIES, C17D_ABILITIES);
hideC18a(ABILITIES, C18A_ABILITIES);
hideC18b(ABILITIES, C18B_ABILITIES);
hideC18c(ABILITIES, C18C_ABILITIES);
hideC18d(ABILITIES, C18D_ABILITIES);
hideC19a(ABILITIES, C19A_ABILITIES);
hideC19a(ABILITIES, C19B_ABILITIES, PART6_C19B_OPEN);
