// セーブの ファイルを 読む・こわれていたら 控えから もどす（storage.js・savedir.js・main.js が 使う）
//
// ・save.json が 正しく 読めれば、それを 使う（ふつうは これだけ）
// ・読めない（とちゅうで 切れた・空っぽ・0バイト・ゼロだらけ・消えた）時は、
//   ひとつ前（save.json.bak）・30秒ごとの 控え（save-safe.json）・backups/ の 中から、
//   いちばん 新しい「正しい」物を 探して もどす
// ・こわれた ファイルは 捨てずに broken/ に のこす
// ・キャラが 1人も いない セーブは、控えに キャラが いれば「こわれた」と みなす
//   （ゲームの 中で 消した 時は deleted に しるしが のこるので、もどさない）
import fs from 'node:fs';
import path from 'node:path';
import { parseObject, patient, pause, keepBroken, writeSafe, readHeld, isLocked } from './datadir.js';

export const SAVE_FILE = 'save.json';
export const SAFE_FILE = 'save-safe.json';

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
// 正しい セーブか（だめなら null）
export function parseSave(text) {
  const d = parseObject(text);
  return d && isObj(d.characters) ? d : null;
}
const count = (o) => (isObj(o) ? Object.values(o).filter(Boolean).length : 0);
export const hasPeople = (d) => count(d?.characters) > 0;
const emptied = (d) => count(d?.deleted) > 0;

function readText(file) {
  try {
    return patient(() => fs.readFileSync(file, 'utf8'), { tries: 10, ms: 60 });
  } catch (e) {
    if (e?.code !== 'ENOENT') console.error(`セーブデータの読み込みに失敗: ${file}`, e.message);
    return null;
  }
}

// 控えの ファイル（新しい じゅん）
// ・ひとつ前（.bak）と 30秒ごとの 控えは、遊んで いる 間 ずっと 書きなおすので、いつも backups/ より 新しい。
//   ファイルの 時こくだけで くらべると、PC の 時計が くるって いた 日の 控えに もどって しまう
// ・今より 先の 時こくの 物は、時計が くるって いた 時の 物なので いちばん 後
export function backupFiles(dir, now = Date.now()) {
  const out = [];
  const add = (file, tier = 1) => {
    try {
      const st = fs.statSync(file);
      if (st.isFile() && st.size > 0) out.push({ file, at: st.mtimeMs, tier, off: st.mtimeMs > now + 60 * 60 * 1000 ? 1 : 0 });
    } catch { /* ない */ }
  };
  add(path.join(dir, `${SAVE_FILE}.bak`), 0);
  add(path.join(dir, SAFE_FILE), 0);
  let names = [];
  try {
    names = fs.readdirSync(path.join(dir, 'backups'));
  } catch { /* まだ ない */ }
  for (const n of names) if (/^save-.*\.json$/.test(n)) add(path.join(dir, 'backups', n));
  return out.sort((a, b) => a.tier - b.tier || a.off - b.off || b.at - a.at);
}

// セーブを 読む。だめなら 控えから もどす（save.json も 書きなおす）
// もどりち: { state, data, text, from, at, kept }
//   state: 'ok' … ふつう / 'new' … まだ セーブが ない / 'recovered' … 控えから もどした / 'lost' … こわれていて、控えも ない
//          'locked' … ほかの ソフトが つかんで いて 読めない（こわれては いないので、控えで 上書きしない。main.js は 終わる）
export function openSave(dir, { now = Date.now(), waitMs = 60000 } = {}) {
  const file = path.join(dir, SAVE_FILE);
  const first = readHeld(file, { waitMs });
  let text = first.text;
  if (text === null && isLocked(first)) return { state: 'locked', data: {}, text: '' };
  let data = text === null ? null : parseSave(text);
  if (!data && fs.existsSync(`${file}.bak`)) {
    // ほかの サーバーが ちょうど 書いている 時（まちがえて 2つ 起動した など）と まちがえない ように、少し まって もう一度
    pause(300);
    const again = readHeld(file, { waitMs });
    if (again.text === null && isLocked(again)) return { state: 'locked', data: {}, text: '' };
    text = again.text;
    data = text === null ? null : parseSave(text);
  }
  if (data && (hasPeople(data) || emptied(data))) return { state: 'ok', data, text };
  let good = null;
  for (const b of backupFiles(dir, now)) {
    const t = readText(b.file);
    const d = t === null ? null : parseSave(t);
    if (d && hasPeople(d)) {
      good = { data: d, text: t, from: b.file, at: b.at };
      break;
    }
  }
  // キャラが いない だけの 正しい セーブ（はじめたばかり）
  if (!good && data) return { state: 'ok', data, text };
  const exists = fs.existsSync(file);
  const bak = `${file}.bak`;
  if (!good && !exists && !fs.existsSync(bak)) return { state: 'new', data: {}, text: '' };
  // こわれた 物を のこす（ひとつ前も こわれていたら、それも）
  const kept = [];
  if (exists) kept.push(keepBroken(dir, file, { now, move: true }));
  if (fs.existsSync(bak) && !parseSave(readText(bak) ?? '')) kept.push(keepBroken(dir, bak, { now, move: true }));
  const res = { data: good?.data || {}, text: good?.text || '', from: good?.from || null, at: good?.at || 0, kept: kept.filter(Boolean) };
  if (!good) return { ...res, state: kept.length ? 'lost' : 'new' };
  try {
    writeSafe(file, good.text);
  } catch (e) {
    // 書けなくても、読んだ 物で 遊べる（つぎの セーブで 書く）
    console.error('控えからもどしたセーブを書けませんでした:', e.message);
  }
  return { ...res, state: 'recovered' };
}

// 黒い 画面・error-log.txt に 出す ことば（ふつうの 時は []）
export function openSaveLines(r) {
  const where = r.kept?.length ? [`  （こわれたファイルも捨てずに残してあります: ${r.kept.join('、')}）`] : [];
  if (r.state === 'recovered') {
    const d = new Date(r.at);
    const p = (n) => String(n).padStart(2, '0');
    const names = Object.values(r.data.characters).filter(Boolean).map((c) => `${c.name} Lv${c.level}`).join('、');
    return [`★ セーブのファイルが読めなかったので、${d.getMonth() + 1}月${d.getDate()}日 ${p(d.getHours())}:${p(d.getMinutes())} の控えからもどしました（${names}）`,
      `  （使った控え: ${r.from}）`, ...where];
  }
  if (r.state === 'locked') return ['★ ほかのソフト（ウイルス対策・バックアップなど）がセーブのファイルを使っていて、読めませんでした。セーブは消えていません。少し待ってから、もう一度起動してね'];
  if (r.state === 'lost') return ['★ セーブのファイルが読めず、控えも見つかりませんでした。遊び始める前に、この画面を写真にとって見せてください', ...where];
  return [];
}
