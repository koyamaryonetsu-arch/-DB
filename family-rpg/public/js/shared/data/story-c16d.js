// 第5部 第2章 第4幕「燃える氷」（第158回 物語の 係）※ ネタバレ注意（docs/plan-part5-ch2.md。芯「ちがうから、となりに いる」）
//   0 根の 道（c16d_start）→ 2つの 根が いっしょに なる 所（c16d_meet）→ 1 光る 森（c16d_forest）・暗い 沢（c16d_dark。遊びは world/qv-scenes-c16d.js）→ 2 山の 心ぞう（c16d_heart）・太鼓（c16d_beat。同じ ファイル）
//   → 3 ヒエモエが 生まれる → 4 相棒が となりに 立つ（c16d_side）・戦い → 5 そろう（c16d_boss）・谷で 2つの 山に 名前（c16d_name）→ 6 光の 下・とびら（c16_act4）
// きまり: 落ちた 星が 何か・四角い 足跡の 主・相棒の 卵の わけ・何の とびらかは 書かない。ヒエモエは わるく ない（生まれて おどろいて いる だけ）。とびらの あとは だれも 話さない
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { C15A_CHIZU } from '../maps/c15a-names.js';
import { C15C_FOLK } from '../maps/c15c-names.js';
import { C16A_MAP } from '../maps/c16a-flags.js';
import { VAL_POS16A as V } from '../maps/c16a-rows.js';
import { C16D, C16D_NEED, C16D_MAP, C16D_BATTLE, C16D_TRACKS, C16D_ACT_TITLE } from '../maps/c16d-flags.js';
import { C16D_MARK, C16D_LAMPS } from '../maps/c16d-names.js';
import { ROOT_POS16D as R, FOREST_POS16D as F, SWAMP16D as W, HEART_POS16D as H, DOOR_POS16D as O, VALLEY_POS16D as VP } from '../maps/c16d-rows.js';
import { MONSTERS } from './monsters.js';
import { ITEMS } from './items.js';
import { addItem } from '../stats.js';
import { MAPS } from '../maps/index.js';
import { partyOf } from '../world/party.js';
import { C16D_OBJ, objective16d } from './c16d-objective.js';
import { D } from './story-c15c.js';
import { gift16, share16, spoils16 } from './story-c16b.js';
import { mergeBossHints } from './boss-hints.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME, NO = 'ノクト', CZ = C15A_CHIZU;
const { root: ROOT, forest: FOREST, heart: HEART, door: DOOR } = C16D_MAP, VAL = C16A_MAP.valley;
const mark = (f) => [['sync'], ['flag', f], ['sync']]; // ここまでの 文を 読み終わってから しるし（先に 付くと、読む とちゅうで 切れた 時に 場面が とぶ）。品は しるしの すぐ あとに おく（前に おくと 2回、間に 文を はさむと 0回に なる ことが ある）
const w = (ms) => ['wait', ms], sfx = (n) => ['sfx', n];
const act = (id, sprite, x, y, dir = 'down', o = {}) => ['actor', id, { sprite, x, y, dir, ...o }];
const bd = (x, y, dir = 'down', n = 4) => act('bd', `c15_buddy_${n}`, x, y, dir);
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
export const objStep16d = () => ['call', async (run) => { const c = run.owner.char; await run.runSteps([['objective', objective16d((f) => !!c.flags?.[f])]]); }];
const obj = objStep16d;
const heartBeat = () => [sfx('c15_don'), w(620), sfx('c15_doko'), w(620), sfx('c15_don'), w(700)]; // そろった 心ぞう

export const C16D_TITLE = { chapter: '第2章　燃える氷', act: `第4幕　${C16D_ACT_TITLE}` };

