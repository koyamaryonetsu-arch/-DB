// 決まった時刻の LINE 通知（2026-11-30 小山さん）
//   ・11時・17時: TOHO の「初動報告まだ」の案件（初動報告は契約で大事）
//   ・8時半: 「今日やらないと遅れになる」件数を会社別に（調査日の確定・見積書の提出・作業日の確定）
//     → 通知は「今日が期日」のお知らせ。もう遅れている案件はアプリの行の色で見る（通知には入れない）
//   ・平日だけ（土日祝は送らない）。何も無い時は送らない
// GAS の毎分トリガー（Notify.gs → /api/flush-notifications）から呼ばれる。同じ枠は1日1回だけ（line_notify_log で重複を止める）

// 日本の祝日（app.js の JP_HOLIDAYS と同じ）
export const JP_HOLIDAYS = new Set([
  '2025-01-01','2025-01-13','2025-02-11','2025-02-23','2025-02-24','2025-03-20','2025-04-29',
  '2025-05-03','2025-05-04','2025-05-05','2025-05-06','2025-07-21','2025-08-11','2025-09-15',
  '2025-09-23','2025-10-13','2025-11-03','2025-11-23','2025-11-24',
  '2026-01-01','2026-01-12','2026-02-11','2026-02-23','2026-03-20','2026-04-29','2026-05-03',
  '2026-05-04','2026-05-05','2026-05-06','2026-07-20','2026-08-11','2026-09-21','2026-09-22',
  '2026-09-23','2026-10-12','2026-11-03','2026-11-23',
  '2027-01-01','2027-01-11','2027-02-11','2027-02-23','2027-03-21','2027-03-22','2027-04-29',
  '2027-05-03','2027-05-04','2027-05-05','2027-07-19','2027-08-11','2027-09-20','2027-09-23',
  '2027-10-11','2027-11-03','2027-11-23',
  '2028-01-01','2028-01-10','2028-02-11','2028-02-23','2028-03-20','2028-04-29','2028-05-03',
  '2028-05-04','2028-05-05','2028-07-17','2028-08-11','2028-09-18','2028-09-22','2028-10-09',
  '2028-11-03','2028-11-23'
]);
const pad = (n) => String(n).padStart(2, '0');
const isoUTC = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const parse = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null; };
export function isBusinessDay(iso) { const d = parse(iso); if (!d) return false; const w = d.getUTCDay(); return w !== 0 && w !== 6 && !JP_HOLIDAYS.has(iso); }
// a の翌日〜b の平日の数（土日祝は数えない。app.js の businessDaysBetween と同じ）
export function businessDaysBetween(aIso, bIso) {
  const a = parse(aIso), b = parse(bIso);
  if (!a || !b || b <= a) return 0;
  let n = 0; const cur = new Date(a.getTime());
  cur.setUTCDate(cur.getUTCDate() + 1);
  while (cur <= b) { if (isBusinessDay(isoUTC(cur))) n++; cur.setUTCDate(cur.getUTCDate() + 1); }
  return n;
}
// 日本時間の日付と時刻
export function jstNow(now) { const d = new Date((now ? now.getTime() : Date.now()) + 9 * 3600e3); return { date: isoUTC(d), hm: d.getUTCHours() * 60 + d.getUTCMinutes() }; }
const jstDateOf = (ts) => ts ? jstNow(new Date(ts)).date : '';

