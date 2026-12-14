// 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1）の 品（items.js で まぜる）。ほかの データを import しない
//
// ・ごほうびの アクセサリー 6こ: ランク10 の ★5（店では 買えない。src: 'gift' … クエストの 1回だけ）。
//   強さは お仕事いらいの ★5（items-family.js の FAMILY_GIFTS）と 同じ くらい。それぞれの 職業に ちなむ
// ・クエストの 大事な物（調べて 見つける 物・見せ場で 作る 物）。おわると わたすか、そのまま 記念に のこる

const SELL = [0, 60, 150, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500];
const GIFT = { type: 'acc', rank: 10, rarity: 4, src: 'gift', price: 0 };

export const JQ_GIFTS = {
  // 戦士の 系統: 竜守りの村の 守り刀に 結んで あった お守り
  jq_war_charm: {
    ...GIFT, name: '守り刀のお守り', bonus: { hp: 60, str: 14, def: 10 }, resist: { ice: 0.7, confuse: 0.6, paralyze: 0.7 },
    desc: '竜守りの村の守り刀に、昔から結んであったお守り。だれでも装備でき、HPと力と守りが上がり、氷と混乱とマヒに強い。',
  },
  // 魔法使いの 系統: 星読みの里の 魔導書の しおり
  jq_mag_bookmark: {
    ...GIFT, name: '星読みの魔導しおり', bonus: { mag: 16, agi: 8, hp: 30 }, resist: { fire: 0.7, silence: 0.5, sleep: 0.7 },
    desc: '星読みの里の、古い魔導書にはさんであった銀のしおり。だれでも装備でき、魔力が大きく上がり、炎とマホトーンとねむりに強い。',
  },
  // 僧侶の 系統: ルミナの町の 地下の お墓で もらった ロザリオ
  jq_pri_rosary: {
    ...GIFT, name: 'やすらぎのロザリオ', bonus: { heal: 16, mag: 8, hp: 40, def: 6 }, resist: { dark: 0.6, poison: 0.5, blind: 0.6 },
    desc: 'ねむれない魂を、やさしく送ったしるしのロザリオ。だれでも装備でき、回復の力とHPが上がり、闇と毒とマヌーサに強い。',
  },
  // 武闘家の 系統: カナトコの 鉱夫たちが おくった 金の 帯
  jq_mon_belt: {
    ...GIFT, name: '岩くだきの金の帯', bonus: { str: 14, agi: 12, hp: 40 }, crit: 0.03, resist: { paralyze: 0.5, blast: 0.8 },
    desc: 'カナトコの鉱夫たちが、岩をくだいた名人におくった金の帯。だれでも装備でき、力と素早さが上がって会心が出やすく、マヒに強い。',
  },
  // 旅芸人の 系統: ハミルの キャラバンの 花形の お手玉
  jq_per_ball: {
    ...GIFT, name: '花形の金のお手玉', bonus: { agi: 14, mag: 10, hp: 40 }, resist: { sleep: 0.5, confuse: 0.5, paralyze: 0.6 },
    desc: 'キャラバンの人形劇の、花形の芸人が使っていた金のお手玉。だれでも装備でき、素早さと魔力が上がり、ねむりと混乱とマヒに強い。',
  },
  // 会社員の 系統: ドゥナの 運び屋の 社長が くれた ネクタイピン
  jq_biz_pin: {
    ...GIFT, name: 'やり手の金のネクタイピン', bonus: { def: 12, agi: 10, mag: 10, hp: 40 }, resist: { sleep: 0.5, confuse: 0.6, poison: 0.7 },
    desc: '運び屋の社長がくれた、金のネクタイピン。だれでも装備でき、守りと素早さと魔力が上がり、ねむりと混乱と毒に強い。',
  },
};
for (const it of Object.values(JQ_GIFTS)) it.sell = Math.round(SELL[it.rank] * (0.7 + 0.15 * it.rarity) / 10) * 10;

// クエストの 大事な物
const key = (name, desc) => ({ name, type: 'key', desc });
export const JQ_KEYS = {
  jq_war_tip: key('折れた剣の先', '雪の中に落ちていた、守り刀の先。とても重い、いい鉄だ。'),
  jq_war_sheath: key('守り刀のさや', '雪のほら穴にあった、守り刀のさや。竜のもようが、ほってある。'),
  jq_war_blade: key('きたえ直した守り刀', '折れた刀を、きたえ直した守り刀。青く光っている。'),
  jq_mag_page1: key('星のページ', '魔導書から飛び出したページ。小さな星の絵がかいてある。'),
  jq_mag_page2: key('月のページ', '魔導書から飛び出したページ。三日月の絵がかいてある。'),
  jq_mag_page3: key('太陽のページ', '魔導書から飛び出したページ。大きな太陽の絵がかいてある。'),
  jq_pri_letter: key('古い手紙', '教会の古い箱に入っていた手紙。「赤いスカーフのリラへ」と書いてある。'),
  jq_pri_candle: key('清めのろうそく', '神父様がくれた、白いろうそく。火をつけると、あたたかい光が広がる。'),
  jq_mon_map: key('古い坑道の地図', '昔の鉱夫がかいた、古い坑道の地図。大きな岩の場所に、しるしがある。'),
  jq_per_doll: key('人形劇の人形', '砂の道に落ちていた、人形劇の人形。糸が、切れている。'),
  jq_per_string: key('金のあやつり糸', 'ほら穴の中で見つけた、金色の糸。人形を動かす糸らしい。'),
  jq_biz_gear: key('仕分けからくりの歯車', 'いたずらゴブリンが持っていた、大きな歯車。からくりの部品だ。'),
  jq_biz_slips: key('伝票の束', '倉庫の地下に散らばっていた、荷物の伝票。届け先が書いてある。'),
};

export const JQ_ITEMS = { ...JQ_GIFTS, ...JQ_KEYS };

export const JQ_ITEM_KANA = {
  jq_war_charm: 'まもりがたなのおまもり', jq_mag_bookmark: 'ほしよみのまどうしおり', jq_pri_rosary: 'やすらぎのろざりお',
  jq_mon_belt: 'いわくだきのきんのおび', jq_per_ball: 'はながたのきんのおてだま', jq_biz_pin: 'やりてのきんのねくたいぴん',
  jq_war_tip: 'おれたけんのさき', jq_war_sheath: 'まもりがたなのさや', jq_war_blade: 'きたえなおしたまもりがたな',
  jq_mag_page1: 'ほしのぺーじ', jq_mag_page2: 'つきのぺーじ', jq_mag_page3: 'たいようのぺーじ',
  jq_pri_letter: 'ふるいてがみ', jq_pri_candle: 'きよめのろうそく', jq_mon_map: 'ふるいこうどうのちず',
  jq_per_doll: 'にんぎょうげきのにんぎょう', jq_per_string: 'きんのあやつりいと', jq_biz_gear: 'しわけからくりのはぐるま', jq_biz_slips: 'でんぴょうのたば',
};
