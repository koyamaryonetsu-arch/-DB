// 第143回: 天気の せりふ（町の 人の ひとこと・天気を 当てる 人）
//
// ・いつもの ことばの 前に、今の 天気の ひとことを 1つ 足す（いつもの ことばは そのまま。物語・クエスト・店の 話の 時は 足さない）
// ・天気は だいほんの x.sky（world/weather.js の skyCtx）。晴れ・くもりの 時は 足さない
// ・各町 2〜3人。人 … TALKERS（だいほんの id → [名前, 話し方]）
// ・天気を 当てる 人（TELLERS）: 第1部 ルミナの町・第2部 緑の王国・第3部 ホシフル村・第4部 水の都。つぎの 天気と 虹の ヒント
import { WX } from '../world/weather.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
// 話し方 → 天気 → ひとこと（人ごとに 1つ えらぶ）
const LINES = {
  kid: {
    rain: ['雨だー！\n水たまり、ぴょんって飛べるよ！', 'かさがなくても、へっちゃらさ！'],
    thunder: ['ゴロゴロ、鳴ったよ！\nおへそ、かくさなくちゃ！', 'かみなり、ちょっとだけ、こわいな…。'],
    fog: ['まっ白で、何も見えない！\nおばけみたいだね！', '霧の中で、かくれんぼしよう！'],
    wind: ['すごい風！\n葉っぱが、いっぱい飛んでるよ！', 'わあ、ぼうしが飛んじゃう！'],
    snow: ['雪だ、雪だ！\n雪だるまを作ろう！', '見て！\n雪のつぶって、星の形なんだよ！'],
    sand: ['ぺっぺっ！\n口に、砂が入っちゃった！'],
    bow: ['見て見て！\n虹が出てるよ！', '虹のはしっこに、何があるのかな？'],
  },
  old: {
    rain: ['よい雨じゃ。\n畑も、のどがかわいておったからのう。', '雨の音を聞くと、昔を思い出すわい。'],
    thunder: ['かみなり様が、おこっておるのう。', '遠くで光っておる。\n家の中が、一番じゃ。'],
    fog: ['霧の日は、足もとに気をつけるのじゃぞ。', 'こんな日は、霧の中から、だれかが出てきそうじゃ。'],
    wind: ['ひゃあ、飛ばされそうじゃ。', '風が強いのう。\nひげが、口に入るわい。'],
    snow: ['冷えるのう。\nひざに、こたえるわい。', '静かに、つもるのう…。'],
    sand: ['砂が、目に入ってかなわんのう。'],
    bow: ['おお、見事な虹じゃ。\n長生きは、するものじゃのう。', '虹が出とるぞい。\nよいことが、ありそうじゃ。'],
  },
  mom: {
    rain: ['あら、雨ね。\n洗たく物を、取りこまなくちゃ！', '雨の日は、お花が喜ぶわね。'],
    thunder: ['きゃっ、光ったわ！\n子どもたち、おうちに入ったかしら。', 'かみなりの日は、早くお帰りなさいね。'],
    fog: ['まっ白ね。\n道に迷わないように、気をつけてね。', 'しっとりして、おはだには、いいかもね。'],
    wind: ['すごい風！\n洗たく物が、飛んでいきそう。', 'かみが、くしゃくしゃになっちゃうわ。'],
    snow: ['雪よ。\n温かいスープが、飲みたいわね。', '寒いでしょう。\n風邪を引かないでね。'],
    sand: ['そうじしても、すぐに砂だらけなの。'],
    bow: ['まあ、きれいな虹！', '虹よ！\nみんなにも、教えてあげなくちゃ。'],
  },
  man: {
    rain: ['ふう、ぬれちまったぜ。\n雨やどりは、どこがいいかな。', '雨の日は、カエルたちが元気になるぞ。'],
    thunder: ['今、光ったな。\n高い木の下には、行くなよ。', 'かみなりか。\n今日は、仕事が進まねえな。'],
    fog: ['前が、よく見えねえな。\n魔物にも、気をつけろよ。', '霧が深いな…。\nなあに、そのうち晴れるさ。'],
    wind: ['いい風だ！\nむねが、すかっとするぜ。', 'おっとっと、飛ばされるかと思ったぜ。'],
    snow: ['雪かきは、いい運動になるぞ。', '雪の日は、足あとで、魔物の居場所が分かるんだ。'],
    sand: ['砂が飛ぶ日は、布で口をおおうといい。'],
    bow: ['おっ、虹だ！\n今日は、ついてるぞ。', '雨のあとの虹は、いいもんだな。'],
  },
};
// だいほん → [名前, 話し方]
export const TALKERS = {
  // ミドリナ
  v_oldman: ['おじいさん', 'old'], v_woman: ['村のおくさん', 'mom'], v_boy: ['村の男の子', 'kid'],
  t_traveler: ['旅の詩人', 'man'], t_oldman: ['物知りじいさん', 'old'], t_kid: ['町の子ども', 'kid'],
  // 風の海
  old_sailor: ['年寄りの船乗り', 'old'], port_kid: ['港の子ども', 'kid'],
  // シロガネ
  c3_v_hunter: ['かりゅうどのトウマ', 'man'], c3_snow_kid: ['ユタ', 'kid'], c3_v_mom: ['コユキのお母さん', 'mom'],
  c3_k_miner1: ['鉱夫', 'man'], c3_k_wife: ['鉱夫のおくさん', 'mom'],
  // コガネ
  c4_h_oldman: ['物知りのおじいさん', 'old'], c4_s_oldman: ['物知りのおじいさん', 'old'], c4_s_fighter: ['力自慢の戦士', 'man'],
  c4_d_oldman: ['年寄りの海賊', 'old'], c4_d_hall1: ['海賊のガブ', 'man'],
  // クモイ
  c5_h_old: ['羽の弱ったおじいさん', 'old'], c5_h_woman: ['ハネビトのおくさん', 'mom'], c5_y_man: ['星見の男', 'man'], c5_y_woman: ['里のおくさん', 'mom'],
  // 千年前
  c6_p_vil1: ['里の男の人', 'man'], c6_p_vil3: ['里のおばあさん', 'old'], c7_town1: ['市場のおじさん', 'man'], c7_town2: ['水くみのおばさん', 'mom'], c7_town3: ['王国のおじいさん', 'old'],
  c7s_town1: ['漁師のおじさん', 'man'], c7s_town3: ['村のむすめ', 'mom'], c7i_town1: ['かりゅうど', 'man'], c7i_town3: ['里のむすめ', 'mom'],
  // 第4部
  c12b_folk2: ['港の漁師', 'man'], c12b_folk4: ['水くみのむすめ', 'mom'], c12c_vfolk1: ['畑のおじさん', 'man'], c12c_vfolk4: ['村の子ども', 'kid'],
  c12c_afolk3: ['都の子ども', 'kid'], c12c_afolk4: ['都のおばあさん', 'old'], c13a_vfolk4: ['ワラビ村のおじいさん', 'old'], c13a_baker: ['パン屋のおじさん', 'man'],
  c13b_tfolk2: ['町の子ども', 'kid'], c13b_tfolk3: ['町のむすめ', 'mom'], c13c_tfolk2: ['町の子ども', 'kid'], c13c_tfolk3: ['町のむすめ', 'mom'],
  c13c_vfolk1: ['粉ひき村のおばさん', 'mom'], c13c_vfolk2: ['粉ひき村のおじいさん', 'old'],
};
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
export function weatherLine(id, sky) {
  const t = Object.prototype.hasOwnProperty.call(TALKERS, id) ? TALKERS[id] : null;
  const list = t && sky ? LINES[t[1]][sky.look] : null;
  return list ? S(t[0], list[hash(id) % list.length]) : [];
}
// いつもの ことば（say だけ）の 時だけ 前に 足す
export function wrapWeatherTalk(SCRIPTS) {
  for (const id of Object.keys(TALKERS)) {
    const base = SCRIPTS[id];
    if (!base || base.wxWrapped) continue;
    const w = (x) => {
      const steps = typeof base === 'function' ? base(x) : base;
      const line = weatherLine(id, x?.sky);
      return line.length && Array.isArray(steps) && steps.length && steps.every((q) => q?.[0] === 'say') ? [...line, ...steps] : steps;
    };
    SCRIPTS[id] = Object.assign(w, typeof base === 'function' ? base : {}, { wxWrapped: true });
  }
}

