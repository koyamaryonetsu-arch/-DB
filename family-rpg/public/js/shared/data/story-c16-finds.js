// 第5部 第2章: 発見帳のつづき（谷 3・火の 山 3・氷の 山 3・地下 1。第158回）
//   しくみは 第1章（story-c15a-camp.js）と 同じ: 見つける → 見つけた 人が 名前を つける → チズに 見せると 3つ・6つ・10で ごほうび（1人 1回ずつ）
//   名前は 世界の names の 'e_…'（今の 入れ物の まま）。第1章の 10 とは 数を まぜない
import { S as S0, N } from './fq-common.js';
import { LAND, FIND2_KEYS } from '../land-names.js';
import { PART5_C16B_OPEN } from '../maps/c16b-flags.js';
import { PART5_C16C_OPEN } from '../maps/c16c-flags.js';
import { PART5_C16D_OPEN } from '../maps/c16d-flags.js';

const CZ = 'チズ', S = (...l) => S0(CZ, ...l);
const landOf = (run) => { const d = run.world.data; return { names: d.names || {}, buddy: d.buddy || null }; };
const withLand = (fn) => ['call', async (run) => { await run.runSteps(fn(landOf(run), run) || []); }];
// はじめて 見つけた 時／名前が ついた あと
export const FIND2_TALK = {
  flower5: ['花だ。右の半分だけ、雪をかぶっている。\n左の半分は、ひなたぼっこ中だ。', '左右で、別々のちょうちょが来ている。'],
  bug4: ['虫だ。湯気を、もぐもぐ食べている。\nおなかが、ほわんとふくらんだ。', '食べすぎて、うかび始めた。'],
  fish4: ['真っ白な池に、真っ白な魚がいる。\n目だけが、すいすい泳いでいく。', '口の周りに、白いひげができている。'],
  flower6: ['花だ。真ん中に、小さな火がついている。\nふーっ。…消えた。…また、ついた。', 'だれかの誕生日みたいだ。'],
  bug5: ['ただの石だ。\n…ただの石に、足が六本ある。', '石のふりをしている。上手だ。\n上手だから、だまっておこう。'],
  fish5: ['赤い川から、魚が飛び出した。\n「あちちち！」という顔で、また入った。', '出ると寒いらしい。入ると熱いらしい。'],
  flower7: ['花だ。花びらがシャリシャリの氷だ。\nちょっとだけ、あまいにおいがする。', '真ん中の黄色は、シロップではない。'],
  bug6: ['虫だ。自分の三倍の雪玉を\nころころ、おしている。', '雪玉が二つになった。\n上に、のせたいらしい。'],
  fish6: ['魚だ。氷のもうふを、鼻までかけて\nすぴー、と、あわを出している。', '寝返りをうった。\nもうふが、ずれた。'],
  mush1: ['きのこだ。ふんでいないのに、光った。\n…一歩、こっちへ来た気がする。', '前に見た時より、近くにいる。'],
};
const count = (land) => FIND2_KEYS.filter((k) => land.names[k]).length;
const findSteps = (k) => () => [withLand((land) => {
  const key = `e_${k}`, e = land.names[key];
  if (e) return N(`「${e.n}」だ。${e.by ? `見つけた人、${e.by}。` : ''}`, FIND2_TALK[k][1]);
  return [...N(FIND2_TALK[k][0]), ['nameLand', key], withLand((now) => (now.names[key] ? N(`発見帳のつづきに、書いた。\n${LAND[key].kind}の「${now.names[key].n}」。（${count(now)}／10）`) : []))];
})];
export const BOOK2 = { 3: 'c16_bk3', 6: 'c16_bk6', 10: 'c16_bk10' };
const GIFT = { 3: [['gold', 16000], ['item', 'qv_job_seed', 1]], 6: [['gold', 27000], ['item', 'qv_job_seed', 2]], 10: [['gold', 42000], ['item', 'qv_job_seed', 4]] };
const WORD = {
  3: ['つづきも、三つ！\nページが、あったかい色です。'],
  6: ['六つ！　半分より、多いです。\n…この紙、ちょっと、こげてますけど。'],
  10: ['つづきも、ぜんぶ！\n熱い所も寒い所も、にぎやかですね。', '次のページの紙、\n多めに、ぬっておきます！'],
};
const forMe = (flag, steps) => ['call', async (run) => {
  const me = run.init.char, parts = run.parts; if (me.flags[flag]) return;
  run.solo = true; run.parts = [run.init];
  try { await run.runSteps(steps); if (!run.aborted) me.flags[flag] = true; } finally { run.parts = parts; run.solo = false; } // とちゅうで 切れたら また もらえる
}];
export const book2Steps = () => withLand((land, run) => {
  const n = count(land), c = run.init.char, pages = [];
  const list = FIND2_KEYS.filter((k) => land.names[k]).map((k) => `${LAND[k].kind}「${land.names[k].n}」…${land.names[k].by || 'だれか'}`);
  for (let i = 0; i < list.length; i += 2) pages.push(list.slice(i, i + 2).join('\n'));
  return [
    ...(n ? N(`発見帳のつづきだ。（${n}／10）`, ...pages) : N('発見帳のつづきだ。\n…まだ真っ白だ。')),
    ...(n === 9 && !PART5_C16D_OPEN && !land.names.e_mush1 ? S('あと一つは、山の下です。\n道が見つかるまで、おあずけですね。') // 第4幕が まだの 間は 9こまで（ない 物を 探しつづけない ように）
      : n < 10 ? S(n ? '谷にも、二つの山にも、まだいます。\n…山の下にも、いるかもしれません。' : '半分の谷と、赤い山と、青い山。\n名もない物を、探してみてください！') : []),
    ...[3, 6, 10].filter((k) => n >= k && !c.flags[BOOK2[k]]).flatMap((k) => [...S(...WORD[k]), forMe(BOOK2[k], GIFT[k])]),
  ];
});
export const hasBook2 = (land, c) => (PART5_C16B_OPEN || PART5_C16C_OPEN) && (!!c?.flags?.c16_act1 || FIND2_KEYS.some((k) => land.names[k]));
export const c16FindScripts = (open = PART5_C16B_OPEN || PART5_C16C_OPEN) => (open ? Object.fromEntries(Object.keys(FIND2_TALK).map((k) => [`c16_f_${k}`, findSteps(k)])) : {});
export function applyFinds16(SCRIPTS) { Object.assign(SCRIPTS, c16FindScripts()); }