// ---- ステータス（app.js の deriveStatus / statusOf と同じ決まり） ----
// 統合した時に足した「統合元の情報」は判定に使わない（app.js の ownText と同じ。2026-12-23）
export function ownText(t) { return String(t || '').replace(/【統合元の情報 ここから】[\s\S]*?【統合元の情報 ここまで】/g, ''); }
function hasHold(t) { t = ownText(t); return /保留/.test(t) && !/保留(?:しない|しません|解除|中止|終了|不要|なし|無し)/.test(t); }
// 再調査・再作業を押した日より前の、先の工程の日付は「前の回」なので使わない（app.js の effDates と同じ。2026-12-11）
function roundAt(c, k) { const h = c && c.date_history && c.date_history[k]; return Array.isArray(h) && h.length ? String(h[h.length - 1].at || '') : ''; }
function effDates(c) {
  const sAt = roundAt(c, 'survey'), wAt = roundAt(c, 'work');
  const after = (d, at) => (d && (!at || d >= at)) ? d : '';
  const wCut = sAt > wAt ? sAt : wAt;
  return { quote_date: after(c.quote_date, sAt), order_date: after(c.order_date, sAt), work_start_date: after(c.work_start_date, sAt), work_end_date: after(c.work_end_date, sAt),
    invoice_date: after(c.invoice_date, wCut), payment_date: after(c.payment_date, wCut) };
}
function endOfNextMonth(iso) {
  const m = /^(\d{4})-(\d{2})/.exec(String(iso || '')); if (!m) return '';
  const y = +m[1], mo = +m[2], ny = mo === 12 ? y + 1 : y, nm = mo === 12 ? 1 : mo + 1;
  return `${ny}-${pad(nm)}-${pad(new Date(Date.UTC(ny, nm, 0)).getUTCDate())}`;
}
export function surveyDueBase(c) {
  const b = jstDateOf(c.initial_report_at) || c.received_date || '';
  const r = roundAt(c, 'survey');
  return r && r > b ? r : b;
}
// 作業日を決める期日を数え始める日: 受注日（無ければ日程調整中になった日。2026-12-14）
function workDueBase(c) { return effDates(c).order_date || jstDateOf(c.schedule_adjusting_at); }
export function statusOf(c, today) {
  if (c.status_override) return c.status_override;
  const e = effDates(c);
  if (e.invoice_date) return '完了';   // 請求書を発行したら完了（0円も・翌月末の決まりはやめた。app.js と同じ。2026-12-18）
  if (c.kw_status) return c.kw_status;   // 内容に新しく書いた言葉（観察・仕様検討中。app.js と同じ。2026-12-22）
  if (e.work_end_date && today > e.work_end_date) return '対応済み';   // 作業完了日を過ぎたら（2026-12-14）
  if (e.work_start_date && e.work_start_date <= today) return '作業中';
  if (hasHold(c.memo) || hasHold(c.content)) return '保留';   // 作業・請求・入金まで進んだら、そちらを出す（app.js と同じ。2026-12-11）
  if (c.schedule_adjusting) return '日程調整中';
  if (e.work_start_date || e.work_end_date) return '作業日確定';   // app.js と同じ（2026-12-14）
  if (e.order_date) return '受注';
  // 見積り提出済は、提出日と金額の両方が入ってから。仕様検討中は内容に書いてある時（app.js と同じ。2026-12-09）
  if ((e.quote_date && e.quote_date <= today) || (c.estimate_amount !== '' && c.estimate_amount != null)) return '見積り提出済';   // どちらか片方で（2026-12-14）
  if (c.kw_status === undefined && /仕様検討中/.test(String(c.content || ''))) return '仕様検討中';   // 列がまだの時（SETUP_KW_STATUS.sql の前）
  if (c.survey_date && c.survey_date <= today) return '見積り中';
  if (c.survey_date && c.survey_date > today) return '調査日確定';   // 調査日が先の日付で決まっている（app.js と同じ。2026-12-16）
  if (c.survey_adjusting && !c.survey_date) return '調査日調整中';
  return '受付';
}
const TERMINAL = new Set(['完了', '入金済', '取り下げ', '失注']);
const DELAY_CATEGORIES = new Set(['不具合', '保守', '点検', '修理', 'メンテナンス']);   // app.js と同じ（遅れの色を付ける種別。前の名前も 2026-12-02）
export const DUE = { survey: 3, quote: 3, work: 6 };   // 平日何日目が期日か