// ───── 0 根の 道 ─────
const startScene = () => [
  ['bgm', null], w(300), sfx('c15_far'),
  ...N('山の根は、木の根みたいに\n下へ下へと、のびていた。'),
  ...S(CZ, 'これ、石です。\n石なのに、育ってます…！'),
  ...S(NO, '足元に、気をつけろ。\n根っこに、つまずくなよ。'),
  sfx('hit'), ['shake'], ...N('ごつん。\nノクトが、頭をぶつけた。'),
  ...S(NO, '…上にも、気をつけろ。'),
  ...mark(C16D.start), obj(),
  ['bgm', C16D_TRACKS.root], ['chapter', C16D_TITLE.chapter, C16D_TITLE.act], ['bgm', 'resume'],
];
// 家族が 赤い 山と 青い 山に 分かれて 来たか（場面が 始まった 時の いる 所で）
export const bothSides = (list, x = R.join.x) => list.some((m) => m.x < x) && list.some((m) => m.x > x + 1);
const meetScene = () => [
  ['call', async (run) => { run.both16 = bothSides(run.everyone.filter((m) => m.map === ROOT)); }],
  ['bgm', null],
  ['call', async (run) => {
    await run.runSteps(run.both16 ? [
      ...N('向こうから、人影が来る。\n…両方で、びくっとした。'),
      ...S(SP, 'なーんだ！\nそっちも、ここに出たの！？'),
      ...S(NO, '別々の山から入って、\n同じ所に出たのか。'),
    ] : [
      ['look', R.join.x + (run.init.x < R.join.x ? 5 : -5), R.join.y - 6], w(600),
      ...N('もう一本、別の根が\nとなりに、下りてきた。'),
      ...S(SP, 'あっ。これ、\nとなりの山の根っこだ！'),
    ]);
  }],
  ['fade', 'out'], ['teleport', ROOT, R.stand.x, R.stand.y, 'up'], ['look', R.join.x + 0.5, R.join.y], bd(R.stand.x + 3.4, R.stand.y + 0.6, 'up'), ['fade', 'in'], w(500),
  ...N('赤い根と、青い根が\nくるりと、ねじれている。'),
  ...S(CZ, '二つの山、地面の下で、\n手をつないでたんですね。'),
  ...S(SP, '上では、あんなに\n知らん顔してるのに！'),
  ...S(NO, '言ってやるな。本人たちは、\nないしょのつもりだ。'),
  ['move', 'bd', [[R.join.x + 2.6, R.join.y + 1.4]], { speed: 2.4 }],
  ...N('{buddy}が、根に\nぺたりと顔を付けた。'),
  w(400), sfx('c15_don_far'), w(900), sfx('c15_don_far'), w(500),
  ...N('ドン…ドン。\nコ…コ。'),
  ...S(CZ, '下から、音がします。\n…二つとも、ばらばらです。'),
  ...mark(C16D.meet), ['remove', 'bd'], ['look'], ['bgm', 'resume'],
];

