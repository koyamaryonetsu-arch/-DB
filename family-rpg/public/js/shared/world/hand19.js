// 第6部 第2章 第2幕: 手の 当て読み・匂いの 一行（サーバー。物語の 係）※ ネタバレ注意（docs/part6-c19b.md の 10・serifu-c19b.txt の 5-1 と 寄り道1）
//   ・台本の 文には 印を 入れて おく … 手 '{t1}'〜'{t8}'・匂い '{nioi}'。送る 時に、その 人の 字に する（world/scripts.js の flush・sendLast から）。だから 人ごとに ちがう 字が 出る
//   ・当て読みは 人ごとの c.te19（八けた。けたが 手の 形・数字が 言葉。0 … まだ）。まちがいでも 何も 言わない
import { JOBS } from '../data/jobs.js';
import { C19B_MARK } from '../maps/c19b-names.js';
import { WQ14 } from '../maps/work-quests14.js';
import { WQ15 } from '../maps/work-quests15.js';

export const WORDS19 = ['水', '石', '布', '塩', '音', '歌', '家', 'きのう']; // 手の 形 1〜8 の 本当の 意味も、この 順
export const NONE19 = ['〔一〕', '〔二〕', '〔三〕', '〔四〕', '〔五〕', '〔六〕', '〔七〕', '〔八〕'], TE0 = '00000000';
export const cleanTe19 = (v) => (typeof v === 'string' && /^[0-8]{8}$/.test(v) ? v : null);
export function repairTe19(c) { if (c?.te19 === undefined) return; if (c.species || !cleanTe19(c.te19)) delete c.te19; } // セーブを 読む 時（world/save.js）
export const handWord = (te, n) => { const k = +(cleanTe19(te) || TE0)[n - 1]; return k ? `《${WORDS19[k - 1]}》` : NONE19[n - 1]; };
// 画面から { t: 'c19', k: 'te', v: 八けた }。手を 見せて もらった 後だけ
export function teMsg19(world, s, msg) { const v = cleanTe19(msg?.v); if (!v || !s.char || !teOpen19(world, s)) return; s.char.te19 = v; world.markDirty(); world.sendSelf(s); }
export const teOpen19 = (world, s) => cleanTe19(s.char.te19) !== null || !!world.hasFlagFn(s)(C19B_MARK.o2);
// 台本の ['te19']（覚え書きを 開く）の 前に: 持って いない 人に、まだの 紙を
export function giveTe19(world, l) { for (const m of l) if (m.char && !cleanTe19(m.char.te19)) { m.char.te19 = TE0; world.markDirty(); world.sendSelf(m); } }

// ───── 匂い ─────
export const NIOI19 = [
  'こげた、しょうゆ。\nだれかが、火を見ていない。', '焼いた魚の、はしの所。\nだれかが、先に食べた。', 'なべの底の、豆。\nふたを、ずらした匂い。', 'おかゆ。塩を、\n入れる前の匂い。', '二つ目の、小さな皿。\n湯気が、低い。', '揚げ物。油が、\nまだ、しゃべっている。',
  '手を洗う前の、手。\n鉄と、いもの皮。', '自分の、なべの匂い。\n……自分は、ここにいるのに。', '川魚。わたを、\n取り忘れている。', '切ったばかりの、大根の葉。', '知らない家の、知っている汁。', 'ご飯が、たけた。\nだれかが、ふたを取った。',
];
const set = (t) => new Set(t.split(' ')), KIND = [ // 仕事の 分け方。ここに 無い 仕事は、呪文の 系統 → 三・体の 系統 → 一・ほか → 十二
  [2, set('monk holyfist god_hand ninja konoha hokage sun_hokage hachiryu_hokage ballplayer major_leaguer nitoryu hall_of_fame ranma hiryu_master musabetsu_student otenki_shihan kaito kaito_kid gekka spy assassin saiyan super_saiyan ss2 ss3 rubber nika')],
  [4, set('priest high_priest sailor_moon neo_queen fifth_spirit rosetta')], [5, set('tamer monster_master summoner poke_master nube jigoku_sensei yokai_bridge')],
  [6, set('performer superstar star_diva idol fruit_idol storm_idol smap new_kawaii comedian m1_champion oogosho jester magician')],
  [7, set('cook patissier star_chef five_star_chef setsubiya ryonetsu facility_genius facility_ai kuuchou_master alchemist state_alchemist fullmetal railman train_driver keikyu_driver keikyu_president okan saikyo_okan cosmic_okan')],
];
export function nioiKind(c) { // 1〜12（家族で 重なる 前）
  if (c.dish) return 8; if (c.flags?.[WQ14.kfieldDone] || c.flags?.[WQ15.wfieldDone]) return 10; const k = KIND.find(([, l]) => l.has(c.job)); return k ? k[0] : { magic: 3, phys: 1 }[JOBS[c.job]?.family] || 12;
}
// 場面に いる 人の 分（同じ 文に なった 2人目 → 九・3人目 → 十一・その先 → 十二）。1度 決めたら その 場面の 間は 変わらない（後から 来た 人は 続きから）
function nioiOf(run, m) {
  const t = (run.nioi19 ||= new Map()); for (const p of [...run.everyone, m]) if (p.char && !t.has(p.char.id)) { const k = nioiKind(p.char), n = [...t.values()].filter((e) => e.k === k).length; t.set(p.char.id, { k, no: [k, 9, 11][n] || 12 }); }
  return NIOI19[(t.get(m.char?.id)?.no || 12) - 1];
}

const HAS = /\{(t[1-8]|nioi)\}/, ALL = /\{t([1-8])\}/g;
const lines = (st) => (st[0] === 'say' ? [st[2]] : st[0] === 'choice' ? [st[1], ...(st[2] || [])] : []);
export const hasHand19 = (steps) => steps.some((st) => lines(st).some((q) => typeof q === 'string' && HAS.test(q)));
// その 人に 送る 段。文に 手が 出る 時は、手の 形の 番号も つける（画面が 絵を ならべる）: ['say', 名前, 文, { te: [1, 4] }]
//   ['each19', 段, 段] … その 人の 画面だけの 段（3-2 の「いっしょに聞く」を 選んだ 人 run.in19 は 前・ほかの 人と 後から 来た 人は 後ろ。data/story-c19b-kit.js の eachChoice）
export function fillHand19(run, m, steps0) {
  const steps = steps0.some((st) => st[0] === 'each19') ? steps0.flatMap((st) => (st[0] === 'each19' ? st[run.in19?.has(m.id) ? 1 : 2] : [st])) : steps0;
  if (!hasHand19(steps)) return steps; const te = m.char?.te19, put = (q) => (typeof q === 'string' ? q.replace(ALL, (_, n) => handWord(te, +n)).replaceAll('{nioi}', () => nioiOf(run, m)) : q);
  return steps.map((st) => { const l = lines(st); if (!l.some((q) => typeof q === 'string' && HAS.test(q))) return st; if (st[0] === 'choice') return ['choice', put(st[1]), st[2]?.map((q) => { const n = /^\{t([1-8])\}$/.exec(q); return n ? { label: put(q), te: +n[1] } : put(q); }), ...st.slice(3)]; /* 手だけの 行には 絵も */ const n = [...new Set([...String(st[2]).matchAll(ALL)].map((q) => +q[1]))]; return ['say', st[1], put(st[2]), ...(n.length ? [{ te: n }] : [])]; });
}