// TOHO の初動報告まだ（app.js の needsInitialReport と同じ）
// 種別が「メモ」（前の名前「タスク」も）＝社内だけの案件。LINE の通知はしない（2026-12-16 小山さん）
export function isMemoCase(c) { return /^(メモ|タスク)$/.test(String((c && c.category) || '').trim()); }
// 初動報告が要るのは、コールセンターと劇場から来たメールだけ（本社・菱熱からの発信は不要。2026-12-22）。空＝前の案件は今までどおり
const IR_NOT_NEEDED = new Set(['hq', 'ryonetsu', 'other', 'none']);
export function needsInitialReport(c, today) {
  if (isMemoCase(c) || IR_NOT_NEEDED.has(c.sender_kind || '')) return false;
  return c.company === 'TOHOシネマズ' && c.origin === 'auto' && !c.initial_report_at && !TERMINAL.has(statusOf(c, today));
}
// 今日が期日（今日やらないと明日から遅れ）の種類を返す: 'survey' | 'quote' | 'work' | ''
export function dueTodayKind(c, today) {
  if (!DELAY_CATEGORIES.has(c.category)) return '';
  if (/繰越/.test([c.theater, c.title, c.content, c.estimate_name].join(' '))) return '';
  const st = statusOf(c, today);
  if (needsInitialReport(c, today)) return '';   // 初動報告まだ は 11時・17時の通知で（アプリの黄色と同じ）
  if (!c.survey_date && (st === '受付' || st === '調査日調整中')) {
    const base = surveyDueBase(c);   // アプリのオレンジと同じ（初動報告の日、無ければ受付日から。再調査はその日から）
    return base && businessDaysBetween(base, today) === DUE.survey ? 'survey' : '';
  }
  if (st === '見積り中' && !c.due_exempt && c.survey_date) {
    return businessDaysBetween(c.survey_date, today) === DUE.quote ? 'quote' : '';
  }
  if ((st === '日程調整中' || st === '受注') && !c.work_start_date) {
    const base = workDueBase(c);
    return base && businessDaysBetween(base, today) === DUE.work ? 'work' : '';
  }
  return '';
}

// もう遅れている（期日を過ぎた）案件の種類と日数: { kind: 'survey' | 'quote' | 'work', days } か null（アプリの赤・オレンジ・作業日未定と同じ。2026-12-08）
export function lateInfo(c, today) {
  if (!DELAY_CATEGORIES.has(c.category)) return null;
  if (/繰越/.test([c.theater, c.title, c.content, c.estimate_name].join(' '))) return null;
  if (needsInitialReport(c, today)) return null;
  const st = statusOf(c, today);
  if (!c.survey_date && (st === '受付' || st === '調査日調整中')) {
    const base = surveyDueBase(c);
    const n = base ? businessDaysBetween(base, today) : 0;
    return n > DUE.survey ? { kind: 'survey', days: n } : null;
  }
  if (st === '見積り中' && !c.due_exempt && c.survey_date) {
    const n = businessDaysBetween(c.survey_date, today);
    return n > DUE.quote ? { kind: 'quote', days: n } : null;
  }
  if ((st === '日程調整中' || st === '受注') && !c.work_start_date) {
    const base = workDueBase(c);
    const n = base ? businessDaysBetween(base, today) : 0;
    return n > DUE.work ? { kind: 'work', days: n } : null;
  }
  return null;
}

const APP_URL = 'https://cinema-cases.vercel.app';
const short = (t) => String(t || '').replace(/^(TOHOシネマズ|イオンシネマ|109シネマズ|ユナイテッド・シネマ|シネマサンシャイン|MOVIX|T・ジョイ)\s*/, '') || '-';
const md = (iso) => { const d = parse(iso); return d ? `${d.getUTCMonth() + 1}/${d.getUTCDate()}` : '-'; };

