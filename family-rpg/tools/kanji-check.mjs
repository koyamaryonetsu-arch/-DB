// ゲームの文字のチェック（第114回 B: 新しい 決まり）
//  1) まぜ書き（おく義・ぼう御 など、ひらがな＋漢字で 1つの ことば）が ないか（tools/kanji-mix.mjs の 表）
//  2) むずかしすぎる 漢字（JIS 第1水準にも 小学校の 漢字にも ない 字）が ないか
//  3) ことばの間のスペース（ドラクエ風の分かち書き）が残っていないか
//  4) 漢字で書けるのに、ひらがなのまま残っていることば（目安。--more で 小学校で 習わない 漢字の ことばも）
// 使い方:
//   node tools/kanji-check.mjs            … ゲームの文字をぜんぶ調べる
//   node tools/kanji-check.mjs a.js b.js  … 指定したファイルだけ
//   node tools/kanji-check.mjs --quiet    … 数だけ
//   node tools/kanji-check.mjs --mix      … まぜ書きと むずかしすぎる 漢字と スペースだけ
//   node tools/kanji-check.mjs --foreign  … 小学校で習わない漢字の一覧
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
import { KANJI_BY_GRADE } from './kanji-grades.mjs';
import { MIX_WORDS, KANA_FIX, KANA_FIX2, KANA_KEEP, PENDING_TEXTS, BUTTON_FIX } from './kanji-mix.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// 前の 決まりで 使ってよかった 小学校で習わない漢字（今は 見ない。--foreign の しるしだけ）
export const EXTRA_KANJI = [
  ...'魔呪剣竜僧侶賢闘紋拳忍賊占騎姫雷炎影闇嵐斬裂閃旋',
  ...'攻撃御威倒逃冒鑑掛殿沼滝塔超洞窟丘',
  ...'猛虎砕華烈爆滅',
  ...'跡',
  ...'幻',
].join('');

export const SCHOOL_KANJI = Object.values(KANJI_BY_GRADE).join('');
export const GRADE4_KANJI = [1, 2, 3, 4].map((g) => KANJI_BY_GRADE[g]).join('');
const isKanji = (ch) => /[一-鿿]/.test(ch);
const JP = /[぀-ヿ一-鿿]/;

// JIS 第1水準の 漢字（2965字）。Shift_JIS の 区 16〜47 を 読んで 作る
function jisLevel1() {
  const dec = new TextDecoder('shift_jis');
  const set = new Set();
  for (let row = 16; row <= 47; row++) for (let cell = 1; cell <= 94; cell++) {
    const j1 = row + 0x20, j2 = cell + 0x20;
    const s1 = ((j1 + 1) >> 1) + (j1 <= 0x5e ? 0x70 : 0xb0);
    const s2 = j2 + ((j1 & 1) ? (j2 < 0x60 ? 0x1f : 0x20) : 0x7e);
    const ch = dec.decode(new Uint8Array([s1, s2]));
    if (isKanji(ch)) set.add(ch);
  }
  return set;
}
export const JIS1_KANJI = jisLevel1();
// 第1水準に ないが、ふつうの 大人が 書く ことばに 使う 字（完璧・処方箋・隕石・絆 など）
export const HARD_OK = '璧箋隕丼絆';
const EASY = new Set([...JIS1_KANJI, ...SCHOOL_KANJI, ...HARD_OK, '々']);

// まぜ書きの 表を 正規表現に（長い ことばから 先）
export const MIX_RULES = MIX_WORDS
  .map(([mix, fix, o]) => ({ mix, fix, re: new RegExp(`${o.nb ? `(?<!${o.nb})` : ''}${mix}${o.a ? `(?=${o.a})` : ''}${o.na ? `(?!${o.na})` : ''}`, 'g') }))
  .sort((a, b) => b.mix.length - a.mix.length);
// まぜ書きを 正しい 書き方に する
export function fixMix(s) {
  let out = s;
  for (const r of MIX_RULES) out = out.replace(r.re, r.fix);
  return out;
}
// ひらがなの ことばの 表を 正規表現に（前が ひらがなの 時は 助詞の 時だけ）
// 第114回 続き: KANA_FIX2（うごきの ことば・形容詞・ドラクエ風の ことば）も。b は「前に この 文字が ある 時だけ」
export const KANA_B = '(?<!(?![のをがにはともへやでか「『（・、。！？…])[ぁ-ゖー])';
const ruleRe = (w, o = {}) => new RegExp(`${KANA_B}${o.b ? `(?<=${o.b})` : ''}${o.nb ? `(?<!${o.nb})` : ''}${w}${o.a ? `(?=${o.a})` : ''}${o.na ? `(?!${o.na})` : ''}`, 'g');
// 長い ことばから 先（同じ 長さは 表の じゅん）
export const KANA_RULES = [...KANA_FIX, ...KANA_FIX2]
  .map(([w, k, o = {}]) => ({ w, k, re: ruleRe(w, o) }))
  .sort((a, b) => b.w.length - a.w.length);
// かえない 所: 「」で かこんだ ひらがなだけの ことば（技の 名前など）と、KANA_KEEP の 名前
// 第116回: ボタン・コマンドの 名前（BUTTON_FIX）は「」の 中でも かくさない（漢字に する）
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const BTN_ALT = BUTTON_FIX.map(([h]) => esc(h)).sort((a, b) => b.length - a.length).join('|');
const KEEP_RE = new RegExp(`「(?!(?:${BTN_ALT})」)[ぁ-ゖー]{1,12}」|${KANA_KEEP.map(esc).join('|')}`, 'g');
// ボタン・コマンドの 名前を 漢字に（「名前」・>名前<・：名前・文字列 ぜんぶ が 名前 の 時だけ）
export const BUTTON_RULES = BUTTON_FIX.map(([h, k, o = {}]) => ({ h, k, re: new RegExp(o.part ? `(?<=[「：>])${esc(h)}(?=[」<])` : `(?<=[「：>]|^)${esc(h)}(?=[」<]|$)`, 'g') }));
export function fixButtons(s) {
  let out = s;
  for (const r of BUTTON_RULES) out = out.replace(r.re, r.k);
  return out;
}
export function maskKeep(s, kept) {
  return s.replace(KEEP_RE, (m) => { kept.push(m); return `\uE000${kept.length - 1}\uE001`; });
}
const unmask = (s, kept) => s.replace(/\uE000(\d+)\uE001/g, (_, i) => kept[i]);
// ひらがなの ことばを 漢字に する（漢字を ふくむ 文字列だけ）
export function fixKana(s, hasKanji = false) {
  s = fixButtons(s);
  if (!hasKanji && !/[一-鿿]/.test(s)) return s;
  const kept = [];
  let out = maskKeep(s, kept);
  for (const r of KANA_RULES) out = out.replace(r.re, r.k);
  return unmask(out, kept);
}

// 4年生までの漢字で書けるのに、ひらがなのまま残りやすいことば（目安）
export const MUST_WORDS = [
  ['なかま', '仲間'], ['どうぐ', '道具'], ['じゅもん', '呪文'], ['とくぎ', '特技'], ['そうび', '装備'],
  ['しょくぎょう', '職業'], ['てんしょく', '転職'], ['けいけんち', '経験値'], ['こうげき', '攻撃'], ['ぼうぎょ', '防御'],
  ['かいふく', '回復'], ['まほう', '魔法'], ['ゆうしゃ', '勇者'], ['まおう', '魔王'], ['でんせつ', '伝説'],
  ['せかい', '世界'], ['ぼうけん', '冒険'], ['たからばこ', '宝箱'], ['やくそう', '薬草'], ['もくひょう', '目標'],
  ['さくせん', '作戦'], ['つよさ', '強さ'], ['ずかん', '図鑑'], ['はいごう', '配合'], ['せってい', '設定'],
  ['あいことば', '合言葉'], ['ぜんいん', '全員'], ['みかた', '味方'], ['たたか(?=[わいうえおっ])', '戦'], ['あたらし', '新し'],
  ['なまえ', '名前'], ['じぶん', '自分'], ['かぞく', '家族'], ['ちから', '力'], ['すばやさ', '素早さ'],
  ['まりょく', '魔力'], ['しゅび', '守備'], ['まもの', '魔物'], ['しんでん', '神殿'], ['さかば', '酒場'],
  ['やどや', '宿屋'], ['きょうかい', '教会'], ['ぶきや', '武器屋'], ['ぼうぐや', '防具屋'], ['(?<!見)つかう', '使う'],
  ['(?<!見)つかえ', '使え'], ['(?<![見に])つかっ', '使っ'], ['(?<!と)おぼえ', '覚え'], ['えらぶ', '選ぶ'], ['えらん', '選ん'],
  ['えらべ', '選べ'], ['しらべ', '調べ'], ['あがった', '上がった'], ['さがった', '下がった'], ['うけた', '受けた'],
  ['(?<=^|[「、。！？…\\n])まって', '待って'], ['(?<!と)もって', '持って'], ['つづき', '続き'], ['はじめ', '始め／初め'], ['おわり', '終わり'],
  ['おわる', '終わる'], ['ひつよう', '必要'], ['さいご', '最後'], ['さいしょ(?!う)', '最初'], ['ぜんぶ', '全部'],
  ['すこし', '少し'], ['つよい', '強い'], ['つよく', '強く'], ['よわい', '弱い'], ['よわく', '弱く'],
  ['おおきい', '大きい'], ['おおきな', '大きな'], ['ちいさい', '小さい'], ['ちいさな', '小さな'], ['ひかり', '光'],
  ['こころ', '心'], ['ひがし', '東'], ['みなみ', '南'], ['みぎ', '右'], ['ひだり', '左'],
  ['(?<!に[らぎ]?|ふ)みつけ', '見つけ'], ['はなし', '話'], ['たすけ', '助け'], ['まもる', '守る'], ['まもり', '守り'],
  ['あつめ', '集め'], ['さがし', '探し'], ['あるく', '歩く'], ['はしる', '走る'], ['ちず', '地図'],
  ['おかね', 'お金'], ['ねだん', '値段'], ['じかん', '時間'], ['こども', '子ども'], ['ともだち', '友達'],
  ['いきかえ', '生き返'], ['しんで', '死んで'], ['(?<!と)まけ(?=[るたてずなまよ])', '負け'], ['(?<![あ-んァ-ヶ一-龠])かった', '勝った／買った'],
  ['むら[のにへでは]', '村'], ['まち[のにへでは]', '町'], ['(?<!つ)もり[のにへでは]', '森'], ['うみ[のにへをで]', '海'],
  ['そら[のにへをで]', '空'], ['ほし[のをに]', '星'], ['かぜ[のにをが]', '風'],
  // 第117回（家族 12-08）: 鍛冶屋・サロン・教会の ことば
  ['きたえ', '鍛え'], ['かみがた', '髪型'], ['おいのり', 'お祈り'], ['いのりの場所', '祈りの場所'],
  // 第118回（家族 12-08）: いのり・いのる → 祈り・祈る、髪の かみ → 髪
  ['いの(?=[りるらっれろ])', '祈'], ['かみかざり', '髪飾り'], ['かみの(?:色|毛|炎)', '髪の'], ['(?:金色|銀色|黒い|赤い|長い)かみ(?!なり|つ)', '髪'],
].map(([w, k]) => [new RegExp(KANA_B + w), w, k]);

// JS の文字列（'…' "…" `…`）を取り出す。コメントと正規表現は読みとばす
export function jsStrings(src) {
  const out = [];
  let i = 0, line = 1;
  const n = src.length;
  let prev = '';
  const regexOk = () => !prev || /[(,=:[!&|?{};+\-*%<>~^]$/.test(prev) || /\b(return|typeof|case|of|in)$/.test(prev);
  const readStr = (q) => {
    const start = line;
    let s = '';
    i++;
    while (i < n && src[i] !== q) {
      if (src[i] === '\\') { s += src[i] + src[i + 1]; i += 2; continue; }
      if (src[i] === '\n') line++;
      s += src[i++];
    }
    i++;
    return { s, line: start };
  };
  const readTemplate = () => {
    const start = line;
    let s = '';
    i++;
    while (i < n && src[i] !== '`') {
      if (src[i] === '\\') { s += src[i] + src[i + 1]; i += 2; continue; }
      if (src[i] === '$' && src[i + 1] === '{') {
        // ${ … } の中は コードとして 読む（中の文字列も 取り出す）
        let depth = 1;
        i += 2;
        s += '${…}';
        while (i < n && depth > 0) {
          const c = src[i];
          if (c === '{') depth++;
          else if (c === '}') { depth--; if (depth === 0) { i++; break; } }
          else if (c === "'" || c === '"') { const r = readStr(c); out.push(r); continue; }
          else if (c === '`') { const r = readTemplate(); out.push(r); continue; }
          else if (c === '\n') line++;
          i++;
        }
        continue;
      }
      if (src[i] === '\n') line++;
      s += src[i++];
    }
    i++;
    return { s, line: start };
  };
  while (i < n) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++; } i += 2; continue; }
    if (c === "'" || c === '"') { out.push(readStr(c)); prev = 'x'; continue; }
    if (c === '`') { out.push(readTemplate()); prev = 'x'; continue; }
    if (c === '/' && regexOk()) {
      // 正規表現
      i++;
      let cls = false;
      while (i < n && (cls || src[i] !== '/')) {
        if (src[i] === '\\') { i += 2; continue; }
        if (src[i] === '[') cls = true;
        else if (src[i] === ']') cls = false;
        else if (src[i] === '\n') break;
        i++;
      }
      i++;
      prev = 'x';
      continue;
    }
    if (!/\s/.test(c)) {
      if (/[A-Za-z0-9_$]/.test(c)) {
        let w = '';
        while (i < n && /[A-Za-z0-9_$]/.test(src[i])) w += src[i++];
        prev = w;
        continue;
      }
      prev = c;
    }
    i++;
  }
  return out;
}

// 1つの文字列を調べる（opts.more: 小学校で 習わない 漢字の ことばも「ひらがなのまま」に 入れる）
export function checkText(s, opts = {}) {
  const problems = [];
  const hard = [...new Set([...s].filter((ch) => isKanji(ch) && !EASY.has(ch)))];
  if (hard.length) problems.push({ kind: 'hard', detail: hard.join('') });
  // マスター技の 待ちの 文（PENDING_TEXTS）は、まぜ書きを 見る 前に のぞく（ほかの 文と つないで あっても）
  let m = s;
  for (const p of PENDING_TEXTS) if (m.includes(p)) m = m.split(p).join('\n');
  for (const r of MIX_RULES) {
    r.re.lastIndex = 0;
    if (r.re.test(m)) problems.push({ kind: 'mix', detail: `${r.mix}→${r.fix}` });
  }
  if (/[぀-ヿ一-鿿！？…、。」』）] +[぀-ヿ一-鿿「『（]/.test(s)) problems.push({ kind: 'space', detail: '' });
  // 「」で かこんだ ひらがなだけの ことば・KANA_KEEP の 名前は、ひらがなの まま で よい
  // 第116回: ボタン・コマンドの 名前が ひらがなの まま（ひらがなだけの 文字列でも 見る。btn）
  for (const r of BUTTON_RULES) {
    r.re.lastIndex = 0;
    if (r.re.test(s)) problems.push({ kind: 'kana', btn: true, detail: `ボタン ${r.h}→${r.k}` });
  }
  const k = maskKeep(s, []);
  for (const [re, w, kj] of MUST_WORDS) if (re.test(k)) problems.push({ kind: 'kana', detail: `${w}→${kj}` });
  if (opts.more && /[一-鿿]|\$\{…\}/.test(s)) for (const r of KANA_RULES) {
    r.re.lastIndex = 0;
    if (r.re.test(k)) problems.push({ kind: 'kana', detail: `${r.w}→${r.k}` });
  }
  return problems;
}

// ゲームの画面に出る文字が入っているファイル
// 第98回: きずなの職業の 1つ 1ファイル（あとの 組が 足しても ここは かえなくて よい）
function kizunaFiles() {
  const pick = (dir, re) => readdirSync(join(ROOT, dir)).filter((f) => re.test(f)).sort().map((f) => `${dir}/${f}`);
  return [...pick('public/js/shared/data', /^jobs-r98-.+\.js$/), ...pick('public/js/client/render', /^kizuna-.+\.js$/),
    // 家族ダンジョン
    ...['client', 'client/ui', 'shared', 'shared/data', 'shared/maps', 'shared/world'].flatMap((d) => pick(`public/js/${d}`, /^(fd-.+|mystery.*|family-dungeon|(items|story|battle)-fd|qv-scenes-fd.*)\.js$/))];
}