// ───── 1 光る 森 ─────
const mouse = (x, y, dir = 'up', o = {}) => act('mo', 'mon:c16d_mouse', x, y, dir, o);
const forestScene = () => {
  const { x, y } = F.stand;
  return [
    ['fade', 'out'], ['teleport', FOREST, x, y, 'down'], ['look', x + 0.5, y + 4], ['fade', 'in'], w(700),
    ...N('天井まで届く、きのこの森。\nどれも、ぼんやり光っている。'),
    ...S(SP, '（うわあ…。　なんか、\n小さい声になっちゃう）'),
    ...S(NO, '（…おれもだ）'),
    ['look', x + 0.5, y + 1], sfx('sparkle'),
    ...N('一歩、歩いてみた。\n足跡が、ぽうっと光った。'),
    ...S(CZ, 'わたしのも！　みんな、\n色と形が、ちがいます！', '歩くだけで、地図になります！\n夢みたいな森です！'),
    ...S(NO, 'お前の仕事が、なくなるな。'),
    ...S(CZ, '…えっ。'),
    mouse(x + 0.5, y - 6.5, 'down'), sfx('click'), ['move', 'mo', [[x + 0.5, y - 5.2]], { speed: 3 }], sfx('click'), ['move', 'mo', [[x + 0.5, y - 3.9]], { speed: 3 }], sfx('click'), ['move', 'mo', [[x + 0.5, y - 2.4]], { speed: 3 }],
    ...N('ちょん、ちょん、ちょん。\n後ろで、小さな音がした。', '光るねずみが、いた。\n足跡の上だけを、ふんで来る。', 'スピカが止まる。\nねずみも、止まる。'),
    sfx('c15_kyu'),
    ...N('スピカが、片足でとんだ。\nねずみも、片足でとんだ。'),
    ...S(NO, '…楽しそうだな、お前ら。'),
    ['move', 'mo', [[F.mouse.x, F.mouse.y]], { speed: 5 }], ['remove', 'mo'], ['look'],
    ...mark(C16D.forest), obj(),
  ];
};
const swampScene = () => [
  ['look', W.near.x + 2, W.y0 + 3], w(700), sfx('c15_splash'),
  ...N('光るこけが、ここで切れていた。\n真っ暗で、水の音だけがする。'),
  ...S(CZ, '浅い所と、深い所があります。\nでも、見えません…。'),
  ...S(SP, 'だれかが先に歩けば、\n足跡が、道になるよ！'),
  ...S(NO, 'その、先に歩くだれかは、\nだれなんだ。'),
  ...N('みんなが、ノクトを見た。\nねずみも、見た。'),
  ...S(NO, 'おれは、しんがりだ。\n一番後ろを、守る係だ。'),
  ['look'], ...mark(C16D_MARK.swamp), obj(),
];
// 沢の 中に まだ いる 人は、岸へ（道に なった 所に いる 人は そのまま）
const ashore = ['call', async (run) => {
  const key = new Set(W.cells.map(([x, y]) => `${x},${y}`));
  for (const m of run.world.sessions.values()) {
    if (!m.inWorld || m.map !== FOREST || m.busy === 'battle' || (run.world.hostOf(m) || m) !== run.owner) continue;
    if (m.y >= W.y0 && m.y < W.y1 + 1 && !key.has(`${Math.floor(m.x)},${Math.floor(m.y)}`)) { const p = m.y < (W.y0 + W.y1) / 2 ? W.near : W.far; run.world.placeSession(m, FOREST, p.x, p.y, 'down', true); }
  }
}];
// 品は しるしと いっしょに わたして、「手に入れた」は 話の おわりに 言う（話の とちゅうで 切れても なくならない・2回 もらえない）
const give16 = (...list) => [share16(list), ['call', (run) => { for (const m of run.everyone) for (const [id, n] of list) addItem(m.char, id, n); run.world.markDirty(); }]];
const told16 = (id, n) => ['call', async (run) => { run.batch.push(['sfx', 'item']); run.say(`${run.who()}は${ITEMS[id].name}を${n}個手に入れた！`); }];
const darkScene = () => [
  ...mark(C16D.dark), ...give16(['star_shard', 16]), ashore, ['look', W.far.x, W.y1 - 2], w(600), sfx('sparkle'),
  ...N('振り返ると、暗い沢に\n光る道が、一本できていた。'),
  ...S(CZ, 'だれかが歩いた所が、\n次の人の、道になるんですね。'),
  ...N('ノクトが、最後にわたってきた。\n足跡を、一つ残らずふんで。'),
  ...S(SP, 'ノクト、一番ていねい！'),
  ...S(NO, '…たまたまだ。'),
  ['look'], told16('star_shard', 16), obj(),
];

// ───── 2 山の 心ぞう ─────
const C = [H.heart.x + 0.5, H.heart.y + 1];
const heartScene = () => [
  ['bgm', null], ['fade', 'out'], ['teleport', HEART, H.stand.x, H.stand.y, 'up'], ['look', C[0], C[1] + 1], bd(H.stand.x + 4, H.stand.y + 1.6, 'up'), ['fade', 'in'], w(600), sfx('c15_don_far'),
  ...N('森の奥が、広く開けた。\n赤い石と、青い石の、大きな柱。'),
  sfx('c15_don_far'), w(1100), sfx('c15_don_far'), w(500),
  ...N('ドン……ドン。\nコ…コ、コ。'),
  ...S(CZ, '光が、打ってます。\n…山の、心臓です！'),
  ...S(NO, 'こんなに近くにいて、\nなんで、合わないんだ。'),
  ...S(SP, 'おとなりだからって、\n合うとはかぎらないよ。ねえ？'),
  ...S(NO, 'なぜ、おれを見る。'),
  ['look', H.stand.x + 0.5, H.drums[2].y + 0.5], w(400),
  ...N('周りに、平たい石があった。\n真ん中が、少しへこんでいる。'),
  ...S(CZ, 'このへこみ方、見ました！\n太鼓の村の、太鼓です！'),
  ...S(SP, 'ドコの言ってた太鼓だ！\nドン、ドコ、ドン！'),
  ...S(NO, '山が忘れたひょうしを、\n思い出させろ、という事か。'),
  ['move', 'bd', [[H.stand.x + 0.5, H.stand.y - 0.7]], { speed: 3 }],
  ...N('{buddy}が、石の前に座った。\nしっぽが、もう上がっている。'),
  ...S(NO, '…やる気だな。'),
  ...S(SP, 'ずれても、いいからね。\nせーのっ！'),
  ...mark(C16D.heart), ['remove', 'bd'], ['look'], obj(), ['bgm', 'resume'],
];

