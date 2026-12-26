// 第5部 第1章 第1幕「大きな足跡」（第150回 物語の 係）: 野営地の 人・相棒と 遊ぶ・立て札（名前を かえる）・発見帳・しらべる 物（data/story-c15a.js が まぜる）
// ※ ネタバレ注意（docs/plan-part5.md）。守る ことは story-c15a.js の はじめと 同じ
import { C15A, C15A_LINE } from '../maps/c15a-flags.js';
import { C15A_MARK, C15A_CHIZU, C15A_ORCA, C15A_BOOK, C15A_BOOK_AT, C15A_ART } from '../maps/c15a-names.js';
import { LAND, PLACE_KEYS, FIND_KEYS, landPlate } from '../land-names.js';
import { hasBook2, book2Steps } from './story-c16-finds.js'; // 第158回: 発見帳のつづき（第2章）
import { C17D } from '../maps/c17d-flags.js'; // 第3章の あと（大人の 顔つきに なった 相棒）
import { C13D_GANG_NAMES } from '../maps/c13d-names.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const CZ = C15A_CHIZU, OR = C15A_ORCA;
const MU = C13D_GANG_NAMES.boss, KO = C13D_GANG_NAMES.mate, NY = C13D_GANG_NAMES.cat;
const stage = (x) => C15A_LINE.filter((f) => x.flag(f)).length;
// 世界の 名前（サーバーの 今の 物）を 見て つづける
const landOf = (run) => ({ names: run.world.data.names || {}, buddy: run.world.data.buddy || null });
const withLand = (fn) => ['call', async (run) => { await run.runSteps(fn(landOf(run), run) || []); }];
const pick = (list) => ['call', async (run) => { await run.runSteps(list[Math.floor(run.world.rng.next() * list.length) % list.length]); }];

// 見た目の 品（data/items-c15a.js の C15A_FUN 8こ。べつべつの 場所で 1つずつ・1人 1回）
//   ヒトデ … ひっくり返った 貝 / うきわ … 足跡の 池 / バット … コジ / 波乗り板 … オルカ / 手袋 … カニの おふろ / スリッパ・ずきん・きぐるみ … 発見帳 3・6・10
const forMe = (flag, steps) => ['call', async (run) => {
  const me = run.init.char, parts = run.parts;
  if (me.flags[flag]) return;
  run.solo = true; run.parts = [run.init]; // 話しかけた 人だけ（家族は それぞれ もらえる）
  try { await run.runSteps(steps); if (!run.aborted) me.flags[flag] = true; } finally { run.parts = parts; run.solo = false; } // とちゅうで 切れたら また もらえる
}];

