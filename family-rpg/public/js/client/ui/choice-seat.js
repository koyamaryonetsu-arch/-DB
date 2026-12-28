// えらぶ まどを、文の まどの 上に おく。文が 3行の 時や、せまい 画面で 折れて 高く なった 時も、文に かさならない
//   css の 高さ（.choice の bottom）より 上に する 時だけ 直す。上に 入りきらない 時は、画面の 上の はしで 止める
const GAP = 6;
// 下からの 高さ（px）。直さなくて よい 時は null
// name … 話す 人の 名前の 札（文の まどの 左上に 出っぱる）。長い 名前で、よこに かさなる 時は、その 上
export function seatOf({ H, box, dlg, name = null }) {
  if (!box || !dlg || !(dlg.height > 0) || !(box.height > 0) || box.right <= dlg.left || box.left >= dlg.right) return null;
  const top = name?.height > 0 && name.right > box.left && name.left < box.right ? Math.min(dlg.top, name.top) : dlg.top;
  if (box.bottom <= top - 1) return null;
  return Math.max(0, Math.min(H - top + GAP, H - box.height - GAP));
}
export function seatChoice(box, dlg) {
  const fit = () => { if (!box.style || !dlg?.isConnected || typeof box.getBoundingClientRect !== 'function') return; box.style.bottom = ''; const b = seatOf({ H: innerHeight, box: box.getBoundingClientRect(), dlg: dlg.getBoundingClientRect(), name: dlg.querySelector?.('.speaker')?.getBoundingClientRect?.() }); if (b !== null) box.style.bottom = `${Math.round(b)}px`; };
  if (typeof addEventListener !== 'function') return () => {};
  fit(); addEventListener('resize', fit); return () => removeEventListener('resize', fit);
}
