// 見積りAI-OCR: 画像/PDF を Claude(ビジョン)で読み取り、見積り名・金額・提出日を返す。
// ファイルは保存しない（メモリ上で処理して破棄）。
//
// 必須 ENV: ANTHROPIC_API_KEY
//
// リクエスト(POST, JSON): { fileBase64: string, mediaType: string } または { text: string（Excel の見積書を文字にしたもの）, fileName }
//   mediaType 例: image/jpeg / image/png / image/webp / application/pdf
//   金額は税抜（アプリの見積り金額は税抜。GAS のメールの見積書の読み取りと同じ決まり。税込しか無ければ ÷1.1）2026-12-03
//   Authorization: Bearer <Supabaseのユーザーaccess_token>（ログイン中ユーザーのみ許可）
// レスポンス(JSON): { ok, estimate_name, estimate_amount, quote_date }

import { claudeText } from '../lib/claude.mjs';
// 見積書（画像/PDF）の読み取り。最新の Sonnet。使えない時は以前の Sonnet でやり直す
const AI_MODEL = 'claude-sonnet-5-5';
const AI_MODEL_PREV = 'claude-sonnet-4-6';
const SUPABASE_URL = 'https://hykjpadvbficiiuockhj.supabase.co';
// anon(public) キー。RLS前提の公開キーなのでコード内保持で問題なし（ユーザートークン検証用）
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh5a2pwYWR2YmZpY2lpdW9ja2hqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNDUyMTYsImV4cCI6MjA5NTcyMTIxNn0.xrFZ7SChyYBKIyQbVzNq9vToEAQxG6zveUr9B2lRbYY';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  // 認証: ログイン中ユーザーのみ（Supabaseのaccess_tokenを検証）
  const auth = req.headers['authorization'] || '';
  const token = auth.replace(/^Bearer\s+/i, '').trim();
  if (!token || !(await isValidUser(token))) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { fileBase64, mediaType, text: sheetText, fileName } = req.body || {};
  if (!(fileBase64 && mediaType) && !sheetText) return res.status(400).json({ error: 'fileBase64 と mediaType（または text）が必要です' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ error: 'ANTHROPIC_API_KEY 未設定' });

  // 画像 or PDF のコンテンツブロックを組み立て
  let mediaBlock;
  if (sheetText) {
    mediaBlock = { type: 'text', text: `【見積書（Excel）${fileName ? '「' + String(fileName).slice(0, 120) + '」' : ''} の中身】\n` + String(sheetText).slice(0, 60000) };
  } else if (mediaType.indexOf('image/') === 0) {
    mediaBlock = { type: 'image', source: { type: 'base64', media_type: mediaType, data: fileBase64 } };
  } else if (mediaType === 'application/pdf') {
    mediaBlock = { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: fileBase64 } };
  } else {
    return res.status(400).json({ error: '対応形式は画像(JPEG/PNG/WebP)またはPDFです' });
  }

  const prompt = [
    'これは設備工事の見積書です。内容を読み取り、JSONのみ出力してください（前後に文章を付けない）。',
    'スキーマ: {"estimate_name": string(見積書の件名/工事名), ' +
      '"amount_excl_tax": number(税抜の合計金額。小計・税抜合計・本体価格の合計。円の整数、カンマや通貨記号なし。無ければ null), ' +
      '"amount_incl_tax": number(税込の合計金額。無ければ null), ' +
      '"quote_date": string(見積日/提出日 YYYY-MM-DD。無ければ空文字)}',
    '金額は数値のみ。日付は西暦YYYY-MM-DD。'
  ].join('\n');

  try {
    // 金額・日付を書き写すだけなので考える量は少なめ(low)
    const out = await claudeText({
      model: AI_MODEL, prevModel: AI_MODEL_PREV, maxTokens: 400, effort: 'low',
      content: [mediaBlock, { type: 'text', text: prompt }]
    });
    if (out.error) return res.status(502).json({ error: out.error });
    const text = out.text;
    const parsed = safeJson(text);
    if (!parsed) return res.status(502).json({ error: 'AI応答を解析できませんでした', raw: text });
    return res.status(200).json(Object.assign({ ok: true, estimate_name: parsed.estimate_name || '', quote_date: parsed.quote_date || '' }, quoteAmount(parsed)));
  } catch (e) {
    return res.status(500).json({ error: 'OCR失敗', detail: e.message });
  }
}

// Supabaseのユーザートークンが有効か（ログイン中ユーザーか）検証
async function isValidUser(token) {
  try {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` }
    });
    if (!r.ok) return false;
    const u = await r.json();
    return !!(u && u.id);
  } catch (e) { return false; }
}

function safeJson(txt) {
  if (!txt) return null;
  const s = txt.indexOf('{'), e = txt.lastIndexOf('}');
  if (s < 0 || e < 0) return null;
  try { return JSON.parse(txt.slice(s, e + 1)); } catch (err) { return null; }
}

// 見積り金額は税抜（アプリの決まり）。税抜が無く税込だけなら ÷1.1（四捨五入）。前の形（estimate_amount）で返ってきても使う
export function quoteAmount(p) {
  const num = (v) => { if (v == null || v === '') return null; const n = Number(String(v).replace(/[^\d.-]/g, '')); return isFinite(n) && n > 0 ? Math.round(n) : null; };
  const ex = num(p.amount_excl_tax), inc = num(p.amount_incl_tax), old = num(p.estimate_amount);
  if (ex) return { estimate_amount: ex, amount_note: '税抜' };
  if (inc) return { estimate_amount: Math.round(inc / 1.1), amount_note: '税込 ' + inc.toLocaleString() + '円 から税抜にした' };
  if (old) return { estimate_amount: old, amount_note: '' };
  return { estimate_amount: '', amount_note: '金額が読めなかった' };
}