// ───── 相棒（むいて 調べると 遊べる）─────
const face = (mood, steps) => [['showMon', `npc:${C15A_ART.buddy}_face${mood ? `_${mood}` : ''}`], ...steps, ['showMon', null]];
const BUDDY = {
  pat: [
    [['sfx', 'c15_kyu'], ...N('頭をなでた。\n目がとろんと細くなった。')],
    [...N('あごの下をかいてやった。\n後ろ足が勝手にぱたぱたしている。')],
    [...N('おなかをなでた。\nころんと転がって、起きられなくなった。'), ...N('…起こしてやった。')],
    [['sfx', 'c15_kyu'], ...N('鼻をつついた。\nくしゅん！　…鼻水が飛んだ。')],
    [...N('せなかを、とんとん。\n{buddy}も、しっぽでとんとん。')],
  ],
  play: [
    [...N('棒を投げた。\n{buddy}は投げた手の方を見ている。'), ...N('…自分で拾いに行った。')],
    [...N('かけっこだ。よーい、どん！'), ...N('{buddy}は三歩で、ちょうちょを見つけた。\n…勝った。')],
    [...N('かくれんぼ。\n{buddy}は頭だけ隠している。')],
    [...N('まねっこ遊び。片足で立ったら、\n{buddy}も片足で…ころん。')],
    [['sfx', 'c15_kyu'], ...N('「きゅ」と言ったら、「きゅ！」\n「きゅきゅ」と言ったら、「きゅきゅ！」'), ...N('「きゅきゅきゅのきゅ」\n「……。」　考え込んでしまった。')],
  ],
  call: [
    [['sfx', 'c15_kyu'], ...N('「{buddy}」\n…「きゅ！」　いい返事だ。')],
    [...N('「{buddy}」\nしっぽだけが返事をした。')],
    [...N('「{buddy}」\nものすごい勢いで来て、止まれなくてぶつかった。')],
  ],
};
const MOOD = { pat: ['nemui', 'warau', 'warau', 'odoroku', 'warau'], play: ['', 'warau', 'warau', 'odoroku', 'roar'], call: ['warau', '', 'warau'] };
for (const k of Object.keys(BUDDY)) BUDDY[k] = BUDDY[k].map((st, i) => face(MOOD[k][i], st));
const BIG17 = { pat: [['sfx', 'c15_kyu'], ...N('のどが、ごろごろ鳴った。\n地面も、一緒に、ふるえている。')], call: [['sfx', 'c15_kyu'], ...N('「{buddy}」\nきゅ！　…世界一、いい返事だ。')] };
const buddySteps = (x) => [
  ['choice', '{buddy}と…', ['なでる', '遊ぶ', '名前を呼ぶ', 'やめる'], x?.flag?.(C17D.morning) ? [BIG17.pat, [pick(BUDDY.play)], BIG17.call, []] : [[pick(BUDDY.pat)], [pick(BUDDY.play)], [pick(BUDDY.call)], []]],
];

// ───── 立て札（名前を 見る・1回だけ かえる）─────
// 名前が まだ なら つける
const plateSteps = (key) => () => [withLand((land) => {
  const e = key === 'buddy' ? land.buddy : land.names[key];
  if (!e) return [...N(`立て札だ。\n${LAND[key].kind}の名前は、まだ、書いていない。`), ['nameLand', key, { skip: true }]];
  return [...plateSay(key, land), ...(e.ch ? [] : [renameAsk(key)])];
})];
const plateSay = (key, land) => { // 1まど 2行まで
  const [a, b, c] = landPlate(key, land).split('\n');
  return N(`${a}\n${b || ''}`.trim(), ...(c ? [c] : []));
};
const renameAsk = (key) => ['choice', '名前は一回だけ変えられる。', ['このまま', '変える'], [[], [['nameLand', key, { rename: true }]]]];
const boardSteps = () => [withLand((land) => {
  const keys = [...PLACE_KEYS, 'buddy'].filter((k) => (k === 'buddy' ? land.buddy : land.names[k]));
  const label = (k) => { const e = k === 'buddy' ? land.buddy : land.names[k]; return `${e.n}（${LAND[k].kind}）`; };
  return [
    ...N(`名前の立て札だ。\n家族が付けた名前が、${keys.length}つ、並んでいる。`),
    ['choice', 'どれを見る？', [...keys.map(label), 'やめる'], [...keys.map((k) => plateSteps(k)()), []]],
  ];
})];

