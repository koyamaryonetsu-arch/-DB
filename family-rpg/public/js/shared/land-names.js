// 第150回: 名前をつける（第5部「名もない大地」。新しい しくみは これ 1つ）の 名前の 形と 文。サーバーは world/land.js、画面は client/ui/name-land.js
//   ・家族 みんなで 1つの 世界に のこる: world.data.names = { beach: { n, by, t, ch, alt } … }・world.data.buddy = { 同じ 形 }
//       n 名前 / by つけた 人 / t つけた 時こく / ch 1 … もう かえた（かえるのは 1つに つき 1回だけ）/ alt … またの名 { n, by }
//   ・文の 中の しるし: '{n:beach}' … 名前（まだなら before の よび方）・'{by:beach}' … つけた 人・'{buddy}' … 相棒の 名前
//       目標の 文は しるしの まま セーブに のこし、出す 時に fillLand で 入れる（あとから 名前が かわっても 合う）
//   ・合わせる 時（引っこし・スマホと 家族サーバー）: かえた 方 → 先に つけた 方 → 字の じゅん。まけた 名前は「またの名」に のこる（消えない）
//   ・新しい 場所は 下の LAND に 1行（つぎの 幕は 自分の ファイルから 足して よい。LAND に 足して、PLACE_KEYS に push）
// ほかの ファイルを 読まない（maps・data・world・client の どこからでも 読める）

export const NAME_MAX = 8; // 人の 名前と 同じ

// 名前を つける 所。kind … 何の 名前か / before … つける 前の よび方 / ideas … 案（はじめの 1つは、何も 書かなかった 時の 名前）
export const LAND = {
  beach: { kind: '海岸', before: '名もない海岸', ideas: ['始まりの海岸', '大足の海岸', '白い貝の浜', 'ざぶざぶの浜', '足跡の浜', 'でっかい海岸', 'はだしの海岸', 'おはよう海岸', '一番乗りの浜'] },
  camp: { kind: '野営地', before: '名もない野営地', ideas: ['始まりの野営地', 'たき火の家', 'ぽかぽか村', 'みんなの野営地', '葉っぱの屋根', 'ただいまの丘', 'おかえり村', 'はらぺこ村', '一休み村'] },
  river: { kind: '川', before: '名もない川', ideas: ['さらさら川', 'きらきら川', 'のどごし川', 'くねくね川', 'ひんやり川', 'おさかな川', 'ひとまたぎ川', 'うたう川'] },
  hill: { kind: '丘', before: '名もない丘', ideas: ['見晴らしの丘', '風の丘', 'おべんとうの丘', 'ごろごろ丘', 'やっほーの丘', '背のびの丘', '雲の下の丘', 'ひるねの丘'] },
  cave: { kind: '洞窟', before: '大きな巻き貝', ideas: ['貝殻の洞窟', 'ぐるぐる洞窟', '波の音の塔', 'まきまき洞窟', '貝の階段', 'こだまの貝', 'うずまきの家', 'かくれんぼ貝'] },
  buddy: { kind: '相棒', before: 'この子', ideas: ['ノッシ', 'ポコ', 'ツンツン', 'トコ', 'ドンタ', 'まる', 'コロン', 'モグ', 'ピコ', 'ゴロ', 'きなこ', 'ニコ'] },
  // 発見帳（花・虫・魚。見つけた 人が つける）
  d_flower1: { kind: '花', before: '名もない花', ideas: ['ぷぺー草', 'ラッパ花', '風の笛花', '朝のあいず'] },
  d_flower2: { kind: '花', before: '名もない花', ideas: ['大顔の花', 'ひるね花', '虫のベッド', 'でっかい花'] },
  d_flower3: { kind: '花', before: '名もない花', ideas: ['しゃらん花', '鈴の花', 'さわって花', '銀の音'] },
  d_flower4: { kind: '花', before: '名もない花', ideas: ['てっぺん花', '一番星の花', 'えっへん花', '見張りの花'] },
  d_bug1: { kind: '虫', before: '名もない虫', ideas: ['せんべい虫', 'まるひら虫', 'パリパリ', 'おやつ虫'] },
  d_bug2: { kind: '虫', before: '名もない虫', ideas: ['四色羽', '鼻とまり', 'いろがみ虫', 'にじ虫'] },
  d_bug3: { kind: '虫', before: '名もない虫', ideas: ['火の粉虫', 'おしゃべり虫', '夜の灯り', 'ぽわん虫'] },
  d_fish1: { kind: '魚', before: '名もない魚', ideas: ['しましま魚', 'びっくり魚', 'たてよこ魚', 'パジャマ魚'] },
  d_fish2: { kind: '魚', before: '名もない魚', ideas: ['ぺたぺた魚', '散歩魚', '足つき魚', 'とことこ魚'] },
  d_fish3: { kind: '魚', before: '名もない魚', ideas: ['すけすけ魚', 'ガラス魚', 'おひる魚', '骨見え魚'] },
  // 発見帳のつづき（第2章。谷 3・火の 山 3・氷の 山 3・地下 1。かぎは 'e_'。ごほうびの 数は 第1章の 10 と べつ … data/story-c16-finds.js）
  e_flower5: { kind: '花', before: '名もない花', ideas: ['半分花', 'なかよし花', '右左の花', 'あつさむ花'] },
  e_bug4: { kind: '虫', before: '名もない虫', ideas: ['湯気食い虫', 'ほわほわ虫', 'のぼせ虫', '湯上がり虫'] },
  e_fish4: { kind: '魚', before: '名もない魚', ideas: ['牛乳ひげ魚', 'まっしろ魚', 'ごくごく魚', 'おふろ魚'] },
  e_flower6: { kind: '花', before: '名もない花', ideas: ['マッチ花', 'ぽっ花', '消しちゃう花', '誕生日の花'] },
  e_bug5: { kind: '虫', before: '名もない虫', ideas: ['石まね虫', 'ばれてる虫', 'ごろん虫', 'あし石'] },
  e_fish5: { kind: '魚', before: '名もない魚', ideas: ['あちち魚', '溶岩魚', 'ほかほか魚', '赤いジャンプ'] },
  e_flower7: { kind: '花', before: '名もない花', ideas: ['かき氷花', 'しゃりしゃり花', '氷の花', 'ひんやり花'] },
  e_bug6: { kind: '虫', before: '名もない虫', ideas: ['雪玉虫', 'ころころ虫', '力持ち虫', '雪だるま虫'] },
  e_fish6: { kind: '魚', before: '名もない魚', ideas: ['いびき魚', 'もうふ魚', 'ねぼう魚', 'すやすや魚'] },
  e_mush1: { kind: 'きのこ', before: '名もないきのこ', ideas: ['足跡きのこ', '歩くきのこ', 'ともだちきのこ', '光るぼうし'] },
};
export const PLACE_KEYS = ['beach', 'camp', 'river', 'hill', 'cave']; // 場所（地図・ルーラ・立て札）
export const FIND_KEYS = Object.keys(LAND).filter((k) => k.startsWith('d_')); // 発見帳（10）
export const FIND2_KEYS = Object.keys(LAND).filter((k) => k.startsWith('e_')); // 発見帳のつづき（10）

