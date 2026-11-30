// 「新規か更新か」確認待ちの LINE 通知 — 2026-11-30 にやめた（LINE の送信数の上限があるため）
//
// 確認待ち（case_intake_pending）は、アプリの「🆕 登録確認」画面で必ず決めてもらう（一覧に進む前に出る）。
// LINE には送らない。古い GAS がまだこの URL を呼んでも、何も送らずに 200 を返す。

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });
  return res.status(200).json({ ok: true, skipped: 'LINE の登録確認の通知はやめました（アプリの 🆕 登録確認で決める）' });
}
