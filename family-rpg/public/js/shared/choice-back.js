// 第135回 F4班: 台本の「えらぶ」で B（もどる）を おした 時に、どの 行に するか（client/ui/script.js・paper-pop.js・rivals-r88.js）
//   前は いつも 最後の 行に 決まって いたので、宿屋の「夜まで休む」が 最後の 時に B で お金を 取られて 夜に なった。
//   ・「やめる側」の 行（いいえ・やめる・もどる など。下の 表）が あれば その 行（いくつも ある 時は 最後の 物）
//   ・なければ B では 決まらない（-1。なぞなぞの 答え・何を 作って もらうか など は、自分で えらぶ）
//   ・こたえると やり直せない 問い（魔物を 仲間に するか）は、B で「いいえ」に カーソルを うごかす だけ（決めるのは A・タップ）
//   新しい 台本で「やめる側」の ことばを ふやす 時は ここに 足す（見はりの テスト: test/first-play-r135.test.js）

const BACK_WORDS = new Set([
  'いいえ', 'やめる', 'もどる', 'とめる', 'またこんど', 'また今度', 'ごめんね', 'あとで', '後で', 'あとにする',
  'やめておく', 'まだ、やめておく', 'まだ', 'まだ準備する', '準備をしてから', '考えなおす', '考え直す',
  'もう少し、起きている', 'まだ、いる', 'まだ歩く', 'このまま', // 第5部 第1章（背中の 草で ねる・下りる・夜まで休む・相棒の くら）
  'まだ遊ぶ', '広間へ', // 家族ダンジョンの 出口・練習の 終わり
  '後で行く', // 見せ場の 前に、家族から 呼ばれた 時（world/family-call.js）
  'まだすべる', // 第5部 第2章（溶岩すべり）
  'もう少し、待ってもらう', '少し、見て回る', '甲板に、いる', // 第5部 第3章（背中に 乗る・野営地・星の甲板）
  'お手本を、もう一度聞く', 'もう少し見る', // 第5部 第3章の より道（風鈴合わせ・ご先祖探し。B で 手掛かりは 出ない）
  '今は、やめておく', '帰って寝る', // 第6部 第1章 第2幕
  'ここではない', // 第4幕の より道（落ちた物を 置く 所）
  'そのまま', 'このままにする', '今はやめる', '続ける', 'つづける', '離れる',
]);
const BACK_RE = [/^そのまま.*もらう$/, /が酒場で待つ$/];
// こたえると やり直せない 問い
const CAREFUL_RE = [/を仲間にしてあげますか？$/, /のために、どうする？$/];

const labelOf = (o) => (o && typeof o === 'object' ? String(o.label ?? '') : String(o ?? ''));
export const isBackLabel = (o) => {
  const s = labelOf(o);
  return BACK_WORDS.has(s) || BACK_RE.some((re) => re.test(s));
};

// B で えらぶ 行（なければ -1）
export function backIndex(options) {
  const list = options || [];
  for (let i = list.length - 1; i >= 0; i--) {
    if (isBackLabel(list[i]) && !(list[i] && typeof list[i] === 'object' && list[i].off)) return i;
  }
  return -1;
}

// B を おした 時: { pick: 行 } … その 行に 決まる／{ move: 行 } … カーソルを うごかす だけ／{} … 何も しない
export function backAction(question, options) {
  const i = backIndex(options);
  if (i < 0) return {};
  return CAREFUL_RE.some((re) => re.test(String(question || ''))) ? { move: i } : { pick: i };
}