export function buildInitialReportMessage(list, today) {
  if (!list.length) return '';
  const lines = [`⚠ 初動報告がまだの TOHO 案件 ${list.length}件`, '（初動報告は契約で必要です。アプリで報告してください）', '━━━━━━━━━━━━'];
  list.slice(0, 25).forEach((c, i) => {
    const days = c.received_date ? businessDaysBetween(c.received_date, today) : 0;
    lines.push(`${i + 1}. ${short(c.theater)}｜${String(c.title || c.category || '').slice(0, 24) || '-'}｜受付 ${md(c.received_date)}${days ? `（平日${days}日）` : ''}｜R: ${c.r_person || '-'}`, `　${caseUrl(c)}`);
  });
  if (list.length > 25) lines.push(`ほか ${list.length - 25}件`);
  lines.push('━━━━━━━━━━━━', `🔗 ${APP_URL}/`);
  return lines.join('\n').slice(0, 4900);
}
const KIND_LABEL = { survey: '調査日の確定', quote: '見積書の提出', work: '作業日の確定' };
// 案件1件の1行: 劇場（短く）｜案件名（無ければ内容の頭）。2026-12-07 小山さん「劇場名と内容だけでも入れて」
const oneLine = (t, n) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n) + '…' : t; };
// その案件をアプリで直接開くリンク（?case=<id> で編集画面が開く。2026-12-08 小山さん「すぐにアクセスして変更できるように」）
export const caseUrl = (c) => `${APP_URL}/?case=${encodeURIComponent(String(c.id))}`;
export function dueCaseLine(c) { return `・${short(c.theater)}｜${oneLine(c.title || c.content || c.estimate_name || c.category, 30) || '-'}\n　${caseUrl(c)}`; }
const LATE_LABEL = { survey: '調査日が未定', quote: '見積書が未提出', work: '作業日が未定' };
const LATE_BASE = { survey: '受付から', quote: '調査日から', work: '受注・日程調整から' };
export const LATE_LIST_MAX = 9;   // もう遅れている案件が10件以上なら、1件ずつは出さず、アプリの「⏰ 遅れ」の一覧へのリンクにする（2026-12-08 小山さん）
const coOrder = (a, b) => (a === 'TOHOシネマズ' ? -1 : b === 'TOHOシネマズ' ? 1 : a.localeCompare(b, 'ja'));
// 8時半の通知: 今日が期日の案件（今日やらないと明日から遅れ）＋ もう遅れている案件。どちらも無い時は送らない
export function buildDueTodayMessage(cases, today) {
  const by = {};   // 会社 → {survey:[案件], quote:[案件], work:[案件]}
  const late = [];
  let total = 0;
  for (const c of cases) {
    const li = lateInfo(c, today);
    if (li) { late.push({ c, ...li }); continue; }
    const k = dueTodayKind(c, today); if (!k) continue;
    const co = c.company || '会社なし';
    by[co] = by[co] || { survey: [], quote: [], work: [] }; by[co][k].push(c); total++;
  }
  if (!total && !late.length) return '';
  const lines = [`⏰ 今日が期日の案件 ${total}件（今日やらないと明日から遅れ）`, '━━━━━━━━━━━━'];
  if (!total) lines.push('（ありません）');
  Object.keys(by).sort(coOrder).forEach((co) => {
    const x = by[co];
    lines.push(`■ ${co}`);
    ['survey', 'quote', 'work'].forEach((k) => {
      if (!x[k].length) return;
      lines.push(`【${KIND_LABEL[k]}】${x[k].length}件`);
      x[k].sort((a, b) => String(a.theater).localeCompare(String(b.theater), 'ja')).forEach((c) => lines.push(dueCaseLine(c)));
    });
  });
  if (late.length) {
    lines.push('', `⚠ もう遅れている案件 ${late.length}件`, '━━━━━━━━━━━━');
    if (late.length > LATE_LIST_MAX) {
      const n = { survey: 0, quote: 0, work: 0 }; late.forEach((x) => n[x.kind]++);
      ['survey', 'quote', 'work'].forEach((k) => { if (n[k]) lines.push(`${LATE_LABEL[k]}: ${n[k]}件`); });
      lines.push('件数が多いので、アプリの「⏰ 遅れ」の一覧から直してください', `👉 ${APP_URL}/?late=1`);
    } else {
      const lb = {};
      late.forEach((x) => { const co = x.c.company || '会社なし'; (lb[co] = lb[co] || []).push(x); });
      Object.keys(lb).sort(coOrder).forEach((co) => {
        lines.push(`■ ${co}`);
        lb[co].sort((a, b) => b.days - a.days).forEach((x) => {
          lines.push(`・${short(x.c.theater)}｜${oneLine(x.c.title || x.c.content || x.c.estimate_name || x.c.category, 30) || '-'}｜${LATE_LABEL[x.kind]}（${LATE_BASE[x.kind]}平日${x.days}日）`, `　${caseUrl(x.c)}`);
        });
      });
    }
  }
  lines.push('━━━━━━━━━━━━', '期日: 調査日＝受付（初動報告）から平日3日目・見積書＝調査日から平日3日目・作業日＝日程調整中から平日6日目', `🔗 ${APP_URL}/`);
  return lines.join('\n').slice(0, 4900);
}