export function gameFiles() {
  const list = [
    'public/index.html', 'public/check.html',
    'public/js/main.js', 'public/sw.js',
    'public/js/client/game.js', 'public/js/client/battle.js', 'public/js/client/field.js', 'public/js/client/offline.js', 'public/js/client/net.js', 'public/js/client/cloudsave.js', 'public/js/client/links.js',
    'public/js/client/ui/dom.js', 'public/js/client/ui/hud.js', 'public/js/client/ui/info.js', 'public/js/client/ui/menu.js',
    'public/js/client/ui/script.js', 'public/js/client/ui/services.js', 'public/js/client/ui/title.js', 'public/js/client/ui/syncui.js',
    'public/js/client/ui/counter.js', 'public/js/client/ui/mon-stats.js', 'public/js/shared/world/wake.js', 'public/js/client/ui/shop.js', 'public/js/shared/data/inn.js',
    // 美容室・主人公の え
    'public/js/shared/data/looks.js', 'public/js/shared/world/salon.js', 'public/js/client/ui/salon.js',
    'public/js/shared/ai.js', 'public/js/shared/battle.js', 'public/js/shared/stats.js',
    'public/js/shared/data/jobs-legend-r66a.js', 'public/js/shared/data/jobs-legend-r66b.js', 'public/js/shared/data/jobs-legend-r66c.js', 'public/js/shared/data/jobs-legend-r66d.js', 'public/js/shared/data/jobs-r66e1.js', 'public/js/shared/data/jobs-r66e2.js',
    // 第66回 E1班（技・ひらめき技・えんしゅつ）
    'public/js/shared/data/abilities-r66e1.js', 'public/js/shared/data/hirameki-r66e1.js', 'public/js/client/render/battlefx-r66e1.js',
    'public/js/shared/data/abilities.js', 'public/js/shared/data/abilities-adv.js', 'public/js/shared/data/abilities-jobs.js', 'public/js/shared/data/companions.js',
    // 学校・公務員・町の みかた・アイドルの 職業の 技
    'public/js/shared/data/abilities-jobs2.js', 'public/js/shared/data/abilities-jobs3.js', 'public/js/shared/data/abilities-jobs4.js', 'public/js/shared/data/abilities-jobs5.js', 'public/js/shared/data/abilities-jobs6.js', 'public/js/shared/data/abilities-jobs7.js', 'public/js/shared/data/abilities-jobs8.js',
    'public/js/shared/data/hirameki.js', 'public/js/shared/data/hirameki-jobs.js', 'public/js/shared/data/hirameki-r27.js', 'public/js/shared/data/hirameki-r29.js', 'public/js/shared/data/dual.js', 'public/js/shared/data/loot.js',
    'public/js/shared/data/encounters.js', 'public/js/shared/data/items.js', 'public/js/shared/data/jobs.js',
    'public/js/shared/data/monsters.js', 'public/js/shared/data/shops.js', 'public/js/shared/data/story.js',
    'public/js/shared/maps/index.js', 'public/js/shared/maps/overworld.js', 'public/js/shared/maps/ch2.js', 'public/js/shared/maps/sea.js',
    'public/js/shared/data/abilities-ch2.js', 'public/js/shared/data/companions-ch2.js', 'public/js/shared/data/items-ch2.js',
    'public/js/shared/data/monsters-ch2.js', 'public/js/shared/data/story-ch2.js', 'public/js/shared/data/quest-targets.js', 'public/js/client/prefs.js', 'public/js/shared/data/party-talk.js', 'public/js/shared/data/progress.js', 'public/js/shared/data/difficulty.js', 'public/js/shared/data/fieldchests.js', 'public/js/shared/world/fieldchests.js',
    'public/js/shared/world/battles.js', 'public/js/shared/world/breed.js', 'public/js/shared/world/monsters.js',
    'public/js/shared/world/party.js', 'public/js/shared/world/scripts.js', 'public/js/shared/world/services.js',
    'public/js/shared/world/world.js', 'public/js/shared/world/save.js', 'public/js/shared/world/transfer.js', 'public/js/shared/world/transfer-pack.js', 'public/js/shared/world/transfer-prime.js',
    'public/js/shared/world/sync.js', 'public/js/shared/world/merge.js', 'server/syncstore.js',
    'server/guard.js', 'server/funnel.js', 'server/funnel-cli.js',
    'server/index.js', 'server/main.js', 'server/update.js', 'server/storage.js', 'server/savedir.js',
    'server/supervisor.js', 'server/errlog.js', 'server/reqpath.js', 'server/power.js', 'public/js/client/downreason.js',
    // 第114回 漢字の 続き: PC の 画面に 出る 文・起動の 画面・弱点の しるし（第115回）
    'server/rescue.js', 'server/connlog.js', 'server/boot-loader.js', 'public/js/client/battle-wk.js',
    'public/js/shared/data/master-r114.js', 'public/js/shared/data/skills-r117.js', 'public/js/shared/data/gear-looks.js', 'public/js/client/ui/job-bonus-view.js', 'public/js/client/ui/hira-view.js', 'public/js/shared/world/recruit-share.js',
    // 第119回 R7: 戦いの もうすぐ ひらめきそう！
    'public/js/shared/hira-soon.js',
    // 宝の地図
    'public/js/shared/data/treasure.js', 'public/js/shared/data/items-tm.js', 'public/js/shared/data/monsters-tm.js', 'public/js/shared/data/story-tm.js',
    'public/js/shared/maps/treasure-cave.js', 'public/js/shared/world/treasure.js', 'public/js/client/ui/treasure.js', 'public/js/client/render/themes.js',
    'public/js/shared/data/treasure-hint.js', 'public/js/client/render/treasure-glow.js',
    // 第89回: ボス戦に「戦いに入る」（宝の地図を その 場で えらぶ tm-ask.js は 第117回で なくした）
    'public/js/shared/join-rule.js', 'public/js/client/ui/join-btn.js',
    // 第117回 T班: 宝の地図 2.0（テーマ・新しい 主・素材・魔物の 卵）
    'public/js/shared/data/tm-themes.js', 'public/js/shared/data/monsters-tm2.js', 'public/js/shared/data/items-tm2.js',
    'public/js/shared/data/eggs.js', 'public/js/shared/world/eggs.js', 'public/js/client/ui/eggs.js',
    // 昼と夜・ルーラ・空の旅
    'public/js/shared/world/clock.js', 'public/js/shared/world/travel.js', 'public/js/shared/data/night.js', 'public/js/shared/data/sky.js',
    // 第108回: ルーラの 行き先
    'public/js/shared/data/rura-places.js',
    'public/js/shared/maps/night-npcs.js', 'public/js/client/sky.js', 'public/js/client/ui/clock.js',
    'public/js/client/render/sky-art.js', 'public/js/client/render/night-art.js',
    // 預かり所・ふしぎなかじ屋
    'public/js/shared/data/items-forge.js', 'public/js/shared/data/forge.js', 'public/js/shared/data/facilities.js',
    'public/js/shared/world/bank.js', 'public/js/shared/world/forge.js',
    'public/js/client/ui/bank.js', 'public/js/client/ui/forge.js',
    // 第65回 D1: かじ屋の ランク6〜10・れん金の 第6・7章の 品
    'public/js/shared/data/items-craft-r65.js',
    // 馬車
    'public/js/shared/data/wagon.js', 'public/js/shared/world/wagon.js', 'public/js/client/ui/wagon.js', 'public/js/client/render/wagon.js',
    // 乗り物（第37回）
    'public/js/shared/data/vehicles.js', 'public/js/shared/world/vehicles.js', 'public/js/client/ui/vehicles.js', 'public/js/client/render/vehicle-art.js',
    // 第79回: 幻の職業の 乗り物
    'public/js/shared/data/vehicles-phantom.js', 'public/js/client/render/vehicle-phantom.js',
    // 魔物あずかり所（第43回 C）
    'public/js/shared/world/storage.js', 'public/js/client/ui/storage.js',
    // 家族に 道具を あげる（第50回 N6）
    'public/js/shared/world/gift.js', 'public/js/client/ui/gift.js', 'public/js/client/ui/follow-btn.js', 'public/js/client/ui/kana-pad.js', 'public/js/client/ui/hand.js', 'public/js/client/ui/layout.js', 'public/js/shared/data/past-places.js', 'public/js/client/ui/sources.js', 'public/js/shared/item-sources.js', 'public/js/shared/data/salvage.js', 'public/js/shared/data/gear-fx.js', 'public/js/shared/battle-gearfx.js',
    // チャットの スタンプを 変える（第50回 N7）
    'public/js/shared/data/stamps.js', 'public/js/client/ui/stamps.js',
    // 第77回: 音楽の エンジン・音楽を聞く
    'public/js/client/audio.js', 'public/js/client/audio-names.js', 'public/js/client/audio-r77a.js', 'public/js/client/audio-r77b.js', 'public/js/client/audio-c8r.js', 'public/js/client/ui/soundtest.js', 'public/js/client/audio-scene.js',
    'public/js/client/music-engine.js', 'public/js/client/music-inst.js', 'public/js/client/music-amb.js',
    // ポケモンの 魔物・進化（第44回 ポケモン P1）
    'public/js/shared/data/monsters-pokemon.js', 'public/js/shared/data/companions-pokemon.js', 'public/js/shared/data/abilities-pokemon.js',
    'public/js/shared/data/items-pokemon.js', 'public/js/shared/world/evolve.js',
    // ドラクエふうの 魔物（第45回 ドラクエふう D1）
    'public/js/shared/data/monsters-dqm.js', 'public/js/shared/data/companions-dqm.js', 'public/js/shared/data/abilities-dqm.js',
    'public/js/shared/data/items-dqm.js',
    // 第53回: 系統まぜ配合・色の石
    'public/js/shared/data/breed-mix.js',
    // 水の 属性（第47回）
    'public/js/shared/data/water.js',
    // みちびきの糸（洞窟から 入り口へ）
    'public/js/shared/data/escape.js', 'public/js/shared/world/escape.js',
    // カジノ・小さなメダル・メダル王
    'public/js/shared/data/casino.js', 'public/js/shared/data/items-casino.js', 'public/js/shared/data/story-casino.js',
    'public/js/shared/world/casino.js', 'public/js/shared/maps/casino.js',
    'public/js/client/ui/casino.js', 'public/js/client/render/casino.js',
    // 第37回 B: ルーレット・すごろく場・宝の地図の 段で ふえる 景品
    'public/js/shared/data/casino-tier.js', 'public/js/shared/data/roulette.js', 'public/js/shared/data/sugoroku.js',
    'public/js/shared/data/items-casino-r37.js', 'public/js/shared/world/sugoroku.js',
    'public/js/client/ui/roulette.js', 'public/js/client/ui/sugoroku.js', 'public/js/client/render/sugoroku.js',
    // 第50回 D2: すごろくを 豪華に（すごろくだけの 装備・えんしゅつ・盤の かざり）
    'public/js/shared/data/items-sugoroku-r50.js', 'public/js/client/render/sugoroku-fx.js', 'public/js/client/render/sugoroku-deco.js',
    // 第141回 B組
    'public/js/client/ui/sugoroku-cards.js', 'public/js/client/ui/monarena-fx.js', 'public/js/client/render/sugoroku-scene.js',
    // めずらしい 強い 魔物（ぷるりん騎士・ヴァルドラゴン など）
    'public/js/shared/data/monsters-rare.js', 'public/js/client/render/rare-art.js',
    // 第50回 D3: 景品を 豪華に（カジノ・小さなメダル・星のかけら）
    'public/js/shared/data/prizes-r50.js', 'public/js/shared/data/items-prize-r50.js', 'public/js/shared/data/vehicles-prize.js', 'public/js/shared/data/vehicles-side.js', 'public/js/shared/world/side-rides.js',
    'public/js/shared/data/monsters-prize.js', 'public/js/shared/world/prizes-r50.js', 'public/js/client/ui/prizes.js',
    // 第139回 M1: はじめの 仲間の 進化 12しゅ
    'public/js/shared/data/monsters-evo.js', 'public/js/shared/data/monsters-breed8.js', 'public/js/shared/data/monsters-nushi.js',
    // たたかいの けっかの まど（ボタンで 1行ずつ）
    'public/js/client/ui/result.js',
    // 第3章「星の竜がねむる山」
    'public/js/shared/maps/north.js', 'public/js/shared/world/hazards.js', 'public/js/shared/maps/ch3.js',
    'public/js/shared/data/story-ch3.js', 'public/js/shared/data/monsters-ch3.js', 'public/js/shared/data/abilities-ch3.js',
    'public/js/shared/data/items-ch3.js', 'public/js/shared/data/companions-ch3.js', 'public/js/shared/data/encounters-ch3.js',
    // 第4章「砂の海にしずむ星」
    'public/js/shared/maps/south.js', 'public/js/shared/maps/ch4.js', 'public/js/shared/data/story-ch4.js',
    'public/js/shared/data/monsters-ch4.js', 'public/js/shared/data/abilities-ch4.js', 'public/js/shared/data/items-ch4.js',
    'public/js/shared/data/encounters-ch4.js',
    // 第4章 Step 4「王家のピラミッド」（のろいの宝・流れる砂・階の レイアウト）
    'public/js/shared/world/pyramid.js', 'public/js/shared/maps/flow.js', 'public/js/shared/maps/pyramid-rows.js',
    // 第4章 Step 5「月の鏡と大臣の正体」（まぼろしの分身・月の鏡・魔神のランプ）
    'public/js/shared/battle-ch4.js', 'public/js/client/battle-ch4.js',
    // 第4章 Step 6「砂の海賊と砂クジラ」（ドゥナ・砂の古城・すなかぜ号・砂の海・砂クジラ）
    'public/js/shared/data/story-ch4-duna.js', 'public/js/shared/maps/duna.js', 'public/js/shared/maps/duna-rows.js',
    // 第4章 Step 7「砂の底の神殿とモルガナ・エンディング」（A: 世界と物語）
    'public/js/shared/data/story-ch4-temple.js', 'public/js/shared/maps/temple.js', 'public/js/shared/maps/temple-rows.js',
    // 第4章 Step 7「砂の底の神殿とモルガナ」の 戦い（神殿の 魔物・鏡の騎士・うつし身・水のろう・モルガナ・水の守りの歌）
    'public/js/shared/battle-temple.js', 'public/js/client/battle-temple.js', 'public/js/shared/data/monsters-temple.js',
    'public/js/shared/data/abilities-temple.js', 'public/js/shared/data/items-temple.js', 'public/js/shared/data/encounters-temple.js',
    // 見た目装備
    'public/js/shared/look-equip.js',
    // あたらしい 仲間モンスターと 配合（どんぐりん・ぷるりんタワー・いかずちドラゴン など）
    'public/js/shared/data/monsters-r23.js', 'public/js/client/render/r23-art.js',
    // ひみつのダンジョン（終わりの ない ダンジョン・家族の記録の板）
    'public/js/shared/data/secret.js', 'public/js/shared/data/story-secret.js', 'public/js/shared/maps/secret-dungeon.js',
    'public/js/shared/world/secret.js', 'public/js/client/ui/secret.js', 'public/js/client/render/secret-art.js',
    // 第79回: テーマの 階（今までの ダンジョンを まねた 階）
    'public/js/shared/data/secret-themes.js', 'public/js/shared/maps/secret-floors.js',
    // 第26回の 職業の 看板の技の エフェクト（「プゥ〜」などの ドットの もじ）
    'public/js/client/render/battlefx-jobs4.js',
    // 家族の 見なおし（第26回）: 第4章・夜の 魔物の 仲間・仲間の粉・上位の 技・戦いの 技の せつめい
    'public/js/shared/data/companions-ch4.js', 'public/js/shared/data/friend-powder.js', 'public/js/shared/world/powder.js',
    'public/js/shared/data/skill-ups.js', 'public/js/client/ui/skillinfo.js',
    // 第38回 C: バフ・デバフ・じわじわ回復の 回数と しるし・技の レベル
    'public/js/shared/buff-acts.js', 'public/js/client/battle-buffs.js',
    // 第50回 N1: 技の 威力の 目安（今の 魔力で）
    'public/js/shared/skill-power.js',
    // 合体技の 作り直し（2人・3人・4人の 合体技・カットイン）
    'public/js/shared/battle-dual.js', 'public/js/client/battle-dual.js', 'public/js/client/render/dualfx.js',
    // 第35回 C: 職業の タグ（合体技の 組）
    'public/js/shared/data/job-tags.js',
    // 第27回 B: 転職の せりふ（みじかく）
    'public/js/shared/data/job-talk.js',
    // 第27回 D: 仲間40ひき・酒場の ならび・リレミト・トヘロス・マモノヨセ・魔物よせの笛
    'public/js/shared/data/abilities-field27.js', 'public/js/shared/world/field27.js', 'public/js/shared/roster-sort.js',
    // 第27回: 暴れんぼう将軍の 看板の技「成敗！」の エフェクト
    'public/js/client/render/battlefx-jobs5.js',
    // 第29回: るろうに剣士の 道の 看板の技の エフェクト
    'public/js/client/render/battlefx-jobs6.js',
    // 第33回: 11この 職業の 技の えんしゅつ（説教の 文字・きめぜりふ）
    'public/js/client/render/battlefx-jobs7.js',
    // 第4章クリアの あとの より道: 砂の古代都市と 古代の大迷宮・たのまれごと（第27回）
    'public/js/shared/maps/labyrinth.js', 'public/js/shared/data/story-lab.js', 'public/js/shared/data/sidequests.js',
    'public/js/shared/data/items-lab.js', 'public/js/shared/data/monsters-lab.js', 'public/js/shared/data/abilities-lab.js',
    'public/js/shared/data/encounters-lab.js', 'public/js/shared/battle-lab.js',
    // 第5章 Step 2「星の塔」の 戦い（塔の 魔物・星の番人アルゴス・見通しの目）
    'public/js/shared/battle-ch5.js', 'public/js/client/battle-ch5.js', 'public/js/shared/data/monsters-ch5.js', 'public/js/shared/data/abilities-tower.js',
    'public/js/shared/data/items-tower.js', 'public/js/shared/data/encounters-ch5.js', 'public/js/shared/data/companions-ch5.js',
    // 第5章 Step 3・4「クモイ地方・しずみゆく島の古い神殿」の 戦いと 品（魔物・ガイアイーター・多部位の 戦い・ハネノの 店・神殿の 宝箱）
    'public/js/shared/data/monsters-kumoi.js', 'public/js/shared/data/abilities-kumoi.js', 'public/js/shared/data/items-kumoi.js', 'public/js/shared/data/encounters-kumoi.js',
    'public/js/shared/data/companions-kumoi.js', 'public/js/shared/battle-gaia.js', 'public/js/client/battle-gaia.js',
    // 第5章 Step 1・2（A: 世界と物語）: 星祭りの夜・フードの子・星の羽・天のとばり・星の塔（8階）・アルゴスの 台本
    'public/js/shared/data/story-ch5.js', 'public/js/shared/maps/tower.js', 'public/js/shared/maps/tower-rows.js',
    // 第31回 B: レベルアップの まとめ・しあわせのぼうし・こうふくのくつ
    'public/js/shared/world/growth.js', 'public/js/shared/data/items-r31.js', 'public/js/shared/world/perks.js',
    // 第31回 C: レア装備（レア度★1〜★5・宝の洞窟・ボス・ひみつのダンジョン）
    'public/js/shared/data/items-rare.js', 'public/js/shared/data/rare-loot.js', 'public/js/client/ui/rarity.js',
    // 第32回 B: ひみつのダンジョン（宿屋・お店の 階・お店だけの 回復薬）と 色ちがいの 魔物
    'public/js/shared/data/secret-shop.js', 'public/js/shared/data/items-secret.js', 'public/js/shared/data/variants.js',
    // 第32回 C: れん金がま・生まれ変わりの 武器
    'public/js/shared/data/items-alchemy.js', 'public/js/shared/data/alchemy.js', 'public/js/shared/world/alchemy.js',
    // 第117回 G1班: 宝箱の 中み・錬金の うつし先・効果の わく・ガチャの 写し（client/ui/alchemy.js は なくした）
    'public/js/shared/data/chest-swap.js', 'public/js/shared/data/alchemy-move.js', 'public/js/shared/data/forge-fx.js', 'public/js/shared/data/gacha-copy.js',
    // 第33回: 11の 職業（技・ひらめき技・装備）
    'public/js/shared/data/abilities-jobs9.js', 'public/js/shared/data/hirameki-r33.js', 'public/js/shared/data/items-r33.js',
    // 第40回: 2つの 伝説の 職業（竜魔人・ネオ・クイーン・セレニティ）の 技・ひらめき技・えんしゅつ
    'public/js/shared/data/abilities-jobs10.js', 'public/js/shared/data/hirameki-r40.js', 'public/js/client/render/battlefx-jobs8.js',
    // 第41回 B: 雪の女王・第5のせいれいの 技・ひらめき技・えんしゅつ
    'public/js/shared/data/abilities-r41b.js', 'public/js/shared/data/hirameki-r41b.js', 'public/js/client/render/battlefx-r41b.js',
    // 第41回 A: 2つの 伝説の 職業（京急の社長・野球界の殿堂入り）の 技・ひらめき技・えんしゅつ
    'public/js/shared/data/abilities-r41a.js', 'public/js/shared/data/hirameki-r41a.js', 'public/js/client/render/battlefx-r41a.js',
    // 第43回 B: 魔物の 系統の 奥義
    'public/js/shared/data/abilities-ougi.js',
    // 第43回: 配管工 → ひげおやじ → マリオ（ももの姫 → おてんば姫 → ピーチ）の 技・ひらめき技・えんしゅつ
    'public/js/shared/data/abilities-r43j.js', 'public/js/shared/data/hirameki-r43j.js', 'public/js/client/render/battlefx-r43j.js',
    // 第66回 B班: 伝説の職業（ニューカワイイ・SMAP・大御所・五つ星シェフ）の 技・ひらめき技・えんしゅつ（職業は jobs-legend-r66b.js）
    'public/js/shared/data/abilities-r66b.js', 'public/js/shared/data/hirameki-r66b.js', 'public/js/client/render/battlefx-r66b.js',
    // 第66回 A: 4つの 伝説の 職業（守りの神・光と闇の剣神・ポケモンマスター・千年の大魔法使い）の 技・ひらめき技・戦いの しかけ・えんしゅつ
    'public/js/shared/data/abilities-r66a.js', 'public/js/shared/data/hirameki-r66a.js', 'public/js/shared/battle-r66a.js', 'public/js/client/render/battlefx-r66a.js',
    // 第66回 D班: 伝説の職業（月下のき術師・のぶドラ・かっぱの大王・真理のとびらをひらく者・ロゼッタ）の 技・ひらめき技・えんしゅつ
    'public/js/shared/data/abilities-r66d.js', 'public/js/shared/data/hirameki-r66d.js', 'public/js/client/render/battlefx-r66d.js',
    // 第51回 W: 気象予報士 → お天気キャスター → 天候をあやつる者の 職業・技・ひらめき技・えんしゅつ（o10）
    'public/js/shared/data/jobs-weather.js', 'public/js/shared/data/abilities-weather.js', 'public/js/shared/data/hirameki-weather.js',
    'public/js/client/render/axfx-o10-sky.js', 'public/js/client/render/axfx-o10-storm.js',
    // 第51回 C3: 幻の職業（宇宙一のおかん・はかいと創造の神・夢のスタジアム鉄道・天候の神）の 職業・技・ひらめき技・戦いの しかけ（天気・しかる・消す・装備の 作りかえ・観客）
    'public/js/shared/data/jobs-phantom-c.js', 'public/js/shared/data/abilities-phantom-c.js', 'public/js/shared/data/hirameki-phantom-c.js',
    'public/js/shared/battle-weather.js', 'public/js/shared/battle-phantom-c.js',
    // 第51回 C1: 幻の職業（海賊王・伝説の超勇者・日の火影・天才しせつ管理者AI）の 職業・技・ひらめき技・たたかいの しかけ
    'public/js/shared/data/jobs-phantom-a.js', 'public/js/shared/data/abilities-phantom-a.js', 'public/js/shared/data/hirameki-phantom-a.js',
    'public/js/shared/battle-phantom-a.js',
    // 第51回 C2: 幻の職業（名探てい王・銀河の女王・大魔導王・天下むそうの剣聖）の 職業・技・たたかいの ことば・えんしゅつ（o8）
    'public/js/shared/data/jobs-phantom-b.js', 'public/js/shared/data/abilities-phantom-b.js', 'public/js/shared/data/hirameki-phantom-b.js', 'public/js/shared/battle-r51b.js',
    'public/js/client/render/axfx-o8-kit.js', 'public/js/client/render/axfx-o8-tantei.js', 'public/js/client/render/axfx-o8-ginga.js',
    'public/js/client/render/axfx-o8-madou.js', 'public/js/client/render/axfx-o8-kensei.js',
    // 第66回 E2: eスポーツ世界王者・ゲームの神・楽天ゴールド／ブラックカードマン・サイキッカー・さいきくすおの 技・ひらめき技・戦いの しかけ・えんしゅつ
    'public/js/shared/data/abilities-r66e2.js', 'public/js/shared/data/hirameki-r66e2.js', 'public/js/shared/battle-r66e2.js', 'public/js/client/render/battlefx-r66e2.js',
    // 第82回 A: 犬夜叉の 系統（職業・技・ひらめき技・戦いの しくみ・えんしゅつ・画面の しるし）
    'public/js/shared/data/jobs-r82a.js', 'public/js/shared/data/abilities-r82a.js', 'public/js/shared/data/hirameki-r82a.js', 'public/js/shared/battle-r82a.js', 'public/js/client/render/battlefx-r82a.js', 'public/js/client/battle-r82a.js',
    // 第82回 B班: YAIBA の 系統（サムライ小ぞう → 雷神けんの剣士 → ヤイバ → 竜神けんのサムライ）の 職業・技・ひらめき技・戦いの しかけ・玉がえの メニュー
    'public/js/shared/data/jobs-r82b.js', 'public/js/shared/data/abilities-r82b.js', 'public/js/shared/data/hirameki-r82b.js', 'public/js/shared/battle-r82b.js', 'public/js/client/battle-r82b.js',
    // 第83回 B班: ぬ〜べ〜の 系統（小学校の先生 → れい能力教師ぬ〜べ〜 → おにの手のじごく先生）の 職業・技・ひらめき技・戦いの しくみ・えんしゅつ・画面の 札
    'public/js/shared/data/jobs-r83b.js', 'public/js/shared/data/abilities-r83b.js', 'public/js/shared/data/hirameki-r83b.js', 'public/js/shared/battle-r83b.js', 'public/js/client/render/battlefx-r83b.js', 'public/js/client/battle-r83b.js',
    // 第83回 A班: 封神演義の 系統（つりをする道士 → せん人界の道士 → 太公望 → ほう神の大軍師）の 職業・技・ひらめき技・戦いの しかけ・作戦の メニュー
    'public/js/shared/data/jobs-r83a.js', 'public/js/shared/data/abilities-r83a.js', 'public/js/shared/data/hirameki-r83a.js', 'public/js/shared/battle-r83a.js', 'public/js/client/battle-r83a.js',
    // 第84回 B班: らんま1/2 の 系統（無差別格闘流の門下生 → 早おとめ乱馬 → 飛竜しょう天はの達人）の 職業・技・ひらめき技・戦いの しかけ・すがたの メニュー
    'public/js/shared/data/jobs-r84b.js', 'public/js/shared/data/abilities-r84b.js', 'public/js/shared/data/hirameki-r84b.js', 'public/js/shared/battle-r84b.js', 'public/js/client/battle-r84b.js',
    // 第84回 A班: 幽☆遊☆白書の 系統（ふりょう → れい界探てい → うら飯ゆう助 → 魔界の王の子）の 職業・技・ひらめき技・戦いの しかけ・れい丸の 札と わけ
    'public/js/shared/data/jobs-r84a.js', 'public/js/shared/data/abilities-r84a.js', 'public/js/shared/data/hirameki-r84a.js', 'public/js/shared/battle-r84a.js', 'public/js/client/battle-r84a.js',
    // 第85回 B班: 烈火の炎の 系統（忍者 → 炎術士 → 八竜の炎術士・烈火）の 職業・技・ひらめき技・戦いの しかけ・火竜の メニュー
    'public/js/shared/data/jobs-r85b.js', 'public/js/shared/data/abilities-r85b.js', 'public/js/shared/data/hirameki-r85b.js', 'public/js/shared/battle-r85b.js', 'public/js/client/battle-r85b.js',
    // 第85回 A班: スレイヤーズの 系統（大食いの旅の魔道士 → 天才美少女魔道士リナ → ドラまた）の 職業・技・ひらめき技・戦いの しかけ・となえる 札と 命令の 一覧
    'public/js/shared/data/jobs-r85a.js', 'public/js/shared/data/abilities-r85a.js', 'public/js/shared/data/hirameki-r85a.js', 'public/js/shared/battle-r85a.js', 'public/js/client/battle-r85a.js',
    // 第86回 B班: 幻の職業（天下一の格闘王・混とんの大軍師）の 職業・技・ひらめき技・戦いの しかけ・えんしゅつの 札
    'public/js/shared/data/jobs-r86b.js', 'public/js/shared/data/abilities-r86b.js', 'public/js/shared/data/hirameki-r86b.js', 'public/js/shared/battle-r86b.js', 'public/js/client/battle-r86b.js',
    // 第86回 A班: 幻の職業 2つ（人とようかいのかけ橋・竜神の剣士）の 職業・技・ひらめき技・戦いの しかけ・札と えんしゅつの ことば
    'public/js/shared/data/jobs-r86a.js', 'public/js/shared/data/abilities-r86a.js', 'public/js/shared/data/hirameki-r86a.js', 'public/js/shared/battle-r86a.js', 'public/js/client/battle-r86a.js',
    // 第88回 M1班: 魔王の ひらめき技（天地魔闘の構え）・戦いの しかけ・札と えんしゅつの ことば
    'public/js/shared/data/hirameki-r88m.js', 'public/js/shared/battle-r88m.js', 'public/js/client/battle-r88m.js',
    // 第98回: きずなの職業（一覧・オートの まとめ。1つ 1ファイルの データと 絵〈data/jobs-r98-*.js・client/render/kizuna-*.js〉は kizunaFiles〈gameFiles の 上〉で ぜんぶ 入る）
    'public/js/shared/data/kizuna.js', 'public/js/shared/battle-kizuna.js',
    ...kizunaFiles(),
    // 第5章 Step 3・4（A: 世界と物語）: クモイ地方・ハネノの町・しずみゆく島の古い神殿（7階）・ガイアイーターの 台本・守り星の かけら
    'public/js/shared/data/story-kumoi.js', 'public/js/shared/maps/kumoi.js', 'public/js/shared/maps/sink-ruin.js', 'public/js/shared/maps/sink-ruin-rows.js',
    'public/js/shared/data/shops-kumoi.js',
    // 第5章 Step 5（A: 星読みの里・ノクトの思い出の迷宮）
    'public/js/shared/data/story-hoshiyomi.js', 'public/js/shared/maps/hoshiyomi.js', 'public/js/shared/maps/memory.js', 'public/js/shared/maps/memory-rows.js',
    'public/js/shared/data/shops-hoshiyomi.js',
    // 第5章 Step 6・7（A: 大地の神殿・ノクト〈1回目〉・影の城・みんなが集まる）
    'public/js/shared/data/story-earth.js', 'public/js/shared/maps/earth.js', 'public/js/shared/maps/earth-rows.js',
    'public/js/shared/data/shops-earth.js', 'public/js/shared/world/tremor.js',
    // 第5章 Step 8（A8: 影の城）
    'public/js/shared/data/story-castle.js', 'public/js/shared/maps/castle.js', 'public/js/shared/maps/castle-rows.js',
    // 第35回 D: 配合の 作りなおし（ボス級の 仲間）・仲間が いっぱいの ときの さよなら
    'public/js/shared/data/monsters-boss.js', 'public/js/shared/world/farewell.js',
    // 第35回 A: 技の タブ・お知らせ
    'public/js/shared/skill-tabs.js', 'public/js/shared/data/news.js', 'public/js/client/ui/news.js', 'public/js/client/battle-pad.js', 'public/js/client/ui/padnav.js',
    // 第69回: 技の ならび（弱い じゅん）・お気に入りの ならびかえ・フィールドの 回復／回復以外・L・R で 種類
    'public/js/shared/skill-sort.js', 'public/js/shared/fieldskills.js', 'public/js/client/ui/r69-css.js', 'public/js/client/input.js',
    // 第71回: 命令の 一覧に 出さない 技（cmdOff）・覚えた技の 種類ごとの タブ
    'public/js/shared/cmd-off.js', 'public/js/shared/skill-view.js',
    // 第111回 A班: 戦いの 中で 作戦・技の「オートで 使う／使わない」を かえる（返事の 文）
    'public/js/shared/world/tactics.js',
    // 第78回 3-6: メニューの かんたん表示
    'public/js/shared/menu-view.js',
    // 第35回 B: かくし要素の ヒント（町の 人・本だな・宝箱の メモ・仲間の「はなす」）
    'public/js/shared/data/secret-hints.js',
    // 第80回 E班: ボスに 負けた 時の ヒント・もう一度いどむ
    'public/js/shared/data/boss-hints.js', 'public/js/shared/world/boss-hints.js',
    // 第5章 Step 5（B: 戦い・品）: 星読みの里の まわりと 思い出の迷宮の 魔物・ノクトの影（職業の まね・きずなくだき）・里の 店・迷宮の 宝箱・影の王
    'public/js/shared/data/monsters-hoshiyomi.js', 'public/js/shared/data/abilities-hoshiyomi.js', 'public/js/shared/data/items-hoshiyomi.js',
    'public/js/shared/data/encounters-hoshiyomi.js', 'public/js/shared/data/companions-hoshiyomi.js', 'public/js/shared/battle-nocto.js', 'public/js/client/battle-nocto.js',
    // 第5章 Step 6・7（B: 戦い・品）: 根の島と 大地の神殿の 魔物・ノクト（1回目。かげぶんしん・地われ・手をのばす）・ハネノの ランク9の 店・神殿の 宝箱・みんなが くれる 品・天空のきょ兵
    'public/js/shared/data/monsters-earth.js', 'public/js/shared/data/abilities-earth.js', 'public/js/shared/data/items-earth.js',
    'public/js/shared/data/encounters-earth.js', 'public/js/shared/data/companions-earth.js', 'public/js/shared/battle-earth.js', 'public/js/client/battle-earth.js',
    // 第5章 Step 9（B9: ノクト本気・ソリトゥス）: ノクト（本気）・魔王ソリトゥス（ひとりにする・よびかける・きずなを食べる・家族の きずな技）・ボスの 品・仲間の ノクト
    'public/js/shared/data/monsters-final.js', 'public/js/shared/data/abilities-final.js', 'public/js/shared/data/items-final.js',
    'public/js/shared/data/encounters-final.js', 'public/js/shared/data/companions-castle.js', 'public/js/shared/battle-final.js', 'public/js/client/battle-final.js',
    // 第5章 Step 8（B8: 影の城の 戦い・品）: 風・炎・水の 階の 魔物・3人の まぼろし（風のかべ・かげ火の力・水かさ）・影の城の 宝箱・まぼろしの 品・れん金
    'public/js/shared/data/monsters-phantom.js', 'public/js/shared/data/abilities-phantom.js', 'public/js/shared/data/items-castle.js',
    'public/js/shared/data/encounters-phantom.js', 'public/js/shared/data/companions-phantom.js', 'public/js/shared/battle-phantom.js', 'public/js/client/battle-phantom.js',
    // 第2部 第6章 Step 1・2（B: 戦い・品）: 千年前・時の祠・時の遺跡の 魔物・サンドクロック（砂が落ちきると…）・ギアドン（まき戻し）・ランク10の 店・宝箱・ミナモ
    'public/js/shared/data/monsters-past.js', 'public/js/shared/data/abilities-past.js', 'public/js/shared/data/items-past.js', 'public/js/shared/data/shops-past.js',
    'public/js/shared/data/encounters-past.js', 'public/js/shared/data/companions-past.js', 'public/js/shared/battle-ch6.js', 'public/js/client/battle-ch6.js',
    // 第2部 第6章 Step 3・4（B: 戦い・品）: 星めぐりの古道の 魔物・星くいのよる鳥（星くい）・ペンデュラ（時のふりこ）・古道の 宝箱
    'public/js/shared/data/monsters-road.js', 'public/js/shared/data/abilities-road.js', 'public/js/shared/data/items-road.js', 'public/js/shared/data/encounters-road.js',
    'public/js/shared/data/companions-road.js', 'public/js/shared/battle-road.js', 'public/js/client/battle-road.js',
    // 第2部 第6章 Step 5（B: 戦い・品）: 止まった時計塔の 魔物・カリヨン（時のかね）・時計塔の 宝箱・ゲストの リオン
    'public/js/shared/data/monsters-tokei.js', 'public/js/shared/data/abilities-tokei.js', 'public/js/shared/data/items-tokei.js', 'public/js/shared/data/encounters-tokei.js',
    'public/js/shared/data/companions-tokei.js', 'public/js/shared/battle-tokei.js', 'public/js/client/battle-tokei.js',
    // 第2部 第6章 Step 6（B: 戦い・品）: 時計塔 6〜10階の 魔物・ゼンマイ（2だん）・リオンの けいこ・時のまぼろし・宝箱・第6章クリアの 武器・ぜんまい馬
    'public/js/shared/data/monsters-tokei6.js', 'public/js/shared/data/abilities-tokei6.js', 'public/js/shared/data/items-tokei6.js', 'public/js/shared/data/encounters-tokei6.js',
    'public/js/shared/data/companions-tokei6.js', 'public/js/shared/data/vehicles-tokei.js', 'public/js/shared/battle-tokei6.js', 'public/js/shared/world/tokei-phantom.js',
    'public/js/client/battle-tokei6.js',
    // 第2部 第7章 第1幕（B: 戦い・品）: 手下の 魔物・ウツボきょうだい・オクタリア・ゲストの カリム・神殿の 宝箱・時をこえる手紙の ごほうび
    'public/js/shared/data/monsters-c7.js', 'public/js/shared/data/abilities-c7.js', 'public/js/shared/data/items-c7.js', 'public/js/shared/data/encounters-c7.js',
    'public/js/shared/data/companions-c7.js', 'public/js/shared/battle-c7.js', 'public/js/client/battle-c7.js',
    // 第2部 第7章 第2幕（B: 戦い・品）: 手下の 魔物・ジョリーホック号・ホック船長・ゲストの カイ・灯台の 宝箱・時をこえる手紙の ごほうび・島の 店
    'public/js/shared/data/monsters-c7s.js', 'public/js/shared/data/abilities-c7s.js', 'public/js/shared/data/items-c7s.js', 'public/js/shared/data/encounters-c7s.js',
    'public/js/shared/data/companions-c7s.js', 'public/js/shared/battle-c7s.js', 'public/js/client/battle-c7s.js',
    // 第2部 第7章 第3幕（B: 戦い・品）: 手下の 魔物・いばらの魔女マレフィナ（黒い 竜）・カイの影・氷の竜の城の 宝箱・時をこえる手紙の ごほうび・雪の 村の 店
    'public/js/shared/data/monsters-c7i.js', 'public/js/shared/data/abilities-c7i.js', 'public/js/shared/data/items-c7i.js', 'public/js/shared/data/encounters-c7i.js',
    'public/js/shared/data/companions-c7i.js', 'public/js/shared/battle-c7i.js', 'public/js/client/battle-c7i.js',
    // 第2部 第8章 第1幕（B: 戦い・品）: 手下の 魔物・オウムのイアゴン・大臣ジャハール（コブラ・魔人）・月の王宮の 地下迷宮の 宝箱・時をこえる手紙の ごほうび
    'public/js/shared/data/monsters-c8a.js', 'public/js/shared/data/abilities-c8a.js', 'public/js/shared/data/items-c8a.js', 'public/js/shared/data/encounters-c8a.js',
    'public/js/shared/data/companions-c8a.js', 'public/js/shared/battle-c8a.js', 'public/js/client/battle-c8a.js',
    // 第2部 第8章 第2幕（B: 戦い・品）: 手下の 魔物・ペイニックと パニクル・よみの王ハデロス・よみの 海底神殿の 宝箱・時をこえる手紙の ごほうび
    'public/js/shared/data/monsters-c8b.js', 'public/js/shared/data/abilities-c8b.js', 'public/js/shared/data/items-c8b.js', 'public/js/shared/data/encounters-c8b.js',
    'public/js/shared/data/companions-c8b.js', 'public/js/shared/battle-c8b.js', 'public/js/client/battle-c8b.js',
    // 第2部 第8章 第3幕（B: 戦い・品）: 手下の 魔物・マジカメック・初代大魔王クッパード・くろがねの 空中ようさいの 宝箱・時をこえる手紙の ごほうび
    'public/js/shared/data/monsters-c8c.js', 'public/js/shared/data/abilities-c8c.js', 'public/js/shared/data/items-c8c.js', 'public/js/shared/data/encounters-c8c.js',
    'public/js/shared/data/companions-c8c.js', 'public/js/shared/battle-c8c.js', 'public/js/client/battle-c8c.js',
    // 第2部 第8章 第4幕（B: 戦い・品）: 手下の 魔物・時の門番フリーゾン・心の ためし・ソリトゥスの 本当の すがた・時のはざまの 宝箱・負けた 時の ヒントの 文
    'public/js/shared/data/monsters-c8r.js', 'public/js/shared/data/abilities-c8r.js', 'public/js/shared/data/items-c8r.js', 'public/js/shared/data/encounters-c8r.js',
    'public/js/shared/data/companions-c8r.js', 'public/js/shared/data/boss-hints-c8r.js', 'public/js/shared/battle-c8r.js', 'public/js/client/battle-c8r.js',
    // 第81回: 全滅で へる お金が 少なく なる アクセサリー（へそくりのさいふ・金庫番のお守り）
    'public/js/shared/data/items-r81.js',
    // 第37回 A: サファラ闘技場（ランク戦の 3連戦・王者・ごほうび・かけ試合・王者のかべ）
    'public/js/shared/data/arena.js', 'public/js/shared/data/story-arena.js', 'public/js/shared/data/monsters-arena.js', 'public/js/shared/data/abilities-arena.js',
    'public/js/shared/data/items-arena.js', 'public/js/shared/data/encounters-arena.js', 'public/js/shared/battle-arena.js', 'public/js/shared/world/arena.js',
    'public/js/client/ui/arena.js',
    // 第5章 Step 9（A9: てっぺんと エンディング）: 星のない広間・ノクト（本気）と ソリトゥスの 台本・エンディング・クリアの あと
    'public/js/shared/data/story-castle-top.js', 'public/js/shared/maps/castle-top.js',
    // 第2部 第6章 Step 1・2（A: 世界と物語）: 6つ目の星・時のほこら・時の砂時計・千年前のミドリナ地方・星の木・泉の里・リオン・時のいせき
    'public/js/shared/data/story-ch6.js', 'public/js/shared/data/items-ch6-key.js', 'public/js/shared/maps/ch6.js', 'public/js/shared/maps/past.js',
    'public/js/shared/maps/toki-shrine.js', 'public/js/shared/maps/toki-ruin.js', 'public/js/shared/maps/toki-ruin-rows.js', 'public/js/shared/world/time-glass.js', 'public/js/shared/world/time-glass-use.js',
    'public/js/client/time-shift.js',
    // 第2部 第6章 Step 3・4（A: 世界と物語）: 星読みの社・星めぐりの古道・ミナモの星読み・ペンデュラと カナタの 台本・より道
    'public/js/shared/data/story-ch6b.js', 'public/js/shared/data/sidequests-ch6.js', 'public/js/shared/data/items-ch6-side.js',
    'public/js/shared/maps/hoshimichi.js', 'public/js/shared/maps/hoshimichi-rows.js', 'public/js/shared/maps/ch6-side.js', 'public/js/shared/world/star-sight.js',
    // 第2部 第6章 Step 5（A: 世界と物語）: 星の塔の かね・止まった時計塔・リオン・カリヨンの 台本・星読みの しおり・トキネの砂時計のかざり
    'public/js/shared/data/story-ch6c.js', 'public/js/shared/data/sidequests-ch6c.js', 'public/js/shared/data/items-ch6c.js',
    'public/js/shared/maps/tokei.js', 'public/js/shared/maps/tokei-rows.js', 'public/js/shared/maps/ch6c-side.js', 'public/js/shared/world/tokei.js', 'public/js/shared/world/tokei-use.js',
    // 第2部 第6章 Step 6（A: 世界と物語）: 時計塔の 6〜10階・ゼンマイの 台本・てっぺん・第6章クリア・リオンの剣のけいこ
    'public/js/shared/data/story-ch6d.js', 'public/js/shared/data/sidequests-ch6d.js',
    'public/js/shared/maps/tokei-high.js', 'public/js/shared/maps/tokei-high-rows.js', 'public/js/shared/world/tokei-gear.js',
    // 第2部 第7章 Step 1・2（A: 世界と物語）: 千年前の コガネ地方・緑の王国・みどりの水の神殿・カリム・水の魔女マーレの 台本・時をこえる手紙
    'public/js/shared/data/story-c7.js', 'public/js/shared/data/sidequests-c7.js', 'public/js/shared/data/items-c7-key.js', 'public/js/shared/data/shops-c7.js',
    'public/js/shared/maps/c7.js', 'public/js/shared/maps/c7-field.js', 'public/js/shared/maps/c7-kingdom-rows.js',
    'public/js/shared/maps/c7-temple.js', 'public/js/shared/maps/c7-temple-rows.js', 'public/js/shared/maps/c7-flags.js',
    // 第2部 第7章 Step 3・4（A: 世界と物語）: 千年前の クモイの 海・ナギの村・しずむ前の島の灯台・カイ・かぎ手の船長フックスの 台本・時をこえる手紙
    'public/js/shared/data/story-c7s.js', 'public/js/shared/data/sidequests-c7s.js', 'public/js/shared/data/shops-c7s.js',
    'public/js/shared/maps/c7s-sea.js', 'public/js/shared/maps/c7s-village-rows.js', 'public/js/shared/maps/c7s-light.js', 'public/js/shared/maps/c7s-light-rows.js', 'public/js/shared/maps/c7s-flags.js',
    // 第2部 第7章 Step 5・6（A: 世界と物語）: 千年前の シロガネ地方・白雪の里・氷の竜の城・カイの影・いばらの魔女マレフィナの 台本・時をこえる手紙
    'public/js/shared/data/story-c7i.js', 'public/js/shared/data/sidequests-c7i.js', 'public/js/shared/data/shops-c7i.js',
    'public/js/shared/maps/c7i-snow.js', 'public/js/shared/maps/c7i-village-rows.js', 'public/js/shared/maps/c7i-castle.js', 'public/js/shared/maps/c7i-castle-rows.js', 'public/js/shared/maps/c7i-flags.js',
    // 第2部 第8章 第1幕（A: 世界と物語）: 緑の王国・月の王宮の地下迷宮・大臣ジャハールと オウムのイアゴンの 台本・王女ナディア・時をこえる手紙
    'public/js/shared/data/story-c8.js', 'public/js/shared/data/sidequests-c8a.js',
    'public/js/shared/maps/c8.js', 'public/js/shared/maps/c8a-field.js', 'public/js/shared/maps/c8a-palace.js', 'public/js/shared/maps/c8a-palace-rows.js', 'public/js/shared/maps/c8a-flags.js',
    'public/js/client/render/c8a-npc-art.js', 'public/js/client/render/tiles-c8a.js',
    // 第2部 第8章 第2幕（A: 世界と物語）: 千年前の クモイの 海・うずしおの岩場・よみの海底神殿・よみの王ハデロスと ペイニックと パニクルの 台本・時をこえる手紙
    'public/js/shared/data/story-c8b.js', 'public/js/shared/data/sidequests-c8b.js',
    'public/js/shared/maps/c8b-sea.js', 'public/js/shared/maps/c8b-temple.js', 'public/js/shared/maps/c8b-temple-rows.js', 'public/js/shared/maps/c8b-flags.js',
    'public/js/client/render/c8b-npc-art.js', 'public/js/client/render/tiles-c8b.js',
    // 第2部 第8章 第3幕（A: 世界と物語）: 千年前の ミドリナ地方・森の いかりと 残がい・くろがねの空中要塞・初代大魔王クッパードと マジカメックの 台本・時をこえる手紙
    'public/js/shared/data/story-c8c.js', 'public/js/shared/data/sidequests-c8c.js',
    'public/js/shared/maps/c8c-field.js', 'public/js/shared/maps/c8c-fort.js', 'public/js/shared/maps/c8c-fort-rows.js', 'public/js/shared/maps/c8c-flags.js',
    'public/js/client/render/c8c-npc-art.js', 'public/js/client/render/tiles-c8c.js',
    // 第2部 第8章 第4幕（A: 世界と物語）: 時の広間・4つの つばさと 心の ためし・時の門番・最後の 回廊・さいごの 場所・エンディング
    'public/js/shared/data/story-c8r.js',
    'public/js/shared/maps/c8r.js', 'public/js/shared/maps/c8r-hall.js', 'public/js/shared/maps/c8r-wings.js', 'public/js/shared/maps/c8r-floor.js',
    'public/js/shared/maps/c8r-rows.js', 'public/js/shared/maps/c8r-flags.js', 'public/js/shared/maps/c8r-field.js', 'public/js/shared/world/c8r-steps.js',
    'public/js/client/render/c8r-npc-art.js', 'public/js/client/render/tiles-c8r.js',
    // 第38回 B: 超級職からの 職業レベルの 上限と 職業の試練（試練の番人・修行・師しょうのまぼろし・しょうごう）
    'public/js/shared/data/job-trials.js', 'public/js/shared/data/story-trials.js', 'public/js/shared/data/monsters-trial.js',
    'public/js/shared/world/job-trials.js', 'public/js/shared/battle-trial.js', 'public/js/client/ui/job-trials.js',
    // 第39回 C: お仕事いらい板の たのまれごと（劇場の空調・おみやげ屋・料理大会・消えた教会のかね・鉱山トロッコの線路）
    'public/js/shared/data/sidequests-family.js', 'public/js/shared/maps/family-quests.js', 'public/js/shared/data/items-family.js', 'public/js/shared/data/vehicles-family.js', 'public/js/shared/data/encounters-family.js', 'public/js/client/render/family-art.js',
    // 第41回: お仕事いらい板を ふやす（歌のステージ・こわれた橋・子ども野球・名物動画・宿の大そうじ・手品ショー）
    'public/js/shared/data/sidequests-work.js', 'public/js/shared/maps/work-quests.js', 'public/js/shared/data/fq-common.js', 'public/js/shared/maps/fq-kit.js', 'public/js/client/render/work-art.js',
    // 第65回 D2: お仕事いらい 12〜17（星まつりの天気・自由研究・大岩・魔物サーカス・お笑い大会・からくりゲーム）
    'public/js/shared/data/sidequests-work2.js', 'public/js/shared/maps/work-quests2.js', 'public/js/client/render/work2-art.js',
    // 第68回 D班: お仕事いらい 18〜23
    'public/js/shared/data/sidequests-work3.js', 'public/js/shared/maps/work-quests3.js', 'public/js/client/render/work3-art.js',
    // 第73回 D班: お仕事いらい 24〜26・千年前の 緑の王国の より道 2つ
    'public/js/shared/data/sidequests-work4.js', 'public/js/shared/maps/work-quests4.js', 'public/js/client/render/work4-art.js',
    'public/js/shared/data/sidequests-c8d.js', 'public/js/shared/maps/c8d-side.js',
    // 第74回 D班: お仕事いらい 27〜29・千年前の クモイの 海の より道 2つ
    'public/js/shared/data/sidequests-work5.js', 'public/js/shared/maps/work-quests5.js', 'public/js/client/render/work5-art.js',
    'public/js/shared/data/sidequests-c8bd.js', 'public/js/shared/maps/c8bd-side.js',
    // 第75回 D班: お仕事いらい 30〜32・千年前の ミドリナの より道 2つ
    'public/js/shared/data/sidequests-work6.js', 'public/js/shared/maps/work-quests6.js', 'public/js/client/render/work6-art.js',
    'public/js/shared/data/sidequests-c8cd.js', 'public/js/shared/maps/c8cd-side.js',
    // 第80回 D班: お仕事いらい 33〜35・より道「時をこえる手紙の、最後の1通」
    'public/js/shared/data/sidequests-work7.js', 'public/js/shared/maps/work-quests7.js', 'public/js/client/render/work7-art.js',
    'public/js/shared/data/sidequests-c8rd.js', 'public/js/shared/maps/c8rd-side.js',
    // 第90回 Z班: 第3部の 下じき（章の まとめ・名前の 約束。かりの c9a-stub.js は A・B を 合わせた 時に 消した）
    'public/js/shared/data/story-c9.js', 'public/js/shared/maps/c9a-flags.js',
    // 第50回 N4: 困っている人（まだ 受けていない たのまれごとの お知らせ）
    'public/js/shared/data/subquest-hints.js', 'public/js/client/ui/subquest-hints.js', 'public/js/shared/data/quest-offers.js', 'public/js/client/quest-eyes.js', 'public/js/client/render/map-marks.js', 'public/js/client/ui/casino-fx.js',
    // 第51回 B: 家族のけいじ板
    'public/js/shared/world/family-board.js', 'public/js/client/ui/family-board.js',
    // 第51回 F: 幻の職業の 条件・記録・幻の書
    'public/js/shared/data/phantom.js', 'public/js/shared/world/phantom.js', 'public/js/client/ui/phantom-book.js',
    // 第66回 C班: 伝説の職業（総理大臣・会長・働き方改革の星・あの方）
    'public/js/shared/data/abilities-r66c.js', 'public/js/shared/data/hirameki-r66c.js', 'public/js/shared/battle-r66c.js', 'public/js/client/render/battlefx-r66c.js',
    // 第67回 A班: モンスター闘技場（建物・受付の 人・受付の 画面・チーム選び）
    'public/js/shared/maps/monarena-a.js', 'public/js/shared/data/story-monarena-a.js', 'public/js/client/ui/monarena.js', 'public/js/client/ui/monarena-team.js',
    // 第67回 B班: モンスター闘技場（ランク戦・家族の 登録チームとの 対戦・魔物だけの 戦い）
    'public/js/shared/data/monarena.js', 'public/js/shared/world/monarena.js', 'public/js/shared/battle-monarena.js',
    // 第67回 C班: モンスター闘技場の その場の 対戦（リアルタイムの 家族対戦）
    'public/js/shared/world/monarena-live.js', 'public/js/client/ui/monarena-live.js',
    // 第70回: 作れる 魔物から 選ぶ（配合の さがし表）
    'public/js/shared/breed-finder.js', 'public/js/shared/breed-calc.js',
    // 第72回: 元気玉（みんなの HPを 集める）
    'public/js/shared/battle-genki.js',
    // 第76回: 装備の もとの 強さ（くらべる まど）・お仕事いらい板の 大きな はり紙
    'public/js/shared/gear-base.js', 'public/js/client/ui/equip-compare.js', 'public/js/client/ui/paper-pop.js',
    // 第78回: 冒険のしおり
    'public/js/shared/world/shiori.js', 'public/js/client/ui/shiori.js', 'public/js/client/ui/r78-shiori-css.js',
    // 第78回: ゲストの 強さの きまり
    'public/js/shared/guest-rule.js',
    // 第78回 3-10: 家族ミッション・家族の記録
    'public/js/shared/data/missions.js', 'public/js/shared/world/missions.js', 'public/js/client/ui/missions.js', 'public/js/client/ui/r78-mission-css.js',
    // 第88回 G1班: 作品を 思い出す 装備の しくみ・YAIBA・スーパー宝貝
    'public/js/shared/data/works.js', 'public/js/shared/data/gear-sets.js', 'public/js/shared/data/items-r88.js', 'public/js/shared/data/items-r88-kit.js',
    'public/js/shared/data/items-r88-yaiba.js', 'public/js/shared/data/items-r88-houshin.js', 'public/js/shared/data/abilities-r88.js',
    'public/js/shared/gear-r88.js', 'public/js/shared/gear-r88-view.js', 'public/js/shared/battle-r88.js', 'public/js/client/render/battlefx-r88.js',
    // 第88回 G2班: スレイヤーズ・烈火の炎
    'public/js/shared/data/items-r88-slayers.js', 'public/js/shared/data/items-r88-rekka.js',
    'public/js/shared/data/gear-fx.js',
    // 第88回 G4班: 作品の ガチャガチャ・七つの玉・竜神の ほこら・試練の ごほうび
    'public/js/shared/data/gacha-r88.js', 'public/js/shared/world/gacha-r88.js', 'public/js/shared/maps/gacha-r88.js', 'public/js/client/ui/gacha-r88.js',
    // 第88回 G3班: まぼろしの回廊（とびら・ライバルの まぼろし）
    'public/js/shared/data/rivals-r88.js', 'public/js/shared/data/story-rivals-r88.js', 'public/js/shared/rivals-r88.js', 'public/js/shared/battle-rival-r88.js',
    'public/js/shared/battle-rival-fx-r88.js', 'public/js/shared/world/rivals-r88.js', 'public/js/shared/maps/rivals-r88.js', 'public/js/client/ui/rivals-r88.js',
    'public/js/client/render/boards-r88.js',
    // 第88回 絵B班: 顔に なる ムチ・ツメ・オノ・ブーメラン・やりの 絵
    'public/js/client/render/hero-gear-looks-r88b.js',
    // 第88回 G7班: 犬夜しゃ・ゆう☆遊☆白書
    'public/js/shared/data/items-r88-inuyasha.js', 'public/js/shared/data/items-r88-yuhaku.js',
    // 第88回 G8班: らんま1/2・じごく先生ぬ〜べ〜
    'public/js/shared/data/items-r88-ranma.js', 'public/js/shared/data/items-r88-nube.js',
    // 第88回 G10班: ナルト・きめつのやいば
    'public/js/shared/data/items-r88-naruto.js', 'public/js/shared/data/items-r88-kimetsu.js',
    // 第88回 G9班: ドラゴンボール・ワンピース・神龍の ねがい
    'public/js/shared/data/items-r88-dragonball.js', 'public/js/shared/data/items-r88-onepiece.js',
    'public/js/shared/data/shenron-r88.js', 'public/js/shared/world/shenron-r88.js',
    // 第88回 G11班: るろうに剣心・名探ていコナン・まじっく快と
    'public/js/shared/data/items-r88-kenshin.js', 'public/js/shared/data/items-r88-conan.js', 'public/js/shared/data/items-r88-kaito.js',
    // 第88回 G12班: ドラえもん・セーラームーン・聖はいの 台
    'public/js/shared/data/items-r88-doraemon.js', 'public/js/shared/data/items-r88-sailormoon.js', 'public/js/shared/world/grail-r88.js',
    // 第88回 G14班: 鋼のれん金術師・アナと雪の女王・第5のせいれいの 氷の石の台
    'public/js/shared/data/items-r88-hagaren.js', 'public/js/shared/data/items-r88-frozen.js', 'public/js/shared/world/frozen-r88.js',
    // 第88回 G15班: ダイの大冒険・ドラゴンクエスト（呪文を はね返す・動けなく する・光魔のつえ）
    'public/js/shared/data/items-r88-dai.js', 'public/js/shared/data/items-r88-dq.js', 'public/js/shared/battle-r88-dq.js',
    // 第88回 G13班: ハリー・ポッター・マリオ
    'public/js/shared/data/items-r88-harrypotter.js', 'public/js/shared/data/items-r88-mario.js',
    // 第88回 G16班: ポケモン（オボンのみ・いのちのたま）
    'public/js/shared/data/items-r88-pokemon.js', 'public/js/shared/battle-r88-pokemon.js',
    // 第88回 G19班: SPY×FAMILY・オリジナルの 職業（変装のマスク）
    'public/js/shared/data/items-r88-spyfamily.js', 'public/js/shared/data/items-r88-original.js', 'public/js/shared/battle-r88-g19.js',
    // 第88回 G18班: はなかっぱ・おしり探てい・暴れんぼう将軍・3年B組
    'public/js/shared/data/items-r88-kids.js', 'public/js/shared/data/items-r88-jidai.js',
    // 第88回 G17班: フリーレン・さいきくすお（服従のてんびん・鏡れん華の そろい）
    'public/js/shared/data/items-r88-frieren.js', 'public/js/shared/data/items-r88-saiki.js', 'public/js/shared/battle-r88-fr.js',
    // 第88回 絵A班: 作品の 顔に なる 剣の 絵
    'public/js/client/render/hero-gear-looks-r88a.js',
    // 第88回 絵C班: 作品の つえの 新しい 形の 絵
    'public/js/client/render/hero-gear-looks-r88c.js',
    // 第90回 A班: 第3部 第1章 第1幕「星ふるえの夜」（台本・マップ・光の輪・絵）
    'public/js/shared/data/story-c9a.js', 'public/js/shared/maps/c9a.js', 'public/js/shared/maps/c9a-rows.js', 'public/js/shared/maps/c9a-cave.js',
    'public/js/shared/maps/c9a-forest.js', 'public/js/shared/maps/c9a-field.js', 'public/js/shared/maps/c9a-light.js', 'public/js/shared/world/c9a-steps.js',
    'public/js/client/c9a-light.js', 'public/js/client/render/tiles-c9a.js', 'public/js/client/render/c9a-npc-art.js',
    // 第90回 B班: 第3部 第1章 第1幕（魔物・星の子・3人組と スイトール1号・ホシモリの ためし・品・ヒント・絵・背景・えんしゅつ）
    'public/js/shared/data/monsters-c9a.js', 'public/js/shared/data/abilities-c9a.js', 'public/js/shared/data/encounters-c9a.js', 'public/js/shared/data/companions-c9a.js',
    'public/js/shared/data/items-c9a.js', 'public/js/shared/data/boss-hints-c9a.js', 'public/js/shared/battle-c9a.js', 'public/js/client/battle-c9a.js',
    'public/js/client/render/c9a-art.js', 'public/js/client/render/c9a-bg.js', 'public/js/client/render/battlefx-c9a.js',
    // 第90回 F班: 第3部 第1章 第1幕の 曲
    'public/js/client/audio-c9a.js',
    // 第90回 D班: お仕事いらい 36〜38・より道「星ふるえで、まいごになった物」
    'public/js/shared/data/sidequests-work8.js', 'public/js/shared/maps/work-quests8.js', 'public/js/client/render/work8-art.js',
    'public/js/shared/data/sidequests-c9ad.js', 'public/js/shared/maps/c9ad-side.js',
    // 第91回 A班: 第3部 第1章 第2幕「鉱山の底の先」（名前の 約束・台本・マップ・明かりを 広げる 探検・絵）
    'public/js/shared/maps/c9b-flags.js', 'public/js/shared/data/story-c9b.js', 'public/js/shared/maps/c9b.js', 'public/js/shared/maps/c9b-rows.js',
    'public/js/shared/maps/c9b-under.js', 'public/js/shared/maps/c9b-light.js', 'public/js/shared/world/c9b-steps.js',
    'public/js/client/c9b-light.js', 'public/js/client/render/tiles-c9b.js', 'public/js/client/render/c9b-npc-art.js',
    // 第91回 F班: 第3部 第1章 第2幕の 曲
    'public/js/client/audio-c9b.js',
    // 第91回 B班: 第3部 第1章 第2幕（魔物・スピカの てらす・デデドン大王と 皿・品・ヒント・絵・背景・えんしゅつ）
    'public/js/shared/data/monsters-c9b.js', 'public/js/shared/data/abilities-c9b.js', 'public/js/shared/data/encounters-c9b.js',
    'public/js/shared/data/companions-c9b.js', 'public/js/shared/data/items-c9b.js', 'public/js/shared/data/boss-hints-c9b.js', 'public/js/shared/battle-c9b.js',
    'public/js/client/battle-c9b.js', 'public/js/client/render/c9b-art.js', 'public/js/client/render/c9b-bg.js', 'public/js/client/render/battlefx-c9b.js',
    // 第92回 A班: 第3部 第1章 第3幕「さかさのピラミッド」（名前の 約束・台本・マップ・川下り・さかさの 台と ふきぬけ・絵）
    'public/js/shared/maps/c9c-flags.js', 'public/js/shared/data/story-c9c.js', 'public/js/shared/maps/c9c.js', 'public/js/shared/maps/c9c-rows.js',
    'public/js/shared/maps/c9c-flip.js', 'public/js/shared/world/c9c-steps.js',
    'public/js/client/c9c-view.js', 'public/js/client/render/tiles-c9c.js', 'public/js/client/render/c9c-npc-art.js',
    // 第92回 B班: 第3部 第1章 第3幕（魔物・ナゾカケと なぞの たね・ヒックリカエール2号・品・ヒント・絵・背景・えんしゅつ）
    'public/js/shared/data/monsters-c9c.js', 'public/js/shared/data/abilities-c9c.js', 'public/js/shared/data/riddles-c9c.js',
    'public/js/shared/data/encounters-c9c.js', 'public/js/shared/data/companions-c9c.js', 'public/js/shared/data/items-c9c.js', 'public/js/shared/data/boss-hints-c9c.js',
    'public/js/shared/battle-c9c.js', 'public/js/client/battle-c9c.js', 'public/js/client/render/c9c-art.js', 'public/js/client/render/c9c-bg.js', 'public/js/client/render/battlefx-c9c.js',
    // 第92回 D班: お仕事いらい 39〜41・より道「大王の、大きなランタン」「まいごの、もぐら兵」
    'public/js/shared/data/sidequests-work9.js', 'public/js/shared/maps/work-quests9.js', 'public/js/client/render/work9-art.js',
    'public/js/shared/data/sidequests-c9bd.js', 'public/js/shared/maps/c9bd-side.js',
    // 第92回 F班: 第3部 第1章 第3幕の 曲
    'public/js/client/audio-c9c.js',
    // 第93回 F班: 第3部 第1章 第4幕の 曲
    'public/js/client/audio-c9d.js',
    // 第93回 A班: 第3部 第1章 第4幕「星のはかば」（名前の 約束・台本・マップ・スピカと ふた手に）
    'public/js/shared/maps/c9d-flags.js', 'public/js/shared/data/story-c9d.js', 'public/js/shared/maps/c9d.js', 'public/js/shared/maps/c9d-rows.js',
    'public/js/shared/maps/c9d-lane.js', 'public/js/shared/world/c9d-steps.js',
    'public/js/client/c9d-view.js', 'public/js/client/render/tiles-c9d.js', 'public/js/client/render/c9d-npc-art.js',
    // 第93回 B班: 第3部 第1章 第4幕（魔物・スピカの 星のうた・あそびたい魔人 ムウ・品・ヒント・絵・背景・えんしゅつ）
    'public/js/shared/data/monsters-c9d.js', 'public/js/shared/data/abilities-c9d.js',
    'public/js/shared/data/encounters-c9d.js', 'public/js/shared/data/companions-c9d.js', 'public/js/shared/data/items-c9d.js', 'public/js/shared/data/boss-hints-c9d.js',
    'public/js/shared/battle-c9d.js', 'public/js/client/battle-c9d.js', 'public/js/client/render/c9d-art.js', 'public/js/client/render/c9d-bg.js', 'public/js/client/render/battlefx-c9d.js',
    // 第94回 D班: お仕事いらい 42・43・より道「ながされた、おもちゃのいかだ」「ムウとムウムウの、あそび道具」
    'public/js/shared/data/sidequests-work10.js', 'public/js/shared/maps/work-quests10.js', 'public/js/client/render/work10-art.js',
    'public/js/shared/data/sidequests-c9cd.js', 'public/js/shared/maps/c9cd-side.js',
    // 第94回 F班: 第3部 第2章 第1幕の 曲
    'public/js/client/audio-c10a.js',
    // 第94回 A班: 第3部 第2章 第1幕「赤と緑」（名前の 約束・章の まとめ）
    'public/js/shared/maps/c10a-flags.js', 'public/js/shared/data/story-c10.js', 'public/js/shared/data/story-c10a.js',
    'public/js/shared/maps/c10a.js', 'public/js/shared/maps/c10a-rows.js', 'public/js/shared/world/c10a-steps.js',
    'public/js/client/c10a-view.js', 'public/js/client/render/tiles-c10a.js', 'public/js/client/render/c10a-npc-art.js',
    // 第94回 B班: 第3部 第2章 第1幕（魔物・2人の 中ボス・品・ヒント・絵・背景・えんしゅつ。c10a-names-b.js は A班が 消す かりの 置き場）
    'public/js/shared/data/monsters-c10a.js', 'public/js/shared/data/abilities-c10a.js',
    'public/js/shared/data/encounters-c10a.js', 'public/js/shared/data/companions-c10a.js', 'public/js/shared/data/items-c10a.js', 'public/js/shared/data/boss-hints-c10a.js',
    'public/js/shared/battle-c10a.js', 'public/js/client/battle-c10a.js', 'public/js/client/render/c10a-art.js', 'public/js/client/render/c10a-bg.js', 'public/js/client/render/battlefx-c10a.js',
    // 第95回 A班: 第3部 第2章 第2幕「青と白」（世界と 物語）
    'public/js/shared/maps/c10b-flags.js', 'public/js/shared/data/story-c10b.js', 'public/js/shared/maps/c10b.js', 'public/js/shared/maps/c10b-rows.js',
    'public/js/shared/world/c10b-steps.js', 'public/js/shared/maps/c10b-sneak.js', 'public/js/client/c10b-view.js', 'public/js/client/render/tiles-c10b.js', 'public/js/client/render/c10b-npc-art.js',
    // 第95回 B班: 第3部 第2章 第2幕（魔物・2人の 中ボス・品・ヒント・絵・背景・えんしゅつ。c10b-names-b.js は A班が 消す かりの 置き場）
    'public/js/shared/data/monsters-c10b.js', 'public/js/shared/data/abilities-c10b.js',
    'public/js/shared/data/encounters-c10b.js', 'public/js/shared/data/companions-c10b.js', 'public/js/shared/data/items-c10b.js', 'public/js/shared/data/boss-hints-c10b.js',
    'public/js/shared/battle-c10b.js', 'public/js/client/battle-c10b.js', 'public/js/client/render/c10b-art.js', 'public/js/client/render/c10b-bg.js', 'public/js/client/render/battlefx-c10b.js',
    // 第95回 F班: 第3部 第2章 第2幕の 曲
    'public/js/client/audio-c10b.js',
    // 第97回 A班: 第3部 第2章 第3幕「紫と、うばわれた音」（世界と 物語）
    'public/js/shared/maps/c10c-flags.js', 'public/js/shared/data/story-c10c.js', 'public/js/shared/maps/c10c.js', 'public/js/shared/maps/c10c-rows.js',
    'public/js/shared/world/c10c-steps.js', 'public/js/client/c10c-view.js', 'public/js/client/render/tiles-c10c.js', 'public/js/client/render/c10c-npc-art.js',
    // 第97回 B班: 第3部 第2章 第3幕（魔物・たいさ・アルゴル・品・ヒント・絵・背景・えんしゅつ。c10c-names-b.js は A班が 消す かりの 置き場）
    'public/js/shared/data/monsters-c10c.js', 'public/js/shared/data/abilities-c10c.js',
    'public/js/shared/data/encounters-c10c.js', 'public/js/shared/data/companions-c10c.js', 'public/js/shared/data/items-c10c.js', 'public/js/shared/data/boss-hints-c10c.js',
    'public/js/shared/battle-c10c.js', 'public/js/client/battle-c10c.js', 'public/js/client/render/c10c-art.js', 'public/js/client/render/c10c-bg.js', 'public/js/client/render/battlefx-c10c.js',
    // 第97回 F班: 第3部 第2章 第3幕の 曲
    'public/js/client/audio-c10c.js',
    // 第99回 A班: 第3部 第2章 第4幕「金の音と、星の橋」（世界と 物語）
    'public/js/shared/maps/c10d-flags.js', 'public/js/shared/data/story-c10d.js', 'public/js/shared/maps/c10d.js', 'public/js/shared/maps/c10d-rows.js',
    'public/js/shared/world/c10d-steps.js', 'public/js/client/c10d-view.js', 'public/js/client/render/tiles-c10d.js', 'public/js/client/render/c10d-npc-art.js',
    // 第99回 B班: 第3部 第2章 第4幕（門の 番人・ミラーレ・品・ヒント・絵・背景・えんしゅつ。c10d-names-b.js は A班が 消した）
    'public/js/shared/data/monsters-c10d.js', 'public/js/shared/data/abilities-c10d.js',
    'public/js/shared/data/encounters-c10d.js', 'public/js/shared/data/items-c10d.js', 'public/js/shared/data/boss-hints-c10d.js',
    'public/js/shared/battle-c10d.js', 'public/js/client/battle-c10d.js', 'public/js/client/render/c10d-art.js', 'public/js/client/render/c10d-bg.js', 'public/js/client/render/battlefx-c10d.js',
    // 第99回 F班: 第3部 第2章 第4幕の 曲
    'public/js/client/audio-c10d.js',
    // 第100回 A班: 第3部 第3章 第1幕「星の船と、星座の島」（世界と 物語）
    'public/js/shared/maps/c11a-flags.js', 'public/js/shared/data/story-c11.js', 'public/js/shared/data/story-c11a.js', 'public/js/shared/data/constellations-c11a.js',
    'public/js/shared/maps/c11a.js', 'public/js/shared/maps/c11a-rows.js', 'public/js/shared/world/c11a-steps.js', 'public/js/client/c11a-view.js',
    'public/js/client/render/tiles-c11a.js', 'public/js/client/render/c11a-npc-art.js',
    // 第102回 A班: 第3部 第3章 第2幕「月の都と、名前のランプ」（世界と 物語）
    'public/js/shared/maps/c11b-flags.js', 'public/js/shared/data/story-c11b.js', 'public/js/shared/maps/c11b.js', 'public/js/shared/maps/c11b-rows.js',
    'public/js/shared/world/c11b-steps.js', 'public/js/client/c11b-view.js', 'public/js/client/render/tiles-c11b.js', 'public/js/client/render/c11b-npc-art.js',
    // 第103回 A班: 第3部 第3章 第3幕「はかりの回ろうと、ふたつの光」（世界と 物語）
    'public/js/shared/maps/c11c-flags.js', 'public/js/shared/data/story-c11c.js', 'public/js/shared/maps/c11c.js', 'public/js/shared/maps/c11c-rows.js',
    'public/js/shared/world/c11c-steps.js', 'public/js/client/c11c-view.js', 'public/js/client/render/tiles-c11c.js', 'public/js/client/render/c11c-npc-art.js',
    // 第104回 A班: 第3部 第3章 第4幕「かがやきの女王と、八つめの音」（世界と 物語）
    'public/js/shared/maps/c11d-flags.js', 'public/js/shared/data/story-c11d.js', 'public/js/shared/maps/c11d.js', 'public/js/shared/maps/c11d-rows.js',
    'public/js/shared/world/c11d-steps.js', 'public/js/client/c11d-view.js', 'public/js/client/render/tiles-c11d.js', 'public/js/client/render/c11d-npc-art.js',
    // 第120回 A班: 第4部 第1章 第1幕「流れついた手紙」（世界と 物語）・お仕事いらい 44〜46（かりの 戦い c12a-stub.js は まとめた 時に 消した）
    'public/js/shared/maps/c12a-names.js', 'public/js/shared/data/story-c12a.js', 'public/js/shared/maps/c12a.js', 'public/js/shared/maps/c12a-rows.js',
    'public/js/client/render/c12a-npc-art.js',
    'public/js/shared/data/sidequests-work11.js', 'public/js/shared/maps/work-quests11.js',
    // 第121回 A班: 第4部 第1章 第2幕「大うずの帯」（世界と 物語）・お仕事いらい 47〜49
    'public/js/shared/maps/c12b-flags.js', 'public/js/shared/maps/c12b-names.js', 'public/js/shared/data/story-c12b.js', 'public/js/shared/maps/c12b.js',
    'public/js/shared/maps/c12b-rows.js', 'public/js/client/render/c12b-npc-art.js', 'public/js/client/render/tiles-c12b.js', 'public/js/shared/data/items-c12b-key.js',
    'public/js/shared/data/sidequests-work12.js', 'public/js/shared/maps/work-quests12.js',
    // 第122回 A班: 第4部 第1章 第3幕「水をためる国」（世界と 物語）・お仕事いらい 50〜52
    'public/js/shared/maps/c12c-flags.js', 'public/js/shared/maps/c12c-names.js', 'public/js/shared/data/story-c12c.js', 'public/js/shared/maps/c12c.js',
    'public/js/shared/maps/c12c-rows.js', 'public/js/client/render/c12c-npc-art.js', 'public/js/client/render/tiles-c12c.js',
    'public/js/shared/data/sidequests-work13.js', 'public/js/shared/maps/work-quests13.js',
    // 第123回 A班: 第4部 第1章 第4幕「みなもとの約束」（世界と 物語）・お仕事いらい 53〜55
    'public/js/shared/maps/c12d-flags.js', 'public/js/shared/maps/c12d-names.js', 'public/js/shared/data/story-c12d.js', 'public/js/shared/maps/c12d.js',
    'public/js/shared/maps/c12d-rows.js', 'public/js/client/render/c12d-npc-art.js', 'public/js/client/render/tiles-c12d.js', 'public/js/shared/data/items-c12d-key.js',
    'public/js/shared/data/sidequests-work14.js', 'public/js/shared/maps/work-quests14.js',
    // 第124回 A班: 第4部 第2章 第1幕「食べ物の国」（世界と 物語）・第2章の 下じき・お仕事いらい 56〜58（かりの 戦い c13a-stub.js は B班が 本物を 入れた 時に 消した）
    'public/js/shared/maps/c13a-flags.js', 'public/js/shared/maps/c13-flags.js', 'public/js/shared/maps/c13a-names.js', 'public/js/shared/maps/c13a-rows.js',
    'public/js/shared/maps/c13a.js', 'public/js/shared/data/story-c13a.js', 'public/js/shared/data/story-c13.js', 'public/js/shared/data/c13-kingdoms.js',
    'public/js/client/render/c13a-npc-art.js', 'public/js/client/render/tiles-c13a.js', 'public/js/shared/data/items-c13a-key.js',
    'public/js/shared/data/sidequests-work15.js', 'public/js/shared/maps/work-quests15.js',
    // 第125回 A班: 第4部 第2章 第2幕「明かりの国」（世界と 物語）・先回りクエスト「朝日のかけら」・お仕事いらい 59〜61（かりの 戦い c13b-stub.js は 第2幕 B班が 本物を 入れた 時に 消した）
    'public/js/shared/maps/c13b-flags.js', 'public/js/shared/maps/c13b-names.js', 'public/js/shared/maps/c13b-rows.js', 'public/js/shared/maps/c13b.js',
    'public/js/shared/data/story-c13b.js', 'public/js/client/render/c13b-npc-art.js', 'public/js/client/render/tiles-c13b.js', 'public/js/shared/data/items-c13b-key.js',
    'public/js/shared/data/sidequests-work16.js', 'public/js/shared/maps/work-quests16.js',
    // 第126回 A班: 第4部 第2章 第3幕「風の国」（世界と 物語）・先回りクエスト「金のくつ」・お仕事いらい 62〜64（かりの 戦い c13c-stub.js は 第3幕 B班が 消した）
    'public/js/shared/maps/c13c-flags.js', 'public/js/shared/maps/c13c-names.js', 'public/js/shared/maps/c13c-rows.js', 'public/js/shared/maps/c13c.js',
    'public/js/shared/data/story-c13c.js', 'public/js/client/render/c13c-npc-art.js', 'public/js/client/render/tiles-c13c.js', 'public/js/shared/data/items-c13c-key.js',
    'public/js/shared/data/sidequests-work17.js', 'public/js/shared/maps/work-quests17.js',
    // 第127回 A班: 第4部 第2章 第4幕「四つの王の約束」（世界と 物語）・出会いクエスト「ハーベスタの、子ども会議」（quests-v2）・お仕事いらい 65〜67（かりの 戦い c13d-stub.js は 第4幕 B班が 消した）
    'public/js/shared/maps/c13d-flags.js', 'public/js/shared/maps/c13d-names.js', 'public/js/shared/maps/c13d-rows.js', 'public/js/shared/maps/c13d.js',
    'public/js/shared/data/story-c13d.js', 'public/js/client/render/c13d-npc-art.js', 'public/js/client/render/tiles-c13d.js',
    // 第140回 A班: 第4部 第3章 第1幕「霧の向こう」（世界と 物語・おみやげ集め）
    'public/js/shared/maps/c14a-flags.js', 'public/js/shared/maps/c14a-names.js', 'public/js/shared/maps/c14a-rows.js', 'public/js/shared/maps/c14a.js',
    'public/js/shared/data/story-c14.js', 'public/js/shared/data/story-c14a.js', 'public/js/shared/data/story-c14a-gifts.js', 'public/js/shared/data/encounters-c14a-gift.js',
    'public/js/client/render/c14a-npc-x.js', 'public/js/client/render/tiles-c14ax.js',
    // 第146回 A班: 第2幕
    'public/js/shared/maps/c14b-flags.js', 'public/js/shared/maps/c14b-names.js', 'public/js/shared/maps/c14b-rows.js', 'public/js/shared/maps/c14b-folk.js', 'public/js/shared/maps/c14b.js',
    'public/js/shared/data/story-c14b.js', 'public/js/shared/data/story-c14b-fair.js', 'public/js/shared/data/encounters-c14b-fair.js', 'public/js/shared/world/qv-scenes-c14b.js',
    'public/js/client/render/c14b-npc-x.js', 'public/js/client/render/tiles-c14bx.js',
    // 第147回 A役: 第4部 第3章 第3幕
    'public/js/shared/maps/c14c-names.js', 'public/js/shared/maps/c14c-rows.js', 'public/js/shared/maps/c14c.js', 'public/js/shared/data/story-c14c.js', 'public/js/shared/world/qv-scenes-c14c.js',
    'public/js/shared/maps/c14d-flags.js', 'public/js/shared/maps/c14d-names.js', 'public/js/shared/maps/c14d-rows.js', 'public/js/shared/maps/c14d-folk.js', 'public/js/shared/maps/c14d.js', 'public/js/shared/data/story-c14d.js', 'public/js/shared/data/story-c14d-guests.js', 'public/js/shared/data/story-c14d-deep.js', 'public/js/shared/data/story-c14d-folk.js', 'public/js/shared/world/qv-scenes-c14d.js', 'public/js/client/render/c14d-npc-x.js', // 第148回 A役
    'public/js/client/c14c-view.js', 'public/js/client/render/c14c-npc-x.js', 'public/js/client/render/tiles-c14cx.js',
    // 第151回: 第5部 第1章 第2幕（物語の 係）
    // 第173回: 第6部 第1章 第1幕（c18a）
    ...['maps/c18b-flags', 'maps/c18b-names', 'maps/c18b-rows', 'maps/c18b', 'data/c18b-objective', 'data/story-c18b-kit', 'data/story-c18b'].concat(['maps/c18b-people', 'maps/c18b-spots', 'data/c18b-sees', 'maps/c18b-play', 'data/story-c18b-call', 'data/story-c18b-bin', 'data/story-c18b-side', 'data/story-c18b-play'].filter((f) => existsSync(new URL(`../public/js/shared/${f}.js`, import.meta.url)))).map((f) => `public/js/shared/${f}.js`), // 第2幕（c18b）
    ...['maps/c18c-flags', 'maps/c18c-names', 'maps/c18c-rows', 'maps/c18c', 'maps/c18c-people', 'maps/c18c-spots', 'maps/c18c-play', 'data/c18c-objective', 'data/c18c-sees', 'data/c18c-battle', 'data/story-c18c', 'data/story-c18c-kit', 'data/story-c18c-guest', 'data/story-c18c-home', 'data/story-c18c-window', 'data/story-c18c-top', 'data/story-c18c-side', 'data/story-c18c-play', 'world/c18c-play', 'battle-c18c'].filter((f) => existsSync(new URL(`../public/js/shared/${f}.js`, import.meta.url))).map((f) => `public/js/shared/${f}.js`), // 第3幕（c18c）
    ...['maps/c18d-flags', 'maps/c18d-names', 'maps/c18d-rows', 'maps/c18d', 'maps/c18d-people', 'maps/c18d-spots', 'maps/c18d-play', 'data/c18d-objective', 'data/c18d-sees', 'data/story-c18d', ...['kit', 'doors', 'out', 'nest', 'trunk', 'top', 'side', 'yori'].map((k) => `data/story-c18d-${k}`), 'maps/c18d-nests', 'data/monsters-c18d', 'data/abilities-c18d', 'data/encounters-c18d', 'data/companions-c18d', 'data/boss-hints-c18d', 'data/items-c18d', 'battle-c18d'].filter((f) => existsSync(new URL(`../public/js/shared/${f}.js`, import.meta.url))).map((f) => `public/js/shared/${f}.js`), // 第4幕（c18d）
    ...['maps/c19a-flags', 'maps/c19a-names', 'maps/c19a-rows', 'maps/c19a', 'maps/c19a-people', 'maps/c19a-looks', 'maps/c19a-decor', 'c19a-rules', 'world/c19a-play', 'data/c19a-objective', 'data/c19a-sees', 'data/story-c19a', ...['kit', 'tane', 'ame', 'kaeri', 'side', 'yori'].map((k) => `data/story-c19a-${k}`), 'data/monsters-c19a', 'data/abilities-c19a', 'data/encounters-c19a', 'data/companions-c19a', 'data/boss-hints-c19a', 'data/items-c19a', 'battle-c19a'].filter((f) => existsSync(new URL(`../public/js/shared/${f}.js`, import.meta.url))).map((f) => `public/js/shared/${f}.js`), // 第2章 第1幕（c19a）
    ...['maps/c19b-flags', 'maps/c19b-names', 'maps/c19b-rows', 'maps/c19b', 'maps/c19b-people', 'maps/c19b-looks', 'maps/c19b-decor', 'c19b-rules', 'world/c19b-play', 'world/hand19', 'data/c19b-objective', 'data/c19b-sees', 'data/story-c19b', ...['kit', 'oto', 'kem', 'owari', 'side', 'yori'].map((k) => `data/story-c19b-${k}`), 'data/monsters-c19b', 'data/abilities-c19b', 'data/encounters-c19b', 'data/companions-c19b', 'data/boss-hints-c19b', 'data/items-c19b', 'battle-c19b'].map((f) => `public/js/shared/${f}.js`).concat('public/js/client/c19b-play.js', 'public/js/client/c19b-te.js').filter((f) => existsSync(new URL(`../${f}`, import.meta.url))), // 第2章 第2幕（c19b）
    ...['maps/c18a-flags', 'maps/c18a-names', 'maps/c18a-rows', 'maps/c18a', 'maps/c18a-spots', 'maps/c18a-people', 'data/c18a-objective', 'data/story-c18a', 'data/story-c18a-kit', 'data/story-c18a-in', 'data/story-c18a-side', 'data/gift18', 'world/fuura-fly', 'world/wind18'].map((f) => `public/js/shared/${f}.js`),
    // 第159回: 第3章 第4幕（c17d）
    ...['maps/c17d-flags', 'maps/c17d-names', 'maps/c17d', 'data/c17d-objective', 'data/story-c17d', 'world/together'].map((f) => `public/js/shared/${f}.js`), 'public/js/client/ui/together.js', 'public/js/client/ui/title17.js',
    ...['c16side', 'maps/c16side', 'data/quests-c16', 'data/quests-c16-scripts', 'data/story-c16-finds', 'world/qv-scenes-c16side', 'maps/c15b-flags', 'maps/c15b-names', 'maps/c15b', 'data/story-c15b', 'world/qv-scenes-c15b', 'world/qv-scenes-c15b2', 'data/quests-c15b', 'data/quests-c15b-scripts', 'data/items-c15b', 'maps/c15c-flags', 'maps/c15c-names', 'maps/c15c', 'data/story-c15c', 'data/c15c-crew', 'world/qv-scenes-c15c', 'world/qv-scenes-c15c2', 'world/qv-scenes-c15c3', 'world/qv-scenes-c15c4', 'data/quests-c15c', 'data/quests-c15c-scripts', 'drum-talk', 'maps/c15d-flags', 'maps/c15d-names', 'maps/c15d', 'data/story-c15d', 'data/c15d-crew', 'world/qv-scenes-c15d', 'maps/c17a-flags', 'maps/c17a-names', 'maps/c17a-tiles', 'maps/c17a-rows', 'maps/c17a', 'data/c17a-objective', 'data/story-c17a', 'world/qv-scenes-c17a', 'maps/c17b-flags', 'maps/c17b-names', 'maps/c17b-tiles', 'maps/c17b-rows', 'maps/c17b', 'data/c17b-objective', 'data/story-c17b', 'world/qv-scenes-c17b', 'maps/c17c-flags', 'maps/c17c-names', 'maps/c17c-tiles', 'maps/c17c-rows', 'maps/c17c', 'data/c17c-objective', 'data/story-c17c', 'world/qv-scenes-c17c', 'maps/c16b-flags', 'maps/c16c-flags', 'maps/c16b-names', 'maps/c16c-names', 'maps/c16b', 'maps/c16c', 'data/c16bc-objective', 'data/story-c16b', 'data/story-c16c', 'world/pass16', 'world/pass-table16', 'world/qv-scenes-c16b', 'world/qv-scenes-c16c', 'maps/c16d-flags', 'maps/c16d-names', 'maps/c16d-rows', 'maps/c16d', 'data/c16d-objective', 'data/story-c16d', 'world/qv-scenes-c16d'].map((f) => `public/js/shared/${f}.js`),
    'public/js/shared/data/sidequests-work18.js', 'public/js/shared/maps/work-quests18.js',
    // より道 2.0（攻めの クエスト。出会い・手配書・先回りの わく）
    'public/js/shared/data/quests-v2.js', 'public/js/shared/data/quests-v2-c14c.js', 'public/js/shared/data/quests-v2-scripts.js', 'public/js/shared/data/qv-items.js', 'public/js/shared/data/qv-monsters.js',
    'public/js/shared/data/qv-encounters.js', 'public/js/shared/maps/quests-v2.js', 'public/js/shared/world/quests-v2.js', 'public/js/client/ui/quests-v2.js', 'public/js/client/render/qv-art.js',
    // 第142回 Q: 町や 洞窟に 入ると 始まる サブクエスト 12こ（docs/plan-r142-quests.md）
    'public/js/shared/data/quests-b.js', 'public/js/shared/data/quests-b-talk.js', 'public/js/shared/data/quests-b-scripts.js', 'public/js/shared/world/qv-scenes.js', 'public/js/shared/world/qv-scenes-a.js', 'public/js/shared/world/qv-scenes-b.js',
    'public/js/client/qv-scene-view.js',
    // 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1。J1 の 6こ）
    'public/js/shared/data/job-quests.js', 'public/js/shared/data/job-quests-scripts.js', 'public/js/shared/data/jq-items.js', 'public/js/shared/data/jq-monsters.js',
    'public/js/shared/data/jq-encounters.js', 'public/js/shared/maps/job-quests.js',
    // 職業クエスト 2.0 の 2回目の 6こ（J2）
    'public/js/shared/data/job-quests2-scripts.js', 'public/js/shared/maps/job-quests2.js', 'public/js/shared/data/abilities-jq.js', 'public/js/shared/data/jq-kit.js',
    // 職業クエスト 2.0 の 3回目の 4こ（J3）
    'public/js/shared/data/job-quests3-scripts.js', 'public/js/shared/data/job-quests-play.js', 'public/js/shared/data/jq-puzzles.js', 'public/js/shared/maps/job-quests3.js',
    // 第101回 F班: 第3部 第3章 第1幕の 曲
    'public/js/client/audio-c11a.js',
    // 第102回 F班: 第3部 第3章 第2幕の 曲
    'public/js/client/audio-c11b.js',
    // 第103回 F班: 第3部 第3章 第3幕の 曲
    'public/js/client/audio-c11c.js',
    // 第104回 F班: 第3部 第3章 第4幕の 曲
    'public/js/client/audio-c11d.js',
    // 第4部 F班: 第4部 第1章 第1幕の 曲
    'public/js/client/audio-c12a.js',
    // 第4部 F班: 第4部 第1章 第2幕の 曲
    'public/js/client/audio-c12b.js',
    // 第4部 F班: 第4部 第1章 第3幕の 曲
    'public/js/client/audio-c12c.js',
    // 第4部 F班: 第4部 第1章 第4幕の 曲
    'public/js/client/audio-c12d.js',
    // 第4部 F班: 第4部 第2章 第1幕の 曲
    'public/js/client/audio-c13a.js',
    // 第4部 F班: 第4部 第2章 第2幕の 曲
    'public/js/client/audio-c13b.js',
    // 第4部 F班: 第4部 第2章 第3幕の 曲
    'public/js/client/audio-c13c.js',
    // 第4部 F班: 第4部 第2章 第4幕の 曲
    'public/js/client/audio-c13d.js',
    // 第4部 F班: 第4部 第3章 第1幕の 曲と 笛の 合図
    'public/js/client/audio-c14a.js', 'public/js/client/sfx-c14a.js',
    // 第4部 F班: 第4部 第3章 第2幕の 曲と 場面の 音
    'public/js/client/audio-c14b.js', 'public/js/client/sfx-c14b.js',
    'public/js/client/audio-c14c.js', 'public/js/client/audio-c14d.js',
    // 第5部 F班: 第1章 第1幕の 曲
    'public/js/client/audio-c15a.js', 'public/js/client/audio-c15b.js', 'public/js/client/audio-c15c.js', 'public/js/client/audio-c15d.js', 'public/js/client/audio-c16a.js', 'public/js/client/audio-c16bc.js', 'public/js/client/audio-c16d.js', 'public/js/client/audio-c17ab.js', 'public/js/client/audio-c17cd.js',
    // 第6部: 第1章 第1幕の 曲
    'public/js/client/audio-c18a.js', 'public/js/client/sfx-c18a.js', 'public/js/client/audio-c18b.js', 'public/js/client/audio-c18c.js', 'public/js/client/sfx-c18c.js', 'public/js/client/audio-c18d.js', 'public/js/client/sfx-c18d.js', 'public/js/client/sfx-c19a.js', 'public/js/client/audio-c19a.js', 'public/js/client/music-rain19.js', 'public/js/client/audio-c19b.js', 'public/js/client/sfx-c19b.js',
    // 第101回 B班: 第3部 第3章 第1幕（魔物・星座のけもの・いかり船長・品・ヒント・絵・背景・えんしゅつ。かりの 置き場 c11a-names-b.js は A班が 消した）
    'public/js/shared/data/monsters-c11a.js', 'public/js/shared/data/abilities-c11a.js',
    'public/js/shared/data/encounters-c11a.js', 'public/js/shared/data/companions-c11a.js', 'public/js/shared/data/items-c11a.js', 'public/js/shared/data/boss-hints-c11a.js',
    'public/js/shared/battle-c11a.js', 'public/js/client/battle-c11a.js', 'public/js/client/render/c11a-art.js', 'public/js/client/render/c11a-bg.js', 'public/js/client/render/battlefx-c11a.js',
    // 第102回 B班: 第3部 第3章 第2幕（魔物・ランプの番人・月のむかえ オボロ・よびかける・品・ヒント・絵・背景・えんしゅつ。かりの c11b-names-b.js は 合わせた 時に 消した）
    'public/js/shared/data/monsters-c11b.js', 'public/js/shared/data/abilities-c11b.js',
    'public/js/shared/data/encounters-c11b.js', 'public/js/shared/data/companions-c11b.js', 'public/js/shared/data/items-c11b.js', 'public/js/shared/data/boss-hints-c11b.js',
    'public/js/shared/battle-c11b.js', 'public/js/client/battle-c11b.js', 'public/js/client/render/c11b-art.js', 'public/js/client/render/c11b-bg.js', 'public/js/client/render/battlefx-c11b.js',
    // 第103回 B班: 第3部 第3章 第3幕（魔物・バラバラン3号・近衛の隊長エース・アルゴルにたのむ・品・ヒント・絵・背景・えんしゅつ。かりの 置き場 c11c-names-b.js は 合わせた 時に 消した）
    'public/js/shared/data/monsters-c11c.js', 'public/js/shared/data/abilities-c11c.js',
    'public/js/shared/data/encounters-c11c.js', 'public/js/shared/data/companions-c11c.js', 'public/js/shared/data/items-c11c.js', 'public/js/shared/data/boss-hints-c11c.js',
    'public/js/shared/battle-c11c.js', 'public/js/client/battle-c11c.js', 'public/js/client/render/c11c-art.js', 'public/js/client/render/c11c-bg.js', 'public/js/client/render/battlefx-c11c.js',
    // 第104回 B班: 第3部 第3章 第4幕（塔の 魔物・鏡と月の使い・かがやきの女王ポラリス・手をつなぐ・八つの音・品・ヒント・絵・背景・えんしゅつ。かりの 置き場 c11d-names-b.js は 合わせた 時に 消した）
    'public/js/shared/data/monsters-c11d.js', 'public/js/shared/data/abilities-c11d.js',
    'public/js/shared/data/encounters-c11d.js', 'public/js/shared/data/companions-c11d.js', 'public/js/shared/data/items-c11d.js', 'public/js/shared/data/boss-hints-c11d.js',
    'public/js/shared/battle-c11d.js', 'public/js/client/battle-c11d.js', 'public/js/client/render/c11d-art.js', 'public/js/client/render/c11d-bg.js', 'public/js/client/render/battlefx-c11d.js',
    // 第4部 第1章 第1幕 B班（魔物・ポケット団・大ダコ・品・ヒント・絵・背景・えんしゅつ。かりの 置き場 c12a-names-b.js は A班が まとめた 時に 消した）
    'public/js/shared/data/monsters-c12a.js', 'public/js/shared/data/abilities-c12a.js',
    'public/js/shared/data/encounters-c12a.js', 'public/js/shared/data/companions-c12a.js', 'public/js/shared/data/items-c12a.js', 'public/js/shared/data/boss-hints-c12a.js',
    'public/js/shared/battle-c12a.js', 'public/js/client/battle-c12a.js', 'public/js/client/render/c12a-art.js', 'public/js/client/render/c12a-bg.js', 'public/js/client/render/battlefx-c12a.js',
    // 第4部 第1章 第2幕 B班（魔物・ヌルリと ニュルリ・海の魔女ウズーラ・品・ヒント・絵・背景・えんしゅつ）
    'public/js/shared/data/monsters-c12b.js', 'public/js/shared/data/abilities-c12b.js',
    'public/js/shared/data/encounters-c12b.js', 'public/js/shared/data/companions-c12b.js', 'public/js/shared/data/items-c12b.js', 'public/js/shared/data/boss-hints-c12b.js',
    'public/js/shared/battle-c12b.js', 'public/js/client/battle-c12b.js', 'public/js/client/render/c12b-art.js', 'public/js/client/render/c12b-bg.js', 'public/js/client/render/battlefx-c12b.js',
    // 第4部 第1章 第3幕 B班（魔物・バブルボーイ・ワイダムマシン・品・ヒント・絵・背景・えんしゅつ）
    'public/js/shared/data/monsters-c12c.js', 'public/js/shared/data/abilities-c12c.js',
    'public/js/shared/data/encounters-c12c.js', 'public/js/shared/data/companions-c12c.js', 'public/js/shared/data/items-c12c.js', 'public/js/shared/data/boss-hints-c12c.js',
    'public/js/shared/battle-c12c.js', 'public/js/client/battle-c12c.js', 'public/js/client/render/c12c-art.js', 'public/js/client/render/c12c-bg.js', 'public/js/client/render/battlefx-c12c.js',
    // 第4部 第1章 第4幕 B班（魔物・ポケット団 ふたたび・ガブリュウ・品・ヒント・絵・背景・えんしゅつ）
    'public/js/shared/data/monsters-c12d.js', 'public/js/shared/data/abilities-c12d.js',
    'public/js/shared/data/encounters-c12d.js', 'public/js/shared/data/companions-c12d.js', 'public/js/shared/data/items-c12d.js', 'public/js/shared/data/boss-hints-c12d.js',
    'public/js/shared/battle-c12d.js', 'public/js/client/battle-c12d.js', 'public/js/client/render/c12d-art.js', 'public/js/client/render/c12d-bg.js', 'public/js/client/render/battlefx-c12d.js',
    // 第4部 第2章 第1幕 B班（魔物・つまみぐい 3きょうだい・みどりの グリンチョ・品・ヒント・絵・背景・えんしゅつ。かりの 置き場 c13a-names-b.js は 第124回 A班が flags に うつして 消した）
    'public/js/shared/data/monsters-c13a.js', 'public/js/shared/data/abilities-c13a.js',
    'public/js/shared/data/encounters-c13a.js', 'public/js/shared/data/companions-c13a.js', 'public/js/shared/data/items-c13a.js', 'public/js/shared/data/boss-hints-c13a.js',
    'public/js/shared/battle-c13a.js', 'public/js/client/battle-c13a.js', 'public/js/client/render/c13a-art.js', 'public/js/client/render/c13a-bg.js', 'public/js/client/render/battlefx-c13a.js',
    // 第4部 第2章 第2幕 B班（魔物・城の門番 フランケボルト・夜の伯爵 ドラキュロン・朝日のかけら・品・ヒント・絵・背景・えんしゅつ。かりの 置き場 c13b-names-b.js は A班が flags に うつして 消した）
    'public/js/shared/data/monsters-c13b.js', 'public/js/shared/data/abilities-c13b.js',
    'public/js/shared/data/encounters-c13b.js', 'public/js/shared/data/companions-c13b.js', 'public/js/shared/data/items-c13b.js', 'public/js/shared/data/boss-hints-c13b.js',
    'public/js/shared/battle-c13b.js', 'public/js/client/battle-c13b.js', 'public/js/client/render/c13b-art.js', 'public/js/client/render/c13b-bg.js', 'public/js/client/render/battlefx-c13b.js',
    // 第4部 第2章 第3幕 B班（魔物・空とぶ猿の兵たち・西の魔女 ウエスティア・金のくつ・品・ヒント・絵・背景・えんしゅつ。かりの 置き場 c13c-names-b.js は A班が flags に うつしたら 消す）
    'public/js/shared/data/monsters-c13c.js', 'public/js/shared/data/abilities-c13c.js',
    'public/js/shared/data/encounters-c13c.js', 'public/js/shared/data/companions-c13c.js', 'public/js/shared/data/items-c13c.js', 'public/js/shared/data/boss-hints-c13c.js',
    'public/js/shared/battle-c13c.js', 'public/js/client/battle-c13c.js', 'public/js/client/render/c13c-art.js', 'public/js/client/render/c13c-bg.js', 'public/js/client/render/battlefx-c13c.js',
    // 第4部 第2章 第4幕 B班（魔物・ポケット団 さいごの 挑戦・ほしがりの影・四つの約束の腕輪・品・ヒント・絵・背景・えんしゅつ。かりの 置き場 c13d-names-b.js は 第127回 A班が flags に うつして 消した）
    'public/js/shared/data/monsters-c13d.js', 'public/js/shared/data/abilities-c13d.js',
    'public/js/shared/data/encounters-c13d.js', 'public/js/shared/data/companions-c13d.js', 'public/js/shared/data/items-c13d.js', 'public/js/shared/data/boss-hints-c13d.js',
    'public/js/shared/battle-c13d.js', 'public/js/client/battle-c13d.js', 'public/js/client/render/c13d-art.js', 'public/js/client/render/c13d-bg.js', 'public/js/client/render/battlefx-c13d.js',
    // 第4部 第3章 第1幕 B班（魔物 6・大ネズミのガブロク・笛吹きフエフキン・店の ランク 18・ヒント・背景・技の 絵）
    'public/js/shared/data/monsters-c14b.js', 'public/js/shared/data/abilities-c14b.js', 'public/js/shared/data/encounters-c14b.js', 'public/js/shared/data/companions-c14b.js', 'public/js/shared/data/items-c14b.js', 'public/js/shared/data/boss-hints-c14b.js',
    'public/js/shared/data/monsters-c14c.js', 'public/js/shared/data/abilities-c14c.js', 'public/js/shared/data/encounters-c14c.js', 'public/js/shared/data/companions-c14c.js', 'public/js/shared/data/boss-hints-c14c.js',
    'public/js/shared/data/monsters-c14d.js', 'public/js/shared/data/abilities-c14d.js', 'public/js/shared/data/encounters-c14d.js', 'public/js/shared/data/companions-c14d.js', 'public/js/shared/data/items-c14d.js', 'public/js/shared/data/boss-hints-c14d.js', 'public/js/shared/data/vehicles-c14d.js',
    'public/js/shared/battle-c14d.js', 'public/js/shared/wakeau-gear.js', 'public/js/client/battle-c14d.js', 'public/js/client/render/skfx-m7.js', 'public/js/client/render/skfx-m7-props.js', 'public/js/shared/maps/c14d-flags.js',
    'public/js/shared/battle-c14c.js', 'public/js/client/battle-c14c.js', 'public/js/client/render/skfx-m6.js', 'public/js/client/render/skfx-m6-props.js', 'public/js/shared/maps/c14c-flags.js',
    'public/js/shared/battle-c14b.js', 'public/js/client/battle-c14b.js', 'public/js/client/render/skfx-m5.js', 'public/js/client/render/skfx-m5-props.js', 'public/js/shared/maps/c14b-flags.js',
    // 第5部 第2章 第2幕・第3幕（魔物 8・ドロドン・モフ大王・見た目の 品・合わせの品・ヒント・技の 絵）
    ...['monsters', 'abilities', 'encounters', 'companions', 'items', 'boss-hints'].map((k) => `public/js/shared/data/${k}-c16bc.js`),
    'public/js/shared/battle-c16bc.js', 'public/js/client/battle-c16bc.js', 'public/js/client/render/skfx-m13.js', 'public/js/client/render/skfx-m13-props.js',
    // 第5部 第3章 第1幕（魔物 3・ピカピカン・ねむる森の 品・ヒント・技の 絵）
    ...['monsters', 'abilities', 'encounters', 'companions', 'items', 'boss-hints'].map((k) => `public/js/shared/data/${k}-c17a.js`),
    'public/js/shared/battle-c17.js', 'public/js/shared/battle-c17-kit.js', 'public/js/shared/battle-c17a.js', 'public/js/client/battle-c17.js', 'public/js/client/render/skfx-m15.js', 'public/js/client/render/skfx-m15-props.js',
    // 第5部 第3章 第2幕（魔物 4・カゾエール・ヒント・見た目の 品・技の 絵）
    ...['monsters', 'abilities', 'encounters', 'companions', 'items', 'boss-hints'].map((k) => `public/js/shared/data/${k}-c17b.js`),
    'public/js/shared/battle-c17b.js', 'public/js/client/render/skfx-m15b.js', 'public/js/client/render/skfx-m15b-props.js', 'public/js/client/render/skfx-m15-kit.js',
    // 第5部 第3章 第3幕（コヅツミ・ツマミーア・ヒント・ランク 25の 品・合わせの品・技の 絵）
    ...['monsters', 'abilities', 'encounters', 'companions', 'items', 'boss-hints'].map((k) => `public/js/shared/data/${k}-c17c.js`),
    ...['monsters', 'abilities', 'encounters', 'companions', 'items', 'boss-hints'].map((k) => `public/js/shared/data/${k}-c17d.js`),
    // 第6部 第1章 第1幕（魔物 6・錨鳴らし・船呑み・店の ランク 26・合わせの品・見た目の 品・ヒント・技の 絵）
    ...['monsters', 'abilities', 'encounters', 'companions', 'items', 'boss-hints'].flatMap((k) => ['a', 'b', 'c'].map((x) => `public/js/shared/data/${k}-c18${x}.js`)), // 第3幕 … 魔物 6・灯食い・ほころび・店の ランク 28 ／ 第2幕 … 魔物 6・綱切り・声集め・店の ランク 27
    'public/js/shared/battle-c18.js', 'public/js/shared/battle-c18a.js', 'public/js/client/battle-c18.js', 'public/js/client/render/skfx-m16.js', 'public/js/client/render/skfx-m16-props.js', 'public/js/shared/battle-c18b.js', 'public/js/client/render/skfx-m17.js', 'public/js/client/render/skfx-m17-props.js', 'public/js/client/battle-c18c.js', 'public/js/client/needle18.js', 'public/js/client/render/skfx-m18.js', 'public/js/client/render/skfx-m18-props.js', 'public/js/client/battle-c18d.js', 'public/js/client/render/skfx-m19.js', 'public/js/client/render/skfx-m19-props.js', 'public/js/client/battle-c19a.js', 'public/js/client/render/skfx-m20.js', 'public/js/client/render/skfx-m20-props.js', 'public/js/client/render/skfx-m20-mons.js',
    'public/js/shared/battle-c17c.js', 'public/js/client/render/skfx-m15c.js', 'public/js/client/render/skfx-m15c-props.js',
    'public/js/shared/battle-c17d.js', 'public/js/client/render/skfx-m15d.js', 'public/js/client/render/skfx-m15d-props.js', 'public/js/client/battle-c17d.js', 'public/js/shared/data/c17d-friends.js',
    // 第5部 第2章 第4幕（魔物 4・ヒエモエ・相棒の 助け・光る 森の 品・ヒント・技の 絵）
    ...['monsters', 'abilities', 'encounters', 'companions', 'items', 'boss-hints'].map((k) => `public/js/shared/data/${k}-c16d.js`),
    'public/js/shared/battle-c16d.js', 'public/js/shared/battle-pal16.js', 'public/js/client/battle-c16d.js', 'public/js/client/render/skfx-m14.js', 'public/js/client/render/skfx-m14-props.js',
    // 第5部 第2章 第1幕（魔物 6・ノボセ・店の ランク 22・見た目の 品・ヒント・技の 絵）
    ...['maps/c16a-names', 'maps/c16a-rows', 'maps/c16a', 'data/story-c16a', 'world/qv-scenes-c16a'].map((k) => `public/js/shared/${k}.js`), // 第156回: 第2章 第1幕の 世界と 物語
    ...['monsters', 'abilities', 'encounters', 'companions', 'items', 'boss-hints'].map((k) => `public/js/shared/data/${k}-c16a.js`),
    'public/js/shared/battle-c16a.js', 'public/js/client/battle-c16a.js', 'public/js/client/render/skfx-m12.js', 'public/js/client/render/skfx-m12-props.js', 'public/js/shared/maps/c16a-flags.js',
    // 第5部 第1章 第4幕（魔物 6・カゲバシリの長・大あごの王・店の ランク 21・見た目の 品・記念の 品・ヒント・技の 絵）
    ...['monsters', 'abilities', 'encounters', 'companions', 'items', 'boss-hints'].map((k) => `public/js/shared/data/${k}-c15d.js`),
    'public/js/shared/battle-c15d.js', 'public/js/client/battle-c15d.js', 'public/js/client/render/skfx-m11.js', 'public/js/client/render/skfx-m11-props.js',
// 第5部 第1章 第3幕（魔物 6・からくりおり・船長・店の ランク 20 の 終わり・見た目の 品・ヒント・技の 絵）
    ...['monsters', 'abilities', 'encounters', 'companions', 'items', 'boss-hints'].map((k) => `public/js/shared/data/${k}-c15c.js`),
    'public/js/shared/battle-c15c.js', 'public/js/client/battle-c15c.js', 'public/js/client/render/skfx-m10.js', 'public/js/client/render/skfx-m10-props.js',
// 第5部 第1章 第2幕（魔物 6・オオツバサ・ドスン・店の ランク 20 の つづき・見た目の 品・ヒント・技の 絵）
    'public/js/shared/data/monsters-c15b.js', 'public/js/shared/data/abilities-c15b.js', 'public/js/shared/data/encounters-c15b.js', 'public/js/shared/data/companions-c15b.js', 'public/js/shared/data/items-c15b.js', 'public/js/shared/data/boss-hints-c15b.js',
    'public/js/shared/battle-c15b.js', 'public/js/client/battle-c15b.js', 'public/js/client/render/skfx-m9.js', 'public/js/client/render/skfx-m9-props.js', 'public/js/shared/maps/c15b-flags.js',
    // 第5部 第1章 第1幕（魔物 8・大ガニ・ヤドロック・店の ランク 20・見た目の 品・ヒント・技の 絵）
    'public/js/shared/data/monsters-c15a.js', 'public/js/shared/data/abilities-c15a.js', 'public/js/shared/data/encounters-c15a.js', 'public/js/shared/data/companions-c15a.js', 'public/js/shared/data/items-c15a.js', 'public/js/shared/data/boss-hints-c15a.js',
    'public/js/shared/battle-c15a.js', 'public/js/client/battle-c15a.js', 'public/js/client/render/skfx-m8.js', 'public/js/client/render/skfx-m8-props.js', 'public/js/shared/maps/c15a-flags.js',
    'public/js/shared/data/monsters-c14a.js', 'public/js/shared/data/abilities-c14a.js',
    'public/js/shared/data/encounters-c14a.js', 'public/js/shared/data/companions-c14a.js', 'public/js/shared/data/items-c14a.js', 'public/js/shared/data/boss-hints-c14a.js',
    'public/js/shared/battle-c14a.js', 'public/js/client/battle-c14a.js', 'public/js/client/render/c14a-bg.js', 'public/js/client/render/skfx-m4.js', 'public/js/client/render/skfx-m4-props.js',
    // 第118回 R3 の メニューの CSS（client/ui/r118-css.js）・神殿の 段（shared/job-tier-view.js）は 第119回 R5・R6 で なくした
    // 第120回 Z班: 第4部の 下じき（名前の 約束・章の まとめ・店の ランク）
    'public/js/shared/maps/c12a-flags.js', 'public/js/shared/data/story-c12.js', 'public/js/shared/data/shop-rank.js',
  ];
  return list.map((f) => join(ROOT, f));
}