// ───── 発見帳 ─────
// 見つけた 時の ひとこと（1つめ … はじめて / 2つめ … 名前が ついた あと）
const FIND_TALK = {
  flower1: ['花だ。形がラッパみたい。\n風がふくと、ぷぺーと鳴った。', '風がふいた。…ぷぺー。'],
  flower2: ['花だ。{name}の顔より大きい。\nのぞいたら、中で虫がねていた。', '虫はまだねている。'],
  flower3: ['花だ。さわると、しゃらんと鳴る。\nもう一回さわった。しゃらん。', '…しゃらん。'],
  flower4: ['貝のてっぺんに花が一つ。\n土もないのに、胸を張ってさいている。', '今日も一番高い所でさいている。'],
  bug1: ['虫だ。丸くて平たくて、\n…せんべいにそっくりだ。', '{buddy}が食べようとした。\nせんべいはにげた。'],
  bug2: ['虫だ。羽が四枚とも色がちがう。\n{buddy}の鼻に止まった。', '{buddy}が寄り目になっている。'],
  bug3: ['小さな光がたき火に寄ってきた。\n火の粉かと思ったら、虫だ。', '光が一つ、二つ。\nたき火とおしゃべりしている。'],
  fish1: ['しま模様の魚だ。目が合ったら、\nびっくりして、しまが横向きになった。', 'しまは、もうたてにもどっている。'],
  fish2: ['魚だ。…足がある。\n岸まで来て、ぺたぺた歩いて帰った。', 'ぺたぺた。今日も散歩中らしい。'],
  fish3: ['透き通った魚だ。\n骨とお昼ごはんが見えている。', '今日のお昼はエビだったらしい。'],
};
const kindOf = (k) => LAND[`d_${k}`].kind;
const findSteps = (k) => () => [withLand((land) => {
  const key = `d_${k}`, e = land.names[key];
  if (e) return N(`「${e.n}」だ。${e.by ? `見つけた人、${e.by}。` : ''}\n${FIND_TALK[k][1].split('\n')[0]}`, ...(FIND_TALK[k][1].includes('\n') ? [FIND_TALK[k][1].split('\n')[1]] : []));
  return [
    ...N(FIND_TALK[k][0]),
    ['nameLand', key],
    withLand((now) => N(`発見帳に、書いた。\n${kindOf(k)}の「${now.names[key]?.n || ''}」。（${FIND_KEYS.filter((q) => now.names[q]).length}／10）`)),
  ];
})];
const bookCount = (land) => FIND_KEYS.filter((q) => land.names[q]).length;
const BOOK_GIFT = {
  3: [['gold', 15000], ['item', 'c15af_foot', 1]],
  6: [['gold', 25000], ['item', 'c15af_hood', 1]],
  10: [['gold', 40000], ['item', 'c15af_kigu', 1], ['item', 'qv_job_seed', 3]],
};
const BOOK_WORD = {
  3: ['三つ！　見て、ページが\nにぎやかになりました！'],
  6: ['六つ！　もう半分より多いです。\n…ページのすみに落書きした人、だれですか？'],
  10: ['十こ、全部！　…白紙だったのに。\nもう、真っ白な所がないです。', '表紙に名前を書いてもいいですか？\n「みんなの発見帳」。'],
};
const bookSteps = () => withLand((land, run) => {
  const n = bookCount(land), c = run.init.char;
  const due = C15A_BOOK_AT.filter((k) => n >= k && !c.flags[C15A_BOOK[k]]);
  const list = FIND_KEYS.map((k) => land.names[k] && `${LAND[k].kind}「${land.names[k].n}」…${land.names[k].by || 'だれか'}`).filter(Boolean);
  const pages = [];
  for (let i = 0; i < list.length; i += 2) pages.push(list.slice(i, i + 2).join('\n'));
  return [
    ...(n ? N(`発見帳だ。（${n}／10）`, ...pages) : N('発見帳だ。\n…まだ真っ白だ。')),
    ...(n < 10 ? S(CZ, n ? '花も虫も魚も、まだいます。\n見つけた人が名前を付けてくださいね。' : '名もない花や虫や魚。\n見つけたら、名前を付けてください！', ...(n >= 6 ? ['夜だけ、たき火に来る虫もいるみたい。\nあと、一番高い所にも花が。'] : [])) : []),
    ...due.flatMap((k) => [...S(CZ, ...BOOK_WORD[k]), forMe(C15A_BOOK[k], BOOK_GIFT[k])]),
  ];
});

