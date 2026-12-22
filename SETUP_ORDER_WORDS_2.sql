-- 受注の言葉の仕組みの直し（2026-12-23）。何度実行しても同じ結果になります。今ある案件は1件も変わらず、通知も出ません。
--  ・TOHO の案件も、これから新しく書かれた言葉で「受注」にする（前から書いてある言葉では変えない）
--  ・直し: 前から言葉が書いてある案件を保存しただけで、受注日に今日が入ってしまう不具合

create or replace function public.cases_order_word()
returns trigger
language plpgsql
as $$
begin
  if new.order_date is not null or coalesce(new.last_update_source, '') = 'merge' then return new; end if;
  if tg_op = 'INSERT' then
    -- アプリの保存（あれば上書き）は、もうある案件でも先に INSERT としてここに来る。その時は何もしない（新しく書かれたかは、このあとの UPDATE で見る）
    if exists (select 1 from public.cases c where c.id = new.id) then return new; end if;
    if public.case_has_order_word(public.case_own_text(new.content)) or public.case_has_order_word(public.case_own_text(new.memo)) then new.order_date := (now() at time zone 'Asia/Tokyo')::date; end if;
  elsif old.order_date is null and (public.case_has_order_word(public.case_added_text(old.content, new.content)) or public.case_has_order_word(public.case_added_text(old.memo, new.memo))) then
    new.order_date := (now() at time zone 'Asia/Tokyo')::date;
  end if;
  return new;
end;
$$;

-- 確かめ（結果の表）
select 0 as "順", '仕組み' as "項目", (select count(*)::text || ' / 1' from pg_trigger where tgname = 'cases_a_order_word' and tgenabled <> 'D') as "結果"
union all select 1, '直した版', (select case when prosrc like '%c.id = new.id%' and prosrc not like '%TOHO%' then 'OK' else '⚠' end from pg_proc where proname = 'cases_order_word')
union all select 2, '前の版の間に、受注日が入ったかもしれない案件（受注日が 12/22 以降）: ' || coalesce(company, '') || '-' || lpad(coalesce(case_no, 0)::text, 4, '0') || ' ' || coalesce(theater, '') || ' ' || coalesce(title, ''), '受注日 ' || order_date
  from public.cases where order_date between '2026-12-22' and (now() at time zone 'Asia/Tokyo')::date and coalesce(company, '') <> 'TOHOシネマズ'
order by 1, 2;