// ───── 3 ヒエモエが 生まれる・4 相棒が となりに 立つ ─────
const B = [H.heart.x + 0.5, H.heart.y + 5.4], ST = { x: H.stand.x, y: H.stand.y + 1 }, SIDE = [ST.x + 2.9, ST.y + 0.6];
const hie = (st = '', dir = 'down') => act('hi', `monf:${C16D_BATTLE.hiemoe}${st}@136`, B[0], B[1], dir);
const stage = (st) => [['fade', 'out'], ['guestHide', true], ['teleport', HEART, ST.x, ST.y, 'up'], ['look', B[0], B[1] + 3], ...(st === null ? [] : [hie(st)]), ['fade', 'in']];
const bornScene = () => [
  ['bgm', null], ...stage(null), ['look', C[0], C[1] + 2], ...heartBeat(),
  ...N('ドン、ドコ、ドン。\n赤と青が、同じ時に光った。'),
  ...S(CZ, '合いました…！\nあと、一回で…！'),
  sfx('rumble'), ...N('その時、奥の光が\n急に、強くなった。'),
  ...S(SP, 'まぶしっ！'),
  ['shake'], sfx('blast'), ...N('赤と青が、びっくりして\nどん、と、ぶつかった。'),
  w(500), hie(''), sfx('fire'), ['look', B[0], B[1] + 3],
  ...N('ぼっ。\n青い炎が、上がった。'),
  ...S(SP, 'あつ…　つ、つめたい！？'),
  ...S(CZ, '氷が、燃えてます！\n炎が、凍ってます！'),
  ...S(NO, 'どっちだ。'), ...S(CZ, 'どっちもです！'),
  w(400), ...N('炎の中で、丸い目が開いた。\nぱち。…ぱちぱち。'),
  hie('~red'), sfx('c15_stomp'), ...N('竜は、自分のしっぽを見た。\n燃えている。とびあがった。'),
  hie('~blue'), sfx('c15_stomp'), ['shake'], ...N('今度は、前足を見た。\n凍っている。もっと、とびあがった。'),
  ...S(SP, '自分に、おどろいてる…。'),
  ...S(NO, '寝ていた山が、\n夢でも見たか。'),
  hie(''), ...S(CZ, 'おどろくたびに、\n炎が、大きくなってます！'),
];
const sideScene = () => [
  sfx('wind'), ['shake'], ...N('熱い風と、冷たい風が\nいっぺんに、おし寄せた。'),
  ...S(NO, '{buddy}、下がってろ！\n…おい、どこだ。'),
  w(500), ...N('後ろには、いない。'),
  w(700), bd(SIDE[0] + 0.6, SIDE[1] + 3.6, 'up'), sfx('c15_stomp'), ['move', 'bd', [[SIDE[0] + 0.3, SIDE[1] + 1.9]], { speed: 1.6 }], w(900), sfx('c15_stomp'), ['move', 'bd', [SIDE], { speed: 1.6 }], w(500),
  bd(SIDE[0], SIDE[1], 'up', 5),
  ...N('{buddy}が、となりに立っていた。\nいつもの、後ろじゃなくて。'),
  ...S(NO, '…お前、いつの間に、\nそんな顔に、なった。'),
  ...mark(C16D.side), bd(SIDE[0], SIDE[1], 'left', 5),
  ['choice', '{buddy}が、こっちを見た。', ['いっしょに行こう！', 'となりは、任せた！'], [
    N('{buddy}は、ふんっと鼻を鳴らした。\n足は、ちょっと、ふるえている。'),
    N('{buddy}は、胸を張った。\n張りすぎて、少しよろけた。'),
  ]],
  bd(SIDE[0], SIDE[1], 'up', 5),
  ...S(CZ, '赤い時は、冷たく！\n青い時は、熱く、です！'),
  ...S(NO, 'おどかすなよ。\n…落ち着かせて、やるだけだ。'),
];
const againScene = () => [
  ['bgm', null], ...stage(''), bd(SIDE[0], SIDE[1], 'up', 5),
  ...N('竜はまだ、自分のしっぽに\nおどろいている。'),
  ...S(NO, '赤には冷たく、青には熱く。\n{buddy}、行くぞ。'),
];
const fight = () => [...showMon(C16D_BATTLE.hiemoe), ['battle', C16D_BATTLE.hiemoe], ['showMon', null], ['flag', C16D_MARK.calm], ['sync'], ...calmScene(false)];
// ───── 5 そろう ─────
const calmScene = (again) => [
  ['bgm', null], ...(again ? stage('~steam') : [hie('~steam')]), bd(SIDE[0], SIDE[1], 'up', 5),
  ...(again ? [sfx('c15_sneeze'), ...N('ぽふん。\n炎が、まるい湯気になった。')] : []), // 勝った 時は、戦いの さいごの 文が 同じ 言葉
  w(500), hie('~calm'), ...N('竜は、目をこすって\nくるんと、丸くなった。'),
  w(600), ...N('すう。…すう。'),
  ...S(SP, '寝ちゃった。'),
  ...S(NO, '夢が、寝るのか。\n…ややこしいな。'),
  w(300), sfx('c15c_tap'), ...N('{buddy}が、しっぽで床を打った。\nトン。'),
  ['look', C[0], C[1] + 2], w(500), ...heartBeat(),
  ...N('ドン、ドコ、ドン。', 'だれも、太鼓を打っていない。\n二つの心臓が、打っていた。'),
  ...S(CZ, 'まざってません。\n赤は、赤のままです。', '青は、青のままで。\n…そろってます。'),
  sfx('wind'), ...N('山が、長い長い息をはいた。\nみんなの前髪が、ふわっと浮いた。'),
  ...mark(C16D.boss), ...spoils16(['star_shard', 18], ['silver_shard', 18]), obj(), ...nameScene(),
];
// 地上（谷）で、2つの 山に 2つで 1組の 名前
const nameScene = () => {
  const { x, y } = VP.stand;
  return [
    ['bgm', null], ['fade', 'out'], ['remove', 'hi'], ['remove', 'bd'], ['look'], ['guestHide', true], ['night', 'day'], ['teleport', VAL, x + 0.5, y + 0.5, 'up'], ['hideNpc', 'c16a_doko'],
    act('far16', 'c15dx_sky', x, y, 'down', { shadow: false }), act('far16bow', 'c15dx_sky', x, y, 'down', { shadow: false }), act('dk', C15C_FOLK.doko.art, x + 7.5, y + 3.5, 'left'), ['look', x + 0.5, y - 2], ['fade', 'in'], w(500),
    ['move', 'dk', [[x + 3, y + 1.2]], { speed: 5 }],
    ...D('doko', '山が、太鼓打ってる！\nドコより、上手！', '上、見て、上！'),
    w(700),
    ...N('赤い山からは、白い湯気。\n青い山には、虹がかかっていた。'),
    ...S(SP, '赤い山が、白くなって、\n青い山が、七色になってる！'),
    ...S(NO, '「赤い方」「青い方」じゃ、\nもう、呼びにくいな。'),
    ...S(CZ, '名前を付けましょう。二つで、\n一組の名前がいいです！'),
    ['nameLand', 'mt_red', {}],
    sfx('item'), ...N('「{n:mt_red}」と「{n:mt_blue}」。\n地図に、並べて書いた。'),
    w(400), sfx('c15_sneeze'), w(500), sfx('c15_sneeze'),
    ...N('ぽふん。…ぽふん。\n山が、一つずつ返事をした。'),
    ...S(NO, '気に入った、らしいな。'),
    ...S(SP, 'あれ？　{buddy}は？'),
    ['remove', 'far16'], ['remove', 'far16bow'], bd(V.holeStand.x + 0.5, V.holeStand.y - 0.6, 'up', 5), ['look', V.hole.x + 0.5, V.hole.y + 4], w(900),
    ...N('{buddy}は、星の穴のふちにいた。\nじっと、底の光を見ている。', 'その光は、もう\nまぶしくなかった。'),
    ...mark(C16D.name),
    ['fade', 'out'], ['remove', 'dk'], ['remove', 'bd'], ['hideNpc', 'c16a_doko', false], ['look'], ['night'], ['guestHide', false], ['teleport', HEART, H.stand.x, H.stand.y, 'up'], ['fade', 'in'], obj(), ['bgm', 'resume'],
  ];
};