// ───── 野営地の 人 ─────
const chizuTalk = (x) => {
  if (!x.flag(C15A.hatch)) return S(CZ, x.flag(C15A.camp) ? '「{n:camp}」。\n…五回、書き直しました。字が、おどるんです。' : '地図の、一行目。「{n:beach}」。\nえへへ。…えへへ。');
  const talk = x.flag(C15A.act1) ? ['太鼓の聞こえた所に丸を付けました。\n丸だらけです！', '…あの人たちの言葉で、ここは\n何ていう名前なんでしょう。']
    : x.flag(C15A.grass) ? ['首長さんの地図、たてに三枚\nつなぎました。顔が入りきらなくて。'] : ['わたし、地図は得意ですけど、\n道はよくまちがえます。', '描いてると、\nどこにいるか忘れちゃうんです。'];
  return [['choice', 'チズは地図を描いている。', ['発見帳を見る', '話をする', 'やめる'], [[bookSteps(), withLand((land, run) => (hasBook2(land, run.init.char) ? [book2Steps()] : []))], S(CZ, ...talk), []]]];
};
const chizuGrass = () => S(CZ, 'あっ、いた！\nさっきから同じ草を三回見てます。', '…{buddy}ちゃんの後ろを、\nついて行っても、いいですか？');
const orcaTalk = (x) => [...orcaSay(x), ...(x.flag(C15A.grass) ? [forMe('c15a_gf_board', [...S(OR, 'そうだ。沖にうかんでた板だ。\n立てば盾、乗れば波乗り。…おれは、三回落ちた。'), ['item', 'c15af_board', 1]])] : [])];
const orcaSay = (x) => {
  if (!x.flag(C15A.camp)) return S(OR, 'まきは砂はまに落ちてる流木がいい。\n水は南の川だ。', 'テントはここだ。\nつなは、せーので引けよ。');
  if (!x.flag(C15A.hatch)) return S(OR, '火のそばで待ってろ。\n卵ってのはな、夜にかえるんだ。', '…なぜ知ってるかって？\n勘だ。');
  if (!x.flag(C15A.grass)) return S(OR, '丘の向こうへ行くんだろ。\n…おい、{buddy}。はぐれるなよ。', '（オルカじいさんのポケットから、\n干し魚がはみ出している）');
  if (!x.flag(C15A.mid)) return S(OR, 'あの貝から、煙だと？\n…先客か。手土産に、干し魚を持ってけ。', '（{buddy}が、もう食べていた）');
  if (!x.flag(C15A.act1)) return S(OR, 'カニの兄弟が来たぞ。\n二ひき並んで、「先にどうぞ」だとよ。');
  return S(OR, '聞いたぞ、太鼓。\n…じじいになってから、こんな日が来るとはな。', 'ほれ、大きな葉っぱで屋根をふいた。\n雨でもぬれねえぞ。');
};
const musaTalk = (x) => [
  ...S(MU, x.flag(C15A.act1) ? '太鼓の人たち、お客さんかしら。\n…葉っぱで買い物できるのかしら。' : '勘ちがいしないでよね！\n心配で来たんじゃ、ないんだから！', ...(x.flag(C15A.act1) ? [] : ['お店を出しに来たの！\n世界で一番、東の店よ！'])),
  ['shop', 'c15a_stall'],
];
const kojiTalk = (x) => [...S(KO, x.flag(C15A.act1) ? 'スープの皿が昨日から、\n一枚ずつ増えてるんだ。…葉っぱの皿が。' : '船の荷物にかくれて来たんだぜ。\nじいさんには出航前にばれてたけど。', x.flag(C15A.act1) ? '洗って、返してある。\nだれだろうな。いいやつだ。' : '「三人分、弁当が増えてるな」だってさ。'), forMe('c15a_gf_bone', [...S(KO, 'これ、やるよ。\n骨…に見えるだろ？　流木をけずったんだ。', '{buddy}が二回、埋めようとした。'), ['item', 'c15af_bone', 1]])];
const nyanjiTalk = (x) => S(NY, x.night ? 'この星の並び、知らないニャ。\n…魚の形に見えるニャ。' : '{buddy}がしっぽにかみつくニャ。\nこれはおもちゃじゃないニャ。', ...(x.night ? [] : ['…一回だけなら、いいニャ。']));