// kana: 'よみがな' は ひらがなのままで よい
const SKIP_BEFORE = /\bkana\s*:\s*['"`]?$/;

export function checkFile(file, opts = {}) {
  const src = readFileSync(file, 'utf8');
  const res = [];
  if (file.endsWith('.html')) {
    // <script> の 中は JS として 文字列だけ 見る（コメントは 見ない）
    const blank = src.replace(/(<script[^>]*>)([\s\S]*?)(<\/script>)/g, (m, a, body, c, at) => {
      const line0 = src.slice(0, at + a.length).split('\n').length - 1;
      for (const { s, line } of jsStrings(body)) if (JP.test(s)) for (const p of checkText(s, opts)) res.push({ line: line0 + line, text: s, ...p });
      return a + body.replace(/[^\n]/g, '') + c;
    });
    blank.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, '')).split('\n').forEach((l, k) => {
      const t = l.replace(/<[^>]*>/g, ' ');
      if (JP.test(t)) for (const p of checkText(t, opts)) res.push({ line: k + 1, text: t.trim(), ...p });
    });
    return res;
  }
  // よみがなの 表（ITEM_KANA = { … }）の 中は ひらがなのままで よい
  const lines = src.split('\n');
  const kanaBlock = new Set();
  lines.forEach((l, i) => {
    if (!/_KANA\s*=\s*\{\s*$/.test(l)) return;
    for (let j = i + 1; j < lines.length && !/^\};/.test(lines[j]); j++) kanaBlock.add(j + 1);
  });
  for (const { s, line } of jsStrings(src)) {
    if (!JP.test(s)) continue;
    const at = lines[line - 1] || '';
    if (kanaBlock.has(line)) {
      for (const p of checkText(s).filter((x) => x.kind === 'hard')) res.push({ line, text: s, ...p });
      continue;
    }
    const before = at.slice(0, Math.max(0, at.indexOf(s.slice(0, 8))));
    // 第114回 続き: ひらがなだけの 文字列（名前・よみ・ボタン）は kana を 見ない（fixKana も かえない）
    const kanaOk = !/[一-鿿]|\$\{…\}/.test(s);
    const probs = checkText(s, opts).filter((p) => !(SKIP_BEFORE.test(before) && p.kind !== 'hard') && !(kanaOk && p.kind === 'kana' && !p.btn));
    for (const p of probs) res.push({ line, text: s.length > 70 ? s.slice(0, 70) + '…' : s, ...p });
  }
  return res;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  if (args[0] === '--foreign') {
    const count = new Map();
    for (const f of gameFiles()) {
      const src = readFileSync(f, 'utf8');
      const strs = f.endsWith('.html') ? [{ s: src }] : jsStrings(src);
      for (const { s } of strs) for (const ch of s) if (isKanji(ch) && !SCHOOL_KANJI.includes(ch)) count.set(ch, (count.get(ch) || 0) + 1);
    }
    console.log([...count].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}${EXTRA_KANJI.includes(k) ? '' : '×'}:${v}`).join(' '));
    process.exit(0);
  }
  const only = args.filter((a) => !a.startsWith('--'));
  const files = only.length ? only.map((f) => join(process.cwd(), f)) : gameFiles();
  const summary = { mix: 0, hard: 0, space: 0, kana: 0 };
  const mixOnly = args.includes('--mix');
  for (const f of files) {
    const res = checkFile(f, { more: true }).filter((r) => !mixOnly || r.kind !== 'kana');
    if (!res.length) continue;
    if (!args.includes('--quiet')) console.log(`\n■ ${relative(ROOT, f)}`);
    for (const r of res) {
      summary[r.kind]++;
      if (!args.includes('--quiet')) console.log(`  ${r.line}: [${r.kind}${r.detail ? ' ' + r.detail : ''}] ${r.text.replace(/\n/g, '⏎')}`);
    }
  }
  console.log(`\nまぜ書き ${summary.mix}件 / むずかしすぎる漢字 ${summary.hard}件 / スペース ${summary.space}件 / ひらがなのまま（目安） ${summary.kana}件`);
  process.exit(summary.mix || summary.hard || summary.space ? 1 : 0);
}
