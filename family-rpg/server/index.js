// きずなの紋章 ― 家族サーバー
// つかいかた: node server/index.js   （Node.js 18 いじょう。start.bat / start.command からも これを 動かす）
//
// 1. 新しい 版が ないか GitHub を しらべて、あれば 更新する（update.js。セーブは そのまま）
// 2. サーバーの 本体（main.js）を べつの プロセスで 動かして 見はる（supervisor.js）
//    ・思いがけない エラーで 止まったら、自動で もう一度 動かす
//    ・更新した ばかりの 新しい 版が 起動の とちゅうで 止まったら、前の 版に もどす
//    ・何回も 起動できない 時は、アプリを 入れなおす（ファイルが こわれた 時。セーブは そのまま）
// ★ ここから 読む ファイルは、ゲームの ファイル（public/js/shared/）を 読まない（こわれていても 見はり役は 動く ように）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { disableQuickEdit } from './quickedit.js';
import { defaultDataDir, readConfig } from './datadir.js';
import { checkAndUpdate, rollback, markExecutables, healInterrupted, repairApp } from './update.js';
import { supervise } from './supervisor.js';
import { createErrorLog } from './errlog.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.resolve(process.env.DATA_DIR || defaultDataDir());

const autoUpdateOn = () => readConfig(DATA_DIR).autoUpdate !== false;

// 前の 版の 自動更新から 動かされた（KIZUNA_CHILD）: 更新は もう すんでいる。
// 本体が 起動の とちゅうで 止まったら、止まった コードで 終わる（前の 版の 見はり役が 前の 版に もどす）
const fromOldUpdater = !!process.env.KIZUNA_CHILD;

// 前の 版の 自動更新で 入った funnel-on.command なども、ダブルクリックで 動く ように
markExecutables(ROOT);
// Windows: 黒い 画面の「簡易編集モード」を 切る（中を クリックしても 止まらない ように）
try { disableQuickEdit(); } catch { /* 起動は つづける */ }
fs.mkdirSync(DATA_DIR, { recursive: true });
// 見はり役が ここまで 動いた・どう 終わったか（rescue.js が 見る。この 印が ない ＝ 見はり役の ファイルが こわれている）
const STOP_FILE = path.join(DATA_DIR, 'last-stop.json');
const noteStop = (code) => {
  try {
    if (code === 0) fs.rmSync(STOP_FILE, { force: true });
    else fs.writeFileSync(STOP_FILE, JSON.stringify({ code, at: Date.now() }));
  } catch { /* */ }
};
noteStop('start');
let up = { status: 'skip' };
const opts = { root: ROOT, dataDir: DATA_DIR, log: (t) => console.log(t), enabled: autoUpdateOn() && !process.env.DATA_DIR };
if (!fromOldUpdater) {
  const healed = opts.enabled ? await healInterrupted(opts) : null;
  up = healed === 'updated' ? { status: 'updated' } : await checkAndUpdate(opts);
}
const errlog = createErrorLog(DATA_DIR);
const env = { ...process.env };
delete env.KIZUNA_CHILD;
supervise({
  script: path.join(ROOT, 'server', 'main.js'),
  env,
  justUpdated: up.status === 'updated' || fromOldUpdater,
  rollback: fromOldUpdater ? null : () => rollback(opts),
  repair: fromOldUpdater || !opts.enabled ? null : () => repairApp(opts),
  exit: (code) => {
    noteStop(code);
    process.exit(code);
  },
  note: (t) => errlog.note(t),
  logHint: `（詳しくは ${errlog.file}）`,
});