// 谷の 立て札: 2つの 名前を 見る・1回だけ かえる（第1章の 立て札と 同じ。world/land.js の rename）
const plateSteps = () => [['call', async (run) => {
  const names = run.world.data.names || {}, [a, b] = [names.mt_red, names.mt_blue];
  if (!a || !b) { await run.runSteps([['nameLand', 'mt_red', { skip: true }]]); return; }
  const alt = [a, b].filter((e) => e.alt).map((e) => `またの名「${e.alt.n}」`);
  await run.runSteps([...N(`左＝「${a.n}」\n右＝「${b.n}」`, `名前を付けた人：${a.by || 'だれか'}`), ...(alt.length ? N(alt.join('\n')) : []),
    ...(a.ch || b.ch ? [] : [['choice', '名前は一回だけ変えられる。', ['このまま', '変える'], [[], [['nameLand', 'mt_red', { rename: true }]]]]])]);
}]];

// ───── 6 光の 下・とびら ─────
// 始まる 前: 別の 地図に いる 家族を 呼ぶ（行く・後で 行く は その 人が えらぶ。手が はなせない 人には 知らせ だけ）
const CALL = [15, 30];
const farOnes = (run) => { const w = run.world; return [...new Set([run.owner, ...(partyOf(w, run.owner)?.members || []).map((id) => w.sessions.get(id))])].filter((m) => m?.inWorld && !m.away && !run.everyone.includes(m)); };
const invite = (run) => {
  const name = run.init.char.name;
  for (const m of farOnes(run)) {
    if (m.map === DOOR) continue;
    if (m.busy || m.flying || m.napping || !MAPS[m.map]?.c15) { run.world.send(m, { t: 'toast', text: `${name}が、とびらの前で待っている。\n手があいたら、行ってみよう` }); continue; }
    new run.constructor(run.world, m, [m], [['choice', `${name}が、とびらの前で呼んでいる。`, ['行く', '後で行く'], [[['fade', 'out'], ['teleport', DOOR, ...CALL, 'up'], ['fade', 'in']], []]]], { owner: run.owner }).start();
  }
};
const doorCall = () => {
  let wait = false;
  return [['call', async (run) => {
    if (!farOnes(run).length) return;
    await run.runSteps([['choice', 'まだ、来ていない家族がいる。とびらの前へ、呼ぶ？', ['呼んで、待つ', '先に見る'], [[['call', (r) => { wait = true; invite(r); }]], []]]]);
  }], ['if', () => wait, [...N('家族を呼んだ。\nそろったら、先へ進もう。'), ['teleport', DOOR, CALL[0], CALL[1] - 2, 'up']], doorScene()]];
};
// late … 後から 1人で 見る 人（しるし・品は もう ある）
const doorScene = (late = false) => {
  const { x, y } = O.stand, G = [O.door.x + 0.5, O.door.y + 1];
  return [
    ['bgm', null], ['fade', 'out'], ['teleport', DOOR, x, y + 3, 'up'], bd(x + 3, y + 3.4, 'up', 5), ['look', G[0], G[1] + 3], w(400), ['fade', 'in'], w(900),
    ...N('光の下に、とびらがあった。'),
    ...S(NO, '石…じゃないな。\n木でも、ない。'),
    ...S(CZ, '取っ手が、ありません。'),
    ['look', x + 0.5, y + 4], w(700),
    ...N('四角い足跡が、続いていた。\nとびらの前まで。', 'そこで、終わっている。'),
    ...S(SP, '…入って、いったんだ。'),
    ...S(CZ, '地図に、何て書けば…。'),
    ...S(NO, '「とびら」でいい。\n今は、それでいい。'),
    ['look', G[0], G[1] + 2], ['move', 'bd', [[G[0] + 1.4, y + 0.6], [G[0] + 0.5, G[1] + 1.8]], { speed: 1.6 }],
    ...N('{buddy}が、前に出た。\nとびらに、そっと鼻を付ける。'),
    w(2200),
    ...S(SP, '…だれか、いますか？'),
    w(3400), sfx('c15_knock'), w(1100),
    ...N('こつん。', '…中からだった。'),
    ...(late ? [['sync']] : [...mark(C16D.act4), ...give16(['star_shard', 20], ['land_shard', 20])]), w(700), ['chapter', C16D_TITLE.chapter, '完'], ['sync'],
    ['call', (run) => { for (const m of run.everyone) if (!m.away) m.char.flags[C16D_MARK.seen] = true; run.world.markDirty(); }],
    ['fade', 'out'], ['remove', 'bd'], ['look'], w(300), ['fade', 'in'], ...(late ? [] : [obj()]), ['bgm', 'resume'],
    ...(late ? [] : [told16('star_shard', 20), told16('land_shard', 20)]),
  ];
};

