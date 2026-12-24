// 起動できなかった 時の たすけ（start.bat・start.command が、index.js が エラーで 止まった 時に よぶ）
// index.js を 通らずに、GitHub に 直った 新しい 版が ないか しらべて、あれば 入れる（セーブは そのまま）。
// 終わりの コード: 0 … 新しい 版を 入れた（もう一度 index.js を 動かす）／1 … 入れなかった
// （index.js に まちがいが あると、自動更新まで たどりつけず、ずっと 起動できない。それを ふせぐ ため。
//   このファイルは update.js と datadir.js だけを 使う。どちらも ゲームの ファイルを 読まない）
// index.js が 何も 書かずに 止まった（＝ 見はり役も 動けなかった）時は、同じ 版でも 入れなおし、だめなら 前の 版に もどす
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultDataDir, readConfig, parseObject } from './datadir.js';

// update.js も こわれて いる ことが ある（上書きの とちゅうで 電源が 切れた）。読めなければ、とって おいた 前の アプリを そのまま もどす
const updater = await import('./update.js').catch(() => ({}));
const checkAndUpdate = updater.checkAndUpdate || (async () => ({ status: 'error' }));
// 古い update.js と まざって いる 時（index.js の 説明）は、ふつうの 更新で 新しい 版に そろえる
const repairApp = updater.repairApp || (async (o) => ((await checkAndUpdate(o)).status === 'updated' ? 'updated' : putBack(o)));
function putBack({ root, dataDir, enabled }) {
  const src = path.join(dataDir, 'app-previous');
  if (enabled === false || !fs.existsSync(path.join(src, 'server', 'index.js'))) return null;
  const copy = (a, b) => {
    fs.mkdirSync(b, { recursive: true });
    for (const e of fs.readdirSync(a, { withFileTypes: true })) (e.isDirectory() ? copy : fs.copyFileSync)(path.join(a, e.name), path.join(b, e.name));
  };
  copy(src, root);
  return 'previous';
}
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.resolve(process.env.DATA_DIR || defaultDataDir());

const autoUpdateOn = () => readConfig(DATA_DIR).autoUpdate !== false;

// 見はり役（index.js）が さいごに 書いた 止まりかた（5分 いない）。ない … 見はり役が 動く 前に 止まった
function lastStop(dataDir, now = Date.now()) {
  try {
    const s = parseObject(fs.readFileSync(path.join(dataDir, 'last-stop.json'), 'utf8'));
    return s && Math.abs(now - s.at) < 5 * 60 * 1000 ? s : null;
  } catch {
    return null;
  }
}

export async function rescue({ root = ROOT, dataDir = DATA_DIR, log = (t) => console.log(t), update = checkAndUpdate, repair = repairApp, enabled = autoUpdateOn() } = {}) {
  log('');
  log('  サーバーがエラーで止まりました。直った新しい版がないか、調べています…');
  let up;
  try {
    fs.mkdirSync(dataDir, { recursive: true });
    const opts = { root, dataDir, log, enabled: enabled && !process.env.DATA_DIR };
    if (lastStop(dataDir)) up = await update(opts);
    else {
      const how = await repair(opts);
      if (how === 'previous') {
        log('  もう一度起動します。');
        return 0;
      }
      up = { status: how || 'none' };
    }
  } catch {
    up = { status: 'error' };
  }
  if (up?.status === 'updated') {
    log('  ★新しい版を入れました。もう一度起動します。');
    return 0;
  }
  log('  新しい版はありませんでした（または調べられませんでした）。');
  log('  この画面を写真にとって、Claudeに見せてください。セーブは消えていません。');
  return 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await rescue();
}
