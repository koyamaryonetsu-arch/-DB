-- 見積書が出ているのに見積り提出日が空の案件に、見積り提出日を入れる（2026-12-14）。何度実行しても同じ結果になります。
--  調査をしないで見積りを出すことがある。見積り提出日が空だと「見積り提出済」にならない（ステータスは見積り提出日と金額で決まる）
--  （見積り金額が空の案件は、提出日を入れても「見積り提出済」にはならない。金額を入れると提出済になる）
--  入れる日: 案件に見積書を付けた日（書類の一番古い見積書）→ 無ければ、メールの取り込みで見積書を読んだ日（社内メモの【見積書の読み取り YYYY-MM-DD】）
--  入れる間だけ cases の仕組み（LINE の通知など）を止めて、終わったら戻す（1つの transaction）
begin;
alter table public.cases disable trigger user;
update public.cases c set quote_date = x.d
from (
  select s.id, coalesce(
    (select min((f.created_at at time zone 'Asia/Tokyo')::date) from public.case_files f where f.case_id = s.id::text and f.kind = 'quote' and f.deleted_at is null),
    (substring(coalesce(s.memo, '') from '【見積書の読み取り (\d{4}-\d{2}-\d{2})】'))::date) as d
  from public.cases s
  where s.quote_date is null
) x
where c.id = x.id and x.d is not null;
alter table public.cases enable trigger user;
commit;

select '見積書があるのに見積り提出日が空の案件（残り）' as "項目",
  (select count(*)::text || ' 件' from public.cases s where s.quote_date is null
     and (exists (select 1 from public.case_files f where f.case_id = s.id::text and f.kind = 'quote' and f.deleted_at is null) or coalesce(s.memo, '') ~ '【見積書の読み取り \d{4}-\d{2}-\d{2}】')) as "結果"
union all select 'cases の仕組みが動いている', (select count(*) filter (where tgenabled <> 'D')::text || ' / ' || count(*)::text from pg_trigger where tgrelid = 'public.cases'::regclass and not tgisinternal);
