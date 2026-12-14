-- 受注・概算（2026-12-14）。何度実行しても同じ結果になります。案件は変わらず、通知も出ません。
--  ・cases.order_date: 受注日（入れると「受注」。ここから作業日を決める期日＝平日6日を数える）。メールで注文・依頼が来た時は自動で入る
--  ・cases.order_asked_at: 「受注きた？」で聞いて、選ばなかった日（1週間後にまた聞く）
--  ・cases.estimate_rough: 見積り金額が概算（ステータスの下に「概算」と出す）
--  ・手で選んだステータスを自動に戻す仕組み（cases_auto_status）に、受注日も入れる
alter table public.cases add column if not exists order_date date;
alter table public.cases add column if not exists order_asked_at date;
alter table public.cases add column if not exists estimate_rough boolean not null default false;

create or replace function public.cases_auto_status()
returns trigger
language plpgsql
as $$
begin
  if coalesce(new.status_override, '') <> ''
     and new.status_override not in ('取り下げ', '失注')
     and new.status_override is not distinct from old.status_override
     and ((new.survey_date is distinct from old.survey_date and new.survey_date is not null)
       or (new.quote_date is distinct from old.quote_date and new.quote_date is not null)
       or (new.order_date is distinct from old.order_date and new.order_date is not null)
       or (new.work_start_date is distinct from old.work_start_date and new.work_start_date is not null)
       or (new.work_end_date is distinct from old.work_end_date and new.work_end_date is not null)
       or (new.invoice_date is distinct from old.invoice_date and new.invoice_date is not null)
       or (new.payment_date is distinct from old.payment_date and new.payment_date is not null)) then
    new.status_override := null;
  end if;
  -- 調査日が入ったら「調査日調整中」は終わり
  if new.survey_date is not null and new.survey_adjusting then new.survey_adjusting := false; end if;
  return new;
end;
$$;

select '受注・概算の列' as "項目", (select count(*)::text || ' / 3' from information_schema.columns where table_schema = 'public' and table_name = 'cases' and column_name in ('order_date', 'order_asked_at', 'estimate_rough')) as "結果"
union all select 'ステータスを自動に戻す仕組み', (select count(*)::text || ' / 1' from pg_trigger where tgname = 'cases_auto_status');