// ───── つなぎ ─────
// 太鼓が そろった あと。どこで 切れても、つぎに 広間を 歩いた 時に つづきから
const bossScene = (x) => (x.flag(C16D_MARK.calm) ? calmScene(true) : [...(x.flag(C16D.side) ? againScene() : [...mark(C16D.beat), obj(), ...bornScene(), ...sideScene()]), ...fight()]);
export function c16dScripts(open) {
  const on = (f) => (x) => (open ? f(x) : []), has = (x, ...l) => l.every((f) => x.flag(f));
  return {
    c16d_start_event: on((x) => (has(x, ...C16D_NEED) && !x.flag(C16D.start) ? startScene() : [])),
    c16d_meet_event: on((x) => (x.flag(C16D.start) && !x.flag(C16D.meet) ? meetScene() : [])),
    c16d_forest_event: on((x) => (x.flag(C16D.forest) ? [] : forestScene())),
    c16d_swamp_event: on((x) => (x.flag(C16D.forest) && !x.flag(C16D_MARK.swamp) ? swampScene() : [])),
    c16d_dark_event: on((x) => (x.flag(C16D_MARK.swamp) && !x.flag(C16D.dark) ? darkScene() : [])),
    c16d_heart_event: on((x) => (x.flag(C16D.heart) ? [] : heartScene())),
    c16d_boss_event: on((x) => (!x.flag(C16D.heart) || x.flag(C16D.boss) ? [] : bossScene(x))),
    c16d_name_event: on((x) => (x.flag(C16D.boss) && !x.flag(C16D.name) ? nameScene() : [])),
    c16d_north_event: on((x) => (x.flag(C16D.name) ? [] : [...N('奥の光が、まぶしくて、\n前が見えない。'), ['teleport', HEART, H.light.x + 3, H.light.y + 3, 'down']])),
    c16d_door_event: on((x) => (x.flag(C16D.name) && !x.flag(C16D.act4) ? doorCall() : [])),
    c16d_door_late: on((x) => (x.flag(C16D.act4) && !x.c.flags[C16D_MARK.seen] ? doorScene(true) : [])),
    c16d_x_plate: on((x) => (x.flag(C16D.name) ? plateSteps() : [])),
    c16d_x_hiemoe: on((x) => [...N('竜は、丸くなって寝ている。\n時々、しっぽが燃えて、凍る。'), ...(x.flag(C16D.boss) ? [gift16(C16D_MARK.g1, 'c16df_hiemoe', '竜が、寝たまま、しっぽをふった。\nまるい物が、ころんと転がってきた。')] : [])]),
    c16d_x_heart: on((x) => (x.flag(C16D.boss) ? [...heartBeat(), ...N('ドン、ドコ、ドン。\n…こっちの胸の音と、同じだ。')] : N('赤い光と、青い光が\n別々に、打っている。'))),
    c16d_x_drum: on((x) => (x.flag(C16D.boss) ? [sfx('c15_don'), ...N('軽く、打ってみた。\n心臓が、一回おまけをくれた。'), sfx('c15_doko'), gift16(C16D_MARK.g2, 'c16df_bachi', '太鼓のうらに、大きなばちがあった。\n山が「ドン」と鳴った。くれるらしい。')] : N('平たい石だ。\n真ん中が、少しへこんでいる。'))),
    c16d_x_door: on((x) => (x.flag(C16D.act4) ? [['flag', 'c17a_m0'], sfx('c15_knock'), w(900), ...N('こつん、と打ってみた。\n……。')] : [])),
    c16d_x_mouse: on((x) => [...N('ねずみが、足跡の上で\nせなかを丸めて寝ている。'), ...(x.flag(C16D.boss) ? [gift16(C16D_MARK.g3, 'c16df_kinoko', 'ねずみが、片目を開けた。\nきのこのぼうしを、鼻でおしてくる。')] : [])]),
    ...Object.fromEntries(C16D_LAMPS.map((f, i) => [`c16d_x_lamp${i + 1}`, on((x) => (x.flag(f) ? N('きのこの灯りが、ぽうっと\n周りを照らしている。') : [...mark(f), sfx('sparkle'), ...N('きのこに、さわってみた。\nぽうっと、灯りがついた。')]))])),
  };
}
export const CH16D_STORY_SCRIPTS = ['c16d_start_event', 'c16d_meet_event', 'c16d_forest_event', 'c16d_swamp_event', 'c16d_dark_event', 'c16d_heart_event', 'c16d_boss_event', 'c16d_name_event', 'c16d_north_event', 'c16d_door_event', ...C16D_LAMPS.map((_, i) => `c16d_x_lamp${i + 1}`)];

