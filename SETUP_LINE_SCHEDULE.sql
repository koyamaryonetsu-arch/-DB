-- LINE 通知の見直し（2026-11-30）。何度実行しても同じ結果になります。案件の中身は変わらず、LINE 通知も客先へのメールも出ません。
--  ・cases.new_notified_at: 「新規登録」の LINE 通知を送った時刻。内容がまだ空の案件は送らず、内容が入った時に1回だけ送るため。
--      今ある案件は全部「送った扱い」にする（列を足す時の既定値で入れるので、案件の更新は起きない＝通知も出ない）
--  ・cases.schedule_adjusting_at: 「日程調整中」になった時刻。作業日の確定の期日（日程調整中から平日6日目）を数えるため。
--      今「日程調整中」の案件は、この SQL を実行した日から数える
--  ・トリガー cases_schedule_adjusting_at: 日程調整中になった時（作業開始日に 0／ステータスを手で日程調整中に）に時刻を入れる

alter table public.cases add column if not exists new_notified_at timestamptz default now();
alter table public.cases alter column new_notified_at drop default;
alter table public.cases add column if not exists schedule_adjusting_at timestamptz default now();
alter table public.cases alter column schedule_adjusting_at drop default;

create or replace function public.cases_schedule_adjusting_at()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    if coalesce(new.schedule_adjusting, false) or new.status_override = '日程調整中' then
      new.schedule_adjusting_at := now();
    end if;
  elsif (coalesce(new.schedule_adjusting, false) and not coalesce(old.schedule_adjusting, false))
     or (new.status_override = '日程調整中' and old.status_override is distinct from '日程調整中') then
    new.schedule_adjusting_at := now();
  end if;
  return new;
end;
$$;
drop trigger if exists cases_schedule_adjusting_at on public.cases;
create trigger cases_schedule_adjusting_at before insert or update on public.cases
  for each row execute function public.cases_schedule_adjusting_at();

-- 同じ時刻の通知を二度送らないための記録（前からあるもの。無い時だけ作る）
create table if not exists public.line_notify_log (
  signature  text primary key,
  created_at timestamptz not null default now()
);
alter table public.line_notify_log enable row level security;

-- 確かめ（1行）
select
  (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'cases'
     and column_name in ('new_notified_at', 'schedule_adjusting_at')) as "足した列（2 ならOK）",
  (select count(*) from pg_trigger where tgname = 'cases_schedule_adjusting_at') as "日程調整中の時刻のしくみ（1 ならOK）",
  (select count(*) from public.cases where new_notified_at is null) as "新規の通知がまだの案件（0 ならOK）",
  (select count(*) from public.cases where coalesce(schedule_adjusting, false) or status_override = '日程調整中') as "今の日程調整中の案件（数えるだけ）";