// ───────────── 天気を 当てる 人 ─────────────
export const TELLERS = { wx_teller1: 'モクモばあさん', wx_teller2: '空読みのサミラ', wx_teller3: '見習いのソラミ', wx_teller4: 'モクナばあさん' };
const VOICE = {
  wx_teller1: { hi: 'わしは、雲を見れば、天気が分かるのじゃ。', end: 'じゃ', q: 'どれどれ…。' },
  wx_teller2: { hi: '私は、王国の空読み。\n風と雲の声を、聞く者です。', end: 'です', q: '空に、聞いてみましょう…。' },
  wx_teller3: { hi: 'わたし、モクモばあさんの弟子なの。\n天気を当てる練習中！', end: 'だよ', q: 'えーっと、雲の形は…。' },
  wx_teller4: { hi: 'ルミナの町のモクモは、わしの姉でな。\nわしも、天気が読めるのじゃ。', end: 'じゃ', q: 'ふむふむ…。' },
};
const TIPS = {
  rain: '雨の日は、水と雷の技が、少し強くなる。\n火の技は、少し弱まるから、気をつけて。', thunder: '雷雨の日は、雷の色に染まった、\nめずらしい魔物が出るそう{e}。',
  fog: '霧の日は、白くかすんだ、\nめずらしい魔物が出るそう{e}。', wind: '風の強い日は、風の技が、\n少し強くなるの{e}。', snow: '雪の日は、氷の技が、\n少し強くなるの{e}。',
  sand: '砂ぼこりの日は、砂の色に染まった、\nめずらしい魔物が出るそう{e}。', clear: '晴れた昼に歩くと、\n魔物の卵が、少し早くかえるの{e}。', cloud: 'くもり空は、次の天気の、ひと休み{e}。',
  bow: '虹のふもとには、光る宝物が落ちるそう{e}。\n一人に一つずつ、拾えるよ。早く行ってごらん。',
};
const teller = (id) => (x) => {
  const who = TELLERS[id], v = VOICE[id], sky = x.sky;
  if (!sky) return S(who, v.hi, '今日の空は、よく読めないの{e}。'.replace('{e}', v.end));
  const say = (t) => t.replaceAll('{e}', v.end);
  return S(who, v.hi, `${v.q}\nあと${sky.min}分ほどで、「${WX[sky.next].name}」になりそう${v.end}。`,
    ...(sky.bow ? [say('雨が上がったら、昼なら虹が出る{e}。\n虹のふもとを、探してごらん。')] : []), say(TIPS[sky.look] || TIPS.cloud));
};
export const WX_SCRIPTS = Object.fromEntries(Object.keys(TELLERS).map((id) => [id, teller(id)]));
