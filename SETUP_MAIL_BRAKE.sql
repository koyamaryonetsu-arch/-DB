-- 通知メールの歯止め（2026-12-10）。何度実行しても同じ結果になります。案件は変わらず、通知も出ません。
--  ・cases の「内容・作業開始日が変わったら通知の予定を自動で作る」仕組み（case_mail_on_case）をやめる
--    2026-11-24 から、通知は「通知しますか？」で「📨 通知する」を押した時（と、見積書・作業申請書を付けた時）だけ。
--    ところがこの仕組みが残っていて、社内用メモを直した後に AI が内容へ足した時などに、聞かずに通知の予定ができていた
drop trigger if exists case_mail_on_case on public.cases;

-- 確かめ（結果の表）
select '自動で通知の予定を作る仕組み' as "項目", (select count(*)::text || ' 件（0 ならOK）' from pg_trigger where tgname = 'case_mail_on_case' and not tgisinternal) as "結果"
union all select 'まだ送っていない通知の予定', (select count(*)::text || ' 件' from public.case_mail_events where sent_at is null);
