-- 調査日・見積り・作業日の「2回目・3回目」（再調査・再提出・再作業）の記録（2026-12-11）。何度実行しても同じ結果になります。案件は変わらず、通知も出ません。
--  ・cases.date_history: 前の回の日付・金額 { survey: [{d, t, at}], quote: [{d, amt, name, at}], work: [{s, st, e, et, at}] }
--    at＝再調査・再提出・再作業を押した日。この日より前の見積り提出日・作業日・請求書発行日・入金日は「前の回」としてステータスに使わない
alter table public.cases add column if not exists date_history jsonb not null default '{}'::jsonb;

select '前の回の記録の列' as "項目", (select count(*)::text || ' / 1' from information_schema.columns where table_schema = 'public' and table_name = 'cases' and column_name = 'date_history') as "結果";