const at = (map, p) => ({ map, x: p.x, y: p.y }), down = [at(ROOT, R.south[2]), at(FOREST, { x: 20, y: 34 })];
export const CH16D_OBJECTIVE_TARGETS = {
  [C16D_OBJ.go]: [at('c16b_3', { x: 22, y: 13 }), at('c16c_3', { x: 23, y: 7 }), { ...at(ROOT, { x: R.redIn.x, y: R.redScene.y }), side: [0, 22] }, { ...at(ROOT, { x: R.blueIn.x, y: R.blueScene.y }), side: [23, 60] }], // 自分の 下りて きた 方
  [C16D_OBJ.start]: down, [C16D_OBJ.swamp]: [at(ROOT, R.south[2]), at(FOREST, { x: 23, y: 48 })],
  [C16D_OBJ.dark]: [at(ROOT, R.south[2]), at(FOREST, F.east[1]), at(HEART, H.stand)],
  [C16D_OBJ.heart]: [at(ROOT, R.south[2]), at(FOREST, F.east[1]), at(HEART, H.drums[2])], [C16D_OBJ.beat]: [at(ROOT, R.south[2]), at(FOREST, F.east[1]), at(HEART, H.stand)],
  [C16D_OBJ.boss]: [at(ROOT, R.south[2]), at(FOREST, F.east[1]), at(HEART, H.stand), at(VAL, VP.stand)],
  [C16D_OBJ.name]: [at(ROOT, R.south[2]), at(FOREST, F.east[1]), at(HEART, H.north[2]), at(DOOR, O.stand)],
};
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH16D_OBJECTIVE_TALK = {
  [C16D_OBJ.go]: T4('主の広間の、根の口から下りられる。', 'まっさかさまに、飛び込むぜ！', '足元に、気をつけましょうね。', 'ねっこの、すべりだい！'),
  [C16D_OBJ.start]: T4('根の道の先が、ぼんやり明るい。', 'きのこ、食べられるかな！', '小さな声で、歩きましょうか。', 'ぴかぴかの、もり！'),
  [C16D_OBJ.swamp]: T4('光った足跡の上は、浅いはずだ。', '落ちたら、おれをふんで行け！', 'だれかの後ろなら、安心ですね。', 'ちゃぷん、しちゃった！'),
  [C16D_OBJ.dark]: T4('森の東から、音が聞こえる。', 'おれの胸も、ドコドコだ！', '太鼓の村を、思い出しますね。', 'どん、どこ、どん！'),
  [C16D_OBJ.heart]: T4('光の輪が小さくなった時に、打とう。', '力いっぱい、打つぜ！', 'ずれても、だいじょうぶですよ。', 'いっしょに、とんとん！'),
  [C16D_OBJ.beat]: T4('赤い時は冷たく、青い時は熱くだ。', '{buddy}と並んで、行くぞ！', 'おどろかせないように、ですね。', 'こわくないよー！'),
  [C16D_OBJ.boss]: T4('谷にもどって、山を見てみよう。', '強そうな名前が、いいな！', '二つで一組って、すてきですね。', 'おやまの、なまえ！'),
  [C16D_OBJ.name]: T4('心臓の奥の道が、通れそうだ。', '何が出ても、おどろかないぜ！', '…なんだか、静かですね。', '{buddy}、いっしょにいこ。'),
};
export function applyCh16d(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) { Object.assign(SCRIPTS, c16dScripts(open)); for (const id of CH16D_STORY_SCRIPTS) { STORY_SCRIPTS.add(id); SCRIPTS[id].split = true; } } // split … 家族が 分かれて 同時に 進めて よい（印は リーダーの 冒険に つく）
mergeBossHints({}, { retry: { [C16D_BATTLE.hiemoe]: 'c16d_boss_event' }, who: { [C16D_BATTLE.hiemoe]: NO } });