// 字の 決まりは 人の 名前と 同じ（しるし・すき間は ぬく）
export function cleanLandName(text) {
  const t = String(text ?? '').normalize('NFC').replace(/[<>&"'\s{}「」\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u2064\ufeff]/g, '');
  return [...t].slice(0, NAME_MAX).join('');
}

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
function cleanEntry(e) {
  if (!isObj(e)) return null;
  const n = cleanLandName(e.n);
  if (!n) return null;
  const alt = isObj(e.alt) && cleanLandName(e.alt.n) ? { n: cleanLandName(e.alt.n), by: cleanLandName(e.alt.by) } : null;
  return { n, by: cleanLandName(e.by), t: Number.isFinite(e.t) ? e.t : 0, ch: e.ch ? 1 : 0, ...(alt && alt.n !== n ? { alt } : {}) };
}
// 第156回: 下の LAND に ない かぎも、形が 正しければ すてない（後の 章で つけた 名前が、前の 版で 1度 開いても 消えない ように）。
//   画面・一覧・ルーラ・数に 出すのは、今まで どおり LAND に ある かぎだけ。全部で NAMES_CAP まで（こわれた データで ふくらまない ように。知っている 名前が 先）
export const NAMES_CAP = 120;
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const okKey = (k) => /^[a-z0-9_]{1,24}$/.test(k) && !(k in {}) && k !== 'buddy'; // k in {} … __proto__・constructor など
const knownKeys = () => Object.keys(LAND).filter((k) => k !== 'buddy');
const otherKeys = (names) => (isObj(names) ? Object.keys(names).filter((k) => okKey(k) && !has(LAND, k)).sort() : []);
// 読んだ セーブ・とどいた データを 正しい 形に。何も なければ null
export function cleanLand(raw) {
  const names = {}, src = isObj(raw?.names) ? raw.names : {};
  let n = 0;
  for (const k of [...knownKeys(), ...otherKeys(src)]) {
    if (n >= NAMES_CAP && !has(LAND, k)) break;
    const e = has(src, k) ? cleanEntry(src[k]) : null;
    if (e) { names[k] = e; n++; }
  }
  const buddy = cleanEntry(raw?.buddy);
  return n || buddy ? { names, buddy } : null;
}

// 2つの 名前を 合わせる（どちらの 順で 合わせても 同じに なる）: かえた 方 → 先に つけた 方 → 字の じゅん
function mergeEntry(a, b) {
  if (!a || !b) return a || b || null;
  const d = (b.ch - a.ch) || (a.t - b.t) || (a.n < b.n ? -1 : a.n > b.n ? 1 : 0);
  const [win, lose] = d <= 0 ? [a, b] : [b, a];
  const { alt, ...e } = win;
  const both = [alt, lose.alt].filter(Boolean).sort((p, q) => (p.n < q.n ? -1 : p.n > q.n ? 1 : 0)); // 同じ 名前で またの名が 2つ ある 時も、どちらから 合わせても 同じに
  const other = lose.n !== win.n ? { n: lose.n, by: lose.by } : both[0];
  return other ? { ...e, alt: other } : e;
}
// 知らない かぎも 同じ 決まりで 合わせる。NAMES_CAP を こえる 時は、知っている 名前 → a（自分の 所）に ある 名前 → とどいた 名前 の じゅんに 残す
export function mergeLand(a, b) {
  const A = isObj(a?.names) ? a.names : {}, B = isObj(b?.names) ? b.names : {}, names = {}, at = (o, k) => (has(o, k) ? o[k] : null);
  for (const k of knownKeys()) {
    const e = mergeEntry(at(A, k), at(B, k));
    if (e) names[k] = e;
  }
  const mine = otherKeys(A), more = [...mine, ...otherKeys(B).filter((k) => !has(A, k))].slice(0, Math.max(0, NAMES_CAP - Object.keys(names).length)).sort();
  for (const k of more) names[k] = mergeEntry(at(A, k), at(B, k));
  return { names, buddy: mergeEntry(a?.buddy, b?.buddy) };
}

// ───── 今の 名前（世界を 読んだ 時・名前が かわった 時に useLand）─────
let current = { names: {}, buddy: null };
export function useLand(land) {
  current = { names: land?.names || {}, buddy: land?.buddy || null };
}
export const landNow = () => current;
export const landEntry = (key, land = current) => (key === 'buddy' ? land?.buddy : land?.names?.[key]) || null;
export const landName = (key, land = current) => landEntry(key, land)?.n || LAND[key]?.before || '';
export const landDefault = (key) => LAND[key]?.ideas[0] || '';

// 文の 中の しるしに 名前を 入れる
export function fillLand(text, land = current) {
  if (typeof text !== 'string' || !text.includes('{')) return text;
  return text.replace(/\{n:(\w+)\}/g, (_, k) => landName(k, land)).replace(/\{by:(\w+)\}/g, (_, k) => landEntry(k, land)?.by || 'だれか').replace(/\{buddy\}/g, () => landName('buddy', land));
}

// 案を 3つずつ（round … 「ほかの案を見る」の 回数。not … 出さない 名前）
export function landIdeas(key, round = 0, not = []) {
  const all = (LAND[key]?.ideas || []).filter((n) => !not.includes(n));
  return all.length <= 3 ? all : [0, 1, 2].map((i) => all[(round * 3 + i) % all.length]);
}

// 2つで 1組の 名前（第158回。LAND[a].pair = b。案は 同じ 番めどうしが 1組）: 画面の 答え '赤い方|青い方' ↔ [名前, 名前]。書かなかった 方は、はじめの 案
export const pairKey = (key) => (LAND[LAND[key]?.pair] ? LAND[key].pair : null);
export const pairHead = (key) => Object.keys(LAND).find((k) => LAND[k].pair === key) || key; // 1組の どちらから 聞いても、はじめの 方
export const joinPair = (a, b) => `${cleanLandName(a).replace(/\|/g, '')}|${cleanLandName(b).replace(/\|/g, '')}`;
export function splitPair(key, text) {
  const [a, b] = String(text ?? '').split('|');
  return [cleanLandName(a) || landDefault(key), cleanLandName(b) || landDefault(pairKey(key))];
}
export const pairIdea = (key, n) => LAND[pairKey(key)]?.ideas[LAND[key].ideas.indexOf(n)] || '';

// 立て札の 文（1行め 名前 / 2行め つけた 人 / 3行め またの名）
export function landPlate(key, land = current) {
  const e = landEntry(key, land);
  if (!e) return `${LAND[key].before}`;
  return [`「${e.n}」`, `${LAND[key].kind}の名前を付けた人：${e.by || 'だれか'}`, ...(e.alt ? [`またの名「${e.alt.n}」（${e.alt.by || 'だれか'}）`] : [])].join('\n');
}
