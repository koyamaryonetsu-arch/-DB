// 謎解きの扉の 続きの 記録（kizuna-save/mystery-save.json）。家族の セーブ（save.json）とは べつの ファイル
//   ・べつの 名前で 書いて、ディスクに とどいてから 入れかえる（ゲームを 止めずに、うしろで）
//   ・読めない・書けない 時も、ゲームは そのまま 動く（記録が ない のと 同じ）
import fs from 'node:fs';
import path from 'node:path';
import { patient, writeSafe } from './datadir.js';

export const MYSTERY_FILE = 'mystery-save.json';
export function fileMyStore(dir) {
  const file = path.join(dir, MYSTERY_FILE);
  let next = null, busy = null, told = false, cut = 0; // next … まだ ディスクに ない 分・cut … flush の 回数
  const failed = (e) => { store.bad = true; if (!told) console.error('謎解きの続きの記録を書けませんでした（ゲームとセーブはそのまま続きます）:', e.message); told = true; };
  const run = async () => {
    while (next !== null) {
      const text = next, no = cut;
      try {
        const h = await fs.promises.open(`${file}.tmp`, 'w');
        try { await h.writeFile(text); await h.sync(); } finally { await h.close(); }
        if (no !== cut) continue; // 書いて いる 間に flush が 新しい 物を 書いた: 古い 物に もどさない
        fs.renameSync(`${file}.tmp`, file);
        store.bad = told = false; if (next === text) next = null;
      } catch (e) {
        failed(e); setTimeout(() => store.save(next), 5000).unref(); // 少し おいて もう一度
        return;
      }
    }
  };
  const read = () => {
    let text = '';
    try { text = patient(() => fs.readFileSync(file, 'utf8'), { tries: 10, ms: 60 }); } catch (e) { if (e?.code !== 'ENOENT') console.error('謎解きの続きの記録を読めませんでした（セーブは無事です）:', e.message); return ''; }
    try { JSON.parse(text); return text; } catch {
      console.error('謎解きの続きの記録がこわれていたので、記録なしで動きます（セーブは無事です）');
      try { fs.renameSync(file, `${file}.broken`); } catch { /* */ }
      return '';
    }
  };
  const first = read(); // 起動の 時に 読む（遊んで いる 間は 止めない）
  const store = {
    bad: false,
    load: () => first,
    save(text) { if (text === null) return; next = text; if (!busy) busy = run().finally(() => { busy = null; }); },
    // まだの 分を すぐ 書いて しまう（終わる 時・ごほうびを わたした 時）
    flush() { if (next === null) return; try { writeSafe(`${file}.end`, next); fs.renameSync(`${file}.end`, file); next = null; cut++; store.bad = told = false; } catch (e) { failed(e); } },
  };
  return store;
}