// ───── しらべる 物 ─────
const T1 = (...l) => () => N(...l);
export const campObjects = {
  fire: (x) => [
    ...N(x.night ? 'たき火だ。\n火の粉が星に混ざっていく。' : 'たき火だ。\nなべからいいにおいがする。'),
    ['choice', '休んでいく？', ['朝まで休む', '夜まで休む', 'やめておく'], [[['inn', 0, null, 'morning'], ...morning(x)], [['inn', 0, null, 'night']], []]],
  ],
};
const morning = (x) => N(stage(x) >= 8 ? '目が覚めたら、まくら元に木の実が一つ。\n葉っぱできれいに包んである。' : '目が覚めたら、{buddy}が\nふとんを全部取っていた。');
const poolSteps = () => [
  forMe('c15a_gf_float', [...N('足跡の池にしましまの輪がういている。\n…だれも「わたしのだ」と言わない。'), ['item', 'c15af_float', 1]]),
  pick([
    N('足跡の池だ。水は温かい。\n小さな魚が足の指をつついた。'),
    N('仰向けにういてみた。\n足跡の中から空が見える。'),
    N('親指の所が一番深い。\n…力持ちらしい。'),
    N('{buddy}が水面の自分に、\n「きゅ？」とあいさつした。'),
  ]),
];
const THINGS = {
  bigshell: T1('大きな巻き貝だ。耳を当てると、\n…「ただいま」と聞こえた気がした。'),
  shell2: () => [...N('ひっくり返った大きな貝だ。\n雨水がたまって、鳥のおふろになっている。'), forMe('c15a_gf_star', [...N('水の底に、ヒトデが一つ。\n…動かない。髪飾りだった。'), ['item', 'c15af_star', 1]])],
  bud: T1('大きな花のつぼみだ。\n中でだれかが寝息を立てている。'),
  drift: T1('大きな流木だ。すりへって、すべすべ。\n…どこから流れてきたんだろう。'),
  bone: T1('大きな骨だ。とても古い。\n花が周りを囲んでさいている。'),
  log: T1('丸太のいすだ。\n一人分ずつ、おしりの形にへこんできた。'),
  crates: T1('荷物の箱だ。「割れ物」と書いてある。\n中身は干し魚だった。'),
  bath: () => [...N('大きな貝のおふろだ。\nカニの兄弟がお湯の番をしている。', '「先にどうぞ」「いや、先にどうぞ」\n…湯が冷めそうだ。'), forMe('c15a_gf_claw', [...N('「客だ！　記念にこれを」「おれが渡す！」\n手袋が右と左から、一つずつ来た。'), ['item', 'c15af_claw', 1]])],
  line: (x) => N(x.flag(C15A.mid) ? '洗った服がほしてある。\nその横に、小さな葉っぱの服が一枚。' : '洗った服がほしてある。\n一枚だけ、よだれのあとがある。'),
  pearl: T1('真珠がぼうっと光っている。\n手をかざすと、指がすけて見えた。'),
};
export const THINGS_15A = Object.keys(THINGS);
const campDrum = () => [
  ...N('太鼓だ。\nヤドロックが貸してくれた。'),
  ['choice', 'たたいてみる？', ['たたく', 'やめる'], [[['sfx', 'c15_dondoko'], ...N('ドン、ドコ、ドン。'), ['wait', 1500], ['sfx', 'c15_dondoko_far'], ...N('…ドン、ドコ、ドン。\n遠くから返事が来た。')], []]],
];

export function campScripts() {
  return {
    c15a_buddy: buddySteps,
    c15a_board: boardSteps,
    c15a_plate_river: plateSteps('river'),
    c15a_plate_hill: plateSteps('hill'),
    ...Object.fromEntries(Object.keys(FIND_TALK).map((k) => [`c15a_f_${k}`, findSteps(k)])),
    c15a_chizu: chizuTalk,
    c15a_chizu_g: chizuGrass,
    c15a_orca: orcaTalk,
    c15a_musa: musaTalk,
    c15a_koji: kojiTalk,
    c15a_nyanji: nyanjiTalk,
    c15a_pool: poolSteps,
    c15a_campdrum: campDrum,
    ...Object.fromEntries(Object.entries(THINGS).map(([k, f]) => [`c15a_x_${k}`, f])),
  };
}
export { C15A_ART, C15A_MARK };