// 今の時刻で送る枠（無ければ null）。遅れて動いても、枠の1時間以内なら送る
export const SLOTS = [
  { key: 'due0830', from: 8 * 60 + 30, kind: 'due' },
  { key: 'ir1100', from: 11 * 60, kind: 'ir' },
  { key: 'ir1700', from: 17 * 60, kind: 'ir' }
];
export function currentSlot(now) {
  const t = jstNow(now);
  if (!isBusinessDay(t.date)) return null;
  const s = SLOTS.find((x) => t.hm >= x.from && t.hm < x.from + 60);
  return s ? { ...s, date: t.date } : null;
}

// 枠の種類（'due' = 8時半の今日が期日 / 'ir' = 11時・17時の初動報告まだ）の文
export function scheduledText(kind, cases, date) {
  return kind === 'ir'
    ? buildInitialReportMessage(cases.filter((c) => needsInitialReport(c, date)).sort((a, b) => String(a.received_date).localeCompare(String(b.received_date))), date)
    : buildDueTodayMessage(cases, date);
}

// テスト送信（2026-11-30）: 時刻の枠・1日1回・平日かどうかに関係なく、今日の分を今すぐ送る。頭に「🧪 テスト」を付ける。
//   対象が無い時も「0件」と送る（届くことを確かめるため）。本番の 8時半・11時・17時の送信には影響しない（記録を付けない）
export async function runTestLine(now, kinds, deps) {
  const t = jstNow(now);
  const cases = await deps.fetchCases();
  const hm = `${Math.floor(t.hm / 60)}:${String(t.hm % 60).padStart(2, '0')}`;
  const label = { due: '平日 8時半の「今日が期日」', ir: '平日 11時・17時の「初動報告まだ」' };
  const sent = [];
  for (const k of kinds) {
    const body = scheduledText(k, cases, t.date) || (k === 'ir' ? '初動報告がまだの TOHO 案件はありません（0件）' : '今日が期日の案件はありません（0件）');
    await deps.push(`🧪 テスト送信（${t.date} ${hm}）: ${label[k]}の通知を、今の案件で送っています\n\n` + body);
    sent.push(k);
  }
  return { test: true, date: t.date, sent };
}

// 送るかどうか決めて送る。deps: { seen(sig) → もう済んだ枠か, fetchCases(), claim(sig) → true なら今回の担当, push(text) }
// 毎分呼ばれるので、済んだ枠は案件を読みに行かない。何も無い時も「済み」にする（1時間読み続けない）
export async function runScheduledLine(now, deps) {
  const slot = currentSlot(now);
  if (!slot) return { slot: null };
  const sig = `schedule:${slot.date}:${slot.key}`;
  if (await deps.seen(sig)) return { slot: slot.key, sent: false, dup: true };
  const cases = await deps.fetchCases();
  const text = scheduledText(slot.kind, cases, slot.date);
  if (!(await deps.claim(sig))) return { slot: slot.key, sent: false, dup: true };   // 同じ時に2つ動いても1通だけ
  if (!text) return { slot: slot.key, sent: false, empty: true };
  await deps.push(text);
  return { slot: slot.key, sent: true };
}
