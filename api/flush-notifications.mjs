// 保留中の更新通知を「まとめて」送信する（5分デバウンスの実送信側）
//
// case-created.mjs の UPDATE は即送信せず pending_notifications に貯める。
// このエンドポイントを1分毎に叩くと、最初の更新から5分以上経った案件を1通にまとめて送る。
// 呼び出しは GAS の flushLineNotifications()（毎分トリガー）。認証は x-flush-key = SUPABASE_SERVICE_ROLE_KEY。
// 決まった時刻の通知（平日 8時半＝今日が期日の件数・11時/17時＝TOHO の初動報告まだ）もここから送る（lib/line-schedule.mjs）。
//
// 必須 ENV: SUPABASE_SERVICE_ROLE_KEY / LINE_CHANNEL_ACCESS_TOKEN / LINE_TARGET_GROUP_ID / (任意)ANTHROPIC_API_KEY / SUPABASE_URL

import {
  buildUpdateMessage, summarizeCaseOneLine,
  isDuplicateNotification, notifySignature, pushLineMessage, sbDeleteReturning, sbGet
} from './case-created.mjs';
import { runScheduledLine, runTestLine, isMemoCase } from '../lib/line-schedule.mjs';

// 決まった時刻の通知で使う案件の列（社内メモなど長い列は読まない）
const SCHEDULE_COLS = 'id,company,theater,title,category,content,memo,estimate_name,estimate_amount,r_person,received_date,survey_date,quote_date,work_start_date,work_end_date,invoice_date,payment_date,payment_confirmed,status_override,kw_status,sender_kind,schedule_adjusting,schedule_adjusting_at,survey_adjusting,due_exempt,origin,initial_report_at,date_history,order_date';
function scheduleDeps() {
  return {
    seen: async (sig) => { try { const r = await sbGet(`line_notify_log?signature=eq.${encodeURIComponent(sig)}&select=signature`); return Array.isArray(r) && r.length > 0; } catch (e) { return false; } },
    fetchCases: async () => {
      try { return await sbGet(`cases?select=${SCHEDULE_COLS}`); }
      catch (e) { console.error('決まった時刻の通知: 列が足りない（SETUP_LINE_SCHEDULE.sql の前）→ 全部の列で読む', e.message); return await sbGet('cases?select=*'); }
    },
    claim: async (sig) => !(await isDuplicateNotification(sig)),
    push: (text) => pushLineMessage(process.env.LINE_TARGET_GROUP_ID, text)
  };
}
export async function runSchedule(now) { return runScheduledLine(now, scheduleDeps()); }
// テスト送信（?test=due / ir / all）。GAS の testScheduledLine() から呼ぶ
export async function runScheduleTest(now, test) {
  const kinds = test === 'all' ? ['due', 'ir'] : (['due', 'ir'].includes(test) ? [test] : []);
  if (!kinds.length) return { error: 'test は due / ir / all' };
  return runTestLine(now, kinds, scheduleDeps());
}

const DEBOUNCE_MS = 5 * 60 * 1000; // 最初の更新から5分待ってまとめる

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key || req.headers['x-flush-key'] !== key) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  // 決まった時刻の通知のテスト送信（いつでも・今日の分を今すぐ。まとめ通知の送信はしない）
  const test = (req.query && req.query.test) || new URL(req.url || '/', 'http://x').searchParams.get('test');
  if (test) {
    try { return res.status(200).json(await runScheduleTest(new Date(), String(test))); }
    catch (e) { console.error('テスト送信の失敗', e); return res.status(500).json({ ok: false, error: e.message }); }
  }

  const cutoff = new Date(Date.now() - DEBOUNCE_MS).toISOString();
  let claimed;
  try {
    // 5分以上前に最初の更新があった案件を取り出す（削除しつつ取得＝二重送信を防止）
    claimed = await sbDeleteReturning(`pending_notifications?first_change_at=lte.${encodeURIComponent(cutoff)}`);
  } catch (e) {
    console.error('pending取り出し失敗', e);
    return res.status(500).json({ ok: false, error: 'claim failed', detail: e.message });
  }

  let sent = 0;
  for (const row of (claimed || [])) {
    const c = row.record || {};
    const changes = Object.entries(row.changes || {}).map(([label, value]) => ({ label, value }));
    if (!changes.length) continue;
    if (isMemoCase(c)) continue;   // 種別がメモ＝社内だけの案件は LINE に送らない（2026-12-16）
    try {
      if (await isDuplicateNotification(notifySignature('UPDATE', c, changes))) continue;
      const summary = await summarizeCaseOneLine(c);
      await pushLineMessage(process.env.LINE_TARGET_GROUP_ID, buildUpdateMessage(c, changes, summary));
      sent++;
    } catch (e) {
      console.error('まとめ通知の送信失敗 case=' + (c.id || '?'), e);
    }
  }
  let schedule = null;
  try { schedule = await runSchedule(new Date()); }
  catch (e) { console.error('決まった時刻の通知の失敗', e); schedule = { error: e.message }; }
  return res.status(200).json({ ok: true, claimed: (claimed || []).length, sent, schedule });
}
