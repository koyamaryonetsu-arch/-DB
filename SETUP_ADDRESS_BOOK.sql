-- 劇場アドレス・本社の人（通知の宛先）・役職（2026-12-08）。何度実行しても同じ結果になります。案件は変わらず、通知も出ません。
--  ・customer_accounts.role: 役職。'' ＝今までのアドレス（劇場あり＝劇場の代表・劇場なし＝本社）／'本社'／'劇場'（代表）／'支配人'／'副支配人'／'社員'
--    劇場の通知メールが自動で届くのは、劇場の代表（'' か '劇場'）だけ。支配人・副支配人・社員は、案件の担当者の時か、通知の画面で選んだ時だけ
--  ・customer_accounts.notify_only: 通知の宛先として入れただけ（過去のメールから入れた人・通知の画面で足した人）。自分では新規登録できない
--    （ログインできるようにする時は、菱熱が「劇場アドレス」の 🔑 でアカウントを作る）

alter table public.customer_accounts add column if not exists role text not null default '';
alter table public.customer_accounts add column if not exists notify_only boolean not null default false;

-- 自分で新規登録できないアドレス: 劇場のアドレス（今まで通り）と、通知だけのアドレス。菱熱がアプリで作る時（10分だけ）は通す
create or replace function public.enforce_theater_accounts_by_ryonetsu()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is null then return new; end if;
  if exists (select 1 from public.customer_accounts a where lower(a.email) = lower(new.email)
               and (coalesce(trim(a.theater), '') <> '' or a.notify_only))
     and not exists (select 1 from public.account_create_allow w where lower(w.email) = lower(new.email) and w.created_at > now() - interval '10 minutes') then
    raise exception 'Theater / notify-only addresses are created by Ryonetsu only: %', new.email;
  end if;
  return new;
end;
$$;

-- 確かめ（結果の表）
select '役職・通知だけの列' as "項目", (select count(*)::text || ' / 2' from information_schema.columns where table_schema = 'public' and table_name = 'customer_accounts' and column_name in ('role', 'notify_only')) as "結果"
union all select '新規登録を止めるしくみ', (select count(*)::text || ' / 1' from pg_trigger where tgname = 'enforce_theater_accounts_by_ryonetsu')
union all select '今のアドレス（会社ごと）', (select coalesce(string_agg(co || ' ' || n, '・' order by co), 'なし') from (select coalesce(nullif(company, ''), '会社なし') as co, count(*)::text as n from public.customer_accounts group by 1) x);
